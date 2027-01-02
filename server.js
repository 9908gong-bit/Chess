/* 마지막 안전장치: 예상 못 한 오류 하나로 서버가 꺼지지 않게 기록만 남김 */
process.on('uncaughtException',e=>console.error('[서버 오류]',e&&e.stack||e));process.on('unhandledRejection',e=>console.error('[서버 오류]',e&&e.stack||e));
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const auth=require('./auth');
const rooms=new Map(),waits=new Map(),mind=require('./mindsv.js'); // mind: 마스터G 총싸움 심판
const gameOf=g=>{try{const S=JSON.parse(g);return S&&typeof S=='object'?S:null}catch{return null}},gameOk=g=>typeof g=='string'&&typeof gameOf(g)?.n=='number';
// 온라인 보상: 일반·증강 매칭은 승300/패30, 비밀번호 방은 승패 모두 50
function settle(r){
  if(r.paid||!r.g||!r.u)return;
  const S=JSON.parse(r.g);
  if(!r.left&&S.phase!='end')return;
  const t=String(S.win||''),win=r.left?(r.left=='w'?'b':'w'):t.startsWith('백')?'w':t.startsWith('흑')?'b':null;
  r.paid={};
  const valid=S.ply>10&&Date.now()-r.start>=auth.MIN_SEC*1000;
  if(r.auto)for(const id of[r.h,r.u]){ // 매칭전 연승 기록
    const won=((id==r.h)==(r.col=='w')?'w':'b')==win;
    if((!r.game||r.game=='chess')&&(!won||valid))auth.streak(id,won,r.com).catch(e=>console.error('연승 기록 실패',id,e.message));
    if(!r.rank)auth.countGame(id).catch(e=>console.error('판수 기록 실패',id,e.message));
  }
  if(r.rank&&win){r.rkres={};for(const id of[r.h,r.u]){ // 랭킹전: 짧은 판·기권도 그대로 반영
    const c=(id==r.h)==(r.col=='w')?'w':'b',other=id==r.h?r.u:r.h;
    auth.rankResult(id,c==win,r.rk?.[other]?.div??null,r.left==c).then(x=>{r.rkres[id]=x;r.v++;wake(r.code)}).catch(e=>console.error('랭킹 반영 실패',id,e.message))}}
  if(valid&&win)for(const id of[r.h,r.u]){const c=(id==r.h)==(r.col=='w')?'w':'b';auth.dailyEvent(id,{com:!!r.com&&!r.game,game:!!r.game,won:c==win,ch:id==r.h?r.hc:r.gc,rnd:!!r.rnd?.[id]}).catch(e=>console.error('미션 기록 실패',id,e.message))} // 일일 미션
  if(win){const k=r.rank?'rank':r.game?'play':r.mix?'mix':r.auto?'match':'custom',ok=r.game?Date.now()-r.start>=auth.MIN_SEC*1000:valid; // 경험치
    if(ok)for(const id of[r.h,r.u]){if(!id)continue;const c=(id==r.h)==(r.col=='w')?'w':'b';if(r.left==c||c!=win&&t.includes('(기권)'))continue;auth.giveXp(id,auth.XP[k][c==win?0:1]).catch(e=>console.error('경험치 지급 실패',id,e.message))}}
  if(r.game){r.v++;wake(r.code);return} // 놀이방은 골드 보상 없음
  if(!win||!valid)return;
  for(const id of[r.h,r.u]){
    const c=(id==r.h)==(r.col=='w')?'w':'b';
    if(r.left==c||c!=win&&t.includes('(기권)')){auth.gameReward(id,0,false).catch(()=>{});continue} // 탈주·기권은 지급 없음 (이긴 쪽은 승리 보상)
    const n=r.auto?(c==win?300:30):50;
    r.paid[id]=n;auth.gameReward(id,n,c==win).then(v=>{if(v!==n){r.paid[id]=v;r.v++;wake(r.code)}}).catch(e=>console.error('보상 지급 실패',id,n,e.message));
  }
  r.v++;wake(r.code);
}
const BOT_MS=Number(process.env.BOT_MS??2500),RANK_BOT_MS=Number(process.env.RANK_BOT_MS??8000); // 랭킹전은 사람을 조금 더 오래 찾음
function kick(uid){ // 정지된 계정은 진행 중인 방에서 패배 처리
  for(const r of rooms.values()){
    if(r.h!=uid&&r.u!=uid)continue;
    if(!r.u){rooms.delete(r.code);continue}
    if(!r.left&&!(r.g&&gameOf(r.g)?.phase=='end')){r.left=(r.h==uid)==(r.col=='w')?'w':'b';r.v++;wake(r.code);settle(r)}
  }
}
const tiers=r=>r.rank?{[r.col]:r.rk?.[r.h]?.label||'',[r.col=='w'?'b':'w']:r.u&&r.rk?.[r.u]?.label||''}:undefined;
const skinsOf=r=>({[r.col]:r.sk?.[r.h]||{},[r.col=='w'?'b':'w']:r.u&&r.sk?.[r.u]||{}}),skObj=v=>v&&typeof v=='object'&&!Array.isArray(v)?Object.fromEntries(Object.entries(v).slice(0,40).map(([k,x])=>[String(k).slice(0,3),String(x).slice(0,40)])):{};
const runesOf=r=>({[r.col]:r.rn?.[r.h]||'',[r.col=='w'?'b':'w']:r.u&&r.rn?.[r.u]||''});
const names=r=>({[r.col]:r.nk?.[r.h]||'',[r.col=='w'?'b':'w']:r.u&&r.nk?.[r.u]||''}); // 색깔별 닉네임 (아이디는 보내지 않음)
const cosesOf=r=>({[r.col]:r.co?.[r.h]||[],[r.col=='w'?'b':'w']:r.u&&r.co?.[r.u]||[]}); // 테두리·칭호
const levels=r=>({[r.col]:r.lv?.[r.h]||0,[r.col=='w'?'b':'w']:r.u&&r.lv?.[r.u]||0}); // 색깔별 레벨
const botLv=nick=>{let h=0;for(const ch of String(nick))h=(h*31+ch.charCodeAt(0))>>>0;return 3+h%58}; // 봇 레벨: 닉네임마다 고정
// 사용자 설정 방(대기실): 비밀번호로 모이고 최대 10명, 테이블 5개. 요청이 3분 없으면 나간 것으로 처리 (폰 백그라운드 대비). 테이블마다 2명이 앉아 둘 다 준비하면 게임 시작
const lobbies=new Map(),LOBBY_MAX=10,TABLES=5,LOBBY_IDLE=180000,PLAY=['chess','omok','janggi','baduk','othello','c4','checkers','alkkagi','calk']; // 놀이방 게임
const roomLive=r=>!!r&&!r.left&&!r.closed&&!(r.g&&gameOf(r.g)?.phase=='end');
function lobbyTouch(pid,now){for(const L of lobbies.values()){const x=L.mem.find(m=>m.pid==pid);if(x)x.at=now}}
function lobbyClean(L,now){
  for(const t of L.tables)if(t.code&&!roomLive(rooms.get(t.code))){t.code=null;t.r=[0,0];L.v++}
  const playing=new Set(L.tables.filter(t=>t.code).flatMap(t=>t.s));
  const before=L.mem.length;L.mem=L.mem.filter(m=>now-m.at<LOBBY_IDLE||playing.has(m.pid));if(L.mem.length!=before)L.v++;
  const here=new Set(L.mem.map(m=>m.pid));
  for(const t of L.tables)if(!t.code)t.s.forEach((p,k)=>{if(p&&!here.has(p)){t.s[k]=null;t.r=[0,0];L.v++}});
  if(!here.has(L.host)){L.host=L.mem[0]?.pid||null;L.v++} // 방장이 나가면 그다음 들어온 사람
  if(!L.mem.length)lobbies.delete(L.key);
}
function lobbyView(L,pid){
  const nk=p=>L.mem.find(m=>m.pid==p)?.nick||'';
  return{lobby:{v:L.v,n:L.mem.length,max:LOBBY_MAX,host:nk(L.host),isHost:L.host==pid,set:L.set,mem:L.mem.map(m=>m.nick),
    tables:L.tables.map(t=>({game:t.game,s:t.s.map(nk),ti:t.s.map(p=>L.mem.find(x=>x.pid==p)?.co?.[1]||''),mine:t.s.map(p=>!!p&&p==pid),r:t.r,live:!!t.code,code:t.code&&t.s.includes(pid)?t.code:undefined}))}};
}
function lobbyStart(L,t,now){
  const[p1,p2]=t.s,m1=L.mem.find(m=>m.pid==p1),m2=L.mem.find(m=>m.pid==p2),code=crypto.randomUUID();
  const col=L.set.col=='r'?(Math.random()<.5?'w':'b'):L.set.col;
  rooms.set(code,{code,at:now,v:1,h:p1,u:p2,nk:{[p1]:m1.nick,[p2]:m2.nick},hc:m1.ch,gc:m2.ch,g:'',pw:null,pb:null,mw:[],mb:[],left:false,seen:{[p1]:now,[p2]:now},rnd:{[p1]:!!m1.rnd,[p2]:!!m2.rnd},rn:{[p1]:m1.rune||'',[p2]:m2.rune||''},sk:{[p1]:skObj(m1.sk),[p2]:skObj(m2.sk)},co:{[p1]:m1.co||[],[p2]:m2.co||[]},lv:{[p1]:m1.lv||1,[p2]:m2.lv||1},key:'L'+crypto.randomBytes(9).toString('hex'),com:t.game?false:L.set.com,min:L.set.min,col,lobby:L.key,...(t.game?{game:t.game}:{})});
  t.code=code;t.r=[0,0];L.v++;
}
function lobbyApi(m,pid,now,ch){
  const key=String(m.key||'');let op=m.op;
  if(!key||key.length>12)return{err:'비밀번호는 1~12자리예요.'};
  for(const x of[...lobbies.values()])lobbyClean(x,now);
  let L=lobbies.get(key);
  const out=()=>{for(const x of[...lobbies.values()])if(x!==L){const n=x.mem.length;x.mem=x.mem.filter(q=>q.pid!=pid);if(n!=x.mem.length){x.v++;lobbyClean(x,now)}}};
  if(op=='make'){
    if(L&&!L.mem.some(q=>q.pid==pid))return{err:'이미 사용 중인 비밀번호예요.'};
    if(!L){L={key,host:pid,mem:[],set:{com:true,min:10,col:'w'},tables:[...Array(TABLES)].map((_,k)=>({s:[null,null],r:[0,0],code:null,...(k==TABLES-1?{game:'omok'}:{})})),v:1};lobbies.set(key,L)}
    op='join';
  }
  if(!L)return{err:'그 비밀번호의 방이 없어요.',gone:true};
  let me=L.mem.find(q=>q.pid==pid);
  if(op=='join'){
    if(!me){if(L.mem.length>=LOBBY_MAX)return{err:'방이 가득 찼어요. (최대 '+LOBBY_MAX+'명)'};out();me={pid,nick:String(m.nick||''),ch,at:now,co:m.co||[]};L.mem.push(me);L.v++}
    if(!L.host)L.host=pid;
    return lobbyView(L,pid);
  }
  if(!me)return{err:'방에서 나왔어요.',gone:true};
  me.at=now;me.ch=ch;me.rune=String(m.rune||'');me.co=m.co||[];me.lv=+m.lv||1;if(m.op=='ready'||m.op=='sit')me.rnd=!!m.rnd;
  const seat=()=>{for(const t of L.tables){const k=t.s.indexOf(pid);if(k>=0)return[t,k]}return[null,-1]};
  const[t0,k0]=seat();
  if(op=='sit'){
    const t=L.tables[m.t];if(!t)return{err:'잘못된 자리예요.'};
    if(t.code)return{err:'이미 게임 중인 자리예요.'};
    if(t0==t)return lobbyView(L,pid);
    if(t0&&t0.code)return{err:'게임 중이에요.'};
    const k=t.s.indexOf(null);if(k<0)return{err:'자리가 다 찼어요.'};
    if(t0){t0.s[k0]=null;t0.r=[0,0]}
    t.s[k]=pid;t.r=[0,0];L.v++;
  }else if(op=='tgame'){ // 놀이방 테이블: 앉은 사람이 게임 선택
    const t=L.tables[m.t];if(!t||!t.game||t.code||!t.s.includes(pid)||!PLAY.includes(m.game))return lobbyView(L,pid);
    if(t.game!=m.game){t.game=m.game;t.r=[0,0];L.v++}
  }else if(op=='stand'){
    if(t0&&!t0.code){t0.s[k0]=null;t0.r=[0,0];L.v++}
  }else if(op=='ready'){
    if(!t0||t0.code)return lobbyView(L,pid);
    if(!t0.s[0]||!t0.s[1])return{err:'상대가 앉으면 준비할 수 있어요.'};
    t0.r[k0]=t0.r[k0]?0:1;L.v++;
    if(t0.r[0]&&t0.r[1])lobbyStart(L,t0,now);
  }else if(op=='set'){
    if(L.host!=pid)return{err:'방장만 바꿀 수 있어요.'};
    L.set={com:true,min:[5,10,15].includes(m.min)?m.min:10,col:['w','b','r'].includes(m.col)?m.col:'w'};L.v++;
  }else if(op=='watch'){
    const t=L.tables[m.t];if(!t||!t.code)return{err:'진행 중인 게임이 없어요.'};
    const r=rooms.get(t.code);return r?{code:r.code,wkey:r.key}:{err:'진행 중인 게임이 없어요.'};
  }else if(op=='leave'){
    if(t0&&!t0.code){t0.s[k0]=null;t0.r=[0,0]}
    L.mem=L.mem.filter(q=>q!==me);L.v++;lobbyClean(L,now);return{left:true};
  }else if(op!='sync')return{err:'잘못된 요청이에요.'};
  lobbyClean(L,now);
  return lobbies.has(key)?lobbyView(L,pid):{gone:true};
}
const errRate=new Map(); // 화면 오류 기록 횟수 제한
const wake=code=>{for(const f of waits.get(code)||[])setImmediate(f)};
const duelsv=require('./duelsv.js');duelsv.init(mind); // 마스터G의 결투장
mind.init({room:c=>{const d=duelsv.room(c);if(d)return d;const r=rooms.get(c);return r&&!r.left&&!r.closed?r:null},over:(r,res)=>{if(r.M)return duelsv.over(r,res);r.mmr=res;r.v++;wake(r.code)}});
function api(m){
  const now=Date.now(),{a,pid}=m,ch=Number.isInteger(m.ch)&&m.ch>=0&&m.ch<100?m.ch:0;
  for(const[k,r]of rooms)if(now-Math.max(...Object.values(r.seen))>6e5)rooms.delete(k);
  if(typeof pid!='string'||!pid)return{err:'잘못된 요청이에요.'};
  lobbyTouch(pid,now);
  if(a=='lobby')return lobbyApi(m,pid,now,ch);
  const make=(code,o)=>{rooms.set(code,{code,at:now,v:1,h:pid,lv:{[pid]:+m.lv||1},nk:{[pid]:String(m.nick||'')},rn:{[pid]:String(m.rune||'')},sk:{[pid]:skObj(m.sk)},co:{[pid]:m.co||[]},u:'',hc:ch,gc:0,g:'',pw:null,pb:null,mw:[],mb:[],left:false,seen:{[pid]:now},rnd:{[pid]:!!m.rnd},...o});return{code}};
  const join=r=>{r.u=pid;(r.rn=r.rn||{})[pid]=String(m.rune||'');(r.sk=r.sk||{})[pid]=skObj(m.sk);(r.co=r.co||{})[pid]=m.co||[];(r.rnd=r.rnd||{})[pid]=!!m.rnd;r.nk[pid]=String(m.nick||'');(r.lv=r.lv||{})[pid]=+m.lv||1;r.gc=ch;r.seen[pid]=now;r.v++;wake(r.code);return{code:r.code}};
  if(a=='match'){
    const com=!!m.com;
    const rank=!!m.rank,me={div:m.rkdiv??null,label:String(m.rklabel||'')},game=PLAY.includes(m.game)&&!rank?m.game:'',mix=!!m.mix&&com&&!rank&&!game; // mix: 무작위 대전
    for(const r of rooms.values())if(r.auto&&!r.bot&&r.com==(game?false:com)&&!!r.rank==rank&&!!r.mix==mix&&(r.game||'')==game&&!r.u&&r.h!=pid&&now-r.seen[r.h]<8000){if(rank)r.rk[pid]=me;return join(r)}
    return make(crypto.randomUUID(),{auto:true,com:game?false:com,min:10,col:Math.random()<.5?'w':'b',...(rank?{rank:true,rk:{[pid]:me}}:{}),...(game?{game}:{}),...(mix?{mix:true}:{})});
  }
  if(a=='create'||a=='join'){
    const key=String(m.key||'');
    if(!key||key.length>12)return{err:'비밀번호는 1~12자리예요.'};
    const old=[...rooms.values()].find(r=>r.key==key&&!r.left&&!r.closed&&now-r.seen[r.h]<6e4);
    if(a=='create'){
      if(old&&old.h!=pid)return{err:'이미 사용 중인 비밀번호예요.'};
      if(old)rooms.delete(old.code);
      return make(crypto.randomUUID(),{key,com:true,min:[5,10,15].includes(m.min)?m.min:10,col:m.game=='rogue'?'w':m.col=='r'?(Math.random()<.5?'w':'b'):m.col=='b'?'b':'w',...(m.game=='rogue'?{game:'rogue'}:{})});
    }
    if(!old||(old.game=='rogue')!=(m.game=='rogue'))return{err:'그 비밀번호의 방이 없어요.'};
    if(old.h==pid)return{code:old.code};
    if(old.u&&old.u!=pid)return{err:'이미 가득 찬 방이에요.'};
    return join(old);
  }
  if(a=='watch'){ // 비밀번호 방 관전: 진행 중인 게임만
    const key=String(m.key||''),w=[...rooms.values()].find(r=>r.key&&r.key==key&&r.game!='rogue'&&r.u&&r.g&&!r.left&&!r.closed&&JSON.parse(r.g).phase!='end'&&now-Math.max(r.seen[r.h],r.seen[r.u])<60000);
    return w?{code:w.code}:{err:'없는 듯합니다'};
  }
  const r=rooms.get(m.code);
  if(a=='sync'&&m.watch&&r&&r.key&&pid!=r.h&&pid!=r.u){ // 읽기 전용
    const{seen,h,u,key,paid,start,gAt,nk,rk,rkres,rn,...view}=r;
    return{...view,nm:names(r),lv:levels(r),rn:runesOf(r),sk:skinsOf(r),co:cosesOf(r),tier:tiers(r),build:16,watching:true,host:false,joined:!!u,idle:0,age:now-(gAt||now)};
  }
  if(!r||(pid!=r.h&&pid!=r.u))return{gone:true};
  const host=pid==r.h,c=host==(r.col=='w')?'w':'b';
  r.seen[pid]=now;
  if(a=='mmjoin')return mind.join(r,c,m);
  // 자동 매칭에 상대가 없으면 봇 대전: 난이도 어려움~전설, 그림자 군주는 7%
  if(a=='sync'&&r.auto&&!r.u&&(r.bot||now-r.at>=(r.rank?RANK_BOT_MS:BOT_MS))){
    if(!r.bot&&r.rank){ // 랭킹전 봇: 배치 중엔 무작위 실력, 이후엔 티어에 맞는 실력(플래티넘 전설, 다이아부터 그 이상)
      const my=r.rk?.[pid]||{},dv=my.div,R=n=>Math.floor(Math.random()*n);
      const lv=dv==null?R(5):dv<4?0:dv<8?1:dv<12?2:dv<16?3:dv<20?4:5,lb=auth.ladderPick(dv),bdiv=lb?lb.div:dv==null?4+R(12):Math.max(0,Math.min(auth.DIVS.length-1,dv+R(3)-1));
      r.bot={ticket:auth.botStart(pid,true,{bdiv,bot:lb?.id},null,r.hc,r.rnd?.[pid],false),com:true,col:r.col,lv,ms:dv!=null&&dv>=23?6000:dv!=null&&dv>=20?4500:undefined,ch:auth.botChar(),nick:lb?lb.nick:auth.botNick(pid),rune:auth.runePick(),rank:true,tier:lb?lb.label:auth.divLabel(bdiv),mytier:my.label||''};
    }
    if(!r.bot&&r.game&&r.game!='chess')r.bot={ticket:auth.botStart(pid,false,null,r.game,r.hc,r.rnd?.[pid]),game:r.game,com:false,col:r.col,lv:1+Math.floor(Math.random()*4),ch:auth.botChar(),nick:auth.botNick(pid)};
    if(!r.bot)r.bot={ticket:auth.botStart(pid,r.com,null,r.game,r.hc,r.rnd?.[pid],!!r.mix),com:r.com,mix:!!r.mix,col:r.col,lv:2+Math.floor(Math.random()*3),ch:auth.botChar(),nick:auth.botNick(pid),rune:r.com&&!r.game&&Math.random()<.5?auth.runePick():''}; // 일반 증강 매칭 봇은 50% 확률로 룬 장착 (랭킹전 봇은 항상)
    if(r.bot&&r.bot.plv==null)r.bot.plv=botLv(r.bot.nick); // 봇 레벨 (상대 이름 옆에 표시)
    return{bot:r.bot};
  }
  const over=()=>!!r.g&&JSON.parse(r.g).phase=='end';
  if(a!='leave'&&r.auto&&r.u&&!r.g&&(r.left||r.closed||now-r.seen[host?r.u:r.h]>15000))return{gone:true}; // 매칭됐는데 시작 전에 상대가 나감
  if(a=='leave'){if(!r.u)rooms.delete(r.code);else{r.closed=true;if(!r.left&&!over())r.left=c;r.v++;settle(r)}wake(r.code);return{}}
  const before=r.v;
  const foe=host?r.u:r.h;
  if(!r.left&&r.g&&foe&&now-r.seen[foe]>(r.game=='rogue'?600000:30000)&&!over()){r.left=c=='w'?'b':'w';r.v++}
  if(m.u&&!r.left)for(const k of['g','p'+c,'d'+c,...(host?['pw','pb']:[])])if(k in m.u){if(k=='g'&&!gameOk(m.u.g))continue;if(k=='g'&&r.g&&!(JSON.parse(m.u.g).n>JSON.parse(r.g).n))continue;r[k]=m.u[k];r.v++}
  if(typeof m.chat=='string'&&m.chat&&!r.rank){r['m'+c]=[...r['m'+c],{t:now,s:m.chat.slice(0,80)}].slice(-30);r.v++}
  if(m.u&&m.u.g&&r.g===m.u.g)r.gAt=now;
  if(r.g&&!r.start)r.start=now;
  settle(r);
  if(r.v!=before)wake(r.code);
  const{seen,h,u,key,paid,start,nk,rk,rkres,rn,...pub}=r,other=host?u:h;
  return{...pub,nm:names(r),lv:levels(r),rn:runesOf(r),sk:skinsOf(r),co:cosesOf(r),tier:tiers(r),rkres:rkres?.[pid],build:16,reward:paid?paid[pid]||0:undefined,host,joined:!!u,idle:other?(now-seen[other])/1000:0};
}

