// Kartenbilder (aus der freigegebenen Vorschau)
import {joker,aussetzen,wert,farbe} from './logik.js';
const G=true,COL=['#e8384f','#1e8fe0','#27b35a','#d9b400','#9b4fd0','#e8660f'];
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=200;c.height=300;const g=c.getContext('2d');g.scale(.5,.5);f(g);return c.toDataURL()};
const FONT='Roboto,sans-serif';
const rr=(g,x,y,w,h,rad)=>{g.beginPath();g.roundRect(x,y,w,h,rad)};
function gem(g,x,y,s,c){g.save();g.translate(x,y);g.fillStyle=c;g.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?s*.38:s;g.lineTo(Math.cos(a)*d,Math.sin(a)*d)}g.fill();g.restore()}
function face(label,ci){return cv(400,600,g=>{const wild=ci<0,c=wild?'#241038':COL[ci];rr(g,4,4,392,592,46);g.fillStyle=G?'#fdf3dc':'#f7d46a';g.fill();rr(g,22,22,356,556,32);const q=g.createLinearGradient(0,0,400,600);q.addColorStop(0,c);q.addColorStop(1,wild?'#07020f':shade(c,.45));g.fillStyle=q;g.fill();g.save();g.clip();
if(G){g.fillStyle='#ffffff26';g.beginPath();g.moveTo(22,578);g.lineTo(150,380);g.lineTo(215,470);g.lineTo(280,350);g.lineTo(378,578);g.fill()}else{g.strokeStyle='#ffffff22';g.lineWidth=16;for(let k=0;k<9;k++){g.beginPath();g.arc(200,300,60+k*40,0,7);g.stroke()}}
g.restore();
if(wild){COL.slice(0,4).forEach((k,i)=>{g.fillStyle=k;g.beginPath();g.moveTo(200,300);g.arc(200,300,135,i*Math.PI/2-.78,(i+1)*Math.PI/2-.78);g.fill()});gem(g,200,300,92,'#fff')}
else if(G){g.fillStyle='#ffffffee';g.beginPath();g.moveTo(200,140);g.lineTo(345,390);g.lineTo(55,390);g.fill()}
else{g.fillStyle='#ffffffee';g.beginPath();for(let i=0;i<6;i++){const a=i*Math.PI/3-Math.PI/2;g.lineTo(200+Math.cos(a)*145,300+Math.sin(a)*145)}g.fill()}
g.textAlign='center';g.textBaseline='middle';g.font='900 '+(label.length>1?128:170)+'px '+FONT;g.lineWidth=12;g.strokeStyle=wild?'#241038':'#fff';
const y=G&&!wild?318:308;if(!(wild&&label=='★')){if(wild)g.strokeText(label,200,y);g.fillStyle=wild?'#fff':shade(c,.75);g.fillText(label,200,y)}
g.font='900 74px '+FONT;g.fillStyle='#fff';g.shadowColor='#0009';g.shadowBlur=8;g.fillText(label,82,84);g.fillText(label,318,520)})}
function shade(h,f){const n=parseInt(h.slice(1),16);return'rgb('+[n>>16,n>>8&255,n&255].map(v=>Math.round(v*f)).join(',')+')'}
const back=cv(400,600,g=>{rr(g,4,4,392,592,46);g.fillStyle=G?'#fdf3dc':'#f7d46a';g.fill();rr(g,22,22,356,556,32);const q=g.createLinearGradient(0,0,0,600);q.addColorStop(0,G?'#31468f':'#3a1378');q.addColorStop(1,G?'#141d44':'#12052e');g.fillStyle=q;g.fill();
if(G){g.fillStyle='#fff';g.beginPath();g.moveTo(60,420);g.lineTo(200,170);g.lineTo(340,420);g.fill();g.fillStyle='#31468f';g.beginPath();g.moveTo(130,420);g.lineTo(200,300);g.lineTo(270,420);g.fill();g.fillStyle='#ffb300';g.font='900 120px '+FONT;g.textAlign='center';g.fillText('8',200,530)}
else{COL.forEach((c,i)=>{const a=i*Math.PI/2;gem(g,200+Math.cos(a)*85,300+Math.sin(a)*85,75,c)});gem(g,200,300,55,'#fff')}});

const merk={};
export function bild(id){if(id<0)return back;const k=aussetzen(id)?'x':joker(id)?'j':id;
 return merk[k]||(merk[k]=aussetzen(id)?face('⊘',-1):joker(id)?face('★',-1):face(String(wert(id)),farbe(id)))}
