// 회원가입, 로그인, GM 기능. 비밀번호는 코드에 적지 않고 환경 변수로 받습니다.
/* 2대2 파일이 고장 나도 서버와 1대1은 켜지게 */
let duomp={};try{duomp=require('./duomp.js')}catch(e){console.error('[2대2] 불러오지 못함',e)}
const crypto=require('crypto'),pullsv=require('./pullsv.js'),dmsv=require('./dmsv.js'),rangemp=require('./rangemp.js'),duelsv=require('./duelsv.js'),live=require('./live.js'),pres=require('./pres.js'),watchsv=require('./watchsv.js');
const BETA=process.env.BETA==='on'; // on이면 모든 캐릭터 무료
// 캐릭터는 뽑기·마일리지·개방권으로만 얻음 (골드 구매 없음). 아래 숫자는 예전 가격이고 지금은 캐릭터 수를 세는 데만 씀
const PRICE=[1000,900,1000,1200,999,1000,1500,0,3000,5500,0,1350,1806,1700,1800,1900,2000,2100,2200,2300,2400,2500,0,2300,2400,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0]; // 40 아르젠: 뽑기 전용 39 에스텔: 뽑기 전용 38 큐비: 초록별 청소부 엔딩 · 마일리지 상점 450 37 악몽: 마일리지 상점 600 35 실비아: 마일리지 상점 600 34 더스틴 33 카이로 32 엘라 & 리스 31 리벳 30 시온 27 단하 28 현묵 29 청람 · 26 호연: 한정판 뽑기 전용 // 25 루시안: 뽑기 전용 // 24 음유시인 2400골드 // 23 주술사 2300골드 // 22 용사: 던전 20층 클리어 보상 (구매 불가) // 13 청부업자 // 10 별의 창조자(가격 미정), 11 게임마스터, 12 바텐더(1806: '칵테일'이 처음 정의된 해) // 9번 전뢰의 죄수
/* 예약 출시: 날짜(한국 시간 0시)가 되면 자동으로 열려요. 예) char:{17:'2027-04-01'}, rune:{luck:'2027-05-01'}, common:{22:'2027-06-01'} */
const REL={char:{34:'2026-12-29',35:'2026-12-29',36:'2026-12-30',37:'2026-12-31',38:'2027-01-01',39:'2027-01-01',40:'2027-01-01'}, /* 34 더스틴: 2026-12-29, 36 이졸라: 2026-12-30 출시. 사격장도 이 날짜를 따름 (4성이라 뽑기에는 안 나옴) */rune:{legacy:'2027-01-01',wall:'2027-01-01',comeback:'2027-01-01',venge:'2027-01-01',pion:'2027-01-01',learn:'2027-01-01'},common:{},mode:{duo:'2026-12-29',dol:'2027-01-01',tower:'2099-01-01'}, /* 2대2: 2026-12-29 전체 공개 */skin:{s0_ny:'2027-02-01',s12_vd:'2027-02-14',s8_fr:'2026-12-25',s14_xm:'2026-12-25',s16_rd:'2026-12-25'}};
/* 스킨: id:{ch,price(다이아)} */
const SKINS={s0_ny:{ch:0,price:500},s12_vd:{ch:12,price:500},s8_fr:{ch:8,price:500},s14_xm:{ch:14,price:300},s16_rd:{ch:16,price:300}};
const relMs=Object.fromEntries(Object.entries(REL).map(([k,o])=>[k,Object.fromEntries(Object.entries(o).map(([i,d])=>[i,Date.parse(d+'T00:00:00+09:00')]))]));
const relOK=(k,i)=>!(relMs[k]?.[i]>Date.now());exports.relOK=relOK;
exports.botChar=()=>{const r=Math.random();return r<.07?8:r<.1?9:r<.11?10:r<.12&&relOK('char',26)?26:r<.135?27+Math.floor(Math.random()*4):(l=>l[Math.floor(Math.random()*l.length)])([0,1,2,3,4,5,6,7,11,12,13,14,15,16,17,18,19,20,21,22,23,24,25].filter(i=>relOK('char',i)))};
const sasOpen=u=>!!pullsv.T.SAS.open||u.role=='gm'; // 사신수: 공개 전에는 GM만 (베타는 기기 안에서만 함)
const KEY_PRICE={1:12000,5:49000,10:89000},bossPaid=new Map(); // 보스전(별의 창조자): 기간 없음. 보상은 pulltab.js의 BOSS
const buying=new Set();
const ID=/^[a-z0-9]{4,16}$/;
// 닉네임: 한글·영문·숫자 2~10자, 대소문자 무시하고 중복 불가
const NICK=/^[가-힣a-zA-Z0-9]{2,10}$/,NICK_BAN=['admin','운영','관리자','베타','시발','씨발','병신','좆','섹스','fuck','shit','sex','개새'];
// 'GM'만 단독으로 쓰는 닉네임은 GM 계정만 가능 (다른 글자 사이에 gm이 들어가는 건 괜찮음)
const nickBad=(n,isGM)=>!NICK.test(n)?'닉네임은 한글·영문·숫자 2~10자예요.':n.toLowerCase()=='gm'&&!isGM?'GM 닉네임은 쓸 수 없어요.':NICK_BAN.some(w=>n.toLowerCase().includes(w))?'사용할 수 없는 닉네임이에요.':'';
const nicks=new Set(); // 실제 유저 닉네임(소문자): 봇 닉네임이 겹치지 않게
// 자동 매칭 봇 닉네임: 고정 목록을 돌리지 않고 매번 조합해서 만든다
const pick=a=>a[Math.floor(Math.random()*a.length)],chance=p=>Math.random()<p;
const SUR='김이박최정강조윤장임한오서신권황안송류전홍고문양손배백허남심노하곽성차주우구민진';
const GIVEN='민준 서준 도윤 예준 시우 하준 주원 지호 지후 준우 준서 건우 현우 도현 지훈 우진 선우 서진 민재 현준 연우 유준 정우 승우 승현 시윤 준혁 은우 지환 승민 지우 서연 서윤 지유 서현 하은 하윤 민서 지민 윤서 채원 지원 수아 지아 다은 은서 예은 수빈 소율 예린 지윤 유나 민지 수민 혜원 성민 동현 재현 상우 영훈 진우 태민 경민 정민 은지 슬기 혜진 태양 한결 가온 하람 동규 재민 수호 유진 다인'.split(' ');
const ADJ='졸린 배고픈 행복한 귀여운 작은 조용한 빠른 느린 용감한 게으른 멋진 심심한 신난 착한 수상한 엉뚱한 배부른 추운 하얀 검은 파란 노란 잠많은 소심한 동글동글 말랑한 촉촉한 바삭한 매운 달콤한'.split(' ');
const NOUN='고양이 강아지 판다 토끼 곰 여우 펭귄 다람쥐 호랑이 사자 늑대 햄스터 오리 거북이 부엉이 감자 고구마 만두 라면 떡볶이 치킨 피자 우유 두부 호떡 붕어빵 구름 별 달 바다 하늘 나무 사과 딸기 복숭아 귤 기사 마법사 용사 학생 아저씨 고수 초보 장인 냥이 댕댕이 쿼카 수달 참치 연어 김밥 순대 마카롱 쿠키 도넛'.split(' ');
const CHESSW='체스 폰 나이트 비숍 룩 퀸 킹 캐슬링 앙파상 체크 메이트'.split(' ');
const TAIL='초보 고수 중독 장인 러버 만세 짱 덕후 하는중 배우는중 좋아 왕 맨 신 천재 못함 연습중'.split(' ');
const EN='sky moon star blue dark king ace zero luna neo ray jay leo max ryu choco milk mint cat dog fox bear tiger wolf happy lucky cool nova pixel ghost storm frost apple peach lemon coco momo toto bibi noah rain snow knight rook pawn queen night angel devil hero lazy sleepy'.split(' ');
const KEY='rRseEfaqQtTdwWczxvg',VOW=['k','o','i','O','j','p','u','P','h','hk','ho','hl','y','n','nj','np','nl','b','m','ml','l'],FIN=['','r','R','rt','s','sw','sg','e','f','fr','fa','fq','ft','fx','fv','fg','a','q','qt','t','T','d','w','c','z','x','v','g'];
const qwerty=w=>[...w].map(ch=>{const k=ch.charCodeAt(0)-0xAC00;if(k<0||k>11171)return'';return KEY[Math.floor(k/588)]+VOW[Math.floor(k%588/28)]+FIN[k%28]}).join('').toLowerCase();
const yy=()=>String(pick([85,88,90,92,93,94,95,96,97,98,99,0,1,2,3,4,5,6,7,8,9,10,11])).padStart(2,'0'),num=()=>chance(.3)?yy():chance(.4)?String(1+Math.floor(Math.random()*99)):pick(['123','1004','777','7','99','11','0','486','1234','2580','0412','1225','0101','69','88','3']);
const cap=w=>chance(.18)?w[0].toUpperCase()+w.slice(1):w;
// 직접 적은 닉네임 묶음. 비슷한 낱말이 겹치지 않게 골라 씀
const NKP=`밥먹고올게 퇴근하고싶다 월급루팡 수학포기함 시험망했어 초코우유사줘 왜안돼지 이거어떻게해 닉뭘로하지 새벽세시반 엄마몰래 숙제는내일 진짜이게맞나 아몰랑 그럴수있지 어쩌라고요 잠만보 주말언제와 버스놓침 김치찌개 국물이끝내줘 계란말이 라볶이 민초단장 반숙파 얼죽아 아이스티 두유 콜라제로 사이다한캔 편의점가자 삼각김밥 불닭 군만두서비스 돈까스망치 냉면육수 비빔막국수 콩국수에소금 제육볶음 육개장큰컵 누룽지 약과 호두과자 찹쌀떡 식혜 옥수수수염 번데기 소떡소떡 탕후루 꿀호떡 대파
이불밖은위험 지하철이호선 강남역열번출구 부산갈매기 제주감귤 대구사람 전주한옥 춘천닭갈비 속초바다 여수밤바다 목포는항구 울산큰고래 인천상륙 수원왕갈비 안동찜닭 포항물회 동해물과 한강라면 남산타워 을지로 성수동 망원시장 정자역 판교노예 노량진
잠실새내 물리학과 경영학과 공대생 재수생 삼수는없다 복학생김씨 취준생 신입사원 대리기사 과장님 야근요정 칼퇴 연차쓸래 백수탈출 알바가기싫다 교생쌤 체육쌤 반장 급식실앞 매점빵 축구부 농구화끈 배드민턴 클라이밍 수영강습 헬스등록만 러닝크루 등산스틱 낚시꾼 캠핑의자 자전거도둑 킥보드
콩이누나 뽀삐아빠 나비집사 초코언니 보리맘 탄이형 두부네 몽실 까망이 흰둥 삼색이 치즈냥 길냥이밥 앵무새똑똑 고슴도치 도마뱀꼬리 금붕어기억력 너구리한마리 수달 쿼카 미어캣 알파카 나무늘보 바다표범 해파리냉채 오징어땅콩 낙지 문어발 꽃게랑 갈치 고등어 멸치볶음 꽁치 삼치
무릎담요 슬리퍼 양말한짝 안경닦이 충전기 이어폰한쪽 공유기 키보드청소 마우스패드 모니터암 선풍기 전기장판 가습기 보조배터리 리모컨어디 우산두고옴 장바구니 빨래건조대 형광펜 지우개똥 샤프심 수정테이프 계산기 달력 책갈피 포스트잇 스테이플러
비오는날 눈오는밤 안개 소나기 장마철 가을하늘 초승달 그믐 은하수 오로라 별똥별 노을 새벽공기 봄바람 첫눈 낙엽 단풍 모닥불 파도 등대 무인도 오두막 골목길 막차 환승입니다 종점 급행 간이역 고속도로 휴게소 톨게이트
하루만더 괜찮아 천천히 느긋하게 아무생각 멍때리기 심호흡 늦잠 낮잠두시간 알람끄고 오분만 꿈나라 밤샘 불면증 커피수혈 에너지음료 비타민 홍삼 감기조심 허리아파 거북목 손목보호 안약
한판만 져도괜찮 살살해줘 실수였음 방금그거취소 손이미끄러짐 생각중 시간끌기아님 초짜입니다 배우는중 오늘은이긴다 연패중 본전만하자 승률반반 즐겜 빡겜 뇌정지 계산미스 멘탈바사삭 급발진 침착해 퀸은지킨다 폰돌이 나이트무브 룩들어 비숍길막 왕은도망중 스테일
무명 나그네 여행자 손님 이방인 행인일 옆집사람 윗집소음 막내 둘째딸 장남 외동 삼촌 이모부 할머니손맛 동네형 반장엄마 사촌동생 쌍둥이자리 물병 전갈 염소 황소고집 백마 은행나무 선인장 다육이 몬스테라 민들레 해바라기 수국 동백 라벤더 자스민 유칼립 대나무숲 이끼 버섯
재즈 통기타 드럼스틱 피아노학원 바이올린 베이스맨 노래방점수 락발라드 인디 코러스 메트로놈 필름카메라 수채화 크레파스 도예 뜨개질 퍼즐조각 종이접기 프라모델 보드게임 바둑삼급 장기두는집 오목 큐브 다트 볼링공 당구장집아들 탁구 테니스엘보
가나다라 가가가 뀨 뿅 흠냐 띠용 으악 우다다 삐약 꽥 음매 헉 쩝쩝 냠냠 두둥 짜잔 룰루 쿨쿨 반짝 뒹굴 꼬물 오예 에헴 호잇 얍 영차 아자자 읏차`.split(/\s+/),
NKE=`Haru velvet09 zxcv1234 asdf0987 qwer55 Noel minari lumos kkwak pudding0 Milo odoroki sonamu Rien daisy13 mellow cobalt maple88 Juno tangtang oreoz bonbon haneul2 yeoreum gaeul bomi99 Winter0 seoulite busanman jejuya ohmyking checkplz gambit77 e4e5 Nf3 sicilian opening0 endgame1 castleqq enpassant zugzwang pawnstar1 blunder9 kingside tempo64 dd33 hhh777 aaaa12 lIlIl x0x0x kimchi1 soju ramyun9 tteok bap2 gimbab mandoo87 coffee4me latte02 espresso americano7 teatime matcha0 cider9 penguin3 otter shiba77 corgi corgi12 nabi0 mango31 kiwi lychee plum06 grape1 basil thyme rosemary indigo violet4 amber scarlet olive21 ivory9 pebble river88 canyon harbor7 island0 comet orbit5 saturn apollo13 echo99 vinyl radio1 cassette synth8 tempo9 bass4 drum0 pixel8 arcade1 retro95 glitch vector2 cursor7 nullnull tab4 shift0 ctrlz altf4 enter1 backspace noname1 someone0 whoami nobody3 guest77 player2 hello12 goodbye0 maybe later99 sleep4 yawn nap2 lazyday monday sunday7 june06 april4 october9 dec25 y2k00`.split(/\s+/),
NKR='minjun seojun doyun siwoo hajun jiho junwoo gunwoo hyunwoo woojin sunwoo minjae yeonwoo seungwoo junhyuk jihoon jiwoo seoyeon seoyun hayun minseo jimin yunseo chaewon sua jia daeun yerin sumin hyewon sungmin donghyun jaehyun youngjin taemin jungmin eunji seulgi taeyang hangyul garam suho yujin dain jinho kyungsoo sangmin byungho mina hana yuna soojin'.split(' '),
NKN='감자 우산 연필 구름 모래 기차 사과 바람 호수 나침반 단추 풍선 벽돌 종이 유리 시계 램프 지도 열쇠 그네 모자 장갑 목도리 주전자 냄비 접시 국자 바구니 사다리 망치 톱니 나사 자석 돋보기 저울 도장 편지 엽서 봉투 우표 신문 잡지 공책 물감 붓 팔레트 액자 화분 씨앗 새싹 뿌리 열매 가시 넝쿨 잔디 언덕 계곡 폭포 늪 사막 빙하 화산 동굴 절벽 해변 조개 소라 산호 진주'.split(' ');
const nkD=()=>String(1+Math.floor(Math.random()*12)).padStart(2,'0')+String(1+Math.floor(Math.random()*28)).padStart(2,'0');
const MAKERS=[
 [34,()=>pick(NKP)],
 [12,()=>pick(NKE)],
 [7,()=>pick(NKP)+Math.floor(chance(.6)?1+Math.random()*9:10+Math.random()*90)],
 [13,()=>{const r=cap(pick(NKR));return r+(chance(.25)?'':chance(.5)?yy():chance(.5)?nkD():String(Math.floor(Math.random()*999)))}],
 [9,()=>qwerty(pick(SUR)+pick(GIVEN))+(chance(.5)?yy():'')],
 [9,()=>[...Array(chance(.75)?3:2)].map(()=>pick('abcdefghijklmnoprstwy')).join('')+(chance(.5)?yy():chance(.6)?nkD():yy()+nkD().slice(0,2))],
 [5,()=>pick(SUR)+pick(GIVEN)],
 [3,()=>pick(GIVEN)+pick(['이다','아빠','맘','형','누나','동생','임','입니당','스'])],
 [1,()=>pick(NKN)+pick(NKN)],
 [2,()=>pick(NKN)+(10+Math.floor(Math.random()*990))]];
