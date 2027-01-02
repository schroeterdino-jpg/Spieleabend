import * as L from './logik.js';
import {welt} from './welt.js';
import {bild,COL,zeichen} from './karten.js';
import {online} from '../online.js';
const $=id=>document.getElementById(id),NAMEN=['🦊 Fuchs','🐭 Maus','🐸 Frosch','🐵 Affe'],FARBE=['#e8231f','#1877f2','#22b53a','#d99a00'];
const W=welt($('welt'));
let st=null,types=[1,2,2,0],ich=0,lauf=0,warten=null,wahl=null,ruf=false,nachZahl=false,protokoll=[],seed=0,tempo=1,gegnerAlt='',oben=new Set();
const STUFEN=['Leicht','Mittel','Schwer'];let stufe=1,eine=false,spielCode=1;
try{const v=localStorage.getItem('blitz-stufe');if(v!=null&&STUFEN[v])stufe=+v;eine=localStorage.getItem('blitz-eine')=='ja'}catch(e){}
const pause=ms=>new Promise(r=>setTimeout(r,ms*tempo));
const KEY='blitz-stand1';
const name=p=>p==ich?'Du':NAMEN[p];
const img=(id,kl='',attr='')=>`<img class="k ${kl}" src="${bild(id)}" ${attr}>`;
function meldung(t){const e=$('toast');e.textContent=t;e.hidden=false;clearTimeout(meldung.t);meldung.t=setTimeout(()=>e.hidden=true,2600)}
function frage(text,opts){return new Promise(res=>{$('ftext').textContent=text;$('fopts').innerHTML='';
 opts.forEach(([t,v,farbe])=>{const b=document.createElement('button');b.textContent=t;if(farbe){b.className='farbe';b.style.background=farbe}b.onclick=()=>{$('frage').hidden=true;res(v)};$('fopts').appendChild(b)});$('frage').hidden=false})}
