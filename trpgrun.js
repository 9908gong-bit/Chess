// TRPG 마을 규칙: 골드·시간·가방·대장간·마탑·잡화점·의뢰. 화면은 trpgtown.js. 자동 시험(node)도 이 파일을 씀
(function(root,make){const T=make(typeof module!='undefined'&&module.exports?require('./trpgcore.js'):root.DQCORE);if(typeof module!='undefined'&&module.exports)module.exports=T;else root.DQRUN=T})(typeof window!='undefined'?window:this,K=>{
const{C,I,M,CHR,MAG,HER,FIGHT,POT,rnd,pick,shuf}=K;
const PRICE={up:500,cut:300,fuse:1500,rune:150,blank:150,cast:300,forget:100,wp:150},SELL=[20,80,250,1000,0],BUY=[60,200,650,0,0],WORK=['sword','spear','fist','bow','dagger'],TAKE=5,HOUR=4;
const GOODS={lo:10,mid:50,hi:100,cure:30,smoke:40,bell:200},GNAME={lo:'하급 포션',mid:'중급 포션',hi:'상급 포션',cure:'해독제',smoke:'연막탄',bell:'부활의 종'},GTEXT={lo:'4d만큼 회복',mid:'8d만큼 회복',hi:'20d만큼 회복',cure:'디버프 제거',smoke:'전투에서 도망침 (보스는 안 됨)',bell:'쓰러진 동료가 바로 일어남 (체력 절반)'};
const RNAME={fire:'불의 룬스톤',water:'물의 룬스톤',bolt:'번개의 룬스톤',dark:'어둠의 룬스톤',earth:'대지의 룬스톤',light:'빛의 룬스톤',wind:'바람의 룬스톤',ice:'얼음의 룬스톤',rain:'비의 룬',blank:'빈 룬스톤'};
/* 쓰러뜨린 몬스터에게서 빈 룬스톤에 담기는 힘. 게임에서는 안 알려 줌 */
const SOUL={flame:'fire',slime:'water',slimelet:'water',spirit:'bolt',golem:'earth',queen:'dark'};
/* 의뢰: 별마다 골드 범위. 이름 f는 전투 번호 */
const PAY={1:[10,30],2:[40,60],3:[100,200],4:[250,400],5:[500,900]};
const JOB=[['s1','길 잃은 슬라임','길 한가운데 슬라임이 앉아 비키질 않아요. 때리면 비킬까요?',1],['s2','코볼트 한 마리','감자를 훔쳐 가는데, 매번 같은 감자밭이에요.',1],['s3','창고의 박쥐','창고에 박쥐 두 마리가 살아요. 월세는 안 내요.',1],['s4','혼자 다니는 고블린','무리에서 쫓겨났는지 혼자 돌아다녀요.',1],
 ['gob1','숲길의 고블린','고블린들이 숲길을 막고 통행료를 달래요.',2],['wolf','늑대 무리','밤마다 양이 한 마리씩 줄어요.',2],['wood','숲의 정령','나무를 베려고만 하면 도끼가 사라져요.',2],['kob','코볼트 무리','코볼트들이 우물을 자기네 거라고 우겨요.',2],['bats','박쥐 떼','동굴 입구가 시끄러워 잠을 못 자요.',2],
 ['gob2','고블린 약탈대','상단이 또 털렸습니다. 이번엔 저울까지 가져갔어요.',3],['bone','해골과 불꽃','동굴에서 뼈 소리가 나고 불빛이 보여요.',3],['golem','바위 골렘','채석장 바위가 일꾼을 때렸다는데, 믿어지세요?',3]];
const KINGQ={f:'king',nm:'고블린킹 토벌',tx:'고블린들이 이상할 만큼 조직적으로 움직인다. 우두머리가 있다. 소굴의 위치는 확인됐다.',star:3,story:1},QUEENQ={f:'queen',nm:'동굴의 붉은 눈',tx:'동굴 깊은 곳에서 돌아온 사람이 없다. 마지막 목소리는 "빨갛다"였다.',star:4};
const range=(a,b)=>a+rnd(b-a+1);
/* 새 모험 */
function make(p){const R={v:1,rev:1,gold:500,day:1,t:480,pick:[...p],h:{},bag:[],pot:{lo:2},take:{lo:2},rn:{},ni:1,q:[],sh:[],done:0,win:{},fl:{},log:[],on:null};for(const c of Object.keys(CHR))hero(R,c);board(R);stock(R);return R}
const hero=(R,c)=>R.h[c]||(R.h[c]={gear:[],mag:[],cast:[],her:[],hp:null,dn:0});
const full=(R,c)=>K.statOf({ch:+c,...hero(R,c)}).hp,hpOf=(R,c)=>{const m=full(R,c),h=hero(R,c);return h.dn?0:Math.min(m,h.hp??m)};
/* 의뢰 게시판: 하루마다 새로 */
function board(R){const L=[],add=(star,j)=>{L.push({id:'q'+R.day+'_'+L.length,star,f:j[0],nm:j[1],tx:j[2],g:range(...PAY[star])})},pool=s=>shuf(JOB.filter(j=>j[3]==s&&!L.some(q=>q.f==j[0])));
 const plan=R.done<2?[1,1,1,2]:R.done<5?[1,1,2,2,2]:[1,2,2,3,3];for(const s of plan){const j=pool(s)[0];if(j)add(s,j)}
 if(R.done>=5&&!R.fl.king)L.unshift({id:'q'+R.day+'_k',...KINGQ,g:200});if(R.fl.king&&!R.fl.queen)L.push({id:'q'+R.day+'_b',...QUEENQ,g:range(...PAY[4])});
 if(R.done>=2){const a=Math.random(),f=a<.06?'bear':a<.12?'worm':pick(JOB)[0];L.push({id:'q'+R.day+'_x',star:0,f,nm:'수상한 쪽지',tx:pick(['"가 보면 안다." 라고만 적혀 있다.','글씨가 번져서 못 읽겠다. 보수는… 있는 것 같다.','누가 붙였는지 아무도 모른다.','냄새가 난다. 쪽지에서.']),g:range(10,900)})}R.q=L}
/* 잡화점 진열: 하루마다 장비 3개 */
function stock(R){const l=shuf(Object.keys(I).filter(k=>!WORK.includes(k)&&I[k].g<=2&&!(I[k].g==2&&R.done<5)));R.sh=l.slice(0,3).map(i=>({i,g:BUY[I[i].g]}))}
/* 시간: 분 단위로 흐름. 날이 바뀌면 true */
function pass(R,m){const a=Math.floor(R.t/60);R.t+=m;const h=Math.floor(R.t/60)-a;if(h)for(const c in R.h)if(R.h[c].dn){R.h[c].dn=Math.max(0,R.h[c].dn-h);if(!R.h[c].dn)R.h[c].hp=null}if(R.t<1440)return false;while(R.t>=1440){R.t-=1440;R.day++}board(R);stock(R);return true}
const rest=R=>{for(const c in R.h){R.h[c].dn=0;R.h[c].hp=null}};
function sleep(R){R.t=1440;R.day--;R.day++;pass(R,0);R.t=480;rest(R)}
const revive=R=>{const l=Object.keys(R.h).filter(c=>R.h[c].dn);for(const c of l){R.h[c].dn=0;R.h[c].hp=null}return l.map(Number)};
/* 가방 */
const item=(R,i)=>{const g={u:R.ni++,i,up:[],rm:[]};R.bag.push(g);return g},where=(R,u)=>{const n=R.bag.findIndex(g=>g.u==u);if(n>=0)return{g:R.bag[n],l:R.bag,n};for(const c in R.h){const k=R.h[c].gear.findIndex(g=>g.u==u);if(k>=0)return{g:R.h[c].gear[k],l:R.h[c].gear,n:k,ch:+c}}return null};
const price=g=>WORK.includes(g.i)?40:SELL[I[g.i].g];
const pay=(R,n)=>R.gold>=n?(R.gold-=n,true):false,no=m=>({err:m}),poor='골드가 모자라요.';
function wear(R,c,u){const w=where(R,u),h=hero(R,c);if(!w||w.ch!=null)return no('이미 누가 끼고 있어요.');const y=K.gearWhy({ch:+c,...h},w.g);if(y)return no(y);w.l.splice(w.n,1);const a=full(R,c),b=hpOf(R,c);h.gear.push(w.g);fitHp(R,c,a,b);return{ok:1}}
function strip(R,c,u){const h=hero(R,c),n=h.gear.findIndex(g=>g.u==u);if(n<0)return no('끼고 있지 않아요.');const a=full(R,c),b=hpOf(R,c);R.bag.push(h.gear.splice(n,1)[0]);fitHp(R,c,a,b);return{ok:1}}
const fitHp=(R,c,a,b)=>{const h=hero(R,c),m=full(R,c);if(h.dn)return;h.hp=b>=a?null:Math.max(1,Math.min(m,b))};
function sell(R,u){const w=where(R,u);if(!w)return no('없는 물건이에요.');if(w.ch!=null)return no('끼고 있는 장비는 팔 수 없어요.');const p=price(w.g);if(!p)return no('이건 내가 살 물건이 아닌 것 같은데.');R.bag.splice(w.n,1);R.gold+=p;return{ok:1,g:p}}
function buyGear(R,i,p){if(!pay(R,p))return no(poor);return{ok:1,it:item(R,i)}}
const buyWork=(R,i)=>WORK.includes(i)?buyGear(R,i,PRICE.wp):no('팔지 않는 물건이에요.');
function buyStock(R,n){const s=R.sh[n];if(!s||s.sold)return no('이미 팔렸어요.');const r=buyGear(R,s.i,s.g);if(r.ok)s.sold=1;return r}
function buyGood(R,k){if(!GOODS[k])return no('팔지 않는 물건이에요.');if(!pay(R,GOODS[k]))return no(poor);R.pot[k]=(R.pot[k]||0)+1;if(POT[k]&&takeN(R)<TAKE)R.take[k]=(R.take[k]||0)+1;return{ok:1}}
const takeN=R=>Object.keys(POT).reduce((a,k)=>a+Math.min(R.take[k]||0,R.pot[k]||0),0);
function take(R,k,d){const n=(R.take[k]||0)+d;if(n<0||n>(R.pot[k]||0)||d>0&&takeN(R)>=TAKE)return no(`전투에는 모두 ${TAKE}개까지 들고 갈 수 있어요.`);R.take[k]=n;return{ok:1}}
function drink(R,c,k){const h=hero(R,c),p=POT[k];if(!(R.pot[k]>0)||p.clean||h.dn)return no('지금은 쓸 수 없어요.');const m=full(R,c),b=hpOf(R,c);if(b>=m)return no('체력이 가득 차 있어요.');R.pot[k]--;const l=K.statOf({ch:+c,...h}).luck-10,v=Math.max(1,Array.from({length:p.n},()=>1+rnd(p.d)).reduce((a,x)=>a+x,0)+l),z=Math.min(m,b+v);h.hp=z>=m?null:z;return{ok:1,v,n:z-b}}
function bell(R,c){const h=hero(R,c);if(!(R.pot.bell>0)||!h.dn)return no('지금은 쓸 수 없어요.');R.pot.bell--;h.dn=0;h.hp=Math.ceil(full(R,c)/2);return{ok:1}}
/* 대장간: 강화 = 숨겨진 카드 깨우기 */
const asleep=g=>I[g.i].h.filter(c=>!(g.up||[]).includes(c)),ALIEN=()=>[...new Set(Object.keys(I).filter(k=>k!='dark'&&k!='cursed').flatMap(k=>I[k].h.filter(c=>(C[c].g||1)<3)))];
const canUp=g=>g.i!='dark'&&(asleep(g).length>0||!g.ex&&I[g.i].h.length>0);
function upWhy(R,u){const w=where(R,u);if(!w)return'없는 물건이에요.';if(w.g.i=='dark'||!I[w.g.i].h.length)return'강화할 수 없는 아이템이에요.';if(!canUp(w.g))return'더 깨울 카드가 없어요.';if(w.ch!=null&&K.deckN({ch:w.ch,...hero(R,w.ch)})>=K.MAXDECK)return'끼고 있는 캐릭터의 카드가 이미 15장이에요. 장비를 빼고 강화하세요.';return''}
function up(R,u){const y=upWhy(R,u);if(y)return no(y);if(!pay(R,PRICE.up))return no(poor);const{g}=where(R,u),s=asleep(g),W=[];for(const c of s)W.push([c,{1:50,2:30,3:12}[C[c].g||1],0]);if(!g.ex)W.push([pick(ALIEN().filter(c=>!I[g.i].h.includes(c)&&!I[g.i].c.includes(c))),8,1]);let x=Math.random()*W.reduce((a,w)=>a+w[1],0),k=W[0];for(const w of W){if((x-=w[1])<0){k=w;break}}if(k[2])g.ex=k[0];else(g.up=g.up||[]).push(k[0]);return{ok:1,c:k[0],alien:k[2]}}
function cut(R,u,c){const w=where(R,u);if(!w)return no('없는 물건이에요.');const g=w.g,l=K.gearList(g);if(!l.includes(c))return no('그 카드가 없어요.');if(c=='curse')return no('저주는 망치로 지워지지 않는다.');if(l.filter(x=>x!='curse').length<=1)return no('마지막 카드는 지울 수 없어요.');if(g.i=='dark')return no('검은 날에 망치가 닿지 않는다.');if(!pay(R,PRICE.cut))return no(poor);if(g.ex==c)delete g.ex;else if((g.up||[]).includes(c))g.up.splice(g.up.indexOf(c),1);else(g.rm=g.rm||[]).push(c);return{ok:1}}
function fuse(R,u,e){const w=where(R,u);if(!w||!I[w.g.i].wp)return no('무기에만 합성할 수 있어요.');if(w.g.i=='dark')return no('이미 다른 힘이 깃들어 있다.');if(!(R.rn[e]>0)||e=='blank')return no('그 룬스톤이 없어요.');if(w.g.fe==e)return no('이미 같은 힘이 깃들어 있어요.');if(!pay(R,PRICE.fuse))return no(poor);R.rn[e]--;w.g.fe=e;return{ok:1}}
/* 마탑 */
function buyRune(R,e){if(!['fire','water','bolt','blank'].includes(e))return no('마탑에서는 팔지 않아요.');if(!pay(R,PRICE.rune))return no(poor);R.rn[e]=(R.rn[e]||0)+1;return{ok:1}}
function learn(R,c,e){const h=hero(R,c),her=!!HER[e],key=her?'her':'mag',mx=her?CHR[c].hr:CHR[c].mg;if(!(R.rn[e]>0)||!(HER[e]||MAG[e]))return no('그 룬스톤이 없어요.');if(h[key].includes(e))return no('이미 배운 마법이에요.');if(h[key].length>=mx)return no(her?(mx?`이단은 ${mx}개까지만 배울 수 있어요.`:'이 캐릭터는 이단을 배울 수 없어요.'):`마법은 ${mx}개까지만 배울 수 있어요.`);if(K.deckN({ch:+c,...h,[key]:[...h[key],e]})>K.MAXDECK)return no('카드가 15장을 넘어요. 장비를 빼고 배우세요.');R.rn[e]--;const a=full(R,c),b=hpOf(R,c);h[key].push(e);fitHp(R,c,a,b);return{ok:1}}
function chant(R,c,e){const h=hero(R,c);if(!h.mag.includes(e)||h.cast.includes(e))return no('배울 수 없어요.');if(K.deckN({ch:+c,...h})>=K.MAXDECK)return no('카드가 이미 15장이에요.');if(!pay(R,PRICE.cast))return no(poor);h.cast.push(e);return{ok:1}}
function forget(R,c,e){const h=hero(R,c),key=HER[e]?'her':'mag';if(!h[key].includes(e))return no('배우지 않은 마법이에요.');if(!pay(R,PRICE.forget))return no(poor);h[key]=h[key].filter(x=>x!=e);h.cast=h.cast.filter(x=>x!=e);return{ok:1}}
/* 의뢰 */
const ready=R=>R.pick.filter(c=>!hero(R,c).dn);
function goWhy(R,q){if(!q)return'없는 의뢰예요.';const p=ready(R);if(!p.length)return'싸울 수 있는 동료가 없어요. 길드에서 쉬어 가세요.';if(p.some(c=>K.deckN({ch:c,...hero(R,c)})>K.MAXDECK))return'카드가 15장을 넘는 동료가 있어요.';return''}
function leave(R,q){pass0(R);const bag={};for(const k in POT){const n=Math.min(R.take[k]||0,R.pot[k]||0);if(n)bag[k]=n}R.on=q.id;return{party:ready(R).map(c=>({ch:c,...hero(R,c),hp:hpOf(R,c)})),fight:q.f,bag}}
const pass0=()=>{};
function drop(){if(Math.random()>=.25)return null;const x=Math.random()*100,g=x<70?0:x<94?1:x<99.5?2:3,l=Object.keys(I).filter(k=>I[k].g==g&&k!='dark'&&!WORK.includes(k));return pick(l)}
/* 전투가 끝난 뒤 정리. 돌아온 값으로 결과 창을 그림 */
function settle(R,q,S,fled){const o={win:S.over=='win',fled:!!fled,g:0,q:0,it:[],soul:null,day:0,dn:[]};R.on=null;for(const k in POT)if(R.take[k]){const had=Math.min(R.take[k],R.pot[k]||0),left=S.bag[k]||0,used=Math.max(0,had-left);R.pot[k]=(R.pot[k]||0)-used;R.take[k]=Math.min(had-used,R.pot[k])}
 for(const u of S.ps){const h=hero(R,u.ch);if(u.hp<=0){h.dn=5;h.hp=null;o.dn.push(u.ch)}else h.hp=u.hp>=u.mx?null:u.hp}
 if(o.win){for(const m of S.ms)if(m.hp<=0)o.g+=M[m.key].boss?100:m.key=='slimelet'?1:m.key=='phantom'?5:range(3,8);o.q=q.g;R.gold+=o.g+o.q;R.done++;R.win[q.f]=(R.win[q.f]||0)+1;R.q=R.q.filter(x=>x.id!=q.id);const d=drop();if(d)o.it.push(item(R,d));if(S.ms.some(m=>m.dark))o.it.push(item(R,'dark'));if(q.f=='king')R.fl.king=1;if(q.f=='queen')R.fl.queen=1;if(q.f=='worm')R.fl.worm=1;if(q.f=='bear'){const e=['fire','water','bolt'];for(let i=0;i<2;i++){const r=pick(e);R.rn[r]=(R.rn[r]||0)+1;(o.rn=o.rn||[]).push(r)}}
  const l=S.ms.filter(m=>m.hp<=0).map(m=>m.rune||SOUL[m.key]).filter(Boolean);o.soul=l.find(e=>HER[e])||l[0]||null;pass(R,HOUR*60)}
 else if(fled){pass(R,HOUR*60)}else{R.day++;R.t=480;rest(R);board(R);stock(R);o.day=1}return o}
/* 이긴 직후 빈 룬스톤 사용 */
function absorb(R,o){if(!(R.rn.blank>0))return no('빈 룬스톤이 없어요.');if(!o.soul||o.used)return{ok:1,none:1};R.rn.blank--;R.rn[o.soul]=(R.rn[o.soul]||0)+1;o.used=1;return{ok:1,e:o.soul}}
return{PRICE,SELL,GOODS,GNAME,GTEXT,RNAME,WORK,TAKE,HOUR,PAY,JOB,make,hero,full,hpOf,board,stock,pass,sleep,rest,revive,item,where,price,wear,strip,sell,buyWork,buyStock,buyGood,take,takeN,drink,bell,asleep,canUp,upWhy,up,cut,fuse,buyRune,learn,chant,forget,ready,goWhy,leave,settle,absorb}});
