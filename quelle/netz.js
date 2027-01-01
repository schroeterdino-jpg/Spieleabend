// Verbindung zwischen zwei bis vier Handys über einen öffentlichen Vermittler (MQTT über WebSocket).
// Jedes Handy rechnet dasselbe Spiel; übertragen werden nur Würfelzahlen und gewählte Züge, fortlaufend nummeriert.
import * as paket from 'mqtt/dist/mqtt.esm';
const mqtt=paket.connect?paket:paket.default;
const VERMITTLER=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const url=i=>window.__vermittler||VERMITTLER[i];
const ich=Math.random().toString(36).slice(2,10);
function oeffnen(code,onMsg,onStatus){return new Promise((res,rej)=>{
  const topic=(window.__thema||'spieleabend-vulkan')+'/'+code;
  const c=mqtt.connect(url(code[0]<'5'?0:1),{connectTimeout:8000,reconnectPeriod:1500,keepalive:20});
  let da=false;const t=setTimeout(()=>{if(!da){c.end(true);rej(new Error('keine Verbindung'))}},10000);
  c.on('connect',()=>c.subscribe(topic,{qos:1},()=>{onStatus(true);if(!da){da=true;clearTimeout(t);res(net)}}));
  c.on('close',()=>onStatus(false));c.on('error',()=>{});
  c.on('message',(_,b)=>{let m;try{m=JSON.parse(b.toString())}catch(e){return}if(m&&m.von!==ich)onMsg(m)});
  const net={code,ich,send:o=>c.publish(topic,JSON.stringify({...o,von:ich}),{qos:1}),zu:()=>c.end()};
})}
export async function eroeffnen(onMsg,onStatus){
  const erst=1+Math.floor(Math.random()*9);
  for(const d of [erst,erst<5?7:2]){const code=String(d)+String(Math.floor(Math.random()*1000)).padStart(3,'0');
    try{return await oeffnen(code,onMsg,onStatus)}catch(e){}}
  throw new Error('keine Verbindung');
}
export const beitreten=(code,onMsg,onStatus)=>oeffnen(code,onMsg,onStatus);
