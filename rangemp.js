// 더스틴의 사격장 멀티: 대전(자동 연결, 90초)·사용자 설정(방 코드, 60/90/180초). 메모리에만 두고 보상은 없음
// 두 사람은 같은 씨앗(seed)으로 같은 과녁을 만들어 각자 쏘고, 점수와 맞힌 과녁 번호만 주고받음
const crypto=require('crypto');
const TS=[60,90,180],LEAD_IN=4600,GONE=12000,SHOW_LAG=9000,WAIT_GONE=12000;
const mats=new Map(),mine=new Map(); // 방 번호 → 방, 유저 → 방
let queue=null;
/* 더스틴 난입 차례표: at 들어오는 때(초), s [[때, 종류, 점수]] 종류 r 리볼버 · g 샷건 · k 검은 과녁 · n 저격(점수는 뺏었을 때만) */
const duPlan=(R,T)=>{const rr2=(a,b)=>a+(b-a)*R(),at=+(T*rr2(.22,.44)).toFixed(2),s=[];let t=at+2.4,g=t+rr2(3,6),k=t+rr2(4,8),n=t+rr2(3,5);while(t<T-.4){if(n<=t&&t<T-2.2){s.push([t,'n',0]);t+=1.7;n=t+rr2(5,7)}else if(g<=t&&t<T-2.6){const c=6+(R()<.5?0:1);t+=1.1;s.push([t,'g',c*30]);t+=.7;g=t+rr2(8.5,11)}else if(k<=t&&t<T-1.8){t+=1.1;s.push([t,'k',100]);t+=.6;k=t+rr2(8,11.5)}else{s.push([t,'r',30]);t+=rr2(.95,1.4)}}return{at,s:s.map(e=>[+e[0].toFixed(2),e[1],e[2]])}};
const DU_P=.1,DU_UP=200; // 대전에서 난입할 확률 / 들어올 때 1등보다 앞서는 점수
const now=()=>Date.now(),int=(v,m)=>Math.max(0,Math.min(m,Math.floor(+v||0)));
const mkP=u=>({id:u.id,n:u.n,sc:0,b:0,ev:[],done:false,seen:now()});
function mk(u,T,code,du){const M={duOn:!!du,k:code||'q'+crypto.randomBytes(6).toString('hex'),code:code||'',T,seed:crypto.randomInt(1,2e9),at:0,made:now(),p:[mkP(u)],res:null};mats.set(M.k,M);mine.set(u.id,M);return M}
function drop(M){mats.delete(M.k);if(queue===M)queue=null;for(const p of M.p)if(mine.get(p.id)===M)mine.delete(p.id)}
function start(M){M.at=now()+LEAD_IN;if(M.duOn)M.du=duPlan(Math.random,M.T);for(const p of M.p)p.seen=now();if(queue===M)queue=null}
function end(M,w,why){if(!M.res)M.res={w,why,at:now()}} // w: 이긴 사람 번호, -1 무승부
const duSum=M=>M.du0==null?null:M.du0+M.du.s.reduce((n,e)=>n+e[2],0)+30*M.p.reduce((n,p)=>n+p.ev.filter(e=>e[2]==2).length,0);
/* 시간이 끝났을 때: 더스틴이 두 사람보다 높거나 같으면 둘 다 패배 (w -2) */
function endTime(M){const[a,b]=M.p,d=duSum(M);if(d!=null&&d>=Math.max(a.sc,b.sc))return end(M,-2,'dustin');end(M,a.sc==b.sc?-1:a.sc>b.sc?0:1,'time')}
function judge(M){if(!M.at||M.res)return;const[a,b]=M.p,t=now();if(M.du&&M.du0==null&&t>=M.at+(M.du.at-1.6)*1000)M.du0=Math.max(a.sc,b.sc)+DU_UP;
 for(const i of[0,1])if(M.p[i].b>=3)return end(M,1-i,'bomb');
 if(a.done&&b.done)return endTime(M);
 for(const i of[0,1]){const p=M.p[i];if(p.left)return end(M,1-i,'left');if(!p.done&&t-Math.max(p.seen,M.at)>GONE&&t-M.p[1-i].seen<=GONE)return end(M,1-i,'left')}
 if(t>M.at+M.T*1000+SHOW_LAG)endTime(M)}
