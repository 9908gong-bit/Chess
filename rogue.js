/* 던전(로그라이크) 모드 — 체스 본체(index.html) 뒤에 불러옴. 체스 쪽 함수(draw, api, art, sleep 등)를 그대로 씀 */
/* 닫힌 방: 안의 이름은 밖에서 안 보이고, 체스 본체·던전 버튼이 부르는 것만 아래에서 엶 */
;(()=>{ // 던전 방 시작
/* ===== 로그라이크 모드 엔진 (데이터 기반: 캐릭터·몬스터·층·보스는 아래 표에 추가하면 늘어남) ===== */
const RG={
  // 플레이어 캐릭터: t=기물 모양, hp/sh=하트/방패, rng=최대 칸, mv=이동 방식, atk=공격 후 처리, ult=궁극기
  CH:{
    saint:{n:'성녀',t:'B',hp:1,sh:0,mv:'diag',rng:3,atk:'stay',ult:'heal',un:'치유의 기도',ud:'모든 아군 체력 1 회복. 쓰러진 아군은 쓰러진 칸에서 부활 (그 칸의 적은 1칸 밀어냄, 못 밀면 실패)'},
    knight:{n:'기사',t:'R',hp:1,sh:1,mv:'line',rng:4,atk:'push2',ult:'wide',un:'돌격 태세',ud:'자신의 2턴 동안 직선 이동·공격 범위가 폭 3칸 × 길이 4칸으로 넓어짐'},
    agent:{n:'요원',t:'N',hp:2,sh:0,mv:'jump',atk:'land',ult:'inv',un:'은신',ud:'다음 자신의 턴이 올 때까지 무적'},
    // 제논(전뢰의 죄수): 감옥에서 이기면 해금. lock = 계정 해금 번호
    zenon:{n:'제논',t:'Q',hp:3,sh:1,mv:'zen',rng:3,rng2:2,atk:'stay',atk2:'push2',ult:'thunder',need:7,lock:1001,un:'뇌신',ud:'자신의 2턴 동안 제논 중심 5×5 테두리에 마비 블럭. 블럭 안의 몬스터·보스는 행동할 수 없음 (모험가는 괜찮음)'},
  },
  ORDER:['saint','knight','agent','zenon'],
  // 몬스터: 폰 없음
  MON:{B:{n:'비숍',hp:1,mv:'diag',rng:5},R:{n:'룩',hp:1,mv:'line',rng:3},N:{n:'나이트',hp:1,mv:'jump'},Q:{n:'퀸',hp:2,mv:'all',rng:8,elite:1}},
  // 층: 숫자 = 잡몹 수(퀸 포함 여부는 q), b = 보스 번호
  FL:[{m:2},{m:2},{m:3,q:1},{m:3},{b:1},{m:3},{m:4},{m:5,q:1},{m:3},{b:2},{m:4},{m:5},{m:6,q:1},{m:4},{b:3},{m:3},{m:4},{m:2,q:2},{m:5},{b:4}],
  BOSS:{
    1:{n:'변덕의 군주',hp:5,ai:'cycle',cyc:['N','R','B'],d:'턴마다 나이트 → 룩 → 비숍으로 이동·공격 방식이 바뀜'},
    2:{n:'저격수',hp:7,ai:'snipe',d:'5×5 안의 모험가를 조준하고, 다음 턴 그 줄을 벽까지 관통 사격'},
    3:{n:'심연의 여왕',hp:10,ai:'queen',d:'5×5 범위로 이동, 퀸처럼 공격'},
    4:{n:'용사',hp:13,ai:'hero',d:'이동과 공격을 번갈아 함. 공격 때는 상하좌우 중 한 방향으로 폭 3칸 검기를 날림'},
    5:{n:'제논',hp:10,sh:5,ai:'zenon',d:'대각선은 조준 후 원거리 사격, 직선은 돌진. 주변 5×5 테두리의 마비 블럭 안에 있으면 1턴 쉼'},
  },
  DROP:.3, // 보물 상자에서 아이템이 나올 확률 (보물 룬 .35)
  RW:{R:49,SR:30,SSR:15,UR:5,LR:1}, // 아이템 등급 확률 (같은 등급 안에서는 균등)
  RW_LUCK:{R:30,SR:43,SSR:21,UR:5,LR:1}, // 행운 룬
  BOLT:{p:.8,RW:{SR:20,SSR:40,UR:25,LR:15}}, // 번개 상자 (제논의 감옥)
  // 던전 룬 (이름은 가제). 모험가 1명당 4칸. price = 크리스탈
  RUNE:{
    hp:{n:'생명 룬',price:6,d:'최대 하트 +1'},
    guard:{n:'수호의 룬',price:3,d:'모험을 시작할 때 방패 +1. 안 깨지면 다음 층에도 남고, 깨지면 끝나요'},
    awake:{n:'각성의 룬',price:10,d:'층을 시작할 때마다 궁극기 게이지가 가득 차 있어요'},
    mend:{n:'회복 룬',price:6,d:'다음 층으로 갈 때 하트 1 회복'},
    counter:{n:'반격 룬',price:5,d:'근거리 공격을 받으면 30% 확률로 반격해서, 때린 몬스터가 대신 맞아요 (원거리 공격은 반격 불가)'},
    loot:{n:'도굴꾼의 룬',price:4,d:'보물 상자에서 아이템이 나올 확률 30% → 35% (여럿이 껴도 한 번만 적용)'},
    luck:{n:'행운의 룬',price:7,d:'아이템 등급 확률 R 30% · SR 43% · SSR 21% · UR 5% · LR 1% (여럿이 껴도 한 번만 적용)'},
    dash:{n:'질풍 룬',price:8,d:'최대 이동 칸 +1 (대각선·직선이 따로 있으면 둘 다). 요원은 낄 수 없어요',no:['agent']},
  },
  RUNE_ORDER:['hp','guard','awake','mend','counter','loot','luck','dash'],
  // 마석: 모험 안에서만 쓰는 재화 (몬스터 처치). 보스 30~80 무작위, 간수 20
  MS:{B:10,N:20,R:30,Q:50},
  // 떠돌이 상인 (클리어 NPC). 확률은 화면에 안 보임. 나온 다음 층은 안 나옴
  SHOP_P:.4,DEATH_P:.44,RELIC:{R:80,SR:150,SSR:250,UR:400},
  CONS:{
    pot:{n:'회복 포션',price:50,tg:'one',d:'모험가 1명의 하트 1 회복'},
    bigpot:{n:'대형 회복 포션',price:200,tg:'all',d:'모든 모험가 하트 최대 회복'},
    mana:{n:'마나 포션',price:80,tg:'one',d:'다음 층 동안 고른 모험가의 궁극기 게이지가 행동마다 2칸씩 참'},
    bigmana:{n:'대형 마나 포션',price:150,tg:'all',d:'다음 층 동안 모든 모험가의 궁극기 게이지가 행동마다 3칸씩 참'},
    map:{n:'작은 지도',price:10,tg:'none',d:'다음 층에 어떤 몬스터가 나오는지 미리 알려 줌'},
    fog:{n:'미니 연막',price:120,tg:'none',d:'다음 층 몬스터들이 첫 1턴 행동하지 않음 (중간 보스·보스는 안 통함)'},
    bomb:{n:'폭발석',price:70,tg:'none',d:'다음 층 시작 때 무작위 잡몹 1마리 즉사 (잡몹이 없으면 그다음 층으로 넘어감)'},
    haste:{n:'신속 포션',price:90,tg:'one',d:'다음 층 고른 모험가의 첫 차례 행동 +1 (수레바퀴·나뭇가지가 있으면 3번)'},
    bag:{n:'배낭',price:300,tg:'one',d:'고른 모험가가 아이템을 1개 더 들 수 있음 (최대 4개)'},
    coin:{n:'행운의 동전',price:100,tg:'none',d:'다음 층 상자에서 아이템이 나올 확률 90%'},
  },
  // 아이템: 캐릭터 1명당 1개. w = 뜬 아이템이 어떤 것일지 정하는 가중치
  ITEM:{
    branch:{fl:'길가에서 주운 막대기. 휘두르면 무엇이든 된다.',n:'나뭇가지',r:'R',ic:'🌿',w:50,d:'행동을 2번 할 수 있어요. 대신 그다음 자신의 차례는 건너뛰어요.'},
    shield:{fl:'이름은 거창하지만, 지켜 온 세월만큼은 진짜다.',n:'최고의 방패',r:'SR',ic:'🛡️',w:30,d:'자신의 차례가 3번 올 때마다 방패 1개를 얻어요 (최대 3개까지). 다음 층으로 가도 방패가 유지돼요.'},
    wheel:{fl:'멈추지 않고 굴러 온 시간이, 발걸음을 재촉한다.',n:'오래된 수레바퀴',r:'SSR',ic:'🛞',w:15,d:'행동을 2번 할 수 있어요.'},
    bandage:{fl:'한 층을 넘길 때마다, 상처도 하나씩 아문다.',n:'붕대',r:'R',ic:'🩹',d:'층을 깰 때마다 하트 1을 회복해요 (최대 체력까지).'},
    amulet:{fl:'누군가의 기도가 아직 남아 있다. 딱 한 번 분량만큼.',n:'낡은 부적',r:'R',ic:'🧿',d:'몬스터의 공격을 1번 막아 주고 사라져요.'},
    spear:{fl:'한 걸음 더 멀리. 그 한 걸음이 생사를 가른다.',n:'긴 창',r:'SR',ic:'🗡️',d:'이동 거리 +1 (성녀·기사). 요원은 대신 착지 칸이 막혀 있어도 공격할 수 있고, 그 경우 제자리에 있어요.'},
    smoke:{fl:'보이지 않는 자는 노려지지 않는다.',n:'연막탄',r:'SSR',ic:'💨',d:'층에 들어갈 때마다 첫 2턴 동안 몬스터의 공격 대상이 되지 않아요.'},
    horn:{fl:'목소리가 닿는 곳까지, 용기는 번진다.',n:'전투의 함성',r:'SSR',ic:'📯',d:'궁극기 게이지가 3칸만 차도 궁극기를 쓸 수 있어요.'},
    feather:{fl:'재 속에서 한 번, 다시 날아오른다.',n:'불사조 깃털',r:'UR',ic:'🪶',d:'쓰러지는 순간 그 자리에서 하트 1로 바로 되살아나고 사라져요.'},
    rose:{fl:'불가능이라 불리던 꽃은, 끝내 피어났다.',n:'푸른 장미',r:'LR',ic:'🌹',d:'쓰러지면 그 자리에서 하트 1로 되살아나요. 그 칸의 적은 1칸 밀어내고, 못 밀면 무작위 칸에서 되살아나요. 층마다 10번까지.'},
    key:{n:'정전 열쇠',r:'R',ic:'🗝️',d:'효과 없음'},
    egg:{fl:'알 속에서도 용은 용이다.',n:'드래곤 알',r:'UR',ic:'🥚',w:5,d:'다음 층에 들어가는 즉시 부화하고 사라져요. 모든 잡몹을 없애고, 중간 보스의 체력을 1로, 보스의 체력을 절반으로 만들어요.'},
  },
  // 보상: 깬 층 수 기준 (런이 끝날 때 한 번)
  REWARD:c=>c>=19?{gold:1800,dia:30}:c>=15?{gold:1000,dia:30}:c>=10?{gold:500}:c>=5?{gold:300}:{gold:0},
};
const RGD={diag:[[1,1],[1,-1],[-1,1],[-1,-1]],line:[[1,0],[-1,0],[0,1],[0,-1]],jump:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]};
RGD.all=[...RGD.diag,...RGD.line];
const rgIn=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
const rgAt=(S,x,y)=>S.u.find(q=>!q.dead&&q.x==x&&q.y==y);
const rgSgn=v=>v>0?1:v<0?-1:0;
let rgRand=Math.random;
const rgR=n=>Math.floor(rgRand()*n);

// 새 런: picks = [왼쪽 캐릭터 키, 오른쪽 캐릭터 키]
// runes = [[왼쪽 룬들],[오른쪽 룬들]] (최대 4개, 없는 룬·못 끼는 룬은 빠짐)
function rgNew(picks,runes){
  const S={fl:0,cleared:0,ply:0,turn:0,phase:'play',u:[],aim:null,bossStep:0,nid:1,dex:{seen:{},kill:{},got:{}}};
  picks.forEach((k,i)=>{const c=RG.CH[k],rn=[...new Set((runes?.[i]||[]).filter(r=>RG.RUNE[r]&&!(RG.RUNE[r].no||[]).includes(k)))].slice(0,4),hp=c.hp+(rn.includes('hp')?1:0);
    S.u.push({id:S.nid++,side:'p',slot:i,k,t:c.t,x:3+i,y:0,hp,mhp:hp,sh:c.sh,msh:c.sh,rsh:rn.includes('guard')?1:0,runes:rn,g:0,dead:false,items:[],slots:1,tc:0,skip:false})});
  rgFloor(S);return S;
}
const rgRune=(p,r)=>!!p&&(p.runes||[]).includes(r);
// 아이템: 모험가마다 items 배열 (기본 1칸, 배낭으로 최대 4칸). 같은 아이템이 여러 개여도 효과는 1개로 취급
const rgHas=(q,id)=>!!q&&(q.items||[]).includes(id);
function rgDrop(q,id){if(q)q.items=(q.items||[]).filter(x=>x!=id)} // 다 쓴 아이템: 같은 것 모두 사라짐 (1개로 취급)
// 아이템 주기: 빈칸이 있으면 넣고, 1칸이면 바꿔 끼움, 여러 칸이 꽉 차면 버릴 것을 고르게 함 (S.swap)
function rgGiveItem(S,to,id){const p=rgP(S,to);if(!p)return;if(S.dex)S.dex.got[id]=1;p.items=p.items||[];
  if(p.items.length<(p.slots||1))p.items.push(id);else if((p.slots||1)==1)p.items=[id];else{S.swap={to,id};return}
  if(!rgKey(S))S.zflag=false}
function rgSwap(S,idx){const w=S.swap;if(!w)return;const p=rgP(S,w.to);const a=[...(p.items||[]),w.id];if(idx>=0&&idx<a.length)a.splice(idx,1);p.items=a.slice(0,p.slots||1);S.swap=null;if(!rgKey(S))S.zflag=false}
const rgParty=(S,r)=>S.u.some(q=>q.side=='p'&&rgRune(q,r)); // 보물·행운 룬: 파티에 하나라도 있으면 (겹치지 않음)
const rgDexKey=o=>o.boss?'b'+o.boss:o.guard?'guard':o.t;
function rgSeen(S,o){if(!S.dex||o.flag||o.chest)return;const k=rgDexKey(o);if(S.dex.seen[k]==null)S.dex.seen[k]=S.fl+1}
// 층 시작: 플레이어 D1·E1, 쓰러진 캐릭터는 하트 1로 부활, 방패는 다시 채움 (방패 룬 방패는 안 깨졌을 때만), 궁극기 게이지 0 (각성 룬은 가득)
function rgFloor(S){
  const F=S.prison?{b:5}:RG.FL[S.fl];S.u=S.u.filter(q=>q.side=='p');S.aim=null;S.zaim=null;S.zrem=[];S.zoff=false;S.bossStep=0;S.mt=0;S.turn=0;S.phase='play';S.explore=false;S.exitNo=false;S.bolt=false;
  for(const p of S.u){p.x=3+p.slot;p.y=0;if(p.dead){p.dead=false;p.hp=1}p.rsh=p.rsh||0;p.sh=rgHas(p,'shield')?Math.max(p.sh,p.msh+p.rsh):p.msh+p.rsh;p.g=rgRune(p,'awake')?rgNeed(p):0;p.gm=p.gmN||1;p.gmN=0;p.haste=p.hasteN?1:0;p.hasteN=0;p.inv=false;p.wide=0;p.skip=false;p.smoke=rgHas(p,'smoke')?2:0;p.thunder=0;p.para=false;p.rose=0}S.drop=null;S.hatch=0
  const free=(noDE)=>{const c=[];for(let y=6;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y)&&!(noDE&&(x==3||x==4)))c.push([x,y]);return c};
  const put=(t,o,noDE)=>{const c=free(noDE);const[x,y]=c[rgR(c.length)];S.u.push({id:S.nid++,side:'m',t,x,y,dead:false,...o})};
  if(F.b){const B=RG.BOSS[F.b];put(F.b==1?'N':F.b==2?'K':F.b==4?'R':'Q',{boss:F.b,hp:B.hp,mhp:B.hp,sh:B.sh||0,msh:B.sh||0},true)}
  else{let n=F.m;for(let i=0;i<(F.q||0);i++){const Q=RG.MON.Q;put('Q',{hp:Q.hp,mhp:Q.hp,sh:0,elite:1},true);n--}
    const plan=S.plan&&S.plan.fl==S.fl?S.plan.t:null; // 작은 지도로 미리 본 구성
    for(let i=0;i<n;i++){const t=plan?.[i]||'BRN'[rgR(3)];put(t,{hp:RG.MON[t].hp,mhp:RG.MON[t].hp,sh:0})}
    // 정전 열쇠를 가진 모험가가 있으면 퀸 방에 깃발 (6~8줄 무작위, 안 움직임·안 공격)
    if(F.q&&rgKey(S)){const c=[];for(let y=5;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y))c.push([x,y]);if(c.length){const[x,y]=c[rgR(c.length)];S.u.push({id:S.nid++,side:'m',t:'F',flag:1,x,y,hp:1,mhp:1,sh:0,dead:false})}}}
  // 드래곤 알: 들어오자마자 부화 (보스는 체력 절반, 깎는 양은 내림)
  for(const m of S.u)if(m.side=='m')rgSeen(S,m);
  for(const p of S.u.filter(q=>q.side=='p'&&rgHas(q,'egg'))){rgDrop(p,'egg');S.hatch++;
    for(const m of S.u.filter(q=>q.side=='m'&&!q.dead&&!q.flag)){if(m.boss)m.hp=Math.max(1,m.hp-Math.floor(m.hp/2));else if(m.elite)m.hp=1;else{m.dead=true;rgKill(S,m)}}}
  S.u=S.u.filter(q=>!(q.side=='m'&&q.dead));
  S.plan=null;S.calm=!!S.fogN;S.fogN=false;S.coin=!!S.coinN;S.coinN=false;
  if(S.bombN){const L=S.u.filter(m=>m.side=='m'&&!m.dead&&!m.flag&&!m.boss&&!m.elite);if(L.length){const m=L[rgR(L.length)];m.dead=true;rgKill(S,m);S.bombN=false;S.boom={x:m.x,y:m.y}}S.u=S.u.filter(q=>!(q.side=='m'&&q.dead))} // 폭발석: 잡몹이 없으면 다음 층으로
  if(!rgLive(S)){rgClear(S);S.turn=rgFirst(S,0)}
  rgTurnStart(S);
  }
const rgP=(S,slot)=>S.u.find(q=>q.side=='p'&&q.slot==slot);
const rgLive=S=>S.u.some(q=>q.side=='m'&&!q.dead&&!q.flag&&!q.chest); // 깃발·상자는 안 부숴도 클리어
const rgKey=S=>S.u.some(q=>q.side=='p'&&rgHas(q,'key'));
const rgPrisonReady=S=>!S.prison&&!S.znope&&!!S.zflag&&rgKey(S)&&[4,9,14].includes(S.fl); // 거절하면 이번 모험에선 끝 (znope)
// 마비 블럭: 제논 보스(방패가 남아 있을 때) / 뇌신 상태의 제논 플레이어 — 중심 5×5 테두리
const RG_RING=(()=>{const r=[];for(let dx=-2;dx<=2;dx++)for(let dy=-2;dy<=2;dy++)if(Math.max(Math.abs(dx),Math.abs(dy))==2)r.push([dx,dy]);return r})();
function rgBlocks(S){const para=new Set(),thun=new Set();
  const z=S.u.find(q=>q.boss==5&&!q.dead);if(z&&!S.zoff)RG_RING.forEach(([dx,dy],i)=>{if(!S.zrem?.includes(i)&&rgIn(z.x+dx,z.y+dy))para.add((z.x+dx)+','+(z.y+dy))});
  for(const p of S.u)if(p.side=='p'&&!p.dead&&p.thunder>0)RG_RING.forEach(([dx,dy])=>{if(rgIn(p.x+dx,p.y+dy))thun.add((p.x+dx)+','+(p.y+dy))});
  return{para,thun}}
function rgFirst(S,from){for(let s=from;s<2;s++){const p=rgP(S,s);if(p&&!p.dead)return s}return 2} // 2 = 몬스터 턴
const rgMoveOf=q=>q.side=='p'?RG.CH[q.k]:q.boss==1?RG.MON[RG.BOSS[1].cyc[0]]:RG.MON[q.t]||RG.MON.Q;

