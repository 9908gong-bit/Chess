// 뽑기 표: 별 등급·확률·가격·한정 순서를 여기 한곳에서만 고쳐요. 서버(실제 뽑기)와 폰(확률 보기)이 같은 표를 씀
(function(root,make){const T=make();if(typeof module!='undefined'&&module.exports)module.exports=T;else root.PULLTAB=T})(typeof window!='undefined'?window:this,()=>{
const T={
 S1:[7,1,4,0,2,5,3,11,6],                      // 1성: 라라 루카 제로 세븐 레온왕 메리 바렛 마스터G 셀레나
 S2:[24,25,23,21,20,19,18,17,16,15,14,13,12],     // 2성 = 픽업 주인공 순서: 카논 루시안 주술사 EVE 세나 카시엘 리비 라일라 하운드 그레이브 스카이 레이븐 진
 S3:[8,26,9,10],                                  // 3성 = 한정 순서: 녹스 호연 제논 아스테리아 (새 한정판은 끝에 추가)
 START:Date.parse('2026-12-28T00:00:00+09:00'),WEEK:7*864e5,LWEEK:2, // 월요일 0시 기준, 픽업 1주 / 한정 2주
 B:{s:{n:'상시',tk:'상시 뽑기권',dia:10},p:{n:'픽업',tk:'픽업 뽑기권',dia:15},l:{n:'한정',tk:'한정 뽑기권',dia:10}},
 STD:{1:60,2:40},                              // 상시: 별 등급 확률(%)
 PICK:{star:20,2:32,1:48},                     // 픽업: 주인공 / 다른 2성 / 1성
 LIM:{3:1,2:4,1:6,t:10,g300:15,g200:29,g100:35}, // 한정: 3성 / 2성 / 1성 / 상시 뽑기권 / 골드
 SOFT:70,HARD:90,                              // 70번째부터 확률 업, 90번째 확정
 MILE:{1:5,2:10,3:20},                         // 중복일 때 마일리지
 MSHOP:{c1:50,c2:100,c3:500,tks:15,tkp:25,tkl:20,key:40,nick:60},MCAP:{tkl:10,key:2}, // 마일리지 상점 가격 / 한 달 제한
 COS:{fr:{wall:['은빛 성벽',80],rose:['장미 무대',150],star:['별의 왕관',300]},ti:{god:['뽑기의 신',60],dup:['중복 수집가',60],more:['한 번만 더',60],sky:['천장의 친구',60],lala:['라라의 단짝',60]}}, // 마일리지 전용 꾸미기: 테두리 / 칭호
 GOLD2DIA:{gold:1000,dia:10},GIFT:10};         // 골드 상점 다이아(하루 1번) / 가입 선물 상시 뽑기권
T.star=i=>T.S3.includes(i)?3:T.S2.includes(i)?2:T.S1.includes(i)?1:0;
T.week=now=>Math.max(0,Math.floor((now-T.START)/T.WEEK));
T.now=now=>{const w=T.week(now),k=Math.floor(w/T.LWEEK);return{pick:T.S2[w%T.S2.length],pickEnd:T.START+(w+1)*T.WEEK,lim:T.S3[k%T.S3.length],limEnd:T.START+(k+1)*T.LWEEK*T.WEEK,pickNext:T.S2[(w+1)%T.S2.length],limNext:T.S3[(k+1)%T.S3.length]}};
// 한정 3성 확률: n = 이번이 (지난 3성 뒤로) 몇 번째 뽑기인지
T.p3=n=>{const b=T.LIM[3]/100;return n>=T.HARD?1:n<T.SOFT?b:b+(1-b)*(n-T.SOFT+1)/(T.HARD-T.SOFT+1)};
const one=(l,r)=>l[Math.min(l.length-1,Math.floor(r()*l.length))];
// 한 번 뽑기: b 종류, n 한정 몇 번째, B 이번 주인공(T.now), r 무작위(0~1). 결과 {c:캐릭터} {t:1 상시권} {g:골드}
T.roll=(b,n,B,r)=>{
  if(b=='s')return{c:one(r()*100<T.STD[2]?T.S2:T.S1,r)};
  if(b=='p'){const x=r()*100;return{c:x<T.PICK.star?B.pick:x<T.PICK.star+T.PICK[2]?one(T.S2.filter(i=>i!=B.pick),r):one(T.S1,r)}}
  if(r()<T.p3(n))return{c:B.lim};
  let x=r()*(100-T.LIM[3]);const L=T.LIM;if((x-=L[2])<0)return{c:one(T.S2,r)};if((x-=L[1])<0)return{c:one(T.S1,r)};if((x-=L.t)<0)return{t:1};if((x-=L.g300)<0)return{g:300};if((x-=L.g200)<0)return{g:200};return{g:100}};
// 여러 번 뽑기: 가진 캐릭터(have)와 한정 횟수(pity)를 이어 가며 계산
T.run=(b,k,have,pity,B,r)=>{const h=new Set(have),res=[];let mile=0,coins=0,tks=0;for(let j=0;j<k;j++){const x=T.roll(b,pity+1,B,r);
    if(x.c!=null){const s=T.star(x.c);if(b=='l')pity=s==3?0:pity+1;if(h.has(x.c)){x.m=T.MILE[s];mile+=x.m}else{x.n=1;h.add(x.c)}}
    else{pity++;if(x.g)coins+=x.g;else tks++}res.push(x)}
  return{res,mile,coins,tks,pity,have:[...h]}};
// 결제: 뽑기권 먼저, 모자란 만큼 다이아
T.cost=(b,k,tk)=>{const t=Math.min(k,tk||0);return{t,dia:(k-t)*T.B[b].dia}};
return T});
