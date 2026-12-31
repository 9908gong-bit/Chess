// 2대2 친구 방: 코드로 모이고, 빈자리는 봇. 규칙(duoeng.js)을 서버가 돌리고, 화면에는 "누가 무엇을 했는지"만 보냄. 메모리에만 두고 보상은 없음
const crypto=require('crypto'),fs=require('fs'),vm=require('vm');
/* ── 안전장치 ── 규칙은 따로 가둔 곳(vm)에서 돌림: 오류나 끝없는 반복이 나도 서버와 1대1은 안 멈춤 */
const LIM=3000,stuck=e=>e?.code=='ERR_SCRIPT_EXECUTION_TIMEOUT',cage=vm.createContext({module:{exports:{}},console}),CALL=new vm.Script('module.exports[__c[0]](...__c[1])');
vm.runInContext(fs.readFileSync(__dirname+'/duoeng.js','utf8'),cage,{filename:'duoeng.js',timeout:LIM});
const E=cage.module.exports,cal=(f,...a)=>{cage.__c=[f,a];try{return CALL.runInContext(cage,{timeout:LIM})}finally{cage.__c=null}};
const oops=(w,M,e)=>console.error('[2대2] '+w,e&&(e.stack||e.message||e).toString().slice(0,500),M?JSON.stringify({seed:M.seed,ch:M.ch,n:M.log?.length,last:M.log?.slice(-1)}):'');
/* 타이머 안에서 난 오류도 그 판에서만 끝나게 */
const later=(M,f,t)=>{const x=setTimeout(()=>{try{f()}catch(e){oops('예약한 일 오류',M,e);halt(M)}},t);x.unref?.();return x};
/* 되살릴 수 없는 판: 승패 없이 멈추고 이유를 알려 줌. 친구 방은 방으로, 빠른 대전은 첫 화면으로 */
const haltU=new Map();
function halt(M){try{if(!mats.has(M.code)||!M.S)return;clearTimeout(M.tm);const t=now();for(const p of M.p)if(p)haltU.set(p.id,t);M.S=null;M.log=[];M.sig=[];M.got=null;if(M.q)drop(M);else wake(M)}catch(e){oops('멈추기 오류',M,e);try{mats.delete(M.code)}catch{}}}
const halted=id=>now()-(haltU.get(id)||0)<20000?1:undefined;
const HOLD=8000,AWAY=26000,TURN=30000,PICK=35000,GUARD=12000,WAIT_GONE=600000,FIND=15000;
const mats=new Map(),mine=new Map(),now=()=>Date.now();
const BN=['느긋한곰','새벽세시','달토끼','국밥한그릇','번개손','붕어빵','민트초코','서쪽끝','고양이발','솜사탕','파도소리','감자튀김'];
const wake=M=>{M.v++;const w=M.w;M.w=[];for(const f of w)try{f()}catch(e){oops('알림 오류',M,e)}};
function drop(M){clearTimeout(M.tm);clearTimeout(M.ft);if(qm===M)qm=null;mats.delete(M.code);for(const p of M.p)if(p&&mine.get(p.id)===M)mine.delete(p.id);wake(M)}
const seatOf=(M,id)=>M.p.findIndex(p=>p&&p.id==id);
function out(M,id){const s=seatOf(M,id);if(mine.get(id)===M)mine.delete(id);if(s<0)return;M.p[s]=null;if(!M.p.some(Boolean))return drop(M);if(M.host==id)M.host=M.p.find(Boolean).id;wake(M);arm(M)}
const botOn=(M,s)=>!M.p[s]||M.S.auto[s]||M.p[s].idle>1||now()-M.p[s].seen>AWAY;
/* 다음에 할 일 예약: 봇 차례면 잠시 뒤 두고, 사람 차례면 시간이 다 됐을 때 대신 둠 */
/* 빠른 대전: 모이는 방 하나. 4명이 되거나 시간이 지나면 시작 */
let qm=null;
function arm(M){clearTimeout(M.tm);const S=M.S;if(!S||S.phase=='end')return;const W=E.waiting(S),b=W.find(s=>botOn(M,s));const t=now();
 if(b!=null)M.tm=later(M,()=>play(M,b,0),Math.max(250,M.busy-t+(S.phase=='play'?700+Math.random()*(Math.random()<.25?3600:1500):1200+Math.random()*3500)));
 else M.tm=later(M,()=>{const L=E.waiting(S);if(now()>=M.dl&&L.length)play(M,L[0],1);else arm(M)},Math.max(200,Math.min(M.dl-t+300,5000)))}
function play(M,s,late){const S=M.S;if(M.S!==S||!E.waiting(S).includes(s))return arm(M);if(late&&M.p[s])M.p[s].idle=(M.p[s].idle||0)+1;
 /* 봇의 수 → 안 되면 다시 고르기 → 그래도 안 되면 그냥 기물 옮기기 → 다 안 되면 판을 멈춤 */
 for(let k=0;k<3;k++){let a=null;try{a=cal('bot',M.S,s,k?0:late?1:M.lv?.[s]??1)}catch(e){oops('봇 오류',M,e);if(stuck(e))return halt(M)}if(a&&push(M,s,a))return}
 for(const a of plain(M.S,s))if(push(M,s,a))return;
 oops('판을 멈춤',M);halt(M)}