/* 행동 목록: {x,y,kind:'move'|'atk',tx,ty,to:[x,y] (공격 후 설 칸),dir} */
function rgActs(S,q){
  const out=[],P=q.side=='p',foe=o=>o&&o.side!=q.side&&o.side!='n'&&!o.death,dblk=P&&S.death?.blk?.length?new Set(S.death.blk.map(c=>c[0]+','+c[1])):null;
  let mv,rng;
  if(P){const c=RG.CH[q.k];mv=c.mv;rng=c.rng+(rgHas(q,'spear')?1:0)+(rgRune(q,'dash')?1:0)}
  else if(q.flag)return out;
  else if(q.boss==5)mv='zboss';
  else if(q.boss==1){mv=RG.MON[RG.BOSS[1].cyc[S.bossStep%3]].mv;rng=8}
  else if(q.boss==2||q.boss==4)return rgSnipeMoves(S,q);
  else if(q.boss==3){mv='all';rng=8}
  else{const m=RG.MON[q.t];mv=m.mv;rng=m.rng}
  const style=P?RG.CH[q.k].atk:'bounce';
  if(mv=='jump'){
    for(const[dx,dy]of RGD.jump){const x=q.x+dx,y=q.y+dy;if(!rgIn(x,y)||dblk&&dblk.has(x+','+y))continue;const o=rgAt(S,x,y);
      if(!o){out.push({kind:'move',x,y});continue}
      if(!foe(o))continue;
      // 착지 칸: 적 칸에서 ㄱ자의 긴 쪽 방향으로, 공격자가 온 쪽 1칸
      const lx=Math.abs(dx)==2?x-rgSgn(dx):x,ly=Math.abs(dy)==2?y-rgSgn(dy):y,blk=rgAt(S,lx,ly);
      if(blk&&blk!==q){if(P&&rgHas(q,'spear'))out.push({kind:'atk',x,y,tx:x,ty:y,to:[q.x,q.y]});continue} // 착지 칸이 막히면 공격 불가 (긴 창: 제자리 공격)
      const kill=rgWouldKill(o);
      out.push({kind:'atk',x,y,tx:x,ty:y,to:style=='land'||!kill?[lx,ly]:[x,y]});
    }
    return out;
  }
  const lanes=[];
  if(mv=='zen'){const c=RG.CH[q.k],sp=(rgHas(q,'spear')?1:0)+(rgRune(q,'dash')?1:0);for(const[dx,dy]of RGD.diag)lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null,rng:c.rng+sp,style:c.atk});for(const[dx,dy]of RGD.line)lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null,rng:c.rng2+sp,style:c.atk2})}
  else if(mv=='zboss'){for(const[dx,dy]of RGD.diag)lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null,rng:5,noAtk:1});for(const[dx,dy]of RGD.line)lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null,rng:6})} // 제논 보스: 대각선은 이동만 (사격은 따로)
  else for(const[dx,dy]of RGD[mv]){
    lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null});
    if(P&&q.wide&&mv=='line'){const px=dy?1:0,py=dx?1:0;for(const s of[-1,1])lanes.push({sx:q.x+px*s,sy:q.y+py*s,dx,dy,gate:[q.x+px*s,q.y+py*s]})}
  }
  for(const L of lanes){
    if(L.gate){const[gx,gy]=L.gate;if(!rgIn(gx,gy)||rgAt(S,gx,gy)||dblk&&dblk.has(gx+','+gy))continue}
    for(let k=1;k<=(L.rng||rng);k++){const x=L.sx+L.dx*k,y=L.sy+L.dy*k;if(!rgIn(x,y)||dblk&&dblk.has(x+','+y))break;const o=rgAt(S,x,y);
      if(!o){out.push({kind:'move',x,y});continue}
      if(foe(o)&&!L.noAtk&&!o.flag||foe(o)&&o.flag&&P){const a=rgAtkEnd(S,q,o,x,y,L.dx,L.dy,L.style||style);if(a)out.push(a)}
      break}
  }
  // 15층 보스: 이동은 5×5 (막히면 못 감), 공격은 퀸
  if(q.boss==3){const mv2=out.filter(a=>a.kind=='atk');const seen=new Set();const fr=[[q.x,q.y,0]];
    while(fr.length){const[x,y,d]=fr.shift();if(d==2)continue;for(const[dx,dy]of RGD.all){const nx=x+dx,ny=y+dy,key=nx*8+ny;if(!rgIn(nx,ny)||seen.has(key)||nx==q.x&&ny==q.y)continue;if(rgAt(S,nx,ny))continue;seen.add(key);mv2.push({kind:'move',x:nx,y:ny});fr.push([nx,ny,d+1])}}
    return mv2}
  // 중복 칸 정리 (기사 넓은 범위에서 같은 칸이 여러 줄로 잡힐 때)
  const u=new Map();for(const a of out){const key=a.kind+a.x+','+a.y;if(!u.has(key))u.set(key,a)}return[...u.values()];
}
const rgSafe=o=>o.inv||o.smoke>0; // 무적·연막
const rgWouldKill=o=>!rgSafe(o)&&!rgHas(o,'amulet')&&!rgHas(o,'feather')&&o.sh<=0&&o.hp<=1;
// 직선 공격 뒤 설 칸
function rgAtkEnd(S,q,o,x,y,dx,dy,style){
  const kill=rgWouldKill(o),free=(a,b)=>rgIn(a,b)&&(!rgAt(S,a,b)||rgAt(S,a,b)===q);
  if(style=='stay')return{kind:'atk',x,y,tx:x,ty:y,to:[q.x,q.y]};
  if(style=='push2'){if(kill)return{kind:'atk',x,y,tx:x,ty:y,to:[x,y]};
    let m=0;for(let k=1;k<=2;k++){if(free(x-dx*k,y-dy*k))m=k;else break} // 적 칸에서 최대 2칸 뒤까지 (막히면 그만큼만)
    if(!m)return null;return{kind:'atk',x,y,tx:x,ty:y,to:[x-dx*m,y-dy*m]}}
  // 몬스터·보스: 쓰러뜨리면 그 칸 차지, 아니면 1칸 튕겨 나옴 (막히면 공격 불가)
  if(kill)return{kind:'atk',x,y,tx:x,ty:y,to:[x,y]};
  if(!free(x-dx,y-dy))return null;return{kind:'atk',x,y,tx:x,ty:y,to:[x-dx,y-dy]};
}
// 공격 출처 src = {from:때린 유닛, far:원거리 여부}. 원거리 = 저격수 사격·용사 검기·제논 원거리 (RG_FAR)
const RG_FAR={shot:1,wave:1,zshot:1};
function rgKill(S,o){if(o.flag||o.chest||o.side!='m')return;S.ms=(S.ms||0)+(o.boss?30+rgR(51):o.guard?20:RG.MS[o.t]||0);if(!S.dex)return;const k=rgDexKey(o);S.dex.kill[k]=(S.dex.kill[k]||0)+1}
function rgHit(S,o,n=1,src){
  if(rgSafe(o))return'inv';
  if(o.side=='p'&&rgHas(o,'amulet')){rgDrop(o,'amulet');return'block'} // 낡은 부적: 1번 막고 사라짐
  if(o.side=='p'&&src&&src.from&&!src.far&&!src.from.dead&&rgRune(o,'counter')&&rgRand()<.3){const r=rgHit(S,src.from,1);return r=='dead'?'counterk':'counter'} // 반격 룬: 근거리만
  for(let i=0;i<n;i++){if(o.sh>0){o.sh--;if(o.rsh&&o.sh<o.rsh)o.rsh=0;if(o.boss==5)rgZenShield(S,o)}else o.hp--}
  if(o.hp<=0&&o.side=='p'&&rgHas(o,'feather')){rgDrop(o,'feather');o.hp=1;return'rise'} // 불사조 깃털
  if(o.hp<=0){o.hp=0;o.dead=true;if(o.side=='m')rgKill(S,o);else o.dc=(o.dc||0)+1;return'dead'}return'hit';
}
// 제논 보스: 방패 1개 깨질 때마다 마비 블럭 2개 제거, 방패 0이면 블럭 사라지고 간수(나이트) 3마리
function rgZenShield(S,z){const left=RG_RING.map((_,i)=>i).filter(i=>!S.zrem.includes(i));for(let k=0;k<2&&left.length;k++)S.zrem.push(left.splice(rgR(left.length),1)[0]);
  if(z.sh<=0&&!S.zoff){S.zoff=true;const c=[];for(let y=4;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y))c.push([x,y]);for(let i=0;i<3&&c.length;i++){const[x,y]=c.splice(rgR(c.length),1)[0];const g={id:S.nid++,side:'m',t:'N',x,y,hp:1,mhp:1,sh:0,dead:false,guard:1};S.u.push(g);rgSeen(S,g)}S.zguard=(S.zguard||0)+1}}
// 행동 실행 (애니메이션용 이벤트를 돌려줌)
function rgDo(S,q,a){
  const ev={who:q.id,from:[q.x,q.y],kind:a.kind,x:a.x,y:a.y};
  if(a.kind=='move'){q.x=a.x;q.y=a.y}
  else{const o=rgAt(S,a.tx,a.ty);ev.target=o.id;ev.rng='near';ev.res=rgHit(S,o,1,{from:q,far:false});if(o.flag&&o.dead&&rgKey(S)&&!S.znope){S.zflag=true;ev.flag=1}
    if(o.chest&&o.dead){ev.chest=rgChest(S,o.chest==2);S.u=S.u.filter(u=>u!==o)}
    if(ev.res=='counter'||ev.res=='counterk'){if(!q.dead&&(a.to[0]!=a.tx||a.to[1]!=a.ty))[q.x,q.y]=a.to} // 반격당한 쪽: 칸을 차지하지 못함
    else[q.x,q.y]=a.to;ev.to=[q.x,q.y];
    for(const g of S.u)if(g!==q&&g.guard&&!g.dead&&g.x==q.x&&g.y==q.y){const c=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y))c.push([x,y]);c.sort((m,n)=>Math.hypot(m[0]-g.x,m[1]-g.y)-Math.hypot(n[0]-g.x,n[1]-g.y));if(c.length)[g.x,g.y]=c[0]}} // 막 나타난 간수와 겹치면 간수가 옆 칸으로
  return ev;
}

/* ---- 플레이어 턴 ---- */
const rgNeed=p=>(RG.CH[p.k].need||4)-(rgHas(p,'horn')?1:0); // 기본 4칸(제논 7칸), 전투의 함성 -1
function rgUlt(S,slot){
  const p=rgP(S,slot);if(!p||p.dead||p.g<rgNeed(p)||S.turn!=slot||S.phase!='play'||S.explore)return null;
  const c=RG.CH[p.k],ev={ult:p.k,who:p.id,fx:[]};p.g=0;
  if(c.ult=='heal'){for(const a of S.u.filter(q=>q.side=='p')){
      if(!a.dead){if(a.hp<a.mhp){a.hp++;ev.fx.push({id:a.id,t:'heal'})}continue}
      const o=rgAt(S,a.x,a.y);
      if(o&&o.side=='m'){const dx=rgSgn(o.x-p.x)||0,dy=rgSgn(o.y-p.y)||1,nx=o.x+dx,ny=o.y+dy;
        if(!rgIn(nx,ny)||rgAt(S,nx,ny)){ev.fx.push({id:a.id,t:'fail'});continue}o.x=nx;o.y=ny;ev.fx.push({id:o.id,t:'push'})}
      else if(o){ev.fx.push({id:a.id,t:'fail'});continue}
      a.dead=false;a.hp=1;ev.fx.push({id:a.id,t:'rise'})}}
  if(c.ult=='wide')p.wide=2;
  if(c.ult=='inv')p.inv=true;
  if(c.ult=='thunder')p.thunder=2; // 다음 자기 차례 시작 때마다 1씩 줄어 몬스터 턴 2번 동안 유지
  return ev;
}
function rgAct(S,slot,x,y){ // 플레이어 1번 행동. 이벤트 반환, 불가면 null
  const p=rgP(S,slot);if(!p||p.dead||S.turn!=slot||S.phase!='play')return null;
  const a=rgActs(S,p).find(v=>v.x==x&&v.y==y);if(!a)return null;
  const ev=rgDo(S,p,a);p.g=Math.min(rgNeed(p),p.g+(p.gm||1));S.ply++;S.acts=(S.acts||1)-1;
  if(S.acts>0&&!p.dead&&rgLive(S))return ev; // 남은 행동이 있으면 계속
  rgEndTurn(S,p);rgAfter(S,slot+1);return ev;
}
function rgWait(S,slot){const p=rgP(S,slot);if(!p||S.turn!=slot||S.phase!='play')return null;S.ply++;rgEndTurn(S,p);rgAfter(S,slot+1);return{who:p.id,kind:'wait'}}
function rgEndTurn(S,p){if(p.wide)p.wide--;if(rgHas(p,'branch')&&S.dbl)p.skip=true;S.acts=0}
function rgAfter(S,next){
  if(!S.explore&&!rgLive(S))rgClear(S);
  if(S.u.every(q=>q.side!='p'||q.dead)){S.phase='over';return}
  if(S.explore&&!rgOnExit(S))S.exitNo=false; // 출구에서 내려오면 다시 물어봄
  S.turn=rgFirst(S,next);if(S.explore&&S.turn==2)S.turn=rgFirst(S,0); // 탐색 중엔 몬스터 차례 없음
  rgTurnStart(S);
}
// 출구 = 8줄 D·E. 몬스터를 다 잡은 뒤(탐색 중)에만 열림
const RG_EXIT=[[3,7],[4,7]];
const rgOnExit=S=>S.explore&&S.u.some(q=>q.side=='p'&&!q.dead&&RG_EXIT.some(([x,y])=>q.x==x&&q.y==y));
// 출구에서 물어볼 것: 'prison'(감옥 갈림길) / 'end'(20층 끝) / 'up'
const rgExitKind=S=>rgPrisonReady(S)?'prison':S.fl>=RG.FL.length-1?'end':'up';
function rgClear(S){if(S.death&&!S.death.done){S.death.done=1;S.death.blk=[];S.death.aim=null;S.dwin=1;S.ms=(S.ms||0)+444}const dz=!!S.death;const bolt=!!S.prison;if(S.prison){S.prison=false;S.fl++;S.zwin=true}S.cleared=S.fl+1;
  if(!dz)for(const p of S.u)if(p.side=='p'&&!p.dead&&rgHas(p,'bandage')&&p.hp<p.mhp)p.hp++;
  S.u=S.u.filter(q=>!(q.side=='m'&&q.dead));S.aim=null;S.zaim=null;
  // 쓰러진 모험가: 그 자리에서 하트 1로 부활 (자리가 막혔으면 가장 가까운 빈칸)
  for(const p of S.u.filter(q=>q.side=='p'&&q.dead)){p.dead=false;p.hp=1;p.inv=false;
    if(S.u.some(q=>q!==p&&!q.dead&&q.x==p.x&&q.y==p.y)){let b=null,bd=99;for(let y=0;y<8;y++)for(let x=0;x<8;x++){const d=Math.max(Math.abs(x-p.x),Math.abs(y-p.y));if(!rgAt(S,x,y)&&d<bd){bd=d;b=[x,y]}}if(b)[p.x,p.y]=b}}
  S.explore=true;S.phase='play';S.exitNo=false;S.drop=null;S.bolt=bolt;
  // 보물 상자: 가운데 4칸(D4·E4·D5·E5) 중 빈칸 (모두 막혔으면 가운데에서 가장 가까운 빈칸)
  let c=[[3,3],[4,3],[3,4],[4,4]].filter(([x,y])=>!rgAt(S,x,y));
  if(!c.length){let bd=99;for(let y=0;y<8;y++)for(let x=0;x<8;x++){if(rgAt(S,x,y)||RG_EXIT.some(e=>e[0]==x&&e[1]==y))continue;const d=Math.abs(x-3.5)+Math.abs(y-3.5);if(d<bd){bd=d;c=[[x,y]]}else if(d==bd)c.push([x,y])}}
  if(dz){S.shop=null;return}
  if(c.length){const[x,y]=c[rgR(c.length)];S.u.push({id:S.nid++,side:'m',t:'C',chest:bolt?2:1,x,y,hp:1,mhp:1,sh:0,dead:false})}
  // 떠돌이 상인: 40% (나온 다음 층은 쉼). 출구·가운데를 피해 빈칸에
  S.shop=null;if(S.shopRest)S.shopRest=false;else if(rgRand()<RG.SHOP_P){const e=[];for(let y=1;y<7;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y)&&!(x>=3&&x<=4&&y>=3&&y<=4))e.push([x,y]);
    if(e.length){const[x,y]=e[rgR(e.length)];S.u.push({id:S.nid++,side:'n',t:'S',npc:'shop',x,y,hp:1,mhp:1,sh:0,dead:false});S.shop=rgStock(S);S.shopRest=true}}}
// 상인 진열: 소모품 4개(10종 중), 유물 3개(LR 제외)
function rgRelics(){const o=[];for(let g=0;g<60&&o.length<3;g++){const id=rgRollItem();if(RG.ITEM[id].r!='LR'&&!o.includes(id))o.push(id)}return o}
function rgStock(S){const C=Object.keys(RG.CONS),c=[];while(c.length<4){const k=C[rgR(C.length)];if(!c.includes(k))c.push(k)}return{cons:c,cb:[0,0,0,0],rel:rgRelics(),rb:[0,0,0],rr:0}}
const rgResetCost=n=>50+Array.from({length:n},(_,i)=>20+10*i).reduce((a,b)=>a+b,0); // 50, 70, 100, 140, 190 …
const rgNearShop=S=>{const m=S.u.find(q=>q.npc=='shop');return!!m&&S.u.some(p=>p.side=='p'&&!p.dead&&Math.max(Math.abs(p.x-m.x),Math.abs(p.y-m.y))==1)};
// 사기: kind 'c'(소모품) / 'r'(유물) / 'reset', i = 칸, to = 받을 모험가(0·1)
function rgBuy(S,kind,i,to){const H=S.shop;if(!H||!S.explore||S.swap)return'';const ms=S.ms||0;
  if(kind=='reset'){const c=rgResetCost(H.rr);if(ms<c)return'마석이 부족해요.';S.ms-=c;H.rr++;H.rel=rgRelics();H.rb=[0,0,0];return'ok'}
  if(kind=='r'){const id=H.rel[i];if(!id||H.rb[i])return'';const c=RG.RELIC[RG.ITEM[id].r];if(ms<c)return'마석이 부족해요.';const p=rgP(S,to);if(!p||p.dead)return'';S.ms-=c;H.rb[i]=1;rgGiveItem(S,to,id);return'ok'}
  const id=H.cons[i],C=RG.CONS[id];if(!C||H.cb[i])return'';if(ms<C.price)return'마석이 부족해요.';const p=rgP(S,to);if(C.tg=='one'&&(!p||p.dead))return'';
  if(id=='bag'&&(p.slots||1)>=4)return'배낭은 최대 4칸까지예요.';
  S.ms-=C.price;H.cb[i]=1;const all=S.u.filter(q=>q.side=='p'&&!q.dead);
  if(id=='pot')p.hp=Math.min(p.mhp,p.hp+1);
  if(id=='bigpot')for(const q of all)q.hp=q.mhp;
  if(id=='mana')p.gmN=Math.max(p.gmN||0,2);
  if(id=='bigmana')for(const q of all)q.gmN=Math.max(q.gmN||0,3);
  if(id=='map'){const F=RG.FL[S.fl+1];if(F&&!F.b){const t=[];for(let k=0;k<F.m-(F.q||0);k++)t.push('BRN'[rgR(3)]);S.plan={fl:S.fl+1,t,q:F.q||0}}else S.plan={fl:S.fl+1,t:[],q:0,b:F?.b||0}}
  if(id=='fog')S.fogN=true;
  if(id=='bomb')S.bombN=true;
  if(id=='haste')p.hasteN=1;
  if(id=='bag')p.slots=(p.slots||1)+1;
  if(id=='coin')S.coinN=true;
  return'ok'}
// 상자 열기: 일반 30% (보물 룬 35%), 번개 상자 80%. 꽝이면 drop 없음
function rgChest(S,bolt){const p=bolt?RG.BOLT.p:S.coin?.9:rgParty(S,'loot')?.35:RG.DROP;
  if(rgRand()>=p)return{miss:1};const id=rgRollItem(bolt?RG.BOLT.RW:rgParty(S,'luck')?RG.RW_LUCK:RG.RW);S.drop={id,done:false,to:-1};return{id}}