function view(M,id,from){const i=M.p[0].id==id?0:1,o=M.p[1-i];if(!M.at)return{st:'wait',code:M.code,T:M.T,duOn:M.code&&M.duOn?1:undefined};judge(M);
 const V={st:M.res?'end':'play',T:M.T,op:o.n,os:o.sc,ob:o.b,ev:o.ev.slice(from),ne:o.ev.length};
 if(!from&&!M.res){V.seed=M.seed;V.inn=M.at-now();if(M.du)V.du=M.du}if(M.du0!=null)V.du0=M.du0;
 if(M.res)V.res={w:M.res.w==-2?-1:M.res.w<0?0:M.res.w==i?1:-1,du:M.du0==null?undefined:duSum(M),why:M.res.why,me:M.p[i].sc,op:o.sc,ob:o.b,mb:M.p[i].b};return V}
function sweep(){const t=now();for(const M of mats.values())if(!M.at?t-M.p[0].seen>WAIT_GONE:M.res?t-M.res.at>60000:t>M.at+M.T*1000+60000)drop(M)}
const T0=setInterval(sweep,5000);T0.unref?.();
exports.size=()=>mats.size;
exports.api=(u,m)=>{sweep();const op=m.op,cur=mine.get(u.id);
 if(op=='find'){if(cur)quit(cur,u.id);if(queue&&queue.p[0].id!=u.id){const M=queue;M.p.push(mkP(u));mine.set(u.id,M);start(M);return view(M,u.id,0)}queue=mk(u,90,'',Math.random()<DU_P);return view(queue,u.id,0)}
 if(op=='make'){if(cur)quit(cur,u.id);const T=TS.includes(+m.t)?+m.t:90;let c;for(let n=0;n<50;n++){c=String(crypto.randomInt(1000,10000));if(!mats.has(c))break}if(mats.has(c))return{err:'방이 너무 많아요. 잠시 후 다시 해 주세요.'};return view(mk(u,T,c,m.du),u.id,0)}
 if(op=='join'){const M=mats.get(String(m.code||'').trim());if(!M||!M.code)return{err:'그 코드의 방이 없어요.'};if(M.p[0].id==u.id)return{err:'내가 만든 방이에요.'};if(M.at)return{err:'이미 시작한 방이에요.'};if(cur)quit(cur,u.id);M.p.push(mkP(u));mine.set(u.id,M);start(M);return view(M,u.id,0)}
 if(!cur)return op=='leave'?{ok:1}:{st:'none'};const p=cur.p.find(x=>x.id==u.id);p.seen=now();
 if(op=='giveup'){if(cur.at)return view(cur,u.id,0);drop(cur);return{ok:1}} // 상대가 안 잡혀 봇으로: 그 사이에 잡혔으면 그 판으로
 if(op=='leave'){quit(cur,u.id);return{ok:1}}
 if(op=='sync'){if(cur.at&&!cur.res&&!p.done){const sec=Math.max(0,Math.min(cur.T,(now()-cur.at)/1000+1)),L=Array.isArray(m.ev)?m.ev.slice(0,60):[];
   if(int(m.b0,1e4)==p.ev.length)for(const e of L)if(Array.isArray(e)&&p.ev.length<900)p.ev.push([int(e[0],2000),int(e[1],cur.T*100+200),int(e[2],2)]); // [과녁 번호, 시각(1/100초), 0 맞힘 · 1 폭탄 · 2 더스틴이 뺏음]
   const hits=p.ev.filter(e=>!e[2]).length;p.b=int(m.b,3);p.sc=Math.min(int(m.sc,1e5),hits*30,Math.floor(sec*2.8+12)*30);if(m.done&&now()>=cur.at+cur.T*1000-2500)p.done=true}
  return{...view(cur,u.id,int(m.from,1e4)),got:p.ev.length}}
 return{err:'잘못된 요청이에요.'}};
function quit(M,id){if(!M.at)return drop(M);const p=M.p.find(x=>x.id==id);if(!M.res){p.left=1;judge(M)}if(mine.get(id)===M)mine.delete(id)}
