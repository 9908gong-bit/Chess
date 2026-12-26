// 친구 채팅 서버: 서로 친구인 사람끼리만. 최근 100개·14일만 보관. 신고된 대화만 GM이 볼 수 있음
const DAY=864e5,KEEP=100,DAYS=14,LEN=100,crypto=require('crypto'),pres=require('./pres.js');
exports.init=async q=>{
  await q('CREATE TABLE IF NOT EXISTS dm(id text PRIMARY KEY,pair text NOT NULL,frm text NOT NULL,dst text NOT NULL,at bigint NOT NULL,k text NOT NULL,s text NOT NULL)');
  await q('CREATE INDEX IF NOT EXISTS dm_pair ON dm(pair,at DESC)');await q('CREATE INDEX IF NOT EXISTS dm_dst ON dm(dst,at DESC)');
  await q('CREATE TABLE IF NOT EXISTS dm_seen(uid text NOT NULL,peer text NOT NULL,at bigint NOT NULL,PRIMARY KEY(uid,peer))');
  await q('CREATE TABLE IF NOT EXISTS blocks(uid text NOT NULL,peer text NOT NULL,at bigint NOT NULL,PRIMARY KEY(uid,peer))');
  await q('CREATE TABLE IF NOT EXISTS reports(id text PRIMARY KEY,at bigint NOT NULL,uid text NOT NULL,peer text NOT NULL,log text NOT NULL)');
  await clean(q)};