function rgRollItem(T0){const W=Object.entries(T0||RG.RW),T=W.reduce((a,[,w])=>a+w,0);let r=rgRand()*T,g=W[0][0];for(const[k,w]of W){r-=w;if(r<0){g=k;break}}const L=Object.keys(RG.ITEM).filter(k=>RG.ITEM[k].r==g);return L[Math.floor(rgRand()*L.length)]||Object.keys(RG.ITEM)[0]}
// 아이템 주기: to = 0(왼쪽) / 1(오른쪽) / -1(거절). 이미 가진 아이템은 사라짐
function rgGive(S,to){const D=S.drop;if(!D||D.done)return;D.done=true;D.to=to;if(to>=0)rgGiveItem(S,to,D.id);else if(!rgKey(S))S.zflag=false} // 열쇠를 잃으면 감옥 조건도 사라짐
// 멀티: 둘의 선택(take/no)으로 받을 사람 정하기
function rgVote(S,v){const[a,b]=v,t0=a=='take',t1=b=='take';if(!t0&&!t1)return-1;if(t0&&!t1)return 0;if(t1&&!t0)return 1;
  const full=i=>{const p=rgP(S,i);return!p||(p.items||[]).length>=(p.slots||1)},h0=full(0),h1=full(1);return h0&&!h1?1:0}
// 출구에서 [예]: choice 'prison' = 감옥으로, 그 밖 = 다음 층 (감옥 갈림길에서 거절하면 이번 모험의 기회는 끝)
function rgNext(S,choice){if(!S.explore||S.phase!='play'||S.drop&&!S.drop.done||S.swap)return false;
  const kind=rgExitKind(S);
  if(kind=='end'){S.phase='win';return true} // 20층: 다음 층은 업데이트 후 계속
  for(const p of S.u)if(p.side=='p'&&rgRune(p,'mend')&&p.hp<p.mhp)p.hp++; // 회복 룬
  if(kind=='prison'&&choice=='prison'){for(const p of S.u)if(p.side=='p')rgDrop(p,'key');S.zflag=false;S.prison=true;rgFloor(S);return true} // 제논의 감옥: 입장 즉시 열쇠 제거
  if(kind=='prison'){S.zflag=false;S.znope=true}
  if(S.death){for(const p of S.u)if(p.side=='p'){p.items=p.dItems||[];delete p.dItems}S.death=null;S.fl++;rgFloor(S);return true} // 죽음을 넘김: 아이템 돌려받고 다음 층
  const dc=S.u.filter(p=>p.side=='p'&&(p.dc||0)>=4);
  if(dc.length&&!S.dmet){const hit=rgRand()<RG.DEATH_P;const t=dc.sort((a,b)=>(b.dc-a.dc)||rgRand()-.5)[0];for(const p of S.u)if(p.side=='p')p.dc=0;if(hit){S.dmet=1;rgDeathFloor(S,t.slot);return true}}
  S.fl++;rgFloor(S);return true}
// 죽음의 층: 층 사이에 끼어듦. 소모품·유물 효과 없음 (룬은 그대로), "다음 층" 소모품은 그다음 층으로 미룸
function rgDeathFloor(S,slot){
  S.u=S.u.filter(q=>q.side=='p');S.death={t:slot,c:0,blk:[],aim:null};S.aim=null;S.zaim=null;S.zrem=[];S.zoff=false;S.bossStep=0;S.mt=0;S.turn=0;S.phase='play';S.explore=false;S.exitNo=false;S.bolt=false;S.drop=null;S.hatch=0;S.shop=null;S.boom=null;S.calm=false;S.coin=false;
  for(const p of S.u){p.dItems=p.items||[];p.items=[];p.x=3+p.slot;p.y=0;if(p.dead){p.dead=false;p.hp=1}p.rsh=p.rsh||0;p.sh=p.msh+p.rsh;p.g=rgRune(p,'awake')?rgNeed(p):0;p.gm=1;p.haste=0;p.inv=false;p.wide=0;p.skip=false;p.smoke=0;p.thunder=0;p.para=false;p.rose=0;p.tc=0}
  const x=3+rgR(2);S.u.push({id:S.nid++,side:'m',t:'D',death:1,x,y:7,hp:1,mhp:1,sh:0,dead:false});
  rgTurnStart(S)}
// 죽음: 표식 대상만 쫓음. 5×5 이동 → 직선·대각선이 맞으면 검게 예고 → 다음 턴 돌진 (표식 대상만 즉사, 무적·부활·보호 무시)
// 피하면 돌진 뒤 3×3 한 번 더. 죽음의 턴마다 해골 +1, 20이면 사라짐. 해골 수만큼(최대 8) 막힌 칸이 매 턴 자리를 바꿈
const rgLine=(m,dx,dy)=>{const c=[];for(let k=1;k<=8;k++){const x=m.x+dx*k,y=m.y+dy*k;if(!rgIn(x,y))break;c.push([x,y])}return c};
function rgDeathDir(m,T){const dx=T.x-m.x,dy=T.y-m.y;if(!dx&&!dy)return null;if(dx&&dy&&Math.abs(dx)!=Math.abs(dy))return null;return[rgSgn(dx),rgSgn(dy)]}
// 죽음의 이동: 줄이 맞는 칸 중 표식 대상이 피할 칸이 가장 적은 곳 (묘비 칸은 밟지 않음)
function rgDeathEsc(S,m,T,x,y,dir){const ox=m.x,oy=m.y;m.x=x;m.y=y;const line=new Set(rgLine(m,dir[0],dir[1]).map(c=>c[0]+','+c[1]));const n=rgActs(S,T).filter(a=>a.kind=='move'&&!line.has(a.x+','+a.y)).length;m.x=ox;m.y=oy;return n}
function rgDeathMove(S,m,T,r){let best=null,bs=1e9;const tb=new Set((S.death.blk||[]).map(c=>c[0]+','+c[1]));
  for(let dx=-r;dx<=r;dx++)for(let dy=-r;dy<=r;dy++){const x=m.x+dx,y=m.y+dy;if((!dx&&!dy)||!rgIn(x,y)||rgAt(S,x,y)||tb.has(x+','+y))continue;
    const dir=rgDeathDir({x,y},T),d=Math.max(Math.abs(x-T.x),Math.abs(y-T.y));
    const sc=dir?-100+rgDeathEsc(S,m,T,x,y,dir)*3+d*.1+rgRand()*.3:d+rgRand()*.4;if(sc<bs){bs=sc;best={kind:'move',x,y}}}
  return best?rgDo(S,m,best):null}
// 묘비: 해골 수만큼 (최대 8). 10개 전: 표식 대상 2칸 안 2개 + 3칸 안 2개 확정 / 10개부터: 3칸 안 2개만 확정. 나머지는 무작위
function rgDeathBlk(S){const D=S.death,T=rgP(S,D.t),n=Math.min(D.c,8),c=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y))c.push([x,y]);
  const near=k=>c.filter(([x,y])=>T&&Math.max(Math.abs(x-T.x),Math.abs(y-T.y))<=k),take=L=>{const p=L[rgR(L.length)];c.splice(c.indexOf(p),1);D.blk.push(p)};
  D.blk=[];const plan=D.c>=10?[3,3]:[2,2,3,3];
  for(const k of plan){if(D.blk.length>=n)break;const L=near(k);if(L.length)take(L)}
  while(D.blk.length<n&&c.length)take(c)}
const RG_SENT=[[0,0],[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1],[2,0],[-2,0],[0,2],[0,-2]]; // 사형선고: 킹타워(일반) 범위 = 3×3 + 상하좌우 2칸
const rgSentBox=([cx,cy])=>RG_SENT.map(([dx,dy])=>[cx+dx,cy+dy]).filter(([x,y])=>rgIn(x,y));
// 죽음의 턴: (예고 실행) → 묘비 → 이동 → 다음 예고. 해골 10개부터 사형선고 ↔ 돌진을 번갈아
function rgDeath(S,m){const D=S.death,T=rgP(S,D.t),evs=[];if(!T||T.dead)return evs;
  D.c++;
  if(D.c>=20){m.dead=true;D.aim=null;D.sent=null;D.blk=[];evs.push({who:m.id,kind:'dgone',x:m.x,y:m.y});return evs}
  const late=D.c>=10,kill=()=>{for(const p of S.u)if(p.side=='p'){p.dead=true;p.hp=0}};
  let r=2;
  if(D.sent){const box=rgSentBox(D.sent),hit=box.some(c=>c[0]==T.x&&c[1]==T.y);evs.push({who:m.id,kind:'sent',cells:box,hit:hit?T.id:0,x:T.x,y:T.y,cx:D.sent[0],cy:D.sent[1]});D.sent=null;D.next='dash';
    if(hit){kill();return evs}}
  else if(D.aim){const[dx,dy]=D.aim,from=[m.x,m.y],line=rgLine(m,dx,dy),cells=[];let hit=false;
    for(const c of line){cells.push(c);if(c[0]==T.x&&c[1]==T.y){hit=true;break}}
    D.aim=null;if(late)D.next='sent';
    if(hit){m.x=T.x;m.y=T.y;kill();evs.push({who:m.id,kind:'dash',from,cells,hit:T.id,to:[m.x,m.y]});return evs}
    for(let i=cells.length-1;i>=0;i--){const o=rgAt(S,cells[i][0],cells[i][1]);if(!o||o===m){m.x=cells[i][0];m.y=cells[i][1];break}}
    evs.push({who:m.id,kind:'dash',from,cells,to:[m.x,m.y]});r=late?2:1}
  rgDeathBlk(S);
  const mv=rgDeathMove(S,m,T,r);if(mv)evs.push(mv);
  if(late&&D.next!='dash'){D.sent=[T.x,T.y];evs.push({who:m.id,kind:'sdecl',x:T.x,y:T.y,cells:rgSentBox(D.sent)})}
  else{const dir=rgDeathDir(m,T);if(dir){D.aim=dir;evs.push({who:m.id,kind:'daim',x:T.x,y:T.y,cells:rgLine(m,dir[0],dir[1])})}}
  if(evs.length)evs[evs.length-1].blk=1;else evs.push({who:m.id,kind:'wait'});
  return evs}

/* ---- 몬스터 턴: 살아 있는 몬스터가 각자 1번씩 ---- */
const rgDist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
function rgMonTurn(S,on){
  const evs=[];if(S.turn!=2||S.phase!='play')return evs;
  S.mt=(S.mt||0)+1;S.cap=0; // 몬스터 차례 번호(층마다 1부터), 이번 차례 잡몹 공격 수
  const mons=S.u.filter(q=>q.side=='m'&&!q.dead).sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)||a.y-b.y||a.x-b.x);
  for(const m of mons){if(m.dead||m.flag||m.chest)continue;if(S.u.every(q=>q.side!='p'||q.dead))break;
    if(m.death){for(const ev of rgDeath(S,m)){evs.push(ev);if(on)on(ev)}continue}
    if(rgBlocks(S).thun.has(m.x+','+m.y)){const ev={who:m.id,kind:'stun'};evs.push(ev);if(on)on(ev);continue} // 뇌신: 마비 블럭 안
    const ev=rgMonOne(S,m);if(ev){evs.push(ev);if(on)on(ev);const rv=rgRose(S,ev,m);if(rv){evs.push(rv);if(on)on(rv)}}}
  S.bossStep++;const b1=S.u.find(q=>q.boss==1&&!q.dead);if(b1)b1.t=RG.BOSS[1].cyc[S.bossStep%3];
  S.u=S.u.filter(q=>!(q.side=='m'&&q.dead));
  if(S.u.every(q=>q.side!='p'||q.dead)){S.phase='over';return evs}
  if(!rgLive(S))rgClear(S); // 반격 룬으로 마지막 몬스터를 잡은 경우
  for(const p of S.u)if(p.side=='p'&&p.smoke>0)p.smoke--; // 연막: 몬스터 턴 1번 지날 때마다
  S.turn=rgFirst(S,0);rgTurnStart(S);
  return evs;
}
// 새 플레이어 차례가 시작될 때 무적 해제 (요원)
function rgTurnStart(S){
  for(let guard=0;guard<3&&S.turn<2;guard++){const p=rgP(S,S.turn);if(p.inv)p.inv=false;if(p.thunder>0)p.thunder--;
    if(rgBlocks(S).para.has(p.x+','+p.y)&&!p.para){p.para=true;S.turn=rgFirst(S,S.turn+1);continue} // 제논의 마비 블럭 안: 1턴 쉼
    p.para=false;
    if(p.skip){p.skip=false;if(p.wide)p.wide--;S.turn=rgFirst(S,S.turn+1);continue} // 나뭇가지: 이번 차례 건너뜀
    if(!S.explore){p.tc=(p.tc||0)+1;if(rgHas(p,'shield')&&p.tc%3==0&&p.sh<p.msh+(p.rsh||0)+3)p.sh++} // 최고의 방패: 아이템으로 얻는 방패는 최대 3개
    S.dbl=rgHas(p,'wheel')||rgHas(p,'branch');S.acts=S.dbl?2:1;if(p.haste&&!S.explore){p.haste=0;S.acts++}return}
}
// 푸른 장미: 쓰러진 모험가가 층마다 10번까지 그 칸에서 하트 1로 부활. 그 칸의 적은 왔던 쪽으로 1칸 밀고, 못 밀면 무작위 빈칸에서 부활
function rgRose(S,ev,m){const fx=[];
  for(const a of S.u){if(a.side!='p'||!a.dead||!rgHas(a,'rose')||(a.rose||0)>=10)continue;a.rose=(a.rose||0)+1;
    const o=rgAt(S,a.x,a.y);let ok=!o;
    if(o&&o.side=='m'){const f=o===m&&ev.from?ev.from:[o.x,o.y+1],dx=rgSgn(f[0]-o.x),dy=rgSgn(f[1]-o.y)||(dx?0:1),nx=o.x+dx,ny=o.y+dy;
      if(rgIn(nx,ny)&&!rgAt(S,nx,ny)){o.x=nx;o.y=ny;fx.push({id:o.id,t:'push'});ok=true}}
    if(!ok){const c=[];for(let y=0;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y))c.push([x,y]);if(!c.length){a.rose--;continue}[a.x,a.y]=c[rgR(c.length)]}
    a.dead=false;a.hp=1;fx.push({id:a.id,t:'rise'})}
  return fx.length?{kind:'rose',fx}:null}
// 잡몹 성향: 룩 돌격 / 비숍 치고 빠지기 / 나이트 기습 / 퀸 첫 턴 대기 후 돌격+위험하면 한 번 물러남
// 한 차례에 공격하는 잡몹은 최대 2마리 (보스·퀸 제외)
const RG_CAP=2;
function rgThreat(S,m,x,y){const ox=m.x,oy=m.y;m.x=x;m.y=y;let t=false;
  for(const p of S.u){if(p.side!='p'||p.dead)continue;if(rgActs(S,p).some(a=>a.kind=='atk'&&a.tx==x&&a.ty==y)){t=true;break}}
  m.x=ox;m.y=oy;return t}
function rgMonOne(S,m){
  if(m.boss==2)return rgSnipe(S,m);
  if(m.boss==4)return rgHero(S,m);
  if(m.boss==5)return rgZenon(S,m);
  const acts=rgActs(S,m),ps=S.u.filter(q=>q.side=='p'&&!q.dead);if(!ps.length)return null;
  const T=m.boss?'boss':m.t,free=m.boss||T=='Q';
  if(S.calm&&S.mt<=1&&!m.boss&&!m.elite)return null; // 미니 연막
  if(T=='Q'&&S.mt<=1)return null; // 퀸: 층의 첫 차례는 지켜봄
  const moves=acts.filter(a=>a.kind=='move'),near=(x,y)=>Math.min(...ps.map(p=>Math.max(Math.abs(p.x-x),Math.abs(p.y-y))));
  // 물러나기: 2칸 이내에서 모험가와 가장 멀어지는 칸 (못 멀어지면 그 자리)
  const back=()=>{let best=null,bd=near(m.x,m.y);for(const a of moves){if(Math.max(Math.abs(a.x-m.x),Math.abs(a.y-m.y))>2)continue;const d=near(a.x,a.y)+rgRand()*.3;if(d>bd){bd=d;best=a}}return best?rgDo(S,m,best):null};
  // 물러난 다음 차례 (비숍은 항상, 퀸은 위험할 때만)
  if(m.ret){m.ret=0;if(T=='B'||T=='Q'&&rgThreat(S,m,m.x,m.y))return back()}
  const atks=acts.filter(a=>a.kind=='atk').map(a=>({a,o:rgAt(S,a.tx,a.ty)})).filter(v=>!rgSafe(v.o));
  if(atks.length&&(free||S.cap<RG_CAP)){atks.sort((u,v)=>(rgWouldKill(v.o)-rgWouldKill(u.o))||(u.o.hp+u.o.sh)-(v.o.hp+v.o.sh)||rgR(3)-1);
    if(!free)S.cap++;if(T=='B'||T=='Q')m.ret=1;m.wait=0;return rgDo(S,m,atks[0].a)}
  if(!moves.length)return null;
  // 다가가기 점수: 가까울수록, 다음 턴에 칠 수 있는 칸일수록 좋음
  const score=a=>{const ox=m.x,oy=m.y;m.x=a.x;m.y=a.y;const d=Math.min(...ps.map(p=>rgDist(m,p))),hit=rgActs(S,m).some(v=>v.kind=='atk');m.x=ox;m.y=oy;return{d,hit}};
  if(T=='N'){ // 나이트: 위험하면 한 번 피하고(연달아 도망은 안 함), 덮칠 수 있는 칸이 있으면 들어감(안전한 칸 먼저). 2번 기다리면 그냥 다가감
    const safe=moves.filter(a=>!rgThreat(S,m,a.x,a.y));
    if(!m.fled&&rgThreat(S,m,m.x,m.y)&&safe.length){m.fled=1;let b=null,bs=1e9;for(const a of safe){const s=score(a).d+rgRand()*.6;if(s<bs){bs=s;b=a}}return rgDo(S,m,b)}
    m.fled=0;const pounce=moves.filter(a=>score(a).hit),ps2=pounce.filter(a=>safe.includes(a));
    if(pounce.length){m.wait=0;const L=ps2.length?ps2:pounce;return rgDo(S,m,L[rgR(L.length)])}
    if((m.wait=(m.wait||0)+1)<=2)return null}
  let best=null,bs=1e9;
  for(const a of moves){const {d,hit}=score(a),s=d+(hit?-2:0)+rgRand()*.6;if(s<bs){bs=s;best=a}}
  return best?rgDo(S,m,best):null;
}
// 10층 보스: 조준 → 다음 턴 관통 사격
function rgSnipeMoves(S,q){const out=[];for(const[dx,dy]of RGD.all){const x=q.x+dx,y=q.y+dy;if(rgIn(x,y)&&!rgAt(S,x,y))out.push({kind:'move',x,y})}return out}
function rgRay(S,q,ax,ay){const dx=ax-q.x,dy=ay-q.y,n=Math.max(Math.abs(dx),Math.abs(dy)),cells=[];
  for(let t=1;t<20;t++){const x=Math.round(q.x+dx*t/n),y=Math.round(q.y+dy*t/n);if(!rgIn(x,y))break;if(!cells.some(c=>c[0]==x&&c[1]==y))cells.push([x,y])}return cells}
// 20층 보스 용사: 이동(3×3) → 검기(상하좌우 중 한 방향, 폭 3칸 × 길이 8칸) 반복. 검기는 관통, 용사는 제자리
function rgBand(m,dx,dy){const c=[];for(let k=1;k<=8;k++)for(let w=-1;w<=1;w++){const x=m.x+dx*k+(dy?w:0),y=m.y+dy*k+(dx?w:0);if(rgIn(x,y))c.push([x,y])}return c}
function rgHero(S,m){const ps=S.u.filter(q=>q.side=='p'&&!q.dead);if(!ps.length)return null;
  if((m.step=(m.step||0)+1)%2==0){let best=null,bv=-1;
    for(const[dx,dy]of RGD.line){const cells=rgBand(m,dx,dy),hit=ps.filter(p=>cells.some(c=>c[0]==p.x&&c[1]==p.y)&&!rgSafe(p));
      const v=hit.length*10+hit.reduce((a,p)=>a+(p.hp+p.sh<=1?3:0),0)-Math.min(...ps.map(p=>Math.abs(p.x-m.x-dx*3)+Math.abs(p.y-m.y-dy*3)))*.01;if(v>bv){bv=v;best={dx,dy,cells}}}
    const hits=[];for(const[x,y]of best.cells){const o=rgAt(S,x,y);if(o&&o.side=='p')hits.push({id:o.id,res:rgHit(S,o,1,{from:m,far:true})})}
    return{who:m.id,kind:'wave',rng:'far',cells:best.cells,hits,from:[m.x,m.y],dir:[best.dx,best.dy]}}
  // 이동: 다음 턴 검기에 걸릴 모험가가 많은 칸으로
  let best=null,bv=-1e9;for(const a of rgSnipeMoves(S,m)){let v=0;for(const[dx,dy]of RGD.line){const c=rgBand({x:a.x,y:a.y},dx,dy);v=Math.max(v,ps.filter(p=>c.some(q=>q[0]==p.x&&q[1]==p.y)).length)}
    v=v*10-Math.min(...ps.map(p=>Math.max(Math.abs(a.x-p.x),Math.abs(a.y-p.y))))*.1+rgRand()*.3;if(v>bv){bv=v;best=a}}
  return best?rgDo(S,m,best):{who:m.id,kind:'wait'}}
