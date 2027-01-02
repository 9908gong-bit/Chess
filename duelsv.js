// 마스터G의 결투장 멀티: 대전(자동 연결)·방 만들기(4자리 코드, 서로 고르는 기물이 보임). 메모리에만 두고 보상은 없음
// 총싸움 자체는 mindsv.js 가 심판. 여기서는 사람을 모으고 기물·맵을 정해 mindsv 에 넘김
const crypto=require('crypto');
const K=['P','N','B','R','Q','K','J'],MP=['castle','rail','sea'],GONE=12000;
const mats=new Map(),mine=new Map();let wait=null,mind=null; // 방 번호 → 방, 유저 → 방, 대전에서 기다리는 방
const now=()=>Date.now(),rnd=l=>l[crypto.randomInt(l.length)],pc=v=>v=='?'||K.includes(v)?v:'?',mk=(u,p,dv)=>({id:u.id,n:u.n,pc:pc(p),dv:dv=='p'?'p':'m',ok:0,seen:now()});
function make(u,m,code){const M={k:code||'q'+crypto.randomBytes(6).toString('hex'),code:code||'',map:'?',p:[mk(u,m.pc,m.dv)],st:'wait',d:null,mmr:null,lm:'',last:null,at:now()};M.v={get code(){return'duel-'+M.k},get g(){return M.d?JSON.stringify({mmd:M.d}):''},get mmr(){return M.mmr},M};mats.set(M.k,M);mine.set(u.id,M);return M}
function drop(M){mats.delete(M.k);if(wait===M)wait=null;for(const p of M.p)if(mine.get(p.id)===M)mine.delete(p.id)}
function quit(M,id){if(mine.get(id)===M)mine.delete(id);M.p=M.p.filter(p=>p.id!=id);if(!M.p.length||!M.code)return drop(M);M.st=M.st=='play'?'play':'wait';for(const p of M.p)p.ok=0} // 방장이 나가면 남은 사람이 방장
function go(M){const[a,b]=M.p,f=p=>p.pc=='?'?rnd(K):p.pc,map=M.map=='?'?rnd(M.code?MP.filter(x=>x!=M.lm):MP):M.map;M.lm=map;M.mmr=null;M.d={id:Math.random(),c:'w',a:f(a),d:f(b),map,ar:1,t3:1,mo:[a.dv=='m'?1:0,b.dv=='m'?1:0]};M.ids=[a.id,b.id];M.st='play';M.pt=now();a.ok=b.ok=0;if(wait===M)wait=null}
function view(M,id){const i=M.p.findIndex(p=>p.id==id),o={st:M.st,code:M.code,me:i,map:M.map,p:M.p.map(p=>({n:p.n,pc:p.pc,ok:p.ok,dv:p.dv}))};if(M.d){const s=M.ids.indexOf(id);if(s>=0)o.d={id:M.d.id,a:M.d.a,d:M.d.d,map:M.d.map,me:s,w:M.mmr&&M.mmr.id===M.d.id?M.mmr.w:null,pt:M.mmr&&M.mmr.id===M.d.id?M.mmr.pt:null,od:s<0?'':M.d.mo[1-s]?'m':'p',op:M.p.find(p=>p.id!=id)?.n||''}}return o}
function sweep(){const t=now();for(const M of[...mats.values()]){if(M.st=='play'){if(M.mmr||t-M.pt>3600000)M.st=M.p.length>1?'room':'wait',M.p.forEach(p=>{p.seen=t});else continue}for(const p of[...M.p])if(t-p.seen>GONE)quit(M,p.id)}}
setInterval(sweep,4000).unref?.();
exports.init=m=>{mind=m};exports.size=()=>mats.size;
exports.room=c=>{const M=String(c).startsWith('duel-')&&mats.get(c.slice(5));return M?M.v:null};
exports.over=(r,res)=>{const M=r.M;M.mmr=res;if(M.st=='play')M.st=M.p.length>1?'room':'wait';for(const p of M.p)p.seen=now()};
exports.api=(u,m)=>{sweep();const op=m.op,cur=mine.get(u.id);
 if(op=='find'){if(cur)quit(cur,u.id);if(wait&&wait.p[0].id!=u.id&&now()-wait.p[0].seen<5000){const M=wait;M.p.push(mk(u,m.pc,m.dv));mine.set(u.id,M);go(M);return view(M,u.id)}wait=make(u,m);return view(wait,u.id)}
 if(op=='make'){if(cur)quit(cur,u.id);let c;for(let n=0;n<50;n++){c=String(crypto.randomInt(1000,10000));if(!mats.has(c))break}if(mats.has(c))return{err:'방이 너무 많아요. 잠시 후 다시 해 주세요.'};return view(make(u,m,c),u.id)}
 if(op=='join'){const M=mats.get(String(m.code||'').trim());if(!M||!M.code)return{err:'그 코드의 방이 없어요.'};if(M.p.some(p=>p.id==u.id))return view(M,u.id);if(M.p.length>1||M.st=='play')return{err:'이미 두 명이 있는 방이에요.'};if(cur)quit(cur,u.id);M.p.push(mk(u,m.pc,m.dv));mine.set(u.id,M);M.st='room';return view(M,u.id)}
 if(!cur)return op=='leave'?{ok:1}:{st:'none'};const i=cur.p.findIndex(p=>p.id==u.id),p=cur.p[i];p.seen=now();
 if(op=='giveup'){if(cur.d)return view(cur,u.id);drop(cur);return{st:'bot'}} // 상대가 안 잡혀 봇으로. 그 사이에 잡혔으면 그 판으로
 if(op=='leave'){quit(cur,u.id);return{ok:1}}
 if(op=='set'&&cur.code&&cur.st!='play'){if(m.pc!=null&&!p.ok)p.pc=pc(m.pc);if(m.map!=null&&!i){cur.map=MP.includes(m.map)?m.map:'?'}if(m.ok!=null&&i)p.ok=m.ok?1:0}
 if(op=='go'&&cur.code&&!i&&cur.st=='room'){if(!cur.p[1]?.ok)return{...view(cur,u.id),msg:'상대가 아직 준비하지 않았어요.'};go(cur)}
 if(op=='mm'){const s=cur.ids?cur.ids.indexOf(u.id):-1;return s<0||!cur.d?{none:1}:mind.join(cur.v,s?'b':'w',{id:m.id,bot:m.bot})}
 return view(cur,u.id)};
