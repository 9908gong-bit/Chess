// 회원가입, 로그인, GM 기능. 비밀번호는 코드에 적지 않고 환경 변수로 받습니다.
const crypto=require('crypto');
const BETA=process.env.BETA==='on'; // on이면 모든 캐릭터 무료
const PRICE=[1000,900,1000,1200,999,1000,1500,0,3000,5500,0,1350,1806]; // 10 별의 창조자(가격 미정), 11 게임마스터, 12 바텐더(1806: '칵테일'이 처음 정의된 해) // 9번 전뢰의 죄수
const day=(k,d)=>Date.parse(process.env[k]||d+'T00:00:00+09:00'),OPEN9=day('OPEN9','2027-02-01'),END9=day('END9','2027-02-10'),BOT9=day('BOT9','2027-02-02'),OPEN10=day('OPEN10','2027-03-10'),END10=day('END10','2027-03-21'),BOT10=Date.parse(process.env.BOT10||'2027-03-10T15:00:00+09:00'); // 10번 별의 창조자: 3/10~3/20, 봇은 3/10 15시부터
exports.botChar=()=>{const r=Math.random();return r<.07?8:r<.1&&Date.now()>=BOT9?9:r>=.1&&r<.13&&Date.now()>=BOT10?10:[0,1,2,3,4,5,6,7,11,12][Math.floor(Math.random()*10)]};
const BOSS_END=Date.parse(process.env.BOSS_END||'2027-03-13T00:00:00+09:00'),KEY_PRICE={1:12000,5:49000,10:89000},bossGames=new Map(); // 보스전(별의 창조자): 3/12까지
const LIMITED=8,LIMIT_END=Date.parse(process.env.LIMIT_END||'2027-01-12T00:00:00+09:00'); // 그림자 군주 판매 종료 // 캐릭터 번호 순서의 골드 가격 (7번 백수는 무료)
const buying=new Set();
const ID=/^[a-z0-9]{4,16}$/;
const gmId=(process.env.GM_ID||'').trim().toLowerCase(),gmPw=process.env.GM_PASSWORD||'';
let db=null;
if(process.env.DATABASE_URL){const{Pool}=require('pg');db=new Pool({connectionString:process.env.DATABASE_URL,max:4,connectionTimeoutMillis:15000});db.on&&db.on('error',e=>console.error('DB',e.message))}
const q=async(sql,v)=>(await db.query(sql,v)).rows;
const scrypt=(pw,salt)=>new Promise((ok,no)=>crypto.scrypt(pw,salt,64,(e,k)=>e?no(e):ok(k)));
const hash=async pw=>{const s=crypto.randomBytes(16).toString('hex');return s+':'+(await scrypt(pw,s)).toString('hex')};
const verify=async(pw,h)=>{const[s,k]=h.split(':');return crypto.timingSafeEqual(await scrypt(pw,s),Buffer.from(k,'hex'))};
const sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const cache=new Map(),tries=new Map(),aiGames=new Map();
const AI_WIN=[30,100,150,200,250],AI_LOSE=10,MIN_SEC=Number(process.env.MIN_SEC??30);
async function reward(uid,n){await q('UPDATE users SET coins=coins+$2 WHERE id=$1',[uid,n]);for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k)}
exports.reward=reward;
const botGames=new Map();
exports.botStart=(uid,com)=>{const ticket=crypto.randomBytes(12).toString('hex');botGames.set(uid,{ticket,com,at:Date.now()});return ticket};
exports.streak=async(uid,won,com)=>{await ready();if(com)await q(won?'UPDATE users SET streak=streak+1,shadow=(shadow OR streak+1>=5) WHERE id=$1':'UPDATE users SET streak=0 WHERE id=$1',[uid]);
if(Date.now()>=OPEN9&&Date.now()<END9){const k=com?'bolt_a':'bolt_n'; // 전뢰의 죄수: 일반 2연승, 증강 3연승 (기간 중에만 기록)
await q(won?'UPDATE users SET '+k+'='+k+'+1,'+k+'ok=('+k+'ok OR '+k+'+1>='+(com?3:2)+') WHERE id=$1':'UPDATE users SET '+k+'=0 WHERE id=$1',[uid])}for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k)};exports.MIN_SEC=MIN_SEC;