/* 가장 단순한 수들 */
function plain(S,s){const L=[];try{if(S.ask){if(S.ask.k=='tank')L.push(['tk',-1]);if(S.ask.k=='trol')L.push(['tr',1],['tr',2]);if(S.ask.k=='sac')for(const i of cal('sacs',S,s))L.push(['sac',i])}else if(S.phase=='pick')for(const c of[0,1,2])L.push(['c',c,-1]);else if(S.isx!=null)L.push(['is']);else for(let f=0;f<E.N;f++)if(S.b[f]&&S.b[f].s==s)for(const t of cal('legal',S,s,f))L.push(['m',f,t])}catch(e){oops('단순한 수 오류',null,e)}return L.sort(()=>Math.random()-.5).slice(0,8)}
function push(M,s,a){const S=M.S,ph=S.phase+S.ply+(S.ask?S.ask.k:'')+E.waiting(S).length+S.turn;/* 두기 전 모습을 남겨 두고, 오류가 나거나 안 되는 수면 그대로 되돌림 */
 const was=structuredClone(S);let did=false;try{did=!!cal('act',S,s,a)}catch(e){oops('규칙 오류 '+JSON.stringify([s,a]),M,e);if(stuck(e)){M.S=was;halt(M);return true}}if(!did){M.S=was;clearTimeout(M.tm);arm(M);return false}
 M.log.push([s,a]);const t=now();
 if(ph!=S.phase+S.ply+(S.ask?S.ask.k:'')+E.waiting(S).length+S.turn||a[0]=='m'){const fxt=Math.min(6000,300+S.fx.filter(f=>f.k!='take').length*750);M.busy=Math.max(M.busy,t)+(a[0]=='w'?0:fxt);M.dl=M.busy+(S.ask?.k=='tank'?GUARD:S.phase=='play'&&!S.ask?TURN:PICK)}
 if(S.phase=='end'){M.endAt=t;M.got={};for(const p of M.p)if(p&&t-p.seen<=AWAY&&p.idle<2)Promise.resolve(exports.onEnd?.(p.id)).then(g=>{if(g){M.got[p.id]=1;wake(M)}}).catch(e=>console.error('[2대2] 보상 실패',e.message))}wake(M);arm(M);return true}
function begin(M){clearTimeout(M.ft);if(qm===M)qm=null;M.lv=[0,1,2,3].map(()=>[0,1,1,2][crypto.randomInt(4)]);M.g=(M.g||0)+1;M.ch=M.p.map(p=>p?p.ch:E.BCH[crypto.randomInt(E.BCH.length)]);const L=BN.slice().sort(()=>Math.random()-.5);M.nm=M.p.map(p=>p?p.n:L.pop());M.S=null;for(let k=0;k<4&&!M.S;k++)try{M.seed=crypto.randomInt(1,2e9);M.S=cal('start',M.seed,M.ch)}catch(e){oops('시작 오류',M,e)}if(!M.S){for(const p of M.p)if(p)haltU.set(p.id,now());return M.q?drop(M):wake(M)}M.log=[];M.sig=[];M.bad=0;M.got=null;M.busy=now()+1500;M.dl=M.busy+PICK;for(const p of M.p)if(p)p.idle=0;wake(M);arm(M)}
function view(M,id,g,from,sg){const s=seatOf(M,id);if(s<0||!mats.has(M.code))return{st:'none',x:halted(id)};
 const o={x:!M.S?halted(id):undefined,st:M.S?'play':M.q?'find':'room',q:M.q?1:undefined,v:M.v,code:M.code,me:s,host:M.host==id,p:M.p.map(p=>p&&{n:p.n,ch:p.ch,off:!M.q&&now()-p.seen>AWAY||undefined})};
 if(M.S){if(M.got?.[id])o.got=1;o.g=M.g;const f=g==M.g?Math.max(0,Math.min(M.log.length,from|0)):0;if(g!=M.g){o.seed=M.seed;o.ch=M.ch}o.nm=M.nm;o.from=f;o.log=M.log.slice(f);o.dl=M.dl-now();o.sig=M.sig.filter(e=>e.n>(g==M.g?sg|0:M.sig.length)&&(e.s&1)==(s&1))}
 return o}
