import * as L from './logik.js';
import {welt} from './welt.js';
import {bild} from './karten.js';
import {online} from '../online.js';
const $=id=>document.getElementById(id),NAMEN=['🦊 Fuchs','🐭 Maus','🐸 Frosch','🐵 Affe'],FARBE=['#e8231f','#1877f2','#22b53a','#d99a00'];
const W=welt($('welt'));
let st=null,types=[1,2,2,0],ich=0,lauf=0,warten=null,wahl=new Set(),nachFarbe=false,protokoll=[],seed=0,tempo=1,gegnerAlt='',neu=new Set(),hilfe=true,oben=new Set();
try{hilfe=localStorage.getItem('gipfel-hilfe')!='aus'}catch(e){}
const STUFEN=['Leicht','Mittel','Schwer'];let stufe=1,spielStufe=1;
try{const v=localStorage.getItem('gipfel-stufe');if(v!=null&&STUFEN[v])stufe=+v}catch(e){}
const pause=ms=>new Promise(r=>setTimeout(r,ms*tempo));
const KEY='gipfel-stand3';
const name=p=>p==ich?'Du':NAMEN[p];
const img=(id,kl='',attr='')=>`<img class="k ${kl}" src="${bild(id)}" ${attr}>`;
function meldung(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(meldung.t);meldung.t=setTimeout(()=>e.hidden=true,2600)}
function frage(text,opts){return new Promise(res=>{$('ftext').textContent=text;$('fopts').innerHTML='';
 opts.forEach(([t,v])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>{$('frage').hidden=true;res(v)};$('fopts').appendChild(b)});$('frage').hidden=false})}