let cleanAt=0;async function clean(q){cleanAt=Date.now();await q('DELETE FROM dm WHERE at<$1',[Date.now()-DAYS*DAY]);await q('DELETE FROM reports WHERE at<$1',[Date.now()-30*DAY])}
const pairOf=(a,b)=>[a,b].sort().join('|');
/* 심한 욕과 전화번호 가리기. 글자 사이에 숫자·기호를 끼운 것도 잡음 (띄어쓰기는 "다시 발로" 같은 말 때문에 안 봄) */
const G='[0-9.,~!@#^*_\\-]*',W=['씨발','시발','씨팔','시팔','쉬발','씨바','ㅅㅂ','ㅆㅂ','병신','븅신','ㅂㅅ','지랄','ㅈㄹ','개새끼','개색기','개색끼','이새끼','저새끼','미친새끼','좆','ㅈ까','느금마','니애미','니미','창녀','걸레년','썅','미친년','미친놈','섹스','fuck','shit','bitch','nigg'];
const BADW=new RegExp(W.map(w=>[...w].join(G)+(w=='시발'?'(?!점)':'')).join('|'),'gi'),TEL=/01[016789][\s.\-]*\d{3,4}[\s.\-]*\d{4}/g;
const mask=s=>s.replace(TEL,'(전화번호는 보낼 수 없어요)').replace(BADW,x=>'*'.repeat(Math.min(6,[...x].length)));exports.mask=mask;
const ver=new Map(),un=new Map(),rq=new Map(),tagId=new Map(),bump=p=>ver.set(p,(ver.get(p)||0)+1); // 바뀐 게 없으면 DB를 안 읽으려고 기억해 두는 값
let last=0;const now=()=>last=Math.max(Date.now(),last+1),lastSend=new Map();
const isFr=async(q,a,b)=>(await q("SELECT 1 FROM friends WHERE a=$1 AND b=$2 AND st='ok'",[a,b])).length>0;
exports.blocked=async(q,a,b)=>(await q('SELECT 1 FROM blocks WHERE uid=$1 AND peer=$2',[a,b])).length>0;
/* 안 읽은 메시지: {친구 아이디: 개수} */
exports.unread=async(q,uid)=>{if(un.has(uid))return un.get(uid);const o={};for(const r of await q("SELECT d.frm,count(*) n FROM dm d JOIN friends f ON f.a=$1 AND f.b=d.frm AND f.st='ok' LEFT JOIN dm_seen s ON s.uid=$1 AND s.peer=d.frm WHERE d.dst=$1 AND d.at>COALESCE(s.at,0) GROUP BY d.frm",[uid]))o[r.frm]=+r.n;un.set(uid,o);if(un.size>5000)un.clear();return o};
const total=o=>Object.values(o).reduce((a,b)=>a+b,0);exports.total=total;
/* 받은 친구 신청 수 */
exports.requests=async(q,uid)=>{if(rq.has(uid))return rq.get(uid);const n=+(await q("SELECT count(*) n FROM friends WHERE b=$1 AND st='req'",[uid]))[0].n;rq.set(uid,n);if(rq.size>5000)rq.clear();return n};
/* 친구마다 마지막 말: {친구 아이디:[내가 보냄, 시각, 종류, 글]} */
exports.lasts=async(q,uid)=>{const o={};for(const r of await q('SELECT DISTINCT ON (pair) * FROM dm WHERE (frm=$1 OR dst=$1) AND at>$2 ORDER BY pair,at DESC',[uid,Date.now()-DAYS*DAY])){const me=r.frm==uid;o[me?r.dst:r.frm]=[me?1:0,+r.at,r.k,r.k=='inv'?'':r.s]}return o};
exports.forget=(a,b)=>{pres.drop(a);pres.drop(b);rq.delete(a);rq.delete(b);un.delete(a);un.delete(b);bump(pairOf(a,b))};
/* X:{q,limited,find:태그→유저} */
exports.api=async(X,me,m)=>{const{q}=X,op=String(m.op||'');
  if(op=='n')return{n:total(await exports.unread(q,me.id)),f:await exports.requests(q,me.id),...(m.l?{st:pres.list(me.id)}:{})};
  if(op=='get'&&m.b===BOOT&&m.v!=null){const id=tagId.get(+m.tag);if(id&&ver.get(pairOf(me.id,id))===m.v)return{same:1,st:pres.of(me.id,id)}} // 바뀐 게 없음
  const x=await X.find(m.tag);if(!x||x.id==me.id)return{err:'그 유저를 찾지 못했어요.'};const p=pairOf(me.id,x.id);tagId.set(+x.tag,x.id);if(!ver.has(p))ver.set(p,1);
  if(op=='block'){await q('INSERT INTO blocks(uid,peer,at) VALUES($1,$2,$3) ON CONFLICT DO NOTHING',[me.id,x.id,Date.now()]);await q('DELETE FROM friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)',[me.id,x.id]);exports.forget(me.id,x.id);return{ok:1,msg:(x.nick||'')+'님을 차단했어요.'}}
  if(op=='unblock'){await q('DELETE FROM blocks WHERE uid=$1 AND peer=$2',[me.id,x.id]);return{ok:1,msg:(x.nick||'')+'님의 차단을 풀었어요.'}}
  if(op=='report'){if(X.limited('rep'+me.id,5))return{err:'신고가 너무 많아요. 잠시 후 다시 해 주세요.'};
    const l=(await q('SELECT * FROM dm WHERE pair=$1 ORDER BY at DESC LIMIT 30',[p])).reverse();if(!l.some(r=>r.frm==x.id))return{err:'상대가 보낸 메시지가 없어서 신고할 수 없어요.'};
    await q('INSERT INTO reports(id,at,uid,peer,log) VALUES($1,$2,$3,$4,$5)',[crypto.randomBytes(8).toString('hex'),Date.now(),me.id,x.id,JSON.stringify(l.map(r=>[r.frm==x.id?1:0,+r.at,r.k=='inv'?'(게임 초대)':r.s]))]);return{ok:1,msg:'신고했어요. 최근 대화가 운영자에게 전달됐어요.'}}
  if(!await isFr(q,me.id,x.id))return{err:'서로 친구일 때만 채팅할 수 있어요.',end:1};
  if(op=='send'){const inv=m.k=='inv',raw=String(m.s||'').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e]/g,' ').trim();
    if(!raw||inv&&!/^[a-z0-9]{6,12}$/.test(raw))return{err:'보낼 내용이 없어요.'};
    const t0=lastSend.get(me.id)||0;if(Date.now()-t0<400||X.limited('dm'+me.id,80))return{err:'너무 빨리 보내고 있어요. 잠시 쉬었다가 보내 주세요.'};lastSend.set(me.id,Date.now());if(lastSend.size>5000)lastSend.clear();
    const s=inv?raw:mask([...raw].slice(0,LEN).join(''));
    await q('INSERT INTO dm(id,pair,frm,dst,at,k,s) VALUES($1,$2,$3,$4,$5,$6,$7)',[crypto.randomBytes(8).toString('hex'),p,me.id,x.id,now(),inv?'inv':'t',s]);
    await q('DELETE FROM dm WHERE pair=$1 AND at<(SELECT min(at) FROM (SELECT at FROM dm WHERE pair=$1 ORDER BY at DESC LIMIT '+KEEP+') z)',[p]);
    if(Date.now()-cleanAt>DAY)clean(q).catch(()=>{});
    un.delete(x.id);bump(p)}
  else if(op!='get')return{err:'알 수 없는 요청이에요.'};
  const v=ver.get(p)||0,l=(await q('SELECT * FROM dm WHERE pair=$1 AND at>$2 ORDER BY at DESC LIMIT '+KEEP,[p,Date.now()-DAYS*DAY])).reverse(),top=l.filter(r=>r.dst==me.id).pop();
  if(top){await q('INSERT INTO dm_seen(uid,peer,at) VALUES($1,$2,$3) ON CONFLICT (uid,peer) DO UPDATE SET at=EXCLUDED.at',[me.id,x.id,+top.at]);un.delete(me.id)}
  return{v,b:BOOT,st:pres.of(me.id,x.id,x.seen_at),l:l.map(r=>[r.frm==me.id?1:0,+r.at,r.k,r.s])}};
const BOOT=crypto.randomBytes(4).toString('hex');
exports.blockList=async(q,uid)=>(await q('SELECT u.tag,u.nick FROM blocks b JOIN users u ON u.id=b.peer WHERE b.uid=$1 ORDER BY b.at DESC LIMIT 100',[uid])).map(r=>({tag:r.tag,nick:r.nick||''}));
exports.reports=async q=>(await q('SELECT r.*,a.nick an,a.tag at2,b.nick bn,b.tag bt FROM reports r LEFT JOIN users a ON a.id=r.uid LEFT JOIN users b ON b.id=r.peer ORDER BY r.at DESC LIMIT 30')).map(r=>({id:r.id,at:+r.at,by:(r.an||'')+' #'+r.at2,to:(r.bn||'')+' #'+r.bt,tag:r.bt,log:JSON.parse(r.log)}));
exports.repDel=(q,id)=>q('DELETE FROM reports WHERE id=$1',[String(id||'')]);