async function setup(){
  await q("CREATE TABLE IF NOT EXISTS users(id text PRIMARY KEY,pass text NOT NULL,role text NOT NULL DEFAULT 'user',coins integer NOT NULL DEFAULT 0,chars text NOT NULL DEFAULT '',banned boolean NOT NULL DEFAULT false,reason text NOT NULL DEFAULT '')");
  await q('CREATE TABLE IF NOT EXISTS sessions(token text PRIMARY KEY,uid text NOT NULL,expires bigint NOT NULL)');
  await q('CREATE TABLE IF NOT EXISTS gm_logs(at bigint NOT NULL,gm text NOT NULL,target text NOT NULL,act text NOT NULL,val text NOT NULL)');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS streak integer NOT NULL DEFAULT 0');
  for(const k of['bolt_n','bolt_a']){await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS '+k+' integer NOT NULL DEFAULT 0');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS '+k+'ok boolean NOT NULL DEFAULT false')}
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS shadow boolean NOT NULL DEFAULT false');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS keys integer NOT NULL DEFAULT 0');
  if(!gmId)return console.log('GM_ID가 없어 GM 계정을 만들지 않았습니다.');
  if(!ID.test(gmId)||gmPw.length<10)return console.error('GM 설정 확인: 아이디는 영문 소문자·숫자 4~16자, 비밀번호는 10자 이상');
  await q("UPDATE users SET role='user' WHERE role='gm' AND id<>$1",[gmId]);
  const[u]=await q('SELECT pass FROM users WHERE id=$1',[gmId]);
  if(!u)await q('INSERT INTO users(id,pass) VALUES($1,$2)',[gmId,await hash(gmPw)]);
  else if(!await verify(gmPw,u.pass)){await q('DELETE FROM sessions WHERE uid=$1',[gmId]);await q('UPDATE users SET pass=$2 WHERE id=$1',[gmId,await hash(gmPw)])}
  await q("UPDATE users SET role='gm',banned=false,reason='' WHERE id=$1",[gmId]);
  console.log('GM 계정 준비 완료');
}
let started;
const ready=()=>started||(started=setup().catch(e=>{started=null;throw e}));
if(db)ready().catch(e=>console.error('DB 준비 실패',e.message));

const list=u=>u.chars?u.chars.split(',').map(Number):[];
const pub=u=>({id:u.id,role:u.role,coins:u.coins,chars:list(u),all:BETA||u.role=='gm',price:PRICE,streak:u.streak||0,eligible:!!u.shadow,over:Date.now()>=LIMIT_END,open9:Date.now()>=OPEN9,open10:Date.now()>=OPEN10,over10:Date.now()>=END10,over9:Date.now()>=END9,bn:u.bolt_n||0,ba:u.bolt_a||0,bnok:!!u.bolt_nok,baok:!!u.bolt_aok,banned:u.banned,reason:u.reason,keys:u.keys||0,bossOver:Date.now()>=BOSS_END});
const owns=(u,ch)=>BETA||u.role=='gm'||ch==7||list(u).includes(ch);
function limited(key,max){const now=Date.now();let t=tries.get(key);if(!t||t.until<now)tries.set(key,t={n:0,until:now+300000});return ++t.n>max}

async function gm(u,m,kick){
  if(m.op=='logs')return{logs:await q('SELECT * FROM gm_logs ORDER BY at DESC LIMIT 20')};
  const t=String(m.target||'').trim().toLowerCase();
  const find=async()=>(await q('SELECT * FROM users WHERE id=$1',[t]))[0];
  const x=await find();
  if(!x)return{err:'없는 계정이에요.'};
  let val='';
  if(m.op=='coins'){
    const n=Number(m.val);
    if(!Number.isInteger(n)||!n||Math.abs(n)>1000000)return{err:'골드는 1~1,000,000 사이의 정수로 입력해 주세요(회수는 음수).'};
    val=n;await q('UPDATE users SET coins=$2 WHERE id=$1',[t,Math.max(0,x.coins+n)]);
  }else if(m.op=='keys'){
    const n=Number(m.val);
    if(!Number.isInteger(n)||!n||Math.abs(n)>1000)return{err:'열쇠는 1~1,000 사이의 정수로 입력해 주세요(회수는 음수).'};
    val=n;await q('UPDATE users SET keys=$2 WHERE id=$1',[t,Math.max(0,(x.keys||0)+n)]);
  }else if(m.op=='char'){
    const n=Number(m.val);
    if(!Number.isInteger(n)||n<0||n>99)return{err:'잘못된 캐릭터예요.'};
    val=n;await q('UPDATE users SET chars=$2 WHERE id=$1',[t,[...new Set([...list(x),n])].join(',')]);
  }else if(m.op=='ban'||m.op=='unban'){
    const ban=m.op=='ban';
    if(ban&&x.role=='gm')return{err:'GM 계정은 정지할 수 없어요.'};
    val=ban?String(m.reason||'').slice(0,80):'';
    await q('UPDATE users SET banned=$2,reason=$3 WHERE id=$1',[t,ban,val]);
    if(ban){await q('DELETE FROM sessions WHERE uid=$1',[t]);kick(t)}
  }else if(m.op!='info')return{err:'잘못된 요청이에요.'};
  for(const[k,c]of cache)if(c.u.id==t)cache.delete(k);
  if(m.op!='info')await q('INSERT INTO gm_logs(at,gm,target,act,val) VALUES($1,$2,$3,$4,$5)',[Date.now(),u.id,t,m.op,String(val)]);
  return{target:pub(await find()),msg:m.op=='info'?'':'처리했어요.'};
}

