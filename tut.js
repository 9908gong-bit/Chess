;(()=>{ // 튜토리얼 방: 마스터G와 직접 두면서 배우기 (밖으로는 window.TUT만 내보냄)
// 1~3단계와 4단계는 이 방의 작은 판에서, 5단계는 진짜 게임 화면에서 진행. 규칙 계산은 체스(index.html) 엔진을 그대로 씀
const TT={page:'home',st:1,i:0,S:null,stars:[],sel:null,ok:false,note:'',pr:null,hl:[],hint:null,run:0,mv:null,cards:null,seen:{},gren:0,busy:0,got:null,err:'',opened:0};
const ttSq=s=>s.charCodeAt(0)-97+(8-+s[1])*8;
const ttMate=S=>{const T={...S,turn:'b'};return check(T,'b')&&!T.b.some((p,i)=>p&&p.c=='b'&&legal(T,i).length)};
/* 배울 것: p 배치 · stars 별 · only 움직일 기물 · goal 성공 조건 · no 틀렸을 때 */
const TT_ST=[
 {n:'기물 움직이기',d:'룩, 비숍, 퀸, 킹, 나이트, 폰',l:[
  {t:'룩',say:'룩은 <b>가로와 세로</b>로 원하는 만큼 움직여요. 룩을 누른 다음 별이 있는 칸을 눌러 보세요.',p:'wR a1',stars:'a6 f6 f2'},
  {t:'비숍',say:'비숍은 <b>대각선</b>으로 원하는 만큼 움직여요. 별을 모두 먹어 보세요.',p:'wB c1',stars:'f4 d6 b4'},
  {t:'퀸',say:'퀸은 <b>가로, 세로, 대각선</b> 모두 갈 수 있어요. 가장 강한 기물이에요.',p:'wQ d1',stars:'d5 g8 g2'},
  {t:'킹',say:'킹은 어느 쪽이든 <b>한 칸씩</b> 움직여요. 킹을 잃으면 지니까 꼭 지켜야 해요.',p:'wK e4',stars:'e5 f6 f5'},
  {t:'나이트',say:'나이트는 <b>두 칸 앞으로 간 뒤 옆으로 한 칸</b> 움직여요. 다른 기물을 뛰어넘을 수도 있어요.',p:'wN b1,wP:a2 b2 c2 d2',stars:'c3 e4 f6',only:'N'},
  {t:'폰',say:'폰은 앞으로 한 칸, <b>처음에는 두 칸</b>도 갈 수 있어요. 잡을 때는 <b>대각선 앞</b>으로만 잡아요. 별을 먹고 상대 폰을 잡아 보세요.',p:'wP e2,bP d5',stars:'e4',kill:1,fail:S=>S.b.some((p,i)=>p&&p.c=='w'&&i<32)&&S.b.some(p=>p&&p.c=='b')&&!S.b.some((p,i)=>p&&p.c=='w'&&legal(S,i).some(t=>S.b[t])),no:'상대 폰을 지나쳤어요. 폰은 뒤로 못 가니까 다시 해 봐요.'}]},
 {n:'이기는 방법',d:'체크, 체크메이트, 킹만 남으면 패배',l:[
  {t:'체크',say:'상대 킹을 공격하는 것을 <b>체크</b>라고 해요. 룩을 움직여서 상대 킹에게 체크를 걸어 보세요.',p:'wR a1,wK g1,bK e8,bP:d7 f7',only:'R',goal:S=>check(S,'b'),no:'그 자리에서는 킹을 공격할 수 없어요. 다시 해 봐요.'},
  {t:'체크 피하기',say:'이번에는 내가 체크를 당했어요! <b>킹이 피하기, 다른 기물로 막기, 공격한 기물 잡기</b> 셋 중 아무거나 골라 보세요.',p:'wK e1,wR h5,wB b5,bR e8,bK g8',goal:()=>true,win:S=>!S.b.some(p=>p&&p.c=='b'&&p.t=='R')?'공격한 룩을 잡았어요! 가장 좋은 방법이에요.':S.b[60]?.t=='K'?'잘 막았어요!':'킹이 잘 피했어요!'},
  {t:'체크메이트',say:'체크를 했는데 상대가 <b>피할 방법이 하나도 없으면 체크메이트</b>예요. 그러면 이겨요! 룩으로 끝내 보세요.',p:'wK g1,wR d1,wP:f2 g2 h2,bK g8,bP:f7 g7 h7',goal:ttMate,no:'아직 상대가 피할 수 있어요. 맨 윗줄을 노려 보세요.'},
  {t:'퀸으로 끝내기',say:'하나 더 해 볼까요? 내 킹이 옆에서 도와주고 있어요. 퀸으로 <b>체크메이트</b>를 해 보세요.',p:'wK f6,wQ g1,bK h8',only:'Q',goal:ttMate,no:'상대 킹이 도망갈 수 있어요. 상대 킹 바로 앞을 노려 보세요.'},
  {t:'킹만 남으면 패배',say:'이 게임만의 규칙이에요. 증강전에서는 <b>킹만 남아도 져요.</b> 킹을 뺀 상대 기물을 모두 잡아 보세요.',p:'wK g1,wQ d1,bK e8,bN d5,bP:a5 g5',only:'Q',kill:1,free:1}]},
 {n:'특별한 규칙',d:'승진, 캐슬링, 앙파상',l:[
  {t:'승진',say:'폰이 <b>맨 끝 줄</b>에 닿으면 더 강한 기물로 바뀌어요. 폰을 한 칸 올리고 원하는 기물을 골라 보세요.',p:'wP b7,wK g1,bK g7',only:'P',goal:()=>true},
  {t:'캐슬링',say:'킹과 룩이 한 번도 안 움직였고 사이가 비어 있으면, 킹이 <b>두 칸</b> 움직이고 룩이 넘어와요. 킹을 안전하게 옮기는 방법이에요. 킹을 눌러서 두 칸 옆으로 가 보세요.',p:'wK e1,wR:a1 h1,wP:a2 b2 c2 f2 g2 h2,bK e8',only:'K',goal:(S,f,t)=>Math.abs(f-t)==2,no:'한 칸만 움직였어요. 두 칸 옆 칸을 눌러 보세요.'},
  {t:'앙파상',say:'상대 폰이 <b>두 칸</b> 움직여서 내 폰 바로 옆에 왔어요! 이때만 <b>지나간 자리로 대각선 이동</b>해서 잡을 수 있어요. 바로 다음 차례에만 돼요.',p:'wK e1,wP e5,bK g8,bP d7',only:'P',pre:['d7','d5'],goal:S=>!S.b.some(p=>p&&p.c=='b'&&p.t=='P'),no:'앞으로 갔네요. 대각선 앞 칸을 눌러 보세요.'}]},
 {n:'증강',d:'고유 증강, 공용 증강, 카드 등급, 버튼 증강',l:[
  {t:'고유 증강',k:'uq',say:'이제 이 게임의 핵심, <b>증강</b>이에요! 게임을 시작하면 내 캐릭터의 <b>고유 증강</b> 카드가 나와요. 건축가 루카의 카드 중 하나를 골라 보세요.'},
  {t:'공용 증강',k:'cm',say:'<b>5, 10, 15번째 턴</b>에는 누구나 쓸 수 있는 <b>공용 증강</b>이 나와요. 하나를 골라 보세요.'},
  {t:'카드 등급',k:'lv',say:'같은 증강도 <b>카드 색</b>에 따라 효과가 달라요. 네 장을 모두 눌러 보세요.'},
  {t:'버튼 증강',k:'bt',say:'어떤 증강은 고른 뒤에 <b>버튼</b>이 생겨요. 내 차례에 원할 때 쓰면 돼요. 아래 <b>수류탄</b> 버튼을 누르고 던질 칸을 골라 보세요.',p:'wK e1,wP:c2 d2 e2 f2,bK g8,bN d5,bP:c5 e5 d6 g7 h7,bB d4'}]},
 {n:'첫 대전',d:'쉬운 봇과 진짜로 한 판',l:[]}];
const ttKey=()=>'tut_'+(user?.id||'');
const ttMask=()=>(+load(ttKey())||0)|(+user?.tut||0);
const ttDone=n=>!!(ttMask()&1<<n-1);
const ttSend=k=>{save(ttKey(),ttMask()|1<<k-1);if(user?.beta||!user)return Promise.resolve(null);return api({a:'tut',k})};
const ttFace=(small)=>`<img class="ttmg${small?' s':''}" src="ui/guide_g.webp" alt="마스터G">`;
const ttTalk=(t,cls='')=>`<div class="tttalk ${cls}">${ttFace()}<div class="ttsay"><b>마스터G</b><p>${t}</p></div></div>`;
const ttTop=(t,r='',bk="TUT.home()")=>`<div class="tttop"><button onclick="${bk}" aria-label="뒤로">◀</button><b>${t}</b>${r}</div>`;
const ttNote=()=>TT.note?`<p class="ttnote ${TT.ok?'good':''}">${TT.note}</p>`:'';

/* ───── 판 만들기·두기 ───── */
function ttMake(p,o={}){const S=init({w:o.ch??7,b:7},!!o.com);S.phase='play';S.turn='w';S.ply=3;S.tut=1;if(!o.com)S.plain=1;S.pc=o.com?S.pc:S.pc;
  if(p){S.b=Array(64).fill(null);for(const g of p.split(',')){const c=g[0],t=g[1];for(const s of g.slice(2).replace(':','').trim().split(' ')){const i=ttSq(s);S.b[i]={t,c,o:i,d:0,...(t=='P'?{op:1}:{})}}}}
  return S}
function ttDo(S0,f,t,pr){const S=copy(S0),p=S.b[f],b=S.b;if(p.t=='P'&&t==S.ep&&!b[t])b[t+(p.c=='w'?8:-8)]=null;
  if(p.t=='K'&&Math.abs(f-t)==2&&!p.d){const r=t>f?f+3:f-4;if(b[r]?.t=='R'){b[(f+t)/2]={...b[r],d:1};b[r]=null}}
  b[t]={...p,d:1};b[f]=null;S.ep=null;if(p.t=='P'&&last(S,p.c,t))b[t].t=pr||'Q';S.ply+=2;return S}
const ttLes=()=>TT_ST[TT.st-1].l[TT.i];
const ttCan=i=>{const L=ttLes(),p=TT.S?.b[i];return!!p&&p.c=='w'&&(!L.only||L.only.includes(p.t))};
const ttLegal=i=>ttCan(i)?legal(TT.S,i).filter(t=>TT.S.b[t]?.t!='K'):[];
const ttKilled=S=>!S.b.some(p=>p&&p.c=='b'&&p.t!='K');
function ttSet(){const L=ttLes();TT.run++;TT.sel=TT.pr=TT.hint=TT.mv=null;TT.ok=false;TT.note='';TT.hl=[];TT.gren=0;TT.seen={};TT.lv=null;TT.lock=0;TT.stars=(L.stars||'').split(' ').filter(Boolean).map(ttSq);me='w';TT.cards=null;
  if(L.k=='uq'){TT.S=ttMake('',{ch:1,com:true});TT.cards=[0,3,2]}
  else if(L.k=='cm'){const S=TT.uq?copy(TT.uq):ttMake('',{ch:1,com:true});S.r=1;S.phase='play';S.gfx=[];TT.S=S;TT.cards=[3,10,5]}
  else if(L.k=='lv')TT.S=null;
  else if(L.k=='bt'){const S=ttMake(L.p,{ch:16,com:true});S.aug.w=['u164'];TT.S=S}
  else TT.S=ttMake(L.p);
  if(L.pre){const run=TT.run,[a,b]=L.pre.map(ttSq);TT.lock=1;setTimeout(()=>{if(TT.run!=run||scr!='tut')return;const S=ttDo(TT.S,a,b);S.ep=(a+b)/2;TT.S=S;TT.mv=[a,b];TT.lock=0;TT.hl=[a,b];ttSnd('stone');draw()},900)}}
const ttSnd=n=>{try{imp4Snd(n,.7)}catch(e){}};
function ttWin(t){TT.ok=true;TT.note=t||['잘했어요!','완벽해요!','바로 그거예요!','아주 좋아요!'][TT.i%4];TT.sel=null;TT.hint=null;ttSnd('coin')}
function ttRetry(t){const run=TT.run;TT.lock=1;TT.note=t;ttSnd('thump');setTimeout(()=>{if(TT.run!=run||scr!='tut')return;const n=TT.note;ttSet();TT.note=n;draw()},1300)}
function ttAfter(f,t){const L=ttLes(),S=TT.S;ttSnd('stone');
  if(TT.stars.includes(t)){TT.stars=TT.stars.filter(x=>x!=t);if(TT.stars.length)ttSnd('coin')}
  if(L.stars||L.kill){if(!TT.stars.length&&(!L.kill||ttKilled(S)))return ttWin();if(L.fail?.(S))return ttRetry(L.no);return}
  if(L.goal(S,f,t))ttWin(L.win?.(S));else ttRetry(L.no)}
function ttTap(i){const L=ttLes();if(TT.lock||TT.pr||!TT.S)return;
  if(L.k=='bt')return ttGren(i);if(TT.ok||L.k=='uq'||L.k=='cm'&&TT.cards)return;
  if(TT.sel!=null&&ttLegal(TT.sel).includes(i)){const f=TT.sel,p=TT.S.b[f];if(p.t=='P'&&i<8){TT.pr=[f,i];TT.note='';return draw()}return ttGo(f,i)}
  TT.hint=null;TT.sel=ttCan(i)&&TT.sel!=i?i:null;draw()}
function ttGo(f,t,pr){TT.S=ttDo(TT.S,f,t,pr);TT.sel=TT.pr=TT.hint=null;TT.note='';TT.hl=[];TT.mv=[f,t];
  if(ttLes().k=='cm')ttWin('좋아요! 고른 증강은 판이 끝날 때까지 계속 남아 있어요.');else ttAfter(f,t);draw()}
// 힌트: 성공하는 수를 실제로 찾아서 보여 줌
function ttHint(){const L=ttLes(),S=TT.S;if(TT.lock||TT.ok||!S)return;let b=null;
  for(let i=0;i<64&&!b;i++)for(const t of ttLegal(i)){const N=ttDo(S,i,t);if(L.stars||L.kill?TT.stars.includes(t)||!TT.stars.length&&L.kill&&S.b[t]?.c=='b':L.goal?.(N,i,t)){b=[i,t];break}}
  if(!b)for(let i=0;i<64&&!b;i++)for(const t of ttLegal(i)){const N=ttDo(S,i,t);if(legal(N,t).some(z=>TT.stars.includes(z)||L.kill&&N.b[z]?.c=='b')){b=[i,t];break}}
  if(b){TT.sel=b[0];TT.hint=b[1];TT.note='반짝이는 칸을 눌러 보세요.'}else TT.note='"다시"를 눌러서 처음부터 해 봐요.';draw()}
/* 4단계: 카드 고르기 */
function ttPick(k){const L=ttLes();if(!TT.cards||TT.lock)return;const S=copy(TT.S),old=S.b.map(p=>p&&p.t);S.gfx=[];apply(S,'w',k);S.phase='play';S.turn='w';TT.S=S;TT.cards=null;ttSnd('rise');
  TT.hl=S.b.map((p,i)=>p&&p.c=='w'&&p.t!=old[i]?i:-1).filter(i=>i>=0);
  if(L.k=='uq'){TT.uq=copy(S);ttWin(`"${A[1][k][0]}" 발동! 빛나는 ${TT.hl.length}칸의 기물이 룩으로 바뀌었어요. 카드마다, 캐릭터마다 효과가 모두 달라요.`)}
  else TT.note=(TT.hl.length?'빛나는 기물이 바뀌었어요!':'폰이 최대 세 칸까지 갈 수 있어요!')+' 기물을 하나 움직여 보세요.';draw()}
const TT_LV=()=>[['n','일반',C[7],augPic(7),'가장 자주 나오는 기본 카드예요.'],['g','골드',GOLD[7],augPic(107),'일반보다 더 좋은 효과예요.'],['d','다이아',DIA[7],augPic(207),'가장 강해요. 아주 드물게, 정해진 증강에서만 나와요.'],['t','뒤틀린',[A[1][0][0],TWE[1][0]],chFace(1),'고유 증강에만 있어요. 더 강한 대신 대가가 따르기도 해요.']];
function ttLv(k){TT.lv=k;TT.seen[k]=1;ttSnd('whoosh');if(Object.keys(TT.seen).length==4&&!TT.ok)ttWin('카드 색을 모두 알아봤어요!');draw()}
/* 4단계: 버튼 증강 (진짜 수류탄 규칙) */
const ttPlus=i=>[i,i-8,i+8,i%8?i-1:-1,i%8<7?i+1:-1].filter(j=>j>=0&&j<64);
function ttGren(i){if(!TT.gren||TT.ok||TT.lock)return;const S=copy(TT.S),was=S.b.map(p=>p);if(!ttPlus(i).some(j=>S.b[j]?.c=='b'&&S.b[j].t!='K')){TT.note='상대 기물이 있는 곳에 던져 보세요.';return draw()}
  if(!sdUse(S,'w',4,i)){TT.note='거기에 던지면 내 킹이 위험해요. 다른 칸을 골라 보세요.';return draw()}
  S.turn='w';S.phase='play';TT.S=S;TT.gren=0;TT.boom=ttPlus(i);ttSnd('boom');const n=was.filter((p,j)=>p&&p.c=='b'&&!S.b[j]).length;ttWin(`펑! 상대 기물 ${n}개를 없앴어요. 횟수가 정해져 있으니 좋은 때에 쓰세요.`);draw();const run=TT.run;setTimeout(()=>{if(TT.run==run){TT.boom=null;if(scr=='tut')draw()}},900)}

/* ───── 화면 ───── */
function ttBoard(){const S=TT.S,ms=TT.sel!=null?ttLegal(TT.sel):[];let h='';for(let i=0;i<64;i++){const p=S.b[i];h+=`<div class="${(i%8+(i>>3))%2?'d':''}${TT.sel==i?' s':''}${ms.includes(i)?p?' x':' m':''}${TT.hint==i?' hn':''}${TT.hl.includes(i)?' hl':''}${TT.boom?.includes(i)?' bm':''}${TT.gren?' gr':''}" data-i="${i}" onclick="TUT.tap(${i})">${p?`<img src="${IM[p.c+p.t]}" alt="${KO[p.c]} ${TN[p.t]||'킹'}">`:''}${TT.stars.includes(i)?'<i class="ttst">★</i>':''}</div>`}return`<div id="ttbd">${h}</div>`}
const ttDots=()=>{const l=TT_ST[TT.st-1].l;return`<div class="ttdots">${l.map((_,k)=>`<i class="${k<TT.i||k==TT.i&&TT.ok?'on':''}${k==TT.i?' now':''}"></i>`).join('')}</div>`};
function ttLesson(){const L=ttLes(),T=TT_ST[TT.st-1],lastL=TT.i==T.l.length-1;let mid='';
  if(L.k=='lv'){const l=TT_LV(),c=l.find(x=>x[0]==TT.lv);mid=`<div class="ttlv">${l.map(([k,n,a,im])=>`<button class="tl${k}${TT.lv==k?' on':''}${TT.seen[k]?' seen':''}" onclick="TUT.lv('${k}')"><img src="${im}" alt=""><b>${n}</b></button>`).join('')}</div><div class="ttinfo">${c?`<b>${c[1]} · ${c[2][0]}</b><p>${c[2][1]}</p><small>${c[4]}</small>`:'<p>카드를 눌러 보세요.</p>'}</div>`}
  else mid=ttBoard();
  const cards=TT.cards?`<div class="ttcards">${TT.cards.map(k=>{const a=L.k=='uq'?[A[1][k][0],EFX[1][k]]:C[k];return`<button onclick="TUT.pick(${k})"><img src="${L.k=='uq'?chFace(1):augPic(k)}" alt=""><b>${a[0]}</b><span>${a[1]}</span></button>`}).join('')}</div>`:'';
  const promoH=TT.pr?`<div class="ttprom"><p>어떤 기물로 바꿀까요?</p><div>${[...'QRBN'].map(t=>`<button onclick="TUT.promo('${t}')"><img src="${IM['w'+t]}" alt=""><b>${TN[t]}</b></button>`).join('')}</div></div>`:'';
  const gren=L.k=='bt'&&!TT.ok?`<div class="ttrow"><button class="ttgr${TT.gren?' on':''}" onclick="TUT.gren()">${SDI[4]} 수류탄 <small>1/1</small></button></div>`:'';
  const ctl=TT.ok?`<div class="ttrow"><button class="ttgo" onclick="TUT.next()">${lastL?TT.st+'단계 완료!':'다음'}</button></div>`:L.k?'':`<div class="ttrow"><button onclick="TUT.hint()">💡 힌트</button><button onclick="TUT.reset()">↺ 다시</button></div>`;
  return`<div class="ttw">${ttTop(`${TT.st}단계 · ${L.t}`,`<button class="ttskip" onclick="TUT.skip()">${TT.st<4?'단계 건너뛰기':'그만하기'}</button>`)}${ttDots()}${ttTalk(L.say)}${cards}${mid}${promoH}${ttNote()}${gren}${ctl}</div>`}
const ttGotIt=()=>user?.beta?!!load('betatut'):!!user?.tutGot;
const ttRew=()=>`<div class="ttrew"><img src="ui/ticket.webp" alt="캐릭터 개방권"><div><b>캐릭터 개방권 1장</b><p>일반 캐릭터 1개를 얻을 수 있다</p><small>${ttGotIt()?'✓ 이미 받았어요 (계정당 1번)':'끝까지 마치면 받아요 · 계정당 1번'}</small></div></div>`;
function ttHome(){return`<div class="ttw">${ttTop('튜토리얼','','TUT.out()')}${ttTalk(ttGotIt()?'또 왔네요! 잊어버린 부분만 골라서 다시 해도 괜찮아요.':'어서 와요! 직접 두면서 배우는 튜토리얼이에요. 체스를 이미 안다면 <b>4단계부터</b> 해도 보상을 받을 수 있어요.')}${ttRew()}<div class="ttlist">${TT_ST.map((T,k)=>`<button class="${ttDone(k+1)?'on':''}" onclick="TUT.start(${k+1})"><i>${ttDone(k+1)?'✓':k+1}</i><span><b>${T.n}</b><small>${T.d}</small></span></button>`).join('')}</div>${TT.err?`<p class="ttnote">${TT.err}</p>`:''}<div class="ttrow"><button onclick="TUT.out()">나가기</button></div></div>`}
function ttAsk(){return`<div class="ttw ttask">${ttTalk(`반가워요, 저는 <b>마스터G</b>예요! 처음 오셨으니 게임 방법을 알려 드릴까요? 직접 두면서 배우고 5분쯤 걸려요.`,'big')}${ttRew()}<div class="ttcol"><button class="ttgo" onclick="TUT.start(1)">처음부터 배우기</button><button onclick="TUT.start(4)">체스는 알아요 (증강만 배우기)</button><button class="ttthin" onclick="TUT.out()">건너뛰기</button></div><p class="ttsm">나중에 "게임 시작" 화면에서 언제든 다시 할 수 있어요.</p></div>`}
function ttFin(){const g=TT.got;return`<div class="ttw ttfin">${ttTop('튜토리얼 완료!','','TUT.home()')}${ttTalk(g?'끝까지 해냈군요! 약속한 선물이에요. 마음에 드는 캐릭터를 골라 보세요.':TT.busy?'잠깐만요, 선물을 챙기고 있어요…':TT.err?'선물을 전하지 못했어요. 아래 버튼을 한 번 더 눌러 주세요.':'수고했어요! 이제 진짜 대전에 나가 볼까요?','big')}
  ${g?`<div class="ttbig"><i></i><img src="ui/ticket.webp" alt="캐릭터 개방권"><b>캐릭터 개방권 1장 획득!</b><p>일반 캐릭터 1개를 얻을 수 있다</p></div>`:TT.err?`<p class="ttnote">${TT.err}</p>`:TT.busy?'':'<p class="ttsm">보상은 계정당 1번이라 이미 받은 계정에는 다시 주지 않아요.</p>'}
  <div class="ttcol">${TT.err&&!g?'<button class="ttgo" onclick="TUT.claim()">다시 받기</button>':''}${g?`<button class="ttgo" onclick="TUT.toChar()">캐릭터 고르러 가기</button>`:''}<button onclick="TUT.out()">메뉴로</button></div></div>`}
function ttView(){if(TT.page=='les'&&(TT.S||ttLes()?.k=='lv'))return ttLesson();return TT.page=='ask'?ttAsk():TT.page=='fin'?ttFin():ttHome()}
/* 기물이 미끄러지듯 움직이게 */
function ttPaint(){const m=TT.mv;if(!m)return;TT.mv=null;const e=document.querySelector(`#ttbd>div[data-i="${m[1]}"]>img`),w=e?.parentNode.offsetWidth||0;if(!e||!e.animate)return;const dx=(m[0]%8-m[1]%8)*w,dy=((m[0]>>3)-(m[1]>>3))*w;e.animate([{transform:`translate(${dx}px,${dy}px)`},{transform:'none'}],{duration:220,easing:'ease-out'})}

/* ───── 이동 ───── */
function ttStart(n){TT.err='';if(n==5)return ttGame();TT.st=n;TT.i=0;TT.page='les';ttSet();go('tut')}
function ttNext(){const T=TT_ST[TT.st-1];if(!TT.ok)return;if(TT.i<T.l.length-1){TT.i++;ttSet();draw();return window.scrollTo?.(0,0)}
  const n=TT.st;ttSend(n).then(r=>{if(r?.user)user=r.user;else if(r?.err)TT.err=r.err}).catch(()=>{TT.err='진행을 저장하지 못했어요. 인터넷 연결을 확인해 주세요.'});ttStart(n+1)}
function ttSkip(){if(TT.st>=4){TT.page='home';return draw()}ttStart(TT.st+1)}
function ttHomeGo(){TT.run++;TT.page='home';TT.err='';go('tut')}
function ttOut(){TT.run++;TT.page='home';go(TT.back||'menu')}
/* 5단계: 진짜 게임 화면에서 쉬운 봇과 한 판 (상대 기물이 적고, 시간 제한 없음) */
function ttGame(){TT.st=5;TT.page='home';opt.com=true;mode='ai';me='w';const S=begin({w:1,b:7},true,99);S.tut=1;S.offer.w=[0,3,2];S.offer.b=S.offer.b.map(k=>k%100);for(const i of[0,2,3,5,8,15])S.b[i]=null;S.rune={w:'',b:''};TT.ended=0;TT.help=0;scr='game';ticket=null;rewardText='';rankText='';msg='';setG(S);draw()}
function ttCoachText(){const g=G;if(g.phase=='pick')return g.r?`<b>${[0,5,10,15][g.r]||''}번째 턴!</b> 공용 증강이에요. 마음에 드는 카드를 하나 고르세요.`:'고유 증강을 하나 고르세요. 시간 제한이 없으니 천천히 읽어도 돼요.';
  if(g.phase=='end')return(g.win||'').startsWith('백')?'<b>이겼어요!</b> 이제 어디서든 자신 있게 둘 수 있어요.':'괜찮아요, 끝까지 둔 것만으로 충분해요!';
  if(g.phase!='play')return'화면에 나온 안내대로 칸을 골라 보세요.';if(TT.help==1)return'어떤 수가 좋을지 생각하고 있어요…';if(g.turn!=me)return'상대가 생각하고 있어요.';
  if(check(g,me))return'<b>체크예요!</b> 킹이 피하거나, 막거나, 공격한 기물을 잡으세요.';if(TT.help==2)return'빛나는 칸으로 가 보는 건 어때요?';
  return snTc(g,me)<2?'내 기물을 누르면 갈 수 있는 칸이 보여요. 가운데 폰부터 움직여 볼까요?':'체크메이트를 하거나, 상대를 킹만 남기면 이겨요. 막히면 도움을 누르세요.'}
function ttCoach(){let e=document.getElementById('ttbar');const on=scr=='game'&&G?.tut&&mode=='ai';if(!on){e?.remove();return}
  if(!e){e=document.createElement('div');e.id='ttbar';document.body.append(e)}const end=G.phase=='end';
  const h=`${ttFace(1)}<p>${ttCoachText()}</p><div>${end?'<button class="ttgo" onclick="TUT.endGame()">마치기</button>':`${G.phase=='play'&&G.turn==me?`<button onclick="TUT.help()" ${TT.help==1?'disabled':''}>💡 도움</button>`:''}<button class="ttthin" onclick="TUT.quit()">그만하기</button>`}</div>`;if(e.dataset.h!=h){e.dataset.h=h;e.innerHTML=h}}
function ttHelp(){const g=G;if(!g?.tut||g.phase!='play'||g.turn!=me||TT.help==1)return;TT.help=1;draw();brain(g,2,900).then(m=>{if(G!==g){TT.help=0;return}if(m&&g.b[m[0]]){sel=m[0];gsel=!!m[3];hint=m[1];TT.help=2}else TT.help=0;draw()}).catch(()=>{TT.help=0;draw()})}
function ttQuit(){leave();ttHomeGo()}
function ttEnd(){if(G?.phase!='end')return;leave();ttClaim()}
// 보상 받기: 계정당 1번은 서버가 확인
async function ttClaim(){TT.page='fin';TT.got=null;TT.err='';TT.busy=1;go('tut');
  try{if(user.beta){save(ttKey(),ttMask()|16);if(!load('betatut')){save('betatut','1');user.ctix=1;TT.got=1}}
    else{if(!((+user.tut||0)&8)&&ttDone(4)){const r=await ttSend(4);if(r?.user)user=r.user}const r=await ttSend(5);if(r?.user)user=r.user;if(r?.got)TT.got=1;else if(r?.err)TT.err=r.err}}
  catch{TT.err='서버에 연결하지 못했어요.'}
  TT.busy=0;if(TT.got)ttSnd('trumpet');draw()}
window.TUT={view:ttView,paint:ttPaint,coach:ttCoach,tap:ttTap,hint:ttHint,reset:()=>{ttSet();draw()},next:ttNext,skip:ttSkip,start:ttStart,home:ttHomeGo,out:ttOut,pick:ttPick,lv:ttLv,gren:()=>{TT.gren=TT.gren?0:1;TT.note=TT.gren?'던질 칸을 누르세요. 그 칸과 상하좌우 칸이 함께 터져요.':'';draw()},promo:t=>{const p=TT.pr;if(p)ttGo(p[0],p[1],t)},help:ttHelp,quit:ttQuit,endGame:ttEnd,claim:ttClaim,toChar:()=>{retTo='';go('char')},
  open:(ask,back)=>{TT.run++;TT.back=back||'menu';TT.page=ask?'ask':'home';TT.err='';go('tut')},moved:()=>{TT.help=0},_t:TT,_l:TT_ST};
})();
