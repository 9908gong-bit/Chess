// 서버 뽑기 방: 뽑기·뽑기권·마일리지 상점. 확률과 가격은 pulltab.js 표를 씀. 결과는 여기(서버)에서만 정함
const crypto=require('crypto'),T=require('./pulltab.js');
const TK={s:'tk_s',p:'tk_p',l:'tk_l'},rand=()=>crypto.randomInt(0,2**47)/2**47;
const monthKey=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,7),dayOf=()=>new Date(Date.now()+9*36e5).toISOString().slice(0,10);
const mcap=u=>{try{const o=JSON.parse(u.mile_m||'{}');return o.m==monthKey()?o:{m:monthKey()}}catch{return{m:monthKey()}}};
exports.T=T;
// 꾸미기: 가진 것(own)과 달고 있는 테두리·칭호
/* 돌파: users.dol = {캐릭터:[단계, 꺼 둔 것, 안 쓴 별 조각]}. 별 조각은 돌파 화면에서 직접 눌러야 단계가 됨(dolup). 방에 보내는 글자는 '7:p01;0:p' (켜 둔 것만) */
/* 마스터G(11)가 3성으로 바뀌며 돌파가 없어져, 쌓아 둔 것을 1개당 5 마일리지로 돌려줌. 돌려주면 기록에서 지워 한 번만 */
async function mgBack(q){let n=0;for(const u of await q(`SELECT id,dol FROM users WHERE dol LIKE '%"11"%'`)){let o;try{o=JSON.parse(u.dol)}catch{continue}const v=o?.[11];if(!v)continue;delete o[11];const k=Math.max(0,Math.min(6,+v[0]||0))+Math.max(0,Math.min(6,+v[2]||0));if((await q('UPDATE users SET mile=COALESCE(mile,0)+$2,dol=$3 WHERE id=$1 AND dol=$4 RETURNING id',[u.id,k*5,JSON.stringify(o),u.dol])).length)n++}if(n)console.log('마스터G 돌파 환급',n+'명')}
exports.mgBack=mgBack;
const dolOf=u=>{let o={},r={};try{o=JSON.parse(u.dol||'{}')||{}}catch{}for(const i of T.DOLS){const v=o[i],n=u.role=='gm'?6:Math.min(6,Math.max(0,+v?.[0]||0));const st=Math.min(6-n,Math.max(0,+v?.[2]||0));if(n||st)r[i]=[n,String(v?.[1]||'').replace(/[^p0-4]/g,''),st]}return r};
exports.dolStr=u=>Object.entries(dolOf(u)).map(([i,[n,f]])=>i+':'+[...(T.DOLO[i]||'p01234').slice(0,n)].filter(k=>!f.includes(k)).join('')).join(';');
const cosOf=u=>{let o={};try{o=JSON.parse(u.cos||'{}')||{}}catch{}const own=(Array.isArray(o.own)?o.own:[]).filter(k=>T.COS.fr[k]||T.COS.ti[k]);const can=k=>own.includes(k)||u.role=='gm';return{own,fr:T.COS.fr[o.fr]&&can(o.fr)?o.fr:'',ti:T.COS.ti[o.ti]&&can(o.ti)?o.ti:''}};
exports.cosOf=cosOf;
exports.init=async q=>{
  for(const k of['tk_s','tk_p','tk_l','mile','pity','plose','tix3'])await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS '+k+' integer NOT NULL DEFAULT 0');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS mile_m text');      // 마일리지 상점 이번 달 산 개수
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS g2d_day text');     // 골드로 다이아를 산 날
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS rgdia_day text');   // 던전에서 다이아를 받은 날
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS cos text');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS dol text');         // 돌파
  mgBack(q).catch(e=>console.error('마스터G 돌파 환급 실패',e.message));
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS bujuk integer NOT NULL DEFAULT 0'); // 사신의 부적
  await q("ALTER TABLE users ADD COLUMN IF NOT EXISTS bseen text NOT NULL DEFAULT ''"); // 보스 설명서에서 열린 막바지 내용 (c 별의 창조자, s 사신수)
  await q("ALTER TABLE users ADD COLUMN IF NOT EXISTS seals text NOT NULL DEFAULT ''"); // 신수의 인장
  await q('CREATE TABLE IF NOT EXISTS pulls(rid text PRIMARY KEY,uid text NOT NULL,at bigint NOT NULL,b text NOT NULL,res text NOT NULL)');
  await q('CREATE INDEX IF NOT EXISTS pulls_uid ON pulls(uid,at DESC)')};
