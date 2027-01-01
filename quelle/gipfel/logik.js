// Spielregeln Acht Gipfel (Level-Spiel: 90 Zahlen 1-15 in 6 Farben, 5 Joker, 3 Aussetzen).
// Alles ist berechenbar aus Startzahl + Aktionen, damit mehrere Handys dasselbe Spiel sehen.
export const LEVEL=[null,
 {text:'2 Dreierfolgen',g:[['F',3],['F',3]]},
 {text:'4 Zwillinge',g:[['S',2],['S',2],['S',2],['S',2]]},
 {text:'1 Dreierfolge + 4 Karten einer Farbe',g:[['F',3],['C',4]]},
 {text:'1 Sechserfolge + 1 Zwilling',g:[['F',6],['S',2]]},
 {text:'1 Siebenerfolge',g:[['F',7]]},
 {text:'1 Zwilling + 2 Drillinge',g:[['S',3],['S',3],['S',2]]},
 {text:'1 Drilling + 5 Karten einer Farbe',g:[['S',3],['C',5]]},
 {text:'1 Zwilling + 1 Drilling + 1 Vierling',g:[['S',4],['S',3],['S',2]]}];
export const joker=id=>id>=90&&id<95, aussetzen=id=>id>=95, wert=id=>(id%15)+1, farbe=id=>Math.floor(id/15);
function kombis(a,n){if(n>=a.length)return[a];const out=[];(function r(s,acc){if(acc.length==n)return out.push(acc);for(let i=s;i<=a.length-(n-acc.length);i++)r(i+1,[...acc,a[i]])})(0,[]);return out}
// Beste Verteilung der Karten auf das Level: missing = wie viele Karten noch fehlen (0 = auslegbar)
export function beste(karten,lv){
 const defs=LEVEL[lv].g,joks=karten.filter(joker),nat=karten.filter(c=>c<90);
 const mitFarbe=defs.some(d=>d[0]=='C');let best={fehlt:99,gruppen:null};const used=new Set(),wahl=[];
 function rec(i,def){
  if(Math.max(0,def-joks.length)>=best.fehlt)return;
  if(i==defs.length){const fehlt=Math.max(0,def-joks.length);let j=0;best={fehlt,gruppen:wahl.map(w=>{const cards=[...w.cards];for(let k=0;k<w.leer&&j<joks.length;k++)cards.push(joks[j++]);return{...w,cards}})};return}
  const[typ,n]=defs[i],frei=nat.filter(c=>!used.has(c));
  const nimm=(g,cards)=>{cards.forEach(c=>used.add(c));wahl.push({...g,cards,leer:n-cards.length});rec(i+1,def+n-cards.length);wahl.pop();cards.forEach(c=>used.delete(c))};
  if(typ=='S'){let prev=15;if(i&&defs[i-1][0]=='S'&&defs[i-1][1]==n)prev=wahl[i-1].v;
   for(let v=prev;v>=1;v--){const da=frei.filter(c=>wert(c)==v);if(!da.length)continue;for(const k of mitFarbe?kombis(da,n):[da.slice(0,n)])nimm({typ,v},k);if(best.fehlt==0)return}
   nimm({typ,v:15},[])}
  else if(typ=='F'){for(let lo=1;lo<=16-n;lo++){let opt=[[]];for(let v=lo;v<lo+n;v++){let da=frei.filter(c=>wert(c)==v);if(!mitFarbe)da=da.slice(0,1);if(!da.length)continue;opt=opt.flatMap(o=>da.map(c=>[...o,c]))}
    for(const k of opt){nimm({typ,lo,hi:lo+n-1},k);if(best.fehlt==0)return}}}
  else{for(let f=0;f<6;f++){nimm({typ,c:f},frei.filter(c=>farbe(c)==f).slice(0,n));if(best.fehlt==0)return}}
 }
 rec(0,0);return best;
}
// Genau die ausgewählten Karten auslegen (alle müssen gebraucht werden)
export function auslage(karten,lv){const r=beste(karten,lv);if(r.fehlt)return null;return r.gruppen}
export function anlegbar(m,id){ // mögliche Enden: ['o'] / ['u'] / ['x'] bei Zwilling oder Farbe
 if(aussetzen(id))return[];const j=joker(id);
 if(m.typ=='S')return j||wert(id)==m.v?['x']:[];
 if(m.typ=='C')return j||farbe(id)==m.c?['x']:[];
 const e=[];if(m.hi<15&&(j||wert(id)==m.hi+1))e.push('o');if(m.lo>1&&(j||wert(id)==m.lo-1))e.push('u');return e}