const TOTAL=MAKERS.reduce((a,m)=>a+m[0],0),recentBot=new Map();
/* 비슷한 이름 막기: 이어진 두 글자(영문은 네 글자)가 같은 이름이 몇 개인지 셈 */
const nkPcs=n=>{const o=new Set();for(const w of n.toLowerCase().match(/[가-힣]+|[a-z]+/g)||[]){const k=w.charCodeAt(0)>127?2:4;for(let i=0;i+k<=w.length;i++)o.add(w.slice(i,i+k))}return[...o]};
const nkNear=(n,L)=>{const P=nkPcs(n);return L.some(x=>{const Q=nkPcs(x);return P.some(p=>Q.includes(p))})};
const nkRoll=()=>{let r=Math.random()*TOTAL,f=MAKERS[0][1];for(const[w,g]of MAKERS){if((r-=w)<0){f=g;break}}return f().replace(/[^가-힣a-zA-Z0-9]/g,'').slice(0,10)};
exports.botNick=uid=>{const seen=recentBot.get(uid)||[],near=seen.slice(-25);for(let k=0;k<80;k++){const n=nkRoll();if(nickBad(n)||nicks.has(n.toLowerCase())||seen.includes(n)||(k<60&&nkNear(n,near)))continue;recentBot.set(uid,[...seen,n].slice(-80));return n}return pick(NKR).slice(0,6)+Math.floor(1000+Math.random()*9000)};
/* 래더 봇 이름: 같은 조각을 쓰는 이름이 둘을 넘지 않게. 예전 조합식 이름(졸린고양이·체스고수 등)과 서로 닮은 이름만 새로 지음 */
const NKOLD=new RegExp('^('+ADJ.join('|')+')('+NOUN.join('|')+')|^('+CHESSW.join('|')+')('+TAIL.join('|')+')|^('+NOUN.join('|')+')(러버|덕후|공주|왕자|짱|킹|대장|조아|최고|맛집|파|사랑|'+NOUN.join('|')+'|[0-9])|^('+EN.join('|')+')('+EN.join('|')+')$|^(오늘도|내일은|그냥|아무나|진짜|나는야|우리집|동네|월요일|새벽)('+NOUN.concat(TAIL).join('|')+')','i');
const nkCnt=()=>{const c=new Map();return{ok:n=>nkPcs(n).every(p=>(c.get(p)||0)<2),add:n=>nkPcs(n).forEach(p=>c.set(p,(c.get(p)||0)+1))}};
const nkMake=C=>{for(let k=0;k<400;k++){const n=nkRoll();if(nickBad(n)||nicks.has(n.toLowerCase())||NKOLD.test(n)||!C.ok(n))continue;return n}return null};
exports.nickBad=nickBad;
const gmId=(process.env.GM_ID||'').trim().toLowerCase(),gmPw=process.env.GM_PASSWORD||'';
let db=null;
if(process.env.DATABASE_URL){const{Pool}=require('pg');db=new Pool({connectionString:process.env.DATABASE_URL,max:4,connectionTimeoutMillis:15000});db.on&&db.on('error',e=>console.error('DB',e.message))}
const q=async(sql,v)=>(await db.query(sql,v)).rows;
const scrypt=(pw,salt)=>new Promise((ok,no)=>crypto.scrypt(pw,salt,64,(e,k)=>e?no(e):ok(k)));
const hash=async pw=>{const s=crypto.randomBytes(16).toString('hex');return s+':'+(await scrypt(pw,s)).toString('hex')};
const verify=async(pw,h)=>{const[s,k]=h.split(':');return crypto.timingSafeEqual(await scrypt(pw,s),Buffer.from(k,'hex'))};
const sha=t=>crypto.createHash('sha256').update(t).digest('hex');
const cache=new Map(),tries=new Map(),aiGames=new Map(),rogueGames=new Map(),rangeGames=new Map();
const AI_WIN=[30,100,150,200,250],AI_LOSE=10,MIN_SEC=Number(process.env.MIN_SEC??30);
async function reward(uid,n){await q('UPDATE users SET coins=coins+$2 WHERE id=$1',[uid,n]);for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k)}
exports.reward=reward;
const botGames=new Map();
exports.botStart=(uid,com,rank,game,ch,rnd,mix)=>{const ticket=crypto.randomBytes(12).toString('hex');botGames.set(uid,{ticket,com,at:Date.now(),rank,game,ch,rnd,mix:!!mix});return ticket};
exports.streak=async(uid,won,com)=>{await ready();if(com)await q(won?'UPDATE users SET streak=streak+1 WHERE id=$1':'UPDATE users SET streak=0 WHERE id=$1',[uid]);
for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k)};exports.MIN_SEC=MIN_SEC;

async function setup(){
  await q("CREATE TABLE IF NOT EXISTS users(id text PRIMARY KEY,pass text NOT NULL,role text NOT NULL DEFAULT 'user',coins integer NOT NULL DEFAULT 0,chars text NOT NULL DEFAULT '',banned boolean NOT NULL DEFAULT false,reason text NOT NULL DEFAULT '')");
  await q('CREATE TABLE IF NOT EXISTS grn_saves(uid text PRIMARY KEY,at bigint NOT NULL,data text NOT NULL,t0 bigint NOT NULL,done bigint NOT NULL DEFAULT 0)'); // 놀이방 초록별 청소부: 하던 판, 처음 시작한 때, 엔딩 본 때(보상 캐릭터 지급용)
  await q('CREATE TABLE IF NOT EXISTS lamp_saves(uid text PRIMARY KEY,at bigint NOT NULL,data text NOT NULL)'); // 놀이방 탑의 등불: 하던 판
  await q('CREATE TABLE IF NOT EXISTS sessions(token text PRIMARY KEY,uid text NOT NULL,expires bigint NOT NULL)');
  await q('CREATE TABLE IF NOT EXISTS gm_logs(at bigint NOT NULL,gm text NOT NULL,target text NOT NULL,act text NOT NULL,val text NOT NULL)');
  // 우편함: uid='*'는 전체 우편. 받은(확인한) 기록은 mail_got
  await q('CREATE TABLE IF NOT EXISTS mails(id text PRIMARY KEY,uid text NOT NULL,at bigint NOT NULL,until bigint NOT NULL,title text NOT NULL,body text NOT NULL,gift text)');
  await q('CREATE TABLE IF NOT EXISTS mail_got(mid text NOT NULL,uid text NOT NULL,PRIMARY KEY(mid,uid))');
  await q('DROP TABLE IF EXISTS replays'); // 리플레이 기능 폐기: 저장된 기록 삭제
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS streak integer NOT NULL DEFAULT 0');
  for(const k of['bolt_n','bolt_a']){await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS '+k+' integer NOT NULL DEFAULT 0');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS '+k+'ok boolean NOT NULL DEFAULT false')}
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS shadow boolean NOT NULL DEFAULT false');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS keys integer NOT NULL DEFAULT 0');
  await q("ALTER TABLE users ADD COLUMN IF NOT EXISTS boss_tk text NOT NULL DEFAULT ''"); // 지금 하는 보스전 표|시작 시각 (서버가 다시 켜져도 남음)
  // 닉네임: 처음엔 무작위(중복 가능), 직접 정한 닉네임(nick_pick)끼리만 중복 불가. 첫 변경 무료, 이후 변경권
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS nick text');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS nick_pick boolean NOT NULL DEFAULT false');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS nick_free boolean NOT NULL DEFAULT true');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS nick_tix integer NOT NULL DEFAULT 0');
  // 튜토리얼: 끝낸 단계(비트), 4단계를 끝낸 시각, 보상을 받았는지 / 캐릭터 개방권 장수
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS tut integer NOT NULL DEFAULT 0');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS tut_at bigint NOT NULL DEFAULT 0');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS tut_got boolean NOT NULL DEFAULT false');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS ch_tix integer NOT NULL DEFAULT 0');
  await pullsv.init(q);
  await dmsv.init(q);
  await live.init(q);
  await pres.init(q);await watchsv.init(q);
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS lid text'); // 로그인할 때 쓰는 아이디. 비어 있으면 id와 같음. 안쪽 구분값 id는 절대 안 바꿈
  await q('CREATE UNIQUE INDEX IF NOT EXISTS users_lid ON users (lid)');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS lid_at bigint NOT NULL DEFAULT 0');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS tmp_pw boolean NOT NULL DEFAULT false'); // GM이 만든 임시 비밀번호로 들어온 상태
  await q('CREATE TABLE IF NOT EXISTS lid_old(id text PRIMARY KEY,uid text NOT NULL,until bigint NOT NULL)'); // 바꾸기 전 아이디: 30일 동안 다른 사람이 못 씀
  await q('DROP INDEX IF EXISTS users_nick');
  await q('DROP INDEX IF EXISTS users_nick_pick'); // 고유번호(#1234)가 생겨 닉네임 중복 허용
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS tag integer');
  await q('CREATE UNIQUE INDEX IF NOT EXISTS users_tag ON users (tag)');
  for(const r of await q('SELECT tag FROM users WHERE tag IS NOT NULL'))tags.add(r.tag);
  for(const r of await q('SELECT id FROM users WHERE tag IS NULL'))await giveTag(r.id);
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS rk text');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS dly text');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS runes text');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS rune text');
  if(relOK('mode','dol'))await twistBack();
  await qubiGift();
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS dia integer DEFAULT 0');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS skins text');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS skinon text');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS mainch integer');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS ws integer NOT NULL DEFAULT 0');
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS xp integer NOT NULL DEFAULT 0');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS bio text');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS avatar text');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS showcase text');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS mmct text'); // 프로필, 총싸움 조작 설정: 경험치·자기소개·얼굴 액자·대표 캐릭터
  await q('CREATE TABLE IF NOT EXISTS friends(a text NOT NULL,b text NOT NULL,st text NOT NULL,at bigint NOT NULL,PRIMARY KEY(a,b))'); // 친구: a→b 신청(req), 서로 친구면 양쪽 ok
  await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS xtal integer NOT NULL DEFAULT 0');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS rgrunes text');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS rgdex text');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS rgbest integer NOT NULL DEFAULT 0');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS srbest integer NOT NULL DEFAULT 0');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS srwin boolean NOT NULL DEFAULT false');await q('ALTER TABLE users ADD COLUMN IF NOT EXISTS srdia_day text'); // 던전: 크리스탈, 던전 룬, 도감
  for(const r of await q('SELECT nick FROM users WHERE nick IS NOT NULL'))nicks.add(r.nick.toLowerCase());
  for(const r of await q('SELECT id FROM users WHERE nick IS NULL'))await randNick(r.id);
  if(!gmId)return console.log('GM_ID가 없어 GM 계정을 만들지 않았습니다.');
  if(!ID.test(gmId)||gmPw.length<10)return console.error('GM 설정 확인: 아이디는 영문 소문자·숫자 4~16자, 비밀번호는 10자 이상');
  await q("UPDATE users SET role='user' WHERE role='gm' AND id<>$1",[gmId]);
  const[u]=await q('SELECT pass FROM users WHERE id=$1',[gmId]);
  if(!u)await q('INSERT INTO users(id,pass) VALUES($1,$2)',[gmId,await hash(gmPw)]);
  else if(!await verify(gmPw,u.pass)){await q('DELETE FROM sessions WHERE uid=$1',[gmId]);await q('UPDATE users SET pass=$2 WHERE id=$1',[gmId,await hash(gmPw)])}
  await q("UPDATE users SET role='gm',banned=false,reason='' WHERE id=$1",[gmId]);
  console.log('GM 계정 준비 완료');
}
// ===== 랭킹전 (증강모드, 시즌제) =====
// 단계: 0=아이언4 … 3=아이언1, 4=브론즈4 … 19=플래티넘1, 20=다이아3 … 22=다이아1, 23=마스터3 … 25=마스터1. 챔피언 = 마스터 중 점수 상위 100명
const TIERS=[['아이언',4],['브론즈',4],['실버',4],['골드',4],['플래티넘',4],['다이아',3],['마스터',3]],DIVS=[];
TIERS.forEach(([n,k],t)=>{for(let d=k;d>=1;d--)DIVS.push({n,d,t})});
const TOPDIV=DIVS.length-1,MASTER0=DIVS.findIndex(x=>x.n=='마스터'),SEASON0=2026*12+11; // 2026년 12월 = 시즌 1
const RANK_CH=2,rankChN=u=>new Set([7,...list(u).filter(i=>i<1000)]).size, // 랭킹전 조건: 캐릭터 2명 이상 (기본으로 주는 라라 포함)
 REWARD={아이언:300,브론즈:600,실버:1000,골드:1500,플래티넘:2500,다이아:4000,마스터:6000,챔피언:10000};
