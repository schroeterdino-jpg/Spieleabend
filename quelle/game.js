import {THREE,scene,r,cam,M,mesh,ball,glowM,animal,path,C,S,lava,embers,palms,sparksTop,vz,cv,EffectComposer,RenderPass,UnrealBloomPass,OutputPass} from './world.js';
import {online} from './online.js';
const $=id=>document.getElementById(id), V=(x,y,z)=>new THREE.Vector3(x,y,z), rnd=Math.random;
const COL=['red','blue','green','yellow'],KIND=['fox','mouse','frog','monkey'],NAME=['Fuchs','Maus','Frosch','Affe'],ART=['der Fuchs','die Maus','der Frosch','der Affe'],AKK=['den Fuchs','die Maus','den Frosch','den Affen'];
const HOME=[[-4.5,-4.5],[4.5,-4.5],[4.5,4.5],[-4.5,4.5]],Y=.28;
const W3=(x,z,y=Y)=>V(x*S,y,z*S);
const homePos=(c,i)=>W3(HOME[c][0]+(i%2?.52:-.52),HOME[c][1]+(i<2?-.52:.52));
const goalCell=(c,k)=>[[-4+k,0],[0,-4+k],[4-k,0],[0,4-k]][c];
const posOf=(pc,p=pc.p)=>p<0?homePos(pc.c,pc.i):p<40?W3(...path[(pc.c*10+p)%40]):W3(...goalCell(pc.c,p-40));
const SZ=0.95,pieces=[];
for(let c=0;c<4;c++)for(let i=0;i<4;i++){const o=animal(KIND[c],C[COL[c]]);o.scale.setScalar(SZ);pieces.push({c,i,p:-1,o,ph:rnd()*9,busy:false})}
const yawTo=(a,b)=>Math.atan2(b.x-a.x,b.z-a.z);
const restYaw=pc=>pc.p<0?[.5,-.5,-.4,.4][pc.c]:0;
function place(pc){pc.o.position.copy(posOf(pc));pc.o.rotation.set(0,restYaw(pc),0);pc.o.scale.setScalar(SZ)}
// ---------- tweening
let speed=1,slow=1;const tweens=[];
const tween=(dur,fn)=>new Promise(res=>tweens.push({t:0,dur,fn,res}));
const wait=d=>tween(d,()=>{});
// ---------- sound
let ac,muted=false;
function tone(f,d=.12,type='sine',vol=.2,slide=0,delay=0){if(muted)return;try{ac=ac||new AudioContext();const t=ac.currentTime+delay,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);if(slide)o.frequency.exponentialRampToValueAtTime(Math.max(30,f+slide),t+d);g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d)}catch(e){}}
function noise(d,vol,freq){if(muted)return;try{ac=ac||new AudioContext();const n=ac.sampleRate*d,b=ac.createBuffer(1,n,ac.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(rnd()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();s.buffer=b;f.type='lowpass';f.frequency.value=freq;g.gain.value=vol;s.connect(f).connect(g).connect(ac.destination);s.start()}catch(e){}}
const sHop=i=>tone(330+i*45,.11,'triangle',.22,160),sLand=()=>noise(.12,.35,500),sBoom=()=>{noise(.7,.9,700);tone(140,.5,'sawtooth',.25,-100);tone(900,.8,'sine',.15,-700,.1)},sYay=()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,'square',.09,0,i*.09));
const buzz=v=>{try{navigator.vibrate&&navigator.vibrate(v)}catch(e){}};
// ---------- particles
const parts=[],sg=new THREE.SphereGeometry(1,8,6);
const starS=new THREE.Shape();for(let i=0;i<10;i++){const a=i*Math.PI/5+1.5708,d=i%2?.42:1;starS[i?'lineTo':'moveTo'](Math.cos(a)*d,Math.sin(a)*d)}
const stg=new THREE.ShapeGeometry(starS);
const mats={};const gm=c=>mats[c]||(mats[c]=new THREE.MeshBasicMaterial({color:c,side:THREE.DoubleSide}));
function spawn(pos,col,size,vel,life,grav=9,star=false){const o=new THREE.Mesh(star?stg:sg,gm(col));o.position.copy(pos);o.scale.setScalar(size);scene.add(o);parts.push({o,v:vel,life,max:life,size,grav,star})}
function burst(p,n,cols,sp,size,star){for(let i=0;i<n;i++){const a=rnd()*6.283,s=sp*(.4+rnd()*.8);spawn(p,cols[i%cols.length],size*(.6+rnd()*.8),V(Math.cos(a)*s,sp*(.5+rnd()),Math.sin(a)*s),.7+rnd()*.8,9,star)}}
const dust=p=>{for(let i=0;i<10;i++){const a=i/10*6.283;spawn(V(p.x,.35,p.z),0xe8c9a0,.07,V(Math.cos(a)*2,.5,Math.sin(a)*2),.35,2)}};
const rings=[];
function shockwave(p,col){const o=new THREE.Mesh(new THREE.TorusGeometry(1,.07,8,48),new THREE.MeshBasicMaterial({color:col,transparent:true}));o.rotation.x=Math.PI/2;o.position.set(p.x,.4,p.z);scene.add(o);rings.push({o,t:0})}
// ---------- camera
const focus=V(0,0,-3.2);let follow=null,zoom=1,shake=0;const look=focus.clone();let curZoom=1;
function resize(){W=innerWidth;H=innerHeight;r.setSize(W,H);comp.setSize(W,H);cam.aspect=W/H;cam.updateProjectionMatrix()}
let W=innerWidth,H=innerHeight;
const comp=new EffectComposer(r);comp.setPixelRatio(Math.min(devicePixelRatio,1.5));comp.addPass(new RenderPass(scene,cam));comp.addPass(new UnrealBloomPass(new THREE.Vector2(W/2,H/2),.5,.5,.88));comp.addPass(new OutputPass());
addEventListener('resize',resize);
function camUpdate(dt){const a=W/H,el=46*Math.PI/180;const base=Math.max(6.2/(Math.tan(22*Math.PI/180)*a)+6.5,33);
const k=1-Math.exp(-dt*3);look.copy(focus);curZoom=1;
const d=base*curZoom;cam.position.set(look.x,look.y+Math.sin(el)*d,look.z+Math.cos(el)*d);cam.lookAt(look);
if(shake>0){cam.position.x+=(rnd()-.5)*shake;cam.position.y+=(rnd()-.5)*shake;shake=Math.max(0,shake-dt*1.4)}}
// ---------- dice
const face=n=>cv(256,256,g=>{g.fillStyle='#fff8ea';g.fillRect(0,0,256,256);g.fillStyle='#c8141c';const p={1:[[1,1]],2:[[0,0],[2,2]],3:[[0,0],[1,1],[2,2]],4:[[0,0],[2,0],[0,2],[2,2]],5:[[0,0],[2,0],[1,1],[0,2],[2,2]],6:[[0,0],[2,0],[0,1],[2,1],[0,2],[2,2]]}[n];for(const[a,b]of p){g.beginPath();g.arc(62+a*66,62+b*66,26,0,7);g.fill()}});
const die=mesh(new THREE.BoxGeometry(1.2,1.2,1.2),[3,4,6,1,2,5].map(n=>M(0xffffff,{map:face(n),roughness:.25,emissive:0x221a10})),0,.1,7.7);
const NORM={3:V(1,0,0),4:V(-1,0,0),6:V(0,1,0),1:V(0,-1,0),2:V(0,0,1),5:V(0,0,-1)};
const DIE=V(0,.1,7.7);
async function rollDie(n,c){const end=new THREE.Quaternion().setFromUnitVectors(NORM[n],V(0,1,0));end.premultiply(new THREE.Quaternion().setFromAxisAngle(V(0,1,0),(rnd()-.5)*.9));
const from=DIE,to=DIE,axis=V(rnd()-.5,rnd()-.5,rnd()-.5).normalize();let bounce=0;
await tween(1.05,t=>{const e=1-(1-t)**2;die.position.lerpVectors(from,to,e);const b=Math.abs(Math.cos(t*Math.PI*2.5))*(1-t)**1.5*2.2;die.position.y=DIE.y+b;
const k=Math.floor(t*2.5+.5);if(k>bounce&&k<3){bounce=k;tone(220-k*30,.07,'square',.18);noise(.07,.4,1800);dust(die.position)}
die.quaternion.setFromAxisAngle(axis,(1-t)**2*14).multiply(end)});
burst(die.position,n==6?30:8,n==6?[0xffe23a,0xff7a00]:[0xffd080],n==6?4:2,.1,n==6);if(n==6){sYay();buzz(60)}
await wait(.4);follow=null}
// ---------- moves
const own=(c,p)=>pieces.find(q=>q.c==c&&q.p==p);
const enemyAt=(c,p)=>p<0||p>39?null:pieces.find(q=>q.c!=c&&q.p>=0&&q.p<40&&(q.c*10+q.p)%40==(c*10+p)%40);
function legal(c,n){const mine=pieces.filter(q=>q.c==c);let list=[];
for(const q of mine){if(q.p<0){if(n==6&&!own(c,0)&&!list.some(m=>m.q.p<0))list.push({q,to:0})}else{const to=q.p+n;if(to<=43&&!own(c,to))list.push({q,to})}}
const waiting=mine.some(q=>q.p<0);
if(waiting){if(n==6){const out=list.filter(m=>m.q.p<0);if(out.length)return out}
 const s=list.filter(m=>m.q.p==0);if(s.length)return s}
return list}
const threeTries=c=>{const mine=pieces.filter(q=>q.c==c);if(mine.some(q=>q.p>=0&&q.p<40))return false;
return mine.filter(q=>q.p>=40).every(q=>{for(let k=q.p+1;k<=43;k++)if(!own(c,k))return false;return true})};
async function hop(o,to,h,dur,i){const from=o.position.clone(),yaw=yawTo(from,to);
await tween(dur,t=>{o.rotation.y=yaw;o.position.lerpVectors(from,to,t);o.position.y+=Math.sin(Math.PI*t)*h;const st=Math.sin(Math.PI*t)*.22;o.scale.set(SZ*(1-st*.6),SZ*(1+st),SZ*(1-st*.6));o.rotation.x=Math.sin(t*6.283)*.18});
sHop(i%8);dust(to);await tween(.07,t=>{const q=Math.sin(Math.PI*t)*.28;o.scale.set(SZ*(1+q*.6),SZ*(1-q),SZ*(1+q*.6))})}
async function cheer(o){sYay();const y=o.position.y,yaw=o.rotation.y;await tween(.7,t=>{o.position.y=y+Math.sin(Math.PI*t)*1.6;o.rotation.y=yaw+t*6.283});burst(o.position,18,[0xffe23a,0xffffff],3,.14,true)}
async function knockHome(v){const o=v.o,from=o.position.clone(),to=homePos(v.c,v.i),mid=from.clone().lerp(to,.5);mid.y=9;
const curve=new THREE.QuadraticBezierCurve3(from,mid,to);v.p=-1;v.busy=true;follow=o;zoom=.75;
await tween(1.5,t=>{o.position.copy(curve.getPoint(t));o.rotation.set(t*12.57,t*6,t*9.42);o.scale.setScalar(SZ+Math.sin(Math.PI*t)*.6);slow=t<.45?.45:1;if(rnd()<.6)spawn(o.position,rnd()<.5?0xffd000:0xff7a00,.09,V(0,0,0),.5,0)});
slow=1;place(v);v.busy=false;sLand();dust(to);shake=.25;burst(to,10,[0xffe23a],2.5,.14,true)}
async function move(m){const{q,to}=m,o=q.o;q.busy=true;follow=o;zoom=.78;
const victim=enemyAt(q.c,to);
if(q.p<0){await tween(.25,t=>o.scale.set(SZ*(1+t*.25),SZ*(1-t*.3),SZ*(1+t*.25)));burst(o.position,16,[C[COL[q.c]],0xffffff],3,.11,true);if(victim)await strike(q,posOf(q,0),victim);else{await hop(o,posOf(q,0),3,.7,4);shockwave(o.position,C[COL[q.c]])}q.p=0}
else{for(let p=q.p+1;p<=to;p++){const blocker=p<to&&pieces.some(x=>x!=q&&x.o.position.distanceTo(posOf(q,p))<.3);
 if(p==to&&victim)await strike(q,posOf(q,p),victim);else await hop(o,posOf(q,p),blocker?2:.85,.25,p-q.p)}
 const wasGoal=q.p>=40;q.p=to;if(to>=40&&!wasGoal){shockwave(o.position,0xffd34d);await cheer(o)}}
await tween(.25,(t)=>{o.rotation.y+=(restYaw(q)-o.rotation.y)*t;o.rotation.x*=1-t});place(q);q.busy=false;follow=null}
async function strike(q,target,victim){const o=q.o,from=o.position.clone();o.rotation.y=yawTo(from,target);msg(`${cap(ART[q.c])} schmeißt ${AKK[victim.c]} raus!`);
await tween(.3,t=>o.scale.set(SZ*(1+t*.3),SZ*(1-t*.35),SZ*(1+t*.3)));tone(200,.5,'sawtooth',.12,700);
follow=o;zoom=.68;await tween(.75,t=>{o.position.lerpVectors(from,target,t);o.position.y+=Math.sin(Math.PI*t)*4;o.scale.setScalar(SZ+Math.sin(Math.PI*t)*.5);o.rotation.x=t*6.283;slow=t>.6?.4:1});
slow=1;o.rotation.x=0;o.scale.setScalar(SZ);sBoom();buzz([80,40,160]);shake=.9;shockwave(target,0xffb020);burst(target,40,[0xffe23a,0xff7a00,0xffffff],6,.17,true);flash();
await knockHome(victim);follow=o;await cheer(o)}
const cap=s=>s[0].toUpperCase()+s.slice(1);
// ---------- AI
function choose(list){let best,bs=-1e9;for(const m of list){const{q,to}=m;let s=to+rnd()*3;
if(enemyAt(q.c,to))s+=100;if(q.p<0)s+=60;if(to>=40&&q.p<40)s+=70;
const danger=p=>p<0||p>39?0:pieces.filter(e=>e.c!=q.c&&e.p>=0&&e.p<40).some(e=>{const d=((q.c*10+p)-(e.c*10+e.p)+80)%40;return d>0&&d<=6&&e.p+d<40})?1:0;
s+=danger(q.p)*30-danger(to)*35;if(s>bs){bs=s;best=m}}return best}
// ---------- turns
let types=[1,2,2,2],turn=0,running=false,gen=0;
const msg=t=>{$('msg').textContent=t};
function flash(){const f=$('flash');f.style.transition='none';f.style.opacity=.75;requestAnimationFrame(()=>{f.style.transition='opacity .5s';f.style.opacity=0})}
function banner(){if(net.aktiv&&types[turn]==1)buzz(40);const h='#'+C[COL[turn]].toString(16).padStart(6,'0');$('who').textContent=net.aktiv&&types[turn]==1?'Du bist dran!':`${NAME[turn]} ist dran`+(types[turn]==2?' 🤖':'');$('who').style.background=h;$('who').style.color=turn==3?'#3a2000':'#fff';$('roll').style.setProperty('--c',h)}
const marks=[];for(let i=0;i<4;i++){const m=new THREE.Group();const t=new THREE.Mesh(new THREE.TorusGeometry(.55,.07,8,40),glowM(0xffffff));t.rotation.x=Math.PI/2;m.add(t);const a=new THREE.Mesh(new THREE.ConeGeometry(.25,.45,16),glowM(0xffffff));a.rotation.x=Math.PI;a.position.y=2.4;m.add(a);m.visible=false;scene.add(m);marks.push(m)}
let picking=null,rollRes=null;
function pick(list){return new Promise(res=>{picking={list,res};list.forEach((m,i)=>{marks[i].visible=true;marks[i].position.copy(m.q.o.position)});msg('Tippe auf deine Figur!')})}
r.domElement.addEventListener('pointerdown',e=>{if(!picking)return;let best,bd=Math.max(70,W*.14);
for(const m of picking.list){for(const y of[.4,1.2]){const v=m.q.o.position.clone();v.y+=y;v.project(cam);const d=Math.hypot((v.x+1)/2*W-e.clientX,(1-v.y)/2*H-e.clientY);if(d<bd){bd=d;best=m}}}
if(best){const p=picking;picking=null;marks.forEach(m=>m.visible=false);p.res(best)}});
$('roll').onclick=()=>{if(rollRes){const f=rollRes;rollRes=null;$('roll').hidden=true;f()}};
const waitRoll=()=>new Promise(res=>{rollRes=res;$('roll').hidden=false});
function save(){if(net.aktiv)return;try{localStorage.vr=JSON.stringify({types,turn,p:pieces.map(q=>q.p)})}catch(e){}}
const finished=c=>pieces.filter(q=>q.c==c).every(q=>q.p>=40);
const meins=()=>types[turn]==1||(types[turn]==2&&net.host);
const zug=erzeugen=>net.aktiv?net.naechstes(meins(),erzeugen):erzeugen();
const wurf=()=>1+(crypto.getRandomValues(new Uint32Array(1))[0]%6);
async function play(){const g=++gen;running=true;
while(g==gen){banner();save();let tries=threeTries(turn)?3:1;
 while(tries>0){if(types[turn]==1)msg(tries>1?`Würfle eine 6! (${tries} Versuche)`:'Würfle!');else if(types[turn]==3)msg(`Warte auf ${NAME[turn]} …`);
  const n=await zug(async()=>{if(types[turn]==1)await waitRoll();else await wait(.5);return wurf()});if(g!=gen)return;await rollDie(n,turn);if(g!=gen)return;
  const list=legal(turn,n);
  if(list.length){let m=list[0];if(list.length>1){const i=await zug(async()=>list.indexOf(types[turn]==1?await pick(list):choose(list)));m=list[i]}if(g!=gen)return;msg(`${NAME[turn]}: ${n}`);await move(m);if(g!=gen)return;
   if(finished(turn))return win(turn);
   if(n==6){msg('Eine 6 – nochmal!');tries=threeTries(turn)?3:1;save();continue}break}
  if(n==6){msg('Eine 6 – nochmal!');continue}
  tries--;msg(tries?`Nur eine ${n}. Noch ${tries}×`:`Eine ${n} – kein Zug möglich.`);await wait(.6)}
 do turn=(turn+1)%4;while(!types[turn])}}
