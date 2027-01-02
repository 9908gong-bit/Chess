// 뽑기 표: 별 등급·확률·가격·한정 순서를 여기 한곳에서만 고쳐요. 서버(실제 뽑기)와 폰(확률 보기)이 같은 표를 씀
(function(root,make){const T=make();if(typeof module!='undefined'&&module.exports)module.exports=T;else root.PULLTAB=T})(typeof window!='undefined'?window:this,()=>{
const T={
 S1:[7,4,0,5,6],                            // 1성: 라라 제로 세븐 메리 셀레나
 S2:[24,25,23,21,20,19,18,17,16,15,14,13,12,3,2,1],     // 2성 = 첫 바퀴 픽업 순서: 카논 루시안 주술사 EVE 세나 카시엘 리비 라일라 하운드 그레이브 스카이 레이븐 진 바렛 레온왕 루카
 S3:[8,26,9,10,27,28,29,30,31,32,33,39,40,11],                                  // 3성. 한정 순서는 아래 LORD가 먼저, 그 뒤는 NEW와 무작위
 SOON:[],                                      // 출시 전 3성: 별만 보이고 뽑기에는 안 나옴
 S4:[22,34,35,36,37,38],S4M:{35:600,37:600,38:450},                                   // 4성(특별): 조건을 채워야 얻음 (22 용사: 던전 20층, 34 더스틴: 사격장 특수 모드 승리, 35 실비아: 마일리지 상점. S4M 은 마일리지로 파는 4성과 가격). 뽑기·마일리지·티켓에는 안 나옴. 조건 글은 화면 쪽 S4GET
 LORD:[29,28,27,30,9,10,8,26],                 // 한정 첫 바퀴 순서: 청람 현묵 단하 시온 제논 아스테리아 녹스 호연 (여기 있는 캐릭터는 NEW보다 이 순서를 따름)
 NEW:[[31,'2026-12-27'],[32,'2026-12-27'],[33,'2026-12-28'],[39,'2027-01-01'],[40,'2027-01-01'],[11,'2027-01-02']], // 새 캐릭터는 S2·S3 끝에 넣고 여기에 [번호,'출시 날짜'] 추가: 그때의 이번·다음 주인공 바로 다음 차례로 나옴. 예) [27,'2027-02-03']
 START:Date.parse('2026-12-28T00:00:00+09:00'),WEEK:7*864e5,LSW:Date.parse('2027-01-02T21:50:00+09:00'), // 월요일 0시 기준, 픽업도 한정도 1주마다. LSW: 첫 한정(청람)을 일찍 끝내고 다음으로 넘긴 때. 그 뒤 2027-01-04 부터 월요일마다 다음 한정
 B:{s:{n:'상시',tk:'상시 뽑기권',dia:10},p:{n:'픽업',tk:'픽업 뽑기권',dia:15},l:{n:'한정',tk:'한정 뽑기권',dia:10}},
 STD:{1:60,2:40},                              // 상시: 별 등급 확률(%)
 PICK:{star:20,2:32,1:48},                     // 픽업: 주인공 / 다른 2성 / 1성
 LIM:{3:1,2:4,1:6,t:10,g300:15,g200:29,g100:35}, // 한정: 3성 / 2성 / 1성 / 상시 뽑기권 / 골드
 WIN:60,                                       // 한정 3성이 나올 때 픽업일 확률(%). 나머지는 픽업이 아닌 3성 중 무작위(픽뚫), 픽뚫 다음 3성은 무조건 픽업
 SOFT:70,HARD:90,                              // 70번째부터 확률 업, 90번째 확정
 MILE:{1:5,2:10,3:20},                         // 중복일 때 마일리지
 /* 돌파: 되는 캐릭터(여기에 추가) / 별마다 돌파석 값(마일리지, 3성만) / 랭킹전 시즌 룰은 매달 차례로. ban: p 1돌파, 0~4 2~6돌파 */
 DOLS:[7,4,0,5,6,1,2,3,12,13,14,15,16,17,18,19,20,21,23,24,25],DOLO:{20:'40132p',21:'p01243'},DOLP:{3:300},SEAS:[{n:'돌파 모두 허용',ban:''},{n:'1돌파(패시브) 금지',ban:'p'},{n:'3돌파까지만 허용',ban:'234'},{n:'돌파 모두 금지',ban:'p01234'}],
 MSHOP:{c1:50,c2:100,c3:500,t3:1000,tks:15,tkp:25,tkl:20,key:40,nick:60},MCAP:{tkl:10,key:2}, // 마일리지 상점 가격 / 한 달 제한
 COS:{fr:{wall:['은빛 성벽',80],rose:['장미 무대',150],star:['별의 왕관',300],sasin:['사신의 수호',0,'신수의 인장 4개를 모으면 획득',1]},ti:{god:['뽑기의 신',60],dup:['중복 수집가',60],more:['한 번만 더',60],sky:['천장의 친구',60],lala:['라라의 단짝',60],bswin:['신을 이긴 자',0,'보스전에서 이기면 획득'],bslose:['신을 웃게 한 자',0,'보스전에서 지면 획득'],bsflee:['신에게서 도망친 자',0,'보스전에서 기권하면 획득'],sswin:['사신을 거느린 자',0,'사신수에게 이기면 획득',1],sslose:['제단의 제물',0,'사신수에게 지면 획득',1],ssflee:['네 문 밖의 도망자',0,'사신수전에서 기권하면 획득',1]}}, // 가격 0 = 상점에서 안 팜 (세 번째 글: 얻는 방법)
 BOSS:{min:10,win:150,lose:50,tks:3,tkl:[[1,50],[2,30],[3,15],[10,5]]}, // 보스전: 시간(분) / 이기면·지면 다이아 / 이기면 상시권 / 한정권 [장수,확률%]
 // 보스 사신수: open 0이면 GM·베타만 (2026-12-26 공개). 이기면 인장(D 청룡 W 백호 J 주작 L 현무) 1개씩, 4개를 다 모으는 판에 테두리 + 한정권 full장, 그 뒤로는 한정권 1~10장
 SAS:{open:1,win:150,lose:50,tks:3,full:10,seals:'DWJL'},
 // 마일리지 전용 꾸미기: 테두리 / 칭호
 GOLD2DIA:{gold:1000,dia:10},GIFT:10};         // 골드 상점 다이아(하루 1번) / 가입 선물 상시 뽑기권
T.star=i=>T.S4.includes(i)?4:T.S3.includes(i)||T.SOON.includes(i)?3:T.S2.includes(i)?2:T.S1.includes(i)?1:0;
T.week=now=>Math.max(0,Math.floor((now-T.START)/T.WEEK));
// n번째 차례의 주인공: 새 캐릭터 차례 → 첫 바퀴(정해진 순서) → 그 뒤로는 바로 전 주인공을 빼고, 주인공이 된 횟수가 제일 적은 캐릭터 중 무작위.
// 새 캐릭터는 다른 캐릭터의 제일 적은 횟수에 맞춰서 들어옴 (cn = 고를 때 쓰는 횟수)
// 무작위도 차례 번호로 정해져서 서버와 폰이 같고, 새 캐릭터를 넣어도 이번·다음 주인공은 안 바뀜
T.dice=(n,k)=>{let h=(n*2654435761^(k+2361)*1597334677)>>>0;h=Math.imul(h^h>>>15,h|1);h^=h+Math.imul(h^h>>>7,h|61);return((h^h>>>14)>>>0)/4294967296};
// 한정 차례 번호: LSW 전 0, 그 뒤 첫 주가 끝날 때까지 1, 다음 주부터 2,3,4…
T.lidx=now=>{const w=T.week(now);return w?w+1:now<T.LSW?0:1};
T.line=(S,len,n)=>{const deb={};let last=-1;for(const[c,d]of T.NEW)if(S.includes(c)){last=Math.max((len==2?T.lidx:T.week)(Date.parse(d+'T00:00:00+09:00'))+2,last+1);deb[last]=c}
  const nw=Object.values(deb),q=(S===T.S3?[...T.LORD.filter(c=>S.includes(c)),...S.filter(c=>!T.LORD.includes(c))]:S).filter(c=>!nw.includes(c)),pool=q.slice(),out=[],cn={};for(const c of pool)cn[c]=0;for(let i=0;i<=n;i++){let c;if(deb[i]!=null){c=deb[i];cn[c]=Math.min(...pool.map(x=>cn[x]));pool.push(c)}else if(q.length)c=q.shift();else{const o=pool.filter(x=>x!=out[i-1]),m=Math.min(...o.map(x=>cn[x])),l=o.filter(x=>cn[x]==m);c=l[Math.floor(T.dice(i,len)*l.length)]}cn[c]++;out.push(c)}return out};
T.now=now=>{const w=T.week(now),k=T.lidx(now),p=T.line(T.S2,1,w+1),l=T.line(T.S3,2,k+1),cnt=(a,n)=>a.slice(0,n+1).filter(c=>c==a[n]).length;return{pickN:cnt(p,w),limN:cnt(l,k),pick:p[w],pickEnd:T.START+(w+1)*T.WEEK,lim:l[k],limEnd:k?T.START+k*T.WEEK:T.LSW,pickNext:p[w+1],limNext:l[k+1]}};
// 한정 3성 확률: n = 이번이 (지난 3성 뒤로) 몇 번째 뽑기인지
T.p3=n=>{const b=T.LIM[3]/100;return n>=T.HARD?1:n<T.SOFT?b:b+(1-b)*(n-T.SOFT+1)/(T.HARD-T.SOFT+1)};
const one=(l,r)=>l[Math.min(l.length-1,Math.floor(r()*l.length))];
// 한 번 뽑기: b 종류, n 한정 몇 번째, B 이번 주인공(T.now), r 무작위(0~1), g 1이면 다음 3성은 픽업. 결과 {c:캐릭터, pk:그때 픽업(한정 3성만)} {t:1 상시권} {g:골드}
T.roll=(b,n,B,r,g)=>{
  if(b=='s')return{c:one(r()*100<T.STD[2]?T.S2:T.S1,r)};
  if(b=='p'){const x=r()*100;return{c:x<T.PICK.star?B.pick:x<T.PICK.star+T.PICK[2]?one(T.S2.filter(i=>i!=B.pick),r):one(T.S1,r)}}
  if(r()<T.p3(n))return{c:g||r()*100<T.WIN?B.lim:one(T.S3.filter(i=>i!=B.lim),r),pk:B.lim};
  let x=r()*(100-T.LIM[3]);const L=T.LIM;if((x-=L[2])<0)return{c:one(T.S2,r)};if((x-=L[1])<0)return{c:one(T.S1,r)};if((x-=L.t)<0)return{t:1};if((x-=L.g300)<0)return{g:300};if((x-=L.g200)<0)return{g:200};return{g:100}};
// 여러 번 뽑기: 가진 캐릭터(have)와 한정 횟수(pity)를 이어 가며 계산
// dol: {캐릭터:돌파 단계+가진 별 조각}. 주면 중복이 마일리지 대신 별 조각으로 (합쳐서 6까지, x.d=1), 안 주면 예전처럼
T.season=(now,d=0)=>{const t=new Date(now+9*36e5),m=t.getUTCFullYear()*12+t.getUTCMonth()+d-2027*12;return T.SEAS[m<0?0:m%T.SEAS.length]};
T.run=(b,k,have,pity,B,r,g=0,dol=null)=>{const h=new Set(have),up={...dol},res=[];let mile=0,coins=0,tks=0;for(let j=0;j<k;j++){const x=T.roll(b,pity+1,B,r,g);if(x.pk!=null)g=x.c==x.pk?0:1;
    if(x.c!=null){const s=T.star(x.c);if(b=='l')pity=s==3?0:pity+1;if(h.has(x.c)){if(dol&&T.DOLS.includes(x.c)&&(up[x.c]||0)<6){x.d=1;up[x.c]=(up[x.c]||0)+1}else{x.m=T.MILE[s];mile+=x.m}}else{x.n=1;h.add(x.c)}}
    else{pity++;if(x.g)coins+=x.g;else tks++}res.push(x)}
  return{res,mile,coins,tks,pity,lose:g,have:[...h],dol:up}};
// 결제: 뽑기권 먼저, 모자란 만큼 다이아
/* 사신수 보상 계산: 가진 인장 문자열 have, 무작위 r() → {dia,tks,tkl,seal:새 인장,full:다 모음} */
T.sasPay=(res,mv,have,r)=>{const B=T.SAS,win=res=='win',lose=!win&&res!='flee'&&mv,left=[...B.seals].filter(k=>!have.includes(k)),seal=win&&left.length?left[Math.min(left.length-1,Math.floor(r()*left.length))]:'',full=seal&&left.length==1?1:0;return{dia:win?B.win:lose?B.lose:0,tks:win?B.tks:0,tkl:win?full?B.full:left.length?0:T.bossTkl(r()):0,seal,full,sas:1}};
T.bossTkl=x=>{let p=x*100;for(const[n,w]of T.BOSS.tkl)if((p-=w)<0)return n;return T.BOSS.tkl[0][0]}; // x: 0~1 무작위
T.cost=(b,k,tk)=>{const t=Math.min(k,tk||0);return{t,dia:(k-t)*T.B[b].dia}};
return T});
