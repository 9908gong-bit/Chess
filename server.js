const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const auth=require('./auth');
const rooms=new Map(),waits=new Map();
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
    if(!won||valid)auth.streak(id,won,r.com).catch(e=>console.error('연승 기록 실패',id,e.message));
  }
  if(!win||!valid)return;
  for(const id of[r.h,r.u]){
    const c=(id==r.h)==(r.col=='w')?'w':'b';
    if(r.left==c)continue; // 탈주자는 지급 없음
    const n=r.auto?(c==win?300:30):50;
    r.paid[id]=n;auth.reward(id,n).catch(e=>console.error('보상 지급 실패',id,n,e.message));
  }
  r.v++;wake(r.code);
}
const BOT_MS=Number(process.env.BOT_MS??2500);
function kick(uid){ // 정지된 계정은 진행 중인 방에서 패배 처리
  for(const r of rooms.values()){
    if(r.h!=uid&&r.u!=uid)continue;
    if(!r.u){rooms.delete(r.code);continue}
    if(!r.left&&!(r.g&&JSON.parse(r.g).phase=='end')){r.left=(r.h==uid)==(r.col=='w')?'w':'b';r.v++;wake(r.code);settle(r)}
  }
}
const wake=code=>{for(const f of waits.get(code)||[])setImmediate(f)};
function api(m){
  const now=Date.now(),{a,pid}=m,ch=Number.isInteger(m.ch)&&m.ch>=0&&m.ch<100?m.ch:0;
  for(const[k,r]of rooms)if(now-Math.max(...Object.values(r.seen))>6e5)rooms.delete(k);
  if(typeof pid!='string'||!pid)return{err:'잘못된 요청이에요.'};
  const make=(code,o)=>{rooms.set(code,{code,at:now,v:1,h:pid,u:'',hc:ch,gc:0,g:'',pw:null,pb:null,mw:[],mb:[],left:false,seen:{[pid]:now},...o});return{code}};
  const join=r=>{r.u=pid;r.gc=ch;r.seen[pid]=now;r.v++;wake(r.code);return{code:r.code}};
  if(a=='match'){
    const com=!!m.com;
    for(const r of rooms.values())if(r.auto&&!r.bot&&r.com==com&&!r.u&&r.h!=pid&&now-r.seen[r.h]<8000)return join(r);
    return make(crypto.randomUUID(),{auto:true,com,min:10,col:Math.random()<.5?'w':'b'});
  }
  if(a=='create'||a=='join'){
    const key=String(m.key||'');
    if(!key||key.length>12)return{err:'비밀번호는 1~12자리예요.'};
    const old=[...rooms.values()].find(r=>r.key==key&&!r.left&&!r.closed&&now-r.seen[r.h]<6e4);
    if(a=='create'){
      if(old&&old.h!=pid)return{err:'이미 사용 중인 비밀번호예요.'};
      if(old)rooms.delete(old.code);
      return make(crypto.randomUUID(),{key,com:!!m.com,min:[5,10,15].includes(m.min)?m.min:10,col:m.col=='r'?(Math.random()<.5?'w':'b'):m.col=='b'?'b':'w'});
    }
    if(!old)return{err:'그 비밀번호의 방이 없어요.'};
    if(old.h==pid)return{code:old.code};
    if(old.u&&old.u!=pid)return{err:'이미 가득 찬 방이에요.'};
    return join(old);
  }
  if(a=='watch'){ // 비밀번호 방 관전: 진행 중인 게임만
    const key=String(m.key||''),w=[...rooms.values()].find(r=>r.key&&r.key==key&&r.u&&r.g&&!r.left&&!r.closed&&JSON.parse(r.g).phase!='end'&&now-Math.max(r.seen[r.h],r.seen[r.u])<60000);
    return w?{code:w.code}:{err:'없는 듯합니다'};
  }
  const r=rooms.get(m.code);
  if(a=='sync'&&m.watch&&r&&r.key&&pid!=r.h&&pid!=r.u){ // 읽기 전용
    const{seen,h,u,key,paid,start,gAt,...view}=r;
    return{...view,build:16,watching:true,host:false,joined:!!u,idle:0,age:now-(gAt||now)};
  }
  if(!r||(pid!=r.h&&pid!=r.u))return{gone:true};
  const host=pid==r.h,c=host==(r.col=='w')?'w':'b';
  r.seen[pid]=now;
  // 자동 매칭에 상대가 없으면 봇 대전: 난이도 어려움~전설, 그림자 군주는 7%
  if(a=='sync'&&r.auto&&!r.u&&(r.bot||now-r.at>=BOT_MS)){
    if(!r.bot)r.bot={ticket:auth.botStart(pid,r.com),com:r.com,col:r.col,lv:2+Math.floor(Math.random()*3),ch:auth.botChar()};
    return{bot:r.bot};
  }
  const over=()=>!!r.g&&JSON.parse(r.g).phase=='end';
  if(a=='leave'){if(!r.u)rooms.delete(r.code);else{r.closed=true;if(!r.left&&!over())r.left=c;r.v++;settle(r)}wake(r.code);return{}}
  const before=r.v;
  const foe=host?r.u:r.h;
  if(!r.left&&r.g&&foe&&now-r.seen[foe]>30000&&!over()){r.left=c=='w'?'b':'w';r.v++}
  if(m.u&&!r.left)for(const k of['g','p'+c,'d'+c,...(host?['pw','pb']:[])])if(k in m.u){if(k=='g'&&r.g&&!(JSON.parse(m.u.g).n>JSON.parse(r.g).n))continue;r[k]=m.u[k];r.v++}
  if(typeof m.chat=='string'&&m.chat){r['m'+c]=[...r['m'+c],{t:now,s:m.chat.slice(0,80)}].slice(-30);r.v++}
  if(m.u&&m.u.g&&r.g===m.u.g)r.gAt=now;
  if(r.g&&!r.start)r.start=now;
  settle(r);
  if(r.v!=before)wake(r.code);
  const{seen,h,u,key,paid,start,...pub}=r,other=host?u:h;
  return{...pub,build:16,reward:paid?paid[pid]||0:undefined,host,joined:!!u,idle:other?(now-seen[other])/1000:0};
}
const server=http.createServer((q,s)=>{
  if(q.method=='POST'&&q.url=='/api'){
    let body='';
    q.on('data',d=>{body+=d;if(body.length>30000)q.destroy()});
    q.on('end',async()=>{
      const run=m=>{if(s.destroyed)return;let out;try{out=api(m)}catch{out={err:'잘못된 요청이에요.'}}s.writeHead(200,{'content-type':'application/json','cache-control':'no-store'});s.end(JSON.stringify(out))};
      let m;try{m=JSON.parse(body)||{}}catch{m={}}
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
          const timer=setTimeout(reply,r.auto&&!r.u&&!r.bot?Math.max(50,BOT_MS+20-(Date.now()-r.at)):4000);set.add(reply);return;
        }
      }
      run(m);
    });
  }else if(q.method=='GET'&&q.url.split('?')[0]=='/creator-astrorum.mp3'){ // 보스전 브금 (범위 요청 지원)
    let f=path.join(__dirname,'creator-astrorum.mp3');if(!fs.existsSync(f)){const alt=fs.readdirSync(__dirname).find(n=>/\.mp3$/i.test(n)&&/astrorum/i.test(n))||fs.readdirSync(__dirname).find(n=>/\.mp3$/i.test(n));if(alt)f=path.join(__dirname,alt)}fs.stat(f,(e,st)=>{if(e){s.writeHead(404);return s.end()}
      const m=/bytes=(\d*)-(\d*)/.exec(q.headers.range||'');const h={'content-type':'audio/mpeg','cache-control':'public, max-age=604800','accept-ranges':'bytes'};
      if(m){const a=m[1]?+m[1]:0,b=m[2]?Math.min(+m[2],st.size-1):st.size-1;if(a>b||a>=st.size){s.writeHead(416,{'content-range':'bytes */'+st.size});return s.end()}
        s.writeHead(206,{...h,'content-range':`bytes ${a}-${b}/${st.size}`,'content-length':b-a+1});fs.createReadStream(f,{start:a,end:b}).pipe(s)}
      else{s.writeHead(200,{...h,'content-length':st.size});fs.createReadStream(f).pipe(s)}})
  }else{s.writeHead(200,{'content-type':'text/html; charset=utf-8','cache-control':'no-cache'});fs.createReadStream(path.join(__dirname,'index.html')).pipe(s)}
}).listen(process.env.PORT||3000,()=>console.log('체스 서버 실행'));
server.keepAliveTimeout=120000;
server.headersTimeout=125000;
