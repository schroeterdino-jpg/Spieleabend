// Schlichte Kartenbilder: eine Farbe, eine große Zahl
import {joker,aussetzen,wert,farbe} from './logik.js';
const COL=['#d7263d','#1565c0','#1b8a3f','#c79100','#7b2fa8','#e05a00'];
const cv=f=>{const c=document.createElement('canvas');c.width=200;c.height=300;const g=c.getContext('2d');g.beginPath();g.roundRect(0,0,200,300,26);g.fillStyle='#fff';g.fill();g.beginPath();g.roundRect(9,9,182,282,18);g.save();g.clip();f(g);g.restore();return c.toDataURL()};
const flaeche=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,200,300)};
function text(g,t,px,y){g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font=`900 ${px}px Roboto,sans-serif`;g.fillText(t,100,y)}
const back=cv(g=>{flaeche(g,'#25345f');g.strokeStyle='#33477d';g.lineWidth=16;for(let x=-300;x<300;x+=44){g.beginPath();g.moveTo(x,0);g.lineTo(x+300,300);g.stroke()}});
const merk={};
// ecke: Karte für den Fächer, Zeichen oben links, damit man es trotz Überlappung liest
const eck=(g,t)=>{g.fillStyle='#fff';g.textAlign='center';g.textBaseline='middle';g.font='900 62px Roboto,sans-serif';g.fillText(t,45,50,64)};
export function bild(id,ecke){if(id<0)return back;const k=(aussetzen(id)?'x':joker(id)?'j':id)+(ecke?'e'+ecke:'');
 return merk[k]||(merk[k]=cv(g=>{
  if(ecke){const a=aussetzen(id),j=joker(id);flaeche(g,a?'#555':j?'#1d1d24':COL[farbe(id)]);eck(g,a?'⊘':j?'J':String(wert(id)));if(ecke==2){if(a){text(g,'AUS',44,165);text(g,'SETZEN',36,215)}else text(g,j?'JOKER':String(wert(id)),j?44:104,190)}}
  else if(aussetzen(id)){flaeche(g,'#555');text(g,'AUS',52,120);text(g,'SETZEN',40,180)}
  else if(joker(id)){flaeche(g,'#1d1d24');text(g,'JOKER',48,150)}
  else{flaeche(g,COL[farbe(id)]);text(g,String(wert(id)),128,158)}}))}