// 로그인 정보에 함께 보내는 값
// 보스전 결과 지급: 표(boss_tk)를 지우는 것과 보상을 한 번에 처리해서 두 번 받을 수 없음. 칭호는 처음 한 번만
exports.bossPay=async(q,uid,ticket,res,mv)=>{const B=T.BOSS;for(let n=0;n<5;n++){const u=(await q('SELECT * FROM users WHERE id=$1',[uid]))[0];if(!u||!ticket||(u.boss_tk||'').split('|')[0]!==ticket)return null;
  const sas=u.boss_tk.split('|')[2]=='sas',have=u.seals||'',win=res=='win',lose=!win&&res!='flee'&&mv,out=sas?{...T.sasPay(res,mv,have,rand),ti:''}:{dia:win?B.win:lose?B.lose:0,tks:win?B.tks:0,tkl:win?T.bossTkl(rand()):0,ti:''},p2=sas?'ss':'bs',k=win?p2+'win':lose?p2+'lose':res=='flee'?p2+'flee':'',o=cosOf(u),old=u.cos||'';
  if(k&&!o.own.includes(k)){o.own.push(k);out.ti=k}
  if(out.full&&!o.own.includes('sasin'))o.own.push('sasin');
  if((await q("UPDATE users SET boss_tk='',dia=COALESCE(dia,0)+$3,tk_s=tk_s+$4,tk_l=tk_l+$5,cos=$6,seals=$8 WHERE id=$1 AND boss_tk=$2 AND COALESCE(cos,'')=$7 RETURNING id",[uid,u.boss_tk,out.dia,out.tks,out.tkl,out.ti||out.full?JSON.stringify(o):old,old,have+(out.seal||'')])).length)return{...out,at:+u.boss_tk.split('|')[1]||0}}
  throw new Error('boss pay busy')};
