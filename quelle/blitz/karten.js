// Eigene Farbenblitz-Karten, als Bild gezeichnet (Gold-Rand, Sechseck, Farbrad)
import {art,wert,farbe} from './logik.js';
export const COL=['#ff2d55','#0a84ff','#22c55e','#ffb300'];
const cache={};
function shade(h,f){const n=parseInt(h.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.round(v*f)).join(',')+')'}
export const zeichen=id=>{const a=art(id);return a=='n'?String(wert(id)):{s:'⊘',r:'⇄',z:'+2',w:'★',v:'+4'}[a]};
function stern(g,x,y,s){g.fillStyle='#fff';g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?s*.38:s;g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.fill()}
export function bild(id){ // id<0 = Rückseite
 const key=id<0?'r':farbe(id)+zeichen(id);if(cache[key])return cache[key];
 const cv=document.createElement('canvas');cv.width=200;cv.height=300;const g=cv.getContext('2d');g.scale(.5,.5);
 const rr=(x,y,w,h,r)=>{g.beginPath();g.roundRect(x,y,w,h,r)};
 rr(4,4,392,592,46);g.fillStyle='#f7d46a';g.fill();rr(22,22,356,556,32);
 if(id<0){const q=g.createLinearGradient(0,0,0,600);q.addColorStop(0,'#3a1378');q.addColorStop(1,'#12052e');g.fillStyle=q;g.fill();
  COL.forEach((c,i)=>{const a=i*Math.PI/2;g.save();stern(g,200+Math.cos(a)*85,300+Math.sin(a)*85,75);g.fillStyle=c;g.fill();g.restore()});stern(g,200,300,55);return cache[key]=cv.toDataURL()}
 const f=farbe(id),wild=f<0,c=wild?'#241038':COL[f],l=zeichen(id);
 const q=g.createLinearGradient(0,0,400,600);q.addColorStop(0,c);q.addColorStop(1,wild?'#07020f':shade(c,.45));g.fillStyle=q;g.fill();
 g.save();g.clip();g.strokeStyle='#ffffff22';g.lineWidth=16;for(let k=0;k<9;k++){g.beginPath();g.arc(200,300,60+k*40,0,7);g.stroke()}g.restore();
 if(wild)COL.forEach((k,i)=>{g.fillStyle=k;g.beginPath();g.moveTo(200,300);g.arc(200,300,135,i*Math.PI/2-.78,(i+1)*Math.PI/2-.78);g.fill()});
 else{g.fillStyle='#ffffffee';g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/2;g.lineTo(200+Math.cos(a)*145,300+Math.sin(a)*145)}g.fill()}
 g.textAlign='center';g.textBaseline='middle';
 if(l=='★')stern(g,200,300,92);
 else{g.font='900 '+(l.length>1?128:170)+'px sans-serif';if(wild){g.lineWidth=14;g.strokeStyle='#241038';g.strokeText(l,200,310)}g.fillStyle=wild?'#fff':shade(c,.75);g.fillText(l,200,310)}
 g.font='900 82px sans-serif';g.fillStyle='#fff';g.shadowColor='#000c';g.shadowBlur=10;g.fillText(l,80,86);g.fillText(l,320,520);
 return cache[key]=cv.toDataURL()}