// 제논 보스: 대각선 위 모험가를 조준 → 다음 턴 그 칸 사격 (관통 없음), 직선은 돌진(튕김)
function rgDiagSee(S,m,p){const dx=p.x-m.x,dy=p.y-m.y;if(Math.abs(dx)!=Math.abs(dy)||!dx||Math.abs(dx)>5)return false;for(let k=1;k<Math.abs(dx);k++)if(rgAt(S,m.x+rgSgn(dx)*k,m.y+rgSgn(dy)*k))return false;return true}
function rgZenon(S,m){
  if(S.zaim){const[x,y]=S.zaim,o=rgAt(S,x,y),hits=[];if(o&&o.side=='p')hits.push({id:o.id,res:rgHit(S,o,1,{from:m,far:true})});S.zaim=null;return{who:m.id,kind:'zshot',rng:'far',x,y,hits,from:[m.x,m.y]}}
  const acts=rgActs(S,m),ps=S.u.filter(q=>q.side=='p'&&!q.dead);if(!ps.length)return null;
  const atks=acts.filter(a=>a.kind=='atk').map(a=>({a,o:rgAt(S,a.tx,a.ty)})).filter(v=>v.o.side=='p'&&!rgSafe(v.o));
  if(atks.length){atks.sort((u,v)=>(rgWouldKill(v.o)-rgWouldKill(u.o))||(u.o.hp+u.o.sh)-(v.o.hp+v.o.sh));return rgDo(S,m,atks[0].a)}
  const see=ps.filter(p=>!rgSafe(p)&&rgDiagSee(S,m,p));
  if(see.length){const t=see.sort((a,b)=>(a.hp+a.sh)-(b.hp+b.sh))[0];S.zaim=[t.x,t.y];const cells=[];for(let k=1;k<=Math.abs(t.x-m.x);k++)cells.push([m.x+rgSgn(t.x-m.x)*k,m.y+rgSgn(t.y-m.y)*k]);return{who:m.id,kind:'zaim',x:t.x,y:t.y,cells}}
  let best=null,bs=1e9;for(const a of acts.filter(v=>v.kind=='move')){const ox=m.x,oy=m.y;m.x=a.x;m.y=a.y;
    const d=Math.min(...ps.map(p=>rgDist(m,p))),th=(ps.some(p=>rgDiagSee(S,m,p))?-2:0)+(rgActs(S,m).some(v=>v.kind=='atk')?-2:0);m.x=ox;m.y=oy;const sc=d+th+rgRand()*.6;if(sc<bs){bs=sc;best=a}}
  return best?rgDo(S,m,best):null}
function rgSnipe(S,m){
  if(S.aim){const cells=rgRay(S,m,S.aim[0],S.aim[1]),hits=[];
    for(const[x,y]of cells){const o=rgAt(S,x,y);if(o&&o.side=='p'){hits.push({id:o.id,res:rgHit(S,o,1,{from:m,far:true})})}}
    const ev={who:m.id,kind:'shot',rng:'far',cells,hits,from:[m.x,m.y]};S.aim=null;return ev}
  const ps=S.u.filter(q=>q.side=='p'&&!q.dead&&!rgSafe(q)&&rgDist(q,m)<=2);
  if(ps.length){const t=ps.sort((a,b)=>(a.hp+a.sh)-(b.hp+b.sh))[0];S.aim=[t.x,t.y];return{who:m.id,kind:'aim',x:t.x,y:t.y,cells:rgRay(S,m,t.x,t.y)}}
  const moves=rgSnipeMoves(S,m),all=S.u.filter(q=>q.side=='p'&&!q.dead);if(!moves.length||!all.length)return null;
  let best=null,bs=1e9;for(const a of moves){const d=Math.min(...all.map(p=>Math.max(Math.abs(a.x-p.x),Math.abs(a.y-p.y))))+rgRand()*.5;if(d<bs){bs=d;best=a}}
  return rgDo(S,m,best);
}
//if(typeof module!='undefined')module.exports={rgBlocks,rgPrisonReady,rgGive,rgVote,rgFloor,RG,rgNew,rgActs,rgAct,rgUlt,rgWait,rgMonTurn,rgNext,rgP,rgAt,rgTurnStart,rgClear,rgChest,rgOnExit,rgExitKind,rgHit,rgDo,rgLive,rgRollItem,RG_EXIT,rgKey,rgBuy,rgSwap,rgGiveItem,rgHas,rgStock,rgResetCost,rgNearShop,setRand:f=>{rgRand=f}};


/* 던전 전용 기물 외형 (반쪽 격자를 좌우 대칭으로 그림) */
const RGIM={};{
  const PW={o:'#231b2e',f:'#fffaf0',s:'#cdb98d',v:'#d6d0e6',a:'#ffc93c',k:'#231b2e',r:'#e8475a'},
    PB={o:'#0b0710',f:'#4a2c66',s:'#2c1a42',r:'#ff2b3d',a:'#ffc93c',h:'#e3dccb',g:'#9a8cb0'};
  RGIM.saint=art(['.......a','.....aaa','.......a','......oo','.....off','....offf','...ovfff','...ovkff','...ovfff','..ovvoff','..ovofaa','..ovoffa','..ovoffs','.ovvoffs','.ooofffs','.ooooooo'],PW);
  RGIM.knight=art(['......rr','.....rrr','......rr','..oooooo','.offffff','.offffff','.offkkkk','.offffff','..offfff','..offffs','..offffs','..oaaaaa','..offffs','.offfffs','offffffs','oooooooo'],PW);
  {const g=['.......oo.....','......ofo.....','.....offfoo...','....offffffo..','...okkwkkfffo.','..okkkkkkffffo','.offfffffffffo','offfffooffffso','oooooo.offffso','......offfffso','.....offfkfsso','.....offfkfsso','....offffkffso','...offffffffso','..offffffffffs','..oooooooooooo'],c=document.createElement('canvas'),x=c.getContext('2d');c.width=g[0].length*8;c.height=g.length*8;g.forEach((r,j)=>[...r].forEach((k,i)=>{const P2={...PW,k:'#05050a',w:'#7fd8ff'};if(P2[k]){x.fillStyle=P2[k];x.fillRect(i*8,j*8,8,8)}}));RGIM.agent=c.toDataURL()}
  RGIM.boss2=art(['........','.....ooo','....offf','...offff','..offfss','..offsrr','..offsss','..offfff','...offff','..ooffff','.ohhhhhh','.offffff','..offffs','..offffs','.offfffs','.ooooooo'],PB);
  RGIM.boss3=art(['.a..a..a','.aa.aa.a','.aaaaaaa','..oooooo','..offfff','..ofrfff','..offfff','...offff','..offfss','.offfsss','.offfffa','..offffs','..offffs','.offfffs','offffffs','oooooooo'],PB);
  {const Z=['.o...o.o','.oo.oo.o','..offfff','..ofkfff','..offfff','...offff','..ksksks','..offfff','..offaff','..offfaa','..offffa','..ksksks','.offfffs','.offfffs','offffffs','oooooooo'];
   RGIM.zenon=art(Z,PW);RGIM.boss5=art(Z.map((r,i)=>i==3?r.replace('k','r'):r),{...PB,k:'#ffd84a'})}
  {const g=['..o.........','..oyyyyyy...','..oyyyyyyyo.','..oyykkyyyo.','..oyyyyyyo..','..oyyyyyy...','..o.........','..o.........','..o.........','..o.........','..o.........','..o.........','.ooo........','ooooo.......'],c=document.createElement('canvas'),x=c.getContext('2d'),P3={o:'#2a1e10',y:'#ffd84a',k:'#7a4a10'};c.width=12*8;c.height=g.length*8;g.forEach((r,j)=>[...r].forEach((k,i)=>{if(P3[k]){x.fillStyle=P3[k];x.fillRect(i*8,j*8,8,8)}}));RGIM.flag=c.toDataURL()}
  RGIM.boss4=art(['.......h','......hh','.......h','...aaaaa','..offfff','..ofrfff','..offfff','...offff','.ahhhhhh','..offfff','..offffa','..offffs','..offffs','.offfffs','offffffs','oooooooo'],PB);
  for(const t of'NRB'){const g=['h.....','hh....',...SH[t]];const i=g.findIndex((r,j)=>j>3&&r.includes('of'));if(i>0)g[i]=g[i].replace('of','or');RGIM['boss1'+t]=art(g,PB)}
}
// 보물 상자 그림: 일반(나무·금테) / 번개 상자(검은 강철·번개 문양)
const RG_CHEST=(()=>{const u=v=>'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(v);return{
  1:u('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="24" ry="4" fill="#0006"/><path d="M8 28 Q8 12 32 12 Q56 12 56 28 Z" fill="#8a4e22" stroke="#2a1406" stroke-width="2.4"/><path d="M14 16 Q32 8 50 16" stroke="#c88a4a" stroke-width="2" fill="none" opacity=".7"/><rect x="8" y="28" width="48" height="26" rx="2" fill="#a0602a" stroke="#2a1406" stroke-width="2.4"/><path d="M8 34 H56 M8 48 H56" stroke="#6a3a14" stroke-width="2"/><g fill="#f2c84a" stroke="#6a4a10" stroke-width="1.6"><rect x="6" y="26" width="6" height="30" rx="1"/><rect x="52" y="26" width="6" height="30" rx="1"/><path d="M6 28 Q6 10 32 10 Q58 10 58 28" fill="none" stroke="#f2c84a" stroke-width="3"/><rect x="26" y="26" width="12" height="14" rx="2"/></g><circle cx="32" cy="33" r="2.4" fill="#3a2408"/><path d="M32 34 V37" stroke="#3a2408" stroke-width="2"/></svg>'),
  2:u('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><ellipse cx="32" cy="58" rx="24" ry="4" fill="#0008"/><path d="M8 28 Q8 12 32 12 Q56 12 56 28 Z" fill="#2a2f3a" stroke="#05070c" stroke-width="2.4"/><rect x="8" y="28" width="48" height="26" rx="2" fill="#363c4a" stroke="#05070c" stroke-width="2.4"/><path d="M8 34 H56 M8 48 H56" stroke="#1a1e26" stroke-width="2"/><g fill="#8a92a6" stroke="#1a1e26" stroke-width="1.6"><rect x="6" y="26" width="6" height="30" rx="1"/><rect x="52" y="26" width="6" height="30" rx="1"/></g><path d="M6 28 Q6 10 32 10 Q58 10 58 28" fill="none" stroke="#ffd84a" stroke-width="2.6"/><path d="M35 14 L26 31 H33 L28 48 L41 27 H34 L39 14 Z" fill="#ffe46a" stroke="#7a5a10" stroke-width="1.4" stroke-linejoin="round"/><g fill="#ffe46a"><circle cx="12" cy="20" r="1.4"/><circle cx="52" cy="18" r="1.2"/></g></svg>')}})();
// 마석·상인 소모품 그림 (24×24)
const RG_MSI='<svg viewBox="0 0 24 24"><path d="M12 2 L18 7 L17 17 L12 22 L7 17 L6 7 Z" fill="#a46cff" stroke="#3a1670" stroke-width="1.4" stroke-linejoin="round"/><path d="M12 2 L10 9 L12 22 L14 9Z M6 7 L10 9 L14 9 L18 7" fill="none" stroke="#e7d6ff" stroke-width=".9" opacity=".8"/><circle cx="9.5" cy="7" r="1.1" fill="#fff" opacity=".85"/></svg>';
const RG_PT=(c,big)=>`<svg viewBox="0 0 24 24"><rect x="${big?8:9}" y="2.5" width="${big?8:6}" height="3" rx="1" fill="#8a5a2a"/><path d="M${big?9:10} 5.5 H${big?15:14} V8 C${big?20:18} 9.5 ${big?21:19} 13 ${big?21:19} 15.5 C${big?21:19} 19.5 17 22 12 22 C7 22 ${big?3:5} 19.5 ${big?3:5} 15.5 C${big?3:5} 13 ${big?4:6} 9.5 ${big?9:10} 8Z" fill="${c}" stroke="#1a1020" stroke-width="1.2"/><path d="M${big?5.5:7} 14 Q12 12 ${big?18.5:17} 14 V16 Q12 21 ${big?5.5:7} 16Z" fill="#fff" opacity=".18"/><circle cx="${big?8:9}.5" cy="12" r="1.3" fill="#fff" opacity=".7"/></svg>`;
const RG_CIC={pot:RG_PT('#ff4a5a'),bigpot:RG_PT('#ff4a5a',1),mana:RG_PT('#4a8dff'),bigmana:RG_PT('#4a8dff',1),
 map:'<svg viewBox="0 0 24 24"><path d="M4 5 L9 3 L15 5 L20 3 V19 L15 21 L9 19 L4 21Z" fill="#e8d6a8" stroke="#5a4020" stroke-width="1.3" stroke-linejoin="round"/><path d="M9 3 V19 M15 5 V21" stroke="#5a4020" stroke-width="1" opacity=".6"/><path d="M6 15 Q9 11 12 13 T18 9" stroke="#c03028" stroke-width="1.4" stroke-dasharray="1.6 1.4" fill="none"/><path d="M16.5 7.5 L19 10 M19 7.5 L16.5 10" stroke="#c03028" stroke-width="1.4"/></svg>',
 fog:'<svg viewBox="0 0 24 24"><circle cx="12" cy="14" r="6.5" fill="#6a7180" stroke="#1a1d26" stroke-width="1.3"/><g fill="#c8ccd6" opacity=".9"><circle cx="8" cy="7" r="3.2"/><circle cx="13" cy="5" r="3.4"/><circle cx="17.5" cy="8" r="2.8"/></g><circle cx="10" cy="12" r="1.4" fill="#fff" opacity=".6"/></svg>',
 bomb:'<svg viewBox="0 0 24 24"><path d="M12 4 L18 8 L19 15 L13 21 L6 18 L5 10Z" fill="#ff7a2a" stroke="#4a1a06" stroke-width="1.3" stroke-linejoin="round"/><path d="M12 4 L11 11 L5 10 M11 11 L13 21 M11 11 L19 15" stroke="#ffd36b" stroke-width="1" fill="none" opacity=".8"/><circle cx="11" cy="11" r="2.2" fill="#fff3b0"/></svg>',
 haste:'<svg viewBox="0 0 24 24"><rect x="9.5" y="2.5" width="5" height="3" rx="1" fill="#8a5a2a"/><path d="M10 5.5 H14 V8 C18 9.5 19 13 19 15.5 C19 19.5 16 22 12 22 C8 22 5 19.5 5 15.5 C5 13 6 9.5 10 8Z" fill="#ffd84a" stroke="#1a1020" stroke-width="1.2"/><path d="M13 10 L9.5 15.5 H12 L10.8 19.5 L14.8 13.8 H12.3Z" fill="#fff8d0"/></svg>',
 bag:'<svg viewBox="0 0 24 24"><path d="M8 7 Q8 3 12 3 Q16 3 16 7" stroke="#5a3a1a" stroke-width="1.6" fill="none"/><path d="M5 9 Q5 7 7 7 H17 Q19 7 19 9 V19 Q19 21.5 16.5 21.5 H7.5 Q5 21.5 5 19Z" fill="#a8743a" stroke="#3a2008" stroke-width="1.3"/><rect x="8" y="12" width="8" height="5" rx="1.2" fill="#8a5a2a" stroke="#3a2008" stroke-width="1"/><path d="M5 11 H19" stroke="#3a2008" stroke-width="1"/><circle cx="12" cy="14.5" r=".9" fill="#f2c84a"/></svg>',
 coin:'<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" fill="#f2c84a" stroke="#6a4a10" stroke-width="1.4"/><circle cx="12" cy="12" r="6.6" fill="none" stroke="#c89a2a" stroke-width="1"/><g fill="#3a8a3a"><circle cx="10.4" cy="10.4" r="2"/><circle cx="13.6" cy="10.4" r="2"/><circle cx="10.4" cy="13.6" r="2"/><circle cx="13.6" cy="13.6" r="2"/></g><path d="M12 12 L14.5 16.5" stroke="#3a8a3a" stroke-width="1.1"/></svg>'};
// 죽음 (임시 그림): 낫을 든 사신
const RG_DEATH_SVG='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><defs><radialGradient id="dg" cx=".5" cy=".35" r=".6"><stop offset="0" stop-color="#3a2d4a"/><stop offset="1" stop-color="#0a070e"/></radialGradient><linearGradient id="db" x1="0" x2="1"><stop offset="0" stop-color="#8f96a6"/><stop offset=".6" stop-color="#e9eef6"/><stop offset="1" stop-color="#ffffff"/></linearGradient><radialGradient id="de"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#ff3b4e"/><stop offset="1" stop-color="#ff3b4e00"/></radialGradient></defs><path d="M47 4 L20 61" stroke="#1a1410" stroke-width="3.2" stroke-linecap="round"/><path d="M47 4 L20 61" stroke="#5a4636" stroke-width="1.4" stroke-linecap="round"/><path d="M46 6 C34 1 18 4 9 15 C20 9 33 9 44 13 Z" fill="url(#db)" stroke="#2a2f3a" stroke-width="1.2" stroke-linejoin="round"/><path d="M32 12 C22 12 16 21 16 31 L12 58 C18 61 46 61 52 58 L48 31 C48 21 42 12 32 12 Z" fill="url(#dg)" stroke="#000" stroke-width="1.6" stroke-linejoin="round"/><path d="M16 40 C22 44 42 44 48 40 M14 50 C24 54 40 54 50 50" stroke="#6a4f8a" stroke-width=".9" fill="none" opacity=".55"/><path d="M32 16 C25 16 21 22 21 29 C21 35 25 39 32 39 C39 39 43 35 43 29 C43 22 39 16 32 16 Z" fill="#000"/><path d="M32 21 C27 21 25 25 25 29 C25 32 27 34 28 35 L28 37 L36 37 L36 35 C37 34 39 32 39 29 C39 25 37 21 32 21 Z" fill="#e8e2d0"/><circle cx="29" cy="28.5" r="2.2" fill="#140c10"/><circle cx="35" cy="28.5" r="2.2" fill="#140c10"/><circle cx="29" cy="28.5" r="3.2" fill="url(#de)"/><circle cx="35" cy="28.5" r="3.2" fill="url(#de)"/><path d="M31 31.5 L32 33 L33 31.5Z" fill="#140c10"/><path d="M29.5 35.5 V37 M31.5 35.5 V37 M33.5 35.5 V37" stroke="#140c10" stroke-width=".6"/><path d="M22 34 C20 44 21 50 24 54 M42 34 C44 44 43 50 40 54" stroke="#000" stroke-width="1" fill="none" opacity=".6"/><path d="M38 44 C40 42 43 42 44 44 C43 46 41 47 39 46 Z" fill="#e8e2d0" stroke="#000" stroke-width=".6"/></svg>';
const RG_DEATH='data:image/svg+xml,'+encodeURIComponent(RG_DEATH_SVG);
const RG_SKULL='<svg viewBox="0 0 24 24"><path d="M12 2.5C7 2.5 4 6 4 10.5c0 2.8 1.3 4.6 3 5.7V19c0 1 .8 1.8 1.8 1.8h6.4c1 0 1.8-.8 1.8-1.8v-2.8c1.7-1.1 3-2.9 3-5.7C20 6 17 2.5 12 2.5Z" fill="#e8e2d0" stroke="#1a1016" stroke-width="1.3"/><circle cx="9" cy="11" r="2.2" fill="#1a1016"/><circle cx="15" cy="11" r="2.2" fill="#1a1016"/><path d="M12 13.5l-1.2 2.2h2.4Z" fill="#1a1016"/><path d="M10 18.2v2.4M12 18.2v2.4M14 18.2v2.4" stroke="#1a1016" stroke-width="1"/></svg>';
const rgSrc=q=>q.death?RG_DEATH:q.npc=='shop'?'ui/rgn_shop.webp':q.chest?RG_CHEST[q.chest]:q.side=='p'?(q.k=='zenon'?'ui/rgp_zenon.webp':RGIM[q.k]):q.flag?'ui/rgb_flag.webp':q.boss?`ui/rgb_boss${q.boss}.webp`:PXIM['b'+q.t];
const rgIll=(k,face)=>`ui/rg_${k}${face?'_f':''}.webp`;
const rgOwn=k=>{const L=RG.CH[k]?.lock;return!L||!!user?.beta||user?.role=='gm'||(user?.chars||[]).map(Number).includes(L)};
const rgBossOf=S=>S.prison?5:RG.FL[S.fl]?.b;