const meinZug=()=>!!warten&&st&&L.amZug(st)==ich;
function zeichne(){
 if(!st)return;const p=L.amZug(st),andere=st.sitze.filter(s=>s!=ich);
 // Reihenfolge wie am Tisch: wer nach mir kommt, sitzt links
 andere.sort((a,b)=>((a-ich+4)%4)-((b-ich+4)%4));
 if(andere.join()+innerWidth+'x'+innerHeight!=gegnerAlt){gegnerAlt=andere.join()+innerWidth+'x'+innerHeight;W.zeigen(andere)}
 const zieh=meinZug()&&st.phase=='zieh',anlegen=meinZug()&&L.darfAnlegen(st,ich);
 $('gegner').innerHTML=andere.map(s=>`<div class="chip${p==s?' dran':''}" style="border-color:${FARBE[s]}"><b>${NAMEN[s]}</b><small data-karte="${s}">Level ${Math.min(8,st.level[s])}${st.gelegt[s]?' ✓':''} · 🂠 ${st.hand[s].length}</small>${st.gesperrt[s]!=null?'<i>⊘ setzt aus</i>':''}</div>`).join('');
 $('stapel').innerHTML=img(-1,zieh?'los':'','data-von="-1"')+'<small>Stapel</small>';
 const ob=st.mitte[st.mitte.length-1];
 // Hilfe: welche Karten passen zum Level (oder zum Anlegen), wie viele fehlen, lohnt die Ablage?
 const meine=st.hand[ich],stufe=Math.min(8,st.level[ich]),liegt=st.gelegt[ich],plan=hilfe&&!liegt?L.beste(meine,stufe):null;
 const passt=!hilfe?[]:liegt?meine.filter(c=>st.auslagen.some(m=>L.anlegbar(m,c).length)):plan.gruppen.flatMap(g=>g.cards);
 const nimm=hilfe&&zieh&&L.ziehbar(st)&&(liegt?st.auslagen.some(m=>L.anlegbar(m,ob).length):L.beste([...meine,ob],stufe).fehlt<plan.fehlt);
 $('meine').innerHTML=(st.mitte.length?img(ob,zieh&&L.ziehbar(st)?'los':'','data-von="0"'):'<span class="leer"></span>')+(nimm?'<small class="nimm">Nimm die!</small>':'<small>Ablage</small>');
 const reihe=(m,i)=>`<div class="m${anlegen&&wahl.size==1&&L.anlegbar(m,[...wahl][0]).length?' los':''}" data-m="${i}" style="border-color:${FARBE[m.p]}">${m.cards.map(c=>img(c,neu.has(c)?'neu':'')).join('')}</div>`;
 $('auslagen').innerHTML=[...andere,ich].filter(s=>st.gelegt[s]).map(s=>`<div class="von">${s==ich?'Von dir ausgelegt':'Ausgelegt von '+NAMEN[s]}</div>`+st.auslagen.map((m,i)=>m.p==s?reihe(m,i):'').join('')).join('');
 const lv=Math.min(8,st.level[ich]);
 $('aufgabe').innerHTML=`<b>Level ${lv}:</b> ${st.gelegt[ich]?'ausgelegt ✓':L.LEVEL[lv].text}`+(plan?.fehlt?`<em>Dir fehl${plan.fehlt==1?'t noch 1 Karte':'en noch '+plan.fehlt+' Karten'}</em>`:'');
 $('status').textContent=st.phase=='runde'||st.phase=='sieg'?'':p!=ich?NAMEN[p]+' ist dran …':!warten?'':st.phase=='zieh'?'Du bist dran: Karte ziehen':st.gelegt[ich]?(L.darfAnlegen(st,ich)?'Anlegen oder Karte ablegen':'Jetzt ablegen. Anlegen erst nächste Runde'):!L.beste(st.hand[ich],lv).fehlt?'Du kannst auslegen!':'Karte antippen, dann „Ablegen“';
 const h=[...st.hand[ich]].sort((a,b)=>{const k=c=>c>=95?2000+c:c>=90?1000+c:nachFarbe?L.farbe(c)*20+L.wert(c):L.wert(c)*10+L.farbe(c);return k(a)-k(b)});
 for(const c of wahl)if(!h.includes(c))wahl.delete(c);
 // Fächer wie Karten in der Hand
 const schritt=Math.min(31,(innerWidth-110)/Math.max(1,h.length-1)),dreh=Math.min(3.4,34/h.length);
// Was jetzt ausgelegt oder angelegt werden kann, rutscht von selbst nach oben
 const dran=meinZug()&&st.phase=='spiel',fertig=dran&&!liegt?L.beste(meine,stufe):null;
 const hoch=new Set(!dran?[]:liegt?(L.darfAnlegen(st,ich)&&meine.length>1?meine.filter(c=>st.auslagen.some(m=>L.anlegbar(m,c).length)):[]):fertig.fehlt?[]:fertig.gruppen.flatMap(g=>g.cards));
 const frisch=new Set([...hoch].filter(c=>!oben.has(c)));oben=hoch;
 $('hand').innerHTML=h.map((c,i)=>{const t=i-(h.length-1)/2,g=wahl.has(c);return `<img class="k${g?' gew':''}${passt.includes(c)||hoch.has(c)?' passt':''}${frisch.has(c)?' rutscht':''}" src="${bild(c,i<h.length-1?1:2)}" data-c="${c}" style="left:${innerWidth/2-39+t*schritt}px;top:${26+t*t*1.7-(hoch.has(c)?48+(g?14:0):g?22:passt.includes(c)?8:0)}px;transform:rotate(${t*dreh}deg)">`}).join('');
 const spiel=meinZug()&&st.phase=='spiel',eins=wahl.size==1?[...wahl][0]:null;
 const moeglich=spiel&&!st.gelegt[ich]&&(wahl.size>1?!!L.auslage([...wahl],lv):!L.beste(st.hand[ich],lv).fehlt);
 $('leg').hidden=!moeglich;
 $('ab').disabled=!(spiel&&eins!=null);
 $('sperr').hidden=!(spiel&&eins!=null&&L.aussetzen(eins)&&st.hand[ich].length>1&&L.sperrbar(st,ich).length);
}
// Nur erlaubte Aktionen werden angenommen
function tun(a){if(!meinZug())return false;if(!L.tu(structuredClone(st),a))return false;const w=warten;warten=null;wahl.clear();w(a);return true}
document.addEventListener('click',async e=>{
 const t=e.target.closest('[data-von],[data-c],[data-m],[data-karte]');if(!t||!st||t.closest('#lkarte'))return;const d=t.dataset;
 if(d.karte!=null)return levelkarte(+d.karte);
 if(d.c!=null){const c=+d.c;wahl.has(c)?wahl.delete(c):wahl.add(c);return zeichne()}
 if(!meinZug())return;
 if(d.von!=null){if(st.phase=='zieh')tun({t:'zieh',von:+d.von});else meldung('Du hast schon gezogen.');return}
 if(d.m!=null){
  if(st.phase!='spiel')return meldung('Erst eine Karte ziehen.');
  if(!st.gelegt[ich])return meldung('Anlegen geht erst, wenn dein Level liegt.');
  if(!L.darfAnlegen(st,ich))return meldung('Anlegen erst ab deinem nächsten Zug.');
  if(wahl.size!=1)return meldung('Tippe erst eine Karte in deiner Hand an.');
  const c=[...wahl][0],m=+d.m,e=L.anlegbar(st.auslagen[m],c);
  if(!e.length)return meldung('Die Karte passt da nicht.');
  if(st.hand[ich].length<2)return meldung('Die letzte Karte musst du ablegen.');
  const ende=e.length>1?await frage('Wo soll der Joker hin?',[['Vorne ('+(st.auslagen[m].lo-1)+')','u'],['Hinten ('+(st.auslagen[m].hi+1)+')','o']]):e[0];
  tun({t:'an',m,c,e:ende})}
});
$('leg').onclick=()=>{const lv=st.level[ich];let ids=[...wahl];
 if(ids.length<2){const r=L.beste(st.hand[ich],lv);if(r.fehlt)return;ids=r.gruppen.flatMap(g=>g.cards)}
 if(!tun({t:'leg',ids}))meldung('Du musst noch eine Karte zum Ablegen behalten.')};
