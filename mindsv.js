/* 마스터마음 온라인 총싸움 심판. 두 화면이 웹소켓으로 조작을 보내면 서버가 같은 규칙(mindsim.js)으로 계산해 초당 30번 상태를 돌려줌.
   들어오기: /api a:'mmjoin' {code,id} → 한 번 쓰는 열쇠 k → wss://…/mm?k=… . 결과는 방의 r.mmr={id,w} 로도 알려서, 연결이 끊겨도 판이 이어짐 */
const crypto=require('crypto'),{Sim,Brain,MAPS,PCE,NF,NE,ASim,ABrain,loFix,TSim,TBrain}=require('./mindsim.js');
const KD='PNBRQK',T=1/60,TICK=1000/30,INTRO=5400,duels=new Map(),keys=new Map();let hook=null,loop=null;
const r3=(k,v)=>typeof v=='number'?Math.round(v*1000)/1000:v,js=o=>JSON.stringify(o,r3),num=(v,a,b)=>typeof v=='number'&&isFinite(v)?v<a?a:v>b?b:v:0;
exports.init=h=>{hook=h};/* {room(code)→방, over(방,결과)} */
class Duel{
 constructor(r,d){this.code=r.code;this.id=d.id;const kd=d.t3?KD+'J':KD,A=kd.includes(d.a)?d.a:'P',B=kd.includes(d.d)?d.d:'P',mp=MAPS[d.map]?d.map:'board';this.ar=d.ar?1:0;this.t3=d.t3?1:0;this.pk=0;this.S=d.t3?new TSim({map:d.map,k:[A,B],mo:d.mo}):d.ar?new ASim(A,B,mp,Math.random,{mo:d.mo}):new Sim(A,B,mp);this.at=Date.now();this.P=[0,1].map(()=>({ws:null,rdy:0,q:[],ack:0,bud:0,last:0,br:null,wv:''}));this.hist=[];this.go=0;this.rd=0;this.end=0;this.ob=''}
 send(o,i){const t=js(o);for(const k of i==null?[0,1]:[i])this.P[k].ws?.send(t)}
 ready(i){const p=this.P[i];p.rdy=1;const n=Date.now();if(!this.rd)this.rd=n;p.gone=0;if(this.go)this.send({k:'go',ms:this.go-n},i);else if(this.P.every(q=>q.rdy||q.br)){if(!this.ar||this.t3)return this.start();/* 결투장: 20초 동안 무기 고르기 */if(!this.pk){this.pk=n+20000;this.send({k:'pick',ms:20000})}else this.send({k:'pick',ms:this.pk-n},i)}}
 lo(i,o){if(!this.ar||this.t3)return;const S=this.S;if(!this.go||Date.now()<this.go){if(!this.go)S.equip(S.E[i],loFix(o.lo));if(o.ok)this.P[i].lok=1}else if(!S.over)S.setLo(i,o.lo,o.ok)}
 start(){if(this.go)return;const n=this.t3?700:INTRO;this.go=Date.now()+n;this.send({k:'go',ms:n})}
 cmds(i,l){const p=this.P[i];if(!this.go||Date.now()<this.go||!Array.isArray(l))return;for(const c of l.slice(0,30))if(Array.isArray(c)&&c[0]>p.ack&&c[0]>(p.q[p.q.length-1]?.[0]||0)&&p.q.length<40)p.q.push(c)}
 /* 쏜 사람 화면에 상대가 보이던 자리로 잠깐 되돌려 판정 (최대 0.35초) */
 past(i,rt,now){const h=this.hist,t=Math.max(now-350,Math.min(now,num(rt,0,1e15)));if(!h.length)return null;let b=h.length-1;while(b>0&&h[b].t>t)b--;const A=h[b],B=h[b+1],k=B?Math.max(0,Math.min(1,(t-A.t)/(B.t-A.t||1))):0,p=A.p[1-i],q=B?B.p[1-i]:p;return p.map((v,n)=>v+(q[n]-v)*k)}
 run(i,c,now){const S=this.S,e=S.E[i],f=S.E[1-i],b=c[5]|0,I={x:num(c[1],-1,1),z:num(c[2],-1,1),yaw:num(c[3],-1e4,1e4),pit:num(c[4],-1.5,1.5),fire:b&1,jump:b&2,skill:b&4?b&512?2:1:0,walk:b&256,use:b&1024,reload:b&8,zoom:b&16,sel:b>>5&7};let o=null;
  if((b&5||e.chg>0||e.fan>0)&&f.hp>0){const p=this.past(i,c[6],now);if(p){o=[f.x,f.y,f.z];[f.x,f.y,f.z]=p}}S.stepE(e,I,T);if(o)[f.x,f.y,f.z]=o}
 tick(now){const S=this.S;
  if(!this.go&&this.ar&&this.pk){if(now>=this.pk||this.P.every(p=>p.br||p.lok))this.start();return}
  if(!this.go){if(this.ar&&!this.t3&&this.P.every(p=>p.br||p.rdy)){this.pk=now+(this.P.every(p=>p.br)?0:20000);this.send({k:'pick',ms:20000});return}if(this.P.every(p=>p.br||p.rdy)||this.rd&&now-this.rd>15000)this.start();else if(now-this.at>30000)this.auto();return}
  if(now<this.go)return;if(this.end){if(now-this.end>9000)this.kill();return}
  if(!this.pt){this.pt=now-TICK;for(const p of this.P)p.last=now}const dt=Math.min(.12,(now-this.pt)/1000);this.pt=now;S.clock(dt);
  this.hist.push({t:now,p:S.E.map(e=>[e.x,e.y,e.z])});if(this.hist.length>16)this.hist.shift();
  if(this.ar&&!S.over)this.P.forEach((p,i)=>{if(p.ws||p.br)p.gone=0;else{p.gone=p.gone||now;if(now-p.gone>25000)S.end(1-i,'quit')}});
  this.P.forEach((p,i)=>{p.bud=Math.min(.4,p.bud+dt*(p.q.length>6?1.1:1));
   if(p.br){while(p.bud>=T){p.bud-=T;S.stepE(S.E[i],p.br.act(T),T)}return}
   while(p.q.length&&p.bud>=T){p.bud-=T;const c=p.q.shift();p.ack=c[0];p.last=now;this.run(i,c,now)}
   if(!p.q.length&&now-p.last>300)while(p.bud>=T){p.bud-=T;S.stepE(S.E[i],{},T)}});
  for(let n=Math.max(1,Math.round(dt/T)),k=0;k<n;k++)S.stepW(dt/n);
  const ev=S.ev;S.ev=[];if(this.ar&&ev.some(x=>x.k=='spawn'||x.k=='round'))this.hist=[];const ob=js(S.objs.map(q=>[q.x,q.y,q.z,q.rt,q.held?q.held.i:-1])),wv=js(S.walls);
  const base={k:'s',t:now,l:S.left,ev,d:S.decs.map(d=>({i:d.i,k:d.k,x:d.x,y:d.y,z:d.z,yaw:d.yaw}))};if(this.ar&&!this.t3)base.q=S.pack();if(ob!=this.ob){this.ob=ob;base.o=JSON.parse(ob)}
  this.P.forEach((p,i)=>{if(!p.ws)return;const e=S.E[i],f=S.E[1-i],o={...base,a:p.ack,m:this.t3?S.mine(i):(S.NF||NF).map(k=>e[k]??null),f:this.t3?S.theirs(1-i):(S.NE||NE).map(k=>f[k]??null)};if(this.t3){o.q=S.packT(i);o.ev=S.evT(ev,i)}if(f.hook)o.fh=[f.hook.x,f.hook.y,f.hook.z];if(p.wv!=wv){p.wv=wv;o.w=S.walls}if(p.nw){p.nw=0;o.o=JSON.parse(ob)}if(S.over)o.over=this.t3&&i&&S.over.w>=0?{...S.over,w:1-S.over.w}:S.over;p.ws.send(js(o))});
  if(S.over)this.done()}
 done(){this.end=Date.now();const r=hook.room(this.code);if(r)hook.over(r,{id:this.id,w:this.S.over.w,pt:this.S.pt})}
 /* 아무도 못 들어오면 기물끼리 알아서 */
 auto(){if(this.ar){this.S.over={w:-1,why:'time'};this.go=1;return this.done()}const S=this.S,B=[new Brain(S,0,2),new Brain(S,1,2)];for(let n=0;!S.over&&n<6000;n++){S.step(T,[B[0].act(T),B[1].act(T)]);S.ev=[]}if(!S.over)S.over={w:1,why:'time'};this.go=1;this.done()}
 kill(){duels.delete(this.code);for(const p of this.P)p.ws?.close();for(const[k,v]of keys)if(v.D===this)keys.delete(k)}
}
const all=()=>{const now=Date.now();for(const D of duels.values()){try{D.tick(now)}catch(e){console.error('[총싸움 오류]',e&&e.stack||e);if(!D.S.over)D.S.over={w:1,why:'err'};if(!D.end)D.done();else D.kill()}}
 if(!duels.size){clearInterval(loop);loop=null}};