// ---- Spielablauf ----
function zufall(st){st.z=(Math.imul(st.z,1664525)+1013904223)>>>0;return st.z/4294967296}
function mischen(st,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(zufall(st)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
export function neuesSpiel(sitze,seed,stufe=2){ // stufe: 0 leicht, 1 mittel, 2 schwer // sitze: Liste der Plätze, die mitspielen (0-3)
 const st={z:seed>>>0,stufe,zug:0,sitze,level:[1,1,1,1],geber:sitze.length-1,runde:0,sieger:null,meldung:[]};
 st.z=(st.z^0x9e3779b9)>>>0;for(let i=0;i<5;i++)zufall(st);neueRunde(st);return st}
export function neueRunde(st){
 st.runde++;st.geber=(st.geber+1)%st.sitze.length;
 const alle=mischen(st,[...Array(98).keys()]);st.hand=[[],[],[],[]];st.gelegtIm=[0,0,0,0];st.auslagen=[];st.gelegt=[false,false,false,false];st.gesperrt=[null,null,null,null];
 for(const s of st.sitze)st.hand[s]=alle.splice(0,10);
 st.mitte=[alle.shift()];st.stapel=alle;st.unten=[];st.ende=null;
 st.dran=st.geber;weiter(st)}
function weiter(st){st.zug++;st.dran=(st.dran+1)%st.sitze.length;const p=st.sitze[st.dran];
 if(st.gesperrt[p]!=null){st.unten.push(st.gesperrt[p]);st.gesperrt[p]=null;st.meldung.push({t:'aus',p});return weiter(st)}
 st.phase='zieh'}
export const amZug=st=>st.sitze[st.dran];
function nachfuellen(st){ // gemeinsamen Ablagestapel bis auf die oberste Karte neu mischen
 const neu=[...st.unten];st.unten=[];if(st.mitte.length>1)neu.push(...st.mitte.splice(0,st.mitte.length-1));
 if(!neu.length)neu.push(...st.mitte.splice(0));
 st.stapel=mischen(st,neu);st.meldung.push({t:'misch'})}
export const ziehbar=st=>st.mitte.length>0&&!aussetzen(st.mitte[st.mitte.length-1]);
// Anlegen erst ab dem nächsten Zug nach dem Auslegen
export const darfAnlegen=(st,p)=>st.gelegt[p]&&st.zug>st.gelegtIm[p];
export const sperrbar=(st,p)=>st.sitze.filter(s=>s!=p&&st.gesperrt[s]==null);
function rundenende(st,fertig){
 const vor=[...st.level];
 for(const s of st.sitze){if(!st.gelegt[s])continue;st.level[s]+=s==fertig?2:1;
  if(s!=fertig)st.level[s]=Math.min(8,st.level[s])}
 if(fertig!=null){if(vor[fertig]>=7){st.level[fertig]=9;st.sieger=fertig}else st.level[fertig]=Math.min(8,st.level[fertig])}
 st.ende={fertig,vor};st.phase=st.sieger!=null?'sieg':'runde'}
const weg=(h,id)=>{const i=h.indexOf(id);if(i<0)return false;h.splice(i,1);return true};
// Aktion ausführen; false = nicht erlaubt
export function tu(st,a){
 const p=amZug(st),h=st.hand[p];
 if(a.t=='zieh'){if(st.phase!='zieh')return false;
  if(a.von<0){if(!st.stapel.length)nachfuellen(st);h.push(st.stapel.shift())}
  else{if(!ziehbar(st))return false;h.push(st.mitte.pop())}
  st.phase='spiel';return true}
 if(st.phase!='spiel')return false;
 if(a.t=='leg'){if(st.gelegt[p]||!a.ids.every(c=>h.includes(c))||a.ids.length>=h.length)return false;
  const g=auslage(a.ids,st.level[p]);if(!g||g.reduce((n,x)=>n+x.cards.length,0)!=a.ids.length)return false;
  for(const x of g){const cards=[...x.cards];if(x.typ=='F')sortFolge(x,cards);st.auslagen.push({p,typ:x.typ,v:x.v,c:x.c,lo:x.lo,hi:x.hi,cards:x.typ=='F'?cards.sortiert:cards})}
  a.ids.forEach(c=>weg(h,c));st.gelegt[p]=true;st.gelegtIm[p]=st.zug;st.meldung.push({t:'leg',p,lv:st.level[p]});
  if(st.level[p]==8){st.sieger=p;st.level[p]=9;st.ende={fertig:p,vor:[...st.level]};st.phase='sieg'}
  // Haben alle ausgelegt, ist die Runde sofort vorbei: jeder rückt 1 Level vor
  else if(st.sitze.every(s=>st.gelegt[s]))rundenende(st,null);
  return true}
 if(a.t=='an'){const m=st.auslagen[a.m];if(!darfAnlegen(st,p)||!m||h.length<2||!h.includes(a.c)||!anlegbar(m,a.c).includes(a.e))return false;
  weg(h,a.c);if(a.e=='u'){m.lo--;m.cards.unshift(a.c)}else{if(a.e=='o')m.hi++;m.cards.push(a.c)}return true}
 if(a.t=='ab'){if(!h.includes(a.c))return false;if(aussetzen(a.c)&&h.length>1&&sperrbar(st,p).length)return false;
  weg(h,a.c);st.mitte.push(a.c)}
 else if(a.t=='sperr'){if(!aussetzen(a.c)||!h.includes(a.c)||h.length<2||!sperrbar(st,p).includes(a.ziel))return false;
  weg(h,a.c);st.gesperrt[a.ziel]=a.c;st.meldung.push({t:'sperr',p,ziel:a.ziel})}
 else return false;
 if(!h.length)rundenende(st,p);else weiter(st);return true}
function sortFolge(x,cards){const platz=Array(x.hi-x.lo+1).fill(null),j=[];for(const c of cards){if(joker(c))j.push(c);else platz[wert(c)-x.lo]=c}for(let i=0;i<platz.length;i++)if(platz[i]==null)platz[i]=j.shift();cards.sortiert=platz}
// ---- Computergegner (ohne Zufall) ----
function naehe(h,lv){return beste(h,lv).fehlt}
const partner=(c,h)=>h.filter(d=>d!=c&&d<90&&(Math.abs(wert(d)-wert(c))<=1||farbe(d)==farbe(c))).length+2*h.filter(d=>d!=c&&d<90&&wert(d)==wert(c)).length;
// Fehler der leichteren Stufen: ausgerechnet aus dem Spielstand, damit alle Handys dasselbe sehen
function glueck(st,k){let x=(st.z^Math.imul(st.zug+1,2654435761)^Math.imul(k+7,40503))>>>0;x=Math.imul(x^(x>>>15),2246822519)>>>0;x=Math.imul(x^(x>>>13),3266489917)>>>0;return((x^(x>>>16))>>>0)/4294967296}
const FEHLER=[.55,.22,0];
function naechster(st){for(let i=1;i<st.sitze.length;i++){const s=st.sitze[(st.dran+i)%st.sitze.length];if(st.gesperrt[s]==null)return s}return null}
export function computer(st){
 const p=amZug(st),h=st.hand[p],lv=st.level[p],patzt=k=>glueck(st,k)<FEHLER[st.stufe??2];
 if(st.phase=='zieh'){const jetzt=st.gelegt[p]?0:naehe(h,lv);
  if(ziehbar(st)&&!patzt(1)){const c=st.mitte[st.mitte.length-1];
   if(joker(c)||(st.gelegt[p]?st.auslagen.some(m=>anlegbar(m,c).length):naehe([...h,c],lv)<jetzt))return{t:'zieh',von:0}}
  return{t:'zieh',von:-1}}
 if(!st.gelegt[p]){const r=beste(h,lv);if(!r.fehlt){const ids=r.gruppen.flatMap(g=>g.cards);if(ids.length<h.length)return{t:'leg',ids}}}
 else if(darfAnlegen(st,p)&&h.length>1&&!patzt(2))for(let m=0;m<st.auslagen.length;m++)for(const c of h){const e=anlegbar(st.auslagen[m],c);if(e.length)return{t:'an',m,c,e:e[0]}}
 const sp=h.find(aussetzen),ziele=sperrbar(st,p);
 if(sp!=null&&h.length>1&&ziele.length)return{t:'sperr',c:sp,ziel:ziele.sort((a,b)=>st.level[b]-st.level[a])[0]};
 let wahl=null,gut=1e9;
 if(patzt(3)){const frei=h.filter(c=>!joker(c));if(frei.length)return{t:'ab',c:frei[Math.floor(glueck(st,4)*frei.length)]}}
 // Schwer: nichts hinwerfen, was der Nächste sofort anlegen kann
 const n=naechster(st),hilft=c=>(st.stufe??2)==2&&n!=null&&st.gelegt[n]&&!aussetzen(c)&&st.auslagen.some(m=>anlegbar(m,c).length);
 for(const c of h){if(joker(c)&&h.some(d=>!joker(d)))continue;const rest=h.filter(d=>d!=c);
  const s=(st.gelegt[p]?-wert(c):naehe(rest,lv)*100+partner(c,h))+(hilft(c)?10000:0);if(s<gut){gut=s;wahl=c}}
 return{t:'ab',c:wahl??h[0]}}