const T0=setInterval(()=>{const t=now();for(const[k,v]of haltU)if(t-v>60000)haltU.delete(k);for(const M of mats.values())try{const L=M.p.filter(Boolean);if(L.every(p=>t-p.seen>(M.S&&M.S.phase!='end'?90000:WAIT_GONE)))drop(M);else if(!M.S)for(const p of L)if(t-p.seen>WAIT_GONE)out(M,p.id)}catch(e){oops('정리 오류',M,e)}},10000);T0.unref?.();
exports.size=()=>mats.size;
/* u {id,n,own:[가진 캐릭터]} */
exports.api=async(u,m)=>{try{return await api0(u,m||{})}catch(e){oops('요청 오류 '+String(m?.op).slice(0,10),mine.get(u.id),e);return{err:'2대2에 잠깐 문제가 생겼어요. 다시 해 주세요.',st:'err'}}};
const api0=async(u,m)=>{const op=m.op,cur=mine.get(u.id),okCh=c=>E.CHS.includes(+c)&&(+c==7||u.own.includes(+c))?+c:7;
 const mkP=()=>({id:u.id,n:u.n,ch:okCh(m.dch),seen:now(),idle:0});
 /* 없는 캐릭터면 몰래 라라로 바꾸지 않고 알려 줌 */
 if((op=='find'||op=='make'||op=='join')&&m.dch!=null&&okCh(m.dch)!=+m.dch)return{err:'이 캐릭터를 가지고 있는지 확인하지 못했어요. 새로고침한 뒤 다시 해 주세요.'};
 if(op=='find'){if(cur)out(cur,u.id);let M=qm;if(M&&(M.S||!M.p.some(p=>!p)))M=null;if(M){const s=[2,1,3,0].find(k=>!M.p[k]);M.p[s]=mkP();mine.set(u.id,M);if(M.p.every(Boolean))begin(M);else wake(M)}else{if(mats.size>200)return{err:'지금은 사람이 너무 많아요. 잠시 후 다시 해 주세요.'};const c='q'+crypto.randomBytes(6).toString('hex');M=qm={q:1,code:c,host:'',p:[mkP(),null,null,null],v:1,w:[],S:null,log:[],sig:[],busy:0,dl:0};mats.set(c,M);mine.set(u.id,M);M.ft=later(M,()=>{if(!M.S&&mats.has(c))begin(M)},FIND)}return view(M,u.id,0,0,0)}
 if(op=='make'){if(cur)out(cur,u.id);if(mats.size>200)return{err:'방이 너무 많아요. 잠시 후 다시 해 주세요.'};let c;do c=String(crypto.randomInt(1000,10000));while(mats.has(c));const M={code:c,host:u.id,p:[mkP(),null,null,null],v:1,w:[],S:null,log:[],sig:[],busy:0,dl:0};mats.set(c,M);mine.set(u.id,M);return view(M,u.id)}
 if(op=='join'){const M=mats.get(String(m.code||'').trim());if(!M||M.q)return{err:'그 코드의 방이 없어요.'};if(M===cur)return view(M,u.id,0,0,0);if(M.S&&M.S.phase!='end')return{err:'이미 시작한 방이에요.'};const s=[2,1,3,0].find(k=>!M.p[k]);if(s==null)return{err:'방이 가득 찼어요. (4명)'};if(cur)out(cur,u.id);M.p[s]=mkP();mine.set(u.id,M);wake(M);return view(M,u.id,0,0,0)}
 if(!cur)return op=='leave'?{ok:1}:{st:'none',x:halted(u.id)};const M=cur,s=seatOf(M,u.id),me=M.p[s];me.seen=now();
 if(op=='leave'){out(M,u.id);return{ok:1}}
 if(op=='sync'){if((m.v|0)==M.v)await new Promise(r=>{const t=setTimeout(r,HOLD);t.unref?.();M.w.push(()=>{clearTimeout(t);r()})});me.seen=now();return view(M,u.id,m.g|0,m.from|0,m.sg|0)}
 if(op=='act'){if(!M.S||(m.g|0)!=M.g)return{err:'이미 끝난 판이에요.'};me.idle=0;const a=Array.isArray(m.act)?m.act.slice(0,3).map(x=>Array.isArray(x)?x.slice(0,4).map(Number):typeof x=='number'?x|0:String(x).slice(0,3)):null;const ok=a&&(!M.S.auto[s]||a[0]=='ai')&&push(M,s,a);return{...view(M,u.id,m.g|0,m.from|0,m.sg|0),no:ok?undefined:1}}
 if(op=='sig'){if(M.S&&M.S.phase!='end'&&m.i>=0&&m.i<E.N&&now()-(me.sg||0)>700){me.sg=now();M.sig.push({n:M.sig.length+1,s,i:m.i|0});wake(M)}return{ok:1}}
 if(op=='ch'){if(!M.S||M.S.phase=='end'){me.ch=okCh(m.dch);wake(M)}return view(M,u.id,m.g|0,m.from|0,m.sg|0)}
 if(M.q&&['seat','start','room'].includes(op))return view(M,u.id,m.g|0,m.from|0,m.sg|0);
 if(op=='seat'){const k=m.k|0;if((!M.S||M.S.phase=='end')&&k>=0&&k<4&&!M.p[k]){M.p[k]=me;M.p[s]=null;wake(M)}return view(M,u.id,m.g|0,m.from|0,m.sg|0)}
 if(op=='start'){if(M.host!=u.id)return{err:'방장만 시작할 수 있어요.'};if(!M.S||M.S.phase=='end')begin(M);return view(M,u.id,m.g|0,m.from|0,m.sg|0)}
 if(op=='room'){if(M.S&&M.S.phase=='end'){M.S=null;wake(M)}return view(M,u.id)}
 return{err:'잘못된 요청이에요.'}};