const seasonNow=()=>{const d=new Date(Date.now()+9*3600e3);return d.getUTCFullYear()*12+d.getUTCMonth()}; // 한국 시간 기준 매달 1일에 새 시즌
const rkLoad=u=>{try{return JSON.parse(u.rk||'{}')||{}}catch{return{}}};
const rkFresh=(r,s)=>({s,pn:0,pw:0,g:0,w:0,mg:r.mg||0,last:r.last||''});
const placed=r=>(r.pn||0)>=5&&r.div!=null,scoreOf=r=>placed(r)?r.div*100+r.lp:-1;
const rkOrder=(a,b)=>b.r.div-a.r.div||b.r.lp-a.r.lp||(b.r.w||0)/(b.r.g||1)-(a.r.w||0)/(a.r.g||1)||(a.id<b.id?-1:1);
const rkLp=(r,champ)=>!placed(r)?null:champ?(r.div-MASTER0)*100+r.lp:r.lp; // 챔피언은 마스터3부터 모은 점수 (순위와 점수 순서가 맞게)
const divLabel=div=>{const v=DIVS[Math.max(0,Math.min(TOPDIV,div))];return v.n+' '+v.d};
const rkLabel=(r,champ)=>!placed(r)?'배치고사 '+(r.pn||0)+'/5':champ?'챔피언':divLabel(r.div);
exports.DIVS=DIVS;exports.divLabel=divLabel;
const rkLocks=new Map(),rkLock=(id,f)=>{const p=(rkLocks.get(id)||Promise.resolve()).then(f,f);rkLocks.set(id,p.catch(()=>{}));return p};
let rkBoard=null,rkBoardAt=0;
async function rkAll(){if(rkBoard&&Date.now()-rkBoardAt<5000)return rkBoard;const s=seasonNow(),rows=await q('SELECT id,nick,rk FROM users WHERE rk IS NOT NULL');
  rkBoard=rows.map(x=>({id:x.id,nick:x.nick||'',r:rkLoad(x)})).filter(x=>x.r.s==s&&placed(x.r)).sort(rkOrder);rkBoardAt=Date.now();return rkBoard}
const champs=list=>new Set(list.filter(x=>x.r.div>=MASTER0).slice(0,100).map(x=>x.id));
let rolled=null;
async function rollover(){const s=seasonNow();if(s===rolled)return;rolled=s; // 지난 시즌 정리: 끝난 티어로 골드 보상, 새 시즌은 배치고사부터
  const rows=await q('SELECT id,rk FROM users WHERE rk IS NOT NULL'),old=rows.map(x=>({id:x.id,r:rkLoad(x)})).filter(x=>x.r.s!=null&&x.r.s<s);
  const ch=champs(old.filter(x=>placed(x.r)).sort(rkOrder));
  for(const x of old){let g=0,last=x.r.last||'';if(placed(x.r)){const lab=rkLabel(x.r,ch.has(x.id));g=REWARD[ch.has(x.id)?'챔피언':DIVS[x.r.div].n]||0;last='시즌 '+(x.r.s-SEASON0+1)+' '+lab}
    await q('UPDATE users SET rk=$2,coins=coins+$3 WHERE id=$1',[x.id,JSON.stringify({...rkFresh(x.r,s),last}),g])}
  rkBoard=null;cache.clear();
}
async function rkGet(uid){await rollover();const[u]=await q('SELECT * FROM users WHERE id=$1',[uid]);if(!u)return null;let r=rkLoad(u);if(r.s!==seasonNow())r=rkFresh(r,seasonNow());return{u,r}}
async function rkPut(uid,r){await q('UPDATE users SET rk=$2 WHERE id=$1',[uid,JSON.stringify(r)]);rkBoard=null;for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k)}
// 매칭 판수(랭킹전 입장 조건: 10판)
exports.countGame=uid=>rkLock(uid,async()=>{const x=await rkGet(uid);if(!x)return;x.r.mg=(x.r.mg||0)+1;await rkPut(uid,x.r)});
// 랭킹전 결과 반영. oppDiv: 상대 단계(배치 중이면 null)
// 한 판 결과를 랭크 정보에 반영 (순수 계산)
function rkApply(r,won,oppDiv,left){let d=0,note='';
  r.g=(r.g||0)+1;r.mg=(r.mg||0)+1;if(won)r.w=(r.w||0)+1;
  if(!placed(r)){r.pn=(r.pn||0)+1;if(won)r.pw=(r.pw||0)+1;if(r.pn>=5){r.div=[0,2,4,8,12,16][r.pw];r.lp=0;r.st=0;note='배치고사 완료!'}}
  else if(r.ser){if(won)r.ser.w++;else r.ser.l++;if(r.ser.w>=3){r.div++;r.lp=0;r.ser=null;note='승급!'}else if(r.ser.l>=3){r.ser=null;r.lp=70;note='승급 실패'}}
  else{const diff=(oppDiv==null?r.div:oppDiv)-r.div;
    if(left)d=-30;else if(won){d=Math.max(10,Math.min(30,20+diff*2));r.st=(r.st||0)+1;if(r.st>=3)d+=5}else d=-Math.max(10,Math.min(30,20-diff*2));
    if(!won)r.st=0;r.lp+=d;
    if(r.lp>=100&&r.div<TOPDIV){if(DIVS[r.div+1].t!=DIVS[r.div].t){r.lp=100;r.ser={w:0,l:0};note='승급전 시작! (5판 3선승)'}else{r.div++;r.lp-=100;note='승급!'}}
    if(r.lp<0){if(r.div==0)r.lp=0;else{r.div--;r.lp=75;note='강등'}}}
  return{d,note}}
// 랭킹전 결과 반영. oppDiv: 상대 단계(배치 중이면 null)
exports.rankResult=(uid,won,oppDiv,left)=>rkLock(uid,async()=>{const x=await rkGet(uid);if(!x)return null;const r=x.r,{d,note}=rkApply(r,won,oppDiv,left);
  await rkPut(uid,r);const all=await rkAll();return{d,note,label:rkLabel(r,champs(all).has(uid)),lp:rkLp(r,champs(all).has(uid)),ser:r.ser||null,pn:r.pn}});
// ===== 래더 봇: 랭킹전에 상주하는 봇 계정들. 서로 대결하며 알아서 점수를 올리고 내림 =====
// 아이디는 '~bot…'이라 가입·로그인 규칙에 맞지 않아 아무도 로그인할 수 없음. 실력은 아이디로 정해진 숨은 값
const LADDER_N=Number(process.env.LADDER_BOTS??450),LADDER_GPD=Number(process.env.LADDER_GAMES??22); // 봇 수, 봇 1명이 하루에 하는 판수
let ladder=[]; // 메모리 사본 [{id,nick,r}]
// 실력: 아이디로 정해짐. 위쪽 소수는 마스터(챔피언)까지 올라갈 만큼 강함
const skillOf=id=>{let h=0;for(const ch of id)h=(h*31+ch.charCodeAt(0))>>>0;const u=(h%10007)/10007;return 700+1600*Math.pow(u,.7)}; // 약 30%가 마스터 이상 → 챔피언 100자리를 봇이 채움
// 봇 1판: 자기 단계 근처의 (보이지 않는) 상대와 대결. 실력이 단계보다 높으면 이길 확률이 높아 점점 올라가고, 맞는 자리에서 멈춤
function ladderGame(A){if(A.r.s!==seasonNow())A.r=rkFresh(A.r,seasonNow());const pd=placed(A.r)?A.r.div:8,od=Math.max(0,Math.min(TOPDIV,pd+Math.floor(Math.random()*3)-1)),sc=placed(A.r)?scoreOf(A.r):800,
  p=1/(1+Math.pow(10,(800+sc/2+(Math.random()-.5)*100-skillOf(A.id))/400));rkApply(A.r,Math.random()<p,placed(A.r)?od:null,false)}
async function ladderSave(list){for(const x of list)await q('UPDATE users SET rk=$2 WHERE id=$1',[x.id,JSON.stringify(x.r)]);rkBoard=null}
async function ladderInit(){if(!LADDER_N)return;const rows=await q("SELECT id,nick,rk FROM users WHERE role='bot'");ladder=rows.map(x=>({id:x.id,nick:x.nick,r:rkLoad(x)}));
  const C=nkCnt();let nkN=0;for(const x of ladder){if(x.nick&&!NKOLD.test(x.nick)&&C.ok(x.nick)){C.add(x.nick);continue}
    const n=nkMake(C);if(!n)continue;try{await q('UPDATE users SET nick=$2 WHERE id=$1',[x.id,n])}catch{continue}nicks.delete(String(x.nick).toLowerCase());nicks.add(n.toLowerCase());x.nick=n;C.add(n);nkN++}
  if(nkN){rkBoard=null;console.log('이름 정리',nkN)}
  const add=[];while(ladder.length+add.length<LADDER_N){const id='~bot'+crypto.randomBytes(5).toString('hex'),nick=nkMake(C)||exports.botNick(id);C.add(nick);
    await q("INSERT INTO users(id,pass,role,nick) VALUES($1,$2,'bot',$3) ON CONFLICT (id) DO NOTHING",[id,'x:'+crypto.randomBytes(16).toString('hex'),nick]);await giveTag(id);nicks.add(nick.toLowerCase());add.push({id,nick,r:rkFresh({},seasonNow())})}
  if(add.length){ladder=ladder.concat(add); // 처음 만들 때는 시즌 시작부터 지금까지 했을 만큼 미리 대결
    const d=new Date(Date.now()+9*3600e3),days=d.getUTCDate()-1+d.getUTCHours()/24,games=Math.round(ladder.length*LADDER_GPD*Math.max(.3,days)/2);
    for(let k=0;k<games*2;k++)ladderGame(ladder[Math.floor(Math.random()*ladder.length)])
    await ladderSave(ladder)}}
let ladderAcc=0;
async function ladderTick(){if(!ladder.length)return;const fresh=await q("SELECT id,nick,rk FROM users WHERE role='bot'");const m=new Map(fresh.map(x=>[x.id,x]));for(const x of ladder){const f=m.get(x.id);if(f)x.r=rkLoad(f)}
  ladderAcc+=ladder.length*LADDER_GPD/1440/2;const n=Math.floor(ladderAcc);ladderAcc-=n;if(!n)return;const touched=new Set();
  for(let k=0;k<n*2;k++){const A=ladder[Math.floor(Math.random()*ladder.length)];ladderGame(A);touched.add(A)}
  await ladderSave([...touched])}
// 랭킹전 봇 상대: 내 점수 근처의 래더 봇 (없으면 null)
exports.ladderPick=div=>{if(!ladder.length)return null;const target=div==null?800+Math.random()*600:div*100+50,pool=ladder.filter(x=>x.r.s===seasonNow()&&placed(x.r));if(!pool.length)return null;
  const x=pool.map(y=>[Math.abs(scoreOf(y.r)-target)+Math.random()*120,y]).sort((p,q)=>p[0]-q[0])[0][1];return{id:x.id,nick:x.nick,div:x.r.div,label:divLabel(x.r.div)}};
/* 사격장 멀티 봇: 랭킹전 봇 중에서 고름. 사격 실력(0~1)은 봇마다 정해져 있어 같은 이름은 늘 같은 실력. 최근 15명은 다시 안 나옴 */
const rgBotSeen=new Map(),rangeSkill=id=>{const h=crypto.createHash('md5').update('range'+id).digest();return +((h[0]+h[1])/510).toFixed(3)}; // 두 수의 평균: 보통 실력이 많고 아주 못하거나 잘하는 봇은 드묾
function rangeBot(uid){const L=rgBotSeen.get(uid)||[],P=ladder.filter(x=>!L.includes(x.id)),x=P[Math.floor(Math.random()*P.length)];if(!x)return{n:exports.botNick(uid),s:+Math.random().toFixed(3)};L.push(x.id);if(L.length>15)L.shift();if(rgBotSeen.size>3000)rgBotSeen.clear();rgBotSeen.set(uid,L);return{n:x.nick,s:rangeSkill(x.id)}}
exports.rangeBot=rangeBot;
exports.ladderResult=(id,won,oppDiv)=>rkLock(id,async()=>{const x=ladder.find(y=>y.id==id);if(!x)return;const g=await rkGet(id);if(!g)return;x.r=g.r;rkApply(x.r,won,oppDiv,false);await rkPut(id,x.r)});
// 랭킹 화면 정보
async function rankInfo(uid,cn){const x=await rkGet(uid),r=x.r,all=await rkAll(),ch=champs(all),pos=all.findIndex(y=>y.id==uid);
  return{season:seasonNow()-SEASON0+1,label:rkLabel(r,ch.has(uid)),tier:placed(r)?(ch.has(uid)?'챔피언':DIVS[r.div].n):'',lp:rkLp(r,ch.has(uid)),ser:r.ser||null,pn:r.pn||0,pw:r.pw||0,g:r.g||0,w:r.w||0,mg:cn,need:RANK_CH,last:r.last||'',pos:pos>=0?pos+1:null,
    top:all.slice(0,10).map(y=>({nick:y.nick,label:rkLabel(y.r,ch.has(y.id)),lp:rkLp(y.r,ch.has(y.id)),g:y.r.g||0,w:y.r.w||0}))}}