// 보스전 노래 찾기: 같은 폴더의 mp3 → 없으면 같은 폴더의 zip 안에 든 mp3를 꺼내 씀 (한 번 읽으면 메모리에 보관)
let bgmBuf=null;
function bgmFile(){if(bgmBuf)return bgmBuf;try{const list=fs.readdirSync(__dirname),mp3=list.find(n=>/astrorum.*\.mp3$/i.test(n));if(mp3)return bgmBuf=fs.readFileSync(path.join(__dirname,mp3));
for(const z of list.filter(n=>/\.zip$/i.test(n))){const b=fs.readFileSync(path.join(__dirname,z));let e=b.length-22;while(e>=0&&b.readUInt32LE(e)!==0x06054b50)e--;if(e<0)continue;let p=b.readUInt32LE(e+16);const cnt=b.readUInt16LE(e+10);let pick=null;
for(let k=0;k<cnt;k++){const method=b.readUInt16LE(p+10),size=b.readUInt32LE(p+20),nl=b.readUInt16LE(p+28),xl=b.readUInt16LE(p+30),cl=b.readUInt16LE(p+32),off=b.readUInt32LE(p+42),name=b.toString('utf8',p+46,p+46+nl);if(/\.mp3$/i.test(name)&&(!pick||/astrorum/i.test(name)))pick={method,size,off};p+=46+nl+xl+cl}
if(pick){const L=pick.off,start=L+30+b.readUInt16LE(L+26)+b.readUInt16LE(L+28),raw=b.subarray(start,start+pick.size);return bgmBuf=pick.method==8?require('zlib').inflateRawSync(raw):Buffer.from(raw)}}}catch(e){console.error('브금 파일',e.message)}return null}
const RG_BGM=['bs_sas.mp3','dungeon.mp3','rg_jester.mp3','rg_hero.mp3','rg_sniper.mp3','rg_queen.mp3','rg_zenon.mp3','rg_death.mp3'],rgBgmBuf={};function dungeonFile(n){if(rgBgmBuf[n])return rgBgmBuf[n];try{return rgBgmBuf[n]=fs.readFileSync(path.join(__dirname,n))}catch{return null}} // 던전 브금 (일반·보스별)
// 화면 파일 보내기: 내용으로 만든 표식(etag)이 같으면 본문 없이 304만 보내 데이터를 아낀다 (배포해도 안 바뀐 파일은 그대로)
const pageTags=new Map();
function sendPage(q,s,f,type){
  const p=path.join(__dirname,f);
  fs.stat(p,(e,st)=>{if(e){s.writeHead(404,{'content-type':'text/plain'});return s.end()}
    const old=pageTags.get(f),out=tag=>{
      const h={'content-type':type,'cache-control':'no-cache',etag:tag};
      if(String(q.headers['if-none-match']||'').split(',').some(t=>t.trim().replace(/^W\//,'')==tag.slice(2))){s.writeHead(304,{etag:tag,'cache-control':'no-cache'});return s.end()}
      s.writeHead(200,h);if(q.method=='HEAD')return s.end();
      fs.createReadStream(p).on('error',()=>s.destroy()).pipe(s)};
    if(old&&old.k==st.size+'-'+st.mtimeMs)return out(old.tag);
    fs.readFile(p,(e,b)=>{if(e){s.writeHead(404);return s.end()}
      const tag='W/"'+require('crypto').createHash('sha1').update(b).digest('hex').slice(0,20)+'"';
      pageTags.set(f,{k:st.size+'-'+st.mtimeMs,tag});out(tag)})});
}
let landBuf=null;const landPage=()=>landBuf=landBuf||fs.readFileSync(path.join(__dirname,'land.html'));
const app=require('./app.js'),inapp=require('./inapp.js'),live=require('./live.js');
const server=http.createServer((q,s)=>{
  if(q.url=='/ping'){s.writeHead(200,{'content-type':'text/plain','cache-control':'no-store'});return s.end('ok')} // 깨우기 전용: cron-job.org가 10분마다 두드림 (가벼운 응답)
  if(q.method=='GET'&&q.url.split('?')[0]=='/ver'){s.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return s.end(live.ver(q.url.split('?')[1]))} // 새 버전·새로고침 신호 확인
  if(q.method=='POST'&&q.url=='/api'){
    let body='';q.setEncoding('utf8');
    q.on('data',d=>{body+=d;if(body.length>30000)q.destroy()});
    q.on('end',async()=>{try{
      const run=m=>{if(s.destroyed)return;let out;try{out=api(m)}catch{out={err:'잘못된 요청이에요.'}}s.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});s.end(JSON.stringify(out))};
      let m;try{m=JSON.parse(body)||{}}catch{m={}}
      if(m.a=='clienterr'){ // 집 안전장치: 유저 화면 오류 기록 (IP당 1분에 20개까지)
        const ip=String(q.headers['x-forwarded-for']||q.socket.remoteAddress||'').split(',')[0],now=Date.now(),c=errRate.get(ip);
        if(!c||now-c.at>60000)errRate.set(ip,{at:now,n:1});else c.n++;
        if((errRate.get(ip).n)<=20){const f=x=>(typeof x=='string'||typeof x=='number'?String(x):'').replace(/[\r\n]+/g,' ').slice(0,500);console.error('[화면 오류]',f(m.where),'| 화면',f(m.scr),f(m.rg),'|',f(m.msg),'|',f(m.st))}
        if(errRate.size>2000)errRate.clear();
        s.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return s.end('{}');
      }
      let early;
      try{early=await auth.handle(m,q,kick)}catch(e){console.error(e.message);early={err:'계정 저장소에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'}}
      if(early){s.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});return s.end(JSON.stringify(early))}
      if(m.a=='wait'){
        m.a='sync';delete m.u;delete m.chat;
        const r=rooms.get(m.code);
        if(r&&m.pid&&(m.pid==r.h||m.pid==r.u||m.watch&&r.key)&&r.v<=m.since){
          if(m.pid==r.h||m.pid==r.u)r.seen[m.pid]=Date.now();
          const set=waits.get(m.code)||new Set();waits.set(m.code,set);
          const reply=()=>{if(!set.delete(reply))return;clearTimeout(timer);if(!set.size)waits.delete(m.code);run(m)};
          const timer=setTimeout(reply,r.auto&&!r.u&&!r.bot?Math.max(50,(r.rank?RANK_BOT_MS:BOT_MS)+20-(Date.now()-r.at)):4000);set.add(reply);return;
        }
      }
      run(m);
    }catch(e){console.error('[요청 오류]',e&&e.message);if(!s.destroyed&&!s.headersSent){s.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});s.end(JSON.stringify({err:'잘못된 요청이에요.'}))}}
    });
  }else if(q.method=='GET'&&/^\/ui\/[a-z0-9_]{1,12}\.webp$/.test(q.url.split('?')[0])){ // 화면 이미지
    const tg=app.tag(q.url.split('?')[0]),et=tg?{etag:'"'+tg+'"'}:{};if(tg&&String(q.headers['if-none-match']||'').includes(tg)){s.writeHead(304,{...et,'cache-control':'public, max-age=604800'});return s.end()}
    fs.readFile(path.join(__dirname,q.url.split('?')[0]),(e,b)=>{if(e){s.writeHead(404);return s.end()}s.writeHead(200,{'content-type':'image/webp','cache-control':/^\/ui\/b[0-9a-f]{10}\./.test(q.url)?'public, max-age=31536000, immutable':'public, max-age=604800','content-length':b.length,...et});s.end(b)});
  }else if(q.method=='GET'&&/^\/ui\/vo[a-z0-9_]{1,12}\.mp3$/.test(q.url.split('?')[0])){ // 캐릭터 목소리 (범위 요청 지원)
    fs.readFile(path.join(__dirname,q.url.split('?')[0]),(e,b)=>{if(e){s.writeHead(404);return s.end()}const H={'content-type':'audio/mpeg','cache-control':'public, max-age=604800','accept-ranges':'bytes'},m=/^bytes=(\d+)-(\d*)$/.exec(q.headers.range||'');
      if(m&&+m[1]<b.length){const f=+m[1],t=Math.min(b.length-1,m[2]?+m[2]:b.length-1);if(t>=f){s.writeHead(206,{...H,'content-range':`bytes ${f}-${t}/${b.length}`,'content-length':t-f+1});return s.end(b.subarray(f,t+1))}}
      s.writeHead(200,{...H,'content-length':b.length});s.end(b)});
  }else if(q.method=='GET'&&(q.url.split('?')[0]=='/creator-astrorum.mp3'||RG_BGM.includes(q.url.split('?')[0].slice(1)))){ // 보스전·던전 브금 (범위 요청 지원)
    const nm=q.url.split('?')[0].slice(1),buf=RG_BGM.includes(nm)?dungeonFile(nm):bgmFile();if(!buf){s.writeHead(404);return s.end()}
    const n=buf.length,m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||''),h={'content-type':'audio/mpeg','cache-control':'public, max-age=604800','accept-ranges':'bytes'};
    if(m){const a=m[1]?+m[1]:0,b=m[2]?Math.min(+m[2],n-1):n-1;if(a>b||a>=n){s.writeHead(416,{'content-range':'bytes */'+n});return s.end()}s.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${n}`,'content-length':b-a+1});s.end(buf.subarray(a,b+1))}
    else{s.writeHead(200,{...h,'content-length':n});s.end(buf)}
  }else if(q.method=='GET'&&/^\/(beast3d|beast_dr|beast_sn|beast_ph|rogue|range|mind|duo|duoeng|play|guide|tut|pull|shop|pulltab|lang_ja|vo[jk]_\d{1,3})\.(js|css)$/.test(q.url.split('?')[0])){ // 던전·놀이방 코드·스타일 (바뀌면 바로 반영되게 매번 확인)
    const f=q.url.split('?')[0].slice(1);sendPage(q,s,f,f.endsWith('.js')?'text/javascript; charset=utf-8':'text/css; charset=utf-8');
  }else if(q.method=='GET'&&q.url.split('?')[0]=='/tower.html'){sendPage(q,s,'tower.html','text/html; charset=utf-8'); // 놀이방 '탑의 등불' (창 안에서 열림)
  }else if(q.method=='GET'&&q.url.split('?')[0]=='/greenstar.html'){sendPage(q,s,'greenstar.html','text/html; charset=utf-8'); // 놀이방 '초록별 청소부' (창 안에서 열림)
  }else if(q.method=='GET'&&app.serve(q,s)){ // 앱 설치: 이름표·아이콘·저장 담당(sw.js)
  }else if((q.method=='GET'||q.method=='HEAD')&&/^\/(index\.html)?$/.test(q.url.split('?')[0])){
    let small=null;try{small=inapp.page(q.headers['user-agent'],q.headers.host,q.url.split('?')[1])}catch(e){console.error(e.message)} // 카톡 등 앱 안에서 열었으면 기본 브라우저로 넘기는 화면
    if(small){s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});return s.end(q.method=='HEAD'?undefined:small)}
    if(q.method=='GET'&&/^\/(\?|$)/.test(q.url)&&/(^|;\s*)lsl=1(;|$)/.test(q.headers.cookie||'')){s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-store'});return s.end(landPage())} // 가로로 하는 폰: 작은 껍데기만 보내고, 게임은 그 안에서 /index.html 로 열림
    sendPage(q,s,'index.html','text/html; charset=utf-8');
  }
  else{s.writeHead(404,{'content-type':'text/plain; charset=utf-8','cache-control':'public, max-age=86400'});s.end('없는 주소예요.')} // 없는 주소·탭 아이콘 요청에 첫 화면(수 MB)을 보내지 않는다
}).listen(process.env.PORT||3000,()=>console.log('증강 체스 서버 실행'));
server.on('error',e=>{console.error('[서버 시작 실패]',e&&e.message);process.exit(1)}); // 문을 못 열면 바로 꺼져서 다시 시작되게
server.on('upgrade',(q,s)=>{s.on('error',()=>{});try{mind.upgrade(q,s)}catch(e){console.error('[총싸움 연결 오류]',e&&e.message);s.destroy()}});
server.keepAliveTimeout=120000;
server.headersTimeout=125000;