// 응답할 내용이 있으면 돌려주고, 게임 요청이면 m.pid를 계정 아이디로 바꾼 뒤 null
exports.handle=async function(m,req,kick){
  if(!db)return{err:'DB가 아직 연결되지 않았어요. Render의 DATABASE_URL을 확인해 주세요.'};
  await ready();
  const a=m.a;
  if(a=='signup'||a=='login'){
    const id=String(m.id||'').trim().toLowerCase(),pw=String(m.pw||'');
    if(!ID.test(id))return{err:'아이디는 영문·숫자 4~16자예요.'};
    if(pw.length<8||pw.length>64)return{err:'비밀번호는 8~64자예요.'};
    const ip=String(req.headers['x-forwarded-for']||req.socket.remoteAddress).split(',')[0];
    if(limited(a+ip+(a=='login'?id:''),a=='login'?8:10)||a=='login'&&limited('id'+id,40))return{err:'시도가 너무 많아요. 5분 뒤에 다시 해 주세요.'};
    if(a=='signup'){
      if(id==gmId)return{err:'사용할 수 없는 아이디예요.'};
      const made=await q('INSERT INTO users(id,pass) VALUES($1,$2) ON CONFLICT (id) DO NOTHING RETURNING id',[id,await hash(pw)]);
      if(!made.length)return{err:'이미 있는 아이디예요.'};
    }
    const[u]=await q('SELECT * FROM users WHERE id=$1',[id]);
    if(!u||a=='login'&&!await verify(pw,u.pass))return{err:'아이디 또는 비밀번호가 맞지 않아요.'};
    if(u.banned)return{err:'정지된 계정이에요. '+u.reason};
    const token=crypto.randomBytes(32).toString('hex');
    await q('INSERT INTO sessions(token,uid,expires) VALUES($1,$2,$3)',[sha(token),id,Date.now()+30*864e5]);
    return{token,user:pub(u)};
  }
  const key=sha(String(m.token||''));
  if(a=='logout'){cache.delete(key);await q('DELETE FROM sessions WHERE token=$1',[key]);return{}}
  let c=cache.get(key);
  if(!c||c.until<Date.now()||a=='me'||a=='gm'){
    const[s]=await q('SELECT uid FROM sessions WHERE token=$1 AND expires>$2',[key,Date.now()]);
    const u=s&&(await q('SELECT * FROM users WHERE id=$1',[s.uid]))[0];
    if(!u||u.banned){cache.delete(key);return{logout:true,err:u?'정지된 계정이에요. '+u.reason:'다시 로그인해 주세요.'}}
    cache.set(key,c={u,until:Date.now()+30000});
  }
  if(a=='me')return{user:pub(c.u)};
  if(a=='buy'){
    const i=Number(m.item),id=c.u.id;
    if(!Number.isInteger(i)||!(PRICE[i]>0))return{err:'살 수 없는 캐릭터예요.'};
    if(buying.has(id))return{err:'구매를 처리하고 있어요.'};
    buying.add(id);
    try{
      const find=async()=>(await q('SELECT * FROM users WHERE id=$1',[id]))[0],u=await find();
      if(owns(u,i))return{err:'이미 보유한 캐릭터예요.'};
      if(i==LIMITED&&Date.now()>=LIMIT_END)return{err:'획득불가'};
      if(i==9&&Date.now()<OPEN9)return{err:'아직 구매할 수 없어요.'};
      if(i==10&&(Date.now()<OPEN10||Date.now()>=END10))return{err:'획득불가'};
      if(i==9&&Date.now()>=END9)return{err:'획득불가'};
      if(i==9&&!(u.bolt_nok&&u.bolt_aok))return{err:'일반체스 2연승과 증강체스 3연승을 달성해야 해요.'};
      if(i==LIMITED&&!u.shadow)return{err:'증강체스 5연승 후 구매할 수 있어요.'};
      const done=await q('UPDATE users SET coins=coins-$2,chars=$3 WHERE id=$1 AND coins>=$2 RETURNING id',[id,PRICE[i],[...list(u),i].join(',')]);
      if(!done.length)return{err:'골드가 부족해요.'};
      for(const[k,x]of cache)if(x.u.id==id)cache.delete(k);
      return{user:pub(await find())};
    }finally{buying.delete(id)}
  }
  if(a=='buykey'){ // 별의 열쇠: 1개 12000, 5개 49000, 10개 89000
    const n=Number(m.n),price=KEY_PRICE[n];
    if(!price)return{err:'잘못된 상품이에요.'};
    const done=await q('UPDATE users SET coins=coins-$2,keys=keys+$3 WHERE id=$1 AND coins>=$2 RETURNING id',[c.u.id,price,n]);
    if(!done.length)return{err:'골드가 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);
    return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
  }
  if(a=='bossstart'){ // 열쇠 1개 소모 (GM은 무제한, 기간 제한 없음)
    const gm=c.u.role=='gm',u=(await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0];
    if(!gm&&Date.now()>=BOSS_END)return{err:'보스전 기간이 끝났어요.'};
    if(!gm&&owns(u,10))return{err:'이미 별의 창조자를 보유하고 있어요.'};
    if(!gm&&!(await q('UPDATE users SET keys=keys-1 WHERE id=$1 AND keys>=1 RETURNING id',[c.u.id])).length)return{err:'별의 열쇠가 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);
    const ticket=crypto.randomBytes(12).toString('hex');bossGames.set(c.u.id,{ticket,at:Date.now()});
    return{ticket,user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
  }
  if(a=='bossend'){ // 이기면 상자: 80% 별의 창조자, 20% 꽝 (판정은 서버에서)
    const g=bossGames.get(c.u.id);
    if(!g||g.ticket!==m.ticket)return{box:null};
    bossGames.delete(c.u.id);
    if(m.result!='win')return{box:null}; // 이기기만 하면 상자
    const hit=Math.random()<.8,u=(await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0];
    const fresh=hit&&!owns(u,10);if(fresh)await q('UPDATE users SET chars=$2 WHERE id=$1',[c.u.id,[...list(u),10].join(',')]);
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);
    return{box:hit?'star':'miss',fresh,user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
  }
  if(a=='botend'){ // 매칭 대기 봇전: 매칭전과 같은 보상(승 300, 패 30)과 연승
    const g=botGames.get(c.u.id);
    if(!g||g.ticket!==m.ticket)return{reward:0};
    botGames.delete(c.u.id);
    const valid=m.ply>10&&Date.now()-g.at>=MIN_SEC*1000,won=m.result=='win';
    if(!won||valid)await exports.streak(c.u.id,won,g.com);
    if(!valid||!['win','lose'].includes(m.result))return{reward:0};
    const n=won?300:30;await reward(c.u.id,n);return{reward:n};
  }
  if(a=='aistart'){
    if(![0,1,2,3,4].includes(m.lv))return{err:'잘못된 난이도예요.'};
    const ticket=crypto.randomBytes(12).toString('hex');aiGames.set(c.u.id,{ticket,lv:m.lv,at:Date.now()});return{ticket};
  }
  if(a=='aiend'){ // 한 판에 한 번, 10수와 최소 시간 이상일 때만 지급
    const g=aiGames.get(c.u.id);
    if(!g||g.ticket!==m.ticket)return{reward:0};
    aiGames.delete(c.u.id);
    if(!(m.ply>10)||Date.now()-g.at<MIN_SEC*1000||!['win','lose'].includes(m.result))return{reward:0};
    const n=m.result=='win'?AI_WIN[g.lv]:AI_LOSE;await reward(c.u.id,n);return{reward:n};
  }
  if(a=='gm')return c.u.role=='gm'?gm(c.u,m,kick):{err:'권한이 없어요.'};
  m.pid=c.u.id;delete m.token;
  if(['match','create','join'].includes(a)&&!owns(c.u,Number(m.ch)))return{err:'보유하지 않은 캐릭터예요.'};
  return null;
};