/* 던전 브금: 거점·전투 화면에서 반복 재생, 브금 끄기 설정을 따름 */
const RGM={a:null,on:false,fade:0,src:''};
// 층에 맞는 곡: 보스 층(5·10·15·20)은 전용 브금, 나머지는 던전 브금
const RG_BOSS_BGM={1:'rg_jester.mp3?v=2',2:'rg_sniper.mp3',3:'rg_queen.mp3',4:'rg_hero.mp3',5:'rg_zenon.mp3'}; // 보스별 전용 브금
function rgTrack(){const S=RGS.S;if(RGS.view=='battle'&&S&&S.phase=='play'&&S.death&&!S.death.done)return'rg_death.mp3';const b=RGS.view=='battle'&&S&&S.phase=='play'&&rgBossOf(S);return RG_BOSS_BGM[b]||'dungeon.mp3'}
function rgBgm(){const want=scr=='rg'&&!bgmMuted(),src=want?rgTrack():RGM.src;if(want==RGM.on&&src==RGM.src)return;
  const swap=want&&RGM.on&&src!=RGM.src;RGM.on=want;
  const fadeTo=(a,to,ms,done)=>{const from=a.volume,t0=Date.now();clearInterval(RGM.fade);RGM.fade=setInterval(()=>{const k=Math.min(1,(Date.now()-t0)/ms);try{a.volume=from+(to-from)*k}catch{}if(k>=1){clearInterval(RGM.fade);done&&done()}},50)};
  const start=()=>{if(!RGM.a||RGM.src!=src){try{if(RGM.a)RGM.a.pause();RGM.a=new Audio(src);RGM.a.loop=true;RGM.a.preload='auto';RGM.a.volume=0;RGM.src=src}catch{return}}
    const a=RGM.a;a.play().catch(()=>{const f=()=>{document.removeEventListener('pointerdown',f,true);if(RGM.on)a.play().catch(()=>{})};document.addEventListener('pointerdown',f,true)});fadeTo(a,Math.min(1,.55*CFG.bgmVol),1500)};
  if(!want){if(RGM.a)fadeTo(RGM.a,0,1500,()=>{if(!RGM.on)RGM.a.pause()});return}
  if(swap&&RGM.a){fadeTo(RGM.a,0,700,start);return}
  start()}
function rgBgmToggle(){try{localStorage.setItem('bgm',bgmMuted()?'on':'off')}catch{}rgBgm();draw()}
const rgSnd=()=>`<button class="rgsnd" onclick="rgBgmToggle()" aria-label="브금">${bgmMuted()?'🔇':'🔊'}</button>`;
/* ===== 로그라이크 모드 화면 ===== */
let RGS={view:'hub',pick:[null,null],sel:0,S:null,mine:[0,1],lock:false,snap:null,fx:[],code:null,ver:0,host:true,n:0,key:'',ticket:null,paid:null,solo:false,note:''};
const RG_FLN=S=>{const F=S.prison?{b:5}:RG.FL[S.fl];return F.b?RG.BOSS[F.b].n:F.q?'정예 · 퀸':'전투'};
function rgOpen(){Object.assign(RGS,{view:'hub',pick:[null,null],sel:0,S:null,mine:[0,1],lock:false,code:null,fx:[],note:'',paid:null,solo:false});scr='rg';msg='';draw();window.scrollTo?.(0,0)}
function rgHearts(q){return`<span class="rghp">${'<i class="h"></i>'.repeat(Math.max(0,q.hp))}${'<i class="h e"></i>'.repeat(Math.max(0,(q.mhp||0)-q.hp))}${q.sh?'<i class="s"></i>'.repeat(q.sh):''}</span>`}
function rgCard(k){const c=RG.CH[k],mv={diag:`비숍처럼 대각선, 최대 ${c.rng}칸`,line:`룩처럼 직선, 최대 ${c.rng}칸`,jump:'나이트처럼 이동',zen:`대각선 최대 ${c.rng}칸 · 직선 최대 ${c.rng2}칸`}[c.mv],atk=c.mv=='zen'?'대각선은 제자리 원거리 공격, 직선은 기사처럼 공격':{stay:'항상 제자리에서 공격',push2:'쓰러뜨리면 그 칸으로, 못 쓰러뜨리면 최대 2칸 밀려남',land:'공격 후 적 바로 옆 칸에 착지'}[c.atk];
  const room=RGS.view=='room',taken=room&&RGS.pick[RGS.host?1:0]==k,mine=room?RGS.pick[RGS.host?0:1]==k:RGS.pick.includes(k);
  return`<button class="rgcard ${mine?'on':''}" onclick="rgPick('${k}')" ${taken&&!mine?'disabled':''}><img class="rgface" src="${rgIll(k,1)}" alt=""><div><b>${c.n}</b> ${rgHearts({hp:c.hp,mhp:c.hp,sh:c.sh})}<p>${mv}<br>${atk}</p><small>궁극기 · ${c.un}${c.need?` (게이지 ${c.need}칸)`:''}: ${c.ud}</small></div></button>`}
function rgCircle(i,lab){const k=RGS.pick[i],c=k&&RG.CH[k];return`<button class="rgcir ${RGS.view=='hub'&&RGS.sel==i?'sel':''}" onclick="${RGS.view=='hub'?`RGS.sel=${i};draw()`:''}"><span class="rgring"></span>${c?`<img class="rgill" src="${rgIll(k)}" alt=""><b>${c.n}</b>`:'<b class="dim">비어 있음</b>'}<small>${lab}</small></button>`}
// 제논의 감옥 바닥: 금 간 돌, 배수구, 가운데 새겨진 자물쇠·번개 문양 (보기만, 규칙 영향 없음)
const RG_PZ=`<div class="pzdeco"><svg viewBox="0 0 8 8" preserveAspectRatio="none"><g fill="none" stroke="#000" stroke-width=".035" opacity=".55"><path d="M1.1 2.2l.25.3-.1.25.3.2M6.3 5.1l-.2.25.15.2-.25.3M2.6 6.8l.3-.2.1.3.25-.1M5.6 1.3l.2.3-.25.2"/></g><g fill="#0b0e14" stroke="#3a4152" stroke-width=".03"><rect x=".2" y="4.25" width=".6" height=".5" rx=".05"/><rect x="7.2" y="3.25" width=".6" height=".5" rx=".05"/></g><g stroke="#2a303c" stroke-width=".05"><path d="M.32 4.3v.4M.44 4.3v.4M.56 4.3v.4M.68 4.3v.4M7.32 3.3v.4M7.44 3.3v.4M7.56 3.3v.4M7.68 3.3v.4"/></g><g class="pzsig" fill="none" stroke="#ffd84a" stroke-width=".05"><circle cx="4" cy="4" r="1.45"/><circle cx="4" cy="4" r="1.3" stroke-dasharray=".12 .1"/><path d="M3.55 3.85v-.35a.45 .45 0 0 1 .9 0v.35"/><rect x="3.4" y="3.85" width="1.2" height=".9" rx=".1"/><path d="M4.08 4l-.2.3h.22l-.18.32" stroke-linejoin="round"/></g></svg><i class="pzbar"></i></div>`;
// 던전 아이템 전용 그림 (64×64 SVG)
const RGIC={
branch:`<svg viewBox="0 0 64 64"><defs><linearGradient id="ib1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#5a3518"/><stop offset="1" stop-color="#9a6630"/></linearGradient><linearGradient id="ib2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#9fe06a"/><stop offset="1" stop-color="#3d8a2e"/></linearGradient></defs><g stroke="#2a1608" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M10 56 L50 12" stroke="url(#ib1)" stroke-width="6"/><path d="M10 56 L50 12" fill="none"/><path d="M27 37 L20 24" stroke="#7a4a22" stroke-width="4"/><path d="M38 25 L49 28" stroke="#7a4a22" stroke-width="3.5"/></g><path d="M10 56 L50 12" stroke="#c48a4a" stroke-width="1.4" stroke-linecap="round" opacity=".6" transform="translate(-1.5 -1.5)"/><g stroke="#1f4a14" stroke-width="1.6"><path d="M20 24 C12 22 10 14 14 8 C22 10 24 18 20 24Z" fill="url(#ib2)"/><path d="M49 28 C56 24 62 28 60 34 C54 36 50 33 49 28Z" fill="url(#ib2)"/><path d="M50 12 C50 6 56 2 60 4 C60 10 56 13 50 12Z" fill="url(#ib2)"/></g><g stroke="#2f6a1e" stroke-width="1" fill="none"><path d="M20 23 L15 11"/><path d="M50 29 L58 31"/><path d="M51 11 L58 6"/></g></svg>`,
bandage:`<svg viewBox="0 0 64 64"><defs><linearGradient id="ig1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#cfc4ad"/></linearGradient></defs><g stroke="#4a3f30" stroke-width="2" stroke-linejoin="round"><path d="M30 40 C38 46 46 50 58 50 L58 58 C44 58 34 54 26 46Z" fill="#eee6d4"/><ellipse cx="26" cy="30" rx="20" ry="20" fill="url(#ig1)"/><ellipse cx="26" cy="30" rx="8" ry="8" fill="#8a7a62"/><ellipse cx="26" cy="30" rx="4" ry="4" fill="#3a3024"/></g><g fill="none" stroke="#b8ac93" stroke-width="1.4"><circle cx="26" cy="30" r="12"/><circle cx="26" cy="30" r="16"/></g><path d="M40 51 L44 53 M48 53 L52 54" stroke="#c84040" stroke-width="2" stroke-linecap="round"/><path d="M14 18 C18 13 24 11 30 12" stroke="#fff" stroke-width="2.5" fill="none" stroke-linecap="round" opacity=".9"/></svg>`,
amulet:`<svg viewBox="0 0 64 64"><defs><linearGradient id="ia1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f3e2b0"/><stop offset="1" stop-color="#c9a86a"/></linearGradient></defs><path d="M32 2 C26 2 24 8 26 12 M32 2 C38 2 40 8 38 12" stroke="#8a2a20" stroke-width="2.4" fill="none" stroke-linecap="round"/><g stroke="#4a3418" stroke-width="2" stroke-linejoin="round"><path d="M18 12 L46 12 L47 54 L41 50 L37 56 L32 51 L27 56 L23 50 L17 54Z" fill="url(#ia1)"/></g><g fill="#a0201a" opacity=".9"><circle cx="32" cy="27" r="8" fill="none" stroke="#a0201a" stroke-width="2.4"/><path d="M32 21 L32 33 M26 27 L38 27" stroke="#a0201a" stroke-width="2.2"/><rect x="25" y="38" width="14" height="2.4" rx="1"/><rect x="27" y="43" width="10" height="2.2" rx="1"/></g><g fill="#7a5a2a" opacity=".35"><circle cx="22" cy="18" r="2"/><circle cx="42" cy="44" r="3"/><circle cx="21" cy="46" r="1.6"/></g><circle cx="32" cy="12" r="3" fill="#c03028" stroke="#5a1410" stroke-width="1.5"/></svg>`,
key:`<svg viewBox="0 0 64 64"><defs><linearGradient id="ik1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#b48a5a"/><stop offset=".5" stop-color="#7a5434"/><stop offset="1" stop-color="#4a301c"/></linearGradient></defs><g stroke="#24160a" stroke-width="2.2" stroke-linejoin="round" fill="url(#ik1)"><path d="M20 6 C29 6 34 12 34 19 C34 26 29 32 20 32 C11 32 6 26 6 19 C6 12 11 6 20 6Z M20 12 C16 12 13 15 13 19 C13 23 16 26 20 26 C24 26 27 23 27 19 C27 15 24 12 20 12Z" fill-rule="evenodd"/><path d="M30 27 L56 53 L52 57 L48 53 L45 56 L42 53 L45 50 L41 46 L38 49 L35 46 L38 43 L26 31Z"/></g><g fill="#c0612a" opacity=".55"><circle cx="11" cy="22" r="2"/><circle cx="46" cy="46" r="2.2"/><circle cx="25" cy="8" r="1.6"/></g><path d="M12 13 C14 10 17 9 20 9" stroke="#e0c090" stroke-width="1.6" fill="none" opacity=".7" stroke-linecap="round"/></svg>`,
shield:`<svg viewBox="0 0 64 64"><defs><linearGradient id="is1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#4a7ad8"/><stop offset="1" stop-color="#1c3378"/></linearGradient><linearGradient id="is2" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#e8eef8"/><stop offset="1" stop-color="#7a8698"/></linearGradient></defs><path d="M32 3 L56 11 C56 34 48 50 32 61 C16 50 8 34 8 11Z" fill="url(#is2)" stroke="#1a1f2a" stroke-width="2.2" stroke-linejoin="round"/><path d="M32 9 L50 15 C50 33 44 45 32 54 C20 45 14 33 14 15Z" fill="url(#is1)" stroke="#1a2a50" stroke-width="1.6"/><path d="M32 14 L32 50 M20 26 L44 26" stroke="#f2c84a" stroke-width="5" stroke-linecap="round"/><path d="M32 14 L32 50 M20 26 L44 26" stroke="#a87a1a" stroke-width="1.2" stroke-linecap="round" opacity=".6" transform="translate(1 1)"/><path d="M40 34 L45 30 M19 38 L23 41" stroke="#0e1a40" stroke-width="1.4" stroke-linecap="round" opacity=".8"/><path d="M14 13 C20 9 26 8 30 7" stroke="#fff" stroke-width="2" fill="none" opacity=".8" stroke-linecap="round"/><g fill="#5a6476"><circle cx="11" cy="13" r="1.6"/><circle cx="53" cy="13" r="1.6"/><circle cx="32" cy="58" r="1.6"/></g></svg>`,
spear:`<svg viewBox="0 0 64 64"><defs><linearGradient id="ip1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffffff"/><stop offset="1" stop-color="#8a96a8"/></linearGradient></defs><path d="M6 60 L44 22" stroke="#2a180a" stroke-width="6" stroke-linecap="round"/><path d="M6 60 L44 22" stroke="#a8743a" stroke-width="3.4" stroke-linecap="round"/><g stroke="#2a180a" stroke-width="1.2"><path d="M13 53 l3 3 M18 48 l3 3 M23 43 l3 3" stroke="#5a3a1a" stroke-width="2"/></g><path d="M42 22 C42 14 50 6 61 3 C58 14 50 22 42 22Z" fill="url(#ip1)" stroke="#1a2030" stroke-width="2" stroke-linejoin="round"/><path d="M43 21 L60 4" stroke="#5a6676" stroke-width="1.2"/><path d="M38 22 L46 30" stroke="#3a3a42" stroke-width="5" stroke-linecap="round"/><path d="M41 27 C36 30 33 36 34 42 M43 29 C40 34 40 39 42 44 M39 25 C33 26 28 30 27 35" stroke="#c8262a" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>`,
wheel:`<svg viewBox="0 0 64 64"><defs><radialGradient id="iw1" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="#c8904e"/><stop offset="1" stop-color="#6a4020"/></radialGradient></defs><circle cx="32" cy="32" r="28" fill="none" stroke="#2a1a0c" stroke-width="10"/><circle cx="32" cy="32" r="28" fill="none" stroke="#5c626e" stroke-width="7"/><circle cx="32" cy="32" r="22.5" fill="none" stroke="url(#iw1)" stroke-width="6"/><circle cx="32" cy="32" r="22.5" fill="none" stroke="#2a1a0c" stroke-width="1.2"/><g stroke="#2a1a0c" stroke-width="5.4" stroke-linecap="round"><path d="M32 12 V52 M12 32 H52 M18 18 L46 46 M46 18 L18 46"/></g><g stroke="#a8703a" stroke-width="3" stroke-linecap="round"><path d="M32 12 V52 M12 32 H52 M18 18 L46 46 M46 18 L18 46"/></g><circle cx="32" cy="32" r="7" fill="#7a5030" stroke="#2a1a0c" stroke-width="2"/><circle cx="32" cy="32" r="2.6" fill="#2a1a0c"/><g fill="#9aa2b0"><circle cx="32" cy="4.5" r="1.4"/><circle cx="59.5" cy="32" r="1.4"/><circle cx="32" cy="59.5" r="1.4"/><circle cx="4.5" cy="32" r="1.4"/></g><path d="M12 20 A23 23 0 0 1 22 9" stroke="#e8c08a" stroke-width="1.6" fill="none" opacity=".7"/></svg>`,
smoke:`<svg viewBox="0 0 64 64"><defs><radialGradient id="im1" cx=".35" cy=".35" r=".75"><stop offset="0" stop-color="#6a7488"/><stop offset="1" stop-color="#161a24"/></radialGradient></defs><g fill="#b8bcc8" opacity=".75"><circle cx="44" cy="14" r="8"/><circle cx="54" cy="10" r="6"/><circle cx="52" cy="22" r="5"/><circle cx="38" cy="8" r="5"/></g><g fill="#e2e4ea" opacity=".85"><circle cx="46" cy="12" r="4.5"/><circle cx="53" cy="9" r="3"/></g><circle cx="27" cy="39" r="21" fill="url(#im1)" stroke="#0a0c12" stroke-width="2.2"/><rect x="23" y="13" width="10" height="7" rx="1.5" fill="#4a505e" stroke="#0a0c12" stroke-width="2" transform="rotate(20 28 16)"/><path d="M31 15 C34 10 38 12 40 9" stroke="#8a6a3a" stroke-width="2.2" fill="none" stroke-linecap="round"/><g transform="translate(41 8)"><path d="M0 -5 L1.5 -1.5 L5 0 L1.5 1.5 L0 5 L-1.5 1.5 L-5 0 L-1.5 -1.5Z" fill="#ffd84a"/><circle r="1.8" fill="#fff"/></g><path d="M14 33 C16 26 21 22 27 21" stroke="#aeb6c8" stroke-width="2.4" fill="none" stroke-linecap="round" opacity=".7"/><path d="M17 46 h20" stroke="#3a4252" stroke-width="3" stroke-linecap="round"/></svg>`,
horn:`<svg viewBox="0 0 64 64"><defs><linearGradient id="ih1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#f4e6c4"/><stop offset=".6" stop-color="#c8a26a"/><stop offset="1" stop-color="#7a5430"/></linearGradient></defs><g fill="none" stroke="#ffd36b" stroke-width="2.6" stroke-linecap="round"><path d="M50 10 C55 14 57 20 56 26"/><path d="M55 4 C62 10 64 20 61 30" opacity=".6"/></g><path d="M6 50 C10 40 18 34 28 30 C36 27 42 22 46 14 L54 20 C50 32 40 42 26 48 C18 52 12 56 8 58Z" fill="url(#ih1)" stroke="#3a2410" stroke-width="2.2" stroke-linejoin="round"/><ellipse cx="50" cy="17" rx="6" ry="3.4" transform="rotate(37 50 17)" fill="#2a180a" stroke="#3a2410" stroke-width="1.6"/><g stroke="#3a2410" stroke-width="1.4"><path d="M38 24 L44 33" stroke="#d8a830" stroke-width="4"/><path d="M20 35 L24 44" stroke="#d8a830" stroke-width="4"/></g><path d="M4 52 L10 58" stroke="#d8a830" stroke-width="4" stroke-linecap="round"/><path d="M14 44 C20 38 30 34 38 30" stroke="#fff6dc" stroke-width="1.8" fill="none" opacity=".7" stroke-linecap="round"/><path d="M28 40 C26 46 30 52 26 58" stroke="#8a2a20" stroke-width="2" fill="none" stroke-linecap="round"/></svg>`,
feather:`<svg viewBox="0 0 64 64"><defs><linearGradient id="if1" x1="0" y1="1" x2="1" y2="0"><stop offset="0" stop-color="#c81e1e"/><stop offset=".55" stop-color="#ff7a1a"/><stop offset="1" stop-color="#ffe46a"/></linearGradient></defs><g fill="#ffb02e" opacity=".55"><path d="M52 4 C54 10 50 12 52 16 C56 12 58 8 52 4Z"/><path d="M60 16 C58 20 62 22 60 26 C64 22 64 18 60 16Z"/></g><path d="M10 58 C14 42 22 26 34 16 C42 9 52 6 58 6 C58 14 54 24 46 32 C36 42 24 50 10 58Z" fill="url(#if1)" stroke="#5a0e0a" stroke-width="2" stroke-linejoin="round"/><path d="M48 18 C52 14 56 10 58 6 C56 12 54 16 50 22Z M40 30 C46 26 50 24 54 22 C50 28 46 30 42 33Z M30 40 C36 38 40 37 44 36 C40 41 34 43 30 44Z" fill="#ffe46a" opacity=".55"/><path d="M8 60 C22 44 36 28 56 8" stroke="#fff3c0" stroke-width="2" fill="none" stroke-linecap="round"/><path d="M8 60 L14 54" stroke="#5a0e0a" stroke-width="3" stroke-linecap="round"/><g fill="none" stroke="#7a1a10" stroke-width="1" opacity=".7"><path d="M22 44 L16 40 M30 36 L22 30 M38 28 L32 20 M28 42 L32 48 M36 34 L42 40"/></g></svg>`,
egg:`<svg viewBox="0 0 64 64"><defs><radialGradient id="ie1" cx=".38" cy=".32" r=".75"><stop offset="0" stop-color="#9ff0c8"/><stop offset=".55" stop-color="#2c9a7a"/><stop offset="1" stop-color="#0e3a3a"/></radialGradient><clipPath id="ie2"><path d="M32 4 C46 4 54 24 54 38 C54 52 44 60 32 60 C20 60 10 52 10 38 C10 24 18 4 32 4Z"/></clipPath></defs><path d="M32 4 C46 4 54 24 54 38 C54 52 44 60 32 60 C20 60 10 52 10 38 C10 24 18 4 32 4Z" fill="url(#ie1)"/><g clip-path="url(#ie2)" fill="none" stroke="#0e4a40" stroke-width="1.6" opacity=".75"><path d="M6 22 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0"/><path d="M0 32 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0"/><path d="M6 42 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0"/><path d="M0 52 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0 q6 6 12 0"/></g><path d="M32 4 C46 4 54 24 54 38 C54 52 44 60 32 60 C20 60 10 52 10 38 C10 24 18 4 32 4Z" fill="none" stroke="#062420" stroke-width="2.2"/><path d="M36 24 L32 30 L37 34 L33 40" stroke="#ffe46a" stroke-width="1.8" fill="none" stroke-linejoin="round" opacity=".85"/><path d="M20 18 C23 12 27 9 31 8" stroke="#e6fff2" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".85"/></svg>`,
rose:'<span style="filter:hue-rotate(205deg) saturate(1.4)">🌹</span>'
};
const rgIc=k=>RGIC[k]||RG.ITEM[k]?.ic||'';
/* ===== 던전 로비: 화폐·룬·도감 ===== */
const RG_XTAL='<svg viewBox="0 0 24 24"><path d="M12 2 L19 8 L12 22 L5 8 Z" fill="#b48cff" stroke="#3a1a6a" stroke-width="1.4" stroke-linejoin="round"/><path d="M5 8 H19 M12 2 L9 8 L12 22 L15 8 Z" fill="none" stroke="#e8d8ff" stroke-width="1" opacity=".8"/><path d="M9 8 L12 2 L15 8Z" fill="#e8d8ff" opacity=".55"/></svg>';
const RG_DIA='<svg viewBox="0 0 24 24"><path d="M6 4 H18 L22 9 L12 21 L2 9 Z" fill="#6fe0ff" stroke="#0a4a6a" stroke-width="1.4" stroke-linejoin="round"/><path d="M2 9 H22 M8 4 L6 9 L12 21 L18 9 L16 4" fill="none" stroke="#e0fbff" stroke-width="1" opacity=".8"/></svg>';
// 룬 그림: 돌판 + 문양
const RG_RGL={hp:['#ff5a6e','<path d="M20 31 C10 24 8 19 8 15.5 C8 12 10.6 10 13.4 10 C16 10 18.4 11.8 20 14 C21.6 11.8 24 10 26.6 10 C29.4 10 32 12 32 15.5 C32 19 30 24 20 31Z"/>'],
 guard:['#7aa7ff','<path d="M20 8 L30 12 V20 C30 26 25.5 30 20 33 C14.5 30 10 26 10 20 V12 Z"/>'],
 awake:['#ffd84a','<path d="M20 6 L23 16 L33 16 L25 22 L28 32 L20 26 L12 32 L15 22 L7 16 L17 16 Z"/>'],
 mend:['#6cf08a','<path d="M16.5 9 H23.5 V16.5 H31 V23.5 H23.5 V31 H16.5 V23.5 H9 V16.5 H16.5 Z"/>'],
 counter:['#ff8a3d','<path d="M9 9 L23 23 M31 9 L17 23" stroke-width="3.4" stroke-linecap="round" fill="none"/><path d="M13 27 L19 33 M27 27 L21 33" stroke-width="3" stroke-linecap="round" fill="none"/>'],
 loot:['#f2c84a','<path d="M9 17 Q9 11 20 11 Q31 11 31 17 Z"/><rect x="9" y="17" width="22" height="13" rx="1.5"/><rect x="18" y="16" width="4" height="6" rx="1" fill="#2a2010"/>'],
 luck:['#7dff9a','<g><circle cx="16" cy="15" r="5"/><circle cx="24" cy="15" r="5"/><circle cx="16" cy="23" r="5"/><circle cx="24" cy="23" r="5"/></g><path d="M20 22 Q22 29 26 33" stroke-width="2.4" fill="none"/>'],
 dash:['#5ff0d2','<path d="M8 12 L18 20 L8 28 M18 12 L28 20 L18 28" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round" fill="none"/><path d="M28 11 V29" stroke-width="3" stroke-linecap="round"/>']};
