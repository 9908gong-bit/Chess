// 친구 접속 상태: 켜 놓은 화면이 30초마다 알려 줌. 평소엔 DB를 안 쓰고, 나간 뒤에 마지막 시각만 저장
const LIVE=75000,KIND=['rank','aug','mix','custom','ai','boss','rogue','mg','tut','watch','lobby'];
const on=new Map(),last=new Map(),hid=new Set();let Q=null; // on: 아이디→{at,s:'o'|종류,k:판 구분,t0:시작}, hid: 상태를 숨긴 사람
exports.init=async q=>{Q=q;await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS seen_at bigint NOT NULL DEFAULT 0');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS hide_on boolean NOT NULL DEFAULT false');for(const r of await q('SELECT id FROM users WHERE hide_on'))hid.add(r.id)};
/* who: GM 화면의 접속자 목록에 쓸 이름·번호·GM인지 */
exports.touch=(uid,m,who)=>{const now=Date.now(),s=KIND.includes(m.s)?m.s:'o',k=String(m.k||'').slice(0,24),e=Math.min(21600,Math.max(0,Math.floor(+m.e||0))),p=on.get(uid);let t0=now-e*1000;if(p&&p.s==s&&p.k==k)t0=Math.min(t0,p.t0);on.set(uid,{at:now,s,k,t0,in:p&&now-p.at<LIVE?p.in:now,who:who||p?.who||{}})};
/* GM용: 지금 접속한 유저 (GM 제외). 늦게 들어온 순으로 max명까지 */
exports.online=max=>{const now=Date.now(),L=[...on.values()].filter(p=>now-p.at<LIVE&&!p.who.gm);return{n:L.length,g:L.filter(p=>p.s!='o').length,l:L.sort((a,b)=>b.in-a.in).slice(0,max).map(p=>({nick:p.who.nick||'',tag:p.who.tag,st:[p.s,p.s=='o'?0:Math.floor((now-p.t0)/1000)],on:Math.floor((now-p.in)/1000)}))}};
const save=async(uid,at)=>{last.set(uid,at);if(last.size>20000)last.clear();await Q('UPDATE users SET seen_at=$2 WHERE id=$1 AND seen_at<$2',[uid,at])};
exports.off=async uid=>{const p=on.get(uid);if(!p)return;on.delete(uid);await save(uid,Date.now())};
const sweep=async all=>{const t=Date.now()-LIVE;for(const[u,p]of[...on])if(all||p.at<t){on.delete(u);await save(u,p.at).catch(()=>{})}};
setInterval(()=>{if(Q)sweep().catch(()=>{})},60000).unref();
process.once('SIGTERM',()=>{const end=()=>process.exit(0);setTimeout(end,4000);(Q?sweep(true):Promise.resolve()).then(end,end)}); // 업데이트로 꺼질 때 마지막 시각 남기기
exports.hide=async(uid,v)=>{await Q('UPDATE users SET hide_on=$2 WHERE id=$1',[uid,!!v]);v?hid.add(uid):hid.delete(uid)};
exports.hidden=uid=>hid.has(uid);
exports.canWatch=(uid,k)=>require('./watchsv.js').can(uid,k); // 친구 관전 버튼을 보여도 되는지
/* me가 보는 uid의 상태: [종류, 지난 초]. 'o' 온라인, 게임 종류(시작한 지), 'x' 오프라인(나간 지, 모르면 -1). 내가 숨겼으면 아무것도 안 줌 */
exports.of=(me,uid,seen)=>{if(hid.has(me))return null;if(hid.has(uid))return['x',-1];const now=Date.now(),p=on.get(uid);if(seen!=null&&+seen>(last.get(uid)||0))last.set(uid,+seen);if(p&&now-p.at<LIVE)return[p.s,p.s=='o'?0:Math.floor((now-p.t0)/1000),...(exports.canWatch(uid,p.s)?[1]:[])];const l=Math.max(p?.at||0,last.get(uid)||0);return['x',l?Math.floor((now-l)/1000):-1]};
/* 친구 목록을 한 번 읽어 둔 뒤에는 DB 없이 상태만 다시 줌 */
const fl=new Map();exports.keep=(uid,L)=>{fl.set(uid,L);if(fl.size>3000)fl.delete(fl.keys().next().value)};exports.drop=uid=>fl.delete(uid);
exports.list=uid=>{const L=fl.get(uid);return L?L.map(([id,tag])=>[tag,exports.of(uid,id)]):null};
