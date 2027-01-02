import * as THREE from 'three';
export function tiere(scene){
const M=(c,o={})=>new THREE.MeshStandardMaterial({color:c,roughness:.55,...o});
function mesh(g,m,x=0,y=0,z=0,p=scene){const o=new THREE.Mesh(g,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const ball=(rad,m,x,y,z,p,sx=1,sy=1,sz=1)=>{const o=mesh(new THREE.SphereGeometry(rad,32,24),m,x,y,z,p);o.scale.set(sx,sy,sz);return o};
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
return {M,mesh,ball,animal}}