function rgRuneSvg(id){const[c,g]=RG_RGL[id]||['#aaa',''];return`<svg viewBox="0 0 40 40"><path d="M20 1.5 L36.5 9.5 L38.5 28 L26.5 38.5 H13.5 L1.5 28 L3.5 9.5 Z" fill="#2c2f3a" stroke="${c}" stroke-width="2"/><path d="M20 5 L33.5 11.5 L35 26.5 L25 35 H15 L5 26.5 L6.5 11.5 Z" fill="#3a3e4c"/><g fill="${c}" stroke="${c}" style="filter:drop-shadow(0 0 2.5px ${c})">${g}</g></svg>`}
const rgOwnRunes=()=>user?.beta||user?.role=='gm'?[...RG.RUNE_ORDER]:(user?.rgRunes||[]).filter(r=>RG.RUNE[r]);
// 장착: 모험가별로 기억 (이 기기)
const rgEq=()=>{try{return JSON.parse(localStorage.getItem('rgeq')||'{}')||{}}catch{return{}}};
function rgEqSave(o){try{localStorage.setItem('rgeq',JSON.stringify(o))}catch{}}
const rgRunesOf=k=>k?(rgEq()[k]||[]).filter(r=>rgOwnRunes().includes(r)&&!(RG.RUNE[r].no||[]).includes(k)).slice(0,4):[];
// 싱글: 같은 룬은 한 명만 (오른쪽에서 빠짐)
function rgRunePair(){const a=rgRunesOf(RGS.pick[0]);return[a,rgRunesOf(RGS.pick[1]).filter(r=>!a.includes(r))]}
function rgSlots(i){const room=RGS.view=='room',mine=room?(RGS.host?0:1)==i:true,k=RGS.pick[i],L=room?(mine?rgRunesOf(k):(RGS.prunes?.[i]||[])):rgRunePair()[i];
  return`<div class="rgslots ${RGS.rp===i?'on':''}">${[0,1,2,3].map(j=>`<button class="rgslot" ${!k||!mine?'disabled':''} onclick="RGS.rp=RGS.rp===${i}?null:${i};draw()">${L[j]?rgRuneSvg(L[j]):'<i>＋</i>'}</button>`).join('')}</div>`}
function rgRunePick(){const i=RGS.rp;if(i==null)return'';const k=RGS.pick[i];if(!k)return'';const room=RGS.view=='room',cur=rgRunesOf(k),other=room?[]:rgRunesOf(RGS.pick[1-i]),own=rgOwnRunes();
  if(!own.length)return`<div class="rgrp"><p class="rgsub">가진 룬이 없어요. 아래 상점에서 크리스탈로 살 수 있어요.</p></div>`;
  return`<div class="rgrp"><p class="rgsub"><b>${RG.CH[k].n}</b>에게 낄 룬 (${cur.length}/4)${room?'':' · 같은 룬은 두 모험가가 같이 낄 수 없어요'}</p><div class="rgrl">${own.map(r=>{const R=RG.RUNE[r],on=cur.includes(r),no=(R.no||[]).includes(k),dup=!on&&other.includes(r),full=!on&&cur.length>=4;
    return`<button class="rgrb ${on?'on':''}" ${no||dup||full?'disabled':''} onclick="rgRuneTog(${i},'${r}')"><i>${rgRuneSvg(r)}</i><b>${R.n}</b><small>${no?RG.CH[k].n+'은(는) 못 껴요':dup?'다른 모험가가 끼고 있어요':R.d}</small></button>`}).join('')}</div></div>`}
function rgRuneTog(i,r){const k=RGS.pick[i];if(!k)return;const o=rgEq(),L=rgRunesOf(k);o[k]=L.includes(r)?L.filter(x=>x!=r):[...L,r].slice(0,4);rgEqSave(o);if(RGS.view=='room')rgSendPick();draw()}
function rgSendPick(){const i=RGS.host?0:1,k=RGS.pick[i];rgSend({u:{[RGS.host?'pw':'pb']:k?k+'|'+rgRunesOf(k).join(','):''}})}
// 크리스탈 교환·룬 구매 (베타는 이 기기에서만)
async function rgXtalBuy(n){const cost=n*(user.xtalDia||50);if((user.dia||0)<cost){RGS.note='다이아가 부족해요.';return draw()}
  if(!confirm(`다이아 ${cost}개로 크리스탈 ${n}개를 바꿀까요?`))return;
  if(user.beta){user.dia-=cost;user.xtal=(user.xtal||0)+n;RGS.note=`크리스탈 ${n}개를 얻었어요.`;return draw()}
  busy=1;draw();try{const r=await api({a:'xtalbuy',n});if(r.err)RGS.note=r.err;else{user=r.user;RGS.note=`크리스탈 ${n}개를 얻었어요.`}}catch{RGS.note='서버에 연결하지 못했어요.'}busy=0;draw()}
async function rgRuneBuy(id){const R=RG.RUNE[id];if(!R)return;if(!confirm(`${R.n}을(를) 크리스탈 ${R.price}개에 살까요?`))return;
  busy=1;draw();try{const r=await api({a:'rgrunebuy',id});if(r.err)RGS.note=r.err;else{user=r.user;RGS.note=`${R.n}을(를) 샀어요. 모험 탭에서 모험가에게 낄 수 있어요.`}}catch{RGS.note='서버에 연결하지 못했어요.'}busy=0;draw()}
// 도감
const RG_DEXM=[['B','비숍','비숍처럼 대각선 최대 5칸. 치고 빠지기: 공격한 다음 차례엔 물러나요'],['R','룩','룩처럼 직선 최대 3칸. 돌격형: 곧장 다가와요'],['N','나이트','나이트처럼 움직여요. 기습형: 덮칠 수 있을 때 들어와요'],['Q','퀸','중간 보스. 퀸처럼 움직이고, 층의 첫 차례는 지켜보다가 덤벼요'],['guard','간수','제논의 감옥 간수. 제논의 방패가 모두 깨지면 나타나는 나이트']];
function rgDexAll(){let d=user?.rgDex||{};if(user?.beta){try{d=JSON.parse(localStorage.getItem('rgdex')||'{}')||{}}catch{d={}}}return{seen:d.seen||{},kill:d.kill||{},got:d.got||{}}}
function rgDexLocal(dx){if(!dx)return;const o=rgDexAll();for(const[k,v]of Object.entries(dx.seen||{}))o.seen[k]=o.seen[k]?Math.min(o.seen[k],v):v;for(const[k,v]of Object.entries(dx.kill||{}))o.kill[k]=(o.kill[k]||0)+v;for(const k of Object.keys(dx.got||{}))o.got[k]=1;try{localStorage.setItem('rgdex',JSON.stringify(o))}catch{}}
function rgDexView(){const D=rgDexAll(),t=RGS.dt||'m',hearts=(h,sh)=>rgHearts({hp:h,mhp:h,sh:sh||0});let L,known=0,all=0;
  const card=(ok,img,name,body,cls='')=>{all++;if(ok)known++;return ok?`<div class="rgdx ${cls}"><div class="rgdi">${img}</div><div><b>${name}</b>${body}</div></div>`:`<div class="rgdx unk"><div class="rgdi"><i>?</i></div><div><b>?</b><p>아직 만나지 못했어요</p></div></div>`};
  const meet=k=>`<small>처음 만난 층 ${D.seen[k]}층 · 쓰러트림 ${D.kill[k]||0}</small>`;
  if(t=='m')L=RG_DEXM.map(([k,n,d])=>card(D.seen[k]!=null,`<img src="${PXIM['b'+(k=='guard'?'N':k)]}" alt="">${k=='guard'?'<em class="rgdg">⛓</em>':''}`,n,`<br>${hearts(k=='guard'?1:RG.MON[k].hp)}<p>${d}</p>${meet(k)}`));
  else if(t=='b')L=[1,2,3,4,5].map(n=>{const B=RG.BOSS[n],k='b'+n;return card(D.seen[k]!=null,`<img src="ui/rgb_boss${n}.webp" alt="">`,B.n,`<br><span class="rghp"><i class="h"></i></span><small class="rghpn">× ${B.hp}${B.sh?'</small> <span class="rghp"><i class="s"></i></span><small class="rghpn">× '+B.sh:''}</small><p>${B.d}</p>${meet(k)}`,'boss')});
  else L=Object.keys(RG.ITEM).map(k=>{const I=RG.ITEM[k];return card(!!D.got[k],`<i class="rgdic">${rgIc(k)}</i>`,I.n,` <em class="rgdr r${I.r}">${I.r}</em><p>${I.d}</p>${I.fl?`<p class="rgfl">${I.fl}</p>`:''}`,'it r'+I.r)});
  const body=L.join('');
  return`<div class="rgdt">${[['m','몬스터'],['b','보스'],['i','아이템']].map(([k,n])=>`<button class="${t==k?'on':''}" onclick="RGS.dt='${k}';draw()">${n}</button>`).join('')}</div><p class="rgsub">${known} / ${all} 발견</p><div class="rgdxl">${body}</div>`}
function rgShopView(){const own=rgOwnRunes(),x=user.xtal||0,rate=user.xtalDia||50;
  return`<h2 class="rgh2">크리스탈 교환</h2><p class="rgsub">다이아 ${rate}개 → 크리스탈 1개</p><div class="rgxb">${[1,5,10].map(n=>btn(`<i class="rgcic">${RG_XTAL}</i> ${n}개<small>다이아 ${n*rate}</small>`,`rgXtalBuy(${n})`,busy||(user.dia||0)<n*rate)).join('')}</div>
  <h2 class="rgh2">던전 룬</h2><p class="rgsub">한 번 사면 계속 가져요. 모험 탭에서 모험가 1명당 4개까지 낄 수 있어요.</p>
  <div class="rgshop">${RG.RUNE_ORDER.map(id=>{const R=RG.RUNE[id],have=own.includes(id);return`<div class="rgrc ${have?'own':''}"><i>${rgRuneSvg(id)}</i><div><b>${R.n}</b><p>${R.d}</p></div>${have?'<span class="rgown">보유</span>':btn(`<i class="rgcic">${RG_XTAL}</i> ${R.price}`,`rgRuneBuy('${id}')`,busy||x<R.price)}</div>`}).join('')}</div>`}
const rgCur=()=>`<div class="rgcur"><span><i class="rgcic">${RG_XTAL}</i>${user.xtal||0}</span><span><i class="rgcic">${RG_DIA}</i>${user.dia||0}</span></div>`;
const rgTabs=()=>`<nav class="rgtabs">${[['adv','⚔','모험'],['dex','📖','도감'],['shop','🛒','상점']].map(([k,ic,n])=>`<button class="${(RGS.tab||'adv')==k?'on':''}" onclick="RGS.tab='${k}';RGS.rp=null;RGS.note='';draw();scrollTo(0,0)"><span>${ic}</span>${n}</button>`).join('')}</nav>`;
// 다음 층에 걸린 효과 (상인 소모품)
function rgNextFx(S){const L=[];if(S.plan&&S.plan.fl==S.fl+1){const c={};for(const t of S.plan.t)c[t]=(c[t]||0)+1;L.push('🗺 다음 층: '+(S.plan.b?'보스 '+RG.BOSS[S.plan.b].n:Object.entries(c).map(([t,n])=>({B:'비숍',R:'룩',N:'나이트'}[t])+' ×'+n).join(' · ')+(S.plan.q?' + 퀸':'')))}
  if(S.fogN)L.push('미니 연막');if(S.bombN)L.push('폭발석');if(S.coinN)L.push('행운의 동전');
  for(const p of S.u)if(p.side=='p'){if(p.gmN)L.push(RG.CH[p.k].n+' 마나 ×'+p.gmN);if(p.hasteN)L.push(RG.CH[p.k].n+' 신속')}
  return L.length?`<p class="rgnfx">${L.map(x=>`<span>${x}</span>`).join('')}</p>`:''}
function rgDeathIntro(S){const D=S.death;if(!D||D.done)return'';const key=(RGS.code||'s')+':'+S.fl+':'+S.nid;
  if(RGS.dKey!==key){if(D.c>0||S.mt>0){RGS.dKey=key;return''}RGS.dKey=key;RGS.dUntil=Date.now()+3200;setTimeout(()=>{draw();rgPaint()},3250)}
  if(Date.now()>=(RGS.dUntil||0))return'';return`<div class="rgdin"><div class="rgdin-k"><img src="${RG_DEATH}" alt=""></div><h2>죽음</h2><p>너무 많이 쓰러졌다… 죽음이 너를 찾아왔다.</p></div>`}
function rgShopOpen(){if(!RGS.S||!rgNearShop(RGS.S))return;RGS.shop=1;RGS.shSel=null;RGS.shNote='';draw()}
// 상점에서 사기: 혼자·방장은 바로, 들어온 사람은 방장에게 요청 (마석은 같이 씀)
function rgBuyGo(kind,i,to){const S=RGS.S;if(!S||RGS.lock)return;
  if(RGS.code&&!RGS.solo&&!RGS.host){RGS.shWait=1;rgSend({u:{pb:`buy:${S.fl}:${Date.now()}:${kind}:${i}:${to}`}});RGS.shSel=null;draw();return}
  const r=rgBuy(S,kind,i,to);RGS.shNote=r=='ok'?'':r;if(r=='ok'){RGS.shSel=null;rgPush({})}draw();rgPaint()}
function rgSwapGo(idx){const S=RGS.S;if(!S?.swap)return;
  if(RGS.code&&!RGS.solo&&!RGS.host){rgSend({u:{pb:`swap:${S.fl}:${Date.now()}:${idx}`}});RGS.swWait=1;draw();return}
  rgSwap(S,idx);rgPush({});draw();rgPaint()}
function rgMerchView(S){const H=S.shop;if(!H)return'';const ms=S.ms||0,sel=RGS.shSel,wait=RGS.shWait,ps=[0,1].map(i=>rgP(S,i));
  const cell=(kind,i,id,sold)=>{const C=kind=='c'?RG.CONS[id]:RG.ITEM[id],price=kind=='c'?C.price:RG.RELIC[C.r];
    return`<button class="rgsc ${kind=='r'?'r'+C.r:''} ${sold?'sold':''} ${sel&&sel.k==kind&&sel.i==i?'on':''}" ${sold?'disabled':''} onclick="RGS.shSel={k:'${kind}',i:${i}};RGS.shNote='';draw()"><i>${kind=='c'?RG_CIC[id]:rgIc(id)}</i><b>${C.n}</b><em><i>${RG_MSI}</i>${price}</em>${sold?'<span>판매 완료</span>':''}</button>`};
  let det='';if(sel){const id=sel.k=='c'?H.cons[sel.i]:H.rel[sel.i],C=sel.k=='c'?RG.CONS[id]:RG.ITEM[id],price=sel.k=='c'?C.price:RG.RELIC[C.r],poor=ms<price,tg=sel.k=='r'?'one':C.tg;
    const who=i=>{const p=ps[i];if(!p)return'';const full=sel.k=='r'&&(p.items||[]).length>=(p.slots||1);return btn(`${i+1} · ${RG.CH[p.k].n}${sel.k=='r'&&(p.slots||1)==1&&full?' (바꿔 낌)':''}`,`rgBuyGo('${sel.k}',${sel.i},${i})`,poor||p.dead||wait||id=='bag'&&(p.slots||1)>=4)};
    det=`<div class="rgsd"><b>${C.n}</b> ${sel.k=='r'?`<em class="rgdr r${C.r}">${C.r}</em>`:''}<p>${C.d}</p>${sel.k=='r'&&C.fl?`<p class="rgfl">${C.fl}</p>`:''}<div class="row">${tg=='one'?who(0)+who(1):btn('사기',`rgBuyGo('c',${sel.i},0)`,poor||wait)}</div>${poor?'<p class="rgsub">마석이 부족해요.</p>':''}</div>`}
  return`<div class="rgov rgshop"><div class="rgsh"><img src="ui/rg_merchant.webp" alt=""><div><h2>떠돌이 상인</h2><p>"냥~ 좋은 물건 있다냥. 마석만 있으면 뭐든지!"</p><p class="rgmsn"><i>${RG_MSI}</i>${ms} <small>마석</small></p></div></div>
    <h3>소모품</h3><div class="rgsr c4">${H.cons.map((id,i)=>cell('c',i,id,H.cb[i])).join('')}</div>
    <h3>유물 <button class="rgrst" ${ms<rgResetCost(H.rr)||wait?'disabled':''} onclick="rgBuyGo('reset',0,0)">↻ 리셋 <i>${RG_MSI}</i>${rgResetCost(H.rr)}</button></h3><div class="rgsr c3">${H.rel.map((id,i)=>cell('r',i,id,H.rb[i])).join('')}</div>
    ${det}${RGS.shNote?`<p class="rgnote">${RGS.shNote}</p>`:''}${wait?'<p class="rgsub">방장에게 전하는 중…</p>':''}<div class="row">${btn('닫기','RGS.shop=0;draw()')}</div></div>`}