// ---------- win
let erupt=0,winner=null;
function win(c){running=false;winner=c;erupt=1;try{delete localStorage.vr}catch(e){}$('roll').hidden=true;$('who').textContent=`${NAME[c]} GEWINNT!`;msg('Der Vulkan bricht aus!');sBoom();buzz([200,80,200,80,400]);sYay();shake=1.2;
$('over').hidden=false}
// ---------- menu
function clearFx(){for(const p of parts)scene.remove(p.o);parts.length=0;for(const x of rings)scene.remove(x.o);rings.length=0}
function reset(saved){gen++;tweens.length=0;picking=null;rollRes=null;slow=1;follow=null;erupt=0;winner=null;clearFx();marks.forEach(m=>m.visible=false);
pieces.forEach((q,k)=>{q.p=saved?saved.p[k]:-1;q.busy=false;place(q)});die.position.copy(DIE);die.quaternion.identity()}
const LAB=['Aus','Mensch','Computer'];
function menuDraw(){$('players').innerHTML='';for(let c=0;c<4;c++){const b=document.createElement('button');b.style.borderColor='#'+C[COL[c]].toString(16).padStart(6,'0');b.innerHTML=`<b>${['🦊','🐭','🐸','🐵'][c]} ${NAME[c]}</b><span>${LAB[types[c]]}</span>`;b.onclick=()=>{types[c]=(types[c]+1)%3;menuDraw()};$('players').appendChild(b)}
$('go').disabled=types.filter(t=>t).length<2}
function getSave(){try{return JSON.parse(localStorage.vr)}catch(e){return null}}
function openMenu(){net.ende();reset();running=false;$('menu').hidden=false;$('hud').hidden=true;$('over').hidden=true;$('roll').hidden=true;$('cont').hidden=!getSave();menuDraw()}
function start(saved){if(saved){types=saved.types;turn=saved.turn}else turn=types.findIndex(t=>t);reset(saved);$('menu').hidden=true;$('hud').hidden=false;$('over').hidden=true;tone(440,.2,'triangle',.2,440);play()}
const net=online({menue:()=>openMenu(),
 start:t=>{types=t;turn=0;reset();$('hud').hidden=false;$('over').hidden=true;tone(440,.2,'triangle',.2,440);play()},
 abbruch:t=>{openMenu();$('hinweis').textContent=t;$('hinweis').hidden=false;setTimeout(()=>$('hinweis').hidden=true,5000)}});