async function rankPeek(uid){const x=await rkGet(uid),all=await rkAll();return{div:placed(x.r)?x.r.div:null,label:rkLabel(x.r,champs(all).has(uid)),mg:x.r.mg||0}}
// ===== 일일 미션 · 출석 =====
// 미션은 하루에 난이도별 1개씩(한국 시간 0시 초기화). 매칭·랭킹전·대기실·놀이방의 유효한 판(10수 이상)만 셈. AI 대전은 제외
const dayKey=()=>new Date(Date.now()+9*3600e3).toISOString().slice(0,10);
const MISSION={
  e_aug:{tier:0,goal:1,gold:100},e_play:{tier:0,goal:1,gold:100},
  n_aug:{tier:1,goal:1,gold:200},n_play:{tier:1,goal:1,gold:200},n_char:{tier:1,goal:1,gold:200},
  h_rnd:{tier:2,goal:2,gold:300},h_aug4:{tier:2,goal:4,gold:300}};
const TIER_KEYS=[['e_aug','e_play'],['n_aug','n_play','n_char'],['h_rnd','h_aug4']],DAILY_BONUS=200,DAILY_DIA=10;
const ATTEND=[{gold:100},{gold:100},{gold:200},{gold:300},{keys:1},{gold:400},{gold:450,keys:1,dia:50}];
const dlyLoad=u=>{try{return JSON.parse(u.dly||'{}')||{}}catch{return{}}};
const ownedList=u=>[...Array(PRICE.length).keys()].filter(i=>owns(u,i));
function mkMission(k,u){const m={k,n:0,c:0};if(k=='n_char'){const l=ownedList(u);m.ch=l[Math.floor(Math.random()*l.length)]??7}return m}
function dlyToday(u){const d=dlyLoad(u),t=dayKey();if(d.d!==t){d.d=t;d.rr=0;d.bonus=0;d.m=TIER_KEYS.map(ks=>mkMission(ks[Math.floor(Math.random()*ks.length)],u))}d.att=d.att||{n:0,last:''};return d}
const dlyBadge=u=>{const d=dlyLoad(u),t=dayKey();if(d.d!==t||!d.att||d.att.last!==t)return true;return d.m.some(m=>!m.c&&m.n>=MISSION[m.k].goal)||!d.bonus&&d.m.every(m=>m.c)};
async function dlyPut(uid,d){await q('UPDATE users SET dly=$2 WHERE id=$1',[uid,JSON.stringify(d)]);for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k)}
const dlyView=d=>({day:d.d,rr:d.rr,bonus:d.bonus,bonusGold:DAILY_BONUS,bonusDia:DAILY_DIA,m:d.m.map(m=>({...m,goal:MISSION[m.k].goal,gold:MISSION[m.k].gold,tier:MISSION[m.k].tier})),att:{n:d.att.n,today:d.att.last===dayKey(),next:ATTEND[d.att.n%7],list:ATTEND}});
// 판 결과 → 미션 진행. e: {com:증강전 여부, game:놀이방 여부, won, ch, rnd:무작위 캐릭터로 들어갔는지}
exports.dailyEvent=(uid,e)=>rkLock('d'+uid,async()=>{const[u]=await q('SELECT * FROM users WHERE id=$1',[uid]);if(!u||u.role=='bot')return;const d=dlyToday(u);let ch=false;
  for(const m of d.m){if(m.c)continue;const g=MISSION[m.k].goal,inc=m.k=='e_aug'||m.k=='h_aug4'?e.com:m.k=='e_play'?e.game:m.k=='n_aug'?e.com&&e.won:m.k=='n_play'?e.game&&e.won:m.k=='n_char'?e.com&&e.won&&e.ch===m.ch:m.k=='h_rnd'?e.com&&e.won&&e.rnd:false;
    if(inc&&m.n<g){m.n++;ch=true}}
  if(ch)await dlyPut(uid,d)});
async function dailyApi(u,m){return rkLock('d'+u.id,async()=>{const[x]=await q('SELECT * FROM users WHERE id=$1',[u.id]);const d=dlyToday(x),a=m.a;let got=null;
  if(a=='dattend'){if(d.att.last===dayKey())return{err:'오늘은 이미 출석했어요.'};const r=ATTEND[d.att.n%7];d.att.n++;d.att.last=dayKey();
    if(r.gold)await q('UPDATE users SET coins=coins+$2 WHERE id=$1',[u.id,r.gold]);if(r.keys)await q('UPDATE users SET keys=keys+$2 WHERE id=$1',[u.id,r.keys]);if(r.dia)await q('UPDATE users SET dia=COALESCE(dia,0)+$2 WHERE id=$1',[u.id,r.dia]);got=r}
  else if(a=='dclaim'){if(m.i==='bonus'){if(d.bonus||!d.m.every(q=>q.c))return{err:'미션 3개를 모두 받아야 해요.'};d.bonus=1;await q('UPDATE users SET coins=coins+$2,dia=COALESCE(dia,0)+$3 WHERE id=$1',[u.id,DAILY_BONUS,DAILY_DIA]);got={gold:DAILY_BONUS,dia:DAILY_DIA}}
    else{const ms=d.m[m.i];if(!ms||ms.c||ms.n<MISSION[ms.k].goal)return{err:'아직 완료하지 않았어요.'};ms.c=1;await q('UPDATE users SET coins=coins+$2 WHERE id=$1',[u.id,MISSION[ms.k].gold]);got={gold:MISSION[ms.k].gold}}}
  else if(a=='dreroll'){const ms=d.m[m.i];if(!ms||ms.c||ms.n>=MISSION[ms.k].goal)return{err:'바꿀 수 없는 미션이에요.'};if(d.rr)return{err:'새로고침은 하루 1번이에요.'};
    const ks=TIER_KEYS[MISSION[ms.k].tier];let k=ks[Math.floor(Math.random()*ks.length)];for(let t=0;t<9&&k==ms.k&&ks.length>1;t++)k=ks[Math.floor(Math.random()*ks.length)];
    const nm=mkMission(k,x);if(k==ms.k&&k=='n_char'){const l=ownedList(x).filter(i=>i!==ms.ch);if(l.length)nm.ch=l[Math.floor(Math.random()*l.length)]}d.m[m.i]=nm;d.rr=1}
  await dlyPut(u.id,d);const[y]=await q('SELECT * FROM users WHERE id=$1',[u.id]);return{daily:dlyView(d),got,user:pub(y)}})}
// ===== 친구: 고유번호(#1234)로 신청 → 상대가 수락하면 서로 친구 (최대 100명). 친구의 프로필만 볼 수 있어요 =====
const FRIEND_MAX=100;
const fCard=x=>({tag:x.tag,nick:x.nick||'',...profOf(x,false)});
async function friendApi(me,m){const op=String(m.op||''),tag=parseInt(String(m.tag||'').replace(/^#/,''),10);
  const other=async()=>{if(!(tag>0))return null;const[x]=await q("SELECT * FROM users WHERE tag=$1 AND role<>'bot'",[tag]);return x||null};
  const cnt=async id=>+(await q("SELECT count(*) n FROM friends WHERE a=$1 AND st='ok'",[id]))[0].n;
  if(op=='list'){const ok=await q("SELECT u.* FROM friends f JOIN users u ON u.id=f.b WHERE f.a=$1 AND f.st='ok' ORDER BY f.at DESC",[me.id]);
    const inc=await q("SELECT u.* FROM friends f JOIN users u ON u.id=f.a WHERE f.b=$1 AND f.st='req' ORDER BY f.at DESC LIMIT 50",[me.id]);
    const out=await q("SELECT u.* FROM friends f JOIN users u ON u.id=f.b WHERE f.a=$1 AND f.st='req' ORDER BY f.at DESC LIMIT 50",[me.id]);
    const un=await dmsv.unread(q,me.id),ls=await dmsv.lasts(q,me.id),uo=Object.fromEntries(ok.map(x=>[x.tag,[un[x.id]||0,ls[x.id]||null]])),st=Object.fromEntries(ok.map(x=>[x.tag,pres.of(me.id,x.id,x.seen_at)]));pres.keep(me.id,ok.map(x=>[x.id,x.tag]));
    return{blk:await dmsv.blockList(q,me.id),friends:ok.map(fCard).map(x=>({un:uo[x.tag][0],lm:uo[x.tag][1],st:st[x.tag],tag:x.tag,nick:x.nick,lv:x.lv,avatar:x.avatar,tier:x.tier,fr:x.fr,ti:x.ti})),inc:inc.map(x=>({tag:x.tag,nick:x.nick||''})),out:out.map(x=>({tag:x.tag,nick:x.nick||''})),max:FRIEND_MAX}}
  const x=await other();if(!x)return{err:'그 번호의 유저를 찾지 못했어요.'};if(x.id==me.id)return{err:'나 자신은 친구로 추가할 수 없어요.'};
  const rel=async(a,b)=>(await q('SELECT st FROM friends WHERE a=$1 AND b=$2',[a,b]))[0]?.st;
  if(op=='add'){if(limited('fr'+me.id,30))return{err:'요청이 너무 많아요. 잠시 후 다시 해 주세요.'};
    if(await rel(me.id,x.id)=='ok')return{err:'이미 친구예요.'};
    if(await dmsv.blocked(q,me.id,x.id))return{err:'차단한 유저예요. 먼저 차단을 풀어 주세요.'};if(await dmsv.blocked(q,x.id,me.id))return{err:'친구 신청을 보낼 수 없는 유저예요.'};
    if(await rel(x.id,me.id)=='req')return friendApi(me,{op:'accept',tag}); // 상대가 먼저 신청했으면 바로 친구
    if(await cnt(me.id)>=FRIEND_MAX)return{err:'친구는 최대 '+FRIEND_MAX+'명까지예요.'};
    await q("INSERT INTO friends(a,b,st,at) VALUES($1,$2,'req',$3) ON CONFLICT (a,b) DO NOTHING",[me.id,x.id,Date.now()]);dmsv.forget(me.id,x.id);return{msg:(x.nick||'')+'님에게 친구 신청을 보냈어요.'}}
  if(op=='accept'){if(await rel(x.id,me.id)!='req')return{err:'받은 친구 신청이 없어요.'};
    if(await cnt(me.id)>=FRIEND_MAX||await cnt(x.id)>=FRIEND_MAX)return{err:'친구는 최대 '+FRIEND_MAX+'명까지예요.'};
    const t=Date.now();await q("DELETE FROM friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)",[me.id,x.id]);await q("INSERT INTO friends(a,b,st,at) VALUES($1,$2,'ok',$3),($2,$1,'ok',$3)",[me.id,x.id,t]);dmsv.forget(me.id,x.id);return{msg:(x.nick||'')+'님과 친구가 됐어요.'}}
  if(op=='decline'||op=='cancel'){await q("DELETE FROM friends WHERE st='req' AND ((a=$1 AND b=$2) OR (a=$2 AND b=$1))",[me.id,x.id]);dmsv.forget(me.id,x.id);return{msg:op=='cancel'?'신청을 취소했어요.':'신청을 거절했어요.'}}
  if(op=='remove'){await q("DELETE FROM friends WHERE (a=$1 AND b=$2) OR (a=$2 AND b=$1)",[me.id,x.id]);dmsv.forget(me.id,x.id);return{msg:'친구를 삭제했어요.'}}
  if(op=='view'){if(await rel(me.id,x.id)!='ok')return{err:'친구만 프로필을 볼 수 있어요.'};return{prof:fCard(x)}}
  return{err:'알 수 없는 요청이에요.'}}
// ===== 룬: 하나만 장착. 상점에서 구매(영구) =====
/* 큐비(38): 초록별 청소부 엔딩이 기록된 사람에게 줌. id 가 없으면 아직 못 받은 사람 모두 (서버가 켜질 때). 이미 있으면 아무 일 없음 */
const qubiGift=async id=>{if(!relOK('char',38))return 0;let n=0;for(const u of await q('SELECT u.* FROM users u JOIN grn_saves g ON g.uid=u.id WHERE g.done>0'+(id?' AND u.id=$1':''),id?[id]:[])){if(owns(u,38))continue;n+=(await q("UPDATE users SET chars=$2 WHERE id=$1 AND COALESCE(chars,'')=$3 RETURNING id",[u.id,[...list(u),38].join(','),u.chars||''])).length}if(n&&!id)console.log('큐비 지급',n);return n};exports.qubiGift=qubiGift;
/* 돌파가 열리면 뒤틀린 룬은 없어짐: 가진 사람에게 산 값(12000골드)을 1번 돌려주고 룬을 지움. 서버가 켜질 때마다 불러도 룬이 없으면 아무 일 없음 */
const twistBack=async()=>{let n=0;for(const u of await q("SELECT id,runes FROM users WHERE runes LIKE '%\"twist\"%'",[])){const l=runeList(u).filter(x=>x!='twist'),r=await q("UPDATE users SET runes=$2,coins=coins+$3,rune=CASE WHEN rune='twist' THEN NULL ELSE rune END WHERE id=$1 AND runes=$4 RETURNING id",[u.id,JSON.stringify(l),RUNE_PRICE.twist,u.runes]);n+=r.length}if(n)console.log('뒤틀린 룬 환불',n)};exports.twistBack=twistBack;
const RUNE_PRICE={guard:5000,dash:5000,wall:6000,pion:6000,swap:7000,venge:7000,streak:8000,legacy:8000,gold:9000,learn:10000,rich:12000,comeback:12000,twist:12000,dia:15000};
const runeList=u=>{try{return JSON.parse(u.runes||'[]')}catch{return[]}};
exports.RUNE_IDS=Object.keys(RUNE_PRICE);
exports.runePick=()=>{const l=exports.RUNE_IDS.filter(k=>k!='twist'&&relOK('rune',k));return l[Math.floor(Math.random()*l.length)]};
// ===== 레벨·경험치: 1~99레벨. 1→2 150, 2→3 400, 이후 레벨마다 +3 (79→80 631), 80부터는 레벨마다 2500 =====
const XP_NEED=L=>L<=1?150:L==2?400:L<80?400+(L-2)*3:2500;
const lvOf=xp=>{let L=1;xp=Math.max(0,+xp||0);while(L<99&&xp>=XP_NEED(L)){xp-=XP_NEED(L);L++}return L};
const lvInfo=xp=>{let L=1,x=Math.max(0,+xp||0);while(L<99&&x>=XP_NEED(L)){x-=XP_NEED(L);L++}return{lv:L,cur:L>=99?0:x,need:L>=99?0:XP_NEED(L),xp:+xp||0}};
exports.lvOf=lvOf;
// 모드별 경험치 (승/패): 랭킹 70/20, 매칭 50/5, 보스 30/5, AI 난이도별 5~40/5, 무작위 대전 20/5, 놀이방·사용자 설정 10/10, 던전 0
const XP={rank:[70,20],match:[50,5],boss:[30,5],mix:[20,5],play:[10,10],custom:[10,10]},XP_AI=[5,10,20,30,40];
exports.XP=XP;
exports.giveXp=async(uid,n)=>{n=Math.floor(+n||0);if(n<=0)return;await q("UPDATE users SET xp=COALESCE(xp,0)+CASE WHEN rune='learn' THEN round($2::numeric*1.3)::int ELSE $2::int END WHERE id=$1 AND role<>'bot'",[uid,n]);for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k)};
// 게임 보상 지급: 부자 룬 +30%, 연승 룬은 3연승부터 승리 시 +300. 연승 기록(ws)도 여기서 갱신
exports.gameReward=async(uid,base,won)=>{const[u]=await q('SELECT rune,ws FROM users WHERE id=$1',[uid]);if(!u)return 0;const ws=won?(u.ws||0)+1:0;let n=base;
  if(n>0&&u.rune=='rich')n=Math.round(n*1.3);if(won&&u.rune=='streak'&&ws>=3)n+=300;
  await q('UPDATE users SET coins=coins+$2,ws=$3 WHERE id=$1',[uid,n,ws]);for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k);return n};