const rgJ=w=>{const c=w.charCodeAt(w.length-1)-44032;return c>=0&&c<11172&&c%28?'이':'가'};
function rgSwapView(S){const w=S.swap,p=rgP(S,w.to),mine=!RGS.code||RGS.solo||RGS.mine.includes(w.to),a=[...(p.items||[]),w.id];
  if(!mine)return`<div class="rgov"><h2>아이템 정리 중</h2><p>${RG.CH[p.k].n}의 가방이 꽉 찼어요. 동료가 버릴 아이템을 고르는 중…</p></div>`;
  return`<div class="rgov"><h2>가방이 꽉 찼어요</h2><p>${RG.CH[p.k].n}${rgJ(RG.CH[p.k].n)} 버릴 아이템 1개를 골라요.</p><div class="rgsw">${a.map((id,i)=>`<button class="rgsc r${RG.ITEM[id].r} ${i==a.length-1?'new':''}" ${RGS.swWait?'disabled':''} onclick="rgSwapGo(${i})"><i>${rgIc(id)}</i><b>${RG.ITEM[id].n}</b><em>${i==a.length-1?'새로 얻음':'들고 있음'}</em></button>`).join('')}</div></div>`}
function rgHall(inner,cl=''){return`<div class="rg ${cl}"><div class="rgfog"></div><div class="rgtorch l"></div><div class="rgtorch r"></div>${inner}</div>`}
function rgView(){
  if(RGS.view=='hub'){const t=RGS.tab||'adv',hd=`<div class="rghd"><button class="gsbk" onclick="go('start')" aria-label="뒤로">‹</button><h1>던전</h1>${rgSnd()}${rgCur()}</div>`;
    if(t=='dex')return rgHall(hd+`<p class="rgsub">던전에서 만난 몬스터·보스와 손에 넣은 아이템이 기록돼요.</p>${rgDexView()}`+rgTabs(),'rghub');
    if(t=='shop')return rgHall(hd+(RGS.note?`<p class="rgsub rgnote">${RGS.note}</p>`:'')+rgShopView()+rgTabs(),'rghub');
    return rgHall(hd+`<p class="rgsub">모험가 둘이 깊은 던전에 도전해요. 5층마다 보스가 기다려요.</p>
    <div class="rgstage">${rgCircle(0,'왼쪽 · 먼저 행동')}${rgCircle(1,'오른쪽 · 다음 행동')}</div><div class="rgslots2">${rgSlots(0)}${rgSlots(1)}</div>${rgRunePick()}<p class="rgsub">원을 누르고 아래에서 모험가를 골라요. 원 아래 칸을 누르면 룬을 껴요.</p>
    <div class="rgcards">${RG.ORDER.filter(rgOwn).map(rgCard).join('')}</div>
    <div class="menu">${btn('던전으로 내려가기 (싱글)','rgStart()',!RGS.pick[0]||!RGS.pick[1]||busy)}</div>
    ${user.beta?`<h2 class="rgh2">베타 · 보스 바로 가기</h2><div class="rgwarp">${[5,10,15,20].map(f=>btn(f+'층',`rgStartAt(${f})`,!RGS.pick[0]||!RGS.pick[1])).join('')}${btn('감옥',"rgStartAt('z')",!RGS.pick[0]||!RGS.pick[1])}${btn('죽음',"rgStartAt('d')",!RGS.pick[0]||!RGS.pick[1])}</div>`:''}
    <h2 class="rgh2">함께하기 (사설방)</h2>${user.beta?'<p class="rgsub">베타 계정은 싱글만 할 수 있어요.</p>':`<div class="menu"><input id="rgkey" maxlength="12" placeholder="비밀번호 1~12자리" value="${attr(RGS.key)}" oninput="RGS.key=this.value"><div class="row">${btn('방 만들기',"rgRoom('create')",busy)}${btn('방 들어가기',"rgRoom('join')",busy)}</div></div>`}
    <p class="rgsub">${RGS.note||'깬 층에 따라 보상: 5층 300골드 · 10층 500골드 · 15층 1000골드 + 100다이아 · 20층에 닿으면 모두 합산'}</p>`+rgTabs(),'rghub')}
  if(RGS.view=='room'){const r=RGS.room||{},both=RGS.pick[0]&&RGS.pick[1];return rgHall(`<div class="rghd"><button class="gsbk" onclick="rgLeave()" aria-label="나가기">‹</button><h1>사설방</h1>${rgSnd()}</div><p class="rgsub">비밀번호 <b>${attr(RGS.key)}</b> · ${r.joined?'동료가 들어왔어요':'동료를 기다리는 중'}</p>
    <div class="rgstage">${rgCircle(0,'방장')}${rgCircle(1,'들어온 사람')}</div><div class="rgslots2">${rgSlots(0)}${rgSlots(1)}</div>${RGS.rp===(RGS.host?0:1)?rgRunePick():''}<p class="rgsub">내 자리: ${RGS.host?'왼쪽':'오른쪽'} · 같은 모험가는 고를 수 없어요. 내 원 아래 칸을 누르면 룬을 껴요.</p>
    <div class="rgcards">${RG.ORDER.filter(rgOwn).map(rgCard).join('')}</div>
    <div class="menu">${RGS.host?btn(both?'던전으로 내려가기':'두 자리가 다 차야 시작해요','rgStartMulti()',!both||!r.joined||busy):'<p class="rgsub">방장이 시작하면 내려가요.</p>'}</div>`)}
  const S=RGS.snap||RGS.S;if(!S)return'';
  const cur=S.turn<2?rgP(S,S.turn):null,myTurn=cur&&!RGS.lock&&RGS.mine.includes(S.turn)&&S.phase=='play'&&!RGS.snap;
  const BL=rgBlocks(S),zp=S.zaim?(()=>{const z=S.u.find(q=>q.boss==5);if(!z)return new Set();const r=new Set();const dx=Math.sign(S.zaim[0]-z.x),dy=Math.sign(S.zaim[1]-z.y);for(let k=1;k<=Math.abs(S.zaim[0]-z.x);k++)r.add((z.x+dx*k)+','+(z.y+dy*k));return r})():new Set();
  const DZ=S.death,dl=new Set(DZ?.aim?(()=>{const d=S.u.find(q=>q.death);return d?rgLine(d,DZ.aim[0],DZ.aim[1]):[]})().map(c=>c[0]+','+c[1]):[]),tb=new Set((DZ?.blk||[]).map(c=>c[0]+','+c[1]));const sb=new Set(DZ?.sent?rgSentBox(DZ.sent).map(c=>c[0]+','+c[1]):[]);
  const acts=myTurn?rgActs(S,cur):[],aim=new Set((S.aim?rgRay(S,S.u.find(q=>q.boss==2)||{x:0,y:0},S.aim[0],S.aim[1]):[]).map(c=>c[0]+','+c[1]));
  let cells='';for(let y=7;y>=0;y--)for(let x=0;x<8;x++){const a=acts.find(v=>v.x==x&&v.y==y),k=x+','+y;
    cells+=`<b class="rgc ${(x+y)%2?'l':'d'} ${a?a.kind=='atk'?'atk':'mv':''} ${aim.has(k)||zp.has(k)?'aim':''} ${S.aim&&S.aim[0]==x&&S.aim[1]==y||S.zaim&&S.zaim[0]==x&&S.zaim[1]==y?'aimc':''} ${BL.para.has(k)?'para':''} ${BL.thun.has(k)?'thun':''} ${dl.has(k)?'daim':''} ${sb.has(k)?'dsent':''} ${DZ?.sent&&DZ.sent[0]==x&&DZ.sent[1]==y?'dsentc':''} ${tb.has(k)?'tomb':''} ${S.explore&&RG_EXIT.some(e=>e[0]==x&&e[1]==y)?'exit':''}" ${a?`onclick="rgTap(${x},${y})"`:''}></b>`}
  const F=S.death?{}:S.prison?{b:5}:RG.FL[S.fl],turnTxt=S.phase!='play'?'':S.turn==2?(S.death?'죽음의 차례':'몬스터 차례'):`${S.explore?'탐색 · ':''}${RG.CH[cur.k].n} 차례${RGS.mine.includes(S.turn)?'':' (동료)'}`;
  const panel=i=>{const p=rgP(S,i);if(!p)return'<div></div>';const c=RG.CH[p.k],can=myTurn&&S.turn==i&&p.g>=rgNeed(p)&&!p.dead&&!S.explore;
    return`<div class="rgpn ${S.turn==i&&S.phase=='play'?'now':''} ${p.dead?'dead':''}"><img class="rgface" src="${rgIll(p.k,1)}" alt=""><div><b>${c.n}</b>${p.dead?' <small>쓰러짐</small>':''}<br>${rgHearts(p)}${DZ&&!DZ.done&&DZ.t==i?` <small class="rgskull"><i>${RG_SKULL}</i>${DZ.c}/20</small>`:''}${DZ&&!DZ.done&&(p.dItems||[]).length?' <small class="rgst">아이템 봉인</small>':''}${p.inv?' <small class="rgst">무적</small>':''}${p.smoke>0&&S.phase=='play'?` <small class="rgst">연막 ${p.smoke}</small>`:''}${p.wide?` <small class="rgst">돌격 ${p.wide}</small>`:''}${rgHas(p,'rose')?` <small class="rgst">장미 ${10-(p.rose||0)}</small>`:''}${p.skip?' <small class="rgst">다음 차례 쉼</small>':''}${S.turn==i&&S.acts>1&&S.phase=='play'?' <small class="rgst">행동 2번</small>':''}${(p.items||[]).length||(p.slots||1)>1?`<div class="rgits">${(p.items||[]).map(id=>`<small class="rgit r${RG.ITEM[id].r}" onclick="RGS.note='${RG.ITEM[id].n}: ${RG.ITEM[id].d}';draw()"><i class="ic">${rgIc(id)}</i> ${RG.ITEM[id].n}</small>`).join('')}${(p.slots||1)>1?`<small class="rgst">배낭 ${(p.items||[]).length}/${p.slots}</small>`:''}</div>`:''}${p.runes?.length?`<div class="rgrr">${p.runes.map(r=>`<i onclick="RGS.note='${RG.RUNE[r].n}: ${RG.RUNE[r].d}';draw()">${rgRuneSvg(r)}</i>`).join('')}</div>`:''}<div class="rgg">${[...Array(rgNeed(p)).keys()].map(j=>`<i class="${j<p.g?'f':''}"></i>`).join('')}</div>
      <div class="row">${btn(c.un,`rgUltGo(${i})`,!can,'rgult')}${myTurn&&S.turn==i?btn('대기',`rgWaitGo(${i})`,false,'rgwait'):''}</div></div></div>`};
  let ov='';
  const local=!RGS.code||RGS.solo,nm=i=>RG.CH[rgP(S,i).k].n,shown=!RGS.snap&&Date.now()>=(RGS.reveal||0);
  if(S.explore&&S.phase=='play'&&shown&&S.swap)ov=rgSwapView(S);
  else if(S.explore&&S.phase=='play'&&shown){const D=S.drop,I=D&&RG.ITEM[D.id];
    if(I&&!D.done){let pick;
      if(local)pick=`<div class="row">${btn('거절','rgGiveGo(-1)',RGS.lock)}${btn('1 · '+nm(0),'rgGiveGo(0)',RGS.lock)}${btn('2 · '+nm(1),'rgGiveGo(1)',RGS.lock)}</div>`;
      else pick=RGS.vote?.fl===S.fl?`<p>${RGS.vote.v=='take'?'줍기를':'거절을'} 골랐어요. 동료를 기다리는 중…</p>`:`<div class="row">${btn('거절',"rgVoteGo('no')")}${btn('줍기',"rgVoteGo('take')")}</div>`;
      ov=`<div class="rgov"><h2>${S.bolt?'번개 상자':'보물 상자'}</h2><div class="rgitem r${I.r}"><i>${rgIc(D.id)}</i><div><b>${I.n}</b> <em>${I.r}</em><p>${I.d}</p>${I.fl?`<p class="rgfl">${I.fl}</p>`:''}</div></div>${pick}</div>`}
    else if(rgOnExit(S)&&RGS.exitNo!==S.fl+':'+S.ply){const kind=rgExitKind(S),wait=RGS.upWait===S.fl;
      const go=(lab,ch)=>btn(lab,`rgNextGo('${ch}')`,RGS.lock||wait),no=btn('아니오',`RGS.exitNo='${S.fl}:${S.ply}';draw()`,RGS.lock||wait);
      ov=kind=='prison'?`<div class="rgov rgzq"><h2>…</h2><p class="rgzt">전기 소리와 쇠사슬 소리가 나는 듯하다…<br>그곳으로 가시겠습니까?</p><div class="row">${go('예','prison')}${go('아니오','skip')}</div><p class="rgsub">거절하면 이번 모험에서는 다시 찾을 수 없어요.</p>${wait?'<p>동료에게 전했어요…</p>':''}</div>`
        :kind=='end'?`<div class="rgov"><h2>${S.cleared}층 돌파</h2><p>더 깊은 곳으로 가는 길은 아직 닫혀 있다.<br><b>다음 층은 업데이트 후 계속…</b></p><div class="row">${go('던전 나가기','up')}${no}</div>${wait?'<p>동료에게 전했어요…</p>':''}</div>`
        :`<div class="rgov"><h2>올라가시겠습니까?</h2><p>다음은 ${S.fl+2}층 · ${RG_FLN({fl:S.fl+1})}</p>${RG.FL[S.fl+1]?.b?`<p class="rgboss">${RG.BOSS[RG.FL[S.fl+1].b].d}</p>`:''}${S.u.some(q=>q.chest)?'<p class="rgsub">열지 않은 상자는 두고 가요.</p>':''}<div class="row">${go('예','up')}${no}</div>${wait?'<p>동료에게 전했어요…</p>':''}</div>`}}
  if(S.phase=='over'||S.phase=='win'){const R=RG.REWARD(S.cleared);ov=`<div class="rgov ${S.phase}"><h2>${S.phase=='win'?'던전 정복':'모험 실패'}</h2><p>${S.cleared}층까지 돌파</p>${S.phase=='win'?'<p>다음 층은 업데이트 후 계속…</p>':''}<p>${user.beta?'베타 계정은 보상이 없어요':RGS.paid?`보상: ${RGS.paid.gold?RGS.paid.gold+'골드':'없음'}${RGS.paid.dia?' + '+RGS.paid.dia+'다이아':RGS.paid.diaOver?' (다이아는 오늘 이미 받았어요)':''}${RGS.paid.hero?'<br><b class="rghero">새 캐릭터 획득: 용사</b>':''}${RGS.paid.xtal?' + '+RGS.paid.xtal+'크리스탈':''}${RGS.paid.zenon?'<br><b class="rghero">새 모험가 해금: 제논</b>':''}${RGS.paid.death?'<br><b class="rgdwin">죽음을 넘긴 자의 보상</b>':''}`:R.gold||S.dwin?'보상 받는 중…':'5층부터 보상이 있어요'}</p>${btn('거점으로','rgLeave()')}</div>`}
  return rgHall(`<div class="rgtop"><button class="gsbk" onclick="rgQuit()" aria-label="포기">‹</button><b>${S.death?'죽음':S.prison||S.bolt?'제논의 감옥':`${S.fl+1} / ${RG.FL.length}층`}</b><span>${S.death?(S.death.done?'물러갔다':'끝까지 쫓아온다'):F.b?'👑 '+RG.BOSS[F.b].n:RG_FLN(S)}</span><em class="rgms" title="마석 (이번 모험에서만 써요)"><i>${RG_MSI}</i>${S.ms||0}</em><i>${turnTxt}</i>${rgSnd()}</div>
    ${DZ&&!DZ.done&&S.phase=='play'?`<p class="rgboss rgdz">죽음은 쓰러뜨릴 수 없다. ${RG.CH[rgP(S,DZ.t).k].n}에게 새겨진 해골이 20개 쌓일 때까지 살아남아라.<br><small>이곳에서는 아이템이 힘을 잃는다.${DZ.c>=10?' 해골이 절반을 넘었다… 사형선고가 내려진다.':''}</small></p>`:''}${S.explore&&S.phase=='play'&&DZ?`<p class="rgsub rgexp">죽음이 물러갔다. 출구(8줄 D·E)로 가면 ${S.fl+2}층으로 올라갈 수 있어요.</p>`:''}${S.explore&&S.phase=='play'&&!DZ?`<p class="rgsub rgexp">${S.cleared}층 돌파! ${S.u.some(q=>q.chest)?(S.bolt?'번개 상자를':'보물 상자를')+' 공격해서 열거나, ':''}출구(8줄 D·E)로 가면 올라갈 수 있어요.${S.shop?' 떠돌이 상인이 있어요. 옆 칸으로 가서 말을 걸어 보세요.':''}</p>${rgNearShop(S)?`<div class="rgshopgo">${btn('🐾 상인에게 말 걸기','rgShopOpen()')}</div>`:''}${rgNextFx(S)}`:F.b&&S.phase=='play'?`<p class="rgboss">${RG.BOSS[F.b].d}</p>`:''}${RGS.solo?'<p class="rgsub">동료가 떠나서 혼자 두 모험가를 조작해요.</p>':''}${RGS.view=='battle'&&RGS.note?`<p class="rgsub">${RGS.note}</p>`:''}
    <div class="rgwrap ${S.prison||S.bolt?'zjail':''} ${DZ?'zdeath':''}" style="--dk:${DZ?(DZ.done?0:Math.min(DZ.c,20)/20):0}"><div class="rgbd" id="rgbd">${cells}${S.prison||S.bolt?RG_PZ:''}${DZ?'<i class="rgdfog"></i><i class="rgdfog b"></i><i class="rgddk"></i>':''}<div id="rgu"></div><div id="rgfx"></div></div>${ov}</div><div class="rgpns">${panel(0)}${panel(1)}</div>${S.explore&&S.phase=='play'&&shown&&RGS.shop&&S.shop&&!S.swap?rgMerchView(S):''}${rgDeathIntro(S)}`,DZ?'zdeath':S.prison||S.bolt?'zjail':'');
}
const RGPOS={};
function rgPaint(){
  if(scr!='rg')return;const L=$('#rgu');if(!L)return;const S=RGS.snap||RGS.S;if(!S)return;
  const live=new Set();
  for(const q of S.u){if(q.dead)continue;live.add(q.id);let el=L.querySelector(`[data-u="${q.id}"]`);
    const P=q.side=='p',src=rgSrc(q)||PXIM.bK,cls=`rgun ${P?'p':'m'} ${q.boss||q.flag||q.npc||q.death?'boss':''} ${q.death?'reaper':''} ${q.k=='zenon'?'zen':''} ${q.elite?'elite':''} ${q.inv?'inv':''} ${P&&S.turn==q.slot&&S.phase=='play'?'now':''}`;
    const html=`<img src="${src}" alt="">${q.boss==1?`<i class="rgform"><img src="${PXIM['w'+q.t]}" alt=""></i>`:''}${q.chest||q.npc||q.death?'':`<span class="rghp">${q.boss?`<em>${q.hp}/${q.mhp}</em>`:'<i class="h"></i>'.repeat(q.hp)+(q.sh?'<i class="s"></i>'.repeat(q.sh):'')}</span>`}`;
    const to=[q.x*12.5,(7-q.y)*12.5];
    if(!el){el=document.createElement('div');el.dataset.u=q.id;L.appendChild(el);const pv=RGPOS[q.id];el.style.left=(pv?pv[0]:to[0])+'%';el.style.top=(pv?pv[1]:to[1])+'%';el.offsetWidth}
    if(el.className!=cls)el.className=cls;if(el.dataset.h!=html){el.innerHTML=html;el.dataset.h=html}
    el.style.left=to[0]+'%';el.style.top=to[1]+'%';RGPOS[q.id]=to}
  for(const el of[...L.children])if(!live.has(+el.dataset.u)){const id=+el.dataset.u;el.classList.add('gone');setTimeout(()=>el.remove(),420);delete RGPOS[id];el.dataset.u='x'+id}
  if(S.boom&&RGS.boomAt!==S.fl+':'+S.boom.x+':'+S.boom.y){RGS.boomAt=S.fl+':'+S.boom.x+':'+S.boom.y;RGS.fx.push({t:'boom',x:S.boom.x,y:S.boom.y},{t:'dmg',x:S.boom.x,y:S.boom.y,txt:'폭발!'})}
  const X=$('#rgfx');if(X&&RGS.fx.length){for(const f of RGS.fx.splice(0)){const d=document.createElement('div');d.className='rgfxe '+f.t;d.style.left=f.x*12.5+'%';d.style.top=(7-f.y)*12.5+'%';if(f.txt)d.textContent=f.txt;
      if(f.t=='ray'){d.style.left=(f.x+.5)*12.5+'%';d.style.top=(7.5-f.y)*12.5+'%';d.style.width=f.len*12.5+'%';d.style.transform=`rotate(${f.ang}deg)`}
      if(f.delay){d.style.animationDelay=f.delay+'ms';d.style.animationFillMode='both'}
      if(f.t=='cres'){const L=(f.x-1)*12.5,T=(6-f.y)*12.5,ang=f.dx>0?0:f.dx<0?180:f.dy>0?-90:90;d.style.left=L+'%';d.style.top=T+'%';
        d.innerHTML=`<svg viewBox="0 0 120 120" style="transform:rotate(${ang}deg)"><defs><linearGradient id="rgcg" x1="0" x2="1"><stop offset="0" stop-color="#7fc4ff" stop-opacity=".2"/><stop offset=".6" stop-color="#cfe8ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M52 6 Q104 60 52 114 Q80 60 52 6 Z" fill="url(#rgcg)"/><path d="M58 22 Q92 60 58 98 Q76 60 58 22 Z" fill="#fff"/></svg>`;
        d.animate([{left:L+'%',top:T+'%',opacity:0},{opacity:1,offset:.12},{left:L+f.dx*100+'%',top:T-f.dy*100+'%',opacity:.9}],{duration:520,easing:'cubic-bezier(.3,.1,.6,1)',fill:'forwards'})}
      X.appendChild(d);setTimeout(()=>d.remove(),f.t=='hatch'?1900:f.t=='dgone'||f.t=='dkill'?1600:900)}}
}
function rgEvFx(S,ev){if(!ev)return;
  if(ev.kind=='atk'){RGS.fx.push({t:'slash',x:ev.x,y:ev.y});RGS.fx.push({t:'dmg',x:ev.x,y:ev.y,txt:ev.res=='counter'||ev.res=='counterk'?'반격':ev.res=='inv'?'무적':ev.res=='block'?'부적':ev.res=='rise'?'부활':ev.res=='dead'?'쓰러짐':'-1'})}
  if(ev.kind=='shot'){const[x,y]=ev.from,last=ev.cells[ev.cells.length-1]||[x,y],dx=last[0]-x,dy=last[1]-y;RGS.fx.push({t:'ray',x,y,len:Math.hypot(dx,dy)+.5,ang:Math.atan2(-dy,dx)*180/Math.PI});for(const h of ev.hits){const q=S.u.find(u=>u.id==h.id);if(q)RGS.fx.push({t:'dmg',x:q.x,y:q.y,txt:h.res=='inv'?'무적':h.res=='block'?'부적':h.res=='rise'?'부활':h.res=='dead'?'쓰러짐':'-1'})}}
  if(ev.kind=='wave'){const[bx,by]=ev.from,[dx,dy]=ev.dir;RGS.fx.push({t:'cres',x:bx,y:by,dx,dy});for(const[x,y]of ev.cells)RGS.fx.push({t:'wavec',x,y,delay:(Math.abs(x-bx)*Math.abs(dx)+Math.abs(y-by)*Math.abs(dy))*50});for(const h of ev.hits){const q=S.u.find(u=>u.id==h.id);if(q)RGS.fx.push({t:'dmg',x:q.x,y:q.y,delay:(Math.abs(q.x-bx)*Math.abs(dx)+Math.abs(q.y-by)*Math.abs(dy))*62,txt:h.res=='inv'?'무적':h.res=='block'?'부적':h.res=='rise'?'부활':h.res=='dead'?'쓰러짐':'-1'})}}
  if(ev.kind=='daim')RGS.fx.push({t:'daimfx',x:ev.x,y:ev.y,txt:'…'});
  if(ev.kind=='dash'){ev.cells.forEach(([x,y],i)=>RGS.fx.push({t:'dashc',x,y,delay:i*45}));if(ev.hit){const[x,y]=ev.to;RGS.fx.push({t:'dkill',x,y,delay:ev.cells.length*45,txt:'죽음'})}}
  if(ev.kind=='sent'){ev.cells.forEach(([x,y],i)=>RGS.fx.push({t:'dashc',x,y,delay:Math.max(Math.abs(x-ev.cx),Math.abs(y-ev.cy))*90}));if(ev.hit)RGS.fx.push({t:'dkill',x:ev.x,y:ev.y,delay:300,txt:'죽음'})}
  if(ev.kind=='dgone'){RGS.fx.push({t:'dgone',x:ev.x,y:ev.y});RGS.fx.push({t:'heal',x:ev.x,y:ev.y,delay:500,txt:'+444 마석'})}
  if(ev.kind=='aim'||ev.kind=='zaim')RGS.fx.push({t:'aimfx',x:ev.x,y:ev.y,txt:'조준'});
  if(ev.kind=='zshot'){RGS.fx.push({t:'zap',x:ev.x,y:ev.y});for(const h of ev.hits){const q=S.u.find(u=>u.id==h.id);if(q)RGS.fx.push({t:'dmg',x:q.x,y:q.y,txt:h.res=='inv'?'무적':h.res=='block'?'부적':h.res=='rise'?'부활':h.res=='dead'?'쓰러짐':'-1'})}}
  if(ev.kind=='stun'){const q=S.u.find(u=>u.id==ev.who);if(q)RGS.fx.push({t:'aimfx',x:q.x,y:q.y,txt:'마비'})}
  if(ev.flag)RGS.fx.push({t:'heal',x:ev.x,y:ev.y,txt:'…찰칵'});
  if(ev.chest){RGS.fx.push({t:'chestfx',x:ev.x,y:ev.y});RGS.fx.push({t:ev.chest.miss?'dmg':'heal',x:ev.x,y:ev.y,delay:700,txt:ev.chest.miss?'텅…':'!'});RGS.reveal=Date.now()+1100;setTimeout(()=>{draw();rgPaint()},1150)}
  if(ev.res=='counter'||ev.res=='counterk'){const q=S.u.find(u=>u.id==ev.who);if(q)RGS.fx.push({t:'heal',x:ev.to?ev.to[0]:q.x,y:ev.to?ev.to[1]:q.y,txt:'반격!'})}
  if(ev.ult||ev.kind=='rose')for(const f of ev.fx){const q=S.u.find(u=>u.id==f.id);if(q)RGS.fx.push({t:f.t=='fail'?'dmg':'heal',x:q.x,y:q.y,txt:{heal:'+1',rise:'부활',push:'밀려남',fail:'부활 실패'}[f.t]})}
  if(ev.ult&&!ev.fx.length){const q=S.u.find(u=>u.id==ev.who);if(q)RGS.fx.push({t:'heal',x:q.x,y:q.y,txt:RG.CH[ev.ult].un})}
}
/* 이전 모험의 재생·투표 흔적을 지움 */
function rgWipe(){RGS.ptk=(RGS.ptk||0)+1;Object.assign(RGS,{snap:null,lock:false,vote:null,upWait:null,upDone:null,reqDone:null,shop:0,shWait:0,swWait:0,exitNo:null,hs:null})}
const rgClone=S=>JSON.parse(JSON.stringify(S));
// 몬스터 턴: 한 마리씩 보여 주기 (건너뛸 수 없음)
function rgMonSnaps(S){const snaps=[],T=rgClone(S);rgMonTurn(T,ev=>snaps.push({S:rgClone(T),ev}));return{snaps,final:T}}
// 몬스터 차례 재생. 재생 중 새 상태가 오면 이전 재생은 그만두고, 오류가 나도 장면에 멈춰 있지 않게 항상 마지막 상태로 맞춤
async function rgPlay(snaps,final){const tk=RGS.ptk=(RGS.ptk||0)+1;RGS.lock=true;
  try{for(const s of snaps){await sleep(380);if(tk!=RGS.ptk)return;RGS.snap=s.S;try{rgEvFx(s.S,s.ev);draw();rgPaint()}catch(e){console.error(e)}await sleep(s.ev.kind=='aim'||s.ev.kind=='shot'||s.ev.kind=='wave'||s.ev.kind=='zaim'||s.ev.kind=='zshot'||s.ev.kind=='daim'||s.ev.kind=='sdecl'?800:s.ev.kind=='dash'||s.ev.kind=='dgone'||s.ev.kind=='sent'?1000:420);if(tk!=RGS.ptk)return}await sleep(200)}
  finally{if(tk==RGS.ptk){RGS.snap=null;RGS.S=final;RGS.lock=false;try{draw();rgPaint()}catch(e){console.error(e)}rgAfterView()}}}
