// Warteraum und Zug-Austausch
import {eroeffnen,beitreten} from './netz.js';
export function online(api){
  const $=id=>document.getElementById(id),NAMEN=['🦊 Fuchs','🐭 Maus','🐸 Frosch','🐵 Affe'];
  let s=null;
  const text=t=>{$('lstat').textContent=t};
  function zeigen(){
    if(!s)return;
    $('lliste').innerHTML=s.leute.map((id,i)=>`<div>${NAMEN[i]}${i==s.platz?' – du':''}</div>`).join('');
    $('llos').hidden=$('lfill').hidden=!s.host;$('llos').disabled=s.leute.length<2;
    $('lfill').textContent='Andere Tiere: '+(s.fill?'Computer':'aus');
  }
  const lobby=()=>s.net.send({t:'lobby',leute:s.leute,fill:s.fill});
  const startMsg=()=>s.net.send({t:'start',leute:s.leute,types:s.types,seed:s.seed,stufe:s.stufe});
  function losgehen(types){
    s.laeuft=true;$('lobby').hidden=true;
    api.start(types.map((ty,c)=>ty==2?2:ty==0?0:c==s.platz?1:3),s.seed,s.stufe);
  }
  // Ereignis Nummer k: selbst erzeugt oder vom anderen Handy erwartet. Fehlt eines, wird nachgefragt.
  function naechstes(eigen,erzeugen){
    const ich=s,k=ich.k++;
    if(eigen)return erzeugen().then(v=>{if(s===ich){ich.gesendet[k]=v;ich.net.send({t:'zug',k,v})}return v});
    return new Promise(res=>{
      if(k in ich.da)return res(ich.da[k]);
      const frage=setInterval(()=>{if(s!==ich)return clearInterval(frage);ich.net.send({t:'fehlt',k})},2500);
      ich.warte={k,res:v=>{clearInterval(frage);ich.warte=null;res(v)}};
    });
  }
  function empfangen(m){
    if(!s||!s.net)return;
    if(m.t=='zug'){s.da[m.k]=m.v;if(s.warte&&s.warte.k==m.k)s.warte.res(m.v)}
    else if(m.t=='fehlt'){if(m.k in s.gesendet)s.net.send({t:'zug',k:m.k,v:s.gesendet[m.k]})}
    else if(m.t=='ende'){if(s.laeuft||!s.host){if(s.leute.includes(m.von)){const n=NAMEN[s.leute.indexOf(m.von)];api.abbruch(n+' hat das Spiel verlassen.');}}
      else{s.leute=s.leute.filter(x=>x!=m.von);lobby();zeigen()}}
    else if(m.t=='rein'&&s.host){
      if(s.laeuft){if(s.leute.includes(m.von))startMsg();return}
      if(!s.leute.includes(m.von)&&s.leute.length<4)s.leute.push(m.von);
      if(s.leute.includes(m.von)){lobby();zeigen();text('Alle da? Dann „Los geht’s“.')}
    }
    else if(!s.host&&(m.t=='lobby'||m.t=='start')&&!s.laeuft){
      const p=m.leute.indexOf(s.net.ich);if(p<0)return;
      s.platz=p;s.leute=m.leute;clearInterval(s.klopfen_voll);
      if(m.t=='start'){clearInterval(s.klopfen);s.seed=m.seed;s.stufe=m.stufe;losgehen(m.types)}
      else{s.fill=m.fill;zeigen();text('Verbunden. Warte auf den Start …')}
    }
  }
  function neu(host){s={host,leute:[],platz:0,fill:true,k:0,da:{},gesendet:{},laeuft:false};
    $('lobby').hidden=false;$('menu').hidden=true;$('lliste').innerHTML='';$('llos').hidden=$('lfill').hidden=true;$('lcode').textContent='';$('lein').hidden=host;return s}
  const status=ich=>an=>{if(s===ich)$('netzweg').hidden=an||!ich.net};
  async function host(){
    const ich=neu(true);text('Verbinde …');
    try{const net=await eroeffnen(empfangen,status(ich));if(s!==ich)return net.zu();ich.net=net;ich.leute=[net.ich];
      $('lcode').textContent=net.code;text('Gib diesen Code auf dem anderen Handy ein.');zeigen()}
    catch(e){if(s===ich)text('Keine Verbindung. Prüfe dein Internet.')}
  }
  function gast(){neu(false);text('Gib den Code vom anderen Handy ein.');$('lzahl').value=''}
  async function verbinden(){
    const code=$('lzahl').value.replace(/\D/g,'');if(code.length!=4)return text('Der Code hat 4 Ziffern.');
    const ich=s;$('lein').hidden=true;text('Verbinde …');
    try{const net=await beitreten(code,empfangen,status(ich));if(s!==ich)return net.zu();ich.net=net;
      const rein=()=>net.send({t:'rein'});rein();let n=0;
      ich.klopfen=setInterval(()=>{if(s!==ich||ich.laeuft)return clearInterval(ich.klopfen);rein();if(++n==4&&!ich.leute.length)text('Kein Spiel mit diesem Code gefunden. Stimmt er?')},2000)}
    catch(e){if(s===ich){$('lein').hidden=false;text('Keine Verbindung. Prüfe dein Internet.')}}
  }
  function ende(){if(!s)return;const a=s;s=null;clearInterval(a.klopfen);if(a.net){a.net.send({t:'ende'});setTimeout(a.net.zu,600)}$('lobby').hidden=true;$('netzweg').hidden=true}
  $('hosten').onclick=host;$('joinen').onclick=gast;$('lok').onclick=verbinden;
  $('lfill').onclick=()=>{s.fill=!s.fill;lobby();zeigen()};
  $('llos').onclick=()=>{s.seed=Math.floor(Math.random()*4e9);s.stufe=api.stufe?.();s.types=[0,1,2,3].map(c=>c<s.leute.length?1:s.fill?2:0);startMsg();losgehen(s.types)};
  $('lzurueck').onclick=()=>{ende();api.menue()};
  return {ende,naechstes,get aktiv(){return !!s&&s.laeuft},get host(){return !!s&&s.host},get offen(){return !!s}};
}