const farbwahl=()=>frage('Welche Farbe wünschst du dir?',L.FARBEN.map((f,i)=>[f,i,COL[i]]));
const meinZug=()=>!!warten&&st&&L.amZug(st)==ich;
const darfLegen=c=>meinZug()&&(st.phase=='spiel'&&L.passt(st,c)||st.phase=='gezogen'&&c==st.gezogen);
function zeichne(){
 if(!st)return;const p=L.amZug(st),andere=st.sitze.filter(s=>s!=ich);
 andere.sort((a,b)=>((a-ich+4)%4)-((b-ich+4)%4));
 if(andere.join()+innerWidth+'x'+innerHeight!=gegnerAlt){gegnerAlt=andere.join()+innerWidth+'x'+innerHeight;W.zeigen(andere)}
 const lv=st.ziel?s=>` · ${st.punkte[s]} P.`:()=>'';
 $('gegner').innerHTML=andere.map(s=>`<div class="chip${p==s?' dran':''}" style="border-color:${FARBE[s]}"><b>${NAMEN[s]}</b><small>🂠 ${st.hand[s].length}${lv(s)}</small></div>`).join('');
 const zieh=meinZug()&&st.phase=='spiel';
 $('stapel').innerHTML=img(-1,zieh?'los':'','data-zieh="1"')+'<small>Ziehen</small>';
 $('meine').innerHTML=img(st.ablage[st.ablage.length-1])+`<small>${st.sitze.length>2?(st.richtung==1?'Reihum ➜':'⬅ Reihum'):'Ablage'}</small>`;
 const w=$('wunsch');w.hidden=st.farbe<0;if(st.farbe>=0){w.textContent='Farbe: '+L.FARBEN[st.farbe];w.style.background=COL[st.farbe]}
 $('aufgabe').innerHTML=st.ziel?`Deine Punkte: <b>${st.punkte[ich]}</b> von ${st.ziel}`:'Eine Runde';
 const h=[...st.hand[ich]].sort((a,b)=>{const k=c=>c>=100?5000+c:nachZahl?(c%25<19?L.wert(c):20+c%25)*10+L.farbe(c):L.farbe(c)*100+c%25;return k(a)-k(b)});
 if(wahl!=null&&!darfLegen(wahl))wahl=null;
 const kann=h.filter(darfLegen);
 $('status').textContent=st.phase=='runde'||st.phase=='sieg'?'':p!=ich?NAMEN[p]+' ist dran …':!warten?'':st.phase=='farbe'?'Wähle die Startfarbe':st.phase=='anzweifeln'?'+4 gegen dich!':st.phase=='gezogen'?'Gezogene Karte passt: legen oder behalten':kann.length?'Du bist dran: Karte legen':'Nichts passt: Tippe auf „Ziehen“';
 // Fächer; ab 13 Karten zwei Reihen, damit man jede Karte trifft
 const frisch=new Set(kann.filter(c=>!oben.has(c)));oben=new Set(kann);
 const reihen=h.length>12?[h.slice(0,Math.ceil(h.length/2)),h.slice(Math.ceil(h.length/2))]:[h];
 $('hand').innerHTML=reihen.map((r,z)=>{const schritt=Math.min(31,(innerWidth-110)/Math.max(1,r.length-1)),dreh=Math.min(3.4,34/r.length),zwei=reihen.length>1,y=zwei?(z?66:12):30;
  return r.map((c,i)=>{const t=i-(r.length-1)/2,g=wahl===c,k=kann.includes(c);return `<img class="k${zwei?' klein':''}${k?' passt':''}${g?' gew':''}${frisch.has(c)?' rutscht':''}" src="${bild(c)}" data-c="${c}" style="left:${innerWidth/2-(zwei?33:39)+t*schritt}px;top:${y+t*t*(zwei?.55:1.3)-(g?(zwei?22:32):k?(zwei?11:16):0)}px;transform:rotate(${t*dreh*(zwei?.6:1)}deg)">`}).join('')}).join('');
 $('ab').hidden=!kann.length;$('ab').disabled=wahl==null;
 $('blitz').hidden=!(kann.length&&h.length==2);if($('blitz').hidden)ruf=false;$('blitz').className=ruf?'an':'';
 $('fang').hidden=!(meinZug()&&st.offen!=null&&st.offen!=ich);
 $('behalten').hidden=!(meinZug()&&st.phase=='gezogen');
}
// Nur erlaubte Aktionen werden angenommen
function tun(a){if(!meinZug())return false;if(!L.tu(structuredClone(st),a))return false;const w=warten;warten=null;wahl=null;ruf=false;w(a);return true}
let fragt=false;
async function legen(c){
 if(!darfLegen(c)||fragt)return;const a={t:'leg',c};const k=L.art(c),l=lauf;fragt=true;
 try{
  if(k=='v'&&st.hand[ich].some(d=>L.farbe(d)==st.farbe)&&!await frage(`Du hast noch ${L.FARBEN[st.farbe]}. +4 ist dann geblufft und kann angezweifelt werden.`,[['Trotzdem legen',true],['Zurück',false]]))return;
  if(k=='w'||k=='v'){const f=await farbwahl();if(l!=lauf)return;a.f=f}
  if(l!=lauf)return;if(ruf)a.ruf=true;tun(a)
 }finally{fragt=false}}
document.addEventListener('click',e=>{
 const t=e.target.closest('[data-c],[data-zieh]');if(!t||!st)return;
 if(t.dataset.zieh){if(!meinZug())return;if(st.phase=='spiel')tun({t:'zieh'});else if(st.phase=='gezogen')meldung('Du hast schon gezogen.');return}
 const c=+t.dataset.c;
 if(!meinZug())return;
 if(!darfLegen(c))return meldung(st.phase=='gezogen'?'Jetzt nur die gezogene Karte oder „Behalten“.':'Die Karte passt nicht.');
 // erstes Antippen hebt die Karte, zweites legt sie
 if(wahl===c)return legen(c);wahl=c;zeichne()});