exports.join=(r,c,m)=>{let d=null;try{d=JSON.parse(r.g).mmd}catch{}if(r.mmr&&r.mmr.id===m.id)return{res:r.mmr.w};if(!d||d.id!==m.id)return{none:1};
 let D=duels.get(r.code);if(D&&D.id!==d.id){D.kill();D=null}if(!D){if(duels.size>60)return{none:1};D=new Duel(r,d);duels.set(r.code,D);loop=loop||setInterval(all,TICK)}
 const i=d.c==c?0:1,p=D.P[i];if(m.bot){if(!p.br){p.br=D.t3?new TBrain(D.S,i,2):D.ar?new ABrain(D.S,i,2):new Brain(D.S,i,2);if(!D.rd)D.rd=Date.now()}if(D.t3)D.S.br[i]=p.br;return{ok:1}}p.br=null;if(D.t3)D.S.br[i]=null;
 for(const[k,v]of keys)if(v.D===D&&v.i==i)keys.delete(k);const k=crypto.randomBytes(18).toString('hex');keys.set(k,{D,i});return{k,i}};
exports.count=()=>duels.size;
/* ── 작은 웹소켓 ── */
class Ws{constructor(s,on){this.s=s;this.b=Buffer.alloc(0);this.ok=1;s.setNoDelay(true);s.setTimeout(0);s.on('data',d=>{try{this.feed(d,on)}catch{this.close()}});const end=()=>{if(this.ok!==-1){this.ok=-1;on(null)}};s.on('close',end);s.on('error',end)}
 feed(d,on){this.b=this.b.length?Buffer.concat([this.b,d]):d;for(;;){const b=this.b;if(b.length<2)return;const op=b[0]&15;let n=b[1]&127,p=2;if(!(b[1]&128)||!(b[0]&128))return this.close();if(n==126){if(b.length<4)return;n=b.readUInt16BE(2);p=4}else if(n==127)return this.close();if(n>8192)return this.close();if(b.length<p+4+n)return;const k=b.subarray(p,p+4),x=Buffer.from(b.subarray(p+4,p+4+n));for(let i=0;i<n;i++)x[i]^=k[i&3];this.b=b.subarray(p+4+n);if(op==8)return this.close();if(op==9)this.raw(10,x);else if(op==1)on(x.toString('utf8'))}}
 raw(op,x){if(this.ok!==1||this.s.destroyed)return;const n=x.length,h=n<126?Buffer.from([128|op,n]):n<65536?Buffer.from([128|op,126,n>>8,n&255]):null;if(!h)return;if(this.s.writableLength>200000)return this.close();this.s.write(Buffer.concat([h,x]))}
 send(t){this.raw(1,Buffer.from(t))}
 close(){if(this.ok===1){try{this.raw(8,Buffer.alloc(0))}catch{}this.ok=0;this.s.end();setTimeout(()=>this.s.destroy(),1000).unref()}}}