let started;
const ready=()=>started||(started=setup().catch(e=>{started=null;throw e}));
if(db){ready().then(rollover).then(ladderInit).catch(e=>console.error('DB 준비 실패',e.message));setInterval(()=>ready().then(rollover).then(ladderTick).catch(e=>console.error('시즌·래더 처리 실패',e.message)),60000)}

const list=u=>u.chars?u.chars.split(',').map(Number):[];
// 던전 룬 가격(크리스탈)·크리스탈 교환 비율. 도감 키는 짧은 영문만 받음
const RG_RUNE_PRICE={hp:6,guard:3,awake:10,mend:6,counter:5,loot:4,luck:7,dash:8},XTAL_DIA=50;
const rgDexMerge=(old,d)=>{const o={seen:{},kill:{},got:{},...old},ok=k=>/^[a-zA-Z0-9]{1,12}$/.test(k);if(!d||typeof d!='object')return o;
  for(const[k,v]of Object.entries(d.seen||{}).slice(0,40))if(ok(k)){const f=Math.max(1,Math.min(20,Math.floor(+v||1)));o.seen[k]=o.seen[k]?Math.min(o.seen[k],f):f}
  for(const[k,v]of Object.entries(d.kill||{}).slice(0,40))if(ok(k))o.kill[k]=(o.kill[k]||0)+Math.max(0,Math.min(300,Math.floor(+v||0)));
  for(const k of Object.keys(d.got||{}).slice(0,40))if(ok(k))o.got[k]=1;return o};
const TIX_NO=[7,8,9,10,22,26,27,28,29,30,31,32,33,34,35,36,37,38,39,40,11]; // 개방권으로 못 여는 캐릭터: 무료(라라)·한정판·용사
const lidOf=u=>u.lid||u.id;
/* 다른 사람이 쓰고 있거나 잠긴 아이디인지 (me: 나 자신은 빼고) */
const lidTaken=async(id,me)=>id==gmId||(await q('SELECT 1 FROM users WHERE (id=$1 OR lid=$1) AND id<>$2',[id,me])).length>0||(await q('SELECT 1 FROM lid_old WHERE id=$1 AND uid<>$2 AND until>$3',[id,me,Date.now()])).length>0;
let lidLock=Promise.resolve();const lidRun=f=>{const p=lidLock.then(f,f);lidLock=p.catch(()=>{});return p};
/* 비밀번호·아이디가 바뀌었을 때: keep 말고 다른 로그인은 모두 풀기 */
const dropSess=async(uid,keep)=>{await q('DELETE FROM sessions WHERE uid=$1 AND token<>$2',[uid,keep||'']);for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k)};
const LID_MS=30*864e5;
const pub=u=>({mch:u.mainch==null?null:+u.mainch,id:lidOf(u),lidAt:+u.lid_at||0,tmp:!!u.tmp_pw,hideOn:!!u.hide_on,watOff:!!u.wat_off,ctix:u.ch_tix||0,tixNo:TIX_NO,tut:u.tut||0,tutGot:!!u.tut_got,xtal:u.xtal||0,xtalDia:XTAL_DIA,rgRunes:jsonL(u.rgrunes),rgRunePrice:RG_RUNE_PRICE,rgDex:jsonO(u.rgdex),rgBest:u.rgbest||0,srBest:u.srbest||0,srWin:!!u.srwin,runes:runeList(u),rune:u.rune||'',runePrice:RUNE_PRICE,tag:u.tag||null,daily:dlyBadge(u),nick:u.nick||'',nfree:u.nick_free!==false,ntix:u.nick_tix||0,role:u.role,coins:u.coins,chars:list(u),all:BETA||u.role=='gm',streak:u.streak||0,...pullsv.view(u),banned:u.banned,reason:u.reason,keys:u.keys||0,rel:relMs,dia:u.dia||0,skins:jsonL(u.skins),skinOn:jsonO(u.skinon),skinPrice:Object.fromEntries(Object.entries(SKINS).map(([k,v])=>[k,v.price])),...profOf(u,true)});
// 프로필 (친구에게 보여 주는 정보 포함). mine=true면 내 경험치 숫자까지
/* 얼굴 액자를 안 고른 사람은 지금 쓰는 캐릭터(장착한 스킨)로, 아직 모르면 라라로 보임 */
const faceOf=u=>{const i=u.mainch==null?7:+u.mainch,k=jsonO(u.skinon)[i];return k&&SKINS[k]&&SKINS[k].ch===i?k:'c'+i};
function profOf(u,mine){const r=rkLoad(u),s=seasonNow(),tier=r.s===s&&placed(r)?{label:divLabel(r.div),lp:r.lp||0}:r.s===s?{label:'',place:r.pn||0}:{label:''},L=lvInfo(u.xp);
  return{lv:L.lv,...(mine?{xpCur:L.cur,xpNeed:L.need}:{}),xpPct:L.need?Math.floor(L.cur/L.need*100):100,bio:String(u.bio||''),avatar:String(u.avatar||'')||(mine?'':faceOf(u)),showcase:jsonL(u.showcase).filter(i=>Number.isInteger(i)).slice(0,5),tier,fr:pullsv.cosOf(u).fr,ti:pullsv.cosOf(u).ti}}
const jsonL=t=>{try{const v=JSON.parse(t||'[]');return Array.isArray(v)?v:[]}catch{return[]}},jsonO=t=>{try{const v=JSON.parse(t||'{}');return v&&typeof v=='object'&&!Array.isArray(v)?v:{}}catch{return{}}};exports.skinOn=u=>jsonO(u.skinon);
const owns=(u,ch)=>BETA||u.role=='gm'||ch==7||list(u).includes(ch);
function limited(key,max){const now=Date.now();let t=tries.get(key);if(!t||t.until<now)tries.set(key,t={n:0,until:now+300000});return ++t.n>max}

const NICK_PRICE=5000;
// 계정 고유번호: 바뀌지 않는 #1234. 4자리가 다 차면 5자리부터
const tags=new Set();
async function giveTag(uid){for(let k=0;k<50;k++){const big=tags.size>=8000,t=big?10000+Math.floor(Math.random()*90000):1000+Math.floor(Math.random()*9000);if(tags.has(t))continue;try{const r=await q('UPDATE users SET tag=$2 WHERE id=$1 AND tag IS NULL RETURNING id',[uid,t]);tags.add(t);return r.length?t:null}catch(e){if(e.code=='23505'){tags.add(t);continue}throw e}}return null}
async function randNick(uid){const n=exports.botNick(uid);await q('UPDATE users SET nick=$2 WHERE id=$1 AND nick IS NULL',[uid,n]);nicks.add(n.toLowerCase());return n}
// 닉네임 바꾸기. gm이면 무료, 아니면 첫 1회 무료 → 그다음부터 변경권 1장
async function setNick(uid,n,old,gm,isGM,gold){
  const bad=nickBad(n,isGM);if(bad)return bad;
  if(old&&old==n)return'지금 닉네임과 같아요.';
  try{if(gold){const g=await q('UPDATE users SET nick=$2,nick_pick=true,coins=coins-$3 WHERE id=$1 AND NOT nick_free AND nick_tix<1 AND coins>=$3 RETURNING id',[uid,n,NICK_PRICE]);if(!g.length)return'골드가 부족해요.'}
   else{const r=await q(gm?'UPDATE users SET nick=$2,nick_pick=true WHERE id=$1 RETURNING id':'UPDATE users SET nick=$2,nick_pick=true,nick_tix=nick_tix-(CASE WHEN nick_free THEN 0 ELSE 1 END),nick_free=false WHERE id=$1 AND (nick_free OR nick_tix>=1) RETURNING id',[uid,n]);if(!r.length)return gm?'없는 계정이에요.':'닉네임 변경권이 필요해요.'}}
  catch(e){return e.code=='23505'?'이미 있는 닉네임이에요.':'저장하지 못했어요.'}
  nicks.add(n.toLowerCase());
  for(const[k,c]of cache)if(c.u.id==uid)cache.delete(k);
  return'';
}
// 우편 보내기: 제목·내용·선물(골드/열쇠/캐릭터/룬)·보관 기간(일·시·분)
async function mailSend(u,uid,m){
  const title=String(m.title||'').trim().slice(0,40),body=String(m.body||'').trim().slice(0,500);
  if(!title)return{err:'우편 제목을 입력해 주세요.'};
  const d=Math.max(0,Math.floor(+m.d||0)),h=Math.max(0,Math.floor(+m.h||0)),mi=Math.max(0,Math.floor(+m.mi||0)),ms=((d*24+h)*60+mi)*60000;
  if(!ms)return{err:'보관 기간을 1분 이상으로 정해 주세요.'};if(ms>365*864e5)return{err:'보관 기간은 365일까지예요.'};
  const g=m.gift||{},gift={};
  const n=Math.floor(+g.coins||0);if(n){if(n<0||n>1000000)return{err:'골드는 1~1,000,000 사이로 입력해 주세요.'};gift.coins=n}
  const k=Math.floor(+g.keys||0);if(k){if(k<0||k>1000)return{err:'열쇠는 1~1,000 사이로 입력해 주세요.'};gift.keys=k}
  const dm=Math.floor(+g.dia||0);if(dm){if(dm<0||dm>100000)return{err:'다이아는 1~100,000 사이로 입력해 주세요.'};gift.dia=dm}
  for(const[k,nm]of[['tks','상시 뽑기권'],['tkp','픽업 뽑기권'],['tkl','한정 뽑기권'],['mile','마일리지'],['ctix','캐릭터 개방권'],['t3','3성 확정 티켓'],['bjk','사신의 부적']]){const v=Math.floor(+g[k]||0);if(v){if(v<0||v>1000)return{err:nm+'은(는) 1~1,000 사이로 입력해 주세요.'};gift[k]=v}}
  if(g.char!=null&&g.char!==''){const c=+g.char;if(!Number.isInteger(c)||c<0||c>=PRICE.length)return{err:'잘못된 캐릭터예요.'};gift.char=c}
  if(g.rune){if(!RUNE_PRICE[g.rune])return{err:'없는 룬이에요.'};gift.rune=String(g.rune)}
  const id=Date.now().toString(36)+Math.random().toString(36).slice(2,8),at=Date.now();
  await q('INSERT INTO mails(id,uid,at,until,title,body,gift) VALUES($1,$2,$3,$4,$5,$6,$7)',[id,uid,at,at+ms,title,body,JSON.stringify(gift)]);
  await q('INSERT INTO gm_logs(at,gm,target,act,val) VALUES($1,$2,$3,$4,$5)',[at,u.id,uid=='*'?'전체':uid,'mail',title]);
  q('DELETE FROM mails WHERE until<$1',[at-86400000]).catch(()=>{});
  return{msg:(uid=='*'?'전체':uid)+'에게 우편을 보냈어요.',mails:await q('SELECT * FROM mails WHERE until>$1 ORDER BY at DESC LIMIT 30',[at])};
}
async function mailList(uid){const now=Date.now(),got=new Set((await q('SELECT mid FROM mail_got WHERE uid=$1',[uid])).map(r=>r.mid));
  return(await q("SELECT * FROM mails WHERE (uid=$1 OR uid='*') AND until>$2 ORDER BY at DESC",[uid,now])).filter(r=>!got.has(r.id)).map(r=>({id:r.id,at:+r.at,until:+r.until,title:r.title,body:r.body,gift:(()=>{try{return JSON.parse(r.gift||'{}')}catch{return{}}})(),all:r.uid=='*'}))}
