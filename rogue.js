/* 던전(로그라이크) 모드 — 체스 본체(index.html) 뒤에 불러옴. 체스 쪽 함수(draw, api, art, sleep 등)를 그대로 씀 */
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
    5:{n:'제논',hp:15,sh:5,ai:'zenon',d:'대각선은 조준 후 원거리 사격, 직선은 돌진. 주변 5×5 테두리의 마비 블럭 안에 있으면 1턴 쉼'},
  },
  DROP:.3, // 층을 깼을 때 아이템이 뜰 확률
  RW:{R:49,SR:30,SSR:15,UR:5,LR:1}, // 뜬 아이템의 등급 확률 (같은 등급 안에서는 균등)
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
  REWARD:c=>c>=19?{gold:1800,dia:100}:c>=15?{gold:1000,dia:100}:c>=10?{gold:500}:c>=5?{gold:300}:{gold:0},
};
const RGD={diag:[[1,1],[1,-1],[-1,1],[-1,-1]],line:[[1,0],[-1,0],[0,1],[0,-1]],jump:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]};
RGD.all=[...RGD.diag,...RGD.line];
const rgIn=(x,y)=>x>=0&&x<8&&y>=0&&y<8;
const rgAt=(S,x,y)=>S.u.find(q=>!q.dead&&q.x==x&&q.y==y);
const rgSgn=v=>v>0?1:v<0?-1:0;
let rgRand=Math.random;
const rgR=n=>Math.floor(rgRand()*n);

// 새 런: picks = [왼쪽 캐릭터 키, 오른쪽 캐릭터 키]
function rgNew(picks){
  const S={fl:0,cleared:0,ply:0,turn:0,phase:'play',u:[],aim:null,bossStep:0,nid:1};
  picks.forEach((k,i)=>{const c=RG.CH[k];S.u.push({id:S.nid++,side:'p',slot:i,k,t:c.t,x:3+i,y:0,hp:c.hp,mhp:c.hp,sh:c.sh,msh:c.sh,g:0,dead:false,item:null,tc:0,skip:false})});
  rgFloor(S);return S;
}
// 층 시작: 플레이어 D1·E1, 쓰러진 캐릭터는 하트 1로 부활, 방패는 다시 채움
function rgFloor(S){
  const F=S.prison?{b:5}:RG.FL[S.fl];S.u=S.u.filter(q=>q.side=='p');S.aim=null;S.zaim=null;S.zrem=[];S.zoff=false;S.bossStep=0;S.mt=0;S.turn=0;S.phase='play';
  for(const p of S.u){p.x=3+p.slot;p.y=0;if(p.dead){p.dead=false;p.hp=1}p.sh=p.item=='shield'?Math.max(p.sh,p.msh):p.msh;p.inv=false;p.wide=0;p.skip=false;p.smoke=p.item=='smoke'?2:0;p.thunder=0;p.para=false;p.rose=0}S.drop=null;S.hatch=0
  const free=(noDE)=>{const c=[];for(let y=6;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y)&&!(noDE&&(x==3||x==4)))c.push([x,y]);return c};
  const put=(t,o,noDE)=>{const c=free(noDE);const[x,y]=c[rgR(c.length)];S.u.push({id:S.nid++,side:'m',t,x,y,dead:false,...o})};
  if(F.b){const B=RG.BOSS[F.b];put(F.b==1?'N':F.b==2?'K':F.b==4?'R':'Q',{boss:F.b,hp:B.hp,mhp:B.hp,sh:B.sh||0,msh:B.sh||0},true)}
  else{let n=F.m;for(let i=0;i<(F.q||0);i++){const Q=RG.MON.Q;put('Q',{hp:Q.hp,mhp:Q.hp,sh:0,elite:1},true);n--}
    for(let i=0;i<n;i++){const t='BRN'[rgR(3)];put(t,{hp:RG.MON[t].hp,mhp:RG.MON[t].hp,sh:0})}
    // 정전 열쇠를 가진 모험가가 있으면 퀸 방에 깃발 (6~8줄 무작위, 안 움직임·안 공격)
    if(F.q&&rgKey(S)){const c=[];for(let y=5;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y))c.push([x,y]);if(c.length){const[x,y]=c[rgR(c.length)];S.u.push({id:S.nid++,side:'m',t:'F',flag:1,x,y,hp:1,mhp:1,sh:0,dead:false})}}}
  // 드래곤 알: 들어오자마자 부화 (보스는 체력 절반, 깎는 양은 내림)
  for(const p of S.u.filter(q=>q.side=='p'&&q.item=='egg')){p.item=null;S.hatch++;
    for(const m of S.u.filter(q=>q.side=='m'&&!q.dead&&!q.flag)){if(m.boss)m.hp=Math.max(1,m.hp-Math.floor(m.hp/2));else if(m.elite)m.hp=1;else m.dead=true}}
  S.u=S.u.filter(q=>!(q.side=='m'&&q.dead));
  if(!rgLive(S)){rgClear(S);return}
  rgTurnStart(S);
  }