async function rgTap(x,y){const S=RGS.S;if(RGS.lock||!S)return;const nq=rgAt(S,x,y);if(nq?.npc=='shop'){if(rgNearShop(S))rgShopOpen();else{RGS.note='상인 옆 칸으로 가야 말을 걸 수 있어요.';draw()}return}if(!RGS.mine.includes(S.turn))return;const slot=S.turn,ev=rgAct(S,slot,x,y);if(!ev)return;rgEvFx(S,ev);await rgAdvance(ev)}
async function rgUltGo(i){const S=RGS.S;if(RGS.lock||!S)return;const ev=rgUlt(S,i);if(!ev)return;rgEvFx(S,ev);draw();rgPaint();rgPush({ev})}
async function rgWaitGo(i){const S=RGS.S;if(RGS.lock||!S)return;if(!rgWait(S,i))return;await rgAdvance()}
async function rgAdvance(ev){const S=RGS.S;draw();rgPaint();
  if(S.turn==2&&S.phase=='play'){RGS.lock=true;const tk0=RGS.ptk||0;await sleep(250);if(RGS.S!==S||(RGS.ptk||0)!=tk0)return;const{snaps,final}=rgMonSnaps(S);rgPush({snaps,final});await rgPlay(snaps,final)}
  else{rgPush(ev?{ev}:{});rgAfterView()}}
function rgGiveGo(to){const S=RGS.S;if(!S||!S.explore||RGS.lock)return;rgGive(S,to);rgPush({});draw()}
function rgVoteGo(v){const S=RGS.S;if(!S||!RGS.code)return;RGS.vote={fl:S.fl,v};rgSend({u:{[RGS.host?'pw':'pb']:S.fl+':'+v}});draw()}
function rgHatchFx(S){if(S&&S.hatch&&RGS.hs!==S.fl+':'+S.cleared){RGS.hs=S.fl+':'+S.cleared;RGS.fx.push({t:'hatch',x:0,y:7,txt:'🥚 드래곤 알 부화!'})}}
function rgNextGo(ch){const S=RGS.S;if(!S||!S.explore||RGS.lock||!rgOnExit(S))return;
  if(RGS.code&&!RGS.solo&&!RGS.host){RGS.upWait=S.fl;rgSend({u:{pb:'up:'+S.fl+':'+ch}});draw();return}
  if(!rgNext(S,ch))return;RGS.upWait=null;RGS.shop=0;RGS.note='';for(const k in RGPOS)delete RGPOS[k];rgHatchFx(S);draw();rgPaint();rgPush({});rgAfterView()}
function rgAfterView(){const S=RGS.S;if(S&&(S.phase=='over'||S.phase=='win'))rgFinish();if(S&&S.phase=='play'&&S.turn==2&&!RGS.lock&&!RGS.snap&&(!RGS.code||RGS.solo||RGS.host))rgAdvance()}
// 보상: 런이 끝날 때 한 번
async function rgFinish(){if(RGS.paid||RGS.paying)return;const S=RGS.S;if(user.beta){if(!RGS.dexed){RGS.dexed=1;rgDexLocal(S.dex)}return}RGS.paying=1;
  try{const r=await api({a:'rogueend',ticket:RGS.ticket,cleared:S.cleared,zenon:S.zwin?1:0,death:S.dwin?1:0,dex:S.dex});RGS.paid=r.reward||{gold:0};if(r.user)user=r.user}catch{RGS.paid={gold:0}}draw();rgPaint()}
async function rgTicket(){if(user.beta)return;try{const r=await api({a:'roguestart'});RGS.ticket=r.ticket||null}catch{RGS.ticket=null}}
async function rgStart(){if(!RGS.pick[0]||!RGS.pick[1])return;rgWipe();RGS.S=rgNew(RGS.pick,rgRunePair());RGS.rp=null;RGS.dexed=0;RGS.mine=[0,1];RGS.view='battle';RGS.code=null;RGS.paid=null;RGS.paying=0;for(const k in RGPOS)delete RGPOS[k];rgTicket();draw();rgPaint();window.scrollTo?.(0,0)}
function rgStartAt(f){if(!user.beta)return;rgStart();const S=RGS.S;if(!S)return;if(f=='d'){S.fl=4;S.cleared=5;S.dmet=1;rgDeathFloor(S,0);draw();rgPaint();return}if(f=='z'){S.fl=4;S.cleared=5;S.prison=true}else{S.fl=f-1;S.cleared=f-1}rgFloor(S);draw();rgPaint()} // 베타 전용: 보스 층으로 바로
// 이미 고른 모험가를 다시 누르면 취소 (그 원이 선택됨)
function rgPick(k){if(!rgOwn(k))return;RGS.rp=null;
  if(RGS.view=='room'){const i=RGS.host?0:1;if(RGS.pick[1-i]==k)return;RGS.pick[i]=RGS.pick[i]==k?null:k;rgSendPick();draw();return}
  const at=RGS.pick.indexOf(k);if(at>=0){RGS.pick[at]=null;RGS.sel=at;draw();return}
  RGS.pick[RGS.sel]=k;if(!RGS.pick[1-RGS.sel])RGS.sel=1-RGS.sel;draw()}
function rgQuit(){const S=RGS.S;if(!S||S.phase!='play'){rgLeave();return}if(!confirm('모험을 포기할까요? 지금까지 깬 층의 보상을 받아요.'))return;RGS.ptk=(RGS.ptk||0)+1;RGS.snap=null;RGS.lock=false;S.phase='over';rgPush({});draw();rgPaint();rgFinish()}

/* ---- 사설방 (2명) ---- */
async function rgRoom(a){const key=String(RGS.key||'').trim();if(!key){RGS.note='비밀번호를 입력해 주세요.';return draw()}busy=1;draw();
  try{const r=await api({a,key,game:'rogue'});if(r.err)RGS.note=r.err;else{RGS.code=r.code;RGS.host=a=='create';RGS.ver=0;RGS.n=0;RGS.pick=[null,null];RGS.view='room';RGS.room={};RGS.solo=false;RGS.note='';rgSend({})}}catch{RGS.note='서버에 연결하지 못했어요.'}busy=0;draw()}
async function rgSend(m){const c=RGS.code;if(!c)return;try{const r=await api({a:'sync',code:c,...m});if(c==RGS.code)rgOnRoom(r)}catch{}}
function rgPush(x){if(!RGS.code)return;RGS.n++;const g={n:RGS.n,phase:RGS.S.phase=='over'||RGS.S.phase=='win'?'end':'play',S:x.final?null:RGS.S,...x};rgSend({u:{g:JSON.stringify(g)}})}
function rgOnRoom(r){if(!RGS.code)return;if(r.gone){RGS.code=null;if(RGS.view=='room'){RGS.view='hub';RGS.note='방이 사라졌어요.'}else RGS.solo=true;return draw()}
  if(r.v!=null&&r.v<RGS.ver)return;if(r.v!=null)RGS.ver=r.v;RGS.room=r;
  if(r.left||r.closed||r.idle>30){if(RGS.view=='battle'&&!RGS.solo){RGS.solo=true;RGS.soloIdle=!(r.left||r.closed);RGS.mine=[0,1];draw();rgPaint()}if(RGS.view=='room'&&r.left){RGS.note='동료가 나갔어요.'}}
  else if(RGS.solo&&RGS.soloIdle&&RGS.view=='battle'&&r.idle<8){RGS.solo=false;RGS.soloIdle=false;RGS.mine=[RGS.host?0:1];if(RGS.S&&!RGS.lock)rgPush({})} // 동료가 돌아오면 다시 각자 조작
  if(RGS.view=='room'){const sp=x=>typeof x=='string'&&!x.includes(':')?x.split('|'):[null,''];const a=sp(r.pw),b=sp(r.pb);RGS.pick=[a[0]||null,b[0]||null];RGS.prunes=[(a[1]||'').split(',').filter(Boolean),(b[1]||'').split(',').filter(Boolean)]}
  if(RGS.view=='battle'&&RGS.host&&!RGS.solo&&RGS.S?.explore&&typeof r.pb=='string'&&/^(buy|swap):/.test(r.pb)&&r.pb.split(':')[1]==RGS.S.fl&&RGS.reqDone!==r.pb&&!RGS.lock){RGS.reqDone=r.pb;const a=r.pb.split(':');if(a[0]=='buy'){const S=RGS.S;if(rgBuy(S,a[3],+a[4],+a[5])=='ok')rgPush({})}else{rgSwap(RGS.S,+a[3]);rgPush({})}draw();rgPaint()}
  if(RGS.view=='battle'&&RGS.host&&!RGS.solo&&RGS.S?.explore&&typeof r.pb=='string'&&r.pb.startsWith('up:'+RGS.S.fl+':')&&RGS.upDone!==r.pb&&!RGS.lock){RGS.upDone=r.pb;rgNextGo(r.pb.split(':')[2])}
  if(RGS.view=='battle'&&RGS.host&&!RGS.solo&&RGS.S?.explore&&RGS.S.drop&&!RGS.S.drop.done&&!RGS.lock){const S=RGS.S,v=[r.pw,r.pb].map(x=>typeof x=='string'&&x.startsWith(S.fl+':')?x.split(':')[1]:null);if(v[0]&&v[1]){rgGive(S,rgVote(S,v));rgPush({})}}
  if(r.g){const g=JSON.parse(r.g);if(g.n>RGS.n){RGS.n=g.n;
    if(RGS.view=='room'){rgWipe();RGS.view='battle';RGS.mine=[RGS.host?0:1];RGS.paid=null;RGS.paying=0;RGS.dexed=0;RGS.rp=null;for(const k in RGPOS)delete RGPOS[k];rgTicket();window.scrollTo?.(0,0)}
    if(g.snaps){rgPlay(g.snaps,g.final)}else if(g.S){if(RGS.snap||RGS.lock&&RGS.ptk){RGS.ptk++;RGS.snap=null;RGS.lock=false}RGS.shWait=0;RGS.swWait=0;if(RGS.S&&(g.S.fl!=RGS.S.fl||g.S.prison!=RGS.S.prison||!!g.S.death!=!!RGS.S.death)){for(const k in RGPOS)delete RGPOS[k];RGS.note='';RGS.upWait=null;RGS.shop=0}RGS.S=g.S;rgHatchFx(g.S);if(g.ev)rgEvFx(g.S,g.ev);draw();rgPaint();rgAfterView()}}}
  draw();rgPaint()}
function rgStartMulti(){if(!RGS.host||!RGS.pick[0]||!RGS.pick[1]||RGS.pick[0]==RGS.pick[1])return;rgWipe();RGS.S=rgNew(RGS.pick,RGS.prunes||[[],[]]);RGS.view='battle';RGS.mine=[0];RGS.rp=null;RGS.dexed=0;RGS.paid=null;RGS.paying=0;for(const k in RGPOS)delete RGPOS[k];rgTicket();rgPush({});draw();rgPaint();window.scrollTo?.(0,0)}
async function rgLeave(){const c=RGS.code;RGS.code=null;if(c)try{await api({a:'leave',code:c})}catch{}rgWipe();RGS.view='hub';RGS.S=null;RGS.snap=null;RGS.lock=false;RGS.solo=false;if(user&&!user.beta)refresh();draw()}
(async()=>{for(;;){const c=RGS.code;if(!c){await sleep(300);continue}try{const r=await api({a:'wait',code:c,since:RGS.ver});if(c==RGS.code)rgOnRoom(r)}catch{await sleep(1000)}}})();
// 밖으로 여는 문: 체스 본체가 부르는 것(rgOpen·rgView·rgPaint·rgBgm) + 던전 버튼이 부르는 것 + 상태(RGS)
Object.assign(window,{RGS,rgShopOpen,rgBuyGo,rgSwapGo,rgOpen,rgView,rgPaint,rgBgm,rgBgmToggle,rgGiveGo,rgLeave,rgNextGo,rgPick,rgQuit,rgRoom,rgRuneBuy,rgRuneTog,rgStart,rgStartAt,rgStartMulti,rgTap,rgUltGo,rgVoteGo,rgWaitGo,rgXtalBuy});
window.RGX={RG,rgDeathFloor,rgDeath,rgGiveItem,rgBuy,rgSwap,rgStock,rgNearShop,rgNew,rgFloor,rgClear,rgP,rgActs,rgAct,rgWait,rgFirst,rgTurnStart,rgMonTurn,rgNext,rgGive,rgChest,rgOnExit,rgExitKind,rgPrisonReady,rgKey,rgRunePair,rgRunesOf,rgEq,rgPush,rgSend,rgAfter,rgHit,rgDo,rgLive,rgClone,rgDexAll,RG_EXIT}; // 시험용 (안쪽 함수 보기)
})(); // 던전 방 끝
