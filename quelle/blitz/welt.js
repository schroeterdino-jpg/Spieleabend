import * as THREE from 'three';
import {tiere} from './animals.js';
// Weltraum mit Neon-Tisch; die Tiere der Mitspieler sitzen dahinter. Wird nur einmal pro Änderung gezeichnet.
export function welt(canvas){
let r,scene,cam,figuren=[],seed=11;const R=()=>(seed=seed*16807%2147483647)/2147483647,G=false;
const C=[0xe8231f,0x1877f2,0x22b53a,0xffc400],ART=['fox','mouse','frog','monkey'];
try{r=new THREE.WebGLRenderer({canvas,antialias:true,preserveDrawingBuffer:true})}catch(e){return{zeigen(){}}}
r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;scene=new THREE.Scene();
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=8;return t};
const grad=st=>cv(8,1024,g=>{const q=g.createLinearGradient(0,0,0,1024);st.forEach(s=>q.addColorStop(...s));g.fillStyle=q;g.fillRect(0,0,8,1024)});
scene.background=G?grad([[0,'#1b2a6b'],[.17,'#7a4fa0'],[.27,'#ff9a66'],[.34,'#ffd9a0'],[.5,'#6a78b8'],[1,'#1a2248']]):grad([[0,'#05031a'],[.25,'#2a0f55'],[.45,'#0d2a55'],[1,'#05031a']]);
cam=new THREE.PerspectiveCamera(45,.5,.1,300);cam.position.set(0,14.5,16);cam.lookAt(0,-2.6,-1);cam.updateMatrixWorld();const over=new THREE.Scene();
const {M,mesh,animal}=tiere(scene);
scene.add(new THREE.HemisphereLight(G?0xcfe0ff:0x8a7aff,G?0x6a4030:0x201040,1.1));
const sun=new THREE.DirectionalLight(G?0xffd2a0:0xffe8d0,2.2);sun.position.set(-7,14,8);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-10,right:10,top:10,bottom:-10});sun.shadow.bias=-.0005;scene.add(sun);
const rim=new THREE.DirectionalLight(G?0xff7a50:0x40c8ff,1.7);rim.position.set(7,4,-10);scene.add(rim);
const glow=c=>new THREE.MeshBasicMaterial({color:c});
function dot(x,y,z,s,c){const o=new THREE.Mesh(new THREE.SphereGeometry(s,10,8),glow(c));o.position.set(x,y,z);scene.add(o)}
// table
const felt=cv(1024,1024,g=>{const q=g.createRadialGradient(512,512,40,512,512,520);if(G){q.addColorStop(0,'#b9773f');q.addColorStop(1,'#5a2f16')}else{q.addColorStop(0,'#5a2a9a');q.addColorStop(1,'#1a0a3e')}g.fillStyle=q;g.fillRect(0,0,1024,1024);
if(G){for(let i=0;i<260;i++){g.strokeStyle=`rgba(${R()>.5?'60,25,8':'230,170,100'},${.1+R()*.2})`;g.lineWidth=1+R()*4;const y=R()*1024;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(300,y+R()*30-15,700,y+R()*30-15,1024,y);g.stroke()}for(let x=128;x<1024;x+=192){g.fillStyle='#0004';g.fillRect(x,0,4,1024)}}
else{for(let i=0;i<14000;i++){g.fillStyle=`rgba(255,255,255,${R()*.07})`;g.fillRect(R()*1024,R()*1024,2,2)}}
g.strokeStyle=G?'#ffe2b055':'#ffd34d88';g.lineWidth=8;for(const rad of[430,250]){g.beginPath();g.arc(512,512,rad,0,7);g.stroke()}});
const top=mesh(new THREE.CylinderGeometry(4.6,4.6,.5,96),[M(0x331808),M(0xffffff,{map:felt,roughness:.8}),M(0x331808)],0,-.26,-.4);
const ring=mesh(new THREE.TorusGeometry(4.65,.22,24,140),M(G?0x6b3a1a:0xd9a62a,{metalness:G?.1:.85,roughness:.3}),0,-.05,-.4);ring.rotation.x=Math.PI/2;
mesh(new THREE.CylinderGeometry(1.2,2.2,7,32),M(0x22100a),0,-4,-.4);
if(!G){const n=new THREE.Mesh(new THREE.TorusGeometry(4.95,.05,8,160),glow(0x36e0ff));n.rotation.x=Math.PI/2;n.position.set(0,-.3,-.4);scene.add(n);
for(let i=0;i<500;i++)dot((R()-.5)*90,-18+R()*30,-22-R()*40,.03+R()*.09,[0xffffff,0x9ad8ff,0xffd6f5][i%3]);
const pl=(x,y,z,s,c)=>{mesh(new THREE.SphereGeometry(s,48,32),M(c,{emissive:c,emissiveIntensity:.25}),x,y,z);const a=mesh(new THREE.TorusGeometry(s*1.6,s*.09,8,80),M(0xffd9a0,{emissive:0x886030}),x,y,z);a.rotation.set(1.9,.3,0)};pl(-7,-1,-22,2.2,0xff5a9a);
for(let i=0;i<70;i++)dot((R()-.5)*13,-1+R()*7,(R()-.5)*12-3,.015+R()*.03,[0x36e0ff,0xff4fd0,0xffd34d][i%3])}
else{const mt=(x,z,h,rad,c)=>{const g=new THREE.ConeGeometry(rad,h,9,8),p=g.attributes.position,col=[];for(let i=0;i<p.count;i++){const y=p.getY(i),k=y<h/2-.01?1+(R()-.5)*.22:1;p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k);const snow=y>h*.12+(R()-.5)*h*.14;const C=new THREE.Color(snow?0xf4f0ff:c);col.push(C.r,C.g,C.b)}g.setAttribute('color',new THREE.Float32BufferAttribute(col,3));g.computeVertexNormals();mesh(g,new THREE.MeshStandardMaterial({vertexColors:true,flatShading:true,roughness:.9}),x,-15+h/2,z)};
mt(1,-46,22,16,0x4a4478);mt(-16,-40,17,12,0x5a4a80);mt(17,-38,18,12,0x54467c);mt(-9,-30,12,8,0x3c3a66);mt(10,-29,11,8,0x403c68);
for(let i=0;i<36;i++){const x=(R()-.5)*34,z=-9-R()*14;for(let k=0;k<3;k++)mesh(new THREE.ConeGeometry(1.1-k*.28,1.6,8),M(k==2?0xe8eeff:0x1f4a44,{flatShading:true}),x,-9+k*.75,z)}
for(let i=0;i<260;i++)dot((R()-.5)*16,-2+R()*10,(R()-.5)*16-3,.012+R()*.03,0xeef4ff)}

function zeigen(gegner){ // gegner: Plätze der Mitspieler, von links nach rechts
 figuren.forEach(a=>scene.remove(a));figuren=gegner.map((s,i)=>{const x=(i-(gegner.length-1)/2)*(gegner.length>2?2.9:3.4),z=x?-1.6:-3.4;const a=animal(ART[s],C[s]);a.scale.setScalar(1.75);a.position.set(x,0,z);a.rotation.y=-x*.2;return a});
 const w=innerWidth,h=innerHeight;r.setPixelRatio(Math.min(2,devicePixelRatio));r.setSize(w,h);cam.aspect=w/h;cam.updateProjectionMatrix();r.render(scene,cam)}
return{zeigen};
}
