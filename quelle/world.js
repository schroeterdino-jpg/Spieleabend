import * as THREE from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
let seed=7;const R=()=>(seed=(seed*16807)%2147483647)/2147483647;
let W=innerWidth,H=innerHeight;const scene=new THREE.Scene();
const r=new THREE.WebGLRenderer({antialias:true,powerPreference:'high-performance'});r.setPixelRatio(Math.min(devicePixelRatio,2));r.setSize(W,H);r.shadowMap.enabled=true;r.shadowMap.type=THREE.PCFSoftShadowMap;r.toneMapping=THREE.ACESFilmicToneMapping;r.toneMappingExposure=1.05;document.body.prepend(r.domElement);
scene.fog=new THREE.FogExp2(0x3a0f22,.012);
const cv=(w,h,f)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'));const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;return t};
scene.background=cv(8,512,g=>{const q=g.createLinearGradient(0,0,0,512);q.addColorStop(0,'#0b0824');q.addColorStop(.2,'#3a1450');q.addColorStop(.34,'#c2401c');q.addColorStop(.5,'#3a0c10');q.addColorStop(1,'#100305');g.fillStyle=q;g.fillRect(0,0,8,512)});
const cam=new THREE.PerspectiveCamera(44,W/H,.1,300);cam.position.set(0,23.5,24);cam.lookAt(0,0,-3.4);
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,...o});
function mesh(g,m,x=0,y=0,z=0,p=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const ball=(rad,m,x,y,z,p,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(rad,32,24),m,x,y,z,p);o.scale.set(sx,sy,sz);return o};
scene.add(new THREE.HemisphereLight(0x9a8cff,0x6a2008,.9));
const sun=new THREE.DirectionalLight(0xfff0dd,2.4);sun.position.set(-10,20,10);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);Object.assign(sun.shadow.camera,{left:-14,right:14,top:14,bottom:-14});sun.shadow.bias=-.0004;scene.add(sun);
const rim=new THREE.DirectionalLight(0xff6a20,1.6);rim.position.set(6,5,-14);scene.add(rim);
// lava
const lava=cv(1024,1024,g=>{g.fillStyle='#ff6a00';g.fillRect(0,0,1024,1024);for(let i=0;i<300;i++){const x=R()*1024,y=R()*1024,s=18+R()*45;g.fillStyle=['#1c0804','#2a0c05','#3b1206'][i%3];g.shadowColor='#ffb000';g.shadowBlur=22;g.beginPath();for(let k=0;k<8;k++){const a=k/8*6.283,d=s*(.7+R()*.6);g.lineTo(x+Math.cos(a)*d,y+Math.sin(a)*d)}g.fill()}});
lava.wrapS=lava.wrapT=THREE.RepeatWrapping;lava.repeat.set(3,3);const lp=mesh(new THREE.PlaneGeometry(150,150),new THREE.MeshStandardMaterial({color:0,emissive:0xffffff,emissiveMap:lava,emissiveIntensity:.95}),0,-3.2,0);lp.rotation.x=-Math.PI/2;
// rock island
const rock=M(0x3a2a2a,{roughness:.95,flatShading:true});
function rocky(rt,rb,h,y){const g=new THREE.CylinderGeometry(rt,rb,h,28,4);const p=g.attributes.position;for(let i=0;i<p.count;i++){const a=Math.atan2(p.getZ(i),p.getX(i)),k=1+.07*Math.sin(a*7+p.getY(i)*3)+.04*Math.sin(a*13);p.setX(i,p.getX(i)*k);p.setZ(i,p.getZ(i)*k)}g.computeVertexNormals();return mesh(g,rock,0,y,0)}
rocky(9.2,6.8,3,-2);
mesh(new RoundedBoxGeometry(12.6,.9,12.6,4,.35),M(0x6b3f22),0,-.5,0);
mesh(new RoundedBoxGeometry(12.1,.3,12.1,4,.12),M(0xd9b478,{roughness:.8}),0,0,0);
const C={red:0xe8231f,blue:0x1877f2,green:0x22b53a,yellow:0xffc400};
const S=1.04;
function field(x,z,col,glow=0){mesh(new THREE.CylinderGeometry(.46,.5,.14,40),M(0x2b1a12),x*S,.17,z*S);mesh(new THREE.CylinderGeometry(.39,.39,.1,40),M(col||0xfff3d8,{roughness:.3,emissive:col||0,emissiveIntensity:glow}),x*S,.23,z*S)}
const path=[];const line=(a,b)=>{const n=Math.max(Math.abs(b[0]-a[0]),Math.abs(b[1]-a[1]));for(let i=0;i<n;i++)path.push([a[0]+Math.sign(b[0]-a[0])*i,a[1]+Math.sign(b[1]-a[1])*i])};
const P=[[-5,-1],[-1,-1],[-1,-5],[1,-5],[1,-1],[5,-1],[5,1],[1,1],[1,5],[-1,5],[-1,1],[-5,1],[-5,-1]];for(let i=0;i<P.length-1;i++)line(P[i],P[i+1]);
const st={'-5,-1':C.red,'1,-5':C.blue,'5,1':C.green,'-1,5':C.yellow};
path.forEach(([x,z])=>field(x,z,st[x+','+z]));
for(let i=1;i<=4;i++){field(-i,0,C.red,.25);field(0,-i,C.blue,.25);field(i,0,C.green,.25);field(0,i,C.yellow,.25)}
const homes=[[-4.5,-4.5,C.red],[4.5,-4.5,C.blue],[4.5,4.5,C.green],[-4.5,4.5,C.yellow]];
for(const[hx,hz,c]of homes){for(const dx of[-.52,.52])for(const dz of[-.52,.52])field(hx+dx,hz+dz,c,.2)}
// centre mini volcano
mesh(new THREE.CylinderGeometry(.22,.62,.75,10),M(0x4a2c22,{flatShading:true}),0,.5,0);ball(.2,M(0xffaa00,{emissive:0xff6a00,emissiveIntensity:2.5}),0,.88,0,scene);
// animals
const white=M(0xffffff,{roughness:.2}),black=M(0x0a0a0a,{roughness:.1}),pink=M(0xff8fa8);
function eyes(h,y,z,dx,s){for(const k of[-1,1]){ball(s,white,k*dx,y,z,h);ball(s*.62,black,k*dx,y,z+s*.62,h);ball(s*.2,M(0xffffff,{emissive:0xffffff}),k*dx+s*.2,y+s*.25,z+s*1.2,h)}}
function smile(h,y,z,w){const t=mesh(new THREE.TorusGeometry(w,.02,8,24,Math.PI),black,0,y,z,h);t.rotation.z=Math.PI}
function animal(kind,col){const g=new THREE.Group(),m=M(col,{roughness:.38});scene.add(g);
const light=M({fox:0xfff1e0,monkey:0xf2c79a,mouse:0xd5ecff,frog:0xe4ffb0}[kind]);
const base=mesh(new THREE.CylinderGeometry(.43,.47,.12,40),M(col,{metalness:.5,roughness:.25}),0,.06,0,g);
ball(.34,m,0,.45,0,g,1,1.05,.95);ball(.23,light,0,.43,.17,g,1,1.15,.75);
for(const k of[-1,1]){ball(.13,m,k*.22,.17,.17,g,1,.6,1.35);const a=mesh(new THREE.CapsuleGeometry(.075,.24,6,12),m,k*.36,.52,.06,g);a.rotation.z=k*.75}
const h=new THREE.Group();h.position.set(0,1.02,.03);g.add(h);h.rotation.x=-.3;
ball(.4,m,0,0,0,h,1.05,.95,.95);
if(kind=='fox'){for(const k of[-1,1]){const e=mesh(new THREE.ConeGeometry(.17,.42,20),m,k*.25,.4,0,h);e.rotation.z=-k*.35;const i=mesh(new THREE.ConeGeometry(.09,.25,16),black,k*.25,.39,.08,h);i.rotation.z=-k*.35;ball(.19,light,k*.18,-.12,.25,h,1,.8,.8)}const s=mesh(new THREE.ConeGeometry(.17,.34,24),light,0,-.08,.47,h);s.rotation.x=Math.PI/2;ball(.065,black,0,-.07,.65,h);eyes(h,.09,.32,.16,.095);
const t=ball(.2,m,.28,.4,-.35,g,.9,1.6,.9);t.rotation.z=-.6;ball(.13,light,.47,.66,-.35,g)}
if(kind=='monkey'){for(const k of[-1,1]){ball(.17,m,k*.43,.02,0,h,1,1,.5);ball(.11,light,k*.44,.02,.07,h,1,1,.4);ball(.17,light,k*.13,.05,.27,h,1,1.1,.6)}ball(.23,light,0,-.14,.28,h,1.15,.8,.85);eyes(h,.08,.35,.13,.095);ball(.04,black,0,-.08,.48,h);smile(h,-.16,.48,.1);
const t=mesh(new THREE.TorusGeometry(.24,.055,10,30,4.6),m,.34,.48,-.3,g);t.rotation.y=.5}
if(kind=='mouse'){for(const k of[-1,1]){ball(.27,m,k*.38,.33,-.04,h,1,1,.28);ball(.19,pink,k*.38,.33,.03,h,1,1,.2)}ball(.17,light,0,-.12,.33,h,1.2,.8,1);ball(.07,pink,0,-.07,.5,h);eyes(h,.08,.33,.15,.1);
for(const k of[-1,1])for(const d of[-.06,.04]){const w=mesh(new THREE.CylinderGeometry(.008,.008,.34),white,k*.27,-.12+d,.4,h);w.rotation.z=Math.PI/2+k*d*3}}
if(kind=='frog'){for(const k of[-1,1]){ball(.18,m,k*.22,.33,.08,h);eyes(Object.assign(new THREE.Group(),{}),0,0,0,0);ball(.125,white,k*.22,.36,.2,h);ball(.075,black,k*.22,.36,.305,h);ball(.025,white,k*.2,.39,.375,h)}ball(.3,light,0,-.17,.14,h,1.2,.6,.95);smile(h,-.02,.4,.2);ball(.07,pink,-.28,-.05,.3,h,1,.6,.5);ball(.07,pink,.28,-.05,.3,h,1,.6,.5)}
g.scale.setScalar(1.12);return g}
const glowM=c=>new THREE.MeshBasicMaterial({color:c});
// volcano
const vg=new THREE.ConeGeometry(11,12,40,14,true);const vp=vg.attributes.position;for(let i=0;i<vp.count;i++){if(vp.getY(i)>4.5){vp.setY(i,4.5);vp.setX(i,vp.getX(i)*1.5);vp.setZ(i,vp.getZ(i)*1.5)}const k=1+(R()-.5)*.14;vp.setX(i,vp.getX(i)*k);vp.setZ(i,vp.getZ(i)*k)}vg.computeVertexNormals();
const vz=-24;const embers=[],palms=[],sparksTop=[];mesh(vg,M(0x2c1a24,{flatShading:true,roughness:1}),0,-1,vz);
ball(2.6,glowM(0xff8a10),0,3.6,vz,scene,1,.35,1);
for(let i=0;i<6;i++){const pts=[];let a=.3+i*.5;for(let j=0;j<7;j++){const t=j/6,rad=3+t*9.3;a+=(R()-.5)*.14;pts.push(new THREE.Vector3(Math.cos(a)*rad,3.6-t*7.4,vz+Math.sin(a)*rad))}mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),40,.17,6),glowM(0xff5a00))}
for(let i=0;i<70;i++){const o=ball(.07+R()*.2,glowM(R()>.5?0xffc030:0xff4a00),(R()-.5)*(3+i*.1),4+R()*R()*9,vz+(R()-.5)*4,scene);o.castShadow=false;sparksTop.push(o)}
// palms
function palm(x,z,s,l){const g=new THREE.Group();g.position.set(x,-.6,z);g.scale.setScalar(s);scene.add(g);palms.push(g);let px=0;for(let i=0;i<7;i++){px=l*i*i*.035;const t=mesh(new THREE.CylinderGeometry(.22-i*.012,.27-i*.012,.6,10),M(0x8a5a2c,{flatShading:true}),px,i*.55,0,g);t.rotation.z=-l*i*.07}
for(let i=0;i<8;i++){const a=i/8*6.283,lg=new THREE.Group();lg.position.set(px,3.6,0);lg.rotation.y=a;g.add(lg);for(let j=0;j<7;j++){ball(.34-j*.03,M(j%2?0x1fa34a:0x2cc45a),.3+j*.28,.25*j-.07*j*j,0,lg,1.2,.2,.7)}}for(const k of[-.2,.2])ball(.2,M(0x6a3a14),px+k,3.35,.2,g)}
palm(-7.4,-6.2,1.15,-.6);palm(7.4,-6.2,1.15,.6);palm(-8.2,.5,.8,-.8);palm(8.2,1,.8,.8);
for(let i=0;i<220;i++)embers.push(ball(.015+R()*.05,glowM(R()>.4?0xffa020:0xff4500),(R()-.5)*24,R()*9-1,(R()-.5)*22,scene));
scene.traverse(o=>{if(o.material&&o.material.isMeshBasicMaterial)o.castShadow=false});lp.castShadow=false;scene.fog.density=.007;export {THREE,scene,r,cam,M,mesh,ball,glowM,animal,path,C,S,lava,embers,palms,sparksTop,vz,R,cv,EffectComposer,RenderPass,UnrealBloomPass,OutputPass};