async function mailTake(uid,id){const[r]=await q("SELECT * FROM mails WHERE id=$1 AND (uid=$2 OR uid='*') AND until>$3",[id,uid,Date.now()]);if(!r)return'없거나 기간이 지난 우편이에요.';
  if(!(await q('INSERT INTO mail_got(mid,uid) VALUES($1,$2) ON CONFLICT DO NOTHING RETURNING mid',[id,uid])).length)return'이미 받은 우편이에요.';
  let g={};try{g=JSON.parse(r.gift||'{}')}catch{}const[u]=await q('SELECT * FROM users WHERE id=$1',[uid]);
  if(g.coins)await q('UPDATE users SET coins=coins+$2 WHERE id=$1',[uid,g.coins]);
  if(g.keys)await q('UPDATE users SET keys=keys+$2 WHERE id=$1',[uid,g.keys]);
  if(g.dia)await q('UPDATE users SET dia=COALESCE(dia,0)+$2 WHERE id=$1',[uid,g.dia]);
  for(const[k,col]of[['tks','tk_s'],['tkp','tk_p'],['tkl','tk_l'],['mile','mile'],['ctix','ch_tix'],['t3','tix3'],['bjk','bujuk']])if(g[k])await q('UPDATE users SET '+col+'='+col+'+$2 WHERE id=$1',[uid,g[k]]);
  if(g.char!=null)await q('UPDATE users SET chars=$2 WHERE id=$1',[uid,[...new Set([...list(u),g.char])].join(',')]);
  if(g.rune)await q('UPDATE users SET runes=$2 WHERE id=$1',[uid,JSON.stringify([...new Set([...runeList(u),g.rune])])]);
  return''}