$('ab').onclick=()=>{if(wahl!=null)legen(wahl)};
$('blitz').onclick=()=>{ruf=!ruf;zeichne()};
$('fang').onclick=()=>tun({t:'erwischt'});
$('behalten').onclick=()=>tun({t:'behalten'});
$('sort').onclick=()=>{nachZahl=!nachZahl;zeichne()};
// Fragen, die zum Zug gehören (Startfarbe, +4 anzweifeln)
async function zugFrage(){const l=lauf,s=st;
 if(st.phase=='farbe'){const f=await farbwahl();if(l==lauf&&s==st)tun({t:'farbe',f})}
 else if(st.phase=='anzweifeln'){const v=st.plus4.von;const z=await frage(`${NAMEN[v]} legt +4 und wünscht ${L.FARBEN[st.farbe]}. Durfte ${NAMEN[v]} das?`,[['4 Karten ziehen',false],['Anzweifeln (sonst 6 Karten)',true]]);if(l==lauf&&s==st)tun({t:z?'zweifel':'nimm'})}}
// Besondere Ereignisse groß ansagen
const ziehtText=(p,n)=>p==ich?`Du ziehst ${n} Karten`:`${NAMEN[p]} zieht ${n} Karten`;
function ansageText(m){switch(m.t){
 case'aus':return m.p==ich?'⊘ Du setzt aus':`⊘ ${NAMEN[m.p]} setzt aus`;
 case'richtung':return'⇄ Richtungswechsel';
 case'zwei':return'+2<small>'+ziehtText(m.p,2)+'</small>';
 case'vier':return'+4<small>'+ziehtText(m.p,4)+'</small>';
 case'falsch':return'Das +4 war erlaubt!<small>'+ziehtText(m.p,6)+'</small>';
 case'ertappt':return'Geblufft!<small>'+ziehtText(m.p,4)+'</small>';
 case'wunsch':return`${m.p==ich?'Du wünschst':NAMEN[m.p]+' wünscht'}: <span style="color:${COL[m.f]}">${L.FARBEN[m.f]}</span>`;
 case'blitz':return`⚡ ${m.p==ich?'Du rufst':NAMEN[m.p]+' ruft'} „Blitz!“<small>Noch 1 Karte</small>`;
 case'erwischt':return`🚨 ${m.p==ich?'Du wurdest':NAMEN[m.p]+' wurde'} erwischt!<small>„Blitz!“ vergessen: 2 Karten</small>`;
}}
async function ansagen(){const e=$('ansage'),l=lauf;for(const m of st.meldung.splice(0)){
 if(m.t=='misch'){meldung('Die Ablage wird neu gemischt.');continue}
 if(m.t=='zog'){if(m.p==ich)meldung('Gezogen. Der Nächste ist dran.');continue}
 e.innerHTML=ansageText(m);e.hidden=false;await pause(m.t=='wunsch'?1300:1700);if(l!=lauf)return;e.hidden=true}}
function rundenEnde(){return new Promise(res=>{const e=st.ende,sieg=st.phase=='sieg';
 $('etitel').textContent=sieg?(st.sieger==ich?'Du hast gewonnen! ⚡':NAMEN[st.sieger]+' gewinnt!'):(e.p==ich?'Runde für dich!':'Runde für '+NAMEN[e.p]);
 $('ezeilen').innerHTML=st.sitze.map(s=>`<div style="border-color:${FARBE[s]}"><b>${name(s)}</b><span>${st.hand[s].length} Karten${st.ziel?' · '+st.punkte[s]+' P.'+(s==e.p?' (+'+e.summe+')':''):''}</span></div>`).join('');
 $('eweiter').textContent=sieg?'Zum Menü':'▶ Nächste Runde';$('toast').hidden=true;$('ende').hidden=false;$('eweiter').onclick=()=>{$('ende').hidden=true;res()}})}