exports.upgrade=(q,s)=>{const m=/^\/mm\?k=([0-9a-f]{36})$/.exec(q.url||''),v=m&&keys.get(m[1]),w=q.headers['sec-websocket-key'];if(!v||!w||String(q.headers.upgrade).toLowerCase()!='websocket'){s.end('HTTP/1.1 400 Bad Request\r\nConnection: close\r\n\r\n');return}
 keys.delete(m[1]);s.write('HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\nConnection: Upgrade\r\nSec-WebSocket-Accept: '+crypto.createHash('sha1').update(w+'258EAFA5-E914-47DA-95CA-C5AB0DC85B11').digest('base64')+'\r\n\r\n');
 const{D,i}=v,p=D.P[i];const ws=new Ws(s,t=>{if(p.ws!==ws)return;if(t==null){p.ws=null;return}let o;try{o=JSON.parse(t)}catch{return}if(!o)return;if(o.k=='c')D.cmds(i,o.l);else if(o.k=='r')D.ready(i);else if(o.k=='lo')D.lo(i,o);else if(o.k=='buy'){if(D.t3&&D.go&&typeof o.w=='string')D.S.buy(i,o.w)}else if(o.k=='p')ws.send('{"k":"p","t":'+num(o.t,0,1e15)+'}');else if(o.k=='q'&&D.go&&Date.now()>D.go&&!D.S.over){D.S.E[i].hp=0;D.S.end(1-i,'quit')}});p.ws?.close();p.ws=ws;p.nw=1;p.wv='';p.q=[]};