const rgP=(S,slot)=>S.u.find(q=>q.side=='p'&&q.slot==slot);
const rgLive=S=>S.u.some(q=>q.side=='m'&&!q.dead&&!q.flag); // 깃발은 안 부숴도 클리어
const rgKey=S=>S.u.some(q=>q.side=='p'&&q.item=='key');
const rgPrisonReady=S=>!S.prison&&!!S.zflag&&rgKey(S)&&[4,9,14].includes(S.fl);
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
  const out=[],P=q.side=='p',foe=o=>o&&o.side!=q.side;
  let mv,rng;
  if(P){const c=RG.CH[q.k];mv=c.mv;rng=c.rng+(q.item=='spear'?1:0)}
  else if(q.flag)return out;
  else if(q.boss==5)mv='zboss';
  else if(q.boss==1){mv=RG.MON[RG.BOSS[1].cyc[S.bossStep%3]].mv;rng=8}
  else if(q.boss==2||q.boss==4)return rgSnipeMoves(S,q);
  else if(q.boss==3){mv='all';rng=8}
  else{const m=RG.MON[q.t];mv=m.mv;rng=m.rng}
  const style=P?RG.CH[q.k].atk:'bounce';
  if(mv=='jump'){
    for(const[dx,dy]of RGD.jump){const x=q.x+dx,y=q.y+dy;if(!rgIn(x,y))continue;const o=rgAt(S,x,y);
      if(!o){out.push({kind:'move',x,y});continue}
      if(!foe(o))continue;
      // 착지 칸: 적 칸에서 ㄱ자의 긴 쪽 방향으로, 공격자가 온 쪽 1칸
      const lx=Math.abs(dx)==2?x-rgSgn(dx):x,ly=Math.abs(dy)==2?y-rgSgn(dy):y,blk=rgAt(S,lx,ly);
      if(blk&&blk!==q){if(P&&q.item=='spear')out.push({kind:'atk',x,y,tx:x,ty:y,to:[q.x,q.y]});continue} // 착지 칸이 막히면 공격 불가 (긴 창: 제자리 공격)
      const kill=rgWouldKill(o);
      out.push({kind:'atk',x,y,tx:x,ty:y,to:style=='land'||!kill?[lx,ly]:[x,y]});
    }
    return out;
  }
  const lanes=[];
  if(mv=='zen'){const c=RG.CH[q.k],sp=q.item=='spear'?1:0;for(const[dx,dy]of RGD.diag)lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null,rng:c.rng+sp,style:c.atk});for(const[dx,dy]of RGD.line)lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null,rng:c.rng2+sp,style:c.atk2})}
  else if(mv=='zboss'){for(const[dx,dy]of RGD.diag)lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null,rng:5,noAtk:1});for(const[dx,dy]of RGD.line)lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null,rng:6})} // 제논 보스: 대각선은 이동만 (사격은 따로)
  else for(const[dx,dy]of RGD[mv]){
    lanes.push({sx:q.x,sy:q.y,dx,dy,gate:null});
    if(P&&q.wide&&mv=='line'){const px=dy?1:0,py=dx?1:0;for(const s of[-1,1])lanes.push({sx:q.x+px*s,sy:q.y+py*s,dx,dy,gate:[q.x+px*s,q.y+py*s]})}
  }
  for(const L of lanes){
    if(L.gate){const[gx,gy]=L.gate;if(!rgIn(gx,gy)||rgAt(S,gx,gy))continue}
    for(let k=1;k<=(L.rng||rng);k++){const x=L.sx+L.dx*k,y=L.sy+L.dy*k;if(!rgIn(x,y))break;const o=rgAt(S,x,y);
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
const rgWouldKill=o=>!rgSafe(o)&&o.item!='amulet'&&o.item!='feather'&&o.sh<=0&&o.hp<=1;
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
function rgHit(S,o,n=1){
  if(rgSafe(o))return'inv';
  if(o.side=='p'&&o.item=='amulet'){o.item=null;return'block'} // 낡은 부적: 1번 막고 사라짐
  for(let i=0;i<n;i++){if(o.sh>0){o.sh--;if(o.boss==5)rgZenShield(S,o)}else o.hp--}
  if(o.hp<=0&&o.side=='p'&&o.item=='feather'){o.item=null;o.hp=1;return'rise'} // 불사조 깃털
  if(o.hp<=0){o.hp=0;o.dead=true;return'dead'}return'hit';
}
// 제논 보스: 방패 1개 깨질 때마다 마비 블럭 2개 제거, 방패 0이면 블럭 사라지고 간수(나이트) 3마리
function rgZenShield(S,z){const left=RG_RING.map((_,i)=>i).filter(i=>!S.zrem.includes(i));for(let k=0;k<2&&left.length;k++)S.zrem.push(left.splice(rgR(left.length),1)[0]);
  if(z.sh<=0&&!S.zoff){S.zoff=true;const c=[];for(let y=4;y<8;y++)for(let x=0;x<8;x++)if(!rgAt(S,x,y))c.push([x,y]);for(let i=0;i<3&&c.length;i++){const[x,y]=c.splice(rgR(c.length),1)[0];S.u.push({id:S.nid++,side:'m',t:'N',x,y,hp:1,mhp:1,sh:0,dead:false,guard:1})}S.zguard=(S.zguard||0)+1}}
// 행동 실행 (애니메이션용 이벤트를 돌려줌)
function rgDo(S,q,a){
  const ev={who:q.id,from:[q.x,q.y],kind:a.kind,x:a.x,y:a.y};
  if(a.kind=='move'){q.x=a.x;q.y=a.y}
  else{const o=rgAt(S,a.tx,a.ty);ev.target=o.id;ev.res=rgHit(S,o);if(o.flag&&o.dead&&rgKey(S)){S.zflag=true;ev.flag=1}[q.x,q.y]=a.to;ev.to=[q.x,q.y]}
  return ev;
}

/* ---- 플레이어 턴 ---- */
const rgNeed=p=>(RG.CH[p.k].need||4)-(p.item=='horn'?1:0); // 기본 4칸(제논 7칸), 전투의 함성 -1
function rgUlt(S,slot){
  const p=rgP(S,slot);if(!p||p.dead||p.g<rgNeed(p)||S.turn!=slot||S.phase!='play')return null;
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
  const ev=rgDo(S,p,a);p.g=Math.min(RG.CH[p.k].need||4,p.g+1);S.ply++;S.acts=(S.acts||1)-1;
  if(S.acts>0&&!p.dead&&rgLive(S))return ev; // 남은 행동이 있으면 계속
  rgEndTurn(S,p);rgAfter(S,slot+1);return ev;
}
function rgWait(S,slot){const p=rgP(S,slot);if(!p||S.turn!=slot||S.phase!='play')return null;S.ply++;rgEndTurn(S,p);rgAfter(S,slot+1);return{who:p.id,kind:'wait'}}
function rgEndTurn(S,p){if(p.wide)p.wide--;if(p.item=='branch'&&S.dbl)p.skip=true;S.acts=0}
function rgAfter(S,next){
  if(!rgLive(S)){rgClear(S);return}
  if(S.u.every(q=>q.side!='p'||q.dead)){S.phase='over';return}
  S.turn=rgFirst(S,next);rgTurnStart(S);
}
function rgClear(S){if(S.prison){S.prison=false;S.fl++;S.zwin=true}S.cleared=S.fl+1;for(const p of S.u)if(p.side=='p'&&!p.dead&&p.item=='bandage'&&p.hp<p.mhp)p.hp++;S.u=S.u.filter(q=>!(q.side=='m'&&q.dead));if(S.fl>=RG.FL.length-1){S.phase='win';return}S.phase='clear';S.drop=rgRand()<RG.DROP?{id:rgRollItem(),done:false,to:-1}:null} // 층을 깨면 30% 확률로 아이템 등장
function rgRollItem(){const W=Object.entries(RG.RW),T=W.reduce((a,[,w])=>a+w,0);let r=rgRand()*T,g=W[0][0];for(const[k,w]of W){r-=w;if(r<0){g=k;break}}const L=Object.keys(RG.ITEM).filter(k=>RG.ITEM[k].r==g);return L[Math.floor(rgRand()*L.length)]||Object.keys(RG.ITEM)[0]}
// 아이템 주기: to = 0(왼쪽) / 1(오른쪽) / -1(거절). 이미 가진 아이템은 사라짐
function rgGive(S,to){const D=S.drop;if(!D||D.done)return;D.done=true;D.to=to;if(to>=0){const p=rgP(S,to);if(p)p.item=D.id}if(!rgKey(S))S.zflag=false} // 열쇠를 잃으면 감옥 조건도 사라짐
// 멀티: 둘의 선택(take/no)으로 받을 사람 정하기
function rgVote(S,v){const[a,b]=v,t0=a=='take',t1=b=='take';if(!t0&&!t1)return-1;if(t0&&!t1)return 0;if(t1&&!t0)return 1;
  const h0=!!rgP(S,0)?.item,h1=!!rgP(S,1)?.item;return h0&&!h1?1:0}
function rgNext(S){if(S.phase!='clear'||S.drop&&!S.drop.done)return;
  if(rgPrisonReady(S)){for(const p of S.u)if(p.side=='p'&&p.item=='key')p.item=null;S.zflag=false;S.prison=true;rgFloor(S);return} // 제논의 감옥: 입장 즉시 열쇠 제거
  S.fl++;rgFloor(S)}

/* ---- 몬스터 턴: 살아 있는 몬스터가 각자 1번씩 ---- */
const rgDist=(a,b)=>Math.max(Math.abs(a.x-b.x),Math.abs(a.y-b.y));
function rgMonTurn(S,on){
  const evs=[];if(S.turn!=2||S.phase!='play')return evs;
  S.mt=(S.mt||0)+1;S.cap=0; // 몬스터 차례 번호(층마다 1부터), 이번 차례 잡몹 공격 수
  const mons=S.u.filter(q=>q.side=='m'&&!q.dead).sort((a,b)=>(b.boss?1:0)-(a.boss?1:0)||a.y-b.y||a.x-b.x);
  for(const m of mons){if(m.dead||m.flag)continue;if(S.u.every(q=>q.side!='p'||q.dead))break;
    if(rgBlocks(S).thun.has(m.x+','+m.y)){const ev={who:m.id,kind:'stun'};evs.push(ev);if(on)on(ev);continue} // 뇌신: 마비 블럭 안
    const ev=rgMonOne(S,m);if(ev){evs.push(ev);if(on)on(ev);const rv=rgRose(S,ev,m);if(rv){evs.push(rv);if(on)on(rv)}}}
  S.bossStep++;const b1=S.u.find(q=>q.boss==1&&!q.dead);if(b1)b1.t=RG.BOSS[1].cyc[S.bossStep%3];
  S.u=S.u.filter(q=>!(q.side=='m'&&q.dead));
  if(S.u.every(q=>q.side!='p'||q.dead)){S.phase='over';return evs}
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
    p.tc=(p.tc||0)+1;if(p.item=='shield'&&p.tc%3==0&&p.sh<p.msh+3)p.sh++; // 최고의 방패: 아이템으로 얻는 방패는 최대 3개
    S.dbl=p.item=='wheel'||p.item=='branch';S.acts=S.dbl?2:1;return}
}
// 푸른 장미: 쓰러진 모험가가 층마다 10번까지 그 칸에서 하트 1로 부활. 그 칸의 적은 왔던 쪽으로 1칸 밀고, 못 밀면 무작위 빈칸에서 부활
function rgRose(S,ev,m){const fx=[];
  for(const a of S.u){if(a.side!='p'||!a.dead||a.item!='rose'||(a.rose||0)>=10)continue;a.rose=(a.rose||0)+1;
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
    const hits=[];for(const[x,y]of best.cells){const o=rgAt(S,x,y);if(o&&o.side=='p')hits.push({id:o.id,res:rgHit(S,o)})}
    return{who:m.id,kind:'wave',cells:best.cells,hits,from:[m.x,m.y],dir:[best.dx,best.dy]}}
  // 이동: 다음 턴 검기에 걸릴 모험가가 많은 칸으로
  let best=null,bv=-1e9;for(const a of rgSnipeMoves(S,m)){let v=0;for(const[dx,dy]of RGD.line){const c=rgBand({x:a.x,y:a.y},dx,dy);v=Math.max(v,ps.filter(p=>c.some(q=>q[0]==p.x&&q[1]==p.y)).length)}
    v=v*10-Math.min(...ps.map(p=>Math.max(Math.abs(a.x-p.x),Math.abs(a.y-p.y))))*.1+rgRand()*.3;if(v>bv){bv=v;best=a}}
  return best?rgDo(S,m,best):{who:m.id,kind:'wait'}}
// 제논 보스: 대각선 위 모험가를 조준 → 다음 턴 그 칸 사격 (관통 없음), 직선은 돌진(튕김)
function rgDiagSee(S,m,p){const dx=p.x-m.x,dy=p.y-m.y;if(Math.abs(dx)!=Math.abs(dy)||!dx||Math.abs(dx)>5)return false;for(let k=1;k<Math.abs(dx);k++)if(rgAt(S,m.x+rgSgn(dx)*k,m.y+rgSgn(dy)*k))return false;return true}
function rgZenon(S,m){
  if(S.zaim){const[x,y]=S.zaim,o=rgAt(S,x,y),hits=[];if(o&&o.side=='p')hits.push({id:o.id,res:rgHit(S,o)});S.zaim=null;return{who:m.id,kind:'zshot',x,y,hits,from:[m.x,m.y]}}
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
    for(const[x,y]of cells){const o=rgAt(S,x,y);if(o&&o.side=='p'){hits.push({id:o.id,res:rgHit(S,o)})}}
    const ev={who:m.id,kind:'shot',cells,hits,from:[m.x,m.y]};S.aim=null;return ev}
  const ps=S.u.filter(q=>q.side=='p'&&!q.dead&&!rgSafe(q)&&rgDist(q,m)<=2);
  if(ps.length){const t=ps.sort((a,b)=>(a.hp+a.sh)-(b.hp+b.sh))[0];S.aim=[t.x,t.y];return{who:m.id,kind:'aim',x:t.x,y:t.y,cells:rgRay(S,m,t.x,t.y)}}
  const moves=rgSnipeMoves(S,m),all=S.u.filter(q=>q.side=='p'&&!q.dead);if(!moves.length||!all.length)return null;
  let best=null,bs=1e9;for(const a of moves){const d=Math.min(...all.map(p=>Math.max(Math.abs(a.x-p.x),Math.abs(a.y-p.y))))+rgRand()*.5;if(d<bs){bs=d;best=a}}
  return rgDo(S,m,best);
}
//if(typeof module!='undefined')module.exports={rgBlocks,rgPrisonReady,rgGive,rgVote,rgFloor,RG,rgNew,rgActs,rgAct,rgUlt,rgWait,rgMonTurn,rgNext,rgP,rgAt,rgTurnStart,setRand:f=>{rgRand=f}};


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
const rgSrc=q=>q.side=='p'?(q.k=='zenon'?'ui/rgp_zenon.webp':RGIM[q.k]):q.flag?'ui/rgb_flag.webp':q.boss?`ui/rgb_boss${q.boss}.webp`:IM['b'+q.t];
const rgIll=(k,face)=>`ui/rg_${k}${face?'_f':''}.webp`;
const rgOwn=k=>{const L=RG.CH[k]?.lock;return!L||!!user?.beta||user?.role=='gm'||(user?.chars||[]).map(Number).includes(L)};
const rgBossOf=S=>S.prison?5:RG.FL[S.fl]?.b;

