// Spielregeln Farbenblitz: offizielle Regeln des bekannten Farben-Ablegespiels (108 Karten).
// Alles ist berechenbar aus Startzahl + Aktionen, damit mehrere Handys dasselbe Spiel sehen.
export const FARBEN=['Rot','Blau','Grün','Gelb'];
// 4 Farben zu je 25 Karten (0, zweimal 1-9, Aussetzen, Richtungswechsel, +2), dann 4 Farbwünsche, 4x +4
export const farbe=id=>id>=100?-1:Math.floor(id/25);
export function art(id){if(id>=104)return'v';if(id>=100)return'w';const n=id%25;return n<19?'n':n<21?'s':n<23?'r':'z'}
export const wert=id=>{const n=id%25;return n==0?0:(n-1)%9+1};
export const punkte=id=>art(id)=='n'?wert(id):id>=100?50:20;
export const passt=(st,id)=>{const a=art(id);if(a=='w'||a=='v')return true;const o=st.ablage[st.ablage.length-1];
 if(farbe(id)==st.farbe)return true;return a==art(o)&&(a!='n'||wert(id)==wert(o))};
export const amZug=st=>st.sitze[st.dran];
function zufall(st){st.z=(Math.imul(st.z,1664525)+1013904223)>>>0;return st.z/4294967296}
function mischen(st,a){for(let i=a.length-1;i>0;i--){const j=Math.floor(zufall(st)*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function ziehe(st,p,n){for(let i=0;i<n;i++){
 if(!st.stapel.length){if(st.ablage.length<2)return;st.stapel=mischen(st,st.ablage.splice(0,st.ablage.length-1));st.meldung.push({t:'misch'})}
 st.hand[p].push(st.stapel.shift())}}
const sitz=(st,k)=>{const n=st.sitze.length;return((st.dran+k*st.richtung)%n+n)%n};
export const naechster=st=>st.sitze[sitz(st,1)];
function weiter(st,k=1){st.dran=sitz(st,k);st.zug++;st.phase='spiel';st.gezogen=null}
// ziel: 500 = über mehrere Runden, 0 = eine Runde
export function neuesSpiel(sitze,seed,stufe=1,ziel=500){
 const st={z:seed>>>0,stufe,ziel,sitze,punkte:[0,0,0,0],geber:sitze.length-1,runde:0,zug:0,sieger:null,meldung:[]};
 st.z=(st.z^0x9e3779b9)>>>0;for(let i=0;i<5;i++)zufall(st);neueRunde(st);return st}
export function neueRunde(st){
 st.runde++;const n=st.sitze.length;st.geber=(st.geber+1)%n;
 const alle=mischen(st,[...Array(108).keys()]);st.hand=[[],[],[],[]];
 for(const s of st.sitze)st.hand[s]=alle.splice(0,7);
 let k=0;while(art(alle[k])=='v')k++;const o=alle.splice(k,1)[0];
 st.stapel=alle;st.ablage=[o];st.farbe=farbe(o);st.richtung=1;st.dran=st.geber;st.offen=null;st.plus4=null;st.ende=null;st.schluss=null;
 const a=art(o);
 if(a=='r'){st.richtung=-1;weiter(st,0)} // der Geber beginnt
 else if(a=='s'){weiter(st,2);st.meldung.push({t:'aus',p:st.sitze[(st.geber+1)%n]})}
 else if(a=='z'){weiter(st);const p=amZug(st);ziehe(st,p,2);st.meldung.push({t:'zwei',p});weiter(st)}
 else{weiter(st);if(a=='w')st.phase='farbe'}
}
function rundenende(st,p){
 const summe=st.sitze.reduce((n,s)=>n+st.hand[s].reduce((m,c)=>m+punkte(c),0),0);
 st.punkte[p]+=summe;st.ende={p,summe};st.offen=null;
 if(!st.ziel||st.punkte[p]>=st.ziel){st.sieger=p;st.phase='sieg'}else st.phase='runde'}
// Aktion ausführen; false = nicht erlaubt
export function tu(st,a){
 if(st.phase=='runde'||st.phase=='sieg')return false;
 const p=amZug(st),h=st.hand[p];
 if(a.t=='erwischt'){const q=st.offen;if(q==null||q==p)return false;st.offen=null;ziehe(st,q,2);st.meldung.push({t:'erwischt',p:q,von:p});return true}
 if(st.phase=='farbe'){if(a.t!='farbe'||!(a.f>=0&&a.f<4))return false;st.farbe=a.f;st.phase='spiel';st.meldung.push({t:'wunsch',p,f:a.f});return true}
 if(st.phase=='anzweifeln'){const{von,schuldig}=st.plus4;
  if(a.t!='nimm'&&a.t!='zweifel')return false;st.offen=st.offen==p?null:st.offen;st.plus4=null;
  if(a.t=='zweifel'&&schuldig){ziehe(st,von,4);if(st.offen==von)st.offen=null;st.phase='spiel';st.meldung.push({t:'ertappt',p:von,von:p});return true}
  const n=a.t=='zweifel'?6:4;ziehe(st,p,n);st.meldung.push({t:a.t=='zweifel'?'falsch':'vier',p,n});
  if(st.schluss!=null)rundenende(st,st.schluss);else weiter(st);return true}
 // Wer jetzt zieht oder legt, hat seinen Zug begonnen: der Nachbar ist nicht mehr zu erwischen
 const alt=st.offen;
 if(a.t=='zieh'){if(st.phase!='spiel')return false;const vorher=h.length;ziehe(st,p,1);if(alt!=null)st.offen=null;
  const c=h.length>vorher?h[h.length-1]:null;
  if(c!=null&&passt(st,c)){st.phase='gezogen';st.gezogen=c}else{st.meldung.push({t:'zog',p});weiter(st)}return true}
 if(a.t=='behalten'){if(st.phase!='gezogen')return false;st.meldung.push({t:'zog',p});weiter(st);return true}
 if(a.t!='leg'||!h.includes(a.c)||!passt(st,a.c)||(st.phase=='gezogen'&&a.c!=st.gezogen))return false;
 const k=art(a.c),wild=k=='w'||k=='v';if(wild&&!(a.f>=0&&a.f<4))return false;
 const vorFarbe=st.farbe;h.splice(h.indexOf(a.c),1);st.ablage.push(a.c);st.farbe=wild?a.f:farbe(a.c);
 if(alt!=null&&alt!=p)st.offen=null;
 if(h.length==1){if(a.ruf){st.meldung.push({t:'blitz',p});if(st.offen==p)st.offen=null}else st.offen=p}
 else if(st.offen==p)st.offen=null;
 const fertig=!h.length;const opfer=naechster(st);
 if(wild)st.meldung.push({t:'wunsch',p,f:a.f});
 if(k=='v'){if(fertig){ziehe(st,opfer,4);st.meldung.push({t:'vier',p:opfer,n:4});rundenende(st,p);return true}
  st.plus4={von:p,schuldig:h.some(c=>farbe(c)==vorFarbe)};weiter(st);st.phase='anzweifeln';return true}
 if(k=='z'){ziehe(st,opfer,2);st.meldung.push({t:'zwei',p:opfer})}
 if(fertig){rundenende(st,p);return true}
 if(k=='r'){st.richtung*=-1;st.meldung.push({t:'richtung',p});weiter(st,st.sitze.length==2?2:1)}
 else if(k=='s'){st.meldung.push({t:'aus',p:opfer});weiter(st,2)}
 else if(k=='z')weiter(st,2)
 else weiter(st);
 return true}
// ---- Computergegner: kennt nur die eigenen Karten; Fehler sind aus dem Spielstand berechnet ----
function glueck(st,k){let x=(st.z^Math.imul(st.zug+1,2654435761)^Math.imul(k+7,40503)^Math.imul(st.ablage.length,97))>>>0;x=Math.imul(x^(x>>>15),2246822519)>>>0;x=Math.imul(x^(x>>>13),3266489917)>>>0;return((x^(x>>>16))>>>0)/4294967296}
const lieblingsfarbe=h=>{const n=[0,0,0,0];for(const c of h)if(c<100)n[farbe(c)]++;return n.indexOf(Math.max(...n))};
export function computer(st){
 const p=amZug(st),h=st.hand[p],s=st.stufe,zahl=(k,arr)=>glueck(st,k)<arr[s];
 if(st.offen!=null&&st.offen!=p&&zahl(1,[.25,.65,1]))return{t:'erwischt'};
 if(st.phase=='farbe')return{t:'farbe',f:lieblingsfarbe(h)};
 if(st.phase=='anzweifeln'){const viele=st.hand[st.plus4.von].length>=5;return{t:zahl(2,[.1,.2,viele?.55:.1])?'zweifel':'nimm'}}
 const leg=c=>{const a={t:'leg',c};if(c>=100)a.f=lieblingsfarbe(h.filter(d=>d!=c));if(h.length==2&&!zahl(3,[.4,.15,0]))a.ruf=true;return a};
 if(st.phase=='gezogen')return zahl(4,[.3,.1,0])?{t:'behalten'}:leg(st.gezogen);
 // +4 trotz passender Farbe nur ab und zu (Bluff)
 const bluff=zahl(7,[0,.15,.3]),kann=h.filter(c=>passt(st,c)&&(art(c)!='v'||bluff||!h.some(d=>farbe(d)==st.farbe)));
 if(!kann.length)return{t:'zieh'};
 if(zahl(5,[.6,.22,0]))return leg(kann[Math.floor(glueck(st,6)*kann.length)]);
 const gefahr=st.hand[naechster(st)].length<=2,anz=f=>h.filter(d=>farbe(d)==f).length;
 const note=c=>{const k=art(c);if(k=='w')return h.length<=2?60:-50;if(k=='v')return gefahr?200:h.length<=2?55:-60;
  return punkte(c)+anz(farbe(c))*6+(gefahr&&k!='n'?150:0)};
 return leg(kann.reduce((a,b)=>note(b)>note(a)?b:a))}