async function gm(u,m,kick){
  if(m.op=='online')return{online:pres.online(5)};
  if(m.op=='logs')return{logs:await q('SELECT * FROM gm_logs ORDER BY at DESC LIMIT 20')};
  if(m.op=='reload'){if(limited('reload',6))return{err:'너무 자주 눌렀어요. 5분 뒤에 다시 해 주세요.'};await live.force(q);await q('INSERT INTO gm_logs(at,gm,target,act,val) VALUES($1,$2,$3,$4,$5)',[Date.now(),u.id,'전체','reload','']);return{online:pres.online(5),msg:'새로고침 신호를 보냈어요. 게임 중인 사람은 판이 끝나면 바뀌어요.'}}
  if(m.op=='mails')return{mails:await q('SELECT * FROM mails WHERE until>$1 ORDER BY at DESC LIMIT 30',[Date.now()])};
  if(m.op=='maildel'){await q('DELETE FROM mails WHERE id=$1',[String(m.val||'')]);return{mails:await q('SELECT * FROM mails WHERE until>$1 ORDER BY at DESC LIMIT 30',[Date.now()]),msg:'우편을 회수했어요.'}}
  if(m.op=='reports')return{reports:await dmsv.reports(q)};
  if(m.op=='repdel'){await dmsv.repDel(q,m.val);return{reports:await dmsv.reports(q),msg:'신고를 지웠어요.'}}
  const raw=String(m.target||'').trim();
  if(m.op=='mail'&&raw=='*')return mailSend(u,'*',m);
  const tg=/#\s*(\d{1,6})$/.exec(raw);
  const x=tg?(await q('SELECT * FROM users WHERE tag=$1',[+tg[1]]))[0]:(await q('SELECT * FROM users WHERE COALESCE(lid,id)=$1',[raw.toLowerCase()]))[0];
  if(!x)return{err:'없는 계정이에요.'};
  const t=x.id,find=async()=>(await q('SELECT * FROM users WHERE id=$1',[t]))[0];
  if(m.op=='mail')return mailSend(u,t,m);
  let val='',temp='';
  if(m.op=='temppw'){ // 임시 비밀번호: GM 화면에 한 번만 보여 주고, 기록에는 안 남김
    if(x.role=='gm')return{err:'GM 비밀번호는 Render에서 바꿔 주세요.'};if(x.role=='bot')return{err:'봇 계정이에요.'};
    const A='abcdefghjkmnpqrstuvwxyz23456789';temp=[...crypto.randomBytes(10)].map(b=>A[b%A.length]).join('');
    await q('UPDATE users SET pass=$2,tmp_pw=true WHERE id=$1',[t,await hash(temp)]);await dropSess(t);kick(t);
  }else if(m.op=='coins'){
    const n=Number(m.val);
    if(!Number.isInteger(n)||!n||Math.abs(n)>1000000)return{err:'골드는 1~1,000,000 사이의 정수로 입력해 주세요(회수는 음수).'};
    val=n;await q('UPDATE users SET coins=$2 WHERE id=$1',[t,Math.max(0,x.coins+n)]);
  }else if(m.op=='keys'){
    const n=Number(m.val);
    if(!Number.isInteger(n)||!n||Math.abs(n)>1000)return{err:'열쇠는 1~1,000 사이의 정수로 입력해 주세요(회수는 음수).'};
    val=n;await q('UPDATE users SET keys=$2 WHERE id=$1',[t,Math.max(0,(x.keys||0)+n)]);
  }else if(m.op=='bjk'){
    const n=Number(m.val);
    if(!Number.isInteger(n)||!n||Math.abs(n)>1000)return{err:'부적은 1~1,000 사이의 정수로 입력해 주세요(회수는 음수).'};
    val=n;await q('UPDATE users SET bujuk=$2 WHERE id=$1',[t,Math.max(0,(x.bujuk||0)+n)]);
  }else if(m.op=='ctix'||m.op=='t3'){ // 캐릭터 개방권(1·2성) / 3성 확정 티켓
    const n=Number(m.val),[col,nm]=m.op=='ctix'?['ch_tix','개방권은']:['tix3','3성 티켓은'];
    if(!Number.isInteger(n)||!n||Math.abs(n)>1000)return{err:nm+' 1~1,000 사이의 정수로 입력해 주세요(회수는 음수).'};
    val=n;await q('UPDATE users SET '+col+'=GREATEST(0,COALESCE('+col+',0)+$2) WHERE id=$1',[t,n]);
  }else if(m.op=='char'){
    const n=Number(m.val);
    if(!Number.isInteger(n)||n<0||n>=PRICE.length)return{err:'잘못된 캐릭터예요.'};
    val=n;await q('UPDATE users SET chars=$2 WHERE id=$1',[t,[...new Set([...list(x),n])].join(',')]);
  }else if(m.op=='ban'||m.op=='unban'){
    const ban=m.op=='ban';
    if(ban&&x.role=='gm')return{err:'GM 계정은 정지할 수 없어요.'};
    val=ban?String(m.reason||'').slice(0,80):'';
    await q('UPDATE users SET banned=$2,reason=$3 WHERE id=$1',[t,ban,val]);
    if(ban){await q('DELETE FROM sessions WHERE uid=$1',[t]);kick(t)}
  }else if(m.op=='rune'){
    const id=String(m.val||'');if(!RUNE_PRICE[id])return{err:'없는 룬이에요.'};
    val=id;await q('UPDATE users SET runes=$2 WHERE id=$1',[t,JSON.stringify([...new Set([...runeList(x),id])])]);
  }else if(m.op=='nick'){
    val=String(m.val||'').trim();const e=await setNick(t,val,x.nick,true,x.role=='gm');if(e)return{err:e};
  }else if(m.op!='info')return{err:'잘못된 요청이에요.'};
  for(const[k,c]of cache)if(c.u.id==t)cache.delete(k);
  if(m.op!='info')await q('INSERT INTO gm_logs(at,gm,target,act,val) VALUES($1,$2,$3,$4,$5)',[Date.now(),u.id,lidOf(x),m.op,String(val)]);
  return{target:pub(await find()),msg:m.op=='info'?'':'처리했어요.',...(temp?{temp}:{})};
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
      const hp=await hash(pw),made=await lidRun(async()=>await lidTaken(id,'')?[]:q('INSERT INTO users(id,pass) VALUES($1,$2) ON CONFLICT (id) DO NOTHING RETURNING id',[id,hp]));
      if(!made.length)return{err:'이미 있는 아이디예요.'};
      await q('UPDATE users SET tk_s=$2 WHERE id=$1',[id,pullsv.T.GIFT]); // 가입 선물
    }
    let[u]=await q('SELECT * FROM users WHERE COALESCE(lid,id)=$1',[id]);const uid=u?.id;
    if(!u||a=='login'&&!await verify(pw,u.pass))return{err:'아이디 또는 비밀번호가 맞지 않아요.'};
    if(!u.nick){await randNick(uid);[u]=await q('SELECT * FROM users WHERE id=$1',[uid])}
    if(!u.tag){await giveTag(uid);[u]=await q('SELECT * FROM users WHERE id=$1',[uid])}
    if(u.banned)return{err:'정지된 계정이에요. '+u.reason};
    const token=crypto.randomBytes(32).toString('hex');
    await q('INSERT INTO sessions(token,uid,expires) VALUES($1,$2,$3)',[sha(token),uid,Date.now()+30*864e5]);
    return{token,user:pub(u)};
  }
  if(a=='ranktop'){ // 공개 순위표 (베타 계정 랭킹전용): 상위 10명, 내 점수의 순위, 근처 래더 봇
    const all=await rkAll(),ch=champs(all),sc=Number(m.score),dv=m.div==null?null:Number(m.div);
    return{top:all.slice(0,10).map(y=>({nick:y.nick,label:rkLabel(y.r,ch.has(y.id)),lp:rkLp(y.r,ch.has(y.id)),g:y.r.g||0,w:y.r.w||0})),pos:Number.isFinite(sc)&&sc>=0?all.filter(y=>scoreOf(y.r)>sc||scoreOf(y.r)==sc&&dv!=null&&y.r.div>dv).length+1:null,champMin:(()=>{const l=all.filter(x=>ch.has(x.id));return l.length>=100?scoreOf(l[l.length-1].r):null})(),bot:exports.ladderPick(Number.isFinite(dv)?dv:null),season:seasonNow()-SEASON0+1}}
  const key=sha(String(m.token||''));
  if(a=='logout'){const o=cache.get(key);if(o)pres.off(o.u.id).catch(()=>{});cache.delete(key);await q('DELETE FROM sessions WHERE token=$1',[key]);return{}}
  let c=cache.get(key);
  if(a=='here'&&c&&c.until>Date.now()-6e5){pres.touch(c.u.id,m,{nick:c.u.nick,tag:c.u.tag,gm:c.u.role=="gm"});return{ok:1,w:watchsv.beat(c.u.id)}} // 접속 상태: 최근에 확인한 로그인이면 DB를 안 읽음
  if(!c||c.until<Date.now()||a=='me'||a=='gm'){
    const[s]=await q('SELECT uid FROM sessions WHERE token=$1 AND expires>$2',[key,Date.now()]);
    const u=s&&(await q('SELECT * FROM users WHERE id=$1',[s.uid]))[0];
    if(!u||u.banned){cache.delete(key);return{logout:true,err:u?'정지된 계정이에요. '+u.reason:'다시 로그인해 주세요.'}}
    cache.set(key,c={u,until:Date.now()+30000});
  }
  if(a=='here'){pres.touch(c.u.id,m,{nick:c.u.nick,tag:c.u.tag,gm:c.u.role=="gm"});return{ok:1,w:watchsv.beat(c.u.id)}}
  if(a=='fwpush')return watchsv.push(c.u.id,m);
  if(a=='fw')return watchsv.api(c.u,m);
  if(a=='fwoff'){await watchsv.set(c.u.id,!!m.v);for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='onhide'){await pres.hide(c.u.id,!!m.v);for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='me')return{user:{...pub(c.u),mailN:(await mailList(c.u.id).catch(()=>[])).length,frq:await dmsv.requests(q,c.u.id).catch(()=>0),dmN:dmsv.total(await dmsv.unread(q,c.u.id).catch(()=>({})))}};
  if(a=='mail'){const uid=c.u.id;
    if(m.op=='take'||m.op=='all'){const ids=m.op=='all'?(await mailList(uid)).map(x=>x.id):[String(m.id||'')];let err='';for(const id of ids){const e=await mailTake(uid,id);if(e&&m.op=='take')err=e}
      for(const[k,cc]of cache)if(cc.u.id==uid)cache.delete(k);const[u]=await q('SELECT * FROM users WHERE id=$1',[uid]);const l=await mailList(uid);return{err:err||undefined,mails:l,user:{...pub(u),mailN:l.length}}}
    return{mails:await mailList(uid)}}
  if(a=='nick'){ // 첫 변경 무료, 이후 변경권 1장 (GM은 항상 무료)
    if(limited('nick'+c.u.id,30))return{err:'시도가 너무 많아요. 5분 뒤에 다시 해 주세요.'};
    const u=(await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0],e=await setNick(c.u.id,String(m.nick||'').trim(),u.nick,u.role=='gm',u.role=='gm',u.role!='gm'&&!!m.gold&&u.nick_free===false&&!(u.nick_tix>0));if(e)return{err:e};
    return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
  }
  if(a=='buynick'){ // 닉네임 변경권 5000골드
    const done=await q('UPDATE users SET coins=coins-$2,nick_tix=nick_tix+1 WHERE id=$1 AND coins>=$2 RETURNING id',[c.u.id,NICK_PRICE]);
    if(!done.length)return{err:'골드가 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);
    return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
  }
  if(a=='tut'){ // 튜토리얼 단계 기록. 5단계를 끝내면 캐릭터 개방권 1장 (계정당 1번)
    const k=Number(m.k),id=c.u.id;if(!Number.isInteger(k)||k<1||k>5)return{err:'잘못된 단계예요.'};
    if(limited('tut'+id,60))return{err:'시도가 너무 많아요. 5분 뒤에 다시 해 주세요.'};
    let got=0;
    if(k==5){const[u]=await q('SELECT tut,tut_at,tut_got FROM users WHERE id=$1',[id]);
      if(!u.tut_got&&!(u.tut&8))return{err:'4단계(증강)를 먼저 마쳐 주세요.'};if(!u.tut_got&&Date.now()-Number(u.tut_at)<10000)return{err:'잠시 후 다시 눌러 주세요.'};
      got=(await q('UPDATE users SET tut=tut|16,tut_got=true,ch_tix=ch_tix+1 WHERE id=$1 AND NOT tut_got RETURNING id',[id])).length}
    else await q('UPDATE users SET tut_at=CASE WHEN $2=8 AND (tut&8)=0 THEN $3::bigint ELSE tut_at END,tut=tut|$2::int WHERE id=$1',[id,1<<k-1,Date.now()]);
    for(const[x,y]of cache)if(y.u.id==id)cache.delete(x);
    return{got,user:pub((await q('SELECT * FROM users WHERE id=$1',[id]))[0])};
  }
  if(a=='buy'){
    const i=Number(m.item),id=c.u.id;
    if(!Number.isInteger(i)||!(PRICE[i]>0))return{err:'살 수 없는 캐릭터예요.'};
    if(!relOK('char',i)&&c.u.role!='gm')return{err:'아직 출시 전인 캐릭터예요.'};
    if(buying.has(id))return{err:'구매를 처리하고 있어요.'};
    buying.add(id);
    try{
      const find=async()=>(await q('SELECT * FROM users WHERE id=$1',[id]))[0],u=await find();
      if(owns(u,i))return{err:'이미 보유한 캐릭터예요.'};
      if(m.tix){if(TIX_NO.includes(i))return{err:'개방권으로 얻을 수 없는 캐릭터예요.'};
        const ok=await q('UPDATE users SET ch_tix=ch_tix-1,chars=$2 WHERE id=$1 AND ch_tix>=1 RETURNING id',[id,[...list(u),i].join(',')]);
        if(!ok.length)return{err:'캐릭터 개방권이 없어요.'};
        for(const[k,x]of cache)if(x.u.id==id)cache.delete(k);
        return{user:pub(await find())}}
      return{err:'이제 캐릭터는 뽑기로 얻어요. 화면을 새로 고쳐 주세요.'};
    }finally{buying.delete(id)}
  }
  if(a=='bseen'){ // 보스의 막바지를 처음 봄 → 보스 설명서의 ??? 가 열림
    const k=String(m.k||'');if(k!='c'&&k!='s')return{err:'잘못된 요청이에요.'};
    await q('UPDATE users SET bseen=bseen||$2 WHERE id=$1 AND position($2 in bseen)=0',[c.u.id,k]);
    for(const[x,y]of cache)if(y.u.id==c.u.id)cache.delete(x);
    return{ok:1};
  }
  if(a=='buykey'){ // 별의 열쇠·사신의 부적(it:'bj'): 1개 12000, 5개 49000, 10개 89000
    const n=Number(m.n),price=KEY_PRICE[n],bj=m.it=='bj',col=bj?'bujuk':'keys';
    if(!price||bj&&!sasOpen(c.u))return{err:'잘못된 상품이에요.'};
    const done=await q('UPDATE users SET coins=coins-$2,'+col+'='+col+'+$3 WHERE id=$1 AND coins>=$2 RETURNING id',[c.u.id,price,n]);
    if(!done.length)return{err:'골드가 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);
    return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
  }
  if(a=='bossstart'){ // 열쇠 1개 소모 (GM은 무제한, 기간 제한 없음)
    const gm=c.u.role=='gm',sas=m.b=='sas',col=sas?'bujuk':'keys';if(sas&&!sasOpen(c.u))return{err:'아직 열리지 않은 보스예요.'};
    if(!gm&&!(await q('UPDATE users SET '+col+'='+col+'-1 WHERE id=$1 AND '+col+'>=1 RETURNING id',[c.u.id])).length)return{err:sas?'사신의 부적이 부족해요.':'별의 열쇠가 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);
    const ticket=crypto.randomBytes(12).toString('hex');await q('UPDATE users SET boss_tk=$2 WHERE id=$1',[c.u.id,ticket+'|'+Date.now()+(sas?'|sas':'')]);
    return{ticket,user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
  }
  if(a=='bossend'){ // 결과: win·lose·draw·flee(기권). mv: 1수라도 뒀는지. 같은 표로 다시 물으면 처음 결과를 그대로 알려 줌
    const t=String(m.ticket||''),res=['win','lose','draw','flee'].includes(m.result)?m.result:'',key=c.u.id+'|'+t;
    let p=bossPaid.get(key);
    if(!p){const x=res&&await pullsv.bossPay(q,c.u.id,t,res,!!m.mv);
      if(!x)p=bossPaid.get(key);
      else{const{at,...pay}=x;p=pay;bossPaid.set(key,p);if(bossPaid.size>300)bossPaid.delete(bossPaid.keys().next().value);
        if(res!='flee'&&Date.now()-at>=MIN_SEC*1000)await exports.giveXp(c.u.id,XP.boss[res=='win'?0:1])} // 경험치
      for(const[k,z]of cache)if(z.u.id==c.u.id)cache.delete(k)}
    if(!p)return{dia:0,none:1};
    return{...p,user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
  }
  if(a=='botend'){ // 매칭 대기 봇전: 매칭전과 같은 보상(승 300, 패 30)과 연승
    const g=botGames.get(c.u.id);
    if(!g||g.ticket!==m.ticket)return{reward:0};
    botGames.delete(c.u.id);
    const valid=m.ply>10&&Date.now()-g.at>=MIN_SEC*1000,won=m.result=='win';
    if(valid&&['win','lose','resign'].includes(m.result))exports.dailyEvent(c.u.id,{com:!!g.com&&!g.game,game:!!g.game,won,ch:g.ch,rnd:!!g.rnd}).catch(()=>{});
    let rank;if(g.rank){if(m.result!='draw'){const myDiv=(await rankPeek(c.u.id)).div;rank=await exports.rankResult(c.u.id,won,g.rank.bdiv,m.result=='leave');if(g.rank.bot)exports.ladderResult(g.rank.bot,!won,myDiv).catch(()=>{})}}else await exports.countGame(c.u.id);
    if(valid&&['win','lose'].includes(m.result)){const k=g.rank?'rank':g.game?'play':g.mix?'mix':'match';await exports.giveXp(c.u.id,XP[k][won?0:1])} // 경험치
    if(g.game){if(g.game=='chess'&&(!won||valid))await exports.streak(c.u.id,won,false);return{reward:0}} // 놀이방: 보상 없음
    if(!won||valid)await exports.streak(c.u.id,won,g.com);
    if(!valid||!['win','lose'].includes(m.result))return{reward:0,rank};
    const n=await exports.gameReward(c.u.id,won?300:30,won);return{reward:n,rank};
  }
  if(a=='duo'){ // 2대2 친구 방: duomp.js. 끝까지 하면 이졸라(36)
    duomp.onEnd??=async id=>{const u=(await q('SELECT * FROM users WHERE id=$1',[id]))[0];if(!u||owns(u,36)||!relOK('char',36)&&u.role!='gm')return false;await q('UPDATE users SET chars=$2 WHERE id=$1',[id,[...list(u),36].join(',')]);return true};
    if(!relOK('mode','duo')&&c.u.role!='gm')return{err:'아직 열리지 않았어요.'};
    if(limited('duo'+c.u.id,1500)||m.op=='join'&&limited('duj'+c.u.id,40))return{err:'요청이 너무 많아요. 잠시 후 다시 해 주세요.'};
    if(!duomp.api)return{err:'2대2는 잠깐 점검하고 있어요. 다른 모드는 그대로 할 수 있어요.'};
    return duomp.api({id:c.u.id,n:c.u.nick||'이름 없음',own:[...Array(100).keys()].filter(i=>owns(c.u,i))},m)}
  if(a=='duelmp'){ // 마스터G의 결투장: duelsv.js
    if(c.u.role!='gm')return{err:'아직 열리지 않았어요.'}; // 지금은 GM 만
    if(limited('dul'+c.u.id,1500)||m.op=='join'&&limited('duj'+c.u.id,40))return{err:'요청이 너무 많아요. 잠시 후 다시 해 주세요.'};
    if(m.op=='ct'){if(m.ct==null)return{ct:c.u.mmct||''};const t=String(m.ct);if(t.length>4000||t[0]!='{')return{err:'저장하지 못했어요.'};try{JSON.parse(t)}catch{return{err:'저장하지 못했어요.'}}await q('UPDATE users SET mmct=$2 WHERE id=$1',[c.u.id,t]);c.u.mmct=t;return{ok:1}} // 조작 설정 저장
    const o=duelsv.api({id:c.u.id,n:c.u.nick||'이름 없음'},m);if(o.st=='bot')o.bot={n:rangeBot(c.u.id).n};return o}
  if(a=='srmp'){ // 사격장 멀티: rangemp.js
    if(!relOK('char',34)&&c.u.role!='gm')return{err:'아직 열리지 않았어요.'};
    if(limited('srm'+c.u.id,900)||m.op=='join'&&limited('srj'+c.u.id,40))return{err:'요청이 너무 많아요. 잠시 후 다시 해 주세요.'};
    const o=rangemp.api({id:c.u.id,n:c.u.nick||'이름 없음'},m);if(m.op=='giveup'&&o.st!='play')o.bot=rangeBot(c.u.id);return o}
  if(a=='grnload'||a=='grnsave'){ // 초록별 청소부: 하던 판 불러오기·저장 (자기 것만). 엔딩을 보면 done 에 때를 남김
    const id=c.u.id;if(limited('grn'+id,120))return{err:'요청이 너무 많아요. 잠시 후 다시 해 주세요.'};
    if(a=='grnload'){const x=(await q('SELECT at,data FROM grn_saves WHERE uid=$1',[id]))[0];return{at:x?+x.at:0,data:x?x.data:''}}
    const d=typeof m.data=='string'?m.data:null,now=Date.now(),at=Math.min(Math.floor(+m.at||0),now+60000);if(!d||d.length>29000||at<=0)return{err:'저장하지 못했어요.'};
    let o;try{o=JSON.parse(d);if(!o||typeof o!='object'||Array.isArray(o)||!(o.ch>=1&&o.ch<=5))throw 0}catch{return{err:'저장하지 못했어요.'}}
    await q('INSERT INTO grn_saves(uid,at,data,t0) VALUES($1,$2,$3,$4) ON CONFLICT (uid) DO UPDATE SET at=EXCLUDED.at,data=EXCLUDED.data WHERE grn_saves.at<EXCLUDED.at',[id,at,d,now]);
    if(o.end){await q('UPDATE grn_saves SET done=$2 WHERE uid=$1 AND done=0 AND t0<$3',[id,now,now-3600000]); // 시작한 지 1시간도 안 된 엔딩은 기록하지 않음
      const n=await qubiGift(id);if(n)return{ok:1,qb:1,user:pub((await q('SELECT * FROM users WHERE id=$1',[id]))[0])}}
    return{ok:1}}
  if(a=='lampload'||a=='lampsave'){ // 탑의 등불: 하던 판 불러오기·저장 (보상 없음, 자기 것만)
    const id=c.u.id;if(!relOK('mode','tower')&&c.u.role!='gm')return{err:'아직 열리지 않았어요.'};
    if(limited('lamp'+id,120))return{err:'요청이 너무 많아요. 잠시 후 다시 해 주세요.'};
    if(a=='lampload'){const x=(await q('SELECT at,data FROM lamp_saves WHERE uid=$1',[id]))[0];return{at:x?+x.at:0,data:x?x.data:''}}
    const d=typeof m.data=='string'?m.data:null,at=Math.min(Math.floor(+m.at||0),Date.now()+60000);if(d==null||d.length>20000||at<=0)return{err:'저장하지 못했어요.'};
    if(d)try{const o=JSON.parse(d);if(!o||typeof o!='object'||Array.isArray(o))throw 0}catch{return{err:'저장하지 못했어요.'}}
    await q('INSERT INTO lamp_saves(uid,at,data) VALUES($1,$2,$3) ON CONFLICT (uid) DO UPDATE SET at=EXCLUDED.at,data=EXCLUDED.data WHERE lamp_saves.at<EXCLUDED.at',[id,at,d]);return{ok:1};
  }
  if(a=='srstart'||a=='srend'||a=='srtop'){ // 더스틴의 사격장: 일반(5분) 최고 점수, 특수 모드(90초) 승리 시 더스틴(34). 출시일은 REL 의 char 34 를 따름
    const id=c.u.id;if(!relOK('char',34)&&c.u.role!='gm')return{err:'아직 열리지 않았어요.'};
    if(limited('sr'+id,150))return{err:'요청이 너무 많아요. 잠시 후 다시 해 주세요.'};
    if(a=='srtop')return{top:(await q("SELECT id,nick,srbest,srwin FROM users WHERE srbest>0 AND role<>'gm' AND NOT COALESCE(banned,false) ORDER BY srbest DESC,id LIMIT 10")).map(x=>({n:x.nick||'이름 없음',s:x.srbest,w:!!x.srwin,me:x.id==id}))};
    const one=async()=>(await q('SELECT * FROM users WHERE id=$1',[id]))[0],SR_OPEN=5500;
    if(a=='srstart'){const m2=m.m==2;if(m2&&!((await one())?.srbest>=SR_OPEN))return{err:'일반 모드에서 5,500점을 넘기면 열려요.'};const ticket=crypto.randomBytes(12).toString('hex');rangeGames.set(id,{ticket,at:Date.now(),m2});return{ticket}}
    const g=rangeGames.get(id);if(!g||g.ticket!==m.ticket)return{err:'기록을 확인하지 못해 저장되지 않았어요.'};rangeGames.delete(id);
    const n=k=>Math.max(0,Math.floor(+m[k]||0)),sec=(Date.now()-g.at)/1000,sc=n('score'),hits=n('hits'),shots=n('shots'),R={};
    // 시간·탄창으로 낼 수 있는 점수인지 확인
    if(sc>hits*30||hits>shots||shots>sec*7+12||hits>Math.min(sec,g.m2?95:305)*2.6+12)return{err:'기록이 올바르지 않아 저장되지 않았어요.'};
    if(!g.m2)await q('UPDATE users SET srbest=GREATEST(srbest,$2) WHERE id=$1',[id,sc]);
    else if(m.win){const ds=n('ds');if(sec<88||n('bombs')>=3||ds<1200||sc<=ds)return{err:'기록이 올바르지 않아 저장되지 않았어요.'};
      const u=await one();if(!u)return{err:'계정을 찾지 못했어요.'};R.got=!owns(u,34);await q('UPDATE users SET srwin=true,chars=$2 WHERE id=$1',[id,(R.got?[...list(u),34]:list(u)).join(',')]);
      if(!R.got){const d=pullsv.dayOf(),k=await q("UPDATE users SET dia=COALESCE(dia,0)+20,srdia_day=$2 WHERE id=$1 AND COALESCE(srdia_day,'')<>$2 RETURNING id",[id,d]);if(k.length)R.dia=20;else R.diaOver=1}} // 이미 보유 중이면 다이아 20 (하루 1번)
    for(const[k,x]of cache)if(x.u.id==id)cache.delete(k);
    return{...R,user:pub(await one())};
  }
  if(a=='roguestart'){ // 던전(로그라이크): 런 하나에 보상 한 번
    const ticket=crypto.randomBytes(12).toString('hex');rogueGames.set(c.u.id,{ticket,at:Date.now()});return{ticket};
  }
  if(a=='rogueend'){ // 깬 층 수 기준 보상: 5~9층 300, 10~14층 500, 15~18층 1000골드+30다이아, 20층 도달 시 합산 1800골드+30다이아 (다이아는 하루 1번) (층마다 최소 시간 확인)
    if(m.dex){const[u0]=await q('SELECT rgdex FROM users WHERE id=$1',[c.u.id]);await q('UPDATE users SET rgdex=$2 WHERE id=$1',[c.u.id,JSON.stringify(rgDexMerge(jsonO(u0?.rgdex),m.dex))])} // 도감은 보상과 상관없이 기록
    const g=rogueGames.get(c.u.id);
    if(!g||g.ticket!==m.ticket){for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{reward:{gold:0},user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
    rogueGames.delete(c.u.id);
    const n=Math.max(0,Math.min(20,Math.floor(+m.cleared||0)));
    if(Date.now()-g.at<n*8000)return{reward:{gold:0}};
    if(n)await q('UPDATE users SET rgbest=GREATEST(rgbest,$2) WHERE id=$1',[c.u.id,n]); // 던전 최고 층
    const R=n>=19?{gold:1800,dia:30}:n>=15?{gold:1000,dia:30}:n>=10?{gold:500}:n>=5?{gold:300}:{gold:0};
    if(R.gold)await reward(c.u.id,R.gold);
    if(m.death&&n>=1&&Date.now()-g.at>=n*8000+30000){await reward(c.u.id,444);await q('UPDATE users SET xtal=COALESCE(xtal,0)+4 WHERE id=$1',[c.u.id]);R.gold=(R.gold||0)+444;R.dia=(R.dia||0)+44;R.xtal=4;R.death=1} // 죽음을 넘김: 4크리스탈·444골드·44다이아 (실패해도)
    if(R.dia){const d=pullsv.dayOf(),ok=await q("UPDATE users SET dia=COALESCE(dia,0)+$2,rgdia_day=$3 WHERE id=$1 AND COALESCE(rgdia_day,'')<>$3 RETURNING id",[c.u.id,R.dia,d]);if(!ok.length){R.dia=0;R.diaOver=1}} // 던전 다이아는 하루 1번
    if(m.zenon&&n>=6){const u=(await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0];if(u&&!owns(u,1001)){await q('UPDATE users SET chars=$2 WHERE id=$1',[c.u.id,[...list(u),1001].join(',')]);R.zenon=1}} // 제논의 감옥 승리: 던전 모험가 제논 해금 (1001)
    if(n>=20){const u=(await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0];if(u&&!owns(u,22)){await q('UPDATE users SET chars=$2 WHERE id=$1',[c.u.id,[...list(u),22].join(',')]);R.hero=1}} // 던전 20층 클리어: 용사 획득
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);
    return{reward:R,user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])};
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
    const n=m.result=='win'?AI_WIN[g.lv]:AI_LOSE;await reward(c.u.id,n);await exports.giveXp(c.u.id,m.result=='win'?XP_AI[g.lv]:5);return{reward:n};
  }
  if(a=='pwchange'){ // 비밀번호 변경: 지금 비밀번호 확인 후
    if(c.u.role=='gm')return{err:'GM 비밀번호는 Render에서 바꿔 주세요.'};
    if(limited('pw'+c.u.id,10))return{err:'시도가 너무 많아요. 5분 뒤에 다시 해 주세요.'};
    const[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]),np=String(m.npw||'');
    if(!u||!await verify(String(m.pw||''),u.pass))return{err:'지금 비밀번호가 맞지 않아요.'};
    if(np.length<8||np.length>64)return{err:'새 비밀번호는 8~64자예요.'};
    if(await verify(np,u.pass))return{err:'지금 비밀번호와 같아요.'};
    await q('UPDATE users SET pass=$2,tmp_pw=false WHERE id=$1',[c.u.id,await hash(np)]);await dropSess(c.u.id,key);return{ok:true,user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='idchange'){ // 로그인 아이디 변경: 지금 비밀번호 확인, 30일에 한 번
    if(c.u.role=='gm')return{err:'GM 아이디는 바꿀 수 없어요.'};if(limited('pw'+c.u.id,10))return{err:'시도가 너무 많아요. 5분 뒤에 다시 해 주세요.'};
    const[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]),n=String(m.nid||'').trim().toLowerCase();
    if(!ID.test(n))return{err:'아이디는 영문·숫자 4~16자예요.'};if(!u||!await verify(String(m.pw||''),u.pass))return{err:'지금 비밀번호가 맞지 않아요.'};
    const old=lidOf(u),left=+u.lid_at+LID_MS-Date.now();if(n==old)return{err:'지금 쓰는 아이디예요.'};if(left>0)return{err:'아이디는 30일에 한 번만 바꿀 수 있어요. '+Math.ceil(left/864e5)+'일 뒤에 다시 해 주세요.'};
    const ok=await lidRun(async()=>{if(await lidTaken(n,u.id))return 0;await q('UPDATE users SET lid=$2,lid_at=$3 WHERE id=$1',[u.id,n,Date.now()]);await q('DELETE FROM lid_old WHERE id=$1',[n]);await q('INSERT INTO lid_old(id,uid,until) VALUES($1,$2,$3) ON CONFLICT (id) DO UPDATE SET uid=EXCLUDED.uid,until=EXCLUDED.until',[old,u.id,Date.now()+LID_MS]);return 1});
    if(!ok)return{err:'이미 있는 아이디예요.'};await dropSess(u.id,key);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[u.id]))[0])}}
  if(['pull','pulllog','tkbuy','g2d','milebuy','dolset','dolup','tix3go','cosbuy','coset'].includes(a)){ // 뽑기 방 (pullsv.js)
    if(limited('pl'+c.u.id,240))return{err:'요청이 너무 많아요. 5분 뒤에 다시 해 주세요.'};
    return pullsv.api({q,list,owns,relOK,pub,N:PRICE.length,fresh:id=>{for(const[k,x]of cache)if(x.u.id==id)cache.delete(k)}},c.u.id,m)}
  if(a=='skinbuy'){const id=String(m.id||''),sk=SKINS[id];if(!sk)return{err:'없는 스킨이에요.'};if(!relOK('skin',id)&&c.u.role!='gm')return{err:'아직 출시 전인 스킨이에요.'};
    const[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]),l=jsonL(u.skins);if(l.includes(id))return{err:'이미 가진 스킨이에요.'};
    const done=await q('UPDATE users SET dia=dia-$2,skins=$3 WHERE id=$1 AND COALESCE(dia,0)>=$2 RETURNING id',[c.u.id,sk.price,JSON.stringify([...l,id])]);if(!done.length)return{err:'다이아가 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='skinset'){const ch=Number(m.ch),id=m.id?String(m.id):'';const[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]);if(!Number.isInteger(ch)||ch<0||ch>=PRICE.length)return{err:'잘못된 캐릭터예요.'};
    if(id&&(!SKINS[id]||SKINS[id].ch!==ch||!jsonL(u.skins).includes(id)&&u.role!='gm'))return{err:'가지고 있지 않은 스킨이에요.'};const o=jsonO(u.skinon);if(id)o[ch]=id;else delete o[ch];
    await q('UPDATE users SET skinon=$2 WHERE id=$1',[c.u.id,JSON.stringify(o)]);for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='xtalbuy'){const n=Math.floor(+m.n||0);if(!(n>=1&&n<=100))return{err:'1~100개까지 바꿀 수 있어요.'};const cost=n*XTAL_DIA; // 다이아 → 크리스탈
    const done=await q('UPDATE users SET dia=COALESCE(dia,0)-$2,xtal=COALESCE(xtal,0)+$3 WHERE id=$1 AND COALESCE(dia,0)>=$2 RETURNING id',[c.u.id,cost,n]);if(!done.length)return{err:'다이아가 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='rgrunebuy'){const id=String(m.id||''),price=RG_RUNE_PRICE[id];if(!price)return{err:'없는 룬이에요.'}; // 던전 룬 (크리스탈)
    const[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]),l=jsonL(u.rgrunes);if(l.includes(id))return{err:'이미 가진 룬이에요.'};
    const done=await q('UPDATE users SET xtal=COALESCE(xtal,0)-$2,rgrunes=$3 WHERE id=$1 AND COALESCE(xtal,0)>=$2 AND COALESCE(rgrunes,\'\')=COALESCE($4,\'\') RETURNING id',[c.u.id,price,JSON.stringify([...l,id]),u.rgrunes]);if(!done.length)return{err:'크리스탈이 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='runebuy'){const id=String(m.id||''),price=RUNE_PRICE[id];if(!price||id=='twist'&&relOK('mode','dol'))return{err:'없는 룬이에요.'};if(!relOK('rune',id)&&c.u.role!='gm')return{err:'아직 출시 전인 룬이에요.'};
    const[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]),l=runeList(u);if(l.includes(id))return{err:'이미 가진 룬이에요.'};
    const done=await q('UPDATE users SET coins=coins-$2,runes=$3 WHERE id=$1 AND coins>=$2 RETURNING id',[c.u.id,price,JSON.stringify([...l,id])]);if(!done.length)return{err:'골드가 부족해요.'};
    for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='runeset'){const id=m.id?String(m.id):'';const[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]);if(id&&!runeList(u).includes(id)&&u.role!='gm')return{err:'가지고 있지 않은 룬이에요.'};
    await q('UPDATE users SET rune=$2 WHERE id=$1',[c.u.id,id||null]);for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='rank')return{rank:await rankInfo(c.u.id,rankChN((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0]||c.u))};
  if(a=='mainch'){const i=Number(m.ch),[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]);if(!u||!Number.isInteger(i)||i<0||i>99||!owns(u,i))return{ok:0};if(+u.mainch!==i||u.mainch==null){await q('UPDATE users SET mainch=$2 WHERE id=$1',[c.u.id,i]);for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k)}return{ok:1}}
  if(a=='prof'){ // 자기소개·얼굴 액자·대표 캐릭터 저장
    const[u]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]);if(!u)return{err:'계정을 찾지 못했어요.'};const set=[],val=[c.u.id];
    if(m.bio!=null){const b=String(m.bio).replace(/[\r\n\t]+/g,' ').replace(/\s+/g,' ').trim().slice(0,60);if(NICK_BAN.some(w=>b.toLowerCase().includes(w)))return{err:'쓸 수 없는 말이 들어 있어요.'};val.push(b);set.push('bio=$'+val.length)}
    if(m.avatar!=null){const v=String(m.avatar);const ok=v==''||/^c\d+$/.test(v)&&owns(u,+v.slice(1))||SKINS[v]&&jsonL(u.skins).includes(v)&&owns(u,SKINS[v].ch);if(!ok)return{err:'보유한 캐릭터·스킨만 고를 수 있어요.'};val.push(v);set.push('avatar=$'+val.length)}
    if(m.showcase!=null){const L=[...new Set((Array.isArray(m.showcase)?m.showcase:[]).map(Number))].filter(i=>Number.isInteger(i)&&i>=0&&i<100&&owns(u,i)).slice(0,5);val.push(JSON.stringify(L));set.push('showcase=$'+val.length)}
    if(set.length)await q('UPDATE users SET '+set.join(',')+' WHERE id=$1',val);for(const[k,x]of cache)if(x.u.id==c.u.id)cache.delete(k);
    return{user:pub((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0])}}
  if(a=='friend')return friendApi(c.u,m);
  if(a=='dm')return dmsv.api({q,limited,find:async g=>{const n=parseInt(String(g||'').replace(/^#/,''),10);return n>0?(await q("SELECT * FROM users WHERE tag=$1 AND role<>'bot'",[n]))[0]:null}},c.u,m);
  if(a=='daily')return rkLock('d'+c.u.id,async()=>{const[x]=await q('SELECT * FROM users WHERE id=$1',[c.u.id]),old=dlyLoad(x).d,d=dlyToday(x);if(old!==d.d)await dlyPut(c.u.id,d);return{daily:dlyView(d)}});
  if(['dattend','dclaim','dreroll'].includes(a))return dailyApi(c.u,m);
  if(a=='match'&&m.rank){const pk=await rankPeek(c.u.id);const cn=rankChN((await q('SELECT * FROM users WHERE id=$1',[c.u.id]))[0]||c.u);if(cn<RANK_CH&&c.u.role!='gm')return{err:'랭킹전은 캐릭터가 '+RANK_CH+'명 이상이면 열려요. (지금 '+cn+'명)'};m.com=true;m.rkdiv=pk.div;m.rklabel=pk.label}
  if(a=='gm')return c.u.role=='gm'?gm(c.u,m,kick):{err:'권한이 없어요.'};
  m.pid=c.u.id;m.nick=c.u.nick||'';m.lv=lvOf(c.u.xp);m.rune=c.u.rune||'';m.sk=jsonO(c.u.skinon);{const o=pullsv.cosOf(c.u);m.co=[o.fr,o.ti,relOK('mode','dol')||c.u.role=='gm'?pullsv.dolStr(c.u):'']}delete m.token;
  if((['match','create','join'].includes(a)||a=='lobby'&&['sit','ready','join'].includes(m.op))&&!owns(c.u,Number(m.ch)))return{err:'보유하지 않은 캐릭터예요.'};
  return null;
};