$('ab').onclick=()=>{if(st.phase=='spiel'&&wahl.size==1&&!tun({t:'ab',c:[...wahl][0]}))meldung('„Aussetzen!“ legst du vor einen Mitspieler.')};
$('sperr').onclick=async()=>{const c=[...wahl][0],z=L.sperrbar(st,ich);const ziel=z.length==1?z[0]:await frage('Wer soll aussetzen?',[...z.map(s=>[NAMEN[s],s]),['Abbrechen',null]]);if(ziel!=null)tun({t:'sperr',c,ziel})};
const stufeText=()=>{$('stufe').textContent='Computer: '+STUFEN[stufe]};
$('stufe').onclick=()=>{stufe=(stufe+1)%3;try{localStorage.setItem('gipfel-stufe',stufe)}catch(e){}stufeText()};
const hilfeText=()=>{$('hilfe').textContent='Hilfe: '+(hilfe?'an':'aus')};
$('hilfe').onclick=()=>{hilfe=!hilfe;try{localStorage.setItem('gipfel-hilfe',hilfe?'an':'aus')}catch(e){}hilfeText()};
$('sort').onclick=()=>{nachFarbe=!nachFarbe;zeichne()};
// Level-Karte: alle 8 Phasen und wo man steht
function levelkarte(s){if(!st)return;$('lkarte').hidden=false;
 $('ltabs').innerHTML=st.sitze.map(q=>`<button class="${q==s?'an':''}" data-s="${q}">${q==ich?'Du':NAMEN[q]}<br><small>Level ${Math.min(8,st.level[q])}</small></button>`).join('');
 const n=st.level[s];$('ltitel').textContent=s==ich?'Meine Level-Karte':NAMEN[s];
 $('lreihen').innerHTML=[8,7,6,5,4,3,2,1].map(i=>`<div class="r${i==n?' jetzt':i<n?' fertig':''}"><b>${i<n?'✓':i}</b><span>${L.LEVEL[i].text}</span>${i==n?`<u>${s==ich?'DU':'HIER'}</u>`:''}</div>`).join('');
 $('ltabs').querySelectorAll('button').forEach(b=>b.onclick=()=>levelkarte(+b.dataset.s))}
$('lzu').onclick=()=>$('lkarte').hidden=true;$('lbtn').onclick=()=>levelkarte(ich);
function zeigeMeldungen(){for(const m of st.meldung.splice(0)){
 if(m.t=='aus')meldung(`${name(m.p)}: einmal aussetzen`);
 if(m.t=='sperr')meldung(`${name(m.p)} → ${m.ziel==ich?'dich':NAMEN[m.ziel]}: Aussetzen!`);
 if(m.t=='misch')meldung('Ablagen werden neu gemischt.')}}
// Auslegen und Anlegen groß ansagen und die Karten kurz liegen lassen
async function ansage(p,a,ids){
 const vorbei=st.phase=='runde'||st.phase=='sieg';neu=new Set(ids);zeichne();
 const e=$('ansage');
 e.innerHTML=a.t=='leg'?`<b>${p==ich?'Du legst aus!':NAMEN[p]+' legt aus!'}</b>${vorbei&&st.ende?.fertig==null?'<small>Damit haben alle ausgelegt.</small>':''}`
  :`<b>${p==ich?'Du legst an':NAMEN[p]+' legt an'}</b>${img(a.c)}`;
 e.style.borderColor=FARBE[p];e.hidden=false;
 await pause(vorbei?5000:p==ich?1200:a.t=='leg'?3200:2200);
 e.hidden=true;neu=new Set()}
function rundenEnde(){return new Promise(res=>{const e=st.ende,sieg=st.phase=='sieg';
 $('etitel').textContent=sieg?(st.sieger==ich?'Du hast gewonnen! 🏔':NAMEN[st.sieger]+' gewinnt!'):e.fertig==null?'Alle haben ausgelegt!':'Runde '+st.runde+' vorbei';
 $('ezeilen').innerHTML=st.sitze.map(s=>`<div style="border-color:${FARBE[s]}"><b>${name(s)}</b><span>${st.level[s]>8?'Gipfel! 🏔':'Level '+st.level[s]}${st.level[s]>e.vor[s]?' ▲':''}</span></div>`).join('');
 $('eweiter').textContent=sieg?'Zum Menü':'▶ Nächste Runde';$('ende').hidden=false;$('eweiter').onclick=()=>{$('ende').hidden=true;res()}})}
