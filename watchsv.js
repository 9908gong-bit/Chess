// 친구 관전: 보는 사람이 있을 때만, 두는 사람의 화면이 지금 판을 보내 주고 친구에게 그대로 전달함. 메모리에만 두고 DB에는 안 남김
const pres=require('./pres.js');
const KINDS=['rank','aug','mix','custom','ai','boss'],SEEN=14000,MAXV=10,WAIT=8000,GMAX=28000;
const feed=new Map(),view=new Map(),wt=new Map(),okc=new Map(),no=new Set();let Q=null,ver=Date.now();
/* feed: 아이디→{v,at:마지막 소식,g,gat:판이 바뀐 때,m:이름 등,off:판이 없음} · view: 아이디→(보는 사람→{nick,at}) · wt: 기다리는 응답 · no: 관전을 막은 사람 */
exports.init=async q=>{Q=q;await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS wat_off boolean NOT NULL DEFAULT false');for(const r of await q('SELECT id FROM users WHERE wat_off'))no.add(r.id)};
const wake=uid=>{for(const f of wt.get(uid)||[])setImmediate(f)};
exports.set=async(uid,v)=>{await Q('UPDATE users SET wat_off=$2 WHERE id=$1',[uid,!!v]);if(v){no.add(uid);wake(uid)}else no.delete(uid)};
/* 지금 uid의 판을 볼 수 있는지 (상태 종류로 판단) */
exports.can=(uid,kind)=>KINDS.includes(kind)&&!no.has(uid);
const live=uid=>{const L=view.get(uid);if(!L)return null;const t=Date.now()-SEEN;for(const[k,x]of L)if(x.at<t)L.delete(k);if(!L.size){view.delete(uid);feed.delete(uid);return null}return L};
/* 두는 사람에게 알려 줄 보는 사람 이름 */
exports.who=uid=>{const L=live(uid);return L?[...L.values()].map(x=>x.nick).slice(0,MAXV):undefined};
const clean=(x,n)=>String(x??'').replace(/[<>&"'`\\]/g,'').slice(0,n),two=(o,f)=>({w:f(o?.w),b:f(o?.b)}),num=x=>Math.max(0,Math.min(9999,Math.floor(+x||0)));
const meta=m=>({me:m?.me=='b'?'b':'w',k:KINDS.includes(m?.k)?m.k:'aug',com:!!m?.com,mix:!!m?.mix,rank:!!m?.rank,min:num(m?.min)||10,nm:two(m?.nm,x=>clean(x,20)),lv:two(m?.lv,num),rn:two(m?.rn,x=>clean(x,16)),tier:two(m?.tier,x=>clean(x,24)),co:two(m?.co,x=>Array.isArray(x)?[clean(x[0],24),clean(x[1],24)]:[]),sk:two(m?.sk,x=>{const o={};if(x&&typeof x=='object')for(const[k,v]of Object.entries(x).slice(0,80))if(/^\d{1,3}$/.test(k)&&typeof v=='string')o[k]=clean(v,24);return o}),pw:m?.pw==null?null:{r:num(m.pw)},pb:m?.pb==null?null:{r:num(m.pb)}});
const gOk=g=>{if(typeof g!='string'||g.length>GMAX||/<\s*\/?\s*[a-z!]/i.test(g))return false;try{const S=JSON.parse(g);return!!S&&typeof S.n=='number'&&Array.isArray(S.b)&&!!S.ch}catch{return false}};
/* 두는 사람: {g,m} 지금 판 · {off:1} 판이 끝나 화면을 나감 */
exports.push=(uid,m)=>{const L=live(uid);if(!L)return{w:[]};const f=feed.get(uid)||{},now=Date.now();
  if(m.off){if(!f.off){feed.set(uid,{v:++ver,at:now,off:1});wake(uid)}return{w:exports.who(uid)||[]}}
  if(m.g!=null){if(!gOk(m.g))return{w:exports.who(uid)||[],bad:1};feed.set(uid,{v:++ver,at:now,g:m.g,gat:now,m:meta(m.m)});wake(uid)}else if(feed.has(uid))f.at=now;
  return{w:exports.who(uid)||[]}};
/* 두는 사람의 접속 신호가 올 때도 살아 있다고 봄 */
exports.beat=uid=>{const f=feed.get(uid);if(f)f.at=Date.now();return exports.who(uid)};
async function may(me,x){if(pres.hidden(me.id))return'접속 상태 보이기를 켜야 관전할 수 있어요.';if(no.has(x.id)||pres.hidden(x.id))return'지금은 관전할 수 없어요.';const k=me.id+' '+x.id,t=okc.get(k);if(t>Date.now())return'';const[r]=await Q("SELECT 1 ok FROM friends WHERE a=$1 AND b=$2 AND st='ok'",[me.id,x.id]);if(!r){okc.delete(k);return'친구만 관전할 수 있어요.'}if(okc.size>5000)okc.clear();okc.set(k,Date.now()+30000);return''}
const ids=new Map();async function idOf(tag){tag=parseInt(String(tag||'').replace(/^#/,''),10);if(!(tag>0))return null;if(ids.has(tag))return ids.get(tag);const[u]=await Q("SELECT id,nick FROM users WHERE tag=$1 AND role<>'bot'",[tag]);if(u){if(ids.size>5000)ids.clear();ids.set(tag,{id:u.id})}return u||null}
/* 보는 사람: {op:'see',tag,since} 새 소식이 있을 때까지 잠깐 기다렸다가 줌 · {op:'bye',tag} */
exports.api=async(me,m)=>{const x=await idOf(m.tag);if(!x||x.id==me.id)return{err:'그 유저를 찾지 못했어요.',stop:1};
  if(m.op=='bye'){view.get(x.id)?.delete(me.id);live(x.id);return{}}
  const bad=await may(me,x);if(bad){view.get(x.id)?.delete(me.id);return{err:bad,stop:1}}
  const st=pres.of(me.id,x.id),on=!!st&&KINDS.includes(st[0]);
  if(!m.since&&!on)return{err:'지금은 볼 수 있는 판이 없어요.',stop:1};
  let L=live(x.id);if(!L)view.set(x.id,L=new Map());if(!L.has(me.id)&&L.size>=MAXV)return{err:'관전하는 사람이 가득 찼어요. (최대 '+MAXV+'명)',stop:1};
  const seat={nick:me.nick||'친구',at:Date.now()};L.set(me.id,seat);
  const out=()=>{const f=feed.get(x.id),now=Date.now(),s=pres.of(me.id,x.id),base={st:s?s[0]:'x',n:view.get(x.id)?.size||1};if(!f)return{...base,v:0};const quiet=now-f.at>16000;if(f.v<=(+m.since||0))return{...base,v:f.v,same:1,quiet};return f.off?{...base,v:f.v,off:1}:{...base,v:f.v,quiet,g:f.g,m:f.m,age:now-f.gat}};
  const f=feed.get(x.id);if(f&&f.v>(+m.since||0))return out();
  await new Promise(ok=>{const S=wt.get(x.id)||new Set();wt.set(x.id,S);const go=()=>{if(!S.delete(go))return;clearTimeout(t);if(!S.size&&wt.get(x.id)===S)wt.delete(x.id);ok()},t=setTimeout(go,WAIT);S.add(go)});
  if(no.has(x.id)||pres.hidden(x.id))return{err:'친구가 관전을 껐어요.',stop:1};
  if(L.get(me.id)===seat)seat.at=Date.now();return out()};