$('go').onclick=()=>start();$('cont').onclick=()=>start(getSave());
$('menubtn').onclick=()=>{$('ask').hidden=false};$('no').onclick=()=>{$('ask').hidden=true};$('yes').onclick=()=>{$('ask').hidden=true;openMenu()};
$('again').onclick=openMenu;
$('mute').onclick=()=>{muted=!muted;$('mute').textContent=muted?'🔇':'🔊'};
// ---------- loop
let last=performance.now(),T=0;
function step(real){const dt=real*speed*slow;T+=real;
for(let i=tweens.length-1;i>=0;i--){const w=tweens[i];if(!w)continue;w.t+=dt;const k=Math.min(1,w.t/w.dur);w.fn(k);if(k>=1){tweens.splice(i,1);w.res()}}
for(const q of pieces)if(!q.busy){const active=running&&q.c==turn;q.o.position.y=Y+(active?Math.abs(Math.sin(T*3+q.ph))*.09:0);const b=Math.sin(T*2+q.ph)*.025;q.o.scale.set(SZ*(1-b),SZ*(1+b),SZ*(1-b));
 if(winner!==null&&q.c==winner){q.o.position.y=Y+Math.abs(Math.sin(T*6+q.ph))*1.3;q.o.rotation.y+=real*5}}
marks.forEach(m=>{if(m.visible){m.children[0].scale.setScalar(1+Math.sin(T*7)*.12);m.children[1].position.y=2.4+Math.sin(T*6)*.25}});
for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;if(p.life<=0){scene.remove(p.o);parts.splice(i,1);continue}p.v.y-=p.grav*dt;p.o.position.addScaledVector(p.v,dt);p.o.scale.setScalar(p.size*Math.min(1,p.life/p.max*2));if(p.star){p.o.quaternion.copy(cam.quaternion);p.o.rotateZ(p.life*6)}}
for(let i=rings.length-1;i>=0;i--){const g=rings[i];g.t+=dt*1.8;if(g.t>=1){scene.remove(g.o);g.o.geometry.dispose();g.o.material.dispose();rings.splice(i,1);continue}g.o.scale.setScalar(.3+g.t*3);g.o.material.opacity=1-g.t}
lava.offset.x=T*.006;lava.offset.y=Math.sin(T*.2)*.02;
for(const e of embers){e.position.y+=real*(.4+e.scale.x);if(e.position.y>9)e.position.y=-2;e.position.x+=Math.sin(T+e.position.y)*real*.15}
for(const s of sparksTop){s.position.y+=real*(erupt?9:1.2);if(s.position.y>(erupt?20:13)){s.position.y=4;s.position.x=(rnd()-.5)*(erupt?14:5)}}
palms.forEach((p,i)=>p.rotation.z=Math.sin(T*.9+i)*.035);
if(erupt){if(rnd()<.5)spawn(V((rnd()-.5)*3,4,vz),rnd()<.5?0xffb000:0xff4a00,.35,V((rnd()-.5)*14,8+rnd()*12,(rnd())*8),3,9);
 if(rnd()<.06){const p=V((rnd()-.5)*12,3+rnd()*5,(rnd()-.5)*8);burst(p,30,[[0xff4d6d,0xffffff],[0x4dd2ff,0xffffff],[0x7dff6a,0xffe23a]][Math.floor(rnd()*3)],4,.12,true);noise(.25,.3,2500)}}
camUpdate(real)}
function frame(now){const real=Math.min(.05,(now-last)/1000);last=now;step(real);comp.render();requestAnimationFrame(frame)}
resize();openMenu();requestAnimationFrame(frame);
window.__t={waehle:()=>{if(!picking)return false;const p=picking;picking=null;marks.forEach(m=>m.visible=false);p.res(p.list[p.list.length-1]);return true},zustand:()=>JSON.stringify([pieces.map(q=>q.p),winner,turn]),pieces,start,move,legal,set:(s)=>{speed=s},types:t=>{types=t},st:()=>({turn,running,winner}),step,strike};