/* 던전 브금: 거점·전투 화면에서 반복 재생, 브금 끄기 설정을 따름 */
const RGM={a:null,on:false,fade:0,src:''};
// 층에 맞는 곡: 보스 층(5·10·15·20)은 전용 브금, 나머지는 던전 브금
const RG_BOSS_BGM={1:'rg_jester.mp3?v=2',2:'rg_sniper.mp3',3:'rg_queen.mp3',4:'rg_hero.mp3',5:'rg_zenon.mp3'}; // 보스별 전용 브금
function rgTrack(){const S=RGS.S,b=RGS.view=='battle'&&S&&S.phase=='play'&&rgBossOf(S);return RG_BOSS_BGM[b]||'dungeon.mp3'}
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
function rgOpen(){RGS={...RGS,view:'hub',pick:[null,null],sel:0,S:null,mine:[0,1],lock:false,code:null,fx:[],note:'',paid:null,solo:false};scr='rg';msg='';draw()}
function rgHearts(q){return`<span class="rghp">${'<i class="h"></i>'.repeat(Math.max(0,q.hp))}${'<i class="h e"></i>'.repeat(Math.max(0,(q.mhp||0)-q.hp))}${q.sh?'<i class="s"></i>'.repeat(q.sh):''}</span>`}
function rgCard(k){const c=RG.CH[k],mv={diag:`비숍처럼 대각선, 최대 ${c.rng}칸`,line:`룩처럼 직선, 최대 ${c.rng}칸`,jump:'나이트처럼 이동',zen:`대각선 최대 ${c.rng}칸 · 직선 최대 ${c.rng2}칸`}[c.mv],atk=c.mv=='zen'?'대각선은 제자리 원거리 공격, 직선은 기사처럼 공격':{stay:'항상 제자리에서 공격',push2:'쓰러뜨리면 그 칸으로, 못 쓰러뜨리면 최대 2칸 밀려남',land:'공격 후 적 바로 옆 칸에 착지'}[c.atk];
  const taken=RGS.pick.includes(k),mine=RGS.view=='room'?RGS.pick[RGS.host?0:1]==k:RGS.pick[RGS.sel]==k;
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
function rgHall(inner,cl=''){return`<div class="rg ${cl}"><div class="rgfog"></div><div class="rgtorch l"></div><div class="rgtorch r"></div>${inner}</div>`}
function rgView(){
  if(RGS.view=='hub')return rgHall(`<div class="rghd"><button class="gsbk" onclick="go('start')" aria-label="뒤로">‹</button><h1>던전</h1>${rgSnd()}</div><p class="rgsub">모험가 둘이 깊은 던전에 도전해요. 5층마다 보스가 기다려요.</p>
    <div class="rgstage">${rgCircle(0,'왼쪽 · 먼저 행동')}${rgCircle(1,'오른쪽 · 다음 행동')}</div><p class="rgsub">원을 누르고 아래에서 모험가를 골라요.</p>
    <div class="rgcards">${RG.ORDER.filter(rgOwn).map(rgCard).join('')}</div>
    <div class="menu">${btn('던전으로 내려가기 (싱글)','rgStart()',!RGS.pick[0]||!RGS.pick[1]||busy)}</div>
    ${user.beta?`<h2 class="rgh2">베타 · 보스 바로 가기</h2><div class="rgwarp">${[5,10,15,20].map(f=>btn(f+'층',`rgStartAt(${f})`,!RGS.pick[0]||!RGS.pick[1])).join('')}${btn('감옥',"rgStartAt('z')",!RGS.pick[0]||!RGS.pick[1])}</div>`:''}
    <h2 class="rgh2">함께하기 (사설방)</h2>${user.beta?'<p class="rgsub">베타 계정은 싱글만 할 수 있어요.</p>':`<div class="menu"><input id="rgkey" maxlength="12" placeholder="비밀번호 1~12자리" value="${attr(RGS.key)}" oninput="RGS.key=this.value"><div class="row">${btn('방 만들기',"rgRoom('create')",busy)}${btn('방 들어가기',"rgRoom('join')",busy)}</div></div>`}
    <p class="rgsub">${RGS.note||'깬 층에 따라 보상: 5층 300골드 · 10층 500골드 · 15층 1000골드 + 100다이아 · 20층에 닿으면 모두 합산'}</p>`);
  if(RGS.view=='room'){const r=RGS.room||{},both=RGS.pick[0]&&RGS.pick[1];return rgHall(`<div class="rghd"><button class="gsbk" onclick="rgLeave()" aria-label="나가기">‹</button><h1>사설방</h1>${rgSnd()}</div><p class="rgsub">비밀번호 <b>${attr(RGS.key)}</b> · ${r.joined?'동료가 들어왔어요':'동료를 기다리는 중'}</p>
    <div class="rgstage">${rgCircle(0,'방장')}${rgCircle(1,'들어온 사람')}</div><p class="rgsub">내 자리: ${RGS.host?'왼쪽':'오른쪽'} · 같은 모험가는 고를 수 없어요.</p>
    <div class="rgcards">${RG.ORDER.filter(rgOwn).map(rgCard).join('')}</div>
    <div class="menu">${RGS.host?btn(both?'던전으로 내려가기':'두 자리가 다 차야 시작해요','rgStartMulti()',!both||!r.joined||busy):'<p class="rgsub">방장이 시작하면 내려가요.</p>'}</div>`)}
  const S=RGS.snap||RGS.S;if(!S)return'';
  const cur=S.turn<2?rgP(S,S.turn):null,myTurn=cur&&!RGS.lock&&RGS.mine.includes(S.turn)&&S.phase=='play'&&!RGS.snap;
  const BL=rgBlocks(S),zp=S.zaim?(()=>{const z=S.u.find(q=>q.boss==5);if(!z)return new Set();const r=new Set();const dx=Math.sign(S.zaim[0]-z.x),dy=Math.sign(S.zaim[1]-z.y);for(let k=1;k<=Math.abs(S.zaim[0]-z.x);k++)r.add((z.x+dx*k)+','+(z.y+dy*k));return r})():new Set();
  const acts=myTurn?rgActs(S,cur):[],aim=new Set((S.aim?rgRay(S,S.u.find(q=>q.boss==2)||{x:0,y:0},S.aim[0],S.aim[1]):[]).map(c=>c[0]+','+c[1]));
  let cells='';for(let y=7;y>=0;y--)for(let x=0;x<8;x++){const a=acts.find(v=>v.x==x&&v.y==y),k=x+','+y;
    cells+=`<b class="rgc ${(x+y)%2?'l':'d'} ${a?a.kind=='atk'?'atk':'mv':''} ${aim.has(k)||zp.has(k)?'aim':''} ${S.aim&&S.aim[0]==x&&S.aim[1]==y||S.zaim&&S.zaim[0]==x&&S.zaim[1]==y?'aimc':''} ${BL.para.has(k)?'para':''} ${BL.thun.has(k)?'thun':''}" ${a?`onclick="rgTap(${x},${y})"`:''}></b>`}
  const F=S.prison?{b:5}:RG.FL[S.fl],turnTxt=S.phase!='play'?'':S.turn==2?'몬스터 차례':`${RG.CH[cur.k].n} 차례${RGS.mine.includes(S.turn)?'':' (동료)'}`;
  const panel=i=>{const p=rgP(S,i);if(!p)return'<div></div>';const c=RG.CH[p.k],can=myTurn&&S.turn==i&&p.g>=rgNeed(p)&&!p.dead;
    return`<div class="rgpn ${S.turn==i&&S.phase=='play'?'now':''} ${p.dead?'dead':''}"><img class="rgface" src="${rgIll(p.k,1)}" alt=""><div><b>${c.n}</b>${p.dead?' <small>쓰러짐</small>':''}<br>${rgHearts(p)}${p.inv?' <small class="rgst">무적</small>':''}${p.smoke>0&&S.phase=='play'?` <small class="rgst">연막 ${p.smoke}</small>`:''}${p.wide?` <small class="rgst">돌격 ${p.wide}</small>`:''}${p.item=='rose'?` <small class="rgst">장미 ${10-(p.rose||0)}</small>`:''}${p.skip?' <small class="rgst">다음 차례 쉼</small>':''}${S.turn==i&&S.acts>1&&S.phase=='play'?' <small class="rgst">행동 2번</small>':''}${p.item?`<br><small class="rgit r${RG.ITEM[p.item].r}" title="${RG.ITEM[p.item].d}" onclick="RGS.note='${RG.ITEM[p.item].n}: ${RG.ITEM[p.item].d}';draw()"><i class="ic">${rgIc(p.item)}</i> ${RG.ITEM[p.item].n}</small>`:''}<div class="rgg">${[...Array(rgNeed(p)).keys()].map(j=>`<i class="${j<p.g?'f':''}"></i>`).join('')}</div>
      <div class="row">${btn(c.un,`rgUltGo(${i})`,!can,'rgult')}${myTurn&&S.turn==i?btn('대기',`rgWaitGo(${i})`,false,'rgwait'):''}</div></div></div>`};
  let ov='';
  if(S.phase=='clear'){const D=S.drop,I=D&&RG.ITEM[D.id],nm=i=>RG.CH[rgP(S,i).k].n,local=!RGS.code||RGS.solo;let pick='';
    if(I&&!D.done){if(local)pick=`<div class="row">${btn('거절','rgGiveGo(-1)',RGS.lock)}${btn('1 · '+nm(0),'rgGiveGo(0)',RGS.lock)}${btn('2 · '+nm(1),'rgGiveGo(1)',RGS.lock)}</div>`;
      else pick=RGS.vote?.fl===S.fl?`<p>${RGS.vote.v=='take'?'줍기':'거절'}를 골랐어요. 동료를 기다리는 중…</p>`:`<div class="row">${btn('거절',"rgVoteGo('no')")}${btn('줍기',"rgVoteGo('take')")}</div>`}
    else if(I)pick=`<p>${D.to>=0?`<b>${nm(D.to)}</b>이(가) ${I.n}을(를) 얻었어요.`:'아이템을 두고 가요.'}</p>`;
    ov=`<div class="rgov"><h2>${S.cleared}층 돌파</h2>${I?`<div class="rgitem r${I.r}"><i>${rgIc(D.id)}</i><div><b>${I.n}</b> <em>${I.r}</em><p>${I.d}</p>${I.fl?`<p class="rgfl">${I.fl}</p>`:''}</div></div>${pick}`:''}<p>${rgPrisonReady(S)?'다음은 … 어딘가에서 사슬 소리가 들린다':`다음은 ${S.fl+2}층 · ${RG_FLN({fl:S.fl+1})}`}</p>${!rgPrisonReady(S)&&RG.FL[S.fl+1]?.b?`<p class="rgboss">${RG.BOSS[RG.FL[S.fl+1].b].d}</p>`:''}${RGS.snap||D&&!D.done?'':local||RGS.host?btn('다음 층으로','rgNextGo()',RGS.lock):'<p>방장이 다음 층으로 내려가요.</p>'}</div>`}
  if(S.phase=='over'||S.phase=='win'){const R=RG.REWARD(S.cleared);ov=`<div class="rgov ${S.phase}"><h2>${S.phase=='win'?'던전 정복':'모험 실패'}</h2><p>${S.cleared}층까지 돌파</p><p>${user.beta?'베타 계정은 보상이 없어요':RGS.paid?`보상: ${RGS.paid.gold?RGS.paid.gold+'골드':'없음'}${RGS.paid.dia?' + '+RGS.paid.dia+'다이아':''}${RGS.paid.hero?'<br><b class="rghero">새 캐릭터 획득: 용사</b>':''}${RGS.paid.zenon?'<br><b class="rghero">새 모험가 해금: 제논</b>':''}`:R.gold?'보상 받는 중…':'5층부터 보상이 있어요'}</p>${btn('거점으로','rgLeave()')}</div>`}
  return rgHall(`<div class="rgtop"><button class="gsbk" onclick="rgQuit()" aria-label="포기">‹</button><b>${S.prison?'제논의 감옥':`${S.fl+1} / ${RG.FL.length}층`}</b><span>${F.b?'👑 '+RG.BOSS[F.b].n:RG_FLN(S)}</span><i>${turnTxt}</i>${rgSnd()}</div>
    ${F.b&&S.phase=='play'?`<p class="rgboss">${RG.BOSS[F.b].d}</p>`:''}${RGS.solo?'<p class="rgsub">동료가 떠나서 혼자 두 모험가를 조작해요.</p>':''}${RGS.view=='battle'&&RGS.note?`<p class="rgsub">${RGS.note}</p>`:''}
    <div class="rgwrap ${S.prison?'zjail':''}"><div class="rgbd" id="rgbd">${cells}${S.prison?RG_PZ:''}<div id="rgu"></div><div id="rgfx"></div></div>${ov}</div><div class="rgpns">${panel(0)}${panel(1)}</div>`,S.prison?'zjail':'');
}
const RGPOS={};
function rgPaint(){
  if(scr!='rg')return;const L=$('#rgu');if(!L)return;const S=RGS.snap||RGS.S;if(!S)return;
  const live=new Set();
  for(const q of S.u){if(q.dead)continue;live.add(q.id);let el=L.querySelector(`[data-u="${q.id}"]`);
    const P=q.side=='p',src=rgSrc(q)||IM.bK,cls=`rgun ${P?'p':'m'} ${q.boss||q.flag?'boss':''} ${q.k=='zenon'?'zen':''} ${q.elite?'elite':''} ${q.inv?'inv':''} ${P&&S.turn==q.slot&&S.phase=='play'?'now':''}`;
    const html=`<img src="${src}" alt="">${q.boss==1?`<i class="rgform"><img src="${IM['w'+q.t]}" alt=""></i>`:''}<span class="rghp">${q.boss?`<em>${q.hp}/${q.mhp}</em>`:'<i class="h"></i>'.repeat(q.hp)+(q.sh?'<i class="s"></i>'.repeat(q.sh):'')}</span>`;
    const to=[q.x*12.5,(7-q.y)*12.5];
    if(!el){el=document.createElement('div');el.dataset.u=q.id;L.appendChild(el);const pv=RGPOS[q.id];el.style.left=(pv?pv[0]:to[0])+'%';el.style.top=(pv?pv[1]:to[1])+'%';el.offsetWidth}
    if(el.className!=cls)el.className=cls;if(el.dataset.h!=html){el.innerHTML=html;el.dataset.h=html}
    el.style.left=to[0]+'%';el.style.top=to[1]+'%';RGPOS[q.id]=to}
  for(const el of[...L.children])if(!live.has(+el.dataset.u)){const id=+el.dataset.u;el.classList.add('gone');setTimeout(()=>el.remove(),420);delete RGPOS[id];el.dataset.u='x'+id}
  const X=$('#rgfx');if(X&&RGS.fx.length){for(const f of RGS.fx.splice(0)){const d=document.createElement('div');d.className='rgfxe '+f.t;d.style.left=f.x*12.5+'%';d.style.top=(7-f.y)*12.5+'%';if(f.txt)d.textContent=f.txt;
      if(f.t=='ray'){d.style.left=(f.x+.5)*12.5+'%';d.style.top=(7.5-f.y)*12.5+'%';d.style.width=f.len*12.5+'%';d.style.transform=`rotate(${f.ang}deg)`}
      if(f.delay){d.style.animationDelay=f.delay+'ms';d.style.animationFillMode='both'}
      if(f.t=='cres'){const L=(f.x-1)*12.5,T=(6-f.y)*12.5,ang=f.dx>0?0:f.dx<0?180:f.dy>0?-90:90;d.style.left=L+'%';d.style.top=T+'%';
        d.innerHTML=`<svg viewBox="0 0 120 120" style="transform:rotate(${ang}deg)"><defs><linearGradient id="rgcg" x1="0" x2="1"><stop offset="0" stop-color="#7fc4ff" stop-opacity=".2"/><stop offset=".6" stop-color="#cfe8ff"/><stop offset="1" stop-color="#fff"/></linearGradient></defs><path d="M52 6 Q104 60 52 114 Q80 60 52 6 Z" fill="url(#rgcg)"/><path d="M58 22 Q92 60 58 98 Q76 60 58 22 Z" fill="#fff"/></svg>`;
        d.animate([{left:L+'%',top:T+'%',opacity:0},{opacity:1,offset:.12},{left:L+f.dx*100+'%',top:T-f.dy*100+'%',opacity:.9}],{duration:520,easing:'cubic-bezier(.3,.1,.6,1)',fill:'forwards'})}
      X.appendChild(d);setTimeout(()=>d.remove(),f.t=='hatch'?1900:900)}}
}
function rgEvFx(S,ev){if(!ev)return;
  if(ev.kind=='atk'){RGS.fx.push({t:'slash',x:ev.x,y:ev.y});RGS.fx.push({t:'dmg',x:ev.x,y:ev.y,txt:ev.res=='inv'?'무적':ev.res=='block'?'부적':ev.res=='rise'?'부활':ev.res=='dead'?'쓰러짐':'-1'})}
  if(ev.kind=='shot'){const[x,y]=ev.from,last=ev.cells[ev.cells.length-1]||[x,y],dx=last[0]-x,dy=last[1]-y;RGS.fx.push({t:'ray',x,y,len:Math.hypot(dx,dy)+.5,ang:Math.atan2(-dy,dx)*180/Math.PI});for(const h of ev.hits){const q=S.u.find(u=>u.id==h.id);if(q)RGS.fx.push({t:'dmg',x:q.x,y:q.y,txt:h.res=='inv'?'무적':h.res=='block'?'부적':h.res=='rise'?'부활':h.res=='dead'?'쓰러짐':'-1'})}}
  if(ev.kind=='wave'){const[bx,by]=ev.from,[dx,dy]=ev.dir;RGS.fx.push({t:'cres',x:bx,y:by,dx,dy});for(const[x,y]of ev.cells)RGS.fx.push({t:'wavec',x,y,delay:(Math.abs(x-bx)*Math.abs(dx)+Math.abs(y-by)*Math.abs(dy))*50});for(const h of ev.hits){const q=S.u.find(u=>u.id==h.id);if(q)RGS.fx.push({t:'dmg',x:q.x,y:q.y,delay:(Math.abs(q.x-bx)*Math.abs(dx)+Math.abs(q.y-by)*Math.abs(dy))*62,txt:h.res=='inv'?'무적':h.res=='block'?'부적':h.res=='rise'?'부활':h.res=='dead'?'쓰러짐':'-1'})}}
  if(ev.kind=='aim'||ev.kind=='zaim')RGS.fx.push({t:'aimfx',x:ev.x,y:ev.y,txt:'조준'});
  if(ev.kind=='zshot'){RGS.fx.push({t:'zap',x:ev.x,y:ev.y});for(const h of ev.hits){const q=S.u.find(u=>u.id==h.id);if(q)RGS.fx.push({t:'dmg',x:q.x,y:q.y,txt:h.res=='inv'?'무적':h.res=='block'?'부적':h.res=='rise'?'부활':h.res=='dead'?'쓰러짐':'-1'})}}
  if(ev.kind=='stun'){const q=S.u.find(u=>u.id==ev.who);if(q)RGS.fx.push({t:'aimfx',x:q.x,y:q.y,txt:'마비'})}
  if(ev.flag)RGS.fx.push({t:'heal',x:ev.x,y:ev.y,txt:'…찰칵'});
  if(ev.ult||ev.kind=='rose')for(const f of ev.fx){const q=S.u.find(u=>u.id==f.id);if(q)RGS.fx.push({t:f.t=='fail'?'dmg':'heal',x:q.x,y:q.y,txt:{heal:'+1',rise:'부활',push:'밀려남',fail:'부활 실패'}[f.t]})}
  if(ev.ult&&!ev.fx.length){const q=S.u.find(u=>u.id==ev.who);if(q)RGS.fx.push({t:'heal',x:q.x,y:q.y,txt:RG.CH[ev.ult].un})}
}
const rgClone=S=>JSON.parse(JSON.stringify(S));
// 몬스터 턴: 한 마리씩 보여 주기 (건너뛸 수 없음)
function rgMonSnaps(S){const snaps=[],T=rgClone(S);rgMonTurn(T,ev=>snaps.push({S:rgClone(T),ev}));return{snaps,final:T}}
// 몬스터 차례 재생. 재생 중 새 상태가 오면 이전 재생은 그만두고, 오류가 나도 장면에 멈춰 있지 않게 항상 마지막 상태로 맞춤
async function rgPlay(snaps,final){const tk=RGS.ptk=(RGS.ptk||0)+1;RGS.lock=true;
  try{for(const s of snaps){await sleep(380);if(tk!=RGS.ptk)return;RGS.snap=s.S;try{rgEvFx(s.S,s.ev);draw();rgPaint()}catch(e){console.error(e)}await sleep(s.ev.kind=='aim'||s.ev.kind=='shot'||s.ev.kind=='wave'||s.ev.kind=='zaim'||s.ev.kind=='zshot'?700:420);if(tk!=RGS.ptk)return}await sleep(200)}
  finally{if(tk==RGS.ptk){RGS.snap=null;RGS.S=final;RGS.lock=false;try{draw();rgPaint()}catch(e){console.error(e)}rgAfterView()}}}
async function rgTap(x,y){const S=RGS.S;if(RGS.lock||!S||!RGS.mine.includes(S.turn))return;const slot=S.turn,ev=rgAct(S,slot,x,y);if(!ev)return;rgEvFx(S,ev);await rgAdvance()}
async function rgUltGo(i){const S=RGS.S;if(RGS.lock||!S)return;const ev=rgUlt(S,i);if(!ev)return;rgEvFx(S,ev);draw();rgPaint();rgPush({ev})}
async function rgWaitGo(i){const S=RGS.S;if(RGS.lock||!S)return;if(!rgWait(S,i))return;await rgAdvance()}
async function rgAdvance(){const S=RGS.S;draw();rgPaint();
  if(S.turn==2&&S.phase=='play'){RGS.lock=true;await sleep(250);const{snaps,final}=rgMonSnaps(S);rgPush({snaps,final});await rgPlay(snaps,final)}
  else{rgPush({});rgAfterView()}}
function rgGiveGo(to){const S=RGS.S;if(!S||S.phase!='clear'||RGS.lock)return;rgGive(S,to);rgPush({});draw()}
function rgVoteGo(v){const S=RGS.S;if(!S||!RGS.code)return;RGS.vote={fl:S.fl,v};rgSend({u:{[RGS.host?'pw':'pb']:S.fl+':'+v}});draw()}
function rgHatchFx(S){if(S&&S.hatch&&RGS.hs!==S.fl+':'+S.cleared){RGS.hs=S.fl+':'+S.cleared;RGS.fx.push({t:'hatch',x:0,y:7,txt:'🥚 드래곤 알 부화!'})}}
function rgNextGo(){const S=RGS.S;if(!S||S.phase!='clear'||RGS.lock||RGS.code&&!RGS.solo&&!RGS.host)return;rgNext(S);RGS.note='';for(const k in RGPOS)delete RGPOS[k];rgHatchFx(S);draw();rgPaint();rgPush({});rgAfterView()}
function rgAfterView(){const S=RGS.S;if(S&&(S.phase=='over'||S.phase=='win'))rgFinish();if(S&&S.phase=='play'&&S.turn==2&&!RGS.lock&&!RGS.snap&&(!RGS.code||RGS.solo||RGS.host))rgAdvance()}
// 보상: 런이 끝날 때 한 번
async function rgFinish(){if(RGS.paid||RGS.paying||user.beta)return;RGS.paying=1;const S=RGS.S;
  try{const r=await api({a:'rogueend',ticket:RGS.ticket,cleared:S.cleared,zenon:S.zwin?1:0});RGS.paid=r.reward||{gold:0};if(r.user)user=r.user}catch{RGS.paid={gold:0}}draw();rgPaint()}
async function rgTicket(){if(user.beta)return;try{const r=await api({a:'roguestart'});RGS.ticket=r.ticket||null}catch{RGS.ticket=null}}
async function rgStart(){if(!RGS.pick[0]||!RGS.pick[1])return;RGS.S=rgNew(RGS.pick);RGS.mine=[0,1];RGS.view='battle';RGS.code=null;RGS.paid=null;RGS.paying=0;for(const k in RGPOS)delete RGPOS[k];rgTicket();draw();rgPaint();window.scrollTo?.(0,0)}
function rgStartAt(f){if(!user.beta)return;rgStart();const S=RGS.S;if(!S)return;if(f=='z'){S.fl=4;S.cleared=5;S.prison=true}else{S.fl=f-1;S.cleared=f-1}rgFloor(S);draw();rgPaint()} // 베타 전용: 보스 층으로 바로
function rgPick(k){if(!rgOwn(k))return;
  if(RGS.view=='room'){const i=RGS.host?0:1;if(RGS.pick[1-i]==k)return;RGS.pick[i]=k;rgSend({u:{[RGS.host?'pw':'pb']:k}});draw();return}
  if(RGS.pick[1-RGS.sel]==k)return;RGS.pick[RGS.sel]=k;if(!RGS.pick[1-RGS.sel])RGS.sel=1-RGS.sel;draw()}
function rgQuit(){const S=RGS.S;if(!S||S.phase!='play'){rgLeave();return}if(!confirm('모험을 포기할까요? 지금까지 깬 층의 보상을 받아요.'))return;S.phase='over';rgPush({});draw();rgPaint();rgFinish()}

/* ---- 사설방 (2명) ---- */
async function rgRoom(a){const key=String(RGS.key||'').trim();if(!key){RGS.note='비밀번호를 입력해 주세요.';return draw()}busy=1;draw();
  try{const r=await api({a,key,game:'rogue'});if(r.err)RGS.note=r.err;else{RGS.code=r.code;RGS.host=a=='create';RGS.ver=0;RGS.n=0;RGS.pick=[null,null];RGS.view='room';RGS.room={};RGS.solo=false;RGS.note='';rgSend({})}}catch{RGS.note='서버에 연결하지 못했어요.'}busy=0;draw()}
async function rgSend(m){const c=RGS.code;if(!c)return;try{const r=await api({a:'sync',code:c,...m});if(c==RGS.code)rgOnRoom(r)}catch{}}
function rgPush(x){if(!RGS.code)return;RGS.n++;const g={n:RGS.n,phase:RGS.S.phase=='over'||RGS.S.phase=='win'?'end':'play',S:x.final?null:RGS.S,...x};rgSend({u:{g:JSON.stringify(g)}})}
function rgOnRoom(r){if(!RGS.code)return;if(r.gone){RGS.code=null;if(RGS.view=='room'){RGS.view='hub';RGS.note='방이 사라졌어요.'}else RGS.solo=true;return draw()}
  if(r.v!=null&&r.v<RGS.ver)return;if(r.v!=null)RGS.ver=r.v;RGS.room=r;
  if(r.left||r.closed||r.idle>30){if(RGS.view=='battle'&&!RGS.solo){RGS.solo=true;RGS.soloIdle=!(r.left||r.closed);RGS.mine=[0,1];draw();rgPaint()}if(RGS.view=='room'&&r.left){RGS.note='동료가 나갔어요.'}}
  else if(RGS.solo&&RGS.soloIdle&&RGS.view=='battle'&&r.idle<8){RGS.solo=false;RGS.soloIdle=false;RGS.mine=[RGS.host?0:1];if(RGS.S&&!RGS.lock)rgPush({})} // 동료가 돌아오면 다시 각자 조작
  if(RGS.view=='room')RGS.pick=[r.pw||null,r.pb||null];
  if(RGS.view=='battle'&&RGS.host&&!RGS.solo&&RGS.S?.phase=='clear'&&RGS.S.drop&&!RGS.S.drop.done&&!RGS.lock){const S=RGS.S,v=[r.pw,r.pb].map(x=>typeof x=='string'&&x.startsWith(S.fl+':')?x.split(':')[1]:null);if(v[0]&&v[1]){rgGive(S,rgVote(S,v));rgPush({})}}
  if(r.g){const g=JSON.parse(r.g);if(g.n>RGS.n){RGS.n=g.n;
    if(RGS.view=='room'){RGS.view='battle';RGS.mine=[RGS.host?0:1];RGS.paid=null;RGS.paying=0;for(const k in RGPOS)delete RGPOS[k];rgTicket();window.scrollTo?.(0,0)}
    if(g.snaps){rgPlay(g.snaps,g.final)}else if(g.S){if(RGS.snap||RGS.lock&&RGS.ptk){RGS.ptk++;RGS.snap=null;RGS.lock=false}if(RGS.S&&g.S.fl!=RGS.S.fl){for(const k in RGPOS)delete RGPOS[k];RGS.note=''}RGS.S=g.S;rgHatchFx(g.S);if(g.ev)rgEvFx(g.S,g.ev);draw();rgPaint();rgAfterView()}}}
  draw();rgPaint()}
function rgStartMulti(){if(!RGS.host||!RGS.pick[0]||!RGS.pick[1]||RGS.pick[0]==RGS.pick[1])return;RGS.S=rgNew(RGS.pick);RGS.view='battle';RGS.mine=[0];RGS.paid=null;RGS.paying=0;for(const k in RGPOS)delete RGPOS[k];rgTicket();rgPush({});draw();rgPaint();window.scrollTo?.(0,0)}
async function rgLeave(){const c=RGS.code;RGS.code=null;if(c)try{await api({a:'leave',code:c})}catch{}RGS.view='hub';RGS.S=null;RGS.snap=null;RGS.lock=false;RGS.solo=false;if(user&&!user.beta)refresh();draw()}
(async()=>{for(;;){const c=RGS.code;if(!c){await sleep(300);continue}try{const r=await api({a:'wait',code:c,since:RGS.ver});if(c==RGS.code)rgOnRoom(r)}catch{await sleep(1000)}}})();
