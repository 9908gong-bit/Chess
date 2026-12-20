;(()=>{ // 설명서 방 시작: 마스터G가 알려 주는 증강 설명서 (밖으로는 window.GUIDE만 내보냄)
// 증강 글·그림 데이터는 체스(index.html)가 GUIDE.view(api)로 넘겨줌 → 증강을 고치면 설명서도 같이 바뀜
let API=null;
const GS={page:'home',tab:'all',k:0,tier:'n',run:0,ch:-1,uk:0,ut:'n'};
const gdEsc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const GD_HIDE=[13,14,15]; // 효과 없음 조각: 시연 없음

/* ───── 시연 장면 ─────
   p: 'wK e1,wP:a2 b2' (색+기물:칸들)  /  s: 단계 목록
   mv 이동(도착 칸 기물은 잡힘) · to 변신 · put 생김 · del 사라짐 · boom 3×3 폭발 · shield 버팀 · bump 공격했다 튕김
   hl 칸 표시(g초록 r빨강 y노랑) · area 범위 표시 · clr 표시 지움 · sel 고른 기물 · cnt 숫자 세기 · mark 표식
   wall 성벽 · shot 저격 · cap 아래 설명 · wait 쉬기 · par 동시에 */
const PAWNS='wP:a2 b2 c2 d2 e2 f2 g2 h2';
const GD_SCENE={
 '0n':{p:'wK g1,wP e4,wN f3,bK g8,bB c6,bN d5,bP f5,bQ e5',s:[['cap','상대가 내 폰을 잡으면…'],['mv','c6','e4'],['boom','e4'],['del',['e4','d5','f5','f3'],'boom'],['cap','3×3 폭발! 킹·퀸은 버텨요']]},
 '0g':{p:'wK g1,wP e4,wN f3,bK g8,bB c6,bN d5,bP f5,bQ e5',s:[['cap','상대가 내 폰을 잡으면…'],['mv','c6','e4'],['boom','e4'],['del',['e4','d5','f5'],'boom'],['cap','상대 기물만 폭발! 내 기물은 무사해요']]},
 '1n':{p:'wK d3,bQ d7,bK g8',s:[['cap','킹이 잡혀도…'],['mv','d7','d3'],['wait',400],['put','e1','wK','ghost'],['cap','시작 위치에서 1번 부활!']]},
 '1g':{p:'wK d3,bQ d7,bK g8',s:[['cap','킹이 잡혀도…'],['mv','d7','d3'],['wait',400],['put','e1','wK','ghost'],['shield','e1'],['cap','부활하고 한 턴 동안 무적!']]},
 '2n':{p:'wN e5,bR a5,wK g1,bK g8',s:[['cap','상대가 공격해도…'],['mv','a5','d5'],['shield','e5'],['cap','10% 확률로 살아남아요. 공격자는 바로 앞에서 멈춰요']]},
 '2g':{p:'wN e5,bR a5,wK g1,bK g8',s:[['cap','상대가 공격해도…'],['bump','a5','e5'],['shield','e5'],['cap','15% 확률로 살아남고, 공격자는 원래 칸으로 튕겨 나가요']]},
 '3n':{p:'wK e1,wQ d1,'+PAWNS,s:[['cap','증강을 고르면…'],['to',['a2','b2','c2','d2','e2','f2','g2','h2'],'wN'],['cap','내 폰이 모두 나이트로!'],['mv','c2','d4']]},
 '3g':{p:'wK e1,wQ d1,'+PAWNS,s:[['cap','증강을 고르면…'],['to',['a2','b2','c2','d2','e2','f2','g2','h2'],'wU'],['cap','내 폰이 모두 천마로!'],['mv','d2','e4'],['cap','나이트처럼 뛰고…'],['mv','e4','e5'],['cap','킹처럼 한 칸도 움직여요']]},
 '4n':{p:'wK e1,wQ d1,wR:a1 h1,wN b1,wB c1,wP:d4 e4,bK e8',s:[['cap','증강을 고르면…'],['to',['a1','b1','c1','h1'],'wP'],['cap','킹·퀸 외 전부 폰!'],['mv','b1','b3'],['cap','폰이 된 기물은 언제든 2칸 전진']]},
 '4g':{p:'wK e1,'+PAWNS,s:[['cap','증강을 고르면…'],['to',['a2','c2','e2','g2'],'wR'],['to',['b2','d2','f2','h2'],'wN'],['cap','내 폰이 모두 룩 또는 나이트로!']]},
 '5n':{p:'wK g1,wP e2,bK g8',s:[['mv','e2','e5'],['cap','폰이 최대 3칸 전진!']]},
 '5g':{p:'wK g1,wP e2,bP e4,bK g8',s:[['par',['mv','e2','e6'],['del','e4','stomp']],['cap','최대 4칸! 지나가는 길의 상대 폰 1개를 밟아요']]},
 '6n':{p:'wK g1,wP e4,bN d5,bK g8',s:[['mv','e4','d5'],['to','d5','wN'],['cap','폰이 잡은 기물로 변신!']]},
 '6g':{p:'wK g1,wP e4,bB e5,bK g8',s:[['mv','e4','e5'],['to','e5','wB'],['cap','바로 앞 기물도 잡고 변신!']]},
 '7n':{p:'wK d4,bK g8',s:[['area','d4','plus'],['cap','주변 1칸 + 상하좌우로 2칸'],['wait',900],['mv','d4','d6'],['clr']]},
 '7g':{p:'wK d4,wP d5,bK g8',s:[['hl',['b2','c2','d2','e2','f2','b3','c3','d3','e3','f3','b4','c4','e4','f4','b5','c5','e5','f5','b6','c6','e6','f6'],'y'],['cap','킹 이동 범위 5×5 (기물은 못 넘어요)'],['wait',900],['mv','d4','f6'],['clr']]},
 '7d':{p:'wK d4,wP d5,bK g8',s:[['area','d4','5x5'],['cap','5×5, 기물도 넘어 다녀요'],['wait',700],['mv','d4','d6'],['clr'],['cap','킹만 남아도 패배하지 않아요']]},
 '8n':{p:'wK g1,wB e4,bN f6,bK g8',s:[['cap','상대가 내 기물을 공격하면…'],['bump','f6','e4'],['del','f6','zap'],['cap','5% 확률로 공격한 기물이 제거돼요']]},
 '8g':{p:'wK g1,wB e4,bN f6,bK g8',s:[['cap','상대가 내 기물을 공격하면…'],['bump','f6','e4'],['del','f6','zap'],['cap','10% 확률로 공격한 기물이 제거돼요']]},
 '9n':{p:'wK e1,wN g1,wP:d2 e2 f2,bK e8,bP:d7 e7',s:[['sel','g1'],['hl',['f3'],'g'],['cap','기물을 누르면 좋은 칸이 초록색 (내 차례 3번)'],['wait',900],['mv','g1','f3'],['clr']]},
 '9g':{p:'wK e1,wN g1,wP:d2 e2 f2,bK e8,bP:d7 e7,bB b4',s:[['sel','g1'],['hl',['f3'],'g'],['hl',['d2'],'r'],['cap','좋은 칸은 초록, 노려지는 내 기물은 빨강 (6번)'],['wait',900],['mv','g1','f3'],['clr']]},
 '10n':{p:'wK e1,'+PAWNS,s:[['to',['c2','f2'],'wS'],['cap','폰 최대 2개가 프린세스로!'],['mv','f2','c5'],['cap','퀸처럼 움직이지만 최대 3칸']]},
 '10g':{p:'wK e1,'+PAWNS,s:[['to',['b2','e2','g2'],'wS'],['cap','폰 최대 3개가 프린세스로!'],['mv','e2','e6'],['cap','퀸처럼 움직이지만 최대 4칸']]},
 '11n':{p:'wK e1,bK e8,bQ d8,bR:a8 h8,bN:b8 g8,bB:c8 f8',s:[['put','f2','wE'],['cap','킹 주변에 드래곤알이 생겨요'],['cnt','f2',['7','5','3','1']],['del',['d8','a8','h8','b8','g8'],'fire'],['cap','7턴을 버티면 상대 기물 5개 제거!']]},
 '11g':{p:'wK e1,bK e8,bQ d8,bR:a8 h8,bN:b8 g8,bB c5',s:[['put','f2','wE'],['bump','c5','f2'],['shield','f2'],['cap','알이 공격을 한 번 버텨요'],['cnt','f2',['6','4','2']],['del',['d8','a8','h8','b8','c5'],'fire'],['cap','6턴을 버티면 상대 기물 5개 제거!']]},
 '12n':{p:'wK e1,wN b1,wB c1,wP d4,bK e8',s:[['mv','c1','f4'],['cap','마지막으로 움직인 내 기물: 비숍'],['to','b1','wA'],['mv','b1','d3'],['cap','앵무새가 비숍처럼 움직여요']]},
 '12g':{p:'wK e1,wN b1,wP d4,bK e8,bR a8',s:[['mv','a8','a5'],['cap','마지막으로 움직인 기물: 상대 룩'],['to','b1','wA'],['mv','b1','b5'],['cap','상대 기물도 따라 해요']]},
 '16n':{p:'wK g1,wP d4,bB a7,bK g8',s:[['mv','a7','d4'],['mark','d4','☠'],['cnt','d4',['3','2','1']],['del','d4','poison'],['cap','내 폰을 잡은 기물은 3턴 뒤 제거 (킹·퀸 면역)']]},
 '16g':{p:'wK g1,wP d4,bQ d8,bK g8',s:[['mv','d8','d4'],['mark','d4','☠'],['cnt','d4',['2','1']],['del','d4','poison'],['cap','2턴 뒤 제거! 퀸도 못 피해요 (킹만 면역)']]},
 '17n':{p:'wK g1,wP:d4 b2 g2,bK g8',s:[['put','e4','wP','clone'],['cap','폰 1개가 양옆 빈칸에 복제!']]},
 '17g':{p:'wK g1,wP:d4 b2 g2,bK g8',s:[['par',['put','d5','wP','clone'],['put','c4','wP','clone']],['cap','상하좌우 빈칸 2곳에 복제!']]},
 '18n':{p:'wK e1,wR:a1 h1,bQ e7,bK g8',s:[['del',['a1','h1'],'fade'],['to','e1','wK','sniper'],['cap','킹이 저격수가 되고, 룩은 사라져요'],['shot','e1','e7'],['cap','룩의 길로 쏘고 자리는 그대로!']]},
 '18d':{p:'wK e1,wR:a1 h1,bQ e7,bK g8',s:[['to','e1','wK','sniper'],['cap','킹이 저격수가 돼요. 룩은 그대로!'],['shot','e1','e7'],['cap','룩의 길로 쏘고 자리는 그대로!']]},
 '19n':{p:'wK e1,bR a4,bK e8',s:[['wall',['d4','f6']],['cap','빈칸 2곳에 5턴 동안 성벽'],['mv','a4','c4'],['cap','어떤 기물도 지나갈 수 없어요']]},
 '19g':{p:'wK e1,bR a4,bK e8',s:[['wall',['d4','f6','c2']],['cap','빈칸 3곳에 8턴 동안 성벽'],['mv','a4','c4'],['cap','어떤 기물도 지나갈 수 없어요']]},
 '20n':{p:'wK g1,wQ d4,wP:a2 c2 f2,bR d8,bK g8',s:[['mv','d8','d4'],['to','c2','wQ'],['cap','퀸이 처음 제거되면 폰 1개가 퀸으로!']]},
 '20g':{p:'wK g1,wQ d4,wR a1,wN b1,bR d8,bK g8',s:[['mv','d8','d4'],['to','a1','wQ'],['cap','폰이 없으면 다른 기물(킹 제외)이 퀸으로!']]},
'20d':{p:'wK g1,wQ d4,wP:a2 f2,wR a1,wB c1,bR d8,bK g8',s:[['mv','d8','d4'],['cap','퀸으로 바꿀 기물을 직접 골라요 (킹 제외)'],['hl',['a2','f2','a1','c1']],['sel','c1'],['to','c1','wQ'],['cap','고른 기물이 퀸으로!']]},
'21g':{p:'wK g1,wP:c2 f3 h3,wN c3,wB c4,bP f4,bK g8',s:[['cap','폰 3개가 앞으로 돌진!'],['par',['mv','c2','c5'],['mv','f3','f4'],['mv','h3','h4']],['cap','내 기물은 뛰어넘고, 상대 기물은 제거 (킹 제외)']]},
'21n':{p:'wK g1,wP:c3 f3,wN f4,bP c4,bK g8',s:[['cap','폰 2개가 앞으로 돌진!'],['par',['mv','c3','c4'],['mv','f3','f4']],['cap','그 칸의 기물은 아군·적군 모두 제거 (킹 제외)']]},
};

// 캐릭터 고유 증강 시연 장면 ('u캐릭터.번호')
const P8='wP:a2 b2 c2 d2 e2 f2 g2 h2',BK8='bK e8,bQ d8,bR:a8 h8,bN:b8 g8,bB:c8 f8',WB1='wK e1,wQ d1,wR:a1 h1,wN:b1 g1,wB:c1 f1';
Object.assign(GD_SCENE,{
 'u0.0':{p:WB1,s:[['big','🎲'],['to',['a1','b1','c1','d1','f1','g1','h1'],'wB'],['cap','성공하면 킹 빼고 전부 같은 기물로!'],['wait',600],['cap','55%는 실패해서 폰만 남아요']]},
 'u0.1':{p:'wK e1,'+P8+',bK e8',s:[['cnt','d5',['1','2','3','4','5','6']],['big','6'],['cap','1~6 눈마다 다른 일이 일어나요']]},
 'u0.2':{p:'wK e1,wP:a2 c2 f2 h2,bK e8',s:[['put',['b2','d2','e2','g2'],'wP','pop'],['cap','앞줄 빈칸 중 무작위 4칸에 폰이 생겨요']]},
 'u0.3':{p:'wK e1,wR a1,bB e5,bK e8',s:[['sel','a1'],['cap','기물 1개를 골라 둬요'],['mv','e5','a1'],['wait',300],['put','a1','wR','ghost'],['cap','잡히면 1번, 시작 칸에서 부활!']]},
 'u0.4':{p:'wK e1,wN c4,wB d4,wR e4,wQ f4,bK e8,bP:a7 b7 c7 d7 e7 f7 g7 h7',s:[['hl',['c4','d4','e4','f4'],'y'],['cap','2번 이상 움직인 기물 4개가 한 줄이면…'],['del',['a7','b7','c7','d7','e7','f7','g7','h7'],'fire'],['clr'],['cap','상대 폰 전멸!']]},
 'u1.0':{p:'wK e1,wB:c1 f1,bK e8',s:[['to',['c1','f1'],'wR'],['cap','비숍 → 룩']]},
 'u1.2':{p:'wK e1,'+P8,s:[['to',['b2','e2','g2'],'wR'],['cap','무작위 폰 3개 → 룩']]},
 'u1.3':{p:'wK e1,wN:b1 g1,bK e8',s:[['to',['b1','g1'],'wR'],['cap','나이트 → 룩']]},
 'u1.4':{p:'wK e1,wP e7,bK a8',s:[['mv','e7','e8'],['to','e8','wR'],['cap','승진하면 반드시 룩']]},
 'u2.0':{p:'wK e1,wP e4,bK a8',s:[['tile',['a5','b5','c5','d5','e5','f5','g5','h5'],'goal'],['mv','e4','e5'],['to','e5','wR'],['cap','3칸 앞에서 승진 (퀸 제외)']]},
 'u2.1':{p:'wK d4,wP:d5 e5,bK g8',s:[['area','d4','5x5'],['cap','킹이 5×5로 움직이고 아군을 뛰어넘어요'],['wait',600],['mv','d4','d6'],['clr']]},
 'u2.2':{p:'wK e1,wP:b2 d2 f2,bK e8,bP:a7 c7 e7 g7',s:[['par',['mv','c7','b3'],['mv','g7','f3']],['to',['b3','f3'],'wP'],['cap','상대 폰 0~4개가 내 편이 되어 내 폰 앞에 놓여요']]},
 'u2.3':{p:'wK e1,wN d4,bK e8',s:[['hl',['g6','g2','a6','a2','f7','b7','f1','b1'],'y'],['cap','나이트가 3칸+2칸으로 움직여요'],['wait',500],['mv','d4','g6'],['clr']]},
 'u2.4':{p:'wK e1,'+P8,s:[['to',['c2','f2'],'wQ'],['cap','무작위 폰 2개 → 퀸']]},
 'u3.0':{p:'wK e1,wP:a2 b2,bQ e5,bK e8',s:[['mv','e5','e1'],['cap','킹이 없어도 안 져요'],['wait',500],['mv','e1','b2'],['mv','b2','a2'],['cap','대신 폰이 다 사라지면 패배']]},
 'u3.1':{p:'wK e1,wP e4,bB e5,bK e8',s:[['mv','e4','e5'],['cap','폰이 바로 앞 기물도 공격해요']]},
 'u3.2':{p:'wK e1,wP:c4 d4 e4,bB g6,bK e8',s:[['chain','c4','d4'],['chain','d4','e4'],['cap','이웃한 폰끼리 사슬로 묶여요'],['mv','g6','e4'],['mv','d4','e4'],['cap','사슬 폰이 잡히면 옆 폰이 달려가 잡은 기물을 제거']]},
 'u3.3':{p:'wK e1,wP d4,bN f5,bK e8',s:[['mv','f5','d4'],['del','d4','boom'],['cap','내 폰을 잡은 기물도 함께 제거']]},
 'u3.4':{p:'wK e1,'+P8,s:[['to',['a2','b2','c2','d2','e2','f2','g2','h2'],'wP'],['cap','50%: 폰이 킹처럼 움직여요'],['mv','d2','e3'],['wait',400],['del',['a2','c2','f2','h2'],'fade'],['cap','다른 50%: 폰 4개 제거']]},
 'u4.0':{p:'wK e1,'+BK8,s:[['big','HACK'],['del',['b8','f8','h8'],'zap'],['cap','상대 기물 3개(킹 제외) 제거']]},
 'u4.1':{p:'wK e1,wN g1,'+P8+',bK e8',s:[['big','AUTO'],['mv','e2','e4'],['mv','g1','f3'],['cap','AI가 대신 둬요 (켜고 끌 수 있음)']]},
 'u4.2':{p:'wK e1,'+P8,s:[['par',['to','b2','wN'],['to','d2','wR'],['to','f2','wB'],['to','g2','wN']],['cap','내 폰마다 55%로 나이트·룩·비숍 변신']]},
 'u4.3':{p:'wK e1,wP e2,bK e8',s:[['mv','e2','e4'],['mv','e4','e6'],['cap','폰이 항상 최대 2칸 이동']]},
 'u4.4':{p:'wK e1,wQ d1,wR a1,wN b1,wB c1,bK e8',s:[['big','BUG'],['par',['mv','a1','c4'],['mv','b1','g3'],['mv','c1','a5'],['mv','d1','e3']],['cap','내 기물 위치가 무작위로 섞여요']]},
 'u5.0':{p:'wK e1,'+P8,s:[['cap','5턴에 공용 증강을 얻으면…'],['par',['to','b2','wN'],['to','c2','wB'],['to','d2','wR'],['to','e2','wQ'],['to','f2','wN'],['to','h2','wB']],['cap','폰이 각각 폰~퀸 중 하나로 자라요']]},
 'u5.1':{p:'wK e1,bR a4,bK e8',s:[['tile',['d4','e4','d5','e5'],'farm'],['cap','중앙 2×2가 농지'],['mv','a4','c4'],['cap','아무도 못 지나가요']]},
 'u5.2':{p:'wK e1,bQ e7,bK h8',s:[['mv','e7','e4'],['shield','e1'],['cap','7턴 전까지 내 킹은 체크되지 않아요']]},
 'u5.3':{p:'wK e1,'+P8+','+BK8,s:[['del',['a2','b2','c2','d2','e2'],'fade'],['cap','내 폰을 바치면 (5개)…'],['del',['b8','c8','h8'],'fire'],['cap','바친 수만큼 보상! (4~7개: 상대 기물 3개 제거)']]},
 'u5.4':{p:'wK e1,wP e2,bK e8',s:[['mv','e2','e6'],['cap','폰이 최대 4칸까지 이동']]},
 'u6.0':{p:'wK e1,'+P8,s:[['to',['a2','c2','d2','g2'],'wS'],['cap','내 폰마다 50%로 프린세스 변신']]},
 'u6.1':{p:'wK e1,wN g1,wB c1,wP:a2 b2 c2 e2 h2,bK e8',s:[['cap','내 첫 차례에는…'],['hl',['g2','g3','g4','g5','g6','g7','f2','e3','d4','c5','b6','a7','h2'],'y'],['mv','g1','g6'],['clr'],['cap','모든 기물이 퀸처럼 움직여요 (킹은 잡을 수 없음)']]},
 'u6.2':{p:'wK e1,'+P8,s:[['to',['b2','e2','g2'],'wS'],['tile',['b2','e2','g2'],'ice'],['cap','폰 3개 → 프린세스 (내 차례 2번 동안 못 움직임)']]},
 'u6.3':{p:'wK e1,wN d4,bK e8',s:[['hl',['g5','g3','a5','a3','e7','c7','e1','c1'],'y'],['cap','나이트가 3칸+1칸으로 움직여요'],['wait',500],['mv','d4','g5'],['clr']]},
 'u6.4':{p:'wK e1,'+P8,s:[['to','e2','wS'],['shield','e2'],['cap','폰 1개 → 프린세스, 내 두 번째 차례 전까지 무적']]},
 'u7.1':{p:'wK e1,wN d4,bB a7,bK e8',s:[['mv','a7','d4'],['put','c4','wP','pop'],['cap','내 기물이 잡히면 옆 빈칸에 폰 생성 (5회)']]},
 'u7.2':{p:'wK e1,wP:d2 e2,bK e8',s:[['cap','배달 시키고 기다리면…'],['cnt','f4',['3','2','1']],['put','f4','wP','drop'],['cap','내 차례 3번 뒤 빈칸에 폰 1개 도착']]},
 'u7.3':{p:'wK e1,wN d2,bR d8,wB d5,bP e6,bK h8',s:[['tile',['a1','b1','c1','d1','e1','f1','g1','h1','a2','b2','c2','d2','e2','f2','g2','h2'],'home'],['bump','d8','d2'],['shield','d2'],['cap','내 진영에선 20% 회피'],['bump','d5','e6'],['cap','밖에선 10% 공격 실패']]},
 'u7.4':{p:'wK e1,wB:c1 f1,'+P8,s:[['big','777'],['to',['c1','f1'],'wQ'],['cap','10% 확률로 비숍이나 기물 전부가 퀸으로 대박!']]},
 'u8.0':{p:'wK e1,wN b1,wP:c2 f2,bK e8',s:[['to',['b1','c2','f2'],'wH'],['mv','b1','c3'],['put','b1','wH','echo'],['cap','이동하면 출발 칸에 잔상이 남아요']]},
 'u8.1':{p:'wK e1,wP e2,bN e4,bK e8',s:[['mv','e2','e4'],['cap','폰이 최대 3칸 전진하며 첫 적을 잡아요']]},
 'u8.2':{p:'wK e1,'+BK8,s:[['del',['b8','d8','g8','h8'],'slash'],['cap','상대 기물 3~6개(킹 제외) 제거']]},
 'u8.3':{p:'wK e1,wP e2,bK a8',s:[['mv','e2','e7'],['cap','처음 움직이는 폰 1개가 룩처럼 이동 (1회)']]},
 'u8.4':{p:'wK e1,'+P8+',bK e8',s:[['tile',['e1'],'ice'],['cap','킹은 공용 15턴 동안 못 움직이고…'],['mv','d2','e3'],['mv','f2','f3'],['cap','모든 폰이 킹처럼 움직여요']]},
 'u9.0':{p:'wK e1,bK e8,bP:b6 d6,bN c6',s:[['chain','b6','c6'],['chain','c6','d6'],['cap','상대 기물을 양옆과 사슬로 묶어요'],['mv','d6','d3'],['del','c6','zap'],['cap','3칸 이상 멀어지면 고른 기물이 제거돼요']]},
 'u9.1':{p:'wK e1,bK e8,bN f4',s:[['tile',['c5','f4','d6'],'elec'],['del','f4','zap'],['cap','빈칸 3곳에 영구 전기블럭']]},
 'u9.2':{p:'wK e1,wP d4,bN f5,bK e8',s:[['mv','f5','d4'],['mv','d4','f5'],['cnt','d4',['3','2','1']],['tile',['d4'],'elec'],['cap','내 폰이 잡힌 칸에 3턴 뒤 전기블럭']]},
 'u9.3':{p:'wK e1,bK e8',s:[['big','4 → 2'],['cap','공용 증강을 4장 중에서 골라 가요']]},
 'u9.4':{p:'wK e3,bR g5,bK e8',s:[['tile',['c1','d1','e1','f1','g1','c2','g2','c3','g3','c4','g4','c5','d5','e5','f5','g5'],'para'],['cap','내 킹 주변 5×5 테두리가 마비블럭'],['bump','g5','g3'],['cap','그 위의 기물은 움직일 수 없어요']]},
 'u10.0':{p:'wK e1,'+BK8+',bP:e7 f7 g7',s:[['tile',['e6','f6','g6','e7','f7','g7','e8','f8','g8'],'aim'],['cap','원하는 곳 3×3을 지정'],['cnt','f7',['14','7','1']],['boom','f7'],['del',['e7','f7','g7','e8','f8','g8'],'boom'],['tile',['e6','f6','g6','e7','f7','g7','e8','f8','g8'],'rock'],['cap','14턴 뒤 운석! 킹도 제거돼요']]},
 'u10.1':{p:'wK e1,bK h8,bN:d5 c4,bP:e6 b6',s:[['tile',['d5'],'hole'],['cap','블랙홀이 생겨 기물을 빨아들여요'],['par',['mv','b6','c5'],['del',['d5','c4','e6'],'suck']],['del','c5','suck']]},
 'u10.2':{p:'wK e1,'+P8+',bK e8,bB a6',s:[['par',['shield','b2'],['shield','d2'],['shield','f2'],['shield','h2']],['bump','a6','c4'],['cap','내 폰 3턴 무적 (1칸씩만 이동)']]},
 'u10.3':{p:'wK e1,bK e8,bN g8',s:[['tile',['c3','f6','b5','e4'],'star'],['cap','나만 보이는 함정 4곳'],['mv','g8','f6'],['del','f6','zap'],['cap','정확히 도착하면 누구든 제거 (1회)']]},
 'u10.4':{p:'wK e1,'+BK8,s:[['hl',['a8','b8','c8','d8','f8','g8'],'r'],['cap','상대 기물 6개를 고르면'],['del',['b8','c8','d8','g8'],'fire'],['clr'],['cap','그중 2~6개 제거']]},
 'u11.0':{p:WB1+','+P8,s:[['par',['to',['a1','h1'],'#車'],['to',['b1','g1'],'#馬'],['to',['c1','f1'],'#象'],['to','d1','#士'],['to','e1','#楚'],['to',['a2','c2','e2','g2'],'#卒']],['del',['b2','d2','f2','h2'],'fade'],['cap','내 기물이 장기 기물로 변해요']]},
 'u11.1':{p:WB1+','+P8,s:[['cap','변화 없음 — 체스 그대로']]},
 'u11.2':{p:'wK e1,wO:d5 f5 e6,bN e5,bK e8',s:[['put','e4','wO','pop'],['del','e5','fade'],['cap','폰이 바둑돌! 상하좌우를 막으면 잡혀요']]},
 'u11.3':{p:'wK e1,'+P8+',bK e8',s:[['big','UNO'],['cnt','d5',['7','⊘','+2']],['cap','매 차례 UNO 카드로 효과 발동']]},
 'u12.0':{p:'wK e1,wB c1,'+P8+',bK e8',s:[['big','원샷!'],['mv','d2','d4'],['mv','c1','g5'],['cap','1번, 한 차례에 2번 연속으로 둬요']]},
 'u12.1':{p:'wK e1,wN g1,'+P8+',bK e8',s:[['tile',['g1'],'ice'],['cap','나이트는 음주운전이라 못 움직여요'],['mv','e2','f4'],['cap','폰이 60%로 다른 기물인 줄 알고 움직여요']]},
 'u12.2':{p:'wK e1,wB d4,wP e2,bN f6,bK e8',s:[['mv','d4','f6'],['big','팁 +1'],['to','e2','wN'],['cap','잡을 때마다 팁, 모아서 승진']]},
 'u12.3':{p:'wK e1,'+BK8,s:[['tile',['b8','f8'],'ice'],['cap','상대 기물 2개를 3턴 동안 얼려요 (움직일 수도 잡힐 수도 없어요)']]},
 'u12.4':{p:'wK e1,wN d4,bB a7,bK e8',s:[['tile',['d4','f3'],'seat'],['cap','빈칸 2곳이 단골 자리'],['bump','a7','d4'],['shield','d4'],['cap','단골 자리에선 안 잡혀요']]},
 'u13.0':{p:'wK e1,wB c2,'+P8.replace('c2 ','')+',bK e8,bR h7',s:[['tile',['h7'],'aim'],['cap','표적 지정'],['mv','c2','h7'],['to','e2','wQ'],['cap','5턴 안에 잡으면 폰이 퀸!']]},
 'u13.1':{p:'wK e1,wB d4,bN f6,'+BK8,s:[['mv','d4','f6'],['big','3'],['del','h8','slash'],['cap','3개 잡을 때마다 원하는 기물 1개 제거']]},
 'u13.2':{p:'wK e1,wB b2,bN e5,bP:d6 f6,bK e8',s:[['tile',['e5'],'aim'],['cap','계약한 기물을 잡으면'],['mv','b2','e5'],['del','d6','slash'],['cap','주변 상대 폰도 1개 제거']]},
 'u13.3':{p:'wK e1,bK e8,bN g8,bB c8',s:[['cap','몰래 2개를 지정해 두면…'],['mv','g8','f6'],['mv','c8','e6'],['del',['f6','e6'],'slash'],['cap','연달아 움직이면 둘 다 제거']]},
 'u13.4':{p:'wK e1,wN c3,bK e8',s:[['hide','c3'],['cap','기물 1개를 2턴 동안 숨겨요'],['wait',800],['show','c3']]},
 'u14.0':{p:'wK e1,wQ d1,wN g1,'+P8+',bK e8',s:[['rain'],['cap','6턴 동안 모든 기물이 폰처럼만 움직여요'],['mv','g1','g2'],['mv','d1','d2']]},
 'u14.1':{p:'wK e1,'+BK8,s:[['tile',['a8','b8','c8','d8','e8','f8','g8','h8'],'fog'],['cap','8턴 동안 상대 기물이 ?로 가려져요']]},
 'u14.2':{p:'wK e1,bK e8,bN c6',s:[['tile',['c6'],'aim'],['cnt','c6',['3','2','1']],['del','c6','ice'],['cap','예고한 칸에 3턴 뒤 우박']]},
 'u14.3':{p:'wK e1,wN c3,wB f4,bK e8,bN d6,bB g6',s:[['big','🌀'],['par',['mv','c3','b4'],['mv','f4','g3'],['mv','d6','e5'],['mv','g6','h7']],['cap','모든 기물이 주변 빈칸으로 휩쓸려요']]},
 'u14.4':{p:'wK e1,wN c3,bK e8,bB c6,bN f6',s:[['tile',['c3','c6','f6'],'heat'],['cap','기물 3개(상대 2, 나 1)가 2턴 동안 못 움직여요']]},
 'u15.0':{p:'wK e1,wN c3,bB c6,bK e8',s:[['hide','c3'],['mv','c3','c6'],['show','c6'],['cap','땅속으로 지나가 튀어나오면 그 칸 기물 제거']]},
 'u15.1':{p:'wK e1,wP e2,bK e8',s:[['hide','e2'],['mv','e2','e6'],['show','e6'],['cap','앞으로 4칸째로 튀어나와요 (4회)']]},
 'u15.2':{p:'wK e1,wB d4,bN f7,bK e8',s:[['sel','d4'],['mv','f7','e6'],['mv','e6','f7'],['cap','고른 기물 옆에 온 기물을 밀어내요']]},
 'u15.3':{p:'wK e1,wN d4,bB a7,bK e8',s:[['mv','a7','d4'],['mv','d4','b6'],['tile',['d4'],'tomb'],['cnt','d4',['4','3','2','1']],['put','d4','wN','ghost'],['cap','잡힌 기물이 4번째 차례에 묘비에서 부활 (3회)']]},
 'u15.4':{p:'wK e1,wB c1,bN g5,bK e8',s:[['mv','c1','g5'],['put','f6','wN','echo'],['cap','잡은 상대 기물이 유령이 되어 다음 차례까지 내 편']]},
 'u16.0':{p:'wK e1,wN c3,'+P8+',bB a5,bK e8',s:[['tile',['b2','d2','g2','c3'],'vest'],['cap','폰 3개와 기물 1개가 조끼 착용'],['bump','a5','c3'],['shield','c3'],['cap','공격이나 효과를 1번 막아요']]},
 'u16.1':{p:'wK e1,'+P8,s:[['cnt','e2',['5','4','3','2','1']],['tile',['e2'],'vest'],['cap','내 차례 5번마다 폰 1개에 조끼 지급']]},
 'u16.2':{p:'wK e1,wN c3,wB f4,'+P8+',bK e8',s:[['big','FLASH'],['tile',['c3','f4','e1','a2','b2','c2','d2','e2','f2','g2','h2'],'fog'],['cap','상대 차례 2번 동안 내 기물이 ?로 보여요']]},
 'u16.3':{p:'wK e1,bK e8,bN d5',s:[['hide','d5'],['wait',500],['big','💡'],['show','d5'],['cap','내 차례 3번 동안 숨은 것이 모두 보여요']]},
 'u16.4':{p:'wK e1,bK e8,bN d5,bP:c5 e5 d6,bB d4',s:[['tile',['d5','c5','e5','d6','d4'],'aim'],['boom','d5'],['del',['d5','c5','e5','d6','d4'],'boom'],['cap','고른 칸 십자 5칸의 기물(킹 제외) 제거']]},
 'u17.0':{p:'wK e1,wN b1,wQ d1,bK e8',s:[['swap','b1','d1'],['cap','내 기물 2개의 자리를 바꿔요 (2회)']]},
 'u17.1':{p:'wK e1,wN c3,bK e8',s:[['hide','c3'],['cap','상자에 넣고 2턴 뒤…'],['mv','c3','f5'],['show','f5'],['cap','원하는 빈칸에 등장!']]},
 'u17.2':{p:'wK e1,wP d2,bK e8',s:[['mv','d2','f3'],['cap','내 폰마다 1번, 2칸 안의 빈칸으로 날아가요']]},
 'u17.3':{p:'wK e1,wN c3,bP f6,bK e8',s:[['swap','c3','f6'],['cap','내 기물 1개와 상대 폰 1개의 자리를 바꿔요 (1회)']]},
 'u17.4':{p:'wK e1,wR h3,bQ e4,bR a1,bK e8',s:[['cap','체크메이트 직전…'],['swap','e1','h3'],['cap','킹과 내 기물 1개의 자리가 바뀌어 탈출!']]},
 'u18.0':{p:'wK e1,wN c3,bQ d8,bK e8',s:[['to','d8','bF'],['cap','상대 퀸이 개구리가 돼요'],['mv','d8','d3'],['wait',200],['mv','d3','c3'],['to','c3','bQ'],['cap','개구리가 기물을 잡으면 다시 퀸으로']]},
 'u18.1':{p:'wK e1,wN c3,'+BK8,s:[['del','c3','fade'],['to',['b8','c8','f8','h8'],'bF'],['cap','내 기물 1개를 바치고 상대 기물 4개를 개구리로']]},
 'u18.2':{p:'wK e1,wN c3,bK e8',s:[['to','c3','wQ'],['mv','c3','c7'],['cnt','c7',['3','2','1']],['to','c7','wF'],['cap','3턴 동안 퀸처럼, 끝나면 개구리 (1회)']]},
 'u18.3':{p:'wK e1,wB:c1 f1,bK e8',s:[['par',['mv','c1','b6'],['mv','f1','g4']],['cap','내 비숍 전부가 무작위 빈칸으로 날아가요 (2회)']]},
 'u18.4':{p:'wK e1,wP:a2 b2,bK e8',s:[['cnt','d4',['1','2','3']],['put',['c2','d2','e2'],'wP','pop'],['cap','기물이 제거될 때마다 스택. 3스택: 내 폰 3개']]},
 'u19.0':{p:'wK e1,'+P8+',bK e8',s:[['big','☀ 태양'],['to','e2','wQ'],['cap','카드를 뒤집어요. 태양: 폰 1개가 퀸']]},
 'u19.1':{p:'wK e1,bK e8,bN g8',s:[['tile',['g8'],'aim'],['cap','이 기물을 지목하면…'],['mv','g8','f6'],['del','f6','fire'],['cap','3턴 안에 움직이면 제거']]},
 'u19.2':{p:'wK e1,bK e8,bN g8,bB c8',s:[['chain','c8','g8'],['tile',['c8','g8'],'ice'],['cap','상대 기물 2개를 3턴 동안 묶어요 (1회)']]},
 'u19.3':{p:'wK e1,wN b1,bK e8',s:[['mv','b1','c3'],['mv','c3','d5'],['big','⏪'],['mv','d5','b1'],['cap','내 기물 1개를 2턴 전 자리로 (2회)']]},
 'u19.4':{p:'wK e1,wN d4,bB a7,bK e8',s:[['mv','a7','d4'],['del','d4','fade'],['cap','내 기물을 잡으면 20% 확률로 그 기물도 사라져요']]},
 'u20.0':{p:'wK e1,wN c3,bK e8,bB f6',s:[['big','💉'],['tile',['e1','c3','e8','f6'],'drug'],['cap','빨강·파랑·보라 중 무작위 약물 (양쪽 모두)']]},
 'u20.1':{p:'wK e3,bK h8,bN g5,bP d5',s:[['tile',['c1','d1','e1','f1','g1','c2','g2','c3','g3','c4','g4','c5','d5','e5','f5','g5'],'gas'],['cap','킹 주변 5×5 가장자리에 독가스'],['del','d5','poison'],['cnt','g5',['2','1']],['del','g5','poison'],['cap','2번 머문 상대 기물 제거 (폰은 1번)']]},
 'u20.2':{p:'wK e1,wN d4,bB a7,bK e8',s:[['mv','a7','d4'],['mark','d4','☠'],['cnt','d4',['2','1']],['del','d4','poison'],['cap','내 기물을 잡은 기물은 2턴 뒤 썩어서 제거']]},
 'u20.3':{p:'wK e1,wN d4,bB a7,bK e8',s:[['sel','d4'],['mv','a7','d4'],['mv','d4','b6'],['cnt','d4',['6','4','2']],['put','d4','wN','ghost'],['cap','고른 기물이 잡히면 6턴 뒤 부활 (1회)']]},
 'u20.4':{p:'wK e1,wN c3,wB f4,bK e8',s:[['cnt','e1',['10','5','1']],['del','e1','fade'],['to',['c3','f4'],'wQ'],['cap','10번째 차례 뒤 킹이 사라지는 대신, 기물이 퀸+나이트처럼']]},
 'u21.0':{p:'wK e1,bK e8',s:[['big','OFF'],['cap','50%로 작동: 상대의 고유·뒤틀린 증강 효과가 꺼져요']]},
 'u21.1':{p:'wK e1,wR a4,bN f4,bK e8',s:[['shot','a4','f4'],['cap','가로·세로로 보이는 상대 기물 1개를 쏴요 (재장전 7번)']]},
 'u21.2':{p:'wK e1,bK e8,bN d5,bP:c5 e5 d6 d4',s:[['tile',['d5','c5','e5','d6','d4'],'aim'],['cnt','d5',['3','2','1']],['boom','d5'],['del',['d5','c5','e5','d6','d4'],'boom'],['cap','십자 구역에 미사일! 상대 기물 전부 제거 (1회)']]},
 'u21.3':{p:'wK e1,wQ d4,bP:c5 e5,bB a7,bK e8',s:[['to','d4','wV'],['cap','퀸이 EVE 기체로'],['mv','d4','d5'],['par',['mv','c5','b6'],['mv','e5','f6']],['cap','1칸씩 움직이며 주변 상대 폰을 밀어내요']]},
 'u21.4':{p:'wK e1,wQ d4,wR h4,bB a7,bR h8,bK e8',s:[['mv','a7','d4'],['mv','h8','h4'],['cnt','e4',['10']],['put',['d1','h1'],'wQ','ghost'],['cap','10번째 차례 뒤, 잡힌 기물 중 가장 강한 2개가 부활']]},
 'u22.0':{p:'wDK e1,wN c1,bB d4,bN f6,bR e7,bK h8',s:[['tile',['d2','e2','f2','d3','e3','f3','d4','e4','f4','d5','e5','f5','d6','e6','f6','d7','e7','f7','d8','e8','f8'],'aim'],['del',['d4','f6','e7'],'slash'],['cap','폭 3 × 길이 8 초승달 검기 (아군·적군 모두, 킹 제외)']]},
 'u22.1':{p:'wDK e1,wN b1,wB c1,bK e8',s:[['tile',['c6','d6','e6','f6','g6','c7','d7','e7','f7','g7','c8','d8','f8','g8'],'aim'],['mv','b1','b6'],['mv','c1','c5'],['cap','2턴 동안 룩처럼! 상대 킹 5×5 안으로는 못 들어가요']]},
 'u22.2':{p:'wDK e1,wN d4,bK e8',s:[['big','☀'],['shield','d4'],['cap','상대 증강으로 제거될 때 1번 막아요']]},
 'u22.3':{p:'wDK e1,wN d4,bB a7,bK e8',s:[['mv','a7','d4'],['put','b2','wN','ghost'],['cap','내 진영 빈칸에서 되살아나요 (최대 4번)']]},
 'u22.4':{p:'wDK e3,bK h8,bN e7',s:[['area','e3','5x5'],['mv','e3','e4'],['clr'],['mv','e4','e7'],['cap','3×3 이동과 폭 3 × 길이 8 이동을 번갈아 해요']]},
});

// 뒤틀린 고유 증강 시연 ('w캐릭터.번호'): 좋은 효과 → "대신" 대가 순서로
Object.assign(GD_SCENE,{
 'w0.0':{p:WB1,s:[['big','77%'],['to',['a1','b1','c1','d1','f1','g1','h1'],'wR'],['cap','성공 77%! 4종 중 하나로'],['cnt','d4',['7']],['del','h1','fade'],['cap','대신 7턴마다 내 기물 1개가 사라져요']]},
 'w0.1':{p:'wK e1,wN:d2 f2,'+P8.replace(' d2','').replace(' f2','')+',bK e8',s:[['big','🎲 1~3'],['to',['a2','b2','c2','e2','g2','h2'],'wQ'],['cap','1~3: 폰 전부 퀸!'],['wait',500],['big','🎲 4~6'],['del',['d2','f2','a2','b2','c2','e2','g2','h2'],'boom'],['cap','4~6: 킹 주변 3×3과 내 폰 전멸']]},
 'w0.2':{p:'wK e1,wP:a2 c2 f2 h2,bK e8',s:[['to',['a2','c2','f2','h2'],'wR'],['put',['b3','d3','e3','g3'],'wP','pop'],['tile',['a2','c2','f2','h2'],'ice'],['cap','앞줄에 폰 추가, 기존 폰은 다른 기물로. 폰이 승진하기 전까지 못 움직여요']]},
 'w0.3':{p:'wK e1,wR a1,wN b1,bB e5,bK e8',s:[['mv','e5','a1'],['put','a1','wR','ghost'],['cap','숨겨 둔 기물이 1번씩 부활'],['big','+1'],['cap','2개 부활할 때마다 상대가 한 번 더 둬요']]},
 'w0.4':{p:'wK e1,wN c4,wB d4,wR e4,'+P8+',bK e8,bP:a7 b7 c7 d7 e7 f7 g7 h7',s:[['hl',['c4','d4','e4'],'y'],['del',['a7','b7','c7','d7','e7','f7','g7','h7'],'fire'],['clr'],['cap','3개가 한 줄이면 상대 폰 전멸!'],['del',['a2','c2','e2','g2'],'fade'],['cap','대신 내 폰 절반 제거 (1회)']]},
 'w1.0':{p:WB1,s:[['to',['b1','c1','f1','g1'],'wR'],['to','d1','wP'],['cap','비숍·나이트 → 룩. 대신 퀸 → 폰']]},
 'w1.1':{p:'wK e1,wN c3,wB f4,'+P8+',bK e8',s:[['par',['shield','c3'],['shield','f4'],['shield','b2'],['shield','g2']],['cap','내 기물 4개가 1번 버텨요'],['del',['a2','d2','e2','h2'],'fade'],['cap','대신 무작위 폰 4개 제거']]},
 'w1.2':{p:'wK e1,'+P8,s:[['to',['a2','b2','c2','f2','g2','h2'],'wR'],['del',['d2','e2'],'fade'],['cap','폰 6개 → 룩. 대신 남은 폰 제거']]},
 'w1.3':{p:WB1,s:[['to',['b1','g1'],'wR'],['par',['shield','a1'],['shield','h1'],['shield','b1'],['shield','g1']],['del',['c1','f1'],'fade'],['cap','나이트 → 룩, 룩은 1번 버텨요. 대신 비숍 제거']]},
 'w1.4':{p:'wK e1,wP e3,bK a8',s:[['tile',['a6','b6','c6','d6','e6','f6','g6','h6'],'goal'],['mv','e3','e4'],['mv','e4','e5'],['mv','e5','e6'],['to','e6','wR'],['cap','4칸 앞에서 룩으로 승진. 대신 2칸 전진 못 해요']]},
 'w2.0':{p:'wK e1,wP e4,bP d5,bK a8',s:[['tile',['a5','b5','c5','d5','e5','f5','g5','h5','a4','b4','c4','d4','f4','g4','h4'],'goal'],['mv','e4','e5'],['to','e5','wQ'],['cap','3칸 앞에서 퀸으로도 승진'],['mv','d5','d4'],['to','d4','bQ'],['cap','대신 상대 폰도 3칸 앞에서 승진']]},
 'w2.1':{p:'wK d4,wN e4,bK h8',s:[['mv','d4','d7'],['cap','킹이 퀸처럼도 움직여요'],['mv','d7','e6'],['del','e4','fade'],['cap','대신 킹이 움직일 때 10%로 옆 내 기물 1개 제거']]},
 'w2.2':{p:'wK e1,wP:b2 d2 f2 h2,bK e8,bP:a7 c7 e7 g7',s:[['to',['a7','c7','e7'],'wP'],['to',['b2','h2'],'bP'],['cap','상대 폰 3~6개가 내 편. 대신 내 폰 2개가 상대 편']]},
 'w2.3':{p:'wK e1,wN d4,wB:c1 f1,bK e8',s:[['hl',['g6','g2','a6','a2','f7','b7','f1','b1','e6','c6','f5','b5','f3','b3','e2','c2'],'y'],['cap','나이트가 3+2, 2+1 둘 다 가능'],['clr'],['del',['c1','f1'],'fade'],['cap','대신 비숍 제거']]},
 'w2.4':{p:'wK e1,'+P8,s:[['to',['a2','c2','f2','h2'],'wQ'],['tile',['e1'],'ice'],['cap','폰 4개 → 퀸. 대신 10턴 동안 킹이 못 움직여요 (체크 때 제외)']]},
 'w3.0':{p:'wK e1,wP:a2 b2,bK e8',s:[['put',['c2','d2'],'wP','pop'],['del','e1','fade'],['cap','폰 2개 추가, 킹 없이도 안 져요. 대신 내 킹이 사라져요']]},
 'w3.1':{p:'wK e1,wP e4,bN f4,bB e5,bK e8',s:[['mv','e4','f4'],['cap','폰이 앞·옆 모두 공격하고 옆으로도 1칸'],['mv','f4','f5'],['cap','대신 2칸 전진 못 해요']]},
 'w3.2':{p:'wK e1,wP:c4 d4 e4,bB g6,bK e8',s:[['chain','c4','d4'],['chain','d4','e4'],['mv','g6','e4'],['swap','d4','e4'],['del','e4','fade'],['cap','사슬 폰이 잡히면 이웃 폰이 대신 희생']]},
 'w3.3':{p:'wK e1,wP d4,bN f5,bB f3,bK e8',s:[['mv','f5','d4'],['del',['d4','f3'],'boom'],['cap','잡은 기물 + 그 옆 상대 기물 1개 제거. 대신 폰은 2칸 전진 못 해요']]},
 'w3.4':{p:'wK e1,'+P8,s:[['big','70%'],['mv','d2','e3'],['cap','70%: 폰이 킹처럼'],['big','30%'],['del',['a2','b2','c2','e3','e2','f2','g2','h2'],'fade'],['cap','30%: 내 폰 전부 제거']]},
 'w4.0':{p:'wK e1,wN c3,'+BK8+',bP:a7 h7',s:[['big','HACK'],['del',['a7','h7','b8','f8','g8'],'zap'],['cap','상대 기물 5개(폰 2개 이상) 제거'],['del','c3','zap'],['cap','20%는 내 기물이 대신 제거돼요']]},
 'w4.1':{p:'wK e1,wN g1,'+P8+',bK e8',s:[['mv','e2','e4'],['mv','g1','f3'],['cap','한 차례에 2번 이동. 대신 이동할 때마다 1%로 패배']]},
 'w4.2':{p:'wK e1,'+P8,s:[['par',['to','a2','wN'],['to','c2','wR'],['to','d2','wQ'],['to','f2','wB'],['to','h2','wN']],['del',['b2','e2','g2'],'zap'],['cap','폰마다 60%는 변신, 나머지는 제거']]},
 'w4.3':{p:'wK e1,wP e2,bP e6,bK a8',s:[['mv','e2','e5'],['cap','폰이 최대 3칸. 대신 폰은 못 잡아요']]},
 'w4.4':{p:'wK e1,wQ d1,wR a1,wN b1,wB c1,bK e8',s:[['big','BUG'],['par',['mv','a1','c4'],['mv','b1','g3'],['mv','c1','a5'],['mv','d1','e3']],['par',['to','g3','wB'],['to','a5','wN']],['cap','위치 섞기 + 50%로 다른 기물로 변신']]},
 'w5.0':{p:'wK e1,'+P8,s:[['cnt','e4',['1','2','3']],['par',['to','b2','wN'],['to','c2','wB'],['to','d2','wR'],['to','e2','wQ'],['to','g2','wN']],['del','c2','fade'],['cap','세 번째 차례에 바로 수확. 대신 30%는 시들어요']]},
 'w5.1':{p:'wK e1,wR a4,bR h5,bK e8',s:[['tile',['d4','e4','d5','e5'],'farm'],['mv','a4','g4'],['mv','h5','f5'],['cap','농지를 나만 지나가요. 대신 8턴 뒤 사라져요']]},
 'w5.2':{p:'wK e1,bQ e7,bK h8',s:[['mv','e7','e4'],['shield','e1'],['tile',['e1'],'ice'],['cap','15턴 전까지 체크되지 않아요. 대신 그동안 킹이 못 움직여요']]},
 'w5.3':{p:'wK e1,wN:b1 g1,wB c1,'+P8+',bK e8',s:[['del',['a2','b2','c2'],'fade'],['to',['b1','g1','c1'],'wQ'],['cap','폰 3개를 바치면 내 기물 3개가 퀸으로']]},
 'w5.4':{p:'wK e1,wP e2,bK a8',s:[['mv','e2','e7'],['tile',['e7'],'ice'],['cap','폰이 최대 6칸! 대신 4칸 이상 가면 다음 차례에 못 움직여요']]},
 'w6.0':{p:'wK e1,'+P8,s:[['to',['a2','b2','c2','e2','f2','h2'],'wS'],['del',['d2','g2'],'fade'],['cap','80% 프린세스 변신. 대신 변신 못 한 폰 제거']]},
 'w6.1':{p:'wK e1,wN g1,wQ d1,wB c1,wP:a2 b2 c2 e2 h2,bK e8',s:[['mv','g1','g6'],['mv','c1','g5'],['cap','첫 차례 2번 동안 모든 기물이 퀸처럼'],['tile',['d1'],'ice'],['cap','대신 그 뒤 3턴 동안 퀸이 못 움직여요']]},
 'w6.2':{p:'wK e1,'+P8,s:[['to',['a2','c2','d2','f2','h2'],'wS'],['tile',['a2','c2','d2','f2','h2'],'ice'],['cap','폰 5개 → 프린세스. 대신 내 차례 4번 동안 못 움직여요']]},
 'w6.3':{p:'wK e1,wN g1,bB a7,bK e8',s:[['mv','g1','d2'],['mv','a7','d4'],['mv','d4','d2'],['cap','3+1로 움직이고'],['mv','a7','a7'],['put','g1','wN','ghost'],['cap','1번 처음 자리로 부활. 대신 움직인 다음 차례엔 못 써요']]},
 'w6.4':{p:'wK e1,'+P8,s:[['to',['c2','f2'],'wS'],['par',['shield','c2'],['shield','f2']],['tile',['c2','f2'],'ice'],['cap','폰 2개 → 프린세스, 3번째 차례까지 무적. 대신 못 움직여요']]},
 'w7.1':{p:'wK e1,wN d4,bB a7,bK e8',s:[['mv','a7','d4'],['put',['c4','e4','d5','d3'],'wP','pop'],['cap','잡히면 동서남북 빈칸 전부에 폰 생성 (2회)']]},
 'w7.2':{p:'wK e1,bK e8',s:[['cnt','e4',['8','4','1']],['put',['c3','d4','f4','g3'],'wP','drop'],['cap','내 차례 8번 뒤 폰 4개 도착']]},
 'w7.3':{p:'wK e1,wN d2,bR d8,wB d5,bP e6,bK h8',s:[['tile',['a1','b1','c1','d1','e1','f1','g1','h1','a2','b2','c2','d2','e2','f2','g2','h2'],'home'],['bump','d8','d2'],['shield','d2'],['cap','회피 40%'],['bump','d5','e6'],['cap','대신 밖에서 공격 실패도 40%']]},
 'w7.4':{p:WB1+','+P8,s:[['big','50%'],['to',['a1','b1','c1','f1','g1','h1','a2','b2','c2','d2','e2','f2','g2','h2'],'wQ'],['cap','50% 대박: 기물 전부 퀸! / 50% 꽝']]},
 'w11.0':{p:WB1+','+P8,s:[['par',['to',['a1','h1'],'#車'],['to',['b1','g1'],'#馬'],['to',['c1','f1'],'#象'],['to','d1','#士'],['to','e1','#楚'],['to',['a2','c2','e2','g2'],'#卒']],['del',['b2','d2','f2','h2'],'fade'],['put','d3','#車','pop'],['put','f3','#包','pop'],['del','g2','fade'],['cap','장기 기물 + 차·포 추가. 대신 졸 1개 제거']]},
 'w11.1':{p:'wK e1,wN d4,bB a7,bK e8',s:[['bump','a7','d4'],['shield','d4'],['cap','처음 5수 동안 내 기물은 안 잡혀요. 대신 나도 못 잡아요']]},
 'w11.2':{p:'wK e1,wN:b1 g1,'+P8,s:[['to',['a2','b2','c2','d2','e2','f2','g2','h2'],'wO'],['put',['c4','d4','e4','f4'],'wO','pop'],['del','g1','fade'],['cap','바둑돌 + 4개 추가. 대신 나이트 1개 제거']]},
 'w11.3':{p:'wK e1,'+P8+',bK e8',s:[['big','UNO ×2'],['cnt','d5',['7','+2','⊘','4']],['cap','2장씩 손에 모아 골라서 내요 (최대 7장)']]},
 'w12.0':{p:'wK e1,wB c1,'+P8+',bK e8',s:[['big','원샷 ×3'],['mv','d2','d4'],['mv','c1','g5'],['tile',['e2'],'ice'],['cap','원샷 3번. 대신 쓸 때마다 폰 1개가 취해 1턴 못 움직여요']]},
 'w12.1':{p:'wK e1,wN g1,wR a1,'+P8+',bK e8',s:[['mv','e2','f4'],['mv','g1','g5'],['tile',['a1'],'ice'],['cap','모든 기물이 60%로 다른 기물처럼. 대신 20%로 못 움직여요']]},
 'w12.2':{p:'wK e1,wB d4,wP e2,bN f6,bK e8',s:[['mv','d4','f6'],['big','팁 +2'],['to','e2','wR'],['cap','팁 2배. 대신 내 기물이 잡히면 팁 1개 잃어요']]},
 'w12.3':{p:'wK e1,wN c3,'+BK8,s:[['tile',['b8','c8','f8','g8','c3'],'ice'],['cap','상대 기물 4개를 얼려요. 대신 내 기물 1개도 얼어요']]},
 'w12.4':{p:'wK e1,wN d4,bB f5,bK e8',s:[['tile',['d4','f5','b3','g6'],'seat'],['cap','단골 자리 4곳. 대신 상대 기물도 거기서 안 잡혀요']]},
 'w13.0':{p:'wK e1,wB c2,'+P8.replace('c2 ','')+',bK e8,bR h7,bN b6',s:[['tile',['h7','b6'],'aim'],['mv','c2','h7'],['cap','표적 2개!'],['cnt','b6',['5','…','0']],['del','a2','fade'],['cap','5턴 안에 다 못 잡으면 내 폰 1개 제거']]},
 'w13.1':{p:'wK e1,wB d4,bN f6,'+BK8,s:[['mv','d4','f6'],['big','2'],['del','h8','slash'],['cap','2개 잡을 때마다 제거권. 대신 내 기물이 잡히면 1 깎여요']]},
 'w13.2':{p:'wK e1,wB b2,bN e5,bP:d6 f6,bB e6,bK h8',s:[['tile',['e5'],'aim'],['mv','b2','e5'],['del',['d6','f6','e6'],'slash'],['cap','잡으면 주변 상대 기물 전부 제거. 대신 10턴 안에 못 잡으면 내 퀸 제거']]},
 'w13.3':{p:'wK e1,wN c3,bK e8,bN g8',s:[['tile',['g8','c3'],'aim'],['mv','g8','f6'],['del','f6','slash'],['cap','표식 기물이 하나만 움직여도 제거. 대신 내 기물 1개에도 표식']]},
 'w13.4':{p:'wK e1,wN c3,bK e8',s:[['hide','c3'],['cap','4턴 동안 숨어요. 대신 숨은 동안은 아무것도 못 잡아요'],['wait',900],['show','c3']]},
 'w14.0':{p:'wK e1,wQ d1,wN g1,'+P8+',bK e8',s:[['rain'],['rain'],['cap','10턴 동안 비. 대신 1회만']]},
 'w14.1':{p:'wK e1,'+BK8+',bP:a7 b7 c7 d7 e7 f7 g7 h7',s:[['tile',['a8','b8','c8','d8','e8','f8','g8','h8','a7','b7','c7','d7','e7','f7','g7','h7'],'fog'],['cap','12턴 동안 안개. 대신 1회만']]},
 'w14.2':{p:'wK e1,bK e8,bN c6,bB f5,bP h4',s:[['tile',['c6','f5','h4'],'aim'],['cnt','f5',['3','2','1']],['del',['c6','f5','h4'],'ice'],['cap','우박이 3칸에 동시에. 대신 2회만']]},
 'w14.3':{p:'wK e1,wN c3,bK e8,bN d6,bB g6',s:[['big','🌀'],['par',['mv','d6','b4'],['mv','g6','e4']],['cap','상대 기물은 2칸씩 휩쓸려요. 대신 1회만']]},
 'w14.4':{p:'wK e1,bK e8,bB c6,bN f6,bR a8,bQ d8',s:[['tile',['c6','f6','a8','d8'],'heat'],['cap','상대 기물 4개가 3턴 동안 못 움직여요. 대신 1회만']]},
 'w15.0':{p:'wK e1,wN c3,bB c6,bP:b6 d6 c7,bK e8',s:[['hide','c3'],['mv','c3','c6'],['show','c6'],['del',['b6','d6','c7'],'boom'],['cap','튀어나올 때 상하좌우 상대 기물도 제거. 대신 4턴이면 숨이 막혀요']]},
 'w15.1':{p:'wK e1,wP e2,bK a8',s:[['hide','e2'],['mv','e2','e8'],['show','e8'],['cap','6칸째로 튀어나와요 (6회). 막혀 있으면 못 써요']]},
 'w15.2':{p:'wK e1,wB d4,wR f2,bN e7,bP g2,bK h8',s:[['sel','d4'],['sel','f2'],['mv','e7','e5'],['mv','e5','e6'],['del','g2','fade'],['cap','2개를 골라요. 대신 밀려날 곳이 없으면 그 기물이 사라져요 (아군 포함)']]},
 'w15.3':{p:'wK e1,wN d4,bB a7,bK e8',s:[['mv','a7','d4'],['mv','d4','b6'],['tile',['d4'],'tomb'],['cnt','d4',['2','1']],['put','d4','wP','ghost'],['cap','묘비 5번, 두 번째 차례에 부활. 대신 부활하면 폰이 돼요']]},
 'w15.4':{p:'wK e1,wB c1,wP:e2 f2,bN g5,bK e8',s:[['mv','c1','g5'],['put','f6','wN','echo'],['cap','유령이 3턴 머물러요'],['cnt','f6',['3','2','1']],['del',['f6','f2'],'fade'],['cap','대신 사라질 때 옆 내 폰 1개를 데려가요']]},
 'w16.0':{p:'wK e1,wN c3,'+P8+',bK e8',s:[['tile',['a2','b2','c2','d2','e2','f2','g2','h2','c3'],'vest'],['del',['b2','g2'],'fade'],['cap','폰 전부와 기물 1개가 조끼 착용. 대신 무작위 폰 2개 제거']]},
 'w16.1':{p:'wK e1,wN c3,'+P8,s:[['cnt','e2',['3','2','1']],['tile',['e2'],'vest'],['tile',['c3'],'ice'],['cap','3번마다 보급. 대신 보급 오는 차례에 기물 1개가 못 움직여요']]},
 'w16.2':{p:'wK e1,wN c3,'+P8+',bK e8,bN f6,bB c6',s:[['big','FLASH ×3'],['tile',['c3','e1','a2','b2','c2','d2','e2','f2','g2','h2'],'fog'],['cap','섬광탄 3회, 상대 차례 3번 동안'],['tile',['e8','f6','c6'],'fog'],['cap','대신 쓴 뒤 나도 상대 기물이 ?로 보여요']]},
 'w16.3':{p:'wK e1,wN c3,bK e8,bN d5',s:[['hide','d5'],['hide','c3'],['big','💡'],['show','d5'],['show','c3'],['cap','끝까지 숨은 것이 다 보여요 (1회). 대신 상대도 내 숨은 것을 봐요']]},
 'w16.4':{p:'wK e1,wN d2,bK e8,bN d5,bP:c5 e5 c6 e6 d6 c4 e4 d4',s:[['tile',['c4','d4','e4','c5','d5','e5','c6','d6','e6'],'aim'],['boom','d5'],['del',['c4','d4','e4','c5','d5','e5','c6','d6','e6'],'boom'],['cap','3×3으로 터져요 (1회). 대신 20%는 불발되어 내 킹 주변에서 터져요']]},
 'w17.0':{p:'wK e1,wN b1,wQ d1,'+P8,s:[['swap','b1','d1'],['del','h2','fade'],['cap','자리 바꾸기 4회. 대신 쓸 때마다 내 폰 1개가 사라져요']]},
 'w17.1':{p:'wK e1,wN c3,bK e8',s:[['hide','c3'],['cnt','c3',['4','3','2','1']],['mv','c3','f5'],['to','f5','wB'],['show','f5'],['cap','상자에서 나오면 한 단계 승급. 대신 4턴 동안 상자 속']]},
 'w17.2':{p:'wK e1,wP d2,bK e8',s:[['mv','d2','f6'],['tile',['f6'],'ice'],['cap','판 위 아무 빈칸으로 날아가요 (마지막 줄 제외). 대신 다음 차례에 못 움직여요']]},
 'w17.3':{p:'wK e1,wN c3,bQ f6,bK e8',s:[['swap','c3','f6'],['tile',['f6'],'ice'],['cap','상대 기물(킹 제외)과 자리 바꾸기 2회. 대신 2턴 동안 못 움직여요']]},
 'w17.4':{p:'wK e1,wR h3,wN b1,bQ e4,bK e8',s:[['swap','e1','h3'],['del','b1','fade'],['cap','탈출 마술 2회. 대신 탈출할 때마다 내 기물 1개가 사라져요']]},
 'w18.0':{p:'wK e1,wQ d1,bQ d8,bR:a8 h8,bK e8',s:[['to',['d8','a8','h8'],'bF'],['to','d1','wF'],['cap','상대 퀸·룩 전부 개구리 (잡아도 안 풀림). 대신 내 퀸도 개구리']]},
 'w18.1':{p:'wK e1,wN c3,'+BK8,s:[['del','c3','fade'],['to',['a8','b8','c8','f8','h8'],'bF'],['cap','내 기물 1개를 바치고 상대 기물 5개를 개구리로']]},
 'w18.2':{p:'wK e1,wN c3,bK e8',s:[['to','c3','wQ'],['mv','c3','c7'],['cnt','c7',['5','3','1']],['del','c7','poison'],['cap','5턴 동안 퀸처럼. 대신 끝나면 그 기물이 사라져요']]},
 'w18.3':{p:'wK e1,wB:c1 f1,wN:b1 g1,bK e8',s:[['par',['mv','c1','b6'],['mv','f1','g4'],['mv','b1','d5'],['mv','g1','e6']],['tile',['b6','g4','d5','e6'],'ice'],['cap','비숍·나이트 전부 날아가요 (3회). 대신 다음 차례에 못 움직여요']]},
 'w18.4':{p:'wK e1,wN c3,wP:a2 b2,bK e8',s:[['cnt','d4',['2','4','6']],['put',['c2','d2','e2'],'wP','pop'],['to','c3','wF'],['cap','스택이 2개씩. 대신 쓰면 내 기물 1개도 개구리']]},
 'w19.0':{p:'wK e1,'+P8+',bK e8,bN f6',s:[['big','☀ + 🗼'],['to','e2','wQ'],['del','f6','fire'],['cap','광기 고정: 타로 카드를 한 번에 2장']]},
 'w19.1':{p:'wK e1,bK e8,bN g8,bB c8',s:[['tile',['g8','c8'],'aim'],['mv','g8','f6'],['del','f6','fire'],['cap','광기 고정: 예언할 때 2개를 지목']]},
 'w19.2':{p:'wK e1,wN c3,'+BK8,s:[['tile',['b8','c8','f8','g8','c3'],'ice'],['cap','광기 고정: 상대 4개를 묶는 대신 내 기물 1개도 묶여요']]},
 'w19.3':{p:'wK e1,wN b1,bK e8,bB c8',s:[['mv','c8','f5'],['mv','f5','h3'],['big','⏪'],['mv','h3','c8'],['cap','광기 고정: 상대 기물도 2턴 전 자리로']]},
 'w19.4':{p:'wK e1,wN d4,wB e3,bB a7,bK e8',s:[['mv','a7','d4'],['del','d4','fade'],['cap','35%로 잡은 기물도 사라져요'],['del','e3','fade'],['cap','대신 잡힐 때 10%로 옆 내 기물도 사라져요']]},
});

/* ───── 판 그리기 ───── */
const gdXY=s=>[s.charCodeAt(0)-97,+s[1]-1];
const gdPos=s=>{const[x,y]=gdXY(s);return`left:${x*12.5}%;top:${(7-y)*12.5}%`};
function gdParse(p){const L=[];for(const t of p.split(',').map(x=>x.trim()).filter(Boolean)){const m=t.match(/^(\S+?)[: ](.*)$/);if(!m)continue;for(const sq of m[2].split(' ').filter(Boolean))L.push([m[1],sq])}return L}
const gdSleep=ms=>new Promise(r=>setTimeout(r,ms*(window.__gdFast||1))); // __gdFast: 점검용 빨리 감기
function gdBoardHtml(){let c='';for(let y=7;y>=0;y--)for(let x=0;x<8;x++)c+=`<i class="${(x+y)%2?'gdL':'gdD'}"></i>`;
  return`<div class="gdb" id="gdb"><div class="gdcells">${c}</div><div class="gdhl" id="gdhl"></div><div class="gdpcs" id="gdpcs"></div><div class="gdfx" id="gdfx"></div><div class="gdfl"><span>a</span><span>b</span><span>c</span><span>d</span><span>e</span><span>f</span><span>g</span><span>h</span></div></div><p class="gdcap" id="gdcap"></p>`}
// 한 장면 재생 (끝나면 잠깐 쉬고 처음부터 반복). 다른 증강을 고르면 run 번호가 바뀌어 멈춤
async function gdPlay(key,run){const sc=GD_SCENE[key],P=document.getElementById('gdpcs');if(!sc||!P)return;
  const alive=()=>run==GS.run&&P.isConnected,IM=API.IM,at={};
  const face=(e,k)=>{e.dataset.k=k;e.innerHTML=k[0]=='#'?`<b class="gdtxt">${k.slice(1)}</b>`:`<img src="${IM[k]||''}" alt="">`};
  const img=(k,s,cls='')=>{const e=document.createElement('div');e.className='gdp'+(cls?' gq-'+cls:'');face(e,k);e.style.cssText=gdPos(s);P.appendChild(e);at[s]=e;return e};
  const H=document.getElementById('gdhl'),F=document.getElementById('gdfx'),cap=document.getElementById('gdcap');
  const fx=(s,cls,txt='',life=900)=>{const d=document.createElement('div');d.className='gdf gq-'+cls;d.style.cssText=gdPos(s);if(txt)d.textContent=txt;F.appendChild(d);setTimeout(()=>d.remove(),life);return d};
  const gone=(s,cls)=>{const e=at[s];if(!e)return;delete at[s];e.classList.add('gq-out','gq-'+(cls||'fade'));setTimeout(()=>e.remove(),700)};
  const hl=(L,c)=>{for(const s of L){const d=document.createElement('div');d.className='gdh gq-'+c;d.style.cssText=gdPos(s);H.appendChild(d)}};
  const many=v=>Array.isArray(v)?v:[v];
  const step=async st=>{if(!alive())return;const[t,a,b,c]=st;
    if(t=='par'){await Promise.all(st.slice(1).map(step));return}
    if(t=='cap'){cap.textContent=a;cap.classList.remove('gq-pop');void cap.offsetWidth;cap.classList.add('gq-pop');await gdSleep(900);return}
    if(t=='wait'){await gdSleep(a);return}
    if(t=='mv'){const e=at[a];if(!e)return;if(at[b])gone(b,'take');delete at[a];at[b]=e;e.style.cssText=gdPos(b);e.classList.add('gq-mov');await gdSleep(650);e.classList.remove('gq-mov');return}
    if(t=='bump'){const e=at[a];if(!e)return;const[x1,y1]=gdXY(a),[x2,y2]=gdXY(b),mx=x1+(x2-x1)*.72,my=y1+(y2-y1)*.72;e.style.cssText=`left:${mx*12.5}%;top:${(7-my)*12.5}%`;e.classList.add('gq-mov');await gdSleep(420);fx(b,'hit');e.style.cssText=gdPos(a);await gdSleep(480);e.classList.remove('gq-mov');return}
    if(t=='to'){for(const s of many(a)){const e=at[s];if(!e)continue;face(e,b);e.classList.remove('gq-glow','gq-sniper');void e.offsetWidth;e.classList.add(c=='sniper'?'gq-sniper':'gq-glow');fx(s,'spark')}await gdSleep(800);return}
    if(t=='put'){for(const s of many(a)){const e=img(b,s,c||'pop');if(c=='ghost')fx(s,'ghostfx','',1200)}await gdSleep(750);return}
    if(t=='del'){for(const s of many(a)){if(b=='boom'||b=='fire')fx(s,b=='fire'?'fire':'burst');if(b=='zap')fx(s,'zapfx');if(b=='poison')fx(s,'poifx');if(b=='slash')fx(s,'slashfx');if(b=='ice')fx(s,'icefx');if(b=='suck')fx(s,'suckfx');gone(s,b)}await gdSleep(b=='fire'?900:700);return}
    if(t=='boom'){const[x,y]=gdXY(a);for(let dx=-1;dx<=1;dx++)for(let dy=-1;dy<=1;dy++){const X=x+dx,Y=y+dy;if(X<0||X>7||Y<0||Y>7)continue;fx(String.fromCharCode(97+X)+(Y+1),'boomc','',1000)}await gdSleep(350);return}
    if(t=='shield'){fx(a,'shld','',1300);await gdSleep(900);return}
    if(t=='hl'){hl(many(a),b);await gdSleep(500);return}
    if(t=='area'){const[x,y]=gdXY(a),L=[];for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++){if(!dx&&!dy)continue;const X=x+dx,Y=y+dy;if(X<0||X>7||Y<0||Y>7)continue;if(b=='plus'&&!(Math.abs(dx)<=1&&Math.abs(dy)<=1||!dx||!dy))continue;const s=String.fromCharCode(97+X)+(Y+1);if(at[s]&&at[s].dataset.k[0]=='w')continue;L.push(s)}hl(L,'y');await gdSleep(500);return}
    if(t=='clr'){H.querySelectorAll('.gq-y,.gq-g,.gq-r').forEach(d=>d.remove());for(const e of Object.values(at))e.classList.remove('gq-sel');return}
    if(t=='sel'){at[a]?.classList.add('gq-sel');await gdSleep(500);return}
    if(t=='cnt'){for(const n of b){if(!alive())return;fx(a,'cnt',n,560);await gdSleep(560)}return}
    if(t=='mark'){const e=at[a];if(e)e.classList.add('gq-poisoned');fx(a,'mk',b,1600);await gdSleep(500);return}
    if(t=='wall'){for(const s of a){const d=document.createElement('div');d.className='gdh gq-wall';d.style.cssText=gdPos(s);H.appendChild(d)}await gdSleep(800);return}
    if(t=='tile'){for(const s of many(a)){const d=document.createElement('div');d.className='gdh gq-t gq-t-'+b;d.style.cssText=gdPos(s);H.appendChild(d)}await gdSleep(650);return}
    if(t=='chain'){const[x1,y1]=gdXY(a),[x2,y2]=gdXY(b),d=document.createElement('div'),W=H.clientWidth||300,c=W/8,px=(x1+.5)*c,py=(7.5-y1)*c,qx=(x2+.5)*c,qy=(7.5-y2)*c;
      d.className='gdchn';d.style.cssText=`left:${px}px;top:${py}px;width:${Math.hypot(qx-px,qy-py)}px;transform:rotate(${Math.atan2(qy-py,qx-px)}rad)`;H.appendChild(d);await gdSleep(450);return}
    if(t=='swap'){const e1=at[a],e2=at[b];if(e1&&e2){at[a]=e2;at[b]=e1;e1.style.cssText=gdPos(b);e2.style.cssText=gdPos(a);fx(a,'spark');fx(b,'spark');e1.classList.add('gq-mov');e2.classList.add('gq-mov');await gdSleep(700);e1.classList.remove('gq-mov');e2.classList.remove('gq-mov')}return}
    if(t=='hide'){at[a]?.classList.add('gq-hid');fx(a,'smoke');await gdSleep(600);return}
    if(t=='show'){at[a]?.classList.remove('gq-hid');fx(a,'spark');await gdSleep(600);return}
    if(t=='big'){const d=document.createElement('div');d.className='gdbig';d.textContent=a;F.appendChild(d);setTimeout(()=>d.remove(),1100);await gdSleep(1000);return}
    if(t=='rain'){const d=document.createElement('div');d.className='gdrain';F.appendChild(d);setTimeout(()=>d.remove(),2600);await gdSleep(700);return}
    if(t=='shot'){const[x1,y1]=gdXY(a),[x2,y2]=gdXY(b),d=document.createElement('div');d.className='gdf gq-beam';const vert=x1==x2;
      d.style.cssText=vert?`left:${x1*12.5+5.5}%;top:${(7-Math.max(y1,y2))*12.5+6}%;width:1.6%;height:${Math.abs(y2-y1)*12.5}%`:`top:${(7-y1)*12.5+5.5}%;left:${Math.min(x1,x2)*12.5+6}%;height:1.6%;width:${Math.abs(x2-x1)*12.5}%`;
      F.appendChild(d);setTimeout(()=>d.remove(),700);if(at[b]&&at[b].dataset.k[0]!=at[a]?.dataset.k[0]){fx(b,'burst');gone(b,'shot')}await gdSleep(800);return}
  };
  while(alive()){P.innerHTML='';H.innerHTML='';F.innerHTML='';cap.textContent='';for(const k in at)delete at[k];
    for(const[k,s]of gdParse(sc.p))img(k,s);
    await gdSleep(700);
    for(const st of sc.s){if(!alive())return;await step(st);await gdSleep(120)}
    await gdSleep(1600)}
}

/* ───── 화면 ───── */
function gdList(){const{C,OF}=API;return C.map(([n,d],k)=>({n,d,k,c:OF[n]||'etc'}))}
function gdTiersOf(k){const{GOLD,DIA,NODIA}=API,L=[['n','일반']];if(GOLD[k])L.push(['g','골드']);if(DIA[k]&&!NODIA.includes(k))L.push(['d','다이아']);return L}
function gdText(k,t){const{C,GOLD,DIA}=API;const v=t=='g'?GOLD[k]:t=='d'?DIA[k]:C[k];return v||C[k]}
const gdIcon=n=>`<svg viewBox="0 0 24 24" fill="currentColor">${API.IC[n]||'<circle cx="12" cy="12" r="6"/>'}</svg>`;
function gdHome(){return`<div class="gdw gdhome">
  <div class="gdtop"><button class="gdbk" onclick="GUIDE.back()" aria-label="뒤로">◀</button><b>설명서</b><span></span></div>
  <div class="gdhero"><img class="gdmg" src="ui/guide_g.webp" alt="마스터G"><div class="gdsay"><b>마스터G</b><p>어서 와요! 이 보드의 증강은 제가 알려 드릴게요.<br>궁금한 쪽을 골라 보세요.</p></div></div>
  <div class="gdpick"><button onclick="GUIDE.open('common')"><b>공용 증강</b><small>5·10·15번째 턴에 나오는 증강 ${API.C.length}개</small></button>
  <button onclick="GUIDE.open('chars')"><b>캐릭터 고유 증강</b><small>캐릭터마다 다른 고유 증강 5개</small></button></div>
  <p class="gdnote">증강 체스에서는 킹만 남으면 패배해요.</p></div>`}
function gdCommon(){const L=gdList(),{CAT}=API,show=L.filter(x=>GS.tab=='all'||x.c==GS.tab),cur=L[GS.k]||L[0],tiers=gdTiersOf(cur.k);
  if(!tiers.some(([t])=>t==GS.tier))GS.tier='n';
  const[nm,txt]=gdText(cur.k,GS.tier),i=show.indexOf(cur),hide=GD_HIDE.includes(cur.k),[cn,col]=CAT[cur.c];
  return`<div class="gdw gdcom">
  <div class="gdtop"><button class="gdbk" onclick="GUIDE.open('home')" aria-label="뒤로">◀</button><b>공용 증강 설명서</b><span>${i+1} / ${show.length}</span></div>
  <div class="gdtabs2">${[['all','전체'],...Object.entries(CAT).map(([k,[n]])=>[k,n])].map(([k,n])=>`<button class="${GS.tab==k?'on':''}" style="${k!='all'?'--gc:'+CAT[k][1]:''}" onclick="GUIDE.tab('${k}')">${n}</button>`).join('')}</div>
  <div class="gdchips" id="gdchips">${show.map(x=>`<button class="${x.k==cur.k?'on':''}" style="--gc:${CAT[x.c][1]}" onclick="GUIDE.pick(${x.k})"><i>${gdIcon(x.n)}</i>${gdEsc(x.n)}</button>`).join('')}</div>
  <div class="gdmain"><div class="gdstage">
    <div class="gdtier">${tiers.map(([t,l])=>`<button class="t${t} ${GS.tier==t?'on':''}" onclick="GUIDE.tier('${t}')">${l}</button>`).join('')}</div>
    ${hide?'<div class="gdb gdnone"><span>?</span></div><p class="gdcap"></p>':gdBoardHtml()}</div>
  <div class="gdtalk"><img class="gdmg" src="ui/guide_g.webp" alt="마스터G"><div class="gdsay"><em style="--gc:${col}">${cn}</em><b>${gdEsc(nm)}</b><p>${gdEsc(txt)}</p></div></div></div>
  <div class="gdnav"><button ${i<=0?'disabled':''} onclick="GUIDE.step(-1)">‹ 이전</button><button ${i>=show.length-1?'disabled':''} onclick="GUIDE.step(1)">다음 ›</button></div></div>`}
// 캐릭터 고유 증강: 캐릭터 고르기 → 그 캐릭터의 고유 증강
function gdChars(){const L=API.chars();return`<div class="gdw gdcom">
  <div class="gdtop"><button class="gdbk" onclick="GUIDE.open('home')" aria-label="뒤로">◀</button><b>캐릭터 고유 증강</b><span>${L.length}명</span></div>
  <div class="gdtalk gdtalk2"><img class="gdmg" src="ui/guide_g.webp" alt="마스터G"><div class="gdsay"><b>마스터G</b><p>누구의 증강이 궁금해요?<br>캐릭터를 눌러 보세요.</p></div></div>
  <div class="gdcg">${L.map(c=>`<button class="${c.lim?'lim':''}" onclick="GUIDE.ch(${c.i})"><img src="${c.f}" alt=""><b>${gdEsc(c.n)}</b>${c.lim?'<small>한정판</small>':''}</button>`).join('')}</div></div>`}
function gdChar(){const c=API.chars().find(x=>x.i==GS.ch);if(!c){GS.page='chars';return gdChars()}
  const L=API.A[c.i]||[],k=Math.min(GS.uk,L.length-1),[nm,line]=L[k]||['',''],tw=(API.TWIST[c.i]||[]).includes(k)&&API.TWE[c.i]?.[k];if(!tw)GS.ut='n';
  const W=GS.ut=='w',ef=W?API.TWE[c.i][k]:API.EFX[c.i]?.[k]||line,key=(W?'w':'u')+c.i+'.'+k,has=!!GD_SCENE[key];
  return`<div class="gdw gdcom">
  <div class="gdtop"><button class="gdbk" onclick="GUIDE.open('chars')" aria-label="뒤로">◀</button><img class="gdface" src="${c.f}" alt=""><b>${gdEsc(c.n)}</b><span>${k+1} / ${L.length}</span></div>
  <div class="gdchips" id="gdchips">${L.map(([n],j)=>`<button class="${j==k?'on':''}" onclick="GUIDE.uk(${j})">${gdEsc(n)}</button>`).join('')}</div>
  <div class="gdmain"><div class="gdstage ${W?'gdtw':''}">${tw?`<div class="gdtier"><button class="tn ${W?'':'on'}" onclick="GUIDE.ut('n')">일반</button><button class="tw ${W?'on':''}" onclick="GUIDE.ut('w')">뒤틀린</button></div>`:''}${has?gdBoardHtml():'<div class="gdb gdnone"><span>?</span></div><p class="gdcap">효과 없음</p>'}</div>
  <div class="gdtalk"><img class="gdmg" src="ui/guide_g.webp" alt="마스터G"><div class="gdsay"><em style="--gc:${W?'#7a3cff':'#2f86e8'}">${gdEsc(c.n)}${W?' · 뒤틀린':''}</em><b>${gdEsc(W?'뒤틀린 '+nm:nm)}</b><p>${gdEsc(ef)}</p></div></div></div>
  <div class="gdnav"><button ${k<=0?'disabled':''} onclick="GUIDE.uk(${k-1})">‹ 이전</button><button ${k>=L.length-1?'disabled':''} onclick="GUIDE.uk(${k+1})">다음 ›</button></div></div>`}
function view(api){API=api;return GS.page=='common'?gdCommon():GS.page=='chars'?gdChars():GS.page=='char'?gdChar():gdHome()}
// 화면이 새로 그려진 뒤: 시연 시작 (같은 판이면 그대로 둠)
function paint(){const b=document.getElementById('gdb');if(!b||b.dataset.on==String(GS.run))return;let k2;
  if(GS.page=='char')k2=(GS.ut=='w'?'w':'u')+GS.ch+'.'+GS.uk;else{const L=gdList(),cur=L[GS.k]||L[0],key=cur.k+GS.tier;k2=GD_SCENE[key]?key:cur.k+'n'}const run=++GS.run;b.dataset.on=run;gdPlay(k2,run);
  const ch=document.querySelector('#gdchips .on');if(ch)ch.scrollIntoView({block:'nearest',inline:'center'})}
const redraw=()=>{GS.run++;API.draw()};
window.GUIDE={view,paint,
  back(){GS.run++;GS.page='home';API.back()},
  open(p){GS.page=p;if(p=='common'){GS.tab='all'}redraw()},
  tab(t){GS.tab=t;const L=gdList().filter(x=>t=='all'||x.c==t);if(L.length&&!L.some(x=>x.k==GS.k))GS.k=L[0].k;GS.tier='n';redraw()},
  pick(k){GS.k=k;GS.tier='n';redraw()},
  tier(t){GS.tier=t;redraw()},
  step(d){const L=gdList().filter(x=>GS.tab=='all'||x.c==GS.tab),i=L.findIndex(x=>x.k==GS.k),n=L[i+d];if(n){GS.k=n.k;GS.tier='n';redraw()}},
  ch(i){GS.ch=i;GS.uk=0;GS.ut='n';GS.page='char';redraw()},
  uk(j){GS.uk=Math.max(0,j);GS.ut='n';redraw()},
  ut(t){GS.ut=t;redraw()},
  stop(){GS.run++}};
})(); // 설명서 방 끝
