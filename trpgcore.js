// TRPG 모드 규칙과 표. 카드·아이템·몬스터는 이 파일의 표만 고치면 돼요. 화면(trpg.js)과 자동 시험(node)이 같은 파일을 씀
(function(root,make){const T=make();if(typeof module!='undefined'&&module.exports)module.exports=T;else root.DQCORE=T})(typeof window!='undefined'?window:this,()=>{
/* 카드: n×d면 주사위, st 능력치(half면 ÷2 내림), b 더하기, el/ev 원소
   k: atk 겨루기 / dodge 회피 / block 보호막 / heal 회복 / draw 뽑기 / think 생각 / buff / curse
   all 전체, pierce 관통, again 1장 더, hits 여러 번, cast 캐스팅, once 전투당 1번, sure 확정, fix 고정 피해, w 이겼을 때 */
const A=(nm,n,d,o={})=>({nm,k:'atk',n,d,...o}),C={
 // 기본 덱
 hit:A('타격',1,8),heal:{nm:'회복',k:'heal',n:2,d:6},think:{nm:'생각',k:'think'},curse:{nm:'저주',k:'curse',free:1,tx:'손에 있으면 턴마다 체력 -1'},
 // 낡은 무기 (일반)
 oSword:A('베기',1,8),oSwordH:A('힘껏 베기',1,6,{st:['str'],half:1,g:1}),oSpear:A('찌르기',1,6,{pierce:1}),oSpearH:A('밀어 찌르기',1,6,{st:['str'],half:1,pierce:1,g:1}),
 oBow:A('화살',1,8),oBowH:A('조준 사격',1,6,{st:['dex'],half:1,g:1}),oDag:A('연속 찌르기',1,4,{again:1}),oDagH:A('빈틈 찌르기',1,4,{st:['dex'],half:1,again:1,g:1}),
 // 공방용 무기 (희귀)
 slash:A('베기',2,6),guard:{nm:'막기',k:'block',n:1,d:6,b:2},stab:A('찌르기',1,6,{st:['str'],half:1,g:1}),spin:A('회전 베기',1,4,{st:['str'],half:1,all:1,g:2}),issen:A('일섬',2,12,{st:['str'],once:1,g:3}),
 thrust:A('찌르기',1,10,{pierce:1}),feint:A('견제',1,8,{st:['dex'],half:1,w:{weak:2},g:1}),skewer:A('꿰뚫기',1,8,{st:['str'],pierce:1,g:2}),drag:A('용아창',2,12,{st:['str'],pierce:1,once:1,g:3}),
 jab:A('잽',1,6,{again:1}),counter:A('받아치기',1,8,{w:{plus:3}}),hook:A('훅',1,8,{st:['str'],half:1,g:1}),daze:A('기절 주먹',1,6,{st:['str'],half:1,w:{stun:1},g:2}),hundred:A('백 번의 주먹',1,6,{st:['str'],half:1,hits:3,once:1,g:3}),
 arrow:A('화살',2,6),away:{nm:'거리 벌리기',k:'dodge',n:2,d:6},parrow:A('독화살',1,6,{st:['dex'],half:1,w:{poison:3},g:1}),rainarrow:A('화살비',1,4,{st:['dex'],half:1,all:1,g:2}),star:A('꿰뚫는 별',1,20,{st:['dex'],pierce:1,once:1,g:3}),
 flurry:A('연속 찌르기',1,6,{again:1}),vital:A('급소',1,6,{st:['dex'],g:1}),shadow:{nm:'그림자 걸음',k:'dodge',n:2,d:8,g:2},thousand:A('천 개의 칼날',1,6,{st:['dex'],half:1,hits:3,once:1,g:3}),
 bolt:A('마력탄',2,6),focus:{nm:'집중',k:'draw',dr:2,g:1},burst:A('마력 폭발',1,6,{st:['int'],half:1,all:1,g:2}),starcall:A('별 부르기',2,20,{st:['int'],cast:1,once:1,g:3}),
 chop:A('내려찍기',1,20),sweep:A('휩쓸기',1,8,{all:1}),roar:{nm:'포효',k:'buff',foes:{weak:2},g:1},execute:A('처형',1,12,{st:['str'],half:1,x2:.5,g:2}),quake:A('대지 가르기',2,12,{st:['str'],half:1,all:1,once:1,g:3}),
 msword:A('마검 베기',2,10),thirst:A('피의 갈증',1,10,{st:['str'],half:1,w:{leech:.5},g:1}),soul:A('영혼 베기',2,8,{st:['str'],pierce:1,g:2}),unleash:A('마검 해방',3,12,{st:['str'],once:1,g:3}),
 shove:A('밀치기',1,6,{st:['str'],half:1,w:{weak:2},g:1}),riposte:{nm:'반격',k:'block',n:1,d:8,b:2,thorn:6,g:2},iron:{nm:'철벽',k:'buff',self:{inv:1},once:1,g:3,tx:'이번 턴 어떤 공격도 막음'},
 // 어둠단검 (전설)
 dark1:{nm:'그림자 난무',k:'dodge',sure:1,once:1,then:{n:4,d:4,fix:1},g:3},dark2:A('어둠 베기',2,6,{el:'dark',ev:2,g:2}),dark3:{nm:'암흑의 장막',k:'dodge',sure:1,once:1,ally:{inv:1},g:3},dark4:A('심연',1,8,{el:'dark',ev:10,all:1,g:3}),
 // 반지·갑옷
 ember:A('불씨',1,4,{st:['int'],half:1,el:'fire',ev:3}),emberH:A('불꽃 채찍',1,6,{st:['int'],half:1,el:'fire',ev:4,w:{burn:2},g:2}),film:{nm:'물의 막',k:'block',n:1,d:6,st:['int'],half:1},filmH:A('물보라',1,6,{st:['int'],half:1,el:'water',ev:3,pierce:1,g:2}),
 spark:A('정전기',1,4,{el:'bolt',ev:3,all:1}),sparkH:A('낙뢰',1,8,{st:['int'],half:1,el:'bolt',ev:4,g:2}),strH:A('힘 싸움',1,8,{st:['str'],half:1,g:1}),dice:{nm:'운명의 주사위',k:'buff',self:{adv:1},again:1,tx:'다음 주사위를 두 번 굴려 높은 값'},
 brace:{nm:'버티기',k:'block',n:1,d:6,b:3},braceH:{nm:'굳건함',k:'block',n:2,d:6,b:2,g:1},roll:{nm:'구르기',k:'dodge',n:2,d:6},medit:{nm:'명상',k:'draw',dr:2},dash:{nm:'질주',k:'draw',dr:1,again:1},stomp:A('짓밟기',1,6,{all:1}),stompH:A('지진 걸음',1,4,{st:['str'],half:1,all:1,g:1}),thorn:{nm:'가시',k:'block',n:1,d:4,b:1,thorn:4},
 // 마법
 fire1:A('화염구',1,8,{st:['int'],half:1,el:'fire',ev:6}),fire2:A('불태우기',1,4,{st:['int'],half:1,el:'fire',ev:3,w:{burn:2}}),fireC:A('운석',2,12,{st:['int'],el:'fire',ev:10,cast:1}),
 water1:A('물의 창',1,6,{st:['int'],half:1,el:'water',ev:2,pierce:1}),water2:{nm:'물의 장막',k:'block',n:1,d:8,st:['int'],half:1,to:1},waterC:A('해일',2,8,{st:['int'],half:1,el:'water',ev:6,pierce:1,all:1,cast:1}),
 bolt1:A('연쇄 번개',1,4,{st:['int'],half:1,el:'bolt',ev:3,all:1}),bolt2:A('감전',1,6,{st:['int'],half:1,el:'bolt',ev:2,w:{stun:1,p:.35}}),boltC:A('천둥 폭풍',2,6,{st:['int'],half:1,el:'bolt',ev:8,all:1,cast:1}),
 // 이단
 kill:A('살의',2,8,{st:['int'],half:1,el:'dark',ev:5,x2:.3}),light1:{nm:'치유의 빛',k:'heal',n:2,d:8,st:['int'],half:1,clean:1},light2:A('빛의 심판',1,8,{st:['int'],half:1,el:'light',ev:3,w:{heal:4}}),
 wind1:A('칼바람',1,6,{st:['dex','int'],half:1,el:'wind',again:1}),wind2:{nm:'순풍',k:'buff',ally:{adv:1},to:1,tx:'아군 1명이 이번 턴 두 번 굴려 높은 값'},
 rain1:{nm:'소나기',k:'buff',rain:3,tx:'3턴 동안 물·번개 +3, 불 -3'},ice1:A('얼음 창',1,6,{st:['int'],half:1,el:'ice',ev:3,w:{stun:1}}),earth1:{nm:'대지의 벽',k:'block',n:1,d:8,st:['str'],half:1,all:1},
 // 몬스터
 m_hit:A('타격',1,8,{b:1}),m_wild:A('마구 휘두르기',2,6,{b:1}),m_taunt:{nm:'비웃기',k:'buff',foe:{weak:2}},m_shot:A('사격',1,8,{b:2}),m_lite:A('타격',1,6,{b:2}),m_steal:A('강탈',1,6,{b:2,w:{steal:30}}),m_run:{nm:'도주',k:'flee'},
 m_hex:A('저주탄',1,6,{b:2,w:{weak:2}}),m_aid:{nm:'응급 치료',k:'heal',n:1,d:4,b:4},m_drum:{nm:'북소리',k:'buff',allies:{up:2}},m_bump:A('몸통 박치기',1,6),m_split:{nm:'분열',k:'call',who:'slimelet'},m_bite:A('물기',2,4,{b:2}),m_howl:{nm:'울부짖기',k:'buff',allies:{up:2}},
 m_vine:A('덩굴',1,8,{b:3}),m_bind:A('묶기',1,6,{w:{stun:1}}),m_nip:A('깨물기',1,6,{b:2}),m_bone:A('뼈 검',2,6),m_shield:{nm:'방패 들기',k:'block',b:5},m_flame:A('불꽃',1,8,{b:3,el:'fire'}),m_boom:A('폭발',2,8,{all:1,cast:1}),
 m_fist:A('주먹',1,12,{b:4}),m_stone:{nm:'돌 껍질',k:'block',b:10},m_rest:{nm:'쉬기',k:'rest'},m_cut:A('베기',1,6,{b:2}),m_cut2:A('베기',2,6,{b:1}),
 v_wig:A('꼬물꼬물',1,4,{b:1}),v_hide:{nm:'껍질 속으로',k:'block',b:4},v_ghost:{nm:'환영',k:'buff',self:{inv:1},tx:'이번 턴 어떤 공격도 맞지 않음'},
 k_club:A('왕의 몽둥이',2,6,{b:2}),k_call:{nm:'모여라!',k:'call',who:'goblin',max:2},k_order:{nm:'왕의 명령',k:'buff',allies:{up:3}},k_rage:A('분노의 일격',2,10,{b:4}),k_slam:A('내려치기',2,6,{b:3,all:1}),k_breath:{nm:'숨 고르기',k:'rest'},
 q_bite:A('피의 이빨',2,10,{b:3}),q_wing:A('날개 폭풍',2,8,{b:2,all:1}),q_scream:A('피의 비명',2,12,{b:3,all:1,cast:1}),
 b_paw:A('앞발 후려치기',2,12,{b:4}),b_rune:{nm:'룬 각성',k:'buff',self:{nx:6}},b_quake:A('땅울림',2,8,{all:1}),b_blast:A('룬 폭발',2,12,{b:6,all:1,cast:1}),b_honey:{nm:'꿀 먹기',k:'heal',b:15}};
/* 아이템: g 등급(0 일반~4 신화), s 차지하는 칸, wp 무기, ar 갑옷, c 기본 카드, h 숨겨진 카드, st 능력치, ex 제한 */
const I={
 oSword:{nm:'낡은 검',g:0,wp:1,c:['oSword','oSword'],h:['oSwordH']},oSpear:{nm:'낡은 창',g:0,wp:1,c:['oSpear','oSpear'],h:['oSpearH']},oBow:{nm:'낡은 활',g:0,wp:1,c:['oBow','oBow'],h:['oBowH']},oDag:{nm:'낡은 단검',g:0,wp:1,c:['oDag','oDag'],h:['oDagH']},
 sword:{nm:'공방용 검',g:1,wp:1,c:['slash','slash','guard'],h:['stab','spin','issen']},spear:{nm:'공방용 창',g:1,wp:1,c:['thrust','thrust','thrust'],h:['feint','skewer','drag']},fist:{nm:'공방용 건틀릿',g:1,wp:1,c:['jab','jab','counter'],h:['hook','daze','hundred']},
 bow:{nm:'공방용 활',g:1,wp:1,c:['arrow','arrow','away'],h:['parrow','rainarrow','star']},dagger:{nm:'공방용 단검',g:1,wp:1,c:['flurry','flurry'],h:['vital','shadow','thousand']},
 staff:{nm:'나무 지팡이',g:0,wp:1,c:['bolt','bolt'],h:['focus','burst','starcall']},shield:{nm:'나무 방패',g:0,c:['guard','guard'],h:['shove','riposte','iron']},
 axe:{nm:'거대 도끼',g:1,s:2,wp:1,c:['chop','chop','chop','sweep'],h:['roar','execute','quake']},cursed:{nm:'마검',g:3,wp:1,solo:1,c:['msword','msword','msword','msword','msword','curse'],h:['thirst','soul','unleash'],ex:'다른 무기를 사용할 수 없음'},
 dark:{nm:'어둠단검',g:3,wp:1,c:['dark1','dark2','dark3','dark4'],h:[],ex:'강화할 수 없음'},
 rFire:{nm:'불꽃 반지',g:1,c:['ember'],h:['emberH']},rWater:{nm:'물방울 목걸이',g:1,c:['film'],h:['filmH']},rBolt:{nm:'번개 팔찌',g:1,c:['spark'],h:['sparkH']},rStr:{nm:'힘의 반지',g:1,c:[],h:['strH'],st:{str:2}},rDice:{nm:'행운의 주사위',g:2,c:['dice'],h:[]},
 cap:{nm:'가죽 모자',g:0,ar:1,c:[],h:[],st:{hp:3}},helm:{nm:'철 투구',g:1,ar:1,c:['brace'],h:['braceH'],st:{hp:2}},leather:{nm:'가죽 갑옷',g:0,ar:1,c:['roll'],h:[]},plate:{nm:'강철 갑옷',g:2,ar:1,c:['brace','brace','brace'],h:['braceH'],st:{hp:6,dex:-2}},
 robe:{nm:'마법사 로브',g:2,ar:1,c:['medit'],h:[],st:{int:1}},boots:{nm:'날쌘 장화',g:1,ar:1,c:['dash'],h:[],st:{dex:1}},heavy:{nm:'무거운 장화',g:1,ar:1,c:['stomp'],h:['stompH']},hexmail:{nm:'저주받은 갑옷',g:2,ar:1,c:['thorn','thorn','curse','curse'],h:[],st:{hp:10}}};
const MAG={fire:['불',['fire1','fire2'],'fireC'],water:['물',['water1','water2'],'waterC'],bolt:['번개',['bolt1','bolt2'],'boltC']},
 HER={dark:['어둠',['kill']],light:['빛',['light1','light2']],wind:['바람',['wind1','wind2']],rain:['비',['rain1'],{luck:-2,str:5,dex:5,int:5}],ice:['얼음',['ice1']],earth:['대지',['earth1']]};
const EL={fire:'불',water:'물',bolt:'번개',dark:'어둠',light:'빛',wind:'바람',ice:'얼음',earth:'대지'},GR=['일반','희귀','에픽','전설','신화'],BASE=['heal','heal','hit','think','think','think'],MAXDECK=15,HANDMAX=6;
/* 캐릭터: 번호는 체스 캐릭터 번호. mg 배울 수 있는 마법 수, hr 이단 수, set 처음 장비 */
const CHR={0:{hp:28,str:7,dex:12,int:7,mg:1,hr:2,set:['dagger','leather']},1:{hp:36,str:9,dex:5,int:11,mg:3,hr:0,set:['sword','leather']},2:{hp:40,str:12,dex:4,int:8,mg:2,hr:1,set:['spear','cap']},3:{hp:32,str:15,dex:7,int:4,mg:1,hr:2,set:['fist','leather']},4:{hp:26,str:5,dex:10,int:11,mg:3,hr:1,set:['bow','leather']},5:{hp:38,str:10,dex:7,int:7,mg:2,hr:1,set:['spear','cap']}};
/* 몬스터: star 별, res 덜 들어가는 원소, sh 처음 보호막, d 덱, ai 성격 */
const rep=(...a)=>a.flatMap(([c,n])=>Array(n).fill(c)),M={
 goblin:{nm:'고블린',star:1,hp:13,d:rep(['m_hit',4],['m_wild',1],['m_taunt',1]),ai:'weak'},archer:{nm:'고블린 궁수',star:1,hp:12,d:rep(['m_shot',8]),ai:'weak'},thief:{nm:'도적 고블린',star:1,hp:14,d:rep(['m_lite',3],['m_steal',2],['m_run',1]),ai:'thief'},shaman:{nm:'고블린 주술사',star:2,hp:13,d:rep(['m_hex',3],['m_aid',2],['m_drum',1]),ai:'help'},
 slime:{nm:'슬라임',star:1,hp:10,res:['water'],d:rep(['m_bump',4],['m_split',1]),ai:'dumb'},slimelet:{nm:'작은 슬라임',star:1,hp:5,res:['water'],d:rep(['m_bump',4]),ai:'dumb'},wolf:{nm:'늑대',star:1,hp:15,d:rep(['m_bite',4],['m_howl',1]),ai:'pack'},spirit:{nm:'숲 정령',star:2,hp:18,res:['bolt'],d:rep(['m_vine',3],['m_bind',2]),ai:'strong'},
 bat:{nm:'박쥐',star:1,hp:10,d:rep(['m_nip',6]),ai:'pack'},skel:{nm:'해골 병사',star:2,hp:22,sh:5,undead:1,d:rep(['m_bone',4],['m_shield',2]),ai:'weak'},flame:{nm:'불꽃 정령',star:2,hp:24,res:['fire'],d:rep(['m_flame',4],['m_boom',1]),ai:'weak'},golem:{nm:'바위 골렘',star:3,hp:35,sh:10,d:rep(['m_fist',3],['m_stone',2],['m_rest',1]),ai:'dumb'},
 kobold:{nm:'코볼트',star:1,hp:11,d:rep(['m_cut',6]),ai:'dumb'},kobcap:{nm:'코볼트 대장',star:2,hp:18,d:rep(['m_cut2',6]),ai:'dumb'},
 phantom:{nm:'환영벌레',star:1,hp:9,d:rep(['v_wig',3],['v_hide',1],['v_ghost',2]),ai:'dumb'},
 king:{nm:'고블린킹',star:3,hp:66,boss:1,d:rep(['k_club',4],['k_call',2],['k_order',1]),d2:rep(['k_rage',3],['k_slam',2],['k_breath',1]),say2:'왕관을 집어 던지고 분노한다!',ai:'king'},
 queen:{nm:'피에 젖은 박쥐 여왕',star:4,hp:100,boss:1,res:['dark'],d:rep(['q_bite',4],['q_wing',3],['q_scream',1]),rage:{leech:1},say2:'피 냄새에 눈이 붉게 물든다!',ai:'weak'},
 bear:{nm:'룬베어',star:5,hp:220,boss:1,rune:1,d:rep(['b_paw',4],['b_rune',2],['b_quake',2],['b_blast',1],['b_honey',1]),ai:'strong'}};
const FIGHT=[{id:'s1',nm:'길 잃은 슬라임',star:1,pl:'forest',m:['slime'],q:1},{id:'s2',nm:'코볼트 한 마리',star:1,pl:'forest',m:['kobold'],q:1},{id:'s3',nm:'창고의 박쥐',star:1,pl:'cave',m:['bat','bat'],q:1},{id:'s4',nm:'혼자 다니는 고블린',star:1,pl:'forest',m:['goblin'],q:1},{id:'gob1',nm:'숲길의 고블린',star:2,pl:'forest',m:['goblin','archer','goblin']},{id:'gob2',nm:'고블린 약탈대',star:3,pl:'forest',m:['thief','goblin','shaman']},{id:'wolf',nm:'늑대 무리',star:2,pl:'forest',m:['wolf','wolf','wolf']},{id:'wood',nm:'숲의 정령',star:2,pl:'forest',m:['slime','spirit','slime']},
 {id:'kob',nm:'코볼트 무리 습격',star:2,pl:'forest',m:['kobold','kobcap','kobold']},{id:'worm',nm:'분홍 껍데기',star:1,pl:'forest',m:['phantom']},{id:'bats',nm:'박쥐 떼',star:2,pl:'cave',m:['bat','bat','bat']},{id:'bone',nm:'해골과 불꽃',star:3,pl:'cave',m:['skel','flame']},{id:'golem',nm:'바위 골렘',star:3,pl:'cave',m:['golem']},
 {id:'king',nm:'고블린킹 토벌',star:3,pl:'throne',m:['goblin','king','goblin']},{id:'queen',nm:'피에 젖은 박쥐 여왕',star:4,pl:'cave',m:['queen']},{id:'bear',nm:'룬베어와의 만남',star:5,pl:'forest',m:['bear']}];
/* 챕터 갈림길 (3단계에서 씀): 1챕터 잡몹 '환영벌레'를 잡았으면 5챕터가 '겨울' 대신 '승천'이 됨 */
const POT={lo:{nm:'하급 포션',g:10,n:1,d:4},mid:{nm:'중급 포션',g:50,n:1,d:8},hi:{nm:'상급 포션',g:100,n:1,d:20},cure:{nm:'해독제',g:30,clean:1}};
/* 생각: st 능력치, t 목표(20면체+능력치), ok/no 결과, 글 */
const TH=(tx,st,t,ok,no,sok,sno)=>({tx,st,t,ok,no,sok,sno});
const IDEA={
 place:{forest:[TH('썩은 나무를 밀어 적들 위로 넘어뜨린다','str',20,{all:8},{self:3},'나무가 우지끈 넘어가며 적들을 덮쳤다!','나무가 이쪽으로 넘어왔다!'),TH('덤불에 숨어 기회를 노린다','dex',18,{inv:1,draw:1},{weak:1},'적들이 두리번거린다. 아무도 못 찾는다.','덤불이 하필 가시덤불이었다.'),TH('주변의 약초를 찾아본다','int',17,{heal:9},{self:2},'쓸 만한 약초를 찾았다!','먹고 보니 약초가 아니었다.'),TH('벌집을 적에게 던진다','dex',20,{all:5,weakAll:2},{self:4},'벌 떼가 적들을 뒤덮는다!','벌들은 던진 사람을 기억했다.'),TH('숲길에 덩굴로 올가미를 놓는다','int',19,{stun:1},{},'적이 발이 걸려 거꾸로 매달렸다!','올가미에 다람쥐가 걸렸다.')],
  cave:[TH('천장의 돌고드름을 떨어뜨린다','str',21,{all:9},{self:4},'돌고드름이 우수수 쏟아졌다!','하필 내 머리 위 것이 떨어졌다.'),TH('횃불을 꺼서 어둠에 숨는다','dex',18,{inv:1,draw:1},{weak:1},'깜깜해지자 적이 허공을 때린다.','깜깜해지자 벽에 부딪혔다.'),TH('메아리로 적을 속인다','int',18,{stun:1},{},'적이 엉뚱한 곳으로 달려갔다!','메아리가 비밀을 다 불어 버렸다.'),TH('바닥의 물웅덩이로 유인한다','dex',19,{dmg:7,weak:2},{self:2},'적이 미끄러져 크게 넘어졌다!','내가 먼저 미끄러졌다.'),TH('벽에 기대 숨을 고른다','int',15,{heal:7},{},'호흡이 돌아왔다.','벽이 축축하고 냄새난다.')],
  throne:[TH('왕좌 위 샹들리에 줄을 끊는다','dex',20,{all:10},{self:4},'샹들리에가 굉음과 함께 떨어졌다!','줄이 끊어지며 채찍처럼 날아왔다.'),TH('훔친 보물 더미를 무너뜨린다','str',20,{all:6,stun:1},{self:3},'금화 사태에 적이 파묻혔다!','금화에 내가 파묻혔다.'),TH('왕의 술통을 굴린다','str',18,{dmg:9},{},'술통이 적을 볼링핀처럼 쓰러뜨렸다!','술통이 엉뚱한 데로 굴러갔다. 아깝다.'),TH('깃발을 불태워 겁을 준다','int',19,{weakAll:2},{self:2},'고블린들이 술렁인다!','소매에 불이 붙었다.'),TH('떨어진 연회 음식을 먹는다','int',16,{heal:9},{self:3},'의외로 맛있다!','사흘 전 연회였다.')]},
 foe:{goblin:[TH('"대장이 너 욕하더라"라고 말한다','int',17,{stun:1},{},'고블린이 충격을 받고 멈춰 섰다.','"알고 있다." 고블린은 담담했다.')],archer:[TH('활시위를 노려 끊는다','dex',19,{stun:1,dmg:3},{},'툭! 활이 막대기가 됐다.','화살이 귀 옆을 스쳤다.')],thief:[TH('빈 주머니를 흔들어 보인다','dex',17,{weak:2,draw:1},{},'도적이 크게 실망했다.','도적이 주머니를 가져갔다.')],shaman:[TH('주문을 거꾸로 따라 외운다','int',19,{dmg:8},{weak:1},'저주가 주술사에게 되돌아갔다!','혀가 꼬였다.')],
  slime:[TH('소금을 뿌린다','int',15,{dmg:8},{},'슬라임이 쪼그라든다!','설탕이었다. 슬라임이 좋아한다.')],wolf:[TH('나뭇가지를 멀리 던진다','str',17,{stun:1},{},'늑대가 저도 모르게 물러 갔다!','늑대가 한심하게 쳐다본다.')],spirit:[TH('숲에 예의를 갖춰 인사한다','int',17,{stun:1,heal:4},{},'정령이 길을 비켜 준다.','인사를 안 받아 준다.')],phantom:[TH('손바닥에 올려 가만히 들여다본다','int',14,{stun:1,heal:3},{},'눈이 마주쳤다. 벌레가 수줍게 몸을 꼰다.','어느새 손바닥이 비어 있다. 처음부터 없었던 것처럼.'),TH('나뭇잎을 하나 내민다','dex',13,{stun:1},{},'오물오물. 싸울 생각이 없어 보인다.','잎이 아니라 손가락을 물었다. 간지럽다.')],bat:[TH('크게 소리를 질러 귀를 먹먹하게 한다','str',18,{all:4},{},'박쥐들이 벽에 부딪힌다!','목만 쉬었다.')],
  skel:[TH('빠진 뼈를 하나 집어 던진다','dex',18,{dmg:9},{},'해골이 자기 뼈를 주우러 갔다가 무너졌다!','뼈를 돌려받은 해골이 고마워한다.')],flame:[TH('젖은 흙을 끼얹는다','dex',18,{dmg:7,weak:2},{self:2},'치이익! 불꽃이 작아졌다.','뜨거운 진흙이 튀었다.')],golem:[TH('갈라진 틈에 무기를 박는다','str',21,{dmg:14},{self:2},'쩍! 바위가 크게 갈라졌다!','손목이 저리다.')],kobold:[TH('저쪽에 보물이 있다고 가리킨다','int',14,{stun:1},{},'코볼트가 정말로 그쪽을 본다.','코볼트가 말을 못 알아들었다.')],kobcap:[TH('부하가 대장 자리를 노린다고 속삭인다','int',15,{stun:1},{},'대장이 부하를 째려보느라 바쁘다.','대장은 대장이 뭔지 모른다.')],
  king:[TH('왕관이 삐뚤어졌다고 알려 준다','int',18,{stun:1},{},'고블린킹이 거울을 찾는다!','"원래 이렇게 쓰는 거다!"')],queen:[TH('마늘 냄새를 풍긴다','int',19,{weak:2,dmg:5},{},'여왕이 진저리를 친다!','여왕은 마늘을 좋아한다.')],bear:[TH('빛나는 룬을 손으로 가린다','int',22,{stun:1},{self:6},'룬이 깜빡이며 곰이 비틀거린다!','곰이 손을 깨물 뻔했다. 아니, 깨물었다.')]},
 me:{0:[TH('"내가 이긴다에 전부 건다"고 외친다','dex',21,{dmg:14},{discard:1},'운이 따랐다! 회심의 일격!','판돈이 날아갔다.'),TH('카드를 뿌려 눈을 가린다','dex',18,{weakAll:2},{},'적들이 카드를 털어 내느라 바쁘다.','패가 다 보였다.')],1:[TH('지형을 계산해 무너질 곳을 찾는다','int',20,{all:7,draw:1},{},'계산대로 바닥이 꺼졌다!','설계 변경이 필요하다.'),TH('즉석에서 방벽을 세운다','int',18,{shAll:7},{},'튼튼한 방벽이 완성됐다!','허가가 안 났다. 무너졌다.')],2:[TH('왕의 목소리로 무릎 꿇으라 명한다','str',21,{stunAll:1},{},'적들이 저도 모르게 멈칫했다!','여기서는 아무도 왕을 모른다.'),TH('동료들을 격려한다','int',16,{upAll:2},{},'모두의 눈빛이 달라졌다!','연설이 너무 길었다.')],3:[TH('"다 같이 돌격!"을 외친다','str',21,{upAll:3},{self:2},'함성이 울려 퍼진다!','혼자 튀어 나갔다.'),TH('의자든 뭐든 집어 던진다','str',19,{dmg:11},{},'정통으로 맞았다!','빗나갔지만 속은 시원하다.')],4:[TH('적의 움직임에서 규칙을 읽는다','int',19,{draw:2},{},'다음 수가 보인다.','규칙이 없다. 그냥 막 움직인다.'),TH('장비를 과열시켜 터뜨린다','int',21,{dmg:13},{self:4},'펑! 정확히 적 쪽으로 터졌다!','펑! 이쪽으로 터졌다.')],5:[TH('도시락을 나눠 먹는다','int',16,{healAll:5},{},'든든하다! 모두 힘이 났다.','도시락을 두고 왔다.'),TH('가래질하던 힘으로 후려친다','str',19,{dmg:10},{},'농사로 다져진 힘이다!','허리를 삐끗했다.')]}};
const rnd=n=>Math.floor(Math.random()*n),pick=a=>a[rnd(a.length)],shuf=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
let uid=1;
/* 덱 만들기. gear: [{i:아이템,up:[깨운 카드],fe:합성 원소}], mag/her: 배운 것, cast: 캐스팅을 배운 속성 */
const gearList=g=>{const l=[...I[g.i].c];for(const c of g.rm||[]){const n=l.indexOf(c);if(n>=0)l.splice(n,1)}return[...l,...(g.up||[]),...(g.ex?[g.ex]:[])]};
const gearCards=g=>gearList(g).map(c=>({c,fe:g.fe&&C[c].k=='atk'?g.fe:undefined}));
function deckOf(h){const l=BASE.map(c=>({c}));for(const g of h.gear||[])l.push(...gearCards(g));for(const m of h.mag||[])l.push(...MAG[m][1].map(c=>({c})));for(const m of h.cast||[])l.push({c:MAG[m][2]});for(const m of h.her||[])l.push(...HER[m][1].map(c=>({c})));return l}
const deckN=h=>deckOf(h).filter(x=>!C[x.c].free).length;
function statOf(h){const b=CHR[h.ch],s={hp:b.hp,str:b.str,dex:b.dex,int:b.int,luck:10};for(const g of h.gear||[])for(const[k,v]of Object.entries(I[g.i].st||{}))s[k]+=v;for(const m of h.her||[])for(const[k,v]of Object.entries(HER[m][2]||{}))s[k]+=v;for(const k of['str','dex','int'])s[k]=Math.max(0,s[k]);s.luck=Math.min(20,s.luck);return s}
/* 장비를 낄 수 있나: 안 되면 이유 */
function gearWhy(h,g0){const g=typeof g0=='string'?{i:g0}:g0,i=g.i,it=I[i],on=h.gear.map(g=>I[g.i]),n=on.filter(x=>!x.ar).reduce((a,x)=>a+(x.s||1),0);if(h.gear.some(g=>g.i==i))return'같은 아이템은 1개만 낄 수 있어요';if(it.ar){if(on.filter(x=>x.ar).length>=3)return'갑옷 칸 3개가 다 찼어요'}else if(n+(it.s||1)>4)return'장비 칸이 모자라요';
 const so=on.find(x=>x.solo);if(it.wp&&so)return so.nm+' 때문에 다른 무기를 사용할 수 없어요';if(it.solo&&on.some(x=>x.wp))return'다른 무기를 빼야 낄 수 있어요';const o=deckN({...h,gear:[...h.gear,g]})-MAXDECK;return o>0?`카드가 ${o}장 넘어요`:''}
const half=n=>Math.floor(n/2);
function stv(u,c){return(c.st||[]).reduce((a,k)=>a+(c.half?half(u.st[k]):u.st[k]),0)}
/* 카드 값의 범위와 식 */
function cardEv(S,c,fe){let v=c.ev||0;const L=[];if(c.el&&v)L.push([c.el,v]);if(fe){L.push([fe,fe=='fire'?4:fe=='light'||fe=='dark'?1:2])}for(const x of L)if(S?.rain>0)x[1]=Math.max(0,x[1]+(x[0]=='fire'?-3:x[0]=='water'||x[0]=='bolt'?3:0));return L}
const SN={str:'힘',dex:'민첩',int:'지능'};
function formula(x){const c=C[x.c||x],p=[];if(c.n)p.push((c.n>1?c.n+'×':'')+c.d+'d');for(const k of c.st||[])p.push(SN[k]+(c.half?'÷2':''));if(c.b)p.push(c.b);for(const[e,v]of cardEv(null,c,x.fe))p.push(EL[e]+v);return p.join('+')}
function range(S,u,x){const c=C[x.c],k=stv(u,c)+(c.b||0)+cardEv(S,c,x.fe).reduce((a,e)=>a+e[1],0)+mod(u);return[Math.max(1,(c.n||0)+k),Math.max(1,(c.n||0)*(c.d||0)+k)]}
function info(x){const c=C[x.c||x],o=[];if(c.k=='atk')o.push(c.all?'적 전체 공격':'공격');if(c.k=='dodge')o.push(c.sure?'확정 회피':'회피: 적의 값이 이 값 이하면 피함');if(c.then)o.push(`${c.then.n}×${c.then.d}d 고정 피해`);if(c.ally?.inv)o.push('아군 1명 1턴 무적');if(c.k=='block')o.push((c.all?'아군 모두 ':c.to?'아군 1명 ':'')+'보호막');if(c.thorn)o.push(`공격받으면 ${c.thorn} 돌려줌`);if(c.k=='heal')o.push('아군 1명 회복'+(c.clean?', 디버프 제거':''));if(c.k=='draw')o.push(c.dr+'장 뽑기');if(c.k=='think')o.push('떠오른 행동 3개 중 하나를 골라 판정');if(c.foes)o.push('적 모두 약화');if(c.pierce)o.push('관통');if(c.hits)o.push(c.hits+'번 공격');if(c.x2)o.push(`적 체력 ${c.x2*100}% 이하면 피해 2배`);
 const w=c.w||{};if(w.weak)o.push('이기면 약화');if(w.stun)o.push(w.p?`이기면 ${w.p*100}%로 기절`:'이기면 다음 턴 못 움직임');if(w.poison)o.push('이기면 독');if(w.burn)o.push('이기면 화상');if(w.leech)o.push(w.leech==1?'준 피해만큼 회복':'준 피해의 절반 회복');if(w.heal)o.push(`이기면 체력 ${w.heal} 회복`);if(w.plus)o.push(`이기면 피해 +${w.plus}`);if(w.steal)o.push('이기면 골드를 훔침');
 if(c.k=='call')o.push(M[c.who].nm+' 부르기');if(c.allies?.up)o.push(`아군 모두 +${c.allies.up}`);if(c.self?.nx)o.push(`다음 턴 공격 +${c.self.nx}`);if(c.foe)o.push('상대 약화');if(c.k=='flee')o.push('훔친 게 있으면 달아남');if(c.k=='rest')o.push('아무것도 안 함');if(c.tx)o.push(c.tx);if(c.cast)o.push('캐스팅: 다음 턴에 발동');if(c.again)o.push('1장 더 사용');if(c.once)o.push('전투당 1번');if(c.free)o.push('15장에 안 셈');return o.join(' · ')}
const mod=u=>(u.side=='p'?u.st.luck-10:0)-(u.x.weak?2:0)+(u.x.up||0);
/* 전투 시작 */
const card=x=>({id:uid++,c:x.c,fe:x.fe});
function mkUnit(side,o){return{id:uid++,side,x:{},sh:0,hand:[],deck:[],disc:[],gone:[],plan:[],cast:null,pot:0,extra:0,...o}}
function mkMon(k){const m=M[k],u=mkUnit('m',{key:k,nm:m.nm,hp:m.hp,mx:m.hp,st:{str:0,dex:0,int:0,luck:10},sh:m.sh||0});u.deck=shuf(m.d.map(c=>card({c})));if(m.rune){u.rune=pick(['fire','water','bolt'])}for(let i=0;i<3;i++)drawTo(u);return u}
function start(party,fid,bag){const f=typeof fid=='object'?fid:FIGHT.find(x=>x.id==fid),S={turn:1,fid:f.id,pl:f.pl,ps:[],ms:[],used:{},rain:0,gold:0,stolen:0,bag:{...(bag||{})},over:'',gifts:[]};
 for(const h of party){const s=statOf(h),u=mkUnit('p',{ch:h.ch,nm:h.nm,hp:Math.max(1,Math.min(s.hp,h.hp??s.hp)),mx:s.hp,st:s});u.deck=shuf(deckOf(h).map(card));for(let i=0;i<3;i++)drawTo(u);S.ps.push(u)}
 S.ms=f.m.map(mkMon);if(f.id=='kob'&&(rnd(50)==0||S.bag.dbg))S.ms.find(m=>m.key=='kobcap').dark=1;plan(S);return S}
function drawTo(u){if(!u.deck.length){if(!u.disc.length)return null;u.deck=shuf(u.disc);u.disc=[];u.reset=1;while(u.hand.length<3&&u.deck.length>1)u.hand.push(u.deck.pop())}const c=u.deck.pop();if(c)u.hand.push(c);return c}
const live=l=>l.filter(u=>u.hp>0&&!u.fled),team=(S,u)=>live(u.side=='p'?S.ps:S.ms),foes=(S,u)=>live(u.side=='p'?S.ms:S.ps),byId=(S,id)=>[...S.ps,...S.ms].find(u=>u.id==id);
const dropCast=u=>{if(u.cast){(C[u.cast.x.c].once?u.gone:u.disc).push(u.cast.x);u.cast=null}};
const spend=(u,x)=>{const i=u.hand.findIndex(h=>h.id==x.id);if(i>=0)u.hand.splice(i,1);if(!C[x.c].cast)(C[x.c].once?u.gone:u.disc).push(x)};
/* 몬스터 봇: 손패와 상황을 보고 고름 */
const avg=(S,u,x)=>{const[a,b]=range(S,u,x);return(a+b)/2*(C[x.c].hits||1)};
function aim(S,u,x){const F=foes(S,u),ai=M[u.key].ai;if(!F.length)return null;const v=avg(S,u,x),kill=F.filter(p=>p.hp+p.sh<=v&&!p.x.inv);if(ai!='dumb'&&kill.length)return kill.sort((a,b)=>b.hp-a.hp)[0].id;const cs=F.filter(p=>p.cast);if(cs.length&&['king','strong','help'].includes(ai)&&C[x.c].w?.stun)return cs[0].id;
 if(ai=='pack'){const o=S.ms.find(m=>m!==u&&m.plan[0]?.to&&byId(S,m.plan[0].to)?.hp>0&&m.key==u.key);if(o)return o.plan[0].to}if(ai=='weak'||ai=='thief')return[...F].sort((a,b)=>a.hp/a.mx-b.hp/b.mx+(Math.random()-.5)*.7)[0].id;if(ai=='king')return[...F].sort((a,b)=>a.hp-b.hp+(Math.random()-.5)*14)[0].id;return pick(F).id}
function mscore(S,u,x){const c=C[x.c],n=foes(S,u).length,al=team(S,u);let v=rnd(3);if(c.k=='atk'){v+=avg(S,u,x)*(c.all?.75*n:1);if(c.cast)v*=.75;if(c.w?.stun||c.w?.weak)v+=2;if(c.w?.steal)v+=S.gold+S.stolen>200?0:4}
 if(c.k=='heal'){const h=al.filter(a=>a.mx-a.hp>=5);v+=h.length?9+(M[u.key].ai=='help'?4:0):-9}if(c.k=='block')v+=u.sh>5?-6:u.hp<u.mx*.6?9:5;if(c.k=='buff')v+=c.allies?(al.length>1?6+(M[u.key].ai=='help'||M[u.key].ai=='king'?3:0):-4):c.self?(u.x.up?-9:9):4;if(c.k=='call')v+=al.length<=(c.max||2)?12:-20;if(c.k=='flee')v+=u.loot?30:-20;if(c.k=='rest')v-=3;if(c.k=='curse')v-=9;return v}
function plan(S){for(const u of live(S.ms)){u.plan=[];if(u.cast){u.plan=[{x:u.cast.x,to:u.cast.to,fire:1}];continue}if(u.x.stun)continue;const acts=u.acts||M[u.key].acts||1;let h=[...u.hand];for(let k=0;k<acts&&h.length;k++){h.sort((a,b)=>mscore(S,u,b)-mscore(S,u,a));const x=h.shift(),c=C[x.c];if(c.cast&&k)continue;u.plan.push({x,to:c.k=='atk'&&!c.all||c.foe?aim(S,u,x):c.k=='heal'?[...team(S,u)].sort((a,b)=>(a.hp/a.mx)-(b.hp/b.mx))[0].id:0});if(c.cast)break}}}
/* 주사위 */
function roll(S,u,x){const c=C[x.c],one=()=>{const d=Array.from({length:c.n||0},()=>{const v=1+rnd(c.d);return v==1&&x.fe=='wind'?1+rnd(c.d):v});return{d,s:d.reduce((a,b)=>a+b,0)}};let r=one(),r2=null;if(u.x.adv){r2=one();if(r2.s>r.s)[r,r2]=[r2,r];delete u.x.adv}const ev=cardEv(S,c,x.fe),e=ev.reduce((a,z)=>a+z[1],0),add=stv(u,c)+(c.b||0)+mod(u);return{d:r.d,d2:r2?.d,side:c.d,add,ev,v:Math.max(1,r.s+add+e)}}
const plain=(n,d,u)=>{const l=Array.from({length:n},()=>1+rnd(d));return{d:l,side:d,v:Math.max(1,l.reduce((a,b)=>a+b,0)+(u?.side=='p'?u.st.luck-10:0))}};
/* 카드 값의 분포 → [확률...] (칸 번호 = 값) */
function spread(S,u,x){const c=C[x.c];let p=[1];for(let i=0;i<(c.n||0);i++){const q=Array(p.length+c.d).fill(0);p.forEach((a,v)=>{if(a)for(let k=1;k<=c.d;k++)q[v+k]+=a/c.d});p=q}if(u.x.adv){let s=0;const cum=p.map(a=>s+=a);p=cum.map((a,i)=>a*a-(i?cum[i-1]**2:0))}const add=stv(u,c)+(c.b||0)+mod(u)+cardEv(S,c,x.fe).reduce((a,z)=>a+z[1],0),o=[];p.forEach((a,v)=>{if(a){const w=Math.max(1,v+add);o[w]=(o[w]||0)+a}});return o}
const foeAtk=t=>t.plan.find(a=>C[a.x.c].k=='atk'&&(!C[a.x.c].cast||a.fire));
/* t와 겨룰 때 {win,tie,lose}. 겨룰 공격이 없으면 null */
function odds(S,u,x,t){const m=foeAtk(t);if(!m)return null;const a=spread(S,u,x),b=spread(S,t,m.x);let win=0,tie=0;a.forEach((p,v)=>b.forEach((q,w)=>{if(v>w)win+=p*q;else if(v==w)tie+=p*q}));return{win,tie,lose:Math.max(0,1-win-tie)}}
/* 피해: 원소 저항·보호막·무적을 계산해서 실제로 깎인 체력 */
function hurt(S,t,v,o={}){if(t.x.inv&&!o.dot)return{hp:0,inv:1};let d=v;if(o.ev)for(const[e,n]of o.ev)if((M[t.key]?.res||[]).includes(e)||t.rune==e)d-=n-half(n);d=Math.max(0,d);let s=0;if(!o.pierce&&!o.fix&&!o.dot&&t.sh>0){s=Math.min(t.sh,d);t.sh-=s;d-=s}const h=Math.min(t.hp,d);t.hp-=h;if(t.hp<=0){dropCast(t);t.plan=[]}return{hp:h,sh:s,res:o.ev&&o.ev.some(([e])=>(M[t.key]?.res||[]).includes(e)||t.rune==e)?1:0}}
const heal=(u,v)=>{if(u.hp<=0)return 0;const h=Math.min(u.mx-u.hp,v);u.hp+=h;return h};
const clean=u=>{for(const k of['poison','burn','weak'])delete u.x[k]};
function put(t,k,n){if(t.hp<=0||t.x.inv)return;if(k=='stun'){t.x.stun=Math.max(t.x.stun||0,2);dropCast(t)}else t.x[k]=Math.max(t.x[k]||0,n+(k=='weak'?1:0))}
/* 화면에 보여 줄 기록: 매 사건마다 모두의 상태를 찍어 둠 */
const snap=S=>[...S.ps,...S.ms].map(u=>[u.id,u.hp,u.sh,{...u.x},!!u.cast,!!u.fled]);
function ev(S,E,o){E.push({...o,snap:snap(S)})}
function onWin(S,E,u,t,x,dealt){const c=C[x.c],w=c.w||{},n=[];if(w.weak)put(t,'weak',w.weak),n.push('약화');if(w.poison)put(t,'poison',w.poison),n.push('독');if(w.burn)put(t,'burn',w.burn),n.push('화상');if(w.stun&&(!w.p||Math.random()<w.p))put(t,'stun'),n.push('기절');const L=Math.max(w.leech||0,u.leech||0);if(L){const h=heal(u,Math.floor(dealt*L));if(h)n.push('회복 '+h)}if(w.heal){const h=heal(u,w.heal);if(h)n.push('회복 '+h)}if(w.steal&&!u.loot){u.loot=w.steal;S.stolen+=w.steal;n.push(w.steal+'골드 훔침')}
 if(x.fe=='light'){const h=heal(u,2);if(h)n.push('회복 '+h)}if(x.fe=='ice'&&Math.random()<.2){put(t,'stun');n.push('얼음')}if(x.fe=='earth'){u.sh+=2;n.push('보호막 2')}
 if(x.fe=='bolt'){const o=foes(S,u).filter(q=>q!==t);if(o.length){const q=pick(o);hurt(S,q,2);n.push(q.nm+' 감전 2')}}return n}
function strike(S,E,u,t,x,v,evs){const c=C[x.c];let d=v+(c.w?.plus||0);if(c.x2&&t.hp<=t.mx*c.x2)d*=2;if(x.fe=='light'&&M[t.key]?.undead)d+=5;if(x.fe=='dark'&&t.hp<=t.mx/2)d+=5;const r=hurt(S,t,d,{pierce:c.pierce||x.fe=='water',ev:evs});if(t.thorn&&u.hp>0)r.thorn=hurt(S,u,t.thorn).hp;return r}
function phase2(S,E){for(const u of live(S.ms)){const m=M[u.key];if(m.say2&&!u.p2&&u.hp<=u.mx/2){u.p2=1;if(m.d2){u.deck=shuf(m.d2.map(c=>card({c})));u.disc=[];u.hand=[];dropCast(u);u.disc=[];u.plan=[];for(let i=0;i<3;i++)drawTo(u)}if(m.rage)u.leech=m.rage.leech;ev(S,E,{t:'say',u:u.id,tx:u.nm+': '+m.say2,big:1})}}}
/* 한 턴 진행. ps[].plan=[{x,to}] 가 채워진 뒤 부름. 사건 목록을 돌려줌 */
function resolve(S){const E=[],P=live(S.ps),done=new Set;
 for(const u of P)if(u.cast&&!u.x.stun)u.plan=[{x:u.cast.x,to:u.cast.to,fire:1}];
 const acts=[...P,...live(S.ms)].flatMap(u=>u.plan.map((a,i)=>({u,a,i,c:C[a.x.c]})));
 for(const{u,a}of acts)if(!a.fire&&!a.used){if(u.hand.some(h=>h.id==a.x.id))spend(u,a.x);else a.used=1}
 // ① 준비: 뽑기·강화·보호막·회피·회복·외우기
 for(const{u,a,c}of acts){if(u.hp<=0||a.used)continue;const x=a.x;let t=byId(S,a.to);if(c.cast&&!a.fire){u.cast={x,to:a.to};ev(S,E,{t:'cast',u:u.id,c:x.c});continue}
  if(c.k=='draw'){for(let i=0;i<c.dr;i++)drawTo(u);ev(S,E,{t:'draw',u:u.id,c:x.c,n:c.dr})}
  else if(c.k=='buff'){const L=[];if(c.self)Object.entries(c.self).forEach(([k,v])=>u.x[k]=v);if(c.allies)for(const q of team(S,u))if(q!==u||c.allies.up<3)q.x.up=(q.x.up||0)+c.allies.up;if(c.ally)Object.entries(c.ally).forEach(([k,v])=>(t||u).x[k]=v);if(c.foes)for(const q of foes(S,u))put(q,'weak',2);if(c.foe&&t)put(t,'weak',2);if(c.rain)S.rain=c.rain+1;ev(S,E,{t:'buff',u:u.id,c:x.c,to:t?.id})}
  else if(c.k=='block'){const r=roll(S,u,x),L=c.all?team(S,u):[c.to&&t?t:u];for(const q of L)q.sh+=r.v;if(c.thorn)u.thorn=c.thorn;ev(S,E,{t:'block',u:u.id,c:x.c,r,to:L.map(q=>q.id)})}
  else if(c.k=='heal'){if(!t||t.hp<=0)t=u;const r=roll(S,u,x),h=heal(t,r.v);if(c.clean)clean(t);ev(S,E,{t:'heal',u:u.id,c:x.c,r,to:t.id,n:h})}
  else if(c.k=='dodge'){if(c.sure)u.dg={v:99,sure:1};else{const r=roll(S,u,x);u.dg={v:r.v,r}}if(c.ally&&t)t.x.inv=1;if(c.then&&t?.side=='m'&&t.hp>0){const r=plain(c.then.n,c.then.d,u),h=hurt(S,t,r.v,{fix:1});ev(S,E,{t:'fix',u:u.id,c:x.c,r,to:t.id,h})}else ev(S,E,{t:'dodge',u:u.id,c:x.c,r:u.dg.r,sure:c.sure,to:c.ally?a.to:0})}
  else if(c.k=='call'){if(live(S.ms).length<4){const m=mkMon(c.who);m.plan=[];m.fresh=1;S.ms.push(m);ev(S,E,{t:'call',u:u.id,c:x.c,to:m.id})}else ev(S,E,{t:'rest',u:u.id,c:x.c})}
  else if(c.k=='flee'){if(u.loot){u.fled=1;ev(S,E,{t:'flee',u:u.id,c:x.c,n:u.loot})}else ev(S,E,{t:'rest',u:u.id,c:x.c})}
  else if(c.k=='rest'||c.k=='curse')ev(S,E,{t:'rest',u:u.id,c:x.c})}
 // ② 우리 공격: 상대의 공격이 남아 있으면 겨룸
 const atkOf=u=>acts.find(z=>!z.a.used&&z.u===u&&z.c.k=='atk'&&(!z.c.cast||z.a.fire)&&!done.has(z.a)&&u.hp>0&&!u.fled&&!u.x.stunNow);
 for(const z of acts.filter(z=>z.u.side=='p'&&z.c.k=='atk'&&(!z.c.cast||z.a.fire)&&!z.a.used)){const{u,a,c}=z,x=a.x;if(u.hp<=0||u.x.stunNow)continue;let L=c.all?live(S.ms):[byId(S,a.to)].filter(t=>t&&t.hp>0&&!t.fled);if(!L.length&&!c.all){const o=live(S.ms);if(o.length)L=[pick(o)]}if(!L.length)break;const r=roll(S,u,x);
  for(const t of L){if(u.hp<=0)break;const m=atkOf(t);if(m){done.add(m.a);const mr=roll(S,t,m.a.x);let res=r.v>mr.v?1:r.v<mr.v?-1:0,h=null,n=[];
    if(res>0){h=strike(S,E,u,t,x,r.v,r.ev);for(let k=1;k<(c.hits||1)&&t.hp>0;k++){const q=strike(S,E,u,t,x,roll(S,u,x).v,r.ev);h.hp+=q.hp;h.sh+=q.sh||0}n=onWin(S,E,u,t,x,h.hp);}
    else if(res<0){if(u.dg&&(u.dg.sure||u.dg.v>=mr.v))h={hp:0,dodge:1};else{h=strike(S,E,t,u,m.a.x,mr.v);n=onWin(S,E,t,u,m.a.x,h.hp)}if(m.c.all)hitAll(S,E,t,m,mr,u);}

    if(t.x.stun==2&&res>0)t.x.stunNow=1;ev(S,E,{t:'clash',u:u.id,to:t.id,c:x.c,mc:m.a.x.c,r,mr,res,h,n})}
   else{let h=strike(S,E,u,t,x,r.v,r.ev);for(let k=1;k<(c.hits||1)&&t.hp>0;k++){const q=strike(S,E,u,t,x,roll(S,u,x).v,r.ev);h.hp+=q.hp;h.sh+=q.sh||0}const n=onWin(S,E,u,t,x,h.hp);if(t.x.stun==2)t.x.stunNow=1;ev(S,E,{t:'hit',u:u.id,to:t.id,c:x.c,r,h,n})}
   phase2(S,E)}}
 // ③ 아무도 안 막은 적의 공격
 function hitAll(S,E,t,m,mr,skip){for(const p of live(S.ps)){if(p===skip)continue;one(t,m,mr,p)}}
 function one(t,m,mr,p){let h,n=[];if(p.dg&&(p.dg.sure||p.dg.v>=mr.v))h={hp:0,dodge:1};else{h=strike(S,E,t,p,m.a.x,mr.v);if(!h.inv)n=onWin(S,E,t,p,m.a.x,h.hp)}ev(S,E,{t:'mhit',u:t.id,to:p.id,c:m.a.x.c,r:mr,h,n,dg:p.dg?.r})}
 for(const z of acts.filter(z=>z.u.side=='m'&&z.c.k=='atk'&&(!z.c.cast||z.a.fire))){const{u,a,c}=z;if(done.has(a)||u.hp<=0||u.fled||u.x.stunNow||!u.plan.includes(a))continue;const mr=roll(S,u,a.x);if(c.all){for(const p of live(S.ps))one(u,z,mr,p)}else{let p=byId(S,a.to);if(!p||p.hp<=0)p=pick(live(S.ps));if(p)one(u,z,mr,p)}}
 // ④ 마무리
 for(const{u,a}of acts)if(a.fire&&u.cast?.x===a.x)dropCast(u);
 for(const u of[...live(S.ps),...live(S.ms)]){let d=0;if(u.x.poison){d+=2;if(!--u.x.poison)delete u.x.poison}if(u.x.burn){d+=3;if(!--u.x.burn)delete u.x.burn}const k=u.hand.filter(h=>h.c=='curse').length;if(k)d+=k;if(d){hurt(S,u,d,{dot:1});ev(S,E,{t:'dot',u:u.id,n:d,cu:k})}}
 phase2(S,E);return finish(S,E)}
function finish(S,E){for(const u of[...S.ps,...S.ms]){delete u.x.inv;delete u.x.up;if(u.x.nxNow){delete u.x.nx;delete u.x.nxNow}else if(u.x.nx){u.x.nxNow=1;u.x.up=u.x.nx}delete u.x.stunNow;if(u.x.stun&&!--u.x.stun)delete u.x.stun;if(u.x.weak&&!--u.x.weak)delete u.x.weak;u.dg=null;u.thorn=0;u.pot=0;u.thought=0;u.extra=0;if(u.side=='p')u.sh=0}
 for(const m of S.ms)if(m.hp<=0&&m.loot){S.gold+=0;S.stolen-=m.loot;m.loot=0}
 if(!live(S.ms).length)S.over='win';else if(!live(S.ps).length)S.over='lose';if(S.over){ev(S,E,{t:'end',r:S.over});return E}
 if(S.rain)S.rain--;S.turn++;for(const u of[...live(S.ps),...live(S.ms)]){u.plan=[];if(u.fresh){delete u.fresh;continue}u.reset=0;drawTo(u);if(u.side=='m')while(u.hand.length>HANDMAX)u.disc.push(u.hand.shift())}
 for(const u of live(S.ms))if(u.rune&&S.turn%3==1)u.rune=pick(['fire','water','bolt'].filter(e=>e!=u.rune));
 plan(S);ev(S,E,{t:'turn',n:S.turn});return E}
/* 생각: 후보 3개 → 고르면 바로 판정 */
function ideas(S,u){const ok=l=>(l||[]).filter(t=>!S.used[t.tx]),L=[],p=ok(IDEA.place[S.pl]),f=live(S.ms).flatMap(m=>ok(IDEA.foe[m.key=='slimelet'?'slime':m.key]).map(t=>({...t,to:m.id}))),m=ok(IDEA.me[u.ch]);if(p.length)L.push({...pick(p),src:'장소'});if(f.length)L.push({...pick(f),src:'적'});if(m.length)L.push({...pick(m),src:'나'});while(L.length<3){const r=p.filter(t=>!L.some(q=>q.tx==t.tx));if(!r.length)break;L.push({...pick(r),src:'장소'})}if(!L.length)L.push({...TH('숨을 고르고 다시 자세를 잡는다','int',12,{draw:1},{},'마음이 가라앉았다.','오히려 더 떨린다.'),src:'나'});return L}
function think(S,u,x,t){const E=[];S.used[t.tx]=1;spend(u,x);const d=1+rnd(20),v=d+u.st[t.st]+u.st.luck-10-(u.x.weak?2:0),big=d==20,bad=d==1,ok=big||!bad&&v>=t.t,o=ok?t.ok:t.no,m=big?2:1,L=foes(S,u),to=byId(S,t.to)?.hp>0?byId(S,t.to):L.length?[...L].sort((a,b)=>b.hp-a.hp)[0]:null,n=[];
 if(o.all)for(const q of L)hurt(S,q,o.all*m,{fix:1});if(o.dmg&&to)hurt(S,to,o.dmg*m,{fix:1});if(o.weak)ok?to&&put(to,'weak',2):put(u,'weak',2);if(o.weakAll)L.forEach(q=>put(q,'weak',2));const stop=q=>{if(!q)return;put(q,'stun');q.x.stun=1;q.plan=[]};if(o.stun)stop(to);if(o.stunAll)L.forEach(stop);if(o.inv)u.x.inv=1;if(o.heal)heal(u,o.heal*m);if(o.healAll)live(S.ps).forEach(q=>heal(q,o.healAll*m));if(o.shAll)live(S.ps).forEach(q=>q.sh+=o.shAll*m);if(o.upAll)live(S.ps).forEach(q=>q.x.up=(q.x.up||0)+o.upAll*m);if(o.draw)for(let i=0;i<o.draw*m;i++)drawTo(u);
 if(o.self)hurt(S,u,(o.self)*(bad?2:1),{dot:1});if(o.discard){const h=u.hand.filter(q=>!u.plan.some(z=>z.x.id==q.id));if(h.length)spend(u,pick(h))}u.extra=big?1:0;u.thought=1;ev(S,E,{t:'think',u:u.id,d,st:t.st,sv:u.st[t.st],v,need:t.t,ok,big,bad,tx:t.tx,say:ok?t.sok:t.sno,to:to?.id});phase2(S,E);
 if(!live(S.ms).length||!live(S.ps).length){S.over=live(S.ms).length?'lose':'win';ev(S,E,{t:'end',r:S.over})}return E}
/* 포션: 턴을 안 씀, 캐릭터마다 한 턴에 1개 */
function potion(S,u,k){const p=POT[k];if(!p||!(S.bag[k]>0)||u.pot||u.hp<=0)return null;S.bag[k]--;u.pot=1;if(p.clean){clean(u);return{clean:1}}const r=plain(p.n,p.d,u);return{r,n:heal(u,r.v)}}
return{C,I,MAG,HER,EL,GR,CHR,M,FIGHT,POT,IDEA,BASE,MAXDECK,HANDMAX,SN,deckOf,deckN,statOf,gearWhy,formula,range,info,start,plan,resolve,ideas,think,potion,live,byId,roll,snap,avg,gearList,odds,foeAtk,rnd,pick,shuf}});
