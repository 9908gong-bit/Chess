/* 2대2 규칙 (16×12). 서버와 화면이 같은 파일을 씀. 같은 씨앗 + 같은 행동 차례 = 항상 같은 결과 */
(function(root){'use strict';
const W=16,H=12,N=W*H,RG=8,CAPT=20,CAPL=7,PICKS=[8,20,32],MAXP=320;
const tm=s=>s&1,X=i=>i%W,Y=i=>(i/W)|0,at=(x,y)=>y*W+x,inn=(x,y)=>x>=0&&y>=0&&x<W&&y<H,ds=(a,b)=>Math.max(Math.abs(X(a)-X(b)),Math.abs(Y(a)-Y(b)));
const fw=s=>tm(s)?1:-1,off=s=>s>1?8:0,row=(s,r)=>tm(s)?r:H-1-r,rk=(s,i)=>tm(s)?Y(i):H-1-Y(i); // rk: 자기 끝줄에서 몇 번째 줄 (0~11)
const ALL=[...Array(N).keys()],MID=ALL.filter(i=>Y(i)>=4&&Y(i)<=7),LAND4=[5,6].flatMap(y=>[6,7,8,9].map(x=>at(x,y)));
const O4=[[1,0],[-1,0],[0,1],[0,-1]],D4=[[1,1],[1,-1],[-1,1],[-1,-1]],A8=[...O4,...D4],kn=(a,b)=>[[a,b],[b,a],[-a,b],[-b,a],[a,-b],[b,-a],[-a,-b],[-b,-a]];
const VAL={P:1,N:3,B:3,R:5,Q:9,S:5,A:3,E:4,O:1,X:5,M:3,Y:3,C:4,G:2,Z:1,K:60,F:1};
const CHS=[7,...[...Array(37).keys()].filter(c=>c!=7)],BCH=CHS.slice(0,-1),UN={1:5,2:5,3:5,12:5,13:5,14:5,15:5,16:5,17:5,18:5,19:5,36:5,21:0,25:0,27:0,28:0,7:5,0:5,4:5,5:5,6:5,11:4};
const TG={c19:2,c22:2,c23:2,u03:1,u124:2,u152:1,u181:1},OWN1=['u03','u152','u181'];
/* 난수: 상태 안에 넣어 둠 */
const R=S=>{S.rng=(S.rng+0x6D2B79F5)|0;let t=Math.imul(S.rng^S.rng>>>15,1|S.rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(S,n)=>Math.floor(R(S)*n),mix=(S,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(S,i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const has=(S,s,k)=>S.aug[s].includes(k),fx=(S,k,o)=>S.fx.push({k,...o}),find=(S,f)=>{const r=[];for(let i=0;i<N;i++)if(S.b[i]&&f(S.b[i],i))r.push(i);return r};
const mk=(S,t,s,o,e)=>({t,s,id:++S.pid,o,d:0,...e}),kingAt=(S,s)=>S.b.findIndex(p=>p&&p.t=='K'&&p.s==s);
const wall=(S,i)=>S.walls.some(w=>w.i==i)||S.land&&LAND4.includes(i),isH=(S,i)=>!!S.iso&&S.iso.h.some(h=>h.includes(i)),free=(S,i)=>!S.b[i]&&!wall(S,i)&&!S.caps.includes(i)&&!isH(S,i);
const prot=(S,p)=>p.g>S.ply||p.gt>S.tc[p.s]||p.shl>S.tc[p.s];
const jgt=t=>'XMYCGZO'.includes(t);

function start(seed,ch){const S={v:1,n:0,rng:seed|0,ply:0,turn:0,capL:0,phase:'uniq',b:Array(N).fill(null),pid:0,ch:ch.map(Number),aug:[[],[],[],[]],tc:[0,0,0,0],dead:[0,0,0,0],rv:[0,0,0,0],used:{},xm:[0,0,0,0],walls:[],traps:[],gate:null,land:0,caps:[],capAt:0,r:0,gone:[],offer:null,up:[null,null,null,null],uo:[],wish:[null,null,null,null],last:[null,null,null,null],lm:null,fx:[],win:null,auto:[0,0,0,0],kills:[0,0,0,0],z:z0()};
 for(let s=0;s<4;s++){'RNBQKBNR'.split('').forEach((t,x)=>{const i=at(off(s)+x,row(s,0));S.b[i]=mk(S,t,s,i)});for(let x=0;x<8;x++){const i=at(off(s)+x,row(s,1));S.b[i]=mk(S,'P',s,i)}if(KIT[S.ch[s]])kitStart(S,s);
  const n=UN[S.ch[s]]||0,l=mix(S,[...Array(n).keys()]);S.uo[s]=l.slice(0,S.ch[s]==11?4:3)}if(S.ch.includes(36))S.iso={t:mix(S,[...'v'.repeat(24),...'i'.repeat(24),...'t'.repeat(15),...'r'.repeat(18),...'w'.repeat(9),...'g'.repeat(102)]),b:Array(N).fill(null),ex:[],h:[],cr:[],g:0,cd:[8,8,8,8]};S.turn=ri(S,4);S.dir=R(S)<.5?1:3;for(let s=0;s<4;s++)if(KIT[S.ch[s]]){S.uo[s]=[];S.up[s]=[-1]}if(S.up.every(Boolean))picked(S);
 return S}

/* 캡슐이 떨어지고 한 바퀴 동안은 죽은 사람이 있는 팀만 먹을 수 있음 */
const capLock=(S,s)=>S.caps.length>0&&S.capL>S.ply&&!S.dead[s]&&!S.dead[(s+2)%4];
/* ── 움직임 ── m.def: 우리 편이 지키는 칸까지 셈 */
function gen(S,f,m){const p=S.b[f],r=[];if(!p)return r;const s=p.s,x=X(f),y=Y(f),d=fw(s),mom=has(S,s,'u61')&&S.tc[s]<=2,def=m&&m.def;
 if(p.t=='E'||p.hid||S.tc[s]<=(p.st||-1)&&!(m&&m.raw))return r;
 let t=p.t;if(t=='A'){t=S.last[s];if(!t||t=='A'||t=='K')return r}
 if(p.fk)return r;if(jzOn(S,s,f))t=J5[t]||t;if(p.qp>=S.tc[s]||p.ck>=S.tc[s]&&t!='K')t='Q';if(t=='P'&&p.dk)t=p.dk;if(S.wx&&S.wx.un>S.ply&&!'KOEZ'.includes(t))t='W';
 const add=(a,b,o)=>{if(!inn(a,b))return false;const j=at(a,b);if(kitBar(S,j,s))return false;if(isH(S,j)&&!S.b[j]){if(!def&&o!=2&&isoGo(S,p))r.push(j);return false}if(wall(S,j)&&!S.walls.some(w=>w.i==j&&w.tm===tm(s))||S.caps.includes(j)&&capLock(S,s))return false;const q=S.b[j];if(!q){if(o!=2||def)r.push(j);return true}if(tm(q.s)==tm(s)){if(def&&o!=1)r.push(j);return false}if(o!=1&&!prot(S,q)&&!(S.seat&&S.seat.some(e=>e.i==j&&e.s==q.s))&&!kitSafe(S,p,q,j)&&!(mom&&q.t=='K'))r.push(j);return false};
 const run=(v,n)=>{for(const[a,b]of v)for(let k=1;k<=n&&add(x+a*k,y+b*k);k++);};
 const un=S.um&&S.um.s==S.turn&&S.um.ply==S.ply&&'KQBRP'.includes(t)&&!p.jg?S.um.n:0,LR=roleOf(S,s)=='d'?W:RG;
 if(t=='W'){add(x,y+d,1);add(x-1,y+d,2);add(x+1,y+d,2)}
 else if(t=='k')run(A8,1);
 else if(t=='F'){for(const[a,b]of O4)if(inn(x+a,y+b)){const q=S.b[at(x+a,y+b)];if(q&&tm(q.s)==tm(s)&&!def)add(x+2*a,y+2*b,1);else add(x+a,y+b)}}
 else if(p.big){for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(a||b)add(x+a,y+b)}
 else if(mom&&!jgt(t))run(A8,RG);
 else if(t=='P'){let n=has(S,s,'u54')?4:has(S,s,'c5')?3:has(S,s,'u43')||p.p2?2:1;if(!p.d)n=Math.max(n,3);if(p.ex)n++;if(un)n=un;for(let k=1;k<=n&&add(x,y+d*k,1);k++);add(x-1,y+d,2);add(x+1,y+d,2);if(S.z.rev[tm(s)]>S.ply)add(x,y+d,2);if(S.used['rv'+s])run(A8,1)}
 else if(t=='N'){for(const[a,b]of has(S,s,'u63')?kn(3,1):has(S,s,'u23')?kn(3,2):kn(1,2))add(x+a,y+b)}
 else if(t=='B')run(D4,un||LR);else if(t=='R')run(O4,un||LR);else if(t=='Q')run(A8,un||LR);else if(t=='S')run(A8,3);
 else if(t=='K'&&p.jg){const cx=off(s)+4,cy=row(s,1);for(const[a,b]of A8)if(ds(at(x+a,y+b),at(cx,cy))<=1&&Math.abs(y+b-cy)<2&&(!a||!b||x==cx&&y==cy||x+a==cx&&y+b==cy))add(x+a,y+b)}
 else if(t=='K'){run(A8,un||(p.tg?4:1));if(p.ln){if(p.ln.includes('N'))for(const[a,b]of kn(1,2))add(x+a,y+b);if(/[BQ]/.test(p.ln))run(D4,3);if(/[RQ]/.test(p.ln))run(O4,3)}if(has(S,s,'u21')&&!un)for(let a=-2;a<3;a++)for(let b=-2;b<3;b++)if(Math.max(Math.abs(a),Math.abs(b))==2)add(x+a,y+b);if(has(S,s,'c7')&&!un)for(const[a,b]of O4){const q=S.b[at(x+a,y+b)];if(inn(x+a,y+b)&&!q&&!wall(S,at(x+a,y+b)))add(x+2*a,y+2*b)}
  if(!def&&!p.d&&f==p.o)for(const[e,k]of[[3,1],[-4,-1]]){const c=S.b[f+e];if(c&&c.t=='R'&&!c.d&&c.s==s&&[...Array(Math.abs(e)-1).keys()].every(n=>free(S,f+k*(n+1))))r.push(f+2*k)}
  if(has(S,s,'c18'))for(const[a,b]of O4)for(let k=1;k<=RG;k++){const X2=x+a*k,Y2=y+b*k;if(!inn(X2,Y2))break;const j=at(X2,Y2);if(wall(S,j))break;const q=S.b[j];if(q){if(tm(q.s)!=tm(s)&&q.t!='K'&&!prot(S,q)&&!r.includes(j))r.push(j);break}}}
 else if(t=='O'){if(!def)for(let j=0;j<N;j++)if(free(S,j)&&ds(f,j)<=RG)r.push(j)}
 else if(t=='X')run(O4,RG);
 else if(t=='M'){for(const[a,b]of kn(1,2)){const bx=Math.abs(a)==2?x+Math.sign(a):x,by=Math.abs(b)==2?y+Math.sign(b):y;if(inn(x+a,y+b)&&!S.b[at(bx,by)])add(x+a,y+b)}}
 else if(t=='Y'){for(const[a,b]of kn(2,3)){if(!inn(x+a,y+b))continue;const sa=Math.sign(a),sb=Math.sign(b),L=Math.abs(b)==3?[[x,y+sb],[x+sa,y+2*sb]]:[[x+sa,y],[x+2*sa,y+sb]];if(L.every(([u,v])=>!S.b[at(u,v)]))add(x+a,y+b)}}
 else if(t=='C'){for(const[a,b]of O4){let o=0;for(let k=1;k<=RG;k++){const u=x+a*k,v=y+b*k;if(!inn(u,v)||wall(S,at(u,v)))break;const q=S.b[at(u,v)];if(!o){if(q){if(q.t=='C')break;o=1}continue}if(q&&q.t=='C')break;if(!add(u,v))break}}}
 else if(t=='G'){const cx=off(s)+4,cy=row(s,1);for(const[a,b]of A8)if(Math.abs(x+a-cx)<2&&Math.abs(y+b-cy)<2&&(!a||!b||x==cx&&y==cy||x+a==cx&&y+b==cy))add(x+a,y+b)}
 else if(t=='Z'){add(x,y+d);add(x-1,y);add(x+1,y)}
 return r}
/* 이 사람이 움직일 수 있는 기물: 자기 것. 부활했는데 킹뿐이면 아군 것도 (아군 킹 제외) */
function mine(S,s,p){if(p.s==s)return true;return tm(p.s)==tm(s)&&p.t!='K'&&!!S.rv[s]&&!S.b.some(q=>q&&q.s==s&&q.t!='K'&&q.t!='E')}
const legal=(S,s,f)=>{const p=S.b[f];if(!p||S.turn!=s||S.phase!='play'||S.ask||!mine(S,s,p)||S.isx!=null&&S.isx!=f)return[];const l=kitMv(S,s,f);return S.isx!=null?l.filter(t=>S.b[t]?.t!='K'):l};
const anyMove=(S,s)=>S.b.some((p,f)=>p&&mine(S,s,p)&&kitMv(S,s,f).length)||!!S.iso&&S.iso.b.some((p,f)=>p&&mine(S,s,p)&&(subGen(S,f).length||isoExit(S,f)>=0));

/* ── 제거 ── by: 잡은 기물 */
function near(S,i,n,f){return ALL.filter(j=>free(S,j)&&(!f||f(j))).sort((a,b)=>ds(a,i)-ds(b,i)).slice(0,n)}
function kill(S,i,by,why){const p=S.b[i];if(!p)return;if(!by&&kitGuard(S,p,i))return;S.b[i]=null;const s=p.s;if(by)S.kills[by.s]++;if(p.t!='K'&&(pack1Kill(S,p,i,s,by)||kitKill(S,p,i,s,by)))return;
 if(p.t=='K'){if(has(S,s,'u30')&&!S.used['u30'+s]&&find(S,q=>q.s==s&&q.t=='P').length>4){S.used['u30'+s]=1;const j=near(S,p.o,1)[0];if(j!=null){S.b[j]={...p,d:1,st:0};fx(S,'dxvote',{i,to:j,s});return}}if(has(S,s,'c1')&&!S.used['c1'+s]){S.used['c1'+s]=1;const j=near(S,p.o,1)[0];if(j!=null){S.b[j]={...p,d:1,st:0};fx(S,'ghost',{i,to:j,s});return}}
  S.dead[s]=S.ply+1;S.rv[s]=0;S.auto[s]=0;for(const q of S.b)if(q&&q.s==s){delete q.gt;delete q.g}fx(S,'kdie',{i,s});kitKing(S,p,i,s);if(S.dead[(s+2)%4]){S.phase='end';S.win=1-tm(s);S.ask=null;fx(S,'end',{w:S.win})}else if(!S.caps.length&&!S.capAt)S.capAt=S.ply+CAPT;return}
 if(p.mj&&free(S,p.o)){delete p.mj;S.b[p.o]=p;fx(S,'mjback',{i,to:p.o,s});return}
 if(p.t=='Q'&&has(S,s,'c20')&&!S.used['c20'+s]){const l=find(S,q=>q.s==s&&q.t=='P');if(l.length){S.used['c20'+s]=1;const j=l[ri(S,l.length)];S.b[j].t='Q';fx(S,'insure',{i,to:j,s})}}
 if(p.tr){const j=near(S,i,1,j=>ds(i,j)==1)[0];if(j!=null){S.b[j]=mk(S,'P',s,j,{d:1});fx(S,'troy',{i,to:[j],s})}}
 if(has(S,s,'u71')&&(S.used['u71'+s]||0)<5&&!S.dead[s]){const l=mix(S,ALL.filter(j=>ds(i,j)==1&&free(S,j)&&rk(s,j)<H-1));if(l.length){S.used['u71'+s]=(S.used['u71'+s]||0)+1;S.b[l[0]]=mk(S,'P',s,l[0],{d:1});fx(S,'mcard',{i,to:l[0],s})}}
 if(p.t=='P'&&has(S,s,'c16')&&by&&!'KQ'.includes(by.t)&&!by.psn){by.psn=S.ply+8;fx(S,'psn',{i,s})}
 if(p.t=='P'&&has(S,s,'c0')&&why!='boom'){const L=ALL.filter(j=>ds(i,j)<=1&&S.b[j]&&!'KQ'.includes(S.b[j].t)&&S.b[j].s!=(s+2)%4);fx(S,'boom',{i,hit:L,s});L.forEach(j=>kill(S,j,null,'boom'))}}

/* ── 이졸라 (36): 구멍과 아공간 ── 1대1 규칙과 같고, 구멍은 2×2(넓은 구멍 3×3), 내 차례 8번 뒤부터 10번마다. 아공간은 가로 12 × 세로 16 (칸 번호 = y*12+x). S.iso={t 칸, b 기물, ex 출구 [{i 아공간 칸, m 본판 칸}], h 구멍들, cr 금, g 연 횟수, cd}. p.ix 남은 내 차례, p.iz 못 움직이는 차례, p.io 나온 때 */
const ISCD=10,ISLIM=8,SW=12,SH=16,sin=(a,b)=>a>=0&&b>=0&&a<SW&&b<SH,N8=i=>A8.map(([a,b])=>[i%SW+a,(i/SW|0)+b]).filter(([a,b])=>sin(a,b)).map(([a,b])=>b*SW+a),sds=(a,b)=>Math.max(Math.abs(a%SW-b%SW),Math.abs((a/SW|0)-(b/SW|0))),isoGo=(S,p)=>!'EO'.includes(p.t)&&(p.io==null||p.io<S.iso.g),isoHs=S=>S.iso?S.iso.h.flat():[];
function isoBox(S,s,i){const n=has(S,s,'u360')?3:2,o=n-1>>1,x=Math.max(0,Math.min(W-n,X(i)-o)),y=Math.max(0,Math.min(H-n,Y(i)-o)),r=[];for(let a=0;a<n;a++)for(let b=0;b<n;b++)r.push(at(x+b,y+a));return r}
const isoCd=(S,s)=>S.iso?Math.max(0,S.iso.cd[s]-S.tc[s]):0,isoCutAt=(S,x)=>!x.some(j=>isH(S,j)||wall(S,j)||S.caps.includes(j)||S.iso.cr.some(k=>k.x.includes(j))),isoCutOk=(S,s)=>S.phase=='play'&&S.turn==s&&!S.ask&&S.isx==null&&S.isp==null&&S.ch[s]==36&&!isoCd(S,s);
/* 아공간의 움직임: 원래 움직임(최대 8칸) + 모든 기물이 아무 방향 1칸 */
const SMV={Q:'rb',R:'r',X:'r',C:'r',B:'b',N:'n',M:'n',Y:'n',S:'s'};
function subRaw(S,f){const B=S.iso.b,p=B[f],r=[];if(!p)return r;const x=f%SW,y=f/SW|0,k=SMV[p.t]||'',go=(a,b)=>{if(!sin(a,b))return false;const j=b*SW+a,q=B[j];if((!q||tm(q.s)!=tm(p.s)&&!prot(S,q))&&!r.includes(j))r.push(j);return!q};for(const[a,b]of A8){const n=k=='s'?3:k.includes(a&&b?'b':'r')?8:1;for(let m=1;m<=n&&go(x+a*m,y+b*m);m++);}if(k=='n')for(const[a,b]of kn(1,2))go(x+a,y+b);return r}
function subGen(S,f){const p=S.iso.b[f];if(!p||p.iz===S.tc[p.s]||S.dead[p.s])return[];return subRaw(S,f).filter(t=>!(p.t=='K'&&S.iso.t[t]=='v'))}
function subThr(S,t){const m=new Map();S.iso.b.forEach((p,f)=>{if(!p||tm(p.s)!=t||S.dead[p.s])return;const v=vOf(p);for(const j of subRaw(S,f)){const o=m.get(j);if(o==null||v<o)m.set(j,v)}});return m}
/* 출구 8개: 본판은 세로 두 줄마다 하나씩 가운데 4줄, 아공간은 고르게 나눈 8구역에 하나씩 */
function isoGates(S){const I=S.iso,ok=j=>!wall(S,j)&&!isH(S,j)&&!S.caps.includes(j)&&!I.cr.some(k=>k.x.includes(j));I.ex=[];for(let k=0;k<8;k++){const L=MID.filter(j=>X(j)>>1==k&&ok(j)),x0=k%2*6,y0=(k>>1)*4+(k>1?1:0),C=mix(S,ALL.slice(0,12).map(n=>(y0+n%3)*SW+x0+1+(n/3|0))).filter(j=>!I.b[j]&&!I.ex.some(e=>sds(e.i,j)<3));if(L.length&&C.length)I.ex.push({i:C[0],m:L[ri(S,L.length)]})}
 for(const e of I.ex){I.t[e.i]='g';const R=mix(S,N8(e.i)),n=R.filter(j=>I.t[j]=='g').length;R.filter(j=>I.t[j]!='g').slice(0,Math.max(0,5-n)).forEach(j=>I.t[j]='g')}for(const p of I.b)if(p)p.ix=Math.max(p.ix,ISLIM-1)}
function isoWay(S){const I=S.iso,D=Array(N).fill(99);let q=I.ex.map(e=>e.i);q.forEach(i=>D[i]=0);while(q.length){const n=[];for(const i of q)for(const j of N8(i))if(D[j]>D[i]+1&&(I.t[j]=='g'||I.t[j]=='r')){D[j]=D[i]+1;n.push(j)}q=n}return D}
/* 떨어지거나 들어간 기물은 출구에서 1~2걸음 떨어진 땅에 내려앉음 */
function isoLand(S,p){const I=S.iso,D=isoWay(S),T=p.t=='K'?subThr(S,1-tm(p.s)):new Map(),L0=ALL.filter(j=>!I.b[j]&&I.t[j]=='g'&&!I.ex.some(e=>e.i==j));for(const f of[j=>D[j]>=1&&D[j]<=2&&!T.has(j),j=>D[j]<=4&&!T.has(j),()=>true]){const L=L0.filter(f);if(L.length)return L[ri(S,L.length)]}return I.b.findIndex(q=>!q)}
const isoGate=(S,i)=>S.iso?S.iso.ex.findIndex(e=>e.i==i):-1;
const subKing=(S,s)=>S.iso?S.iso.b.findIndex(p=>p&&p.t=='K'&&p.s==s):-1;
function isoExit(S,i){const p=S.iso.b[i],g=isoGate(S,i);if(!p||g<0||p.iz===S.tc[p.s]||S.dead[p.s])return-1;const m=S.iso.ex[g].m,q=S.b[m];if(!wall(S,m)&&!isH(S,m)&&!(S.caps.includes(m)&&capLock(S,p.s))&&(!q||tm(q.s)!=tm(p.s)&&q.t!='K'&&q.t!='E'&&!prot(S,q)))return m;return near(S,m,1,j=>ds(m,j)<=2&&!(p.t=='P'&&rk(p.s,j)==H-1))[0]??-1}
/* 아공간에서 제거: 본판의 제거 규칙을 그대로 씀 */
function killSub(S,p,i,by,why){delete p.vest;fx(S,why,{i,s:p.s,t:p.t});const e=S.iso.ex.slice().sort((a,b)=>sds(a.i,i)-sds(b.i,i)||a.i-b.i)[0],m=near(S,e?e.m:100,1)[0]??0,v=S.b[m];S.b[m]=p;kill(S,m,by);const n=S.b[m];if(v&&n!==v){S.b[m]=v;if(n){const j=near(S,m,1)[0];if(j!=null)S.b[j]=n}}}
const subPut=(S,p,i,own)=>{p.ix=ISLIM+([0,1,2,3].some(z=>tm(z)!=tm(p.s)&&S.ch[z]==36&&has(S,z,'u364'))?-2:0);p.inn=own?S.ply:-1;p.d=Math.max(1,p.d);delete p.iz;S.iso.b[i]=p};
function isoOpen(S,k){const I=S.iso,x=k.x,old=I.h.length>1?I.h.shift():null;I.cr=I.cr.filter(r=>r!==k);I.g++;I.h.push(x);isoGates(S);const eat=has(S,k.s,'u362');if(eat){const D=isoWay(S);mix(S,ALL.filter(j=>I.t[j]=='g'&&!I.b[j]&&D[j]>1)).slice(0,12).forEach(j=>I.t[j]='v')}
 const L=x.filter(j=>S.b[j]).sort((a,b)=>(S.b[a].t=='K')-(S.b[b].t=='K')||a-b);fx(S,'isopen',{x,hit:L,s:k.s,eat:eat?1:0});for(const j of L){const p=S.b[j];S.b[j]=null;subPut(S,p,isoLand(S,p),0)}if(old)fx(S,'isshut',{x:old})}
function subStep(S,i,n=0){const I=S.iso;for(;n<9;n++){const p=I.b[i];if(!p)return false;const t=I.t[i];
 if(t=='v'){I.b[i]=null;killSub(S,p,i,null,'isvoid');return false}
 if(t=='t'){p.iz=S.tc[p.s]+1;p.ix++;fx(S,'isthorn',{i,s:p.s});return false}
 if(t=='w'){const L=mix(S,ALL.filter(j=>I.t[j]=='g'&&!I.b[j]));if(!L.length)return false;I.b[i]=null;I.b[L[0]]=p;fx(S,'iswhirl',{i,to:L[0],s:p.s});return false}
 if(t!='i')return false;const L=N8(i).filter(j=>!I.b[j]);if(!L.length)return false;if(has(S,p.s,'u361')){S.isp={i,n,s:S.turn};return true}const j=L[ri(S,L.length)];I.b[i]=null;I.b[j]=p;fx(S,'isice',{i,to:j,s:p.s});i=j}return false}

/* ── 한 수 ── */
const stopAt=(S,f,t)=>{const p=S.b[f],a=X(t)-X(f),b=Y(t)-Y(f);if(a&&b&&Math.abs(a)!=Math.abs(b))return f;const j=t-Math.sign(b)*W-Math.sign(a);return j!=f&&free(S,j)?j:f};
function doMove(S,s,f,t){const p=S.b[f],q=S.b[t],o=p.s;S.lm={f,t,s};
 if(isH(S,t)&&!q){S.b[f]=null;fx(S,'isin',{f,i:t,s:o});subPut(S,p,isoLand(S,p),1);if(p.t!='A')S.last[o]=p.t;return -1}
 if(p.t=='K'&&!p.jg&&!p.d&&f==p.o&&!q&&Math.abs(t-f)==2&&Y(f)==Y(t)&&!(S.um&&S.um.ply==S.ply)&&!(has(S,o,'u61')&&S.tc[o]<=2)&&!has(S,o,'c7')){const e=t>f?f+3:f-4,c=S.b[e];if(c&&c.t=='R'&&!c.d&&c.s==o){S.b[e]=null;S.b[t+(t>f?-1:1)]=c;c.d=1}}
 if(p.t!='A')S.last[o]=p.t=='E'?S.last[o]:p.t;
 if(q){if(p.t=='K'&&has(S,o,'c18')&&(X(f)==X(t)||Y(f)==Y(t))&&ds(f,t)>(has(S,o,'c7')?2:1)){fx(S,'snipe',{f,t,s:o});p.d++;if(!q.vest&&kitCover(S,q,t))return f;if(q.vest){delete q.vest;fx(S,'block',{i:t,s:q.s})}else kill(S,t,p);return f}
  const home=j=>rk(o,j)<H/2,qh=rk(q.s,t)<H/2;
  if(!q.vest&&kitCover(S,q,t)){p.d++;fx(S,'block',{i:t,f,s:q.s});return f}
  if(q.vest){delete q.vest;p.d++;fx(S,'block',{i:t,f,s:q.s});return f}
  if(has(S,q.s,'c2')&&R(S)<.12){const j=stopAt(S,f,t);hop(S,f,j);p.d++;fx(S,'dodge',{i:t,f,to:j,s:q.s});return j}
  if(has(S,q.s,'u73')&&qh&&R(S)<.2){const j=stopAt(S,f,t);hop(S,f,j);p.d++;fx(S,'homedodge',{i:t,f,to:j,s:q.s});return j}
  if(has(S,o,'u73')&&!home(f)&&R(S)<.1){p.d++;fx(S,'homeshy',{i:f,s:o});return f}
  if(p.t!='K'&&has(S,q.s,'c8')&&R(S)<.08){fx(S,'counter',{i:t,f,s:q.s});kill(S,f,q);return -1}
  const qt=q.t;S.b[f]=null;S.b[t]=null;S.b[t]=q;const ps=p;kill(S,t,p);if(S.b[t]){S.b[f]=p;return f}S.b[t]=ps;fx(S,'take',{f,i:t,s:o,t:qt});if(p.t=='P'&&has(S,o,'c6')&&!'KE'.includes(qt)){p.t=qt=='P'?'P':qt;if(qt!='P')fx(S,'steal',{i:t,s:o,t:qt})}
  if(has(S,q.s,'c0')&&qt=='P'&&S.fx.some(e=>e.k=='boom'&&e.i==t)&&!'KQ'.includes(p.t)&&S.b[t]===p)kill(S,t,null,'boom');if(has(S,q.s,'u194')&&p.t!='K'&&S.b[t]===p&&R(S)<.2){fx(S,'dxmask',{i:t,s:q.s});kill(S,t,null)}if(qt=='P'&&p.t!='K'&&S.b[t]===p){const w=q.s;if(has(S,w,'u33')&&(S.used['u33'+w]||0)<4){S.used['u33'+w]=(S.used['u33'+w]||0)+1;fx(S,'dxsac',{i:t,s:w});kill(S,t,null)}else if(has(S,w,'u32')&&(S.used['u32'+w]||0)<5){const j=find(S,(z,k)=>z.s==w&&z.t=='P'&&ds(k,t)==1)[0];if(j!=null){S.used['u32'+w]=(S.used['u32'+w]||0)+1;fx(S,'dxchain',{i:t,f:j,s:w});kill(S,t,null);if(S.b[j]&&free(S,t)){hop(S,j,t);S.b[t].d++}}}}if(p.t=='F'&&p.fq&&S.b[t]===p){p.t='Q';delete p.fq}p.d++;return S.b[t]===p?t:-1}
 hop(S,f,t);p.d++;return t}
function hop(S,f,t){if(f==t)return;S.b[t]=S.b[f];S.b[f]=null}
function arrive(S,s,i){if(i<0||!S.b[i])return;kitArr(S,i);if(!S.b[i])return;let p=S.b[i];const o=p.s;
 if(p.t=='P'&&!p.np&&rk(o,i)>=(has(S,o,'u14')?H-4:has(S,o,'u20')?H-4:H-1)){p.t=has(S,o,'u14')?'R':rk(o,i)<H-1?'RBN'[ri(S,3)]:'Q';fx(S,'promo',{i,s:o})}
 const g=S.gate;if(g&&p.t!='K'&&g.c.includes(i)&&S.lm.t==i){const j=g.c[0]==i?g.c[1]:g.c[0];if(!S.b[j]&&!wall(S,j)){hop(S,i,j);fx(S,'warp',{i,to:j,s:o});i=j}}
 const k=S.traps.findIndex(a=>a.i==i);if(k>=0&&tm(S.traps[k].s)!=tm(o)&&p.t!='K'){p.st=S.tc[o]+1;fx(S,'trap',{i,s:S.traps[k].s});S.traps.splice(k,1)}
 if(S.lm&&S.lm.t==i&&pack1Go(S,p,i,o))return;i=S.b.indexOf(p);if(i<0)return;
 if(p.tr&&rk(o,i)>=H-3){delete p.tr;const L=mix(S,ALL.filter(j=>ds(i,j)==1&&free(S,j)&&rk(o,j)<H-1)).slice(0,2);L.forEach(j=>S.b[j]=mk(S,'P',o,j,{d:1}));fx(S,'troy',{i,to:L,s:o,go:1})}
 if(S.caps.includes(i)&&p.t!='O'){S.caps=S.caps.filter(j=>j!=i);const a=(s+2)%4;if(S.dead[a]&&!S.dead[s]){const L=sacs(S,s);if(L.length){S.ask={k:'sac',s};fx(S,'capget',{i,s})}else{fx(S,'capget',{i,s});revive(S,s,null)}}else{fx(S,'capno',{i,s});recap(S)}}}
const sacs=(S,s)=>find(S,p=>p.s==s&&p.t!='K'&&p.t!='E'),recap=S=>{if(S.phase=='end')return;if(!S.dead.some(Boolean)){S.caps=[];S.capAt=0}else if(!S.caps.length&&!S.capAt)S.capAt=S.ply+CAPT};
function revive(S,s,i){const a=(s+2)%4;let j=i;if(i!=null){const p=S.b[i];S.b[i]=null;fx(S,'sac',{i,s,t:p.t})}else{const k=kingAt(S,s),z=0;j=near(S,k>=0?k:at(off(s)+4,row(s,0)),1)[0]}if(j==null)return;
 S.b[j]=mk(S,'K',a,at(off(a)+4,row(a,0)),{d:1,gt:S.tc[a]+1});S.dead[a]=0;S.rv[a]=1;for(const p of S.b)if(p&&p.s==a&&p.t!='K')delete p.st;fx(S,'revive',{i:j,s:a});recap(S)}
function goCap(S){if(!S.b.some(p=>p&&p.t=='O'))return;const L=find(S,(q,i)=>q.t!='K'&&!prot(S,q)&&O4.map(([a,b])=>[X(i)+a,Y(i)+b]).filter(([a,b])=>inn(a,b)).every(([a,b])=>{const n=S.b[at(a,b)];return n&&n.t=='O'&&tm(n.s)!=tm(q.s)}));if(L.length){fx(S,'surround',{hit:L});L.forEach(i=>kill(S,i,null))}}
function perfect(S,s){if(!has(S,s,'u04')||S.used['u04'+s])return;for(const[a,b]of[[1,0],[0,1],[1,1],[1,-1]])for(const i of ALL){const L=[0,1,2,3].map(k=>[X(i)+a*k,Y(i)+b*k]);if(!L.every(([x,y])=>inn(x,y)&&S.b[at(x,y)]?.s==s&&S.b[at(x,y)].d>=2))continue;const T=find(S,q=>tm(q.s)!=tm(s)&&q.t=='P'&&!prot(S,q));if(!T.length)return;S.used['u04'+s]=1;fx(S,'perfect',{c:L.map(([x,y])=>at(x,y)),hit:T,s});T.forEach(j=>kill(S,j,null));return}}

/* ── 차례 ── */
function finish(S,s){if(S.phase=='end'||S.ask||S.isp)return;if(S.tnt)S.tnt[s]=null;S.z.ft[s]=null;S.isx=null;goCap(S);perfect(S,s);if(S.phase=='end')return;
 if(!S.dead[s]&&S.xm[s]>0){S.xm[s]--;if(anyMove(S,s)){fx(S,'again',{s});S.um=null;return}}
 const T=S.trol;if(T&&T.s==s&&S.tc[s]>=T.tc){S.trol=null;const L=find(S,q=>tm(q.s)!=tm(s)&&!prot(S,q)&&!S.dead[q.s]);if(L.length&&!S.dead[s]){const i=L[ri(S,L.length)];S.ask={k:'trol',s:S.b[i].s,by:s,id:S.b[i].id};fx(S,'trolley',{i,s});return}}
 next(S)}
function next(S,dep=0){if(S.tnt)S.tnt[S.turn]=null;S.jack=0;S.um=null;S.isx=null;S.isp=null;if(S.iso)for(let i=0;i<N;i++){const p=S.iso.b[i];if(p&&p.s==S.turn&&!S.dead[p.s]&&p.inn!==S.ply&&--p.ix<=0){S.iso.b[i]=null;killSub(S,p,i,null,'islate');if(S.phase=='end')return}}S.ply++;let t=S.turn;do t=(t+S.dir)%4;while(S.dead[t]);S.turn=t;tick(S);if(S.phase=='end')return;
 if(S.ply>=MAXP){const v=[0,1].map(k=>S.b.reduce((n,p)=>n+(p&&tm(p.s)==k?p.t=='K'?20:VAL[p.t]:0),0));S.phase='end';S.win=v[0]==v[1]?2:v[0]>v[1]?0:1;fx(S,'end',{w:S.win,lim:1});return}
 while(S.dead[S.turn])S.turn=(S.turn+S.dir)%4;
 if(S.r<3&&S.ply>=PICKS[S.r]){offer(S);return}turnOn(S,dep)}
function turnOn(S,dep=0){const s=S.turn;S.tc[s]++;kitTurn(S,s);pack1Turn(S,s);
 if(has(S,s,'u72')&&S.tc[s]>=S.used['u72'+s]&&S.used['u72'+s]){S.used['u72'+s]=0;const L=mix(S,ALL.filter(i=>free(S,i)&&rk(s,i)>1&&rk(s,i)<8)).slice(0,2);L.forEach(i=>S.b[i]=mk(S,'P',s,i,{d:1}));fx(S,'deliver',{to:L,s})}
 if(has(S,s,'u113'))uno(S,s);
 if(!anyMove(S,s)&&dep<8){fx(S,'pass',{s});next(S,dep+1)}}
const UC='rygb';
function uno(S,s){let miss=0;for(let n=0;n<8;n++){const v=ri(S,96),k=v>=88?{col:'k',v:v<92?'W':'+4'}:{col:UC[v/22|0],v:v%22<16?(v%22>>1)+1:['S','S','R','R','+2','+2'][v%22-16]},L=S.unoL,ok=!S.used['uno'+s]||!L||k.col=='k'||k.col==L.col||k.v===L.v;
  fx(S,'uno',{s,card:k,ok:ok?1:0});if(!ok){if(++miss>2)return false;continue}S.used['uno'+s]=1;S.unoL=k.col=='k'?{col:UC[ri(S,4)],v:k.v}:k;
  if(typeof k.v=='number'){S.um={s,ply:S.ply,n:Math.max(2,k.v)};return false}
  if(k.v=='S')continue;
  if(k.v=='R'){const m=S.used['lm'+s];if(m&&S.b[m.t]&&S.b[m.t].id==m.id&&free(S,m.f)&&S.b[m.t].t!='P'){hop(S,m.t,m.f);fx(S,'undo',{i:m.t,to:m.f,s})}}
  const q=k.v=='+2'&&R(S)<.25?2:k.v=='+4'&&R(S)<.25?4:0;if(q){const T=mix(S,find(S,p=>tm(p.s)!=tm(s)&&p.t!='K'&&!prot(S,p))).slice(0,q);fx(S,'unohit',{hit:T,s});T.forEach(i=>kill(S,i,null))}
  return false}return false}
function tick(S){const P=S.ply;if(S.wx&&S.wx.un<=P)S.wx=null;if(S.fog&&S.fog.un<=P)S.fog=null;if(S.hail)S.hail=S.hail.filter(h=>{if(P<h.at)return true;const L=h.c.filter(j=>S.b[j]&&S.b[j].t!='K'&&!(S.b[j].s==h.s)&&!prot(S,S.b[j]));fx(S,'dxhail',{to:h.c,hit:L,i:h.c[0],s:h.s});L.forEach(j=>kill(S,j,null));return false});if(S.iso)for(const k of S.iso.cr.slice())if(P>=k.at)isoOpen(S,k);for(let k=S.walls.length;k--;)if(S.walls[k].un<=P){fx(S,'wallend',{i:S.walls[k].i});S.walls.splice(k,1)}
 for(let i=0;i<N;i++){const p=S.b[i];if(!p)continue;if(p.psn&&p.psn<=P){delete p.psn;fx(S,'psnend',{i});kill(S,i,null);continue}
  if(p.hb&&P>=p.hb.at){kitHatch(S,i);continue}
  if(p.t=='E'&&!p.hb&&P>=p.at){S.b[i]=null;const L=mix(S,find(S,q=>tm(q.s)!=tm(p.s)&&q.t!='K'&&!prot(S,q))).slice(0,5);fx(S,'dragon',{i,hit:L,s:p.s});L.forEach(j=>kill(S,j,null))}}
 /* 캡슐은 아군이 죽은 사람의 차례가 시작될 때, 왼쪽 절반과 오른쪽 절반에 1개씩 떨어짐 */
 if(S.capAt&&P>=S.capAt&&!S.caps.length&&S.dead[(S.turn+2)%4]&&!S.dead[S.turn]){const L=mix(S,MID.filter(i=>free(S,i)&&!S.traps.some(a=>a.i==i)&&!S.gate?.c.includes(i))),two=[L.find(i=>X(i)<8),L.find(i=>X(i)>7)].filter(i=>i!=null);if(two.length){S.caps=two;S.capAt=0;S.capL=S.ply+CAPL;fx(S,'capdrop',{i:two[0],to:two})}}}

/* ── 캐릭터 묶음 1 (1 루카 2 레온 3 바렛 12 진 13 레이븐 14 스카이 15 그레이브 16 하운드 17 라일라 18 리비 19 카시엘) ──
   1대1 능력을 16×12에 맞게 옮긴 것. 기물 표시: dk 취한 종류 · ex 폰 1칸 더 · qp 퀸처럼(끝나면 개구리) · fq 잡으면 퀸으로 · mk 의뢰 · ct 계약 · as 암살 · pr 예언 · shy 밀어냄 · gh 유령 · hid 잠복 */
const cnt=(S,k)=>S.used[k]=(S.used[k]||0)+1,pk=(S,L)=>L.length?L[ri(S,L.length)]:null,foes=(S,s,f)=>find(S,(p,i)=>tm(p.s)!=tm(s)&&!'KE'.includes(p.t)&&!prot(S,p)&&(!f||f(p,i))),owns=(S,s,f)=>find(S,(p,i)=>p.s==s&&!'KE'.includes(p.t)&&(!f||f(p,i))),noP=(p,s,j)=>!(p.t=='P'&&(rk(s,j)==H-1||rk(s,j)==0));
const frog=(S,i)=>{const p=S.b[i];if(!p||'KEOF'.includes(p.t)||p.jg||jgt(p.t))return false;delete p.vest;delete p.qp;p.t='F';return true};
/* 제거될 때: true 면 제거 끝 */
function pack1Kill(S,p,i,s,by){const c=-1;if(S.phase=='end')return false;
 if(p.gh)return true;
 if(c==17&&!S.dead[s]&&p.t!='E'&&R(S)<.1){(S.van=S.van||[]).push({p,s,at:S.tc[s]+1});fx(S,'dxpoof',{i,s});return true}
 if(c==18)(S.pot=S.pot||[0,0,0,0])[s]++;
 if(has(S,s,'u153')&&p.t!='E'&&(S.used['u153'+s]||0)<3){cnt(S,'u153'+s);(S.tomb=S.tomb||[]).push({t:p.t,s,i,at:S.tc[s]+4})}
 if(c==3&&p.t=='P'&&!S.dead[s]&&R(S)<.1){const j=pk(S,ALL.filter(j=>ds(i,j)==1&&free(S,j)&&rk(s,j)<H-1&&j!=i));if(j!=null){S.b[j]=mk(S,'P',s,j,{d:1});fx(S,'dxcrowd',{i,to:j,s})}}
 if(by&&tm(by.s)!=tm(s)){const z=by.s;
  if(p.mk===z){const j=pk(S,find(S,q=>q.s==z&&q.t=='P'));if(j!=null){S.b[j].t='Q';fx(S,'dxtarget',{i,to:j,s:z})}}
  if(has(S,z,'u122')&&cnt(S,'tip'+z)%3==0){const j=pk(S,find(S,q=>q.s==z&&q.t=='P'));if(j!=null){S.b[j].t='R';fx(S,'dxtip',{i:j,s:z})}}
  if(has(S,z,'u154')&&!'EO'.includes(p.t)&&(S.used['u154'+z]||0)<5){const j=near(S,i,1,j=>j!=i&&ds(i,j)<3&&noP(p,z,j))[0];if(j!=null){cnt(S,'u154'+z);S.b[j]=mk(S,p.t,z,j,{d:1,gh:S.tc[z]+2});fx(S,'dxghost',{i,to:j,s:z})}}
  if(p.ct===z){const L=foes(S,z,(q,j)=>ds(i,j)==1);fx(S,'dxct',{i,hit:L,s:z});L.forEach(j=>kill(S,j,null))}}
 return false}
/* 움직인 뒤 (o 기물 주인). true 면 그 기물이 사라짐 */
function pack1Go(S,p,i,o){delete p.ex;
 if(p.pr){const z=p.pr.s;delete p.pr;if(p.t!='K'){fx(S,'dxproph',{i,s:z});kill(S,i,null);return S.b[i]!==p}}
 if(p.as&&--p.as.n<1){const z=p.as.s;delete p.as;fx(S,'dxstab',{i,s:z});kill(S,i,null);return S.b[i]!==p}
 if(false){const f=pk(S,foes(S,o,q=>q.t=='P')),t=pk(S,MID.filter(j=>free(S,j)));if(f!=null&&t!=null){hop(S,f,t);fx(S,'dxjoke',{i:f,to:t,s:o})}}
 if(p.t!='K')for(const j of find(S,(q,j)=>q.shy&&tm(q.s)!=tm(o)&&ds(i,j)==1)){const a=X(i)+X(i)-X(j),b=Y(i)+Y(i)-Y(j);if(inn(a,b)&&free(S,at(a,b))&&noP(p,o,at(a,b))){hop(S,i,at(a,b));fx(S,'dxshove',{i,f:j,to:at(a,b),s:S.b[j].s});break}}
 return false}
/* 내 차례가 시작될 때 */
function pack1Turn(S,s){const c=-1,T=S.tc[s];
 if(S.van)S.van=S.van.filter(v=>{if(v.s!=s||T<v.at)return true;const L=ALL.filter(j=>free(S,j)&&noP(v.p,s,j)&&rk(s,j)<9);if(!L.length)return true;const j=v.to!=null&&free(S,v.to)?v.to:v.to!=null?near(S,v.to,1,j=>noP(v.p,s,j))[0]:pk(S,L);S.b[j]=v.p;fx(S,'dxback',{i:j,s});return false});
 if(S.tomb)S.tomb=S.tomb.filter(v=>{if(v.s!=s||T<v.at)return true;const j=near(S,v.i,1,j=>noP({t:v.t},s,j))[0];if(j==null)return true;S.b[j]=mk(S,v.t,s,j,{d:1});fx(S,'dxtomb',{i:j,s});return false});
 if(S.under)S.under=S.under.filter(v=>{if(v.s!=s||T<v.at)return true;const q=S.b[v.to];let j=v.to;if(q&&(tm(q.s)==tm(s)||q.t=='K'||q.t=='E'||prot(S,q))||!q&&!free(S,j))j=near(S,v.to,1,j=>noP(v.p,s,j))[0];else if(q){kill(S,j,v.p);if(S.b[j])j=near(S,v.to,1,j=>noP(v.p,s,j))[0]}S.b[j]=v.p;v.p.d++;fx(S,'dxup',{i:j,s,x:q?1:0});return false});
 for(let i=0;i<N;i++){const p=S.b[i];if(!p||p.s!=s)continue;if(p.gh&&T>p.gh){S.b[i]=null;fx(S,'dxfade',{i,s});continue}if(p.hid&&T>=p.hid)delete p.hid;if(p.qp&&T>p.qp){delete p.qp;frog(S,i);fx(S,'dxfrog',{to:[i],i,s})}if(p.dk)delete p.dk;
  if(p.pr&&T>p.pr.un){const z=p.pr.s;delete p.pr;const j=pk(S,find(S,q=>q.s==z&&q.t=='P'));if(j!=null){fx(S,'dxmiss',{i:j,s:z});kill(S,j,null)}}}
 if(has(S,s,'u161')&&T%4==0){const j=pk(S,find(S,p=>p.s==s&&p.t=='P'&&!p.vest));if(j!=null){S.b[j].vest=1;fx(S,'dxdrop',{i:j,s})}}
 if(has(S,s,'u121'))for(const p of S.b)if(p&&p.s==s&&p.t=='P'&&R(S)<.6)p.dk='BRQk'[ri(S,4)];
 if(c==12&&T%5==0){const j=pk(S,find(S,p=>p.s==s&&p.t=='P'&&!p.ex));if(j!=null){S.b[j].ex=1;fx(S,'dxsale',{i:j,s})}}}
/* 고유 증강을 고를 때 */
function pack1Pick(S,s,c,k,l,own,foe,K){if(!BCH.includes(c)||c<1||c>3&&c<12)return false;const id='u'+c+k,pw=()=>own(p=>p.t=='P'),star=(to,hit)=>fx(S,'dostar',{s,c,n:k,i:K,to:to||[],hit:hit||[]}),turn=(L,t)=>{L.forEach(i=>S.b[i].t=t);star(L);return true};
 if(id=='u10')return turn(own(p=>p.t=='B'),'R');if(id=='u12')return turn(mix(S,pw()).slice(0,2),'R');if(id=='u13')return turn(own(p=>p.t=='N'),'R');if(id=='u24')return turn(mix(S,pw()).slice(0,2),'Q');
 if(id=='u22'){const L=mix(S,foe(p=>p.t=='P')).slice(0,ri(S,5));L.forEach(i=>{S.b[i].s=s;S.b[i].d=1;S.b[i].o=i});star(L);return true}
 if(id=='u34'){const ok=R(S)<.5,L=ok?pw():mix(S,pw()).slice(0,4);if(ok)S.used['rv'+s]=1;else L.forEach(i=>S.b[i]=null);fx(S,'dostar',{s,c,n:k,i:K,to:ok?L:[],hit:[],ok:ok?1:0});return true}
 if(id=='u123'){const L=mix(S,foe()).slice(0,4);L.forEach(i=>S.b[i].st=S.tc[S.b[i].s]+3);star(L);return true}
 if(id=='u124'){const L=cellsFor(S,s,id,l);(S.seat=S.seat||[]).push(...L.map(i=>({i,s})));star(L);return true}
 if(id=='u130'||id=='u132'||id=='u133'){const L=mix(S,foe(p=>id=='u130'||p.t!='P')).slice(0,id=='u133'?2:id=='u130'?1:2);L.forEach(i=>id=='u130'?S.b[i].mk=s:id=='u132'?S.b[i].ct=s:S.b[i].as={s,n:2});star(L);return true}
 if(id=='u152'){const i=cellsFor(S,s,id,l)[0];if(i!=null)S.b[i].shy=1;star(i!=null?[i]:[]);return true}
 if(id=='u160'){const L=[...mix(S,pw()).slice(0,4),...mix(S,own(p=>!'KP'.includes(p.t))).slice(0,1)];L.forEach(i=>S.b[i].vest=1);star(L);return true}
 if(id=='u161'){S.used['sup'+s]=1;star();return true}
 if(id=='u172'){const L=pw();L.forEach(i=>S.b[i].dove=1);star(L);return true}
 if(id=='u174'){S.used['c1'+s]=0;S.aug[s].push('c1');star();return true}
 if(id=='u180'){const L=mix(S,foe(p=>p.t=='Q')).slice(0,1);L.forEach(i=>{if(frog(S,i))S.b[i].fq=1});star(L);return true}
 if(id=='u181'){const i=cellsFor(S,s,id,l)[0];if(i!=null)S.b[i]=null;const L=mix(S,foe(p=>!jgt(p.t))).slice(0,4);L.forEach(i=>frog(S,i));star(L,i!=null?[i]:[]);return true}
 star();return true}
/* 버튼 증강: m 쓸 수 있는 횟수 · tg 고를 것 (o 내 기물, f 상대 기물, p 상대 폰, e 빈칸, c 아무 칸, j 앞으로 뛸 기물, d 땅속으로 갈 칸) · fr 차례를 안 씀 */
const XB={u120:{m:1,fr:1},u131:{tg:'f'},u134:{tg:'o',m:2},u140:{m:2},u141:{m:2},u142:{tg:'c',m:2},u143:{m:1},u144:{m:3},u150:{tg:'od',m:3},u151:{tg:'j',m:4},u162:{m:2},u163:{m:2},u164:{tg:'c',m:1},u170:{tg:'oo',m:3},u171:{tg:'oe',m:2},u172:{tg:'ve',m:6},u173:{tg:'op',m:1},u182:{tg:'o',m:1},u183:{m:2},u184:{},u190:{m:2},u191:{tg:'f',m:3},u192:{m:1},u193:{tg:'o',m:2}};
const xId=(S,s,k)=>'u'+S.ch[s]+k,xLeft=(S,s,k)=>{const id=xId(S,s,k),u=S.used['x'+id+s]||0;return id=='u131'?Math.floor(S.kills[s]/3)-u:id=='u184'?(S.pot?.[s]>2?1:0):(XB[id]?.m||0)-u},xWait=(S,s,k)=>Math.max(0,(S.used['xc'+k+s]||0)-S.tc[s]);
const xFwd=(S,s,i)=>{const y=Y(i)+fw(s)*4;return y>=0&&y<H?at(X(i),y):-1};
function xTg(S,s,k,sel=[]){const z=XB[xId(S,s,k)].tg?.[sel.length];if(!z)return[];const a=sel[0];
 return z=='o'?owns(S,s,(p,i)=>i!==a&&!p.gh):z=='v'?owns(S,s,p=>p.t=='P'&&p.dove):z=='f'?foes(S,s):z=='p'?foes(S,s,p=>p.t=='P'):z=='e'?ALL.filter(j=>free(S,j)&&noP(S.b[a]||{},s,j)):z=='c'?ALL.slice():z=='j'?owns(S,s,(p,i)=>{const j=xFwd(S,s,i),q=S.b[j];return j>=0&&(free(S,j)||q&&tm(q.s)!=tm(s)&&!'KE'.includes(q.t)&&!prot(S,q))}):z=='d'?ALL.filter(j=>j!=a&&ds(a,j)<=6&&noP(S.b[a]||{},s,j)&&(free(S,j)||S.b[j]&&tm(S.b[j].s)!=tm(s)&&!'KE'.includes(S.b[j].t))):[]}
const xOk=(S,s,k)=>S.phase=='play'&&S.turn==s&&!S.ask&&!S.dead[s]&&S.isx==null&&S.isp==null&&!!XB[xId(S,s,k)]&&has(S,s,xId(S,s,k))&&xLeft(S,s,k)>0&&!xWait(S,s,k)&&(!XB[xId(S,s,k)].tg||xTg(S,s,k).length>0);
const cross=(i)=>[[0,0],...O4].map(([a,b])=>[X(i)+a,Y(i)+b]).filter(([a,b])=>inn(a,b)).map(([a,b])=>at(a,b));
function xUse(S,s,k,L){if(!xOk(S,s,k))return false;const id=xId(S,s,k),B=XB[id],tg=B.tg||'';if(L.length!=tg.length)return false;for(let n=0;n<L.length;n++)if(!xTg(S,s,k,L.slice(0,n)).includes(L[n]))return false;S.fx=[];const[a,b]=L,p=S.b[a],K=kingAt(S,s),go=(x,o)=>fx(S,x,{s,i:K,...o});if(id!='u184')cnt(S,'x'+id+s);S.used['xc'+k+s]=S.tc[s]+(B.fr?0:3);
 if(id=='u120'){S.xm[s]=(S.xm[s]||0)+1;go('dxshot');S.n++;return true}
 if(id=='u131'){go('dxgun',{i:a,hit:[a]});kill(S,a,null)}
 if(id=='u134'){p.gt=S.tc[s]+3;p.hid=S.tc[s]+2;go('dxhide',{i:a})}
 if(id=='u140'){S.wx={k:'rain',s,un:S.ply+10};go('dxrain')}
 if(id=='u141'||id=='u162'){S.fog={s,un:S.ply+(k==1?14:9),all:k==1?1:0};go(k==1?'dxfog':'dxflash')}
 if(id=='u142'){(S.hail=S.hail||[]).push({c:cross(a),at:S.ply+8,s});go('dxhail0',{i:a,to:cross(a)})}
 if(id=='u143'){const mv=[];for(const i of mix(S,find(S,q=>!'KEO'.includes(q.t)&&q.s!=s&&!(S.tc[q.s]<=(q.st||-1))))){const q=S.b[i],j=pk(S,ALL.filter(j=>ds(i,j)>0&&ds(i,j)<(tm(q.s)!=tm(s)?3:2)&&free(S,j)&&noP(q,q.s,j)));if(j!=null){hop(S,i,j);mv.push(j)}}go('dxtyph',{to:mv})}
 if(id=='u144'){const T=mix(S,foes(S,s)).slice(0,3);T.forEach(i=>S.b[i].st=S.tc[S.b[i].s]+2);go('dxheat',{to:T})}
 if(id=='u150'){S.b[a]=null;(S.under=S.under||[]).push({p,s,to:b,at:S.tc[s]+1});go('dxdig',{i:a})}
 if(id=='u151'){const j=xFwd(S,s,a),q=S.b[j];go('dxjump',{i:a,to:j});if(q)kill(S,j,p);if(!S.b[j]){hop(S,a,j);p.d++;S.lm={f:a,t:j,s};arrive(S,s,j)}}
 if(id=='u163'){const T=S.traps.filter(t=>tm(t.s)!=tm(s)).map(t=>t.i),Z=find(S,q=>q.tr&&tm(q.s)!=tm(s));S.traps=S.traps.filter(t=>tm(t.s)==tm(s));Z.forEach(i=>delete S.b[i].tr);if(S.fog&&tm(S.fog.s)!=tm(s))S.fog=null;foes(S,s,q=>q.hid).forEach(()=>0);for(const q of S.b)if(q&&q.hid&&tm(q.s)!=tm(s)){delete q.hid;delete q.gt}go('dxflare',{to:[...T,...Z]})}
 if(id=='u164'){const T=cross(a).filter(j=>S.b[j]&&S.b[j].t!='K'&&!prot(S,S.b[j]));go('dxnade',{i:a,hit:T});T.forEach(j=>kill(S,j,null))}
 if(id=='u170'||id=='u173'){const q=S.b[b];S.b[a]=q;S.b[b]=p;go(k?'dxguest':'dxswap',{i:a,to:b});if(p.t=='P'&&rk(s,b)==H-1)p.t='Q'}
 if(id=='u171'){S.b[a]=null;(S.van=S.van||[]).push({p,s,at:S.tc[s]+2,to:b});go('dxbox',{i:a})}
 if(id=='u172'){delete p.dove;hop(S,a,b);p.d++;go('dxdove',{i:a,to:b})}
 if(id=='u182'){p.qp=S.tc[s]+3;go('dxcurse',{i:a})}
 if(id=='u183'){const T=owns(S,s,q=>q.t=='B'),o=[];T.forEach(i=>{const j=pk(S,MID.filter(j=>free(S,j)));if(j!=null){hop(S,i,j);o.push(j)}});go('dxbroom',{to:o})}
 if(id=='u184'){const n=S.pot[s];S.pot[s]=0;let T=[];if(n>14){T=foes(S,s,q=>!jgt(q.t));T.forEach(i=>frog(S,i))}else if(n>4){const j=pk(S,foes(S,s,q=>q.t=='R'))??pk(S,foes(S,s,q=>'BN'.includes(q.t)));if(j!=null){T=[j]}}else{T=mix(S,ALL.filter(j=>free(S,j)&&rk(s,j)>0&&rk(s,j)<4)).slice(0,3);T.forEach(j=>S.b[j]=mk(S,'P',s,j,{d:1}))}go('dxpot',{n,to:T});if(n>4&&n<15)T.forEach(j=>kill(S,j,null))}
 if(id=='u190'){const n=ri(S,3);let j=n==0?pk(S,find(S,q=>q.s==s&&q.t=='P')):n==1?pk(S,foes(S,s)):pk(S,owns(S,s));go('dxtaro',{n,to:j!=null?[j]:[]});if(j!=null){if(n)kill(S,j,null);else S.b[j].t='Q'}}
 if(id=='u191'){p.pr={s,un:S.tc[p.s]+3};go('dxeye',{i:a})}
 if(id=='u192'){const T=mix(S,foes(S,s,q=>q.t!='P')).slice(0,3);T.forEach(i=>S.b[i].st=S.tc[S.b[i].s]+3);go('dxbind',{to:T})}
 if(id=='u193'){const j=free(S,p.o)?p.o:near(S,p.o,1,j=>noP(p,s,j))[0];if(j!=null){hop(S,a,j);delete p.st;delete p.psn;delete p.pr}go('dxclock',{i:a,to:j??a})}
 S.n++;if(S.phase!='end')finish(S,s);return true}
/* 봇: 버튼 증강 */
function xBot(S,s,rnd){const c=S.ch[s];if(!S.aug[s].some(k=>XB[k])||S.isx!=null)return null;const k0=kingAt(S,s);if(k0>=0&&threat(S,1-tm(s)).has(k0))return null;
 for(let k=0;k<5;k++){if(!xOk(S,s,k)||rnd()>.22)continue;const id=xId(S,s,k),tg=XB[id].tg||'',L=[];if(id=='u163'&&!S.traps.some(t=>tm(t.s)!=tm(s)))continue;if(id=='u184'&&S.pot[s]<5&&rnd()<.6)continue;let bad=0;
  for(const z of tg){const O=xTg(S,s,k,L);if(!O.length){bad=1;break}const v=i=>{const q=S.b[i],r=rnd();if(z=='c')return cross(i).reduce((n,j)=>{const w=S.b[j];return n+(w&&w.t!='K'?(tm(w.s)==tm(s)?-1.2:1)*vOf(w):0)},0)+r*.2;if(z=='f')return vOf(q)+r;if(z=='d')return(q?vOf(q)*2:0)+r;if(z=='j'){const w=S.b[xFwd(S,s,i)];return(w?vOf(w)*2:0)-vOf(q)*.3+r}if(z=='o')return(id=='u182'||id=='u150'?-vOf(q)*.4:id=='u193'?(q.d>2?1:0):0)+r*2;if(z=='e')return(S.caps.some(j=>ds(i,j)<3)?2:0)+rk(s,i)*.08+r;return r};
   let o=null,bv=-1e9;for(const i of O){const w=v(i);if(w>bv){bv=w;o=i}}if(z=='c'&&bv<3||z=='j'&&bv<.4){bad=1;break}L.push(o)}
  if(!bad)return['x',k,L]}return null}

/* ── 역할 ── 탱커 t: 아군 기물이 잡힐 때 내 기물을 대신 보냄 (내 차례 3번마다) · 딜러 d: 룩·비숍·퀸이 끝까지 감 · 서포터 h: 내 차례마다 기물 1개를 아군에게 · 암살자 a: 기본 규칙 */
const RLE={};'t:1,2,15,16,21,25,27,28;d:0,3,9,10,11,14,22,26,29,31,34,35;h:5,6,7,12,20,23,24,32;a:4,8,13,17,18,19,30,33,36'.split(';').forEach(l=>l.slice(2).split(',').forEach(c=>RLE[c]=l[0]));
const TKCD=3,roleOf=(S,s)=>RLE[S.ch[s]],tankL=(S,s)=>find(S,p=>p.s==s&&!'KE'.includes(p.t)&&!p.gh),tankCd=(S,s)=>Math.max(0,(S.tkc?.[s]||0)-S.tc[s]);
function tankAsk(S,s,f,t){const q=S.b[t],p=S.b[f];if(!q||'KPE'.includes(q.t)||q.vest||q.gh||S.dead[q.s]||tm(q.s)==tm(p.s))return false;const z=(q.s+2)%4;if(roleOf(S,z)!='t'||S.dead[z]||tankCd(S,z)||!tankL(S,z).length||S.cov&&(S.cov[z]>0||S.cov[q.s]>0))return false;S.ask={k:'tank',s:z,by:s,f,t};fx(S,'rlask',{i:t,f,s:z});return true}
function tankAns(S,s,i){const{by,f,t}=S.ask;if(i>=0&&!tankL(S,s).includes(i))return false;S.fx=[];S.ask=null;if(i<0)return goMv(S,by,f,t);const p=S.b[f];S.lm={f,t,s:by};p.d++;S.used['lm'+by]=0;(S.tkc=S.tkc||[0,0,0,0])[s]=S.tc[s]+TKCD;fx(S,'rlsub',{i:t,f:i,a:f,s});kill(S,i,p);S.n++;if(S.phase!='end')finish(S,by);return true}
function goMv(S,s,f,t){const id=S.b[f].id,qt=S.b[t]&&S.b[t].t;if(S.used['h'+s])S.used['h'+s]--;const j=doMove(S,s,f,t);S.used['lm'+s]={f,t:j,id};if(S.phase!='end'){arrive(S,s,j);aft2(S,s,id,S.fx.some(e=>e.k=='take'&&e.i==t)?qt:null)}S.n++;finish(S,s);return true}
const giftOk=(S,s)=>S.phase=='play'&&S.turn==s&&!S.ask&&!S.dead[s]&&!S.dead[(s+2)%4]&&S.isx==null&&S.isp==null&&!S.tnt?.[s]&&!S.z.ft[s]&&roleOf(S,s)=='h'&&S.gv?.[s]!=S.tc[s]&&giftL(S,s).length>0,giftL=(S,s)=>find(S,p=>p.s==s&&!'KE'.includes(p.t)&&!p.gh&&!p.hid&&!p.fk);
function gift(S,s,i){if(!giftOk(S,s)||!giftL(S,s).includes(i))return false;const p=S.b[i],a=(s+2)%4,o={...p};p.s=a;for(const k of['st','gt','shl','qp'])if(p[k]!=null){const n=p[k]-S.tc[s];if(n>=0)p[k]=S.tc[a]+n;else delete p[k]}p.o=i;p.d=Math.max(1,p.d);if(!anyMove(S,s)){S.b[i]=o;return false}S.fx=[];(S.gv=S.gv||[-1,-1,-1,-1])[s]=S.tc[s];fx(S,'rlgift',{i,f:kingAt(S,s),to:kingAt(S,a),s});S.n++;return true}
function giftBot(S,s,rnd){if(!giftOk(S,s)||S.tc[s]<4||rnd()>.12)return null;const a=(s+2)%4,E=threat(S,1-tm(s)),L=giftL(S,s).filter(i=>'NBR'.includes(S.b[i].t)&&!E.has(i)),n=z=>S.b.filter(p=>p&&p.s==z&&!'KP'.includes(p.t)).length;if(!L.length||n(s)<=n(a)&&roleOf(S,a)!='d')return null;L.sort((x,y)=>S.b[y].d-S.b[x].d||x-y);return['g',L[0]]}
/* ── 능력 ── 탱커 t · 딜러 d · 서포터 h · 암살자 a
   KIT[캐릭터]={r 역할, cd 능력 대기(내 차례), a·u 능력·궁극기에서 고를 것 (e 빈칸, f 상대 기물, o 내 기물, w 우리 팀 기물, g 무덤 자리)}
   S.kc 다음에 능력을 쓸 수 있는 내 차례 · S.ku 궁극기 씀 */
const KIT={1:{r:'t',cd:3,a:'e',u:''},2:{r:'t',cd:6,a:'f',u:''},15:{r:'t',cd:6,a:'g',u:''},16:{r:'t',cd:5,a:'e',u:''},21:{r:'t',cd:5,a:'w',u:''},25:{r:'t',cd:6,a:'e',u:''},27:{r:'t',cd:6,a:'w',u:''},28:{r:'t',cd:4,a:'w',u:''}};
const mate=(s,z)=>tm(s)==tm(z),kList=(S,k)=>S[k]||(S[k]=[]);
function kitStart(S,s){S.kc=S.kc||[2,2,2,2];S.ku=S.ku||[0,0,0,0];if(S.ch[s]==22)S.b[kingAt(S,s)].ln='N';if(S.ch[s]==9)S.z.chg[s]=2}
/* 우리 팀만 지나가는 칸: 성벽·껍질 벽(S.walls 의 tm)은 wall 에서, 검문소는 여기서 */
const kitBar=(S,j,s)=>!!S.chk&&S.chk.some(c=>c.i==j&&!mate(c.s,s));
/* 왕좌: 킹 주변 5×5의 아군은 안 잡힘. 거체는 폰·나이트·비숍에게 안 잡힘 */
const kitSafe=(S,p,q,j)=>!!q.big&&'PNB'.includes(p.t)||!!S.thr&&q.t!='K'&&S.thr.some(h=>mate(h.s,q.s)&&!S.dead[h.s]&&S.tc[h.s]<h.un&&(k=>k>=0&&ds(k,j)<3)(kingAt(S,h.s)));
/* 왕명: 지목된 기물만, 부른 킹 쪽으로만 */
function kitMv(S,s,f){const l=mv2(S,s,f,gen(S,f)),o=S.tnt?.[s];if(!o||S.turn!=s)return l;if(S.b[f].id!=o.id)return[];const k=kingAt(S,o.s);return k<0?l:l.filter(t=>ds(t,k)<ds(f,k))}
/* 증강·능력으로 제거될 때 막기: 드론 */
function kitGuard(S,p,i){if(p.t=='K'||p.gh)return false;if(p.dr){delete p.dr;fx(S,'fkdrone1',{i,s:p.s});return true}return false}
/* 전원 엄호 */
function kitCover(S,q,t){if(!S.cov)return false;for(let z=0;z<4;z++)if(S.cov[z]>0&&mate(z,q.s)){const j=find(S,(p,i)=>mate(p.s,z)&&p.vest&&i!=t&&p.t!='K')[0];if(j==null)continue;S.cov[z]--;delete S.b[j].vest;fx(S,'fkcover',{i:t,f:j,s:z});return true}return false}
function kitKill(S,p,i,s,by){if(p.gh||p.hb)return false;
 if(p.dr&&by){const a=S.b.findIndex(q=>q===by);by.st=Math.max(by.st||0,S.tc[by.s]+1);fx(S,'fkzap',{i,s,f:a})}
 if(p.emb){delete p.emb;const j=near(S,i,1,j=>ds(i,j)<3)[0];if(j!=null){S.b[j]=mk(S,'E',s,j,{at:1e9,hb:{t:p.t,at:S.ply+8}});fx(S,'fkegg',{i,to:j,s});return true}}
 return kill2(S,p,i,s,by)}
function kitKing(S,p,i,s){gone2(S,s);if(S.phx?.[s]&&S.tc[s]<S.phx[s]){S.phx[s]=0;const j=near(S,p.o,1)[0];if(j!=null){S.b[j]=mk(S,'E',s,j,{at:1e9,hb:{t:'K',at:S.ply+9}});fx(S,'fkegg',{i,to:j,s,kg:1})}}}
function kitHatch(S,i){const p=S.b[i],h=p.hb,s=p.s;if(h.t=='K'){if(!S.dead[s])return void(S.b[i]=null);S.b[i]=mk(S,'K',s,at(off(s)+4,row(s,0)),{d:1,gt:S.tc[s]+1});S.dead[s]=0;recap(S)}else S.b[i]=mk(S,h.t,s,i,{d:1});fx(S,'fkhatch',{i,s,kg:h.t=='K'?1:0})}
/* 어떤 칸에 도착 */
function kitArr(S,i){const p=S.b[i],s=p.s;delete p.shl;arr2(S,i);if(S.b[i]!==p)return;
 if(S.box){const k=S.box.findIndex(b=>b.i==i);if(k>=0){const b=S.box.splice(k,1)[0];if(mate(b.s,s)){p.vest=1;fx(S,'fkvest',{i,s:b.s})}else fx(S,'fkbreak',{i,s:b.s})}}
 if(S.stn)S.stn=S.stn.filter(t=>{if(t.i!=i)return true;fx(S,'fkbreak',{i,s:t.s});return false});
 if(S.chk&&p.t!='K')for(const c of S.chk)if(!mate(c.s,s)&&ds(c.i,i)==1){p.st=Math.max(p.st||0,S.tc[s]+1);fx(S,'fkstop',{i,f:c.i,s:c.s});break}
 if(p.big&&S.lm&&S.lm.t==i)kitPush(S,i,s)}
/* i 옆의 상대 기물을 1칸 밀어냄 */
function kitPush(S,i,s,L){const mv=[];for(const j of L||ALL.filter(j=>ds(i,j)==1)){const q=S.b[j];if(!q||mate(q.s,s)||'KE'.includes(q.t))continue;const a=X(j)+Math.sign(X(j)-X(i)),b=Y(j)+Math.sign(Y(j)-Y(i));if(inn(a,b)&&free(S,at(a,b))&&noP(q,q.s,at(a,b))){hop(S,j,at(a,b));mv.push(at(a,b))}}if(mv.length)fx(S,'fkpush',{i,to:mv,s})}
function kitTurn(S,s){const T=S.tc[s];turn2(S,s);if(S.phase=='end')return;if(S.tnt?.[s]&&!S.b.some((p,f)=>p&&mine(S,s,p)&&kitMv(S,s,f).length))S.tnt[s]=null;
 for(const p of S.b)if(p&&p.s==s&&p.shl&&T>=p.shl)delete p.shl;
 if(S.fnd)S.fnd=S.fnd.filter(f=>{if(f.s!=s||T<f.at)return true;if(!free(S,f.i)&&!(S.b[f.i]&&mate(S.b[f.i].s,s)))return true;S.walls.push({i:f.i,s,tm:tm(s),un:S.ply+24});fx(S,'fkwall',{to:[f.i],i:f.i,s});return false});
 if(S.chk)S.chk=S.chk.filter(c=>c.s!=s||T<c.un);
 if(S.thr)S.thr=S.thr.filter(h=>h.s!=s||T<h.un);
 if(S.trt)for(const h of S.trt.slice()){if(h.s!=s)continue;if(T>=h.un){S.trt=S.trt.filter(x=>x!==h);continue}for(const c of h.c)kitPush(S,c-fw(s)*W,s,ALL.filter(j=>ds(c,j)==1&&!h.c.includes(j)&&rk(s,j)>=rk(s,c)))}
 if(S.stn)S.stn=S.stn.filter(t=>{if(t.s!=s)return true;if(!S.b.some((p,j)=>p&&mate(p.s,s)&&p.t!='E'&&ds(j,t.i)==1))return true;if(++t.n<3){fx(S,'fkpray',{i:t.i,s});return true}if(!free(S,t.i))return true;S.b[t.i]=mk(S,t.t,t.z,t.i,{d:1});fx(S,'fkrise',{to:[t.i],i:t.i,s});return false});
 if(S.dog)S.dog=S.dog.filter(g=>{if(g.s!=s)return true;const K=[s,(s+2)%4].map(z=>kingAt(S,z)).filter(k=>k>=0),d=j=>Math.min(...K.map(k=>ds(k,j))),L=foes(S,s).sort((a,b)=>d(a)-d(b)||ds(a,g.i)-ds(b,g.i)||a-b);if(!K.length||!L.length||g.n--<=0){fx(S,'fkdogoff',{i:g.i,s});return false}
   const t=L[0],f=g.i;let x=X(f),y=Y(f);for(let n=0;n<5&&ds(at(x,y),t)>0;n++){x+=Math.sign(X(t)-x);y+=Math.sign(Y(t)-y)}g.i=at(x,y);if(g.i!=t){fx(S,'fkdog',{i:f,to:g.i,s});return true}const q=S.b[t],w='PNBFZGMYS'.includes(q.t);fx(S,'fkbite',{i:t,f,s,hit:w?[t]:[]});if(w)kill(S,t,null);else q.st=S.tc[q.s]+2;return true})}
const kitWait=(S,s)=>Math.max(0,(S.kc?.[s]||0)-S.tc[s]);
function kitTg(S,s,k,sel=[]){const z=kitSeq(S,s,k)?.[sel.length],c=S.ch[s];if(!z)return[];if(roleOf(S,s)!='t')return tg2(S,s,k,z,sel);
 return z=='f'?foes(S,s):z=='o'?owns(S,s,p=>!p.gh):z=='w'?find(S,p=>mate(p.s,s)&&!S.dead[p.s]&&!'KE'.includes(p.t)&&!p.gh&&(c!=28||!p.shl)&&(c!=27||!p.emb)&&(c!=21||!p.dr)):z=='e'?ALL.filter(j=>free(S,j)&&rk(s,j)<9&&!S.b.some((p,i)=>p&&p.t=='K'&&ds(i,j)<2&&!mate(p.s,s))&&!(S.fnd||[]).some(f=>f.i==j)&&!(S.box||[]).some(f=>f.i==j)&&!(S.chk||[]).some(f=>f.i==j)):z=='g'?[...new Set((S.grv||[]).filter(g=>mate(g.s,s)&&!S.dead[g.s]&&free(S,g.i)&&!(S.stn||[]).some(t=>t.i==g.i)).map(g=>g.i))]:[]}
const kitMax=(S,s)=>{const c=S.ch[s],n=(k,f)=>(S[k]||[]).filter(f).length,own=o=>o.s==s;return c==1?n('fnd',own)+S.walls.filter(w=>w.s==s&&w.tm!=null).length<5:c==16?n('box',own)<3:c==25?n('chk',own)<2:c==15?n('stn',own)<2:c==21?S.b.filter(p=>p&&p.dr&&mate(p.s,s)).length<3:c==27?S.b.filter(p=>p&&p.emb&&mate(p.s,s)).length<2:true};
const kitOk=(S,s,k)=>S.phase=='play'&&S.turn==s&&!S.ask&&!S.dead[s]&&S.isx==null&&S.isp==null&&kitSeq(S,s,k)!=null&&!S.tnt?.[s]&&!S.z.ft[s]&&(k?!S.ku[s]&&S.tc[s]>4:roleOf(S,s)!='t'||!kitWait(S,s)&&kitMax(S,s))&&(roleOf(S,s)=='t'||ok2(S,s,k))&&(!kitSeq(S,s,k)||kitTg(S,s,k).length>0)&&(!k||S.ch[s]!=15||(S.grv||[]).some(g=>mate(g.s,s)&&g.t=='P'))&&(!k||S.ch[s]!=21||S.b.some(p=>p&&p.s==s&&'QR'.includes(p.t)&&!p.big));
function kitUse(S,s,k,L){if(k<0||k>1||!kitOk(S,s,k))return false;const c=S.ch[s],tg=kitSeq(S,s,k),fr=kitFree(S,s,k);if(L.length>tg.length||L.length<(!k&&KIT[c].mn||tg.length))return false;for(let n=0;n<L.length;n++)if(!kitTg(S,s,k,L.slice(0,n)).includes(L[n]))return false;
 S.fx=[];const a=L[0],p=S.b[a],K=kingAt(S,s),go=(x,o)=>fx(S,x,{s,i:K,...o}),T=S.tc[s];if(k)S.ku[s]=1;else S.kc[s]=T+KIT[c].cd+1;if(roleOf(S,s)!='t'){use2(S,s,k,L,go);S.n++;if(S.phase!='end'&&!fr)finish(S,s);return true}
 if(c==1){if(!k){kList(S,'fnd').push({i:a,s,at:T+2});go('fkbase',{i:a})}else{const C=ALL.filter(j=>ds(j,K)==1&&free(S,j));C.forEach(j=>S.walls.push({i:j,s,tm:tm(s),un:S.ply+20}));go('fkcastle',{to:C})}}
 if(c==2){if(!k){(S.tnt=S.tnt||[null,null,null,null])[p.s]={id:p.id,s};go('fkorder',{f:K,i:a})}else{kList(S,'thr').push({s,un:T+4});S.b[K].st=T+3;go('fkthrone')}}
 if(c==16){if(!k){kList(S,'box').push({i:a,s});go('fkbox',{i:a})}else{(S.cov=S.cov||[0,0,0,0])[s]=3;const C=mix(S,owns(S,s,q=>!q.vest)).slice(0,3);C.forEach(j=>S.b[j].vest=1);go('fkguard',{to:C})}}
 if(c==28){if(!k){p.shl=T+4;if(p.s!=s)p.shl=S.tc[p.s]+4;go('fkshell',{i:a})}else{const d=fw(s)*W,C=[-1,0,1].map(x=>[X(K)+x,Y(K)+fw(s)]).filter(([x,y])=>inn(x,y)).map(([x,y])=>at(x,y)).filter(j=>!wall(S,j)&&!S.caps.includes(j)&&!isH(S,j)&&(!S.b[j]||mate(S.b[j].s,s)));C.forEach(j=>S.walls.push({i:j,s,tm:tm(s),sh:1,un:S.ply+16}));if(C.length)kList(S,'trt').push({s,c:C,un:T+4});go('fkturt',{to:C})}}
 if(c==15){if(!k){const n=S.grv.findLastIndex(g=>g.i==a),g=S.grv.splice(n,1)[0];kList(S,'stn').push({i:a,t:g.t,z:g.s,s,n:0});go('fkstone',{i:a})}else{const G=S.grv.filter(g=>mate(g.s,s)&&g.t=='P'&&free(S,g.i)&&noP({t:'P'},g.s,g.i)),C=[];for(const g of G){if(S.b[g.i]||S.dead[g.s])continue;S.b[g.i]=mk(S,'P',g.s,g.i,{d:1,np:1,gh:S.tc[g.s]+2});C.push(g.i)}go('fkyard',{to:C})}}
 if(c==25){if(!k){kList(S,'chk').push({i:a,s,un:T+4});go('fkgate',{i:a})}else{for(const o of[-1,1]){const j=at(Math.max(0,Math.min(W-1,X(K)+o)),Y(K));kList(S,'dog').push({i:j,s,n:3})}go('fkdogs')}}
 if(c==21){if(!k){p.dr=1;go('fkdrone',{i:a})}else{const j=find(S,q=>q.s==s&&q.t=='Q'&&!q.big)[0]??find(S,q=>q.s==s&&q.t=='R'&&!q.big)[0];S.b[j].big=1;go('fkgiant',{i:j})}}
 if(c==27){if(!k){p.emb=1;go('fkember',{i:a})}else{(S.phx=S.phx||[0,0,0,0])[s]=T+4;go('fkphx')}}
 S.n++;if(S.phase!='end')finish(S,s);return true}
/* ══ 능력 묶음 2: 딜러 · 서포터 · 암살자 ══ 상태는 S.z 에 모음 (사람마다 [0,0,0,0] 또는 목록)
   고를 것: f 상대 · o 내 기물 · q 내 폰(여러 개) · P 내 폰 · w 우리 팀 · y 옆의 우리 팀 · e 빈칸 · c 아무 칸 · C 세로줄 · m 메뉴 · n 별 자리 · s 저격 · t 수혈 · z 혼 · x 조종할 칸 · d 그 기물이 갈 칸 · D 발도 칸
   fr 차례를 안 씀 · mn 최소 개수 */
const z0=()=>({chg:[0,0,0,0],star:[[],[],[],[]],jz:[],cn:[-1,-1,-1,-1],cu:null,fc:[],ty:null,prey:[0,0,0,0],orb:[-1,-1,-1,-1],form:[0,0,0,0],ov:[0,0,0,0],wp:[0,0,0,0],ld:[0,0,0,0],dl:[0,0,0,0],ar:[],rt:[0,0,0,0],rev:[0,0],lc:[0,0,0,0],sd:[],dv:[],so:[],nt:['','','',''],ls:[-1,-1,-1,-1],tw:[0,0,0,0],hd:[0,0,0,0],bd:[0,0,0,0],sh:[],ap:[],ft:[null,null,null,null],sn:[null,null,null,null],mu:[0,0,0,0],mc:[0,0,0,0],tk:[null,null,null,null],dg:null});
const pAt=(S,id)=>id?S.b.findIndex(p=>p&&p.id===id):-1;
const KDYN={34:S=>s=>['s','o',''][S.z.wp[s]],32:S=>s=>S.z.tw[s]?'Pf':'',4:S=>s=>pAt(S,S.z.bd[s])>=0?'x':'f',30:S=>s=>{const n=S.z.sn[s];return n&&pAt(S,n.id)>=0?'D':'o'},33:S=>s=>S.z.tk[s]?'':'o'};
Object.assign(KIT,{0:{cd:4,a:'qqq',mn:1,u:''},3:{cd:3,a:'P',u:'',fr:1},9:{cd:3,a:'o',u:''},10:{cd:5,a:'n',u:'',fr:1},11:{cd:4,a:'c',u:''},14:{cd:5,a:'c',u:''},22:{cd:0,a:null,u:''},26:{cd:5,a:'f',u:'',fr:1},29:{cd:6,a:'e',u:'C'},31:{cd:2,a:'m',u:'',fr:1},34:{cd:2,a:1,u:""},35:{cd:6,a:'f',u:''},
 5:{cd:4,a:'e',u:'',fr:1},6:{cd:4,a:'wy',u:'',fr:1},7:{cd:5,a:'me',u:''},12:{cd:5,a:'mw',u:''},20:{cd:5,a:'t',u:'',fr:1},23:{cd:4,a:'z',u:''},24:{cd:0,a:null,u:''},32:{cd:4,a:1,u:''},
 4:{cd:6,a:1,u:''},8:{cd:5,a:'of',u:'',uf:1,fr:1},13:{cd:6,a:'f',u:'of',fr:1},17:{cd:5,a:'oe',u:'ofof',fr:1},18:{cd:3,a:'e',u:'',fr:1},19:{cd:4,a:'fd',u:'fd',fr:1},30:{cd:4,a:1,u:'',uf:1},33:{cd:4,a:1,u:'',fr:1},36:{cd:0,a:null,u:'ee',uf:1}});
for(const c in KIT)KIT[c].r=RLE[c];
const kitSeq=(S,s,k)=>{const c=S.ch[s],K=KIT[c];if(!K)return null;const v=k?K.u:K.a;return v===1?KDYN[c](S)(s):v};
const kitFree=(S,s,k)=>{const c=S.ch[s],K=KIT[c];return k?!!K.uf:!!K.fr||c==34&&S.z.wp[s]==2||c==30&&kitSeq(S,s,0)=='o'||c==4&&kitSeq(S,s,0)=='f'||c==35&&S.z.ar.some(a=>a.s==s)};
const TIER={P:0,F:0,Z:0,O:0,N:1,B:1,S:1,M:1,Y:1,A:1,G:1,R:2,X:2,C:2,Q:3},okEnd=(p,s,j)=>noP(p,s,j);
/* 작은 기물은 제거, 룩과 퀸은 2턴 정지 */
const isBig=q=>'RQXC'.includes(q.t),hitS=(S,i)=>{const q=S.b[i];if(!q||'KE'.includes(q.t)||prot(S,q))return;if(isBig(q))q.st=Math.max(q.st||0,S.tc[q.s]+2);else kill(S,i,null)};
const zn=(i,r)=>ALL.filter(j=>ds(i,j)<=r),inZ=(S,s,C)=>C.filter(j=>S.b[j]&&!mate(S.b[j].s,s)&&!'KE'.includes(S.b[j].t)&&!prot(S,S.b[j])),byV=(S,L)=>L.slice().sort((a,b)=>vOf(S.b[b])-vOf(S.b[a])||a-b);
const spawn=(S,t,s,i,o)=>{const j=near(S,i,1,j=>noP({t},s,j))[0];if(j==null)return-1;S.b[j]=mk(S,t,s,j,{d:1,...o});return j};
const bury=(S,p,i)=>{if('KEO'.includes(p.t)||p.gh||p.fk||p.hb)return;const G=kList(S,'grv');G.push({i,t:p.f0||p.t,s:p.s,id:p.id,ply:S.ply});if(G.length>24)G.shift()};
const dig=(S,f)=>{const L=S.grv||[];let b=-1;L.forEach((g,k)=>{if(f(g)&&(b<0||VAL[g.t]>=VAL[L[b].t]))b=k});return b<0?null:L.splice(b,1)[0]},hasG=(S,f)=>(S.grv||[]).some(f);
function advP(S,i,n){const s=S.b[i].s,d=fw(s)*W;while(n-->0&&inn(X(i),Y(i)+fw(s))&&free(S,i+d)){hop(S,i,i+d);i+=d;S.b[i].d++}if(rk(s,i)==H-1&&!S.b[i].np)S.b[i].t='Q';return i}
const triIn=(a,b,c,p)=>{const f=(u,v)=>(X(v)-X(u))*(Y(p)-Y(u))-(Y(v)-Y(u))*(X(p)-X(u)),d=[f(a,b),f(b,c),f(c,a)];return!(d.some(v=>v<0)&&d.some(v=>v>0))},flat=(a,b,c)=>(X(b)-X(a))*(Y(c)-Y(a))==(Y(b)-Y(a))*(X(c)-X(a));
/* 제로: 상대 기물을 내 것처럼 */
function ctlL(S,s,f){const p=S.b[f];if(!p)return[];const o=p.s;p.s=s;const l=gen(S,f,{raw:1}).filter(t=>!isH(S,t)&&!S.caps.includes(t)&&S.b[t]?.t!='K'&&S.b[t]?.t!='E'&&noP(p,s,t)&&!wall(S,t));p.s=o;return l}
function ctlGo(S,s,f,t){const p=S.b[f],o=p.s;if(S.b[t]){p.s=s;kill(S,t,p);p.s=o;if(S.b[t]||S.b[f]!==p)return}hop(S,f,t);p.d++;S.lm={f,t,s}}
const dashL=(S,s,f)=>{const r=[],p=S.b[f];if(p)for(const[a,b]of A8)for(let k=1;k<5;k++){const x=X(f)+a*k,y=Y(f)+b*k;if(!inn(x,y)||wall(S,at(x,y))||isH(S,at(x,y)))break;const j=at(x,y);if(k>1&&free(S,j)&&noP(p,s,j))r.push(j)}return r},lineC=(f,t)=>{const a=Math.sign(X(t)-X(f)),b=Math.sign(Y(t)-Y(f)),r=[];for(let k=1;k<ds(f,t);k++)r.push(at(X(f)+a*k,Y(f)+b*k));return r};
function tg2(S,s,k,z,L){const c=S.ch[s],Z=S.z,a=L[0],nf=p=>!p.gh&&!p.fk&&!p.hid,ek=j=>S.b.some((p,i)=>p&&p.t=='K'&&!mate(p.s,s)&&ds(i,j)<2);
 if(z=='f')return foes(S,s,(q,i)=>!L.includes(i)&&!(c==32&&isBig(q))&&!(c==19&&!gen(S,i).some(t=>S.b[t]?.t!='K'))&&!(c==13&&!k&&q.ky)&&!(c==17&&!(noP(q,q.s,L[L.length-1])&&noP(S.b[L[L.length-1]],s,i))));
 if(z=='o')return owns(S,s,(p,i)=>nf(p)&&!L.includes(i)&&!(c==13&&p.t=='P')&&!(c==30&&!dashL(S,s,i).length)&&!(c==17&&!k&&S.b.some(q=>q&&q.fk===p.id)));
 if(z=='q'||z=='P')return owns(S,s,(p,i)=>p.t=='P'&&nf(p)&&!L.includes(i));
 if(z=='w')return find(S,p=>mate(p.s,s)&&!S.dead[p.s]&&nf(p)&&p.t!='E'&&(c==6||p.t!='K'));
 if(z=='y')return find(S,(p,i)=>mate(p.s,s)&&!S.dead[p.s]&&nf(p)&&p.t!='E'&&ds(i,a)==1);
 if(z=='e')return ALL.filter(j=>free(S,j)&&!L.includes(j)&&rk(s,j)<(c==5||c==7?7:9)&&!ek(j)&&!Z.sd.some(o=>o.i==j)&&!Z.dv.some(o=>o.i==j)&&!Z.ap.some(o=>o.i==j&&mate(o.s,s))&&(c!=17||ds(a,j)<6&&noP(S.b[a],s,j)));
 if(z=='c'||z=='C')return ALL.slice();if(z=='m')return[0,1,2];
 if(z=='n'){const T=Z.star[s];return ALL.filter(j=>free(S,j)&&!T.includes(j)&&T.every(t=>ds(t,j)<7)&&!(T.length>1&&flat(T[0],T[1],j)))}
 if(z=='s'){const r=[];for(let i=0;i<N;i++){const p=S.b[i];if(!p||p.s!=s)continue;for(let y=Y(i)+fw(s);y>=0&&y<H;y+=fw(s)){const j=at(X(i),y),q=S.b[j];if(wall(S,j))break;if(!q||mate(q.s,s))continue;if(!'KE'.includes(q.t)&&!prot(S,q)&&!r.includes(j))r.push(j);break}}return r}
 if(z=='t'){const m=(s+2)%4;return S.dead[m]?[]:owns(S,s,p=>nf(p)&&hasG(S,g=>g.s==m&&TIER[g.t]<=TIER[p.t]+1&&TIER[g.t]>=TIER[p.t]))}
 if(z=='z')return Z.so.filter(o=>mate(o.s,s)&&!S.dead[o.s]&&free(S,o.i)&&S.b.some((p,i)=>p&&mate(p.s,s)&&p.t!='E'&&ds(i,o.i)<4)).map(o=>o.i);
 if(z=='x')return ctlL(S,s,pAt(S,Z.bd[s]));
 if(z=='d')return S.b[a]?gen(S,a).filter(t=>S.b[t]?.t!='K'&&!isH(S,t)):[];
 if(z=='D'){const n=Z.sn[s];return n?dashL(S,s,pAt(S,n.id)):[]}
 return[]}
function ok2(S,s,k){const c=S.ch[s],Z=S.z,a=(s+2)%4,T=S.tc[s],own=o=>o.s==s;
 if(!k){if(c==35&&Z.ar.some(own))return Z.rt[s]!=T;if(kitWait(S,s))return false;if(c==9)return Z.chg[s]>1;if(c==26)return pAt(S,Z.prey[s]&&Z.prey[s].id)<0;if(c==29)return Z.orb[s]<0;if(c==5)return Z.sd.filter(own).length<3;if(c==7)return Z.dv.filter(own).length<3;if(c==18)return Z.ap.filter(own).length<3;if(c==17)return S.b.filter(p=>p&&p.fk&&p.s==s).length<2;if(c==30&&Z.sn[s])return T>=Z.sn[s].at;return true}
 if(c==9)return S.b.some(p=>p&&p.zp>S.ply&&!mate(p.s,s));if(c==6)return[s,a].some(z=>!S.dead[z]&&hasG(S,g=>g.s==z&&g.t=='Q'));if(c==20)return S.dead[a]?!S.caps.length:!S.b[kingAt(S,a)]?.vest;if(c==23)return hasG(S,g=>!mate(g.s,s));if(c==24)return Z.ls[s]>=0;if(c==18)return S.b.some(p=>p&&p.t=='F'&&!mate(p.s,s));if(c==33)return hasG(S,g=>g.s==s&&g.ply>S.ply-6);return true}
/* 사람이 쓸 때. go(이름,{…}) = 연출 */
const back=(S,s,f)=>{const g=dig(S,g=>!S.dead[g.s]&&f(g));if(!g)return-1;const k=kingAt(S,g.s);return spawn(S,g.t,g.s,k>=0?k:at(off(g.s)+4,row(g.s,0)))};
function song(S,s,m,big){const go=(x,o)=>fx(S,x,{s,i:kingAt(S,s),...o}),A=m==3?[0,1,2]:[m];for(const v of A){
  if(v==0){const L=mix(S,find(S,(p,i)=>p.t=='P'&&mate(p.s,s)&&!S.dead[p.s]&&!p.fk&&inn(X(i),Y(i)+fw(s))&&free(S,i+fw(s)*W))).slice(0,big?6:3).map(i=>advP(S,i,big?2:1));go('ks24a',{to:L})}
  if(v==1){const L=mix(S,foes(S,s)).slice(0,big?5:2);L.forEach(i=>S.b[i].st=Math.max(S.b[i].st||0,S.tc[S.b[i].s]+1));go('ks24b',{to:L})}
  if(v==2){const L=[];for(let n=0;n<(big?3:1);n++){const j=back(S,s,g=>mate(g.s,s)&&TIER[g.t]<2);if(j>=0)L.push(j)}go('ks24c',{to:L})}}}
function duel(S,s){const K=kingAt(S,s);if(K<0)return;const L=foes(S,s,(q,i)=>{const a=Math.abs(X(i)-X(K)),b=Math.abs(Y(i)-Y(K));return(!a||!b||a==b)&&ds(i,K)<9}).sort((a,b)=>ds(a,K)-ds(b,K)||a-b)[0];if(L==null)return;fx(S,'kd34d',{i:L,f:K,s});hitS(S,L)}
function typh(S,s){const Z=S.z.ty;let i=Z.i;const L=inZ(S,s,zn(i,1)),mv=[];let n=0;for(const j of byV(S,L).reverse()){const q=S.b[j];if(!q)continue;if(!n&&!isBig(q)){n=1;continue}const t=pk(S,ALL.filter(t=>free(S,t)&&ds(t,j)<5&&ds(t,j)>1&&noP(q,q.s,t)));if(t!=null){hop(S,j,t);S.b[t].st=Math.max(q.st||0,S.tc[q.s]+1);mv.push(t)}}const h=L.filter(j=>S.b[j]&&!isBig(S.b[j])).slice(0,1);fx(S,'kd14t',{i,to:mv,hit:h,s});h.forEach(j=>kill(S,j,null));Z.n--;const C=byV(S,foes(S,s)).slice(0,5),g=pk(S,C);if(g!=null){let x=X(i),y=Y(i);for(let k=0;k<4;k++){x+=Math.sign(X(g)-x);y+=Math.sign(Y(g)-y)}Z.i=at(x,y)}if(Z.n<1)S.z.ty=null}
const RVS=(S,s)=>TIER[S.t]<2;
function hand(S,s){const j=back(S,s,g=>mate(g.s,s)&&TIER[g.t]<2),h=pk(S,foes(S,s,q=>!isBig(q)));fx(S,'ks32h',{i:kingAt(S,s),to:j>=0?[j]:[],hit:h!=null?[h]:[],s});if(h!=null)kill(S,h,null)}
function use2(S,s,k,L,go){const c=S.ch[s],Z=S.z,T=S.tc[s],K=kingAt(S,s),a=L[0],b=L[1],p=S.b[a],m=(s+2)%4,F=fw(s),cd=n=>S.kc[s]=T+n;
 if(c==0){if(k){const n=1+ri(S,4);S.xm[s]=(S.xm[s]||0)+n;go('kd0u',{n})}else{const ok=R(S)<.65,n=L.length,h=ok?mix(S,foes(S,s)).slice(0,n):[];go('kd0',{ok:ok?1:0,n,to:L.slice(),hit:h});if(ok)h.forEach(i=>kill(S,i,null));else L.forEach(i=>{bury(S,S.b[i],i);S.b[i]=null})}}
 if(c==3){if(k){Z.rev[tm(s)]=S.ply+13;const o=owns(S,s,q=>q.t=='P'&&!q.fk).sort((x,y)=>rk(s,y)-rk(s,x)).map(i=>advP(S,i,1));go('kd3u',{to:o})}else{const r=[a];for(const d of[-1,1])for(let x=X(a)+d;x>=0&&x<W&&S.b[at(x,Y(a))]?.t=='P'&&S.b[at(x,Y(a))].s==s;x+=d)r.push(at(x,Y(a)));const o=r.map(i=>advP(S,i,2));o.forEach(i=>S.b[i].g=S.ply+4);go('kd3',{i:a,to:o})}}
 if(c==9){if(k){const h=byV(S,find(S,q=>q.zp>S.ply&&!mate(q.s,s)&&!'KE'.includes(q.t)&&!prot(S,q))).slice(0,5);go('kd9u',{hit:h});h.forEach(i=>kill(S,i,null))}else{const C=[];for(let y=Y(a)+F;y>=0&&y<H;y+=F)C.push(at(X(a),y));const h=inZ(S,s,C).slice(0,Z.chg[s]);h.forEach(i=>{const q=S.b[i];q.zp=S.ply+25;q.st=Math.max(q.st||0,S.tc[q.s]+1)});Z.chg[s]=0;const xs=h.filter(i=>!isBig(S.b[i])).slice(0,2);go('kd9',{i:a,to:C.length?[C[C.length-1]]:[],hit:h});xs.forEach(x=>kill(S,x,null))}}
 if(c==10){const A=Z.star[s];if(k){const C=A.slice();while(C.length<3){const x=pk(S,foes(S,s,(q,i)=>!C.includes(i)));if(x==null)break;C.push(x)}Z.star[s]=[];go('kd10u',{to:C});C.forEach(i=>{const h=byV(S,inZ(S,s,zn(i,1)));if(h.length){kill(S,h[0],null);h.slice(1,2).forEach(j=>hitS(S,j))}})}else{A.push(a);if(A.length<3)go('kd10',{i:a,to:A.slice(0,-1)});else{const h=byV(S,inZ(S,s,ALL.filter(j=>triIn(A[0],A[1],A[2],j)))).slice(0,3);Z.star[s]=[];go('kd10t',{to:A,hit:h});h.forEach(i=>kill(S,i,null))}}}
 if(c==11){if(k){Z.cu={t:1-tm(s),un:S.ply+17};const h=mix(S,foes(S,s,q=>!isBig(q))).slice(0,2);go('kd11u',{hit:h});h.forEach(i=>kill(S,i,null))}else{Z.jz.push({c:a,t:1-tm(s),un:S.ply+13,s});go('kd11',{i:a,to:zn(a,2)});inZ(S,s,zn(a,2)).forEach(i=>S.b[i].st=Math.max(S.b[i].st||0,S.tc[S.b[i].s]+2))}}
 if(c==14){if(k){const C=byV(S,foes(S,s)),v=i=>inZ(S,s,zn(i,1)).length;Z.ty={s,i:C.sort((x,y)=>v(y)-v(x)||x-y)[0]??K,n:3};go('kd14u',{i:Z.ty.i});typh(S,s)}else{const w=ri(S,3);Z.fc.push({i:a,s,w,at:T+2});go('kd14',{i:a,w,to:zn(a,2)})}}
 if(c==22){const n=3+Math.min(6,Z.lc[s]),C=[];for(let y=1;y<=n;y++)for(const x of[-1,0,1])if(inn(X(K)+x,Y(K)+F*y))C.push(at(X(K)+x,Y(K)+F*y));const h=byV(S,inZ(S,s,C)).slice(0,5);go('kd22u',{to:C,hit:h,n});h.forEach(i=>kill(S,i,null))}
 if(c==26){if(k){S.b[K].tg=T+3;S.b[K].vest=1;go('kd26u')}else{Z.prey[s]={id:p.id,un:T+4};go('kd26',{i:a})}}
 if(c==29){if(k){const C=ALL.filter(j=>X(j)==X(a)),h=byV(S,inZ(S,s,C)).slice(0,3);go('kd29u',{to:C,hit:h,x:X(a)});h.forEach(i=>kill(S,i,null))}else{Z.orb[s]=a;go('kd29',{i:a})}}
 if(c==31){if(k){Z.ov[s]=T+3;go('kd31u')}else{Z.form[s]=a;go('kd31',{m:a})}}
 if(c==34){if(k){Z.dl[s]=T+3;go('kd34u');duel(S,s)}else{const w=Z.wp[s];Z.wp[s]=(w+1)%3;if(w==0){const ld=Z.ld[s];Z.ld[s]=0;const f=find(S,(q,i)=>q.s==s&&X(i)==X(a)).sort((x,y)=>ds(x,a)-ds(y,a))[0]??K;go('kd34',{i:a,f,ld});if(ld)kill(S,a,null);else hitS(S,a);cd(2)}else if(w==1){const C=[1,2].flatMap(y=>[-1,0,1].map(x=>[X(a)+x,Y(a)+F*y])).filter(([x,y])=>inn(x,y)).map(([x,y])=>at(x,y)),h=inZ(S,s,C);go('kd34b',{i:a,to:C,hit:h});h.forEach(i=>hitS(S,i));cd(2)}else{Z.ld[s]=1;go('kd34c');cd(1)}}}
 if(c==35){if(k){const h=mix(S,foes(S,s)).slice(0,5);h.forEach(i=>Z.ar.push({i:K,s,id:S.b[i].id,n:6,w:1}));go('kd35u',{to:h})}else{const o=Z.ar.filter(x=>x.s==s);Z.rt[s]=T;if(o.length){o.forEach(x=>x.id=p.id);cd(Math.max(0,S.kc[s]-T));go('kd35r',{i:a,f:o[0].i})}else{Z.ar.push({i:K,s,id:p.id,n:6});go('kd35',{i:K,to:[a]})}}}
 if(c==5){const z=S.dead[m]?s:m;if(k){const kk=kingAt(S,z),o=['R','N','N'].map(t=>spawn(S,t,z,at(X(kk),Math.max(0,Math.min(H-1,Y(kk)+fw(z)*2))))).filter(i=>i>=0);go('ks5u',{to:o})}else{Z.sd.push({i:a,s,at:T+2});go('ks5',{i:a})}}
 if(c==6){if(k){const o=[];for(const z of[s,m]){if(S.dead[z])continue;const g=dig(S,g=>g.s==z&&g.t=='Q');if(g){const j=spawn(S,'S',z,kingAt(S,z));if(j>=0)o.push(j)}}go('ks6u',{to:o})}else{for(const i of[a,b])S.b[i].g=S.ply+4;go('ks6',{i:a,to:[a,b]})}}
 if(c==7){if(k){const o=Z.dv.filter(d=>d.s==s).map(d=>spawn(S,d.t,s,d.i));Z.dv=Z.dv.filter(d=>d.s!=s);o.push(spawn(S,'R',s,K));go('ks7u',{to:o.filter(i=>i>=0)})}else{Z.dv.push({i:b,s,t:'PNB'[a],at:T+1+a});go('ks7',{i:b,m:a})}}
 if(c==12){if(k){S.xm[s]=(S.xm[s]||0)+2;if(!S.dead[m])S.xm[m]=(S.xm[m]||0)+1;go('ks12u',{to:[K,kingAt(S,m)].filter(i=>i>=0)})}else{const q=S.b[b];if(a==0)q.ck=S.tc[q.s]+1;if(a==1)q.vest=1;if(a==2){for(const x of['st','psn','zp','pp','ky'])delete q[x];q.g=S.ply+4}go('ks12',{i:b,m:a})}}
 if(c==20){if(k){if(S.dead[m]){S.capAt=S.ply;go('ks20u',{i:K})}else{const kk=kingAt(S,m);S.b[kk].vest=1;go('ks20u',{i:kk,to:[kk]})}}else{const v=TIER[p.t];S.b[a]=null;const g=dig(S,g=>g.s==m&&TIER[g.t]<=v+1&&TIER[g.t]>=v),j=spawn(S,g.t,m,kingAt(S,m));go('ks20',{i:a,to:j>=0?[j]:[]})}}
 if(c==23){if(k){const o=[];for(const g of mix(S,(S.grv||[]).filter(g=>!mate(g.s,s))).slice(0,3)){const j=pk(S,ALL.filter(j=>free(S,j)&&rk(s,j)>2&&rk(s,j)<8));if(j!=null){S.b[j]=mk(S,g.t,s,j,{d:1,np:1,gh:T+3});o.push(j)}}go('ks23u',{to:o})}else{const n=Z.so.findIndex(o=>o.i==a&&mate(o.s,s)),o=Z.so.splice(n,1)[0];const gi=(S.grv||[]).findIndex(g=>g.id==o.id);if(gi>=0)S.grv.splice(gi,1);const t=o.t=='Q'?'S':o.t;S.b[a]=mk(S,t,o.s,a,{d:1});if(t=='P'&&!noP({t},o.s,a))S.b[a].np=1;go('ks23',{i:a})}}
 if(c==24){go('ks24u',{m:Z.ls[s]});song(S,s,Z.ls[s],1)}
 if(c==32){if(k){Z.hd[s]=T+3;go('ks32u');hand(S,s)}else if(Z.tw[s]){Z.tw[s]=0;bury(S,p,a);S.b[a]=null;go('ks32b',{i:a,hit:[b]});kill(S,b,null)}else{Z.tw[s]=1;let j=back(S,s,g=>mate(g.s,s)&&TIER[g.t]<2);if(j<0)j=spawn(S,'P',s,K);go('ks32',{to:j>=0?[j]:[]})}}
 if(c==4){if(k){const f0=pAt(S,Z.bd[s]),C=mix(S,foes(S,s)).sort((x,y)=>(y==f0)-(x==f0)),o=[],bs=i=>ctlL(S,s,i).map(t=>[S.b[t]?vOf(S.b[t]):0,t]).sort((x,y)=>y[0]-x[0]||x[1]-y[1])[0],D=C.map(i=>[bs(i),i]).filter(e=>e[0]).sort((x,y)=>y[0][0]-x[0][0]).slice(0,3).map(e=>S.b[e[1]].id);for(const id of D){const i=pAt(S,id);if(i<0)continue;const t=bs(i);if(!t)continue;ctlGo(S,s,i,t[1]);o.push(i,t[1])}Z.bd[s]=0;go('ka4u',{to:o})}else if(pAt(S,Z.bd[s])>=0){const f=pAt(S,Z.bd[s]);Z.bd[s]=0;go('ka4b',{i:f,to:[a]});ctlGo(S,s,f,a)}else{Z.bd[s]=p.id;cd(2);go('ka4',{i:a,h:1})}}
 if(c==8){if(k){S.fog={s,un:S.ply+9,all:1};go('ka8u')}else{S.b[a]=null;Z.sh.push({p,s,id:S.b[b].id,i:b,at:T+1});go('ka8',{i:a,to:[b]})}}
 if(c==13){if(k){const q=S.b[b],t=at(X(b),Math.max(0,Math.min(H-1,Y(b)+F)));go('ka13u',{i:b,f:a,to:[t]});kill(S,b,p);const j=free(S,t)&&t!=b?t:free(S,b)?b:-1;if(j>=0&&S.b[a]===p){hop(S,a,j);p.d++;S.lm={f:a,t:j,s}}}else{p.ky={t:tm(s),un:S.ply+16};go('ka13',{i:a})}}
 if(c==17){if(k){for(const[x,y]of[[a,b],[L[2],L[3]]]){const q=S.b[x];S.b[x]=S.b[y];S.b[y]=q}go('ka17u',{to:L.slice()})}else{const{vest,dr,emb,ky,pp,...o}=p;S.b[b]={...o,id:++S.pid,fk:p.id,fu:T+6};go('ka17',{i:a,to:[b],h:1})}}
 if(c==18){if(k){const h=byV(S,find(S,q=>q.t=='F'&&!mate(q.s,s)).map(i=>i)).slice(0,3);h.forEach(i=>{const q=S.b[i];q.s=s;q.o=i;if(q.f0){q.t=q.f0;delete q.f0;delete q.fu}q.d=1;delete q.st});go('ka18u',{to:h})}else{Z.ap.push({i:a,s});go('ka18',{i:a,h:1})}}
 if(c==19){if(k){Z.ft[p.s]={id:p.id,t:b};go('ka19u',{i:a,to:[b]})}else{p.pp={s,c:b};go('ka19',{i:a,h:1})}}
 if(c==30){if(k){Z.mu[s]=T+3;go('ka30u')}else if(Z.sn[s]&&pAt(S,Z.sn[s].id)>=0){const f=pAt(S,Z.sn[s].id),q=S.b[f],h=byV(S,inZ(S,s,lineC(f,a)));Z.sn[s]=null;S.b[f]=null;S.b[a]=q;q.d++;S.lm={f,t:a,s};go('ka30b',{f,i:a,hit:h});h.forEach(i=>kill(S,i,null))}else{Z.sn[s]={id:p.id,at:T+1};cd(1);go('ka30',{i:a})}}
 if(c==33){if(k){const o=[];for(let n=0;n<5;n++){const x=(S.grv||[]).findLastIndex(g=>g.s==s&&g.ply>S.ply-6);if(x<0)break;const g=S.grv.splice(x,1)[0],j=spawn(S,g.t,s,g.i);if(j>=0)o.push(j)}go('ka33u',{to:o})}else if(Z.tk[s]){const k0=Z.tk[s],f=pAt(S,k0.id);Z.tk[s]=null;let j=k0.i;const v=S.b[j];if(f>=0){const q=S.b[f];if(f==j)go('ka33b',{i:j,f:j});else{if(v&&!mate(v.s,s)&&!'KE'.includes(v.t)&&!prot(S,v))kill(S,j,q);if(!free(S,j))j=near(S,k0.i,1,x=>noP(q,s,x))[0]??f;hop(S,f,j);q.d++;delete q.st;delete q.psn;go('ka33b',{f,i:j})}}else{const g=dig(S,g=>g.id==k0.id);if(g){j=spawn(S,k0.t,s,j);if(j>=0)go('ka33b',{i:j,f:g.i})}else go('ka33b',{i:j,f:j})}}else{Z.tk[s]={id:p.id,i:a,t:p.t,un:T+5};cd(2);go('ka33',{i:a})}}
 if(c==36){Z.dg={s,c:[a,b],un:T+4};go('ka36u',{i:a,to:[a,b]})}}
/* 내 차례가 시작될 때 */
function turn2(S,s){const Z=S.z,T=S.tc[s],go=(x,o)=>fx(S,x,{s,i:kingAt(S,s),...o});
 for(let i=0;i<N;i++){const p=S.b[i];if(!p||p.s!=s)continue;if(p.fk&&(T>=p.fu||pAt(S,p.fk)<0)){S.b[i]=null;go('ka17c',{i});continue}if(p.f0&&p.t=='F'&&T>=p.fu){p.t=p.f0;delete p.f0;delete p.fu;go('ka18c',{i})}if(p.tg&&T>=p.tg)delete p.tg;if(p.ck&&T>p.ck)delete p.ck;if(p.ky&&p.ky.un<=S.ply)delete p.ky}
 if(Z.ft[s]){const o=Z.ft[s],i=pAt(S,o.id);if(i<0||S.b[i].s!=s||!gen(S,i).includes(o.t))Z.ft[s]=null}
 Z.mc[s]=0;Z.jz=Z.jz.filter(j=>j.un>S.ply);
 Z.cn[s]=-1;if(Z.cu){if(Z.cu.un<=S.ply)Z.cu=null;else if(Z.cu.t==tm(s)){const v=ri(S,2);Z.cn[s]=v;if(S.b.some((p,f)=>p&&mine(S,s,p)&&kitMv(S,s,f).length))go('kd11c',{m:v});else Z.cn[s]=-1}}
 if(Z.prey[s]&&(T>=Z.prey[s].un||pAt(S,Z.prey[s].id)<0))Z.prey[s]=0;
 Z.fc=Z.fc.filter(f=>{if(f.s!=s||T<f.at)return true;const C=zn(f.i,2),L=inZ(S,s,C);if(f.w==0){const mv=[];for(const i of L.sort((x,y)=>rk(S.b[x].s,x)-rk(S.b[y].s,y))){const q=S.b[i];let j=i;for(let n=0;n<3;n++){const t=j-fw(q.s)*W;if(t<0||t>=N||!free(S,t)||!noP(q,q.s,t))break;j=t}if(j!=i){hop(S,i,j);mv.push(j)}}go('kd14a',{i:f.i,to:mv})}
  if(f.w==1){L.forEach(i=>S.b[i].st=Math.max(S.b[i].st||0,S.tc[S.b[i].s]+2));go('kd14b',{i:f.i,to:L})}if(f.w==2){const h=byV(S,L).slice(0,2);go('kd14c',{i:f.i,hit:h});h.forEach(i=>kill(S,i,null))}return false});
 if(Z.ty&&Z.ty.s==s)typh(S,s);
 if(Z.dl[s]&&S.phase!='end'){if(T<Z.dl[s])duel(S,s);else Z.dl[s]=0}
 Z.ar=Z.ar.filter(a=>{if(a.s!=s)return true;const t=pAt(S,a.id);if(t<0||a.n--<1||mate(S.b[t].s,s))return false;const f=a.i;let x=X(f),y=Y(f);for(let n=0;n<3&&ds(at(x,y),t)>0;n++){x+=Math.sign(X(t)-x);y+=Math.sign(Y(t)-y)}a.i=at(x,y);go('kd35m',{f,i:a.i,w:a.w});if(a.i!=t)return true;go('kd35h',{i:t,f,hit:[t],w:a.w});hitS(S,t);return false});
 Z.sd=Z.sd.filter(d=>{if(d.s!=s||T<d.at||!free(S,d.i))return true;const m=(s+2)%4,z=S.dead[m]?s:m;S.b[d.i]=mk(S,'P',z,d.i,{d:1});go('ks5b',{i:d.i});return false});
 Z.dv=Z.dv.filter(d=>{if(d.s!=s||T<d.at)return true;const j=spawn(S,d.t,s,d.i);if(j>=0)go('ks7b',{i:j});return false});
 if(S.ch[s]==23)Z.so=Z.so.filter(o=>{if(!mate(o.s,s))return true;if(--o.n<1)return false;const L=ALL.filter(j=>ds(j,o.i)<3&&ds(j,o.i)>0&&free(S,j)&&rk(s,j)<9&&!Z.so.some(q=>q.i==j));if(L.length)o.i=pk(S,L);return true});
 if(Z.hd[s]&&S.phase!='end'){if(T<Z.hd[s])hand(S,s);else Z.hd[s]=0}
 Z.sh=Z.sh.filter(h=>{if(h.s!=s||T<h.at)return true;const t=pAt(S,h.id),i=t>=0?t:h.i,j=near(S,i,1,j=>noP(h.p,s,j))[0];if(j==null)return true;S.b[j]=h.p;h.p.d++;h.p.nk=T;h.p.gt=T+1;go('ka8b',{i:j,f:i});return false});
 if(Z.sn[s]&&pAt(S,Z.sn[s].id)<0)Z.sn[s]=null;
 if(Z.tk[s]&&T>=Z.tk[s].un)Z.tk[s]=null;
 if(Z.dg&&Z.dg.s==s&&T>=Z.dg.un)Z.dg=null}
/* 킹이 죽으면 그 사람이 걸어 둔 것이 사라짐 */
function gone2(S,s){const Z=S.z,o=x=>x.s!=s;for(const k of['fc','ar','sd','dv','ap'])Z[k]=Z[k].filter(o);if(Z.ty&&Z.ty.s==s)Z.ty=null;if(Z.dg&&Z.dg.s==s)Z.dg=null;for(const h of Z.sh)if(h.s==s)bury(S,h.p,h.i);Z.sh=Z.sh.filter(o);Z.star[s]=[];Z.orb[s]=-1;Z.sn[s]=Z.tk[s]=Z.ft[s]=null;Z.bd[s]=Z.prey[s]=Z.dl[s]=Z.hd[s]=Z.mu[s]=0;S.xm[s]=0}
/* 움직임에 더해지거나 막히는 것 */
const J5={Q:'k',N:'M',B:'Y',R:'X',P:'Z'},jzOn=(S,s,f)=>S.z.jz.some(j=>j.t==tm(s)&&j.un>S.ply&&ds(j.c,f)<3);
const fmOn=(S,s,m)=>S.ch[s]==31&&(S.z.form[s]==m||S.tc[s]<S.z.ov[s]);
function mv2(S,s,f,l){const Z=S.z,p=S.b[f],o=Z.ft[s];if(p.fk)return[];if(p.nk===S.tc[s])l=l.filter(t=>S.b[t]?.t!='K');if(p.s!=s)return l;
 if(o)return p.id==o.id&&l.includes(o.t)?[o.t]:[];
 const st=S.tc[s]<=(p.st||-1);if(!st&&!p.hid&&p.t!='E'&&!isH(S,f)){const pr=Z.prey[s];if(pr){const t=pAt(S,pr.id);if(t>=0&&!mate(S.b[t].s,s)){l=l.slice();for(const e of l.slice()){if(S.b[e]||isH(S,e)||ds(e,t)<1)continue;const j=at(X(e)+Math.sign(X(t)-X(e)),Y(e)+Math.sign(Y(t)-Y(e)));if(!l.includes(j)&&(j==t?!prot(S,S.b[t])&&!kitSafe(S,p,S.b[t],t):free(S,j)))l.push(j)}}}
  if(fmOn(S,s,2)&&!'QRB'.includes(p.t)){l=l.slice();for(const[a,b]of A8){const x=X(f)+2*a,y=Y(f)+2*b;if(!inn(x,y)||p.t=='P'&&b!=fw(s))continue;const j=at(x,y);if(free(S,j)&&!l.includes(j))l.push(j)}}}
 if(Z.cn[s]>=0)l=l.filter(t=>(X(t)+Y(t))%2==Z.cn[s]);return l}
/* 움직인 뒤: cap 잡은 기물 종류 */
function aft2(S,s,id,cap){const Z=S.z,c=S.ch[s],T=S.tc[s],go=(x,o)=>fx(S,x,{s,...o});if(S.phase=='end')return;const i=pAt(S,id),p=S.b[i];Z.ft[s]=null;
 if(c==9)Z.chg[s]=Math.min(5,Z.chg[s]+1);
 if(c==24&&p){Z.nt[s]+=p.t=='P'?'0':'NBS'.includes(p.t)?'1':'2';if(Z.nt[s].length>2){const n=Z.nt[s],k=[0,1,2].map(v=>n.split(v).length-1),m=Math.max(...k)==1?3:k.indexOf(Math.max(...k));Z.nt[s]='';Z.ls[s]=m;go('ks24',{m,i:kingAt(S,s)});song(S,s,m,0)}}
 if(!p||p.s!=s)return;
 if(c==22&&p.t=='K'&&cap){Z.lc[s]++;const t={X:'R',C:'R',M:'N',Y:'N',S:'B'}[cap]||cap;if('NBRQ'.includes(t)&&!(p.ln||'').includes(t))p.ln=(p.ln||'')+t;go('kd22',{i,m:'PNBRQ'.indexOf(t)})}
 const ob=Z.orb[s];if(ob>=0&&ds(ob,i)==1){const a=X(ob)-X(i),b=Y(ob)-Y(i),C=[];for(let k=0;k<9&&inn(X(ob)+a*k,Y(ob)+b*k);k++)C.push(at(X(ob)+a*k,Y(ob)+b*k));const h=inZ(S,s,C).slice(0,2);if(h.length){Z.orb[s]=-1;go('kd29b',{i:ob,to:C,hit:h});h.forEach(j=>kill(S,j,null))}}
 if(cap&&fmOn(S,s,0)){const h=byV(S,inZ(S,s,zn(i,1))).find(j=>!isBig(S.b[j]));if(h!=null){go('kd31a',{i,hit:[h]});kill(S,h,null)}}
 if(fmOn(S,s,1)){const h=byV(S,inZ(S,s,zn(i,1))).slice(0,2);if(h.length){h.forEach(j=>S.b[j].st=Math.max(S.b[j].st||0,S.tc[S.b[j].s]+1));go('kd31b',{i,to:h})}}
 if(cap&&T<Z.mu[s]&&Z.mc[s]<2){Z.mc[s]++;S.xm[s]=(S.xm[s]||0)+1;go('ka30c',{i})}}
/* 제거될 때: true 면 여기서 끝 */
function kill2(S,p,i,s,by){const Z=S.z;if(p.fk){if(by)by.st=Math.max(by.st||0,S.tc[by.s]+1);fx(S,'ka17c',{i,s});return true}
 const f=S.b.findIndex(q=>q&&q.fk===p.id);if(f>=0){S.b[f]=p;fx(S,'ka17b',{i,to:[f],s});return true}
 if(by&&p.ky&&mate(p.ky.t,by.s)){for(const z of[p.ky.t,p.ky.t+2])if(!S.dead[z]&&S.b.some(q=>q&&q.s==z))S.xm[z]=(S.xm[z]||0)+1;fx(S,'ka13b',{i,s:by.s})}
 bury(S,p,i);if(!'EO'.includes(p.t)&&!p.gh)for(let z=0;z<4;z++)if(S.ch[z]==23&&mate(z,s)&&!S.dead[z]){Z.so.push({i,t:p.t,s,id:p.id,n:5});if(Z.so.filter(o=>mate(o.s,s)).length>4)Z.so.splice(Z.so.findIndex(o=>mate(o.s,s)),1);break}
 return false}
/* 도착했을 때. 그 칸에 남아 있으면 true */
function arr2(S,i){const Z=S.z,p=S.b[i],s=p.s,lm=S.lm&&S.lm.t==i;Z.sd=Z.sd.filter(d=>{if(d.i!=i||mate(d.s,s))return true;fx(S,'fkbreak',{i,s:d.s});return false});
 if(p.pp&&lm){const o=p.pp;delete p.pp;if(ds(i,o.c)<2){fx(S,'ka19b',{i,s:o.s,hit:[i]});kill(S,i,null);if(S.b[i]!==p)return}else fx(S,'ka19c',{i,s:o.s})}
 const k=Z.ap.findIndex(a=>ds(a.i,i)<2&&!mate(a.s,s));if(k>=0&&!mate(Z.ap[k].s,s)&&p.t!='K'){const a=Z.ap.splice(k,1)[0],t=p.t;if(frog(S,i)){p.f0=t;p.fu=S.tc[s]+5;fx(S,'ka18b',{i,s:a.s})}}
 if(Z.dg&&lm&&mate(Z.dg.s,s)&&Z.dg.c.includes(i)){const j=Z.dg.c.find(j=>j!=i);if(free(S,j)&&noP(p,s,j)){hop(S,i,j);fx(S,'ka36b',{i,to:[j],s})}}}
/* 봇 */
function bot2(S,s,rnd,E0,K,cap,dg){const c=S.ch[s],Z=S.z,T=S.tc[s],TM=threat(S,tm(s)),V=i=>vOf(S.b[i]),sum=C=>inZ(S,s,C).reduce((n,j)=>n+V(j),0);
 for(const k of[1,0]){if(!kitOk(S,s,k))continue;const fr=kitFree(S,s,k);if(!fr&&(cap||dg)&&!(c==6&&!k))continue;if(rnd()>(k?.3:.6))continue;const L=[],sq=kitSeq(S,s,k);let min=-1e9,tot=0,bad=0;
  if(k){if(S.ply<16)continue;if(c==9&&find(S,q=>q.zp>S.ply&&!mate(q.s,s)).length<2)continue;if(c==22&&sum(ALL.filter(j=>Math.abs(X(j)-X(K))<2&&(Y(j)-Y(K))*fw(s)>0&&(Y(j)-Y(K))*fw(s)<=3+Z.lc[s]))<3)continue;if(c==20&&!S.dead[(s+2)%4]&&!E0.has(kingAt(S,(s+2)%4)))continue;if(c==33&&(S.grv||[]).filter(g=>g.s==s&&g.ply>S.ply-6).reduce((n,g)=>n+VAL[g.t],0)<4)continue;if(c==24&&Z.ls[s]!=3&&rnd()<.5)continue}
  else{if(c==9&&Z.chg[s]<3)continue;if(c==31&&rnd()<.75)continue;if(c==35&&Z.ar.some(a=>a.s==s))continue;if(c==33&&Z.tk[s]){const i=pAt(S,Z.tk[s].id);if(i>=0&&(!E0.has(i)||i==Z.tk[s].i))continue}}
  const val=(z,i,n)=>{const p=S.b[i];switch(z+c){
   case'q0':return n>1?-99:-rk(s,i)*.2;case'P3':{let w=1;for(const d of[-1,1])for(let x=X(i)+d;x>=0&&x<W&&S.b[at(x,Y(i))]?.t=='P'&&S.b[at(x,Y(i))].s==s;x+=d)w++;return w>7?.5:w>1?w:-9}
   case'o9':{let v=0;for(let y=Y(i)+fw(s);y>=0&&y<H;y+=fw(s)){const q=S.b[at(X(i),y)];if(q&&!mate(q.s,s))v++}return v>1?v:-9}
   case'n10':{const A=Z.star[s];if(A.length<2)return foes(S,s,(q,j)=>ds(i,j)<4).length*.3-(A.length?Math.abs(ds(A[0],i)-5):0);const w=inZ(S,s,ALL.filter(j=>triIn(A[0],A[1],i,j))).reduce((n,j)=>n+V(j),0);return w>2?w:-9}
   case'c11':case'c14':{const w=sum(zn(i,2));return w>5?w:-9}case'C29':{const w=sum(ALL.filter(j=>X(j)==X(i)));return w>4?w:-9}
   case'f26':return S.b.some((q,j)=>q&&q.s==s&&q.t!='P'&&ds(j,i)<5)?V(i):-9;
   case'e29':{let b=-9;for(const[a,d]of A8){const j=[X(i)-a,Y(i)-d];if(!inn(...j)||!TM.has(at(...j)))continue;const C=[];for(let q=1;q<9&&inn(X(i)+a*q,Y(i)+d*q);q++)C.push(at(X(i)+a*q,Y(i)+d*q));const w=inZ(S,s,C).slice(0,2).reduce((n,j)=>n+V(j),0);if(w>b)b=w}return b>2?b:-9}
   case'm31':return i==Z.form[s]?-9:rnd()*2;case's34':return Z.ld[s]?V(i):isBig(S.b[i])?2:V(i)+1;case'o34':{const w=[1,2].flatMap(y=>[-1,0,1].map(x=>[X(i)+x,Y(i)+fw(s)*y])).filter(e=>inn(...e)).reduce((n,e)=>n+sum([at(...e)]),0);return w>2?w:-9}
   case'e5':case'e7':return(E0.has(i)?-2:0)+(c==5?rk(s,i)*.5:-Math.abs(rk(s,i)-2));
   case'w6':return p.t=='K'?(E0.has(i)?30:-1):E0.has(i)?V(i):-3;case'y6':return p.t=='K'?3:V(i)*(E0.has(i)?2:.5);
   case'm7':return rnd()*3;case'm12':return rnd()*2;case'w12':return p.t=='P'&&!L[0]?-3:V(i)*(L[0]==1&&p.vest?-1:1)+(L[0]==2&&E0.has(i)?6:0);
   case't20':return-V(i)*.3;case'z23':return vOf({t:Z.so.find(o=>o.i==i).t})+(E0.has(i)?-2:0);case'P32':return-rk(s,i)*.3;
   case'x4':return S.b[i]?V(i):-9;case'o8':return'QNR'.includes(p.t)?V(i)*.4+1:-2;case'f8':{const e=S.b.findIndex((q,j)=>q&&q.t=='K'&&!mate(q.s,s)&&ds(i,j)<4);return e>=0?4:-1}
   case'f13':return V(i)+(TM.has(i)?3:0);case'o13':return-V(i)*.4;case'o17':return k?-V(i)*.3:V(i)*.5+(E0.has(i)?2:0);case'f17':return rk(s,i)*.3+rnd();case'e17':return E0.has(i)?-1:0;
   case'e18':return(E0.has(i)?2:0)+foes(S,s,(q,j)=>ds(i,j)<4).length*.3;case'f19':return V(i)*(TM.has(i)?1:.3)+(k?0:gen(S,i).length<5?3:0);case'd19':return k?(TM.has(i)&&!S.b[i]?4:-2)-(S.b[i]?V(i):0):rnd()+(TM.has(i)?-1:0)+(S.b[i]?2:0);
   case'o30':return dashL(S,s,i).reduce((m,t)=>Math.max(m,sum(lineC(i,t))),0)*(E0.has(i)?.5:1)-V(i)*.1;case'D30':{const w=sum(lineC(pAt(S,Z.sn[s].id),i));return w>.5?w-(E0.has(i)?V(pAt(S,Z.sn[s].id))*.4:0):-9}
   case'o33':return V(i)*.5-(E0.has(i)?3:0)+rk(s,i)*.05;case'e36':return n?rk(s,i)*.5-(E0.has(i)?1:0):-Math.abs(rk(s,i)-2)}
   return z=='f'?V(i):0};
  for(let n=0;n<sq.length;n++){const O=kitTg(S,s,k,L);let o=null,bv=-1e9;for(const i of O){const w=val(sq[n],i,n)+rnd()*.4;if(w>bv){bv=w;o=i}}if(o==null||bv<-3){if(L.length>=(KIT[c].mn||99))break;bad=1;break}L.push(o)}
  if(!bad)return['k',k,L]}return null}
/* 봇: 능력 쓸 때와 자리 */
function kitBot(S,s,rnd){const c=S.ch[s];if(!KIT[c])return null;const K=kingAt(S,s);if(K<0)return null;const E0=threat(S,1-tm(s)),dg=E0.has(K),top=(L,v)=>{let o=null,b=-1e9;for(const i of L){const w=v(i)+rnd()*.3;if(w>b){b=w;o=i}}return[o,b]},ka=kingAt(S,(s+2)%4);
 const cap=S.b.some((p,f)=>p&&p.s==s&&gen(S,f).some(t=>S.b[t]&&(S.b[t].t=='K'||vOf(S.b[t])>=5&&!E0.has(t))));if(roleOf(S,s)!='t')return bot2(S,s,rnd,E0,K,cap,dg);if(cap)return null;
 if(kitOk(S,s,1)&&!(dg&&!'1 2 28'.split(' ').includes(c+''))){const nr=foes(S,s,(q,i)=>ds(i,K)<5||ka>=0&&ds(i,ka)<5).length,w={1:nr>1,2:nr>1&&!dg,28:nr>1,16:S.b.some(p=>p&&p.s==s)&&nr>0,15:(S.grv||[]).filter(g=>g.t=='P').length>4,25:nr>1,21:S.ply>24,27:nr>1||S.ply>90}[c];if(w&&rnd()<.35)return['k',1,[]]}
 if(dg||!kitOk(S,s,0)||rnd()>.5)return null;const O=kitTg(S,s,0);let o,b;
 if(c==1||c==25)[o,b]=top(O,j=>-Math.abs(ds(j,K)-2)-(rk(s,j)>rk(s,K)?0:3)+(c==25?foes(S,s,(q,i)=>ds(i,j)<4).length:0));
 else if(c==16)[o,b]=top(O,j=>-ds(j,K)*.1+S.b.filter((p,i)=>p&&p.s==s&&'QRBN'.includes(p.t)&&gen(S,i).includes(j)).length);
 else if(c==2)[o,b]=top(O,i=>{const q=S.b[i],m=gen(S,i).filter(t=>ds(t,K)<ds(i,K));return m.length?vOf(q)*.4+(m.every(t=>!S.b[t])?2:-4)+(ds(i,K)>3?1:-2):-9});
 else if(c==15)[o,b]=top(O,i=>vOf({t:S.grv.filter(g=>g.i==i).pop().t})+(S.b.some((p,j)=>p&&mate(p.s,s)&&ds(i,j)==1)?3:0)-(E0.has(i)?2:0));
 else[o,b]=top(O,i=>vOf(S.b[i])*.3+(E0.has(i)?vOf(S.b[i]):0)+(S.b[i].s==s?.5:0));
 return o==null||b<-3||c==28&&b<3?null:['k',0,[o]]}

/* ── 증강 고르기 ── 팀마다 3장. 먼저 고르는 사람은 번갈아 */
function offer(S){const L=mix(S,[...Array(27).keys()].filter(k=>!S.gone.includes(k)));S.offer=[L.slice(0,3),L.slice(3,6)];S.gone.push(...L.slice(0,6));S.up=[null,null,null,null];S.wish=[null,null,null,null];S.phase='pick';fx(S,'deal',{r:S.r+1})}
const first=(S,t)=>{const a=S.r%2?t+2:t,b=(a+2)%4;return S.dead[a]?b:a};
function picker(S,t){const a=first(S,t),b=(a+2)%4;if(S.up[a]==null)return a;return S.dead[b]||S.up[b]!=null?-1:b}
const canPick=(S,s)=>S.phase=='uniq'?S.up[s]==null:S.phase=='pick'?picker(S,tm(s))==s:false;
const need=(S,k)=>TG[k]||0;
function spotOK(S,s,k,i){if(!(i>=0&&i<N))return false;if(OWN1.includes(k))return S.b[i]?.s==s&&S.b[i].t!='K';if(!free(S,i)||S.traps.some(a=>a.i==i)||S.gate?.c.includes(i))return false;if(k=='c23')return!S.b.some((p,j)=>p&&p.t=='K'&&tm(p.s)!=tm(s)&&ds(i,j)<=1);return true}
function cellsFor(S,s,k,l){const n=need(S,k);if(!n)return[];const o=[...new Set(Array.isArray(l)?l.map(Number):[])].filter(i=>spotOK(S,s,k,i)).slice(0,n);if(o.length<n){const M=mix(S,(OWN1.includes(k)?find(S,p=>p.s==s&&p.t!='K').sort((a,b)=>0):MID).filter(i=>!o.includes(i)&&spotOK(S,s,k,i)));o.push(...M.slice(0,n-o.length))}return o}
function applyU(S,s,k,l){if(k<0)return;const c=S.ch[s],id='u'+c+k;S.aug[s].push(id);const own=(f)=>find(S,(p,i)=>p.s==s&&f(p,i)),foe=f=>find(S,(p,i)=>tm(p.s)!=tm(s)&&p.t!='K'&&!prot(S,p)&&(!f||f(p,i))),K=kingAt(S,s),pw=()=>own(p=>p.t=='P');
 if(id=='u72')S.used['u72'+s]=4;
 if(id=='u74'){const w=R(S)<.1,all=w&&R(S)<.3,L=w?own(p=>all?p.t!='K':p.t=='B'):[];L.forEach(i=>S.b[i].t='Q');fx(S,'lotto',{s,ok:w?1:0,to:L,i:K});return}
 if(id=='u00'){if(R(S)<.45){const L=own(p=>!'KP'.includes(p.t));L.forEach(i=>S.b[i]=null);fx(S,'gamble',{s,ok:0,to:L,i:K})}else{const r=R(S)*100,g=r<50?'B':r<65?'R':r<87.5?'N':'Q',L=own(p=>p.t!='K');L.forEach(i=>S.b[i].t=g);fx(S,'gamble',{s,ok:1,to:L,t:g,i:K})}return}
 if(id=='u01'){const n=1+ri(S,6),turn=(f,t)=>own(p=>p.t==f).forEach(i=>S.b[i].t=t),one=t=>{const L=own(p=>p.t==t);if(L.length)S.b[L[ri(S,L.length)]].t='Q'},b0=S.b.map(p=>p&&p.t);if(n==1)turn('P','Q');if(n==2)one('R');if(n==3)one('N');if(n==4){turn('R','P');turn('N','P')}if(n==5){turn('B','P');turn('Q','P')}if(n==6)own((p,i)=>p.t!='K'&&ds(i,K)<=1).forEach(i=>S.b[i]=null);fx(S,'dice',{s,n,i:K,to:ALL.filter(i=>b0[i]&&b0[i]!=(S.b[i]&&S.b[i].t))});return}
 if(id=='u02'){const L=mix(S,[...Array(8).keys()].map(x=>at(off(s)+x,row(s,2))).filter(i=>free(S,i))).slice(0,4);L.forEach(i=>S.b[i]=mk(S,'P',s,i));fx(S,'allin',{s,to:L});return}
 if(id=='u03'){const i=cellsFor(S,s,'u03',l)[0];if(i!=null)S.b[i].mj=1;fx(S,'mjset',{s,i});return}
 if(id=='u40'){const L=mix(S,foe()).slice(0,3);fx(S,'hack',{s,hit:L});L.forEach(i=>kill(S,i,null));return}
 if(id=='u41'){S.auto[s]=1;fx(S,'nuke',{s,i:K});return}
 if(id=='u42'){const L=[];pw().forEach(i=>{if(R(S)<.55){S.b[i].t='NRB'[ri(S,3)];L.push(i)}else S.b[i].np=1});fx(S,'virus',{s,to:L});return}
 if(id=='u44'){const L=own(()=>true),P=mix(S,L.map(i=>S.b[i]));L.forEach((i,k)=>S.b[i]=P[k]);fx(S,'bug',{s,to:L});return}
 if(id=='u51'){S.land=1;for(const i of LAND4)if(S.b[i])S.b[i]=null;fx(S,'land',{s,to:LAND4});return}
 if(id=='u52'){S.b[K].gt=4;fx(S,'house',{s,i:K});return}
 if(id=='u53'){const L=mix(S,pw()).slice(0,ri(S,9)),n=L.length;L.forEach(i=>S.b[i]=null);let T=[];if(n>0&&n<4)S.xm[s]=1;else if(n>3&&n<8)T=mix(S,foe(p=>p.t!='P')).slice(0,3);else if(n==8){const t='NR'[ri(S,2)];T=foe(p=>p.t==t)}fx(S,'fert',{s,to:L,hit:T,n});T.forEach(i=>kill(S,i,null));return}
 if(id=='u60'){const L=pw().filter(()=>R(S)<.5);L.forEach(i=>S.b[i].t='S');fx(S,'friends',{s,to:L});return}
 if(id=='u62'){const L=mix(S,pw()).slice(0,3);L.forEach(i=>{S.b[i].t='S';S.b[i].st=2});fx(S,'tower',{s,to:L});return}
 if(id=='u64'){const i=mix(S,pw())[0];if(i!=null){S.b[i].t='S';S.b[i].gt=2}fx(S,'room',{s,i});return}
 if(id=='u110'){own(()=>true).forEach(i=>S.b[i]=null);const put=(r,x,t,e)=>{const i=at(off(s)+x,row(s,r));S.b[i]=mk(S,t,s,i,e)};[...'XMYG'].forEach((t,x)=>{put(0,x,t);put(0,7-x,t)});put(1,4,'K',{jg:1});put(1,1,'C');put(1,6,'C');for(let x=0;x<8;x++)put(2,x,'Z');fx(S,'janggi',{s,to:own(()=>true)});return}
 if(id=='u112'){const L=pw();L.forEach(i=>S.b[i].t='O');fx(S,'baduk',{s,to:L});return}
 if(pack1Pick(S,s,c,k,l,own,foe,K))return;
 fx(S,'pick'+id,{s,i:K,to:id=='u43'||id=='u54'?pw():id=='u63'?own(p=>p.t=='N'):[]})}
function applyC(S,s,k,l){const id='c'+k;S.aug[s].push(id);const own=f=>find(S,(p,i)=>p.s==s&&f(p,i)),K=kingAt(S,s),nt=p=>!'KQE'.includes(p.t)&&!jgt(p.t),pw=()=>own(p=>p.t=='P');let o={s,i:K,to:[]};
 if(k==3){o.to=pw();o.to.forEach(i=>S.b[i].t='N')}
 if(k==4){o.to=own(nt);o.to.forEach(i=>{if(S.b[i].t!='P')S.b[i].p2=1;S.b[i].t='P'})}
 if(k==5)o.to=pw();
 if(k==9)S.used['h'+s]=5;
 if(k==10){o.to=mix(S,pw()).slice(0,2);o.to.forEach(i=>S.b[i].t='S')}
 if(k==11){const L=mix(S,ALL.filter(i=>free(S,i)&&ds(i,K)<=1));if(L.length){S.b[L[0]]=mk(S,'E',s,L[0],{at:S.ply+14});o.to=[L[0]]}}
 if(k==12){const L=mix(S,own(nt));if(L.length){S.b[L[0]].t='A';o.to=[L[0]]}}
 if(k==16)o.to=pw();
 if(k==17){const L=mix(S,pw()).map(i=>[i,mix(S,[-1,1].filter(d=>inn(X(i)+d,Y(i))&&free(S,i+d)).map(d=>i+d))]).filter(e=>e[1].length);if(L.length){const[i,j]=L[0];S.b[j[0]]=mk(S,'P',s,j[0],{d:1});o.i=i;o.to=[j[0]]}}
 if(k==19){o.to=cellsFor(S,s,id,l);o.to.forEach(i=>S.walls.push({i,s,un:S.ply+20}))}
 if(k==21){const L=mix(S,pw().filter(i=>{const j=i+fw(s)*W;return inn(X(i),Y(i)+fw(s))&&!wall(S,j)&&!S.caps.includes(j)&&S.b[j]?.t!='K'&&S.b[j]?.s!=(s+2)%4})).slice(0,2);o.mv=[];L.forEach(i=>{const p=S.b[i],j=i+fw(s)*W;if(!p)return;if(S.b[j])kill(S,j,p);if(S.b[j]||S.b[i]!==p)return;hop(S,i,j);p.d++;p.vest=1;if(rk(s,j)==H-1)p.t='Q';o.to.push(j)})}
 if(k==22){o.to=cellsFor(S,s,id,l);o.to.forEach(i=>S.traps.push({i,s}));o.hide=1}
 if(k==23){o.to=cellsFor(S,s,id,l);if(o.to.length==2)S.gate={c:o.to,s}}
 if(k==24){o.to=own(p=>p.t=='N');o.to.forEach(i=>S.b[i].vest=1)}
 if(k==25)S.trol={s,tc:S.tc[s]+(S.turn==s?1:1)};
 if(k==26){let L=mix(S,own(p=>p.t=='N'));if(!L.length)L=mix(S,own(p=>p.t=='B'));if(L.length){S.b[L[0]].tr=1;o.to=[L[0]]}o.hide=1}
 fx(S,'c'+k,o)}
function picked(S){if(S.phase=='uniq'){if(S.up.some(u=>u==null))return;const u=S.up;S.up=[null,null,null,null];S.phase='play';for(let s=0;s<4;s++)applyU(S,s,u[s][0],u[s][1]);if(S.phase!='end')turnOn(S);return}
 if(picker(S,0)>=0||picker(S,1)>=0)return;const u=S.up,of=S.offer;S.phase='play';S.offer=null;S.r++;S.up=[null,null,null,null];
 for(let s=0;s<4;s++)if(u[s]&&S.phase=='play'&&!S.dead[s])applyC(S,s,of[tm(s)][u[s][0]],u[s][1]);
 if(S.r==1)for(let s=0;s<4;s++)if(has(S,s,'u50')&&!S.dead[s]){const L=find(S,p=>p.s==s&&p.t=='P');L.forEach(i=>S.b[i].t='PNBRQ'[ri(S,5)]);fx(S,'farm',{s,to:L})}
 if(S.phase=='end')return;while(S.dead[S.turn])S.turn=(S.turn+S.dir)%4;turnOn(S)}

/* ── 행동 하나 ── [종류, …]. 맞으면 true */
function act(S,s,a){if(!Array.isArray(a)||S.phase=='end')return false;const k=a[0];
 if(k=='w'){if(S.phase!='pick'||S.dead[s]||!(a[1]>=0&&a[1]<3))return false;S.fx=[];S.wish[s]=a[1];S.n++;return true}
 if(k=='u'){if(!canPick(S,s)||S.phase!='uniq'||!S.uo[s].includes(a[1]))return false;S.fx=[];S.up[s]=[a[1],a[2]];S.n++;picked(S);return true}
 if(k=='c'){const t=tm(s);if(S.phase!='pick'||!canPick(S,s)||!(a[1]>=0&&a[1]<3)||S.up[(s+2)%4]?.[0]===a[1])return false;S.fx=[];S.up[s]=[a[1]|0,a[2]];S.n++;picked(S);return true}
 if(k=='rr'){if(true||S.used['rr'+s]||!canPick(S,s)||!(a[1]>=0&&a[1]<3)||S.up[(s+2)%4]?.[0]===a[1])return false;const L=[...Array(27).keys()].filter(c=>!S.gone.includes(c));if(!L.length)return false;S.fx=[];S.used['rr'+s]=1;const c=L[ri(S,L.length)];S.offer[tm(s)][a[1]]=c;S.gone.push(c);for(const q of[s,(s+2)%4])if(S.wish[q]===a[1])S.wish[q]=null;fx(S,'reroll',{s,z:a[1]});S.n++;return true}
 if(k=='ai'){if(!has(S,s,'u41')||S.dead[s])return false;S.fx=[];S.auto[s]=S.auto[s]?0:1;S.n++;return true}
 if(S.ask){if(S.ask.s!=s)return false;if(S.ask.k=='tank')return k=='tk'&&tankAns(S,s,a[1]|0);if(S.ask.k=='sac'&&k=='sac'){if(!sacs(S,s).includes(a[1]))return false;S.fx=[];S.ask=null;revive(S,s,a[1]);S.n++;finish(S,S.turn);return true}
  if(S.ask.k=='trol'&&k=='tr'&&(a[1]==1||a[1]==2)){S.fx=[];const q=S.ask,i=S.b.findIndex(p=>p&&p.id==q.id);S.ask=null;if(a[1]==2&&i>=0){fx(S,'train',{hit:[i],s:q.by,n:2});kill(S,i,null)}else{const L=z=>mix(S,find(S,p=>p.s==z&&!'KE'.includes(p.t))).slice(0,3),T=[...L(q.by),...L(s)];fx(S,'train',{hit:T,s:q.by,n:1});T.forEach(j=>kill(S,j,null))}S.n++;if(S.phase!='end')next(S);return true}return false}
 if(S.phase=='play'&&S.turn==s&&S.iso&&!S.ask){const I=S.iso,f=a[1]|0,end=()=>{S.n++;finish(S,s);return true};
  if(S.isp){if(k!='id'||!N8(S.isp.i).includes(f)||I.b[f])return false;S.fx=[];const u=S.isp,p=I.b[u.i];S.isp=null;I.b[u.i]=null;I.b[f]=p;fx(S,'isice',{i:u.i,to:f,s:p.s});if(subStep(S,f,u.n+1)){S.n++;return true}return end()}
  if(k=='is'){if(S.isx==null)return false;S.fx=[];return end()}
  if(S.isx==null){if(k=='ic'){if(!isoCutOk(S,s)||!(f>=0&&f<N))return false;const x=isoBox(S,s,f);if(!isoCutAt(S,x))return false;S.fx=[];I.cr.push({x,s,at:S.ply+S.dead.filter(d=>!d).length});I.cd[s]=S.tc[s]+ISCD+1;S.lm=S.lm||{f,t:f,s};fx(S,'iscut',{x,i:x[0],s});return end()}
   if(k=='im'){const t=a[2]|0,p=I.b[f];if(!p||!mine(S,s,p)||!subGen(S,f).includes(t))return false;S.fx=[];if(S.used['h'+s])S.used['h'+s]--;const q=I.b[t],br=I.t[f]=='r';I.b[f]=null;I.b[t]=p;p.d++;if(br)I.t[f]='v';fx(S,'isgo',{i:f,to:t,s:p.s,br:br?1:0});if(q)killSub(S,q,t,p,'ishit');if(S.phase!='end'&&subStep(S,t)){S.n++;return true}return end()}
   if(k=='io'){const p=I.b[f];if(!p||!mine(S,s,p))return false;const e=isoExit(S,f);if(e<0)return false;S.fx=[];const q=S.b[e];S.lm={f,t:e,s};if(q){if(q.vest){delete q.vest;fx(S,'block',{i:e,s:q.s});return end()}kill(S,e,p);if(S.b[e]||S.phase=='end')return end()}I.b[f]=null;if(I.t[f]=='r')I.t[f]='v';delete p.ix;delete p.iz;delete p.inn;p.io=I.g;S.b[e]=p;fx(S,'isout',{i:e,s:p.s,x:q?1:0});arrive(S,s,e);if(q&&S.b[e]===p&&!S.ask&&has(S,p.s,'u363')&&!'QRB'.includes(p.t)&&S.phase!='end'){S.isx=e;if(legal(S,s,e).length){fx(S,'isamb',{i:e,s:p.s});S.n++;return true}S.isx=null}return end()}}else if(k!='m'&&k!='ai'&&k!='x'&&k!='k'&&k!='g')return false}
 if(k=='g')return gift(S,s,a[1]|0);
 if(k=='k')return kitUse(S,s,a[1]|0,(Array.isArray(a[2])?a[2]:[]).map(Number));
 if(k=='x')return S.isx==null&&xUse(S,s,a[1]|0,(Array.isArray(a[2])?a[2]:[]).map(Number));
 if(k=='m'){const f=a[1]|0,t=a[2]|0;if(!legal(S,s,f).includes(t))return false;S.fx=[];if(tankAsk(S,s,f,t)){S.n++;return true}return goMv(S,s,f,t)}
 return false}

/* 지금 누구를 기다리나 */
function waiting(S){if(S.phase=='end')return[];if(S.ask)return[S.ask.s];if(S.phase=='uniq')return[0,1,2,3].filter(s=>S.up[s]==null);if(S.phase=='pick')return[0,1].map(t=>picker(S,t)).filter(s=>s>=0);return[S.turn]}

/* ── 봇 ── lv 0 쉬움, 1 보통, 2 어려움 */
const vOf=(p)=>p.t=='P'?1:VAL[p.t]||3;
function threat(S,t){const m=new Map();for(let f=0;f<N;f++){const p=S.b[f];if(!p||tm(p.s)!=t||S.dead[p.s])continue;const v=vOf(p);for(const j of gen(S,f)){const o=m.get(j);if(o==null||v<o)m.set(j,v)}}return m}
function guard(S,t){const m=new Set();for(let f=0;f<N;f++){const p=S.b[f];if(p&&tm(p.s)==t&&!S.dead[p.s])for(const j of gen(S,f,{def:1}))if(S.b[j]&&tm(S.b[j].s)==t)m.add(j)}return m}
function score(S,s,f,t,lv){const p=S.b[f],q=S.b[t],T=tm(s);let v=0;{const o=S.z.orb[s];if(o>=0&&ds(o,t)==1&&t!=o){const a=X(o)-X(t),b=Y(o)-Y(t),C=[];for(let k=1;k<9&&inn(X(o)+a*k,Y(o)+b*k);k++)C.push(at(X(o)+a*k,Y(o)+b*k));v+=inZ(S,s,C).slice(0,2).reduce((n,j)=>n+vOf(S.b[j]),0)}if(q&&q.ky&&mate(q.ky.t,s))v+=2;if(q&&p.t=='K'&&p.ln)v+=1}if(isH(S,t)&&!q){return-.6-(p.t=='K'&&!threat(S,1-T).has(f)?6:0)}if(S.iso)for(const k of S.iso.cr){const w=p.t=='K'?9:vOf(p)*.35;if(k.x.includes(f))v+=w;if(k.x.includes(t))v-=w}if(q){v+=q.t=='K'?S.dead[(q.s+2)%4]?9000:has(S,q.s,'c1')&&!S.used['c1'+q.s]?25:600:S.dead[q.s]?vOf(q)*.55:vOf(q);if(q.t=='E')v+=7;if(q.vest)v=q.t=='K'?14:.4}
 if(S.caps.includes(t)&&p.t!='O')v+=S.dead[(s+2)%4]?30:S.dead.some(Boolean)?9:0;else if(S.caps.length&&p.t!='P'){const d0=Math.min(...S.caps.map(c=>ds(f,c))),d1=Math.min(...S.caps.map(c=>ds(t,c)));v+=(d0-d1)*(S.dead[(s+2)%4]?.5:.12)}
 const b=S.b;S.b=b.slice();const snp=q&&p.t=='K'&&ds(f,t)>2;if(snp)S.b[t]=null;else if(!(q&&q.vest)){S.b[t]={...p,d:p.d+1};S.b[f]=null}
 const E=threat(S,1-T),D=guard(S,T);let worst=0,sum=0;for(const[j,a]of E){const r=S.b[j];if(!r||tm(r.s)!=T)continue;let l;if(r.t=='K')l=S.dead[(r.s+2)%4]?2500:r.s==s?420:260;else{l=vOf(r);if(D.has(j))l-=a;if(S.dead[r.s])l*=.5;if(r.s!=s)l*=.7}if(l>worst)worst=l;if(l>0)sum+=Math.min(l,9)}v-=worst*.9+sum*.05;
 if(lv>0){const M=threat(S,T);for(const[j]of M){const r=S.b[j];if(r&&tm(r.s)!=T&&!(prot(S,r)))v+=r.t=='K'?1.1:vOf(r)*.05}}
 S.b=b;const pr=rk(p.s,t)-rk(p.s,f);v+=p.t=='P'?pr*(.12+rk(p.s,f)*.03)+(rk(p.s,t)==H-1&&!p.np?7:0):p.t=='K'?-.35-pr*.1:pr*.05*(S.ply<60?1:.6)-(p.d>3?0:0)+(p.d==0&&'NB'.includes(p.t)?.25:0);
 if(S.ply>70&&p.t!='P'&&p.t!='K')for(let z=0;z<4;z++)if(tm(z)!=T&&!S.dead[z]){const k=kingAt(S,z);if(k>=0&&t!=k)v+=(ds(f,k)-ds(t,k))*.09}
 if(p.t!='P'&&p.t!='K')v+=(6-Math.abs(X(t)-7.5))*.015-(6-Math.abs(X(f)-7.5))*.015;return v}
function best(S,s,lv,rnd=Math.random){const L=[];S.b.forEach((p,f)=>{if(p&&mine(S,s,p))for(const t of kitMv(S,s,f))L.push([f,t])});if(!L.length)return null;
 let C=L;if(L.length>90){const st=new Set;C=L.filter(([f,t])=>S.b[t]||S.caps.includes(t)||S.b[f].t!='O'||rnd()<.06);if(C.length>150){const cp=C.filter(([,t])=>S.b[t]||S.caps.includes(t)),r=C.filter(([,t])=>!(S.b[t]||S.caps.includes(t))).sort(()=>rnd()-.5).slice(0,130);C=cp.concat(r)}}
 let o=null,bv=-1e9;const nz=[2.6,.7,.12][lv];for(const[f,t]of C){const v=score(S,s,f,t,lv)+rnd()*nz;if(v>bv){bv=v;o=[f,t]}}return o}
const CV={0:3,1:9,2:5,3:7,4:1,5:3,6:4,7:3,8:5,9:0,10:6,11:8,12:3,13:0,14:0,15:0,16:5,17:3,18:7,19:2,20:5,21:4,22:3,23:2,24:4,25:7,26:4};
function isoBot(S,s,rnd){const I=S.iso,c=s;if(S.isp){const L=N8(S.isp.i).filter(j=>!I.b[j]),v=j=>({g:3,r:2,i:1,t:0,w:.5,v:-9}[I.t[j]])+rnd()*.4;L.sort((a,b)=>v(b)-v(a));return['id',L[0]]}
 if(S.isx!=null){const E=threat(S,1-tm(s)),L=legal(S,s,S.isx).map(t=>[(S.b[t]?vOf(S.b[t]):0)-(E.has(t)?2.5:0)+rnd()*.3,t]).sort((a,b)=>b[0]-a[0]);return L.length&&L[0][0]>-1?['m',S.isx,L[0][1]]:['is']}
 const E=threat(S,1-tm(s)),L=[];if(I.b.some(p=>p&&mine(S,s,p))){const D=isoWay(S),T=subThr(S,1-tm(s)),gt=new Map(I.ex.map(e=>[e.i,e.m])),need=(p,i)=>gt.has(i)?1:Math.min(1+D[i],subRaw({...S,iso:{...I,b:I.b.map((q,j)=>j==i?p:q===p?null:q)}},i).some(j=>gt.has(j))?2:99),risk=(n,l)=>n>l?.95:n==l?.12:0,prize=(p,m)=>{const o=S.b[m];return(o&&tm(o.s)!=tm(s)&&o.t!='K'?vOf(o)*1.1:0)-(E.has(m)?p.t=='K'?25:vOf(p)*.75:0)};
  I.b.forEach((p,i)=>{if(!p||!mine(S,s,p)||S.dead[p.s])return;const w=p.t=='K'?60:vOf(p),n0=need(p,i),stay=Math.max(risk(n0,p.ix-1),T.has(i)?.7:0)*w,e=isoExit(S,i);if(e>=0)L.push([prize(p,e)+Math.max(stay,w*.12),['io',i]]);
   for(const t of subGen(S,i)){const q=I.b[t],n1=need(p,t);L.push([(q?q.t=='K'?500:vOf(q)*1.1:0)+{g:0,r:-.02,i:-.35*w,t:-.25*w,w:-.2*w,v:-9*w}[I.t[t]]+stay-Math.max(risk(n1,p.ix-1),T.has(t)?.7:0)*w+(n1<n0?w*.09*(n0-n1):0)+(gt.has(t)?Math.max(-w*.3,prize(p,gt.get(t))*.5):0)+rnd()*.05,['im',i,t]])}})}
 L.sort((a,b)=>b[0]-a[0]);let mc=.85;if(L.length){S.b.forEach((p,f)=>{if(p&&mine(S,s,p))for(const t of gen(S,f)){const q=S.b[t];if(q){const v=(q.t=='K'?400:vOf(q))-(E.has(t)?vOf(p):0);if(v>mc)mc=v}}});const k=kingAt(S,s);if(k>=0&&E.has(k))mc=Math.max(mc,30);if(L[0][0]>=mc)return L[0][1]}
 if(isoCutOk(S,s)&&!(kingAt(S,s)>=0&&E.has(kingAt(S,s)))){let b=null,bv=5;const seen=new Set;for(let i=0;i<N;i++){const x=isoBox(S,s,i);if(seen.has(x[0]))continue;seen.add(x[0]);if(!isoCutAt(S,x))continue;let v=0,m=0;for(const j of x){const q=S.b[j];if(!q||q.t=='E')continue;const w=q.t=='K'?8:vOf(q);if(tm(q.s)==tm(s))v-=w*(q.t=='K'?1.7:.9);else{v+=w*(S.dead[q.s]?.2:1);m=Math.max(m,w)}}v+=rnd()*.8-m*.4;if(v>bv){bv=v;b=i}}if(b!=null)return['ic',b]}
 return L.length&&!S.b.some((p,f)=>p&&mine(S,s,p)&&gen(S,f).length)?L[0][1]:null}
function bot(S,s,lv=1,rnd=Math.random){if(S.iso&&S.phase=='play'&&S.turn==s&&!S.ask){const a=isoBot(S,s,rnd);if(a)return a}if(S.ask&&S.ask.s==s){if(S.ask.k=='tank'){const E=threat(S,1-tm(s)),q=S.b[S.ask.t],L=tankL(S,s).map(i=>[vOf(S.b[i])-(E.has(i)?.6:0)+(S.b[i].t=='P'?rk(s,i)*.12:0)+rnd()*.2,i]).sort((a,b)=>a[0]-b[0]);return['tk',L.length&&vOf(q)-L[0][0]>(lv?1.2:3)?L[0][1]:-1]}if(S.ask.k=='sac'){const E=threat(S,1-tm(s)),L=sacs(S,s).map(i=>[vOf(S.b[i])+(E.has(i)?8:0)-(6-rk(s,i))*.2+rnd()*.3,i]).sort((a,b)=>a[0]-b[0]);return['sac',L[0][1]]}const i=S.b.findIndex(p=>p&&p.id==S.ask.id);return['tr',i>=0&&S.b[i].t!='K'&&vOf(S.b[i])<8?2:1]}
 if(S.phase=='uniq'&&S.up[s]==null){const l=S.uo[s].filter(k=>!(k==1&&S.ch[s]==4)&&!(k==0&&S.ch[s]==7)),k=l[Math.floor(rnd()*l.length)]??S.uo[s][0];return['u',k]}
 if(S.phase=='pick'&&canPick(S,s)){const o=S.offer[tm(s)],tk=S.up[(s+2)%4]?.[0],w=S.wish[(s+2)%4],L=[0,1,2].filter(z=>z!==tk).map(z=>[CV[o[z]]+rnd()*(lv?1.5:5)-(z===w?20:0),z]).sort((a,b)=>b[0]-a[0]);return['c',L[0][1]]}
 if(S.phase=='play'&&S.turn==s&&!S.ask){const gb=giftBot(S,s,rnd);if(gb)return gb;const ka=kitBot(S,s,rnd);if(ka)return ka;const xa=xBot(S,s,rnd);if(xa)return xa;const m=best(S,s,lv,rnd);return m?['m',m[0],m[1]]:isoCutOk(S,s)?['ic',(b=>b<0?100:b)(ALL.findIndex(i=>isoCutAt(S,isoBox(S,s,i))))]:null}return null}
const inCheck=(S,s)=>{const z=subKing(S,s);if(z>=0)return subThr(S,1-tm(s)).has(z);const k=kingAt(S,s);return k>=0&&threat(S,1-tm(s)).has(k)};
const E={kitSeq,kitFree,zn,pAt,fmOn,RLE,tankL,tankCd,giftOk,giftL,KIT,kitOk,kitWait,kitTg,XB,xId,xLeft,xWait,xOk,xTg,SW,SH,isoGate,isH,isoHs,isoBox,isoCd,isoCutAt,isoCutOk,subGen,isoExit,subKing,N8,BCH,W,H,N,RG,CAPT,PICKS,CHS,VAL,TG,LAND4,MID,tm,X,Y,at,ds,fw,off,rk,start,gen,legal,mine,act,waiting,bot,best,canPick,picker,first,need,spotOK,sacs,capLock,inCheck,threat,kingAt,has,prot,wall,free,anyMove};
if(typeof module!='undefined'&&module.exports)module.exports=E;else root.DUOENG=E;
})(typeof window!='undefined'?window:globalThis);