exports.view=u=>{const m=mcap(u);return{tk:{s:u.tk_s||0,p:u.tk_p||0,l:u.tk_l||0},mile:u.mile||0,pity:u.pity||0,t3:u.tix3||0,mcap:{tkl:m.tkl||0,key:m.key||0},g2d:u.g2d_day===dayOf(),cos:cosOf(u),bjk:u.bujuk||0,seal:u.seals||'',bseen:u.bseen||'',dol:dolOf(u)}};
exports.dayOf=dayOf;
/* X: auth.js가 넘겨주는 도구 {q,list,owns,pub,fresh(uid)=>캐시 지우고 새 정보} */
const locks=new Map(),lock=(id,f)=>{const p=(locks.get(id)||Promise.resolve()).then(f,f);locks.set(id,p.catch(()=>{}));return p};
exports.api=(X,uid,m)=>lock(uid,()=>run(X,uid,m));
async function run(X,uid,m){const{q}=X,get=async()=>(await q('SELECT * FROM users WHERE id=$1',[uid]))[0],done=async(o={})=>{X.fresh(uid);return{...o,user:X.pub(await get())}};
  if(m.a=='pull'){const b=String(m.b||''),k=Number(m.k),rid=String(m.rid||'');if(!TK[b]||![1,10].includes(k)||!/^[a-z0-9]{12,40}$/.test(rid))return{err:'잘못된 요청이에요.'};
    const old=(await q('SELECT * FROM pulls WHERE rid=$1',[rid]))[0]; // 같은 요청이 다시 오면(인터넷이 끊겼던 경우) 이미 나온 결과를 그대로 돌려줌
    if(old)return old.uid===uid?done({res:JSON.parse(old.res),b:old.b}):{err:'잘못된 요청이에요.'};
    const B=T.now(Date.now());if(b=='p'&&m.see!=null&&+m.see!==B.pick||b=='l'&&m.see!=null&&+m.see!==B.lim)return{err:'뽑기 기간이 바뀌었어요. 화면을 새로 고쳤으니 다시 확인해 주세요.',turn:1};
    for(let t=0;t<4;t++){const u=await get(),c=T.cost(b,k,u[TK[b]]);if((u.dia||0)<c.dia)return{err:'다이아가 부족해요. '+(c.dia-(u.dia||0))+'개가 더 필요해요.'};
      const own=[];for(let i=0;i<X.N;i++)if(X.owns(u,i))own.push(i);
      const D0=dolOf({...u,role:''}),useD=X.relOK('mode','dol'),r=T.run(b,k,own,u.pity||0,B,rand,u.plose||0,useD?Object.fromEntries(T.DOLS.map(i=>[i,(D0[i]?.[0]||0)+(D0[i]?.[2]||0)])):null);if(useD)for(const i of T.DOLS)if(r.dol[i])D0[i]=[D0[i]?.[0]||0,D0[i]?.[1]||'',r.dol[i]-(D0[i]?.[0]||0)];const add=r.res.filter(x=>x.n).map(x=>x.c),chars=[...new Set([...X.list(u),...add])].join(',');
      // 값 치르기와 결과 저장을 한 문장으로: 둘 다 되거나 둘 다 안 됨
      const ok=await q(`WITH x AS (UPDATE users SET dia=COALESCE(dia,0)-$2,${TK[b]}=${TK[b]}-$3,coins=coins+$4,mile=mile+$5${r.tks?`,tk_s=tk_s+${Number(r.tks)}`:''},pity=$6,plose=${r.lose?1:0},chars=$7,dol=$14 WHERE id=$1 AND COALESCE(dia,0)>=$2 AND ${TK[b]}>=$3 AND pity=$8 AND plose=${u.plose?1:0} AND COALESCE(chars,'')=$9 AND COALESCE(dol,'')=$15 RETURNING id) INSERT INTO pulls(rid,uid,at,b,res) SELECT $10::text,id,$11::bigint,$12::text,$13::text FROM x RETURNING rid`,
        [uid,c.dia,c.t,r.coins,r.mile,r.pity,chars,u.pity||0,u.chars||'',rid,Date.now(),b,JSON.stringify(r.res),useD?JSON.stringify(D0):u.dol||null,u.dol||'']);
      if(!ok.length)continue;
      q("DELETE FROM pulls WHERE uid=$1 AND (at<$2 OR b<>'l' AND at<$3)",[uid,Date.now()-730*864e5,Date.now()-90*864e5]).catch(()=>{});
      return done({res:r.res,b})}
    return{err:'잠시 후 다시 눌러 주세요.'}}
  if(m.a=='pulllog')return!TK[m.b]?{err:'잘못된 요청이에요.'}:{log:(await q('SELECT at,b,res FROM pulls WHERE uid=$1 AND b=$2 ORDER BY at DESC LIMIT 300',[uid,m.b])).map(x=>({at:+x.at,b:x.b,res:JSON.parse(x.res)}))};
  if(m.a=='tkbuy'){const b=String(m.b||''),n=Number(m.n);if(!TK[b]||![1,10].includes(n))return{err:'잘못된 상품이에요.'};const p=T.B[b].dia*n;
    if(!(await q(`UPDATE users SET dia=dia-$2,${TK[b]}=${TK[b]}+$3 WHERE id=$1 AND COALESCE(dia,0)>=$2 RETURNING id`,[uid,p,n])).length)return{err:'다이아가 부족해요.'};return done()}
  if(m.a=='g2d'){const g=T.GOLD2DIA,d=dayOf();if((await get()).g2d_day===d)return{err:'오늘은 이미 샀어요. 내일 다시 살 수 있어요.'};
    if(!(await q("UPDATE users SET coins=coins-$2,dia=COALESCE(dia,0)+$3,g2d_day=$4 WHERE id=$1 AND coins>=$2 AND COALESCE(g2d_day,'')<>$4 RETURNING id",[uid,g.gold,g.dia,d])).length)return{err:'골드가 부족해요.'};return done()}
  if(m.a=='cosbuy'||m.a=='coset'){const k=String(m.id||''),ty=m.ty=='ti'?'ti':'fr',tb=T.COS[ty],hasK=Object.hasOwn(tb,k),u=await get(),o=cosOf(u),old=u.cos||'';
    if(m.a=='coset'){if(k&&(!hasK||!o.own.includes(k)&&u.role!='gm'))return{err:'가지고 있지 않은 꾸미기예요.'};o[ty]=k;await q("UPDATE users SET cos=$2 WHERE id=$1 AND COALESCE(cos,'')=$3",[uid,JSON.stringify(o),old]);return done()}
    if(!hasK||!(tb[k][1]>0))return{err:'없는 상품이에요.'};if(o.own.includes(k))return{err:'이미 가진 꾸미기예요.'};const p=tb[k][1];o.own.push(k);o[ty]=k; // 사면 바로 달아 줌
    if(!(await q("UPDATE users SET mile=mile-$2,cos=$3 WHERE id=$1 AND mile>=$2 AND COALESCE(cos,'')=$4 RETURNING id",[uid,p,JSON.stringify(o),old])).length)return{err:'마일리지가 부족해요.'};return done()}
  // 3성 확정 티켓 쓰기: 안 가진 3성 1명 (용사는 S3에 없음)
  if(m.a=='tix3go'){const i=Number(m.c),u=await get();if(!Number.isInteger(i)||T.star(i)!==3||X.relOK&&!X.relOK('char',i))return{err:'고를 수 없는 캐릭터예요.'};if(X.owns(u,i))return{err:'이미 가진 캐릭터예요.'};if(!(u.tix3>0))return{err:'3성 확정 티켓이 없어요.'};
    if(!(await q("UPDATE users SET tix3=tix3-1,chars=$2 WHERE id=$1 AND tix3>=1 AND COALESCE(chars,'')=$3 RETURNING id",[uid,[...X.list(u),i].join(','),u.chars||''])).length)return{err:'잠시 후 다시 눌러 주세요.'};return done()}
  if(m.a=='dolset'){const i=Number(m.c),off=[...new Set(String(m.off||''))].join('');if(!T.DOLS.includes(i)||!/^[p0-4]{0,6}$/.test(off))return{err:'잘못된 요청이에요.'};for(let z=0;z<4;z++){const u=await get();if(!dolOf(u)[i]?.[0])return{err:'아직 돌파하지 않은 캐릭터예요.'};const o=dolOf({...u,role:''});o[i]=[o[i]?.[0]||0,off,o[i]?.[2]||0];if((await q("UPDATE users SET dol=$2 WHERE id=$1 AND COALESCE(dol,'')=$3 RETURNING id",[uid,JSON.stringify(o),u.dol||''])).length)return done()}return{err:'잠시 뒤에 다시 해 주세요.'}}
  // 돌파하기: 별 조각 1개 → 1단계. n(누른 단계)이 다음 단계일 때만 → 두 번 눌러도 한 번만
  if(m.a=='dolup'){const i=Number(m.c),k=Number(m.n);if(!X.relOK('mode','dol')||!T.DOLS.includes(i))return{err:'지금은 돌파할 수 없는 캐릭터예요.'};for(let z=0;z<4;z++){const u=await get(),o=dolOf({...u,role:''}),v=o[i];if(!X.owns(u,i))return{err:'먼저 캐릭터를 얻어야 해요.'};if((v?.[0]||0)+1!==k)return{err:'이미 열린 별이거나 차례가 아니에요.'};if(!v||v[2]<1)return{err:'별 조각이 없어요. 같은 캐릭터를 또 뽑으면 얻어요.'};o[i]=[v[0]+1,v[1],v[2]-1];if((await q("UPDATE users SET dol=$2 WHERE id=$1 AND COALESCE(dol,'')=$3 RETURNING id",[uid,JSON.stringify(o),u.dol||''])).length)return done()}return{err:'잠시 뒤에 다시 해 주세요.'}}
  // 돌파석: 마일리지로 별 조각 1개 (값이 정해진 별만)
  if(m.a=='milebuy'&&m.it=='dol'){const i=Number(m.c),p=T.DOLP[T.star(i)],u=await get();if(!X.relOK('mode','dol')||!T.DOLS.includes(i)||!p||!X.owns(u,i))return{err:'지금은 돌파할 수 없는 캐릭터예요.'};const o=dolOf({...u,role:''}),n=(o[i]?.[0]||0)+(o[i]?.[2]||0);if(n>=6)return{err:'별 조각이 더 필요하지 않아요.'};o[i]=[o[i]?.[0]||0,o[i]?.[1]||'',(o[i]?.[2]||0)+1];
    if(!(await q("UPDATE users SET mile=mile-$2,dol=$3 WHERE id=$1 AND mile>=$2 AND COALESCE(dol,'')=$4 RETURNING id",[uid,p,JSON.stringify(o),u.dol||''])).length)return{err:'마일리지가 부족해요.'};return done()}
  if(m.a=='milebuy'){const it=String(m.it||''),p=it=='c4'?T.S4M[Number(m.c)]:T.MSHOP[it];if(!p)return{err:'없는 상품이에요.'};const u=await get();if((u.mile||0)<p)return{err:'마일리지가 부족해요. '+(p-(u.mile||0))+'이 더 필요해요.'};
    if(it[0]=='c'){const i=Number(m.c),s=+it[1];if(!Number.isInteger(i)||!(s>=1&&s<=4)||T.star(i)!==s||s==3&&i!==T.now(Date.now()).lim||s==4&&!X.relOK('char',i))return{err:'지금은 고를 수 없는 캐릭터예요.'};if(X.owns(u,i))return{err:'이미 가진 캐릭터예요.'};
      if(!(await q("UPDATE users SET mile=mile-$2,chars=$3 WHERE id=$1 AND mile>=$2 AND COALESCE(chars,'')=$4 RETURNING id",[uid,p,[...X.list(u),i].join(','),u.chars||''])).length)return{err:'잠시 후 다시 눌러 주세요.'};return done()}
    const cap=T.MCAP[it],mm=mcap(u);if(cap&&(mm[it]||0)>=cap)return{err:'이번 달에 살 수 있는 만큼 다 샀어요.'};if(cap)mm[it]=(mm[it]||0)+1;
    const col={tks:'tk_s',tkp:'tk_p',tkl:'tk_l',key:'keys',nick:'nick_tix',t3:'tix3'}[it];
    if(!(await q(`UPDATE users SET mile=mile-$2,${col}=${col}+1,mile_m=$3 WHERE id=$1 AND mile>=$2 RETURNING id`,[uid,p,JSON.stringify(mm)])).length)return{err:'마일리지가 부족해요.'};return done()}
  return{err:'잘못된 요청이에요.'}}