const sichern=()=>{if(!net.aktiv)try{localStorage.setItem(KEY,JSON.stringify({types,seed,protokoll,code:spielCode}))}catch(e){}};
async function spielen(){
 const meins=++lauf,ok=()=>meins==lauf;
 $('menu').hidden=$('lobby').hidden=$('ende').hidden=$('frage').hidden=$('ansage').hidden=true;$('spiel').hidden=false;gegnerAlt='';wahl=null;ruf=false;fragt=false;oben=new Set();
 while(ok()){
  zeichne();await ansagen();if(!ok())return;zeichne();
  if(st.phase=='runde'||st.phase=='sieg'){await pause(900);if(!ok())return;await rundenEnde();if(!ok())return;
   if(st.phase=='sieg'){try{localStorage.removeItem(KEY)}catch(e){}return menue()}
   L.neueRunde(st);continue}
  const p=L.amZug(st);let a;
  const eingabe=()=>new Promise(res=>{warten=res;zeichne();zugFrage();if(navigator.vibrate&&net.aktiv)navigator.vibrate(120)});
  if(types[p]==2){await pause(900);if(!ok())return;a=L.computer(st)}
  else if(net.aktiv)a=await net.naechstes(types[p]==1,eingabe);
  else a=await eingabe();
  if(!ok())return;
  L.tu(st,a);if(types[p]!=2){protokoll.push(a);sichern()}
 }
}
// code = Stärke des Computers, plus 10 wenn nur eine Runde gespielt wird
const meinCode=()=>stufe+(eine?10:0);
function start(t,s,log,code=meinCode()){
 spielCode=code;types=t.slice();seed=s;protokoll=[];ich=Math.max(0,types.indexOf(1));
 st=L.neuesSpiel([0,1,2,3].filter(i=>types[i]),seed,code%10,code>=10?0:500);
 if(log){let i=0;while(i<log.length){if(st.phase=='runde'){L.neueRunde(st);continue}const p=L.amZug(st);const a=types[p]==2?L.computer(st):log[i++];if(!L.tu(st,a))break;if(types[p]!=2)protokoll.push(a)}st.meldung=[]}
 spielen();
}
function menue(){lauf++;warten=null;net.ende();st=null;$('spiel').hidden=$('ende').hidden=$('frage').hidden=$('lobby').hidden=$('ansage').hidden=true;$('menu').hidden=false;
 let s=null;try{s=JSON.parse(localStorage.getItem(KEY))}catch(e){}$('cont').hidden=!s;$('cont').onclick=()=>start(s.types,s.seed,s.protokoll,s.code);W.zeigen([1,2,3])}
const net=online({menue,start:(t,s,c)=>start(t,s,null,c??1),stufe:meinCode,abbruch:text=>{menue();$('hinweis').textContent=text;$('hinweis').hidden=false;setTimeout(()=>$('hinweis').hidden=true,3500)}});
let anzahl=2;
const texte=()=>{$('anzahl').textContent='Gegen '+anzahl+(anzahl==1?' Computer':' Computer-Tiere');$('stufe').textContent='Computer: '+STUFEN[stufe];$('ziel').textContent=eine?'Spiel: eine Runde':'Spiel: bis 500 Punkte'};
const merke=()=>{try{localStorage.setItem('blitz-stufe',stufe);localStorage.setItem('blitz-eine',eine?'ja':'nein')}catch(e){}texte()};
$('anzahl').onclick=()=>{anzahl=anzahl%3+1;texte()};
$('stufe').onclick=()=>{stufe=(stufe+1)%3;merke()};
$('ziel').onclick=()=>{eine=!eine;merke()};
$('go').onclick=()=>start([1,0,0,0].map((v,i)=>i?(i<=anzahl?2:0):1),Math.floor(Math.random()*4e9));
$('back').onclick=async()=>{const l=lauf;if(await frage(net.aktiv?'Das Spiel zu zweit beenden?':'Zum Menü? Das Spiel bleibt gespeichert.',[['Ja',true],['Weiterspielen',false]]))menue();else if(l==lauf&&meinZug())zugFrage()};
window.pjBack=()=>{if(!$('frage').hidden){$('frage').hidden=true;if(meinZug())zugFrage();return true}
 if(!$('lobby').hidden){$('lzurueck').click();return true}if(!$('menu').hidden){location.href='index.html';return true}$('back').click();return true};
window.__t={get st(){return st},set tempo(v){tempo=v},stand:()=>st&&JSON.stringify([st.punkte,st.runde,st.hand,st.ablage,st.farbe,st.phase,st.dran]),
 auto:()=>{if(!$('ende').hidden){if(st.phase!='sieg')$('eweiter').click();return}if(meinZug()){$('frage').hidden=true;tun(L.computer(st))}}};
addEventListener('resize',()=>{gegnerAlt='';if(st)zeichne();else W.zeigen([1,2,3])});
texte();menue();