const sichern=()=>{if(!net.aktiv)try{localStorage.setItem(KEY,JSON.stringify({types,seed,protokoll,stufe:spielStufe}))}catch(e){}};
async function spielen(){
 const meins=++lauf,ok=()=>meins==lauf;
 $('menu').hidden=$('lobby').hidden=$('ende').hidden=$('lkarte').hidden=$('frage').hidden=true;$('spiel').hidden=false;gegnerAlt='';
 while(ok()){
  zeichne();zeigeMeldungen();
  if(st.phase=='runde'||st.phase=='sieg'){await rundenEnde();if(!ok())return;
   if(st.phase=='sieg'){try{localStorage.removeItem(KEY)}catch(e){}return menue()}
   L.neueRunde(st);wahl.clear();continue}
  const p=L.amZug(st);let a;
  const eingabe=()=>new Promise(res=>{warten=res;zeichne();if(navigator.vibrate&&net.aktiv&&st.phase=='zieh')navigator.vibrate(120)});
  if(types[p]==2){await pause(st.phase=='zieh'?700:550);if(!ok())return;a=L.computer(st)}
  else if(net.aktiv)a=await net.naechstes(types[p]==1,eingabe);
  else a=await eingabe();
  if(!ok())return;
  const ids=a.t=='leg'?a.ids:a.t=='an'?[a.c]:null;
  L.tu(st,a);if(types[p]!=2){protokoll.push(a);sichern()}
  if(ids){await ansage(p,a,ids);if(!ok())return}
 }
}
function start(t,s,log,wie=stufe){
 spielStufe=wie;types=t.slice();seed=s;protokoll=[];wahl.clear();ich=Math.max(0,types.indexOf(1));
 st=L.neuesSpiel([0,1,2,3].filter(i=>types[i]),seed,spielStufe);
 if(log){let i=0;while(i<log.length){if(st.phase=='runde'){L.neueRunde(st);continue}const p=L.amZug(st);const a=types[p]==2?L.computer(st):log[i++];if(!L.tu(st,a))break;if(types[p]!=2)protokoll.push(a)}st.meldung=[]}
 spielen();
}
function menue(){lauf++;$('ansage').hidden=true;neu=new Set();warten=null;net.ende();st=null;$('spiel').hidden=$('ende').hidden=$('lkarte').hidden=$('frage').hidden=$('lobby').hidden=true;$('menu').hidden=false;
 let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}$('cont').hidden=!s;$('cont').onclick=()=>start(s.types,s.seed,s.protokoll,s.stufe??2);W.zeigen([1,2,3])}
const net=online({menue,start:(t,s,w)=>start(t,s,null,w??2),stufe:()=>stufe,abbruch:text=>{menue();$('hinweis').textContent=text;$('hinweis').hidden=false;setTimeout(()=>$('hinweis').hidden=true,3500)}});
let anzahl=2;
const wahlAnzahl=()=>{$('anzahl').textContent='Gegen '+anzahl+(anzahl==1?' Computer':' Computer-Tiere')};
$('anzahl').onclick=()=>{anzahl=anzahl%3+1;wahlAnzahl()};
$('go').onclick=()=>start([1,0,0,0].map((v,i)=>i?(i<=anzahl?2:0):1),Math.floor(Math.random()*4e9));
$('back').onclick=async()=>{if(await frage(net.aktiv?'Das Spiel zu zweit beenden?':'Zum Menü? Das Spiel bleibt gespeichert.',[['Ja',true],['Weiterspielen',false]]))menue()};
window.pjBack=()=>{if(!$('frage').hidden){$('frage').hidden=true;return true}if(!$('lkarte').hidden){$('lkarte').hidden=true;return true}
 if(!$('lobby').hidden){$('lzurueck').click();return true}if(!$('menu').hidden){location.href='index.html';return true}$('back').click();return true};
window.__t={get st(){return st},set tempo(v){tempo=v},stand:()=>st&&JSON.stringify([st.level,st.runde,st.hand,st.mitte,st.stapel.length,st.phase,st.dran]),
 auto:()=>{if(!$('frage').hidden)return;if(!$('ende').hidden){if(st.phase!='sieg')$('eweiter').click();return}if(meinZug())tun(L.computer(st))}};
addEventListener('resize',()=>{gegnerAlt='';if(st)zeichne();else W.zeigen([1,2,3])});
wahlAnzahl();hilfeText();stufeText();menue();
