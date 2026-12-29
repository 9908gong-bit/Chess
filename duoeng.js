/* 2대2 규칙 (16×12). 서버와 화면이 같은 파일을 씀. 같은 씨앗 + 같은 행동 차례 = 항상 같은 결과 */
(function(root){'use strict';
const W=16,H=12,N=W*H,RG=8,CAPT=20,CAPL=7,PICKS=[8,20,32],MAXP=320;
const tm=s=>s&1,X=i=>i%W,Y=i=>(i/W)|0,at=(x,y)=>y*W+x,inn=(x,y)=>x>=0&&y>=0&&x<W&&y<H,ds=(a,b)=>Math.max(Math.abs(X(a)-X(b)),Math.abs(Y(a)-Y(b)));
const fw=s=>tm(s)?1:-1,off=s=>s>1?8:0,row=(s,r)=>tm(s)?r:H-1-r,rk=(s,i)=>tm(s)?Y(i):H-1-Y(i); // rk: 자기 끝줄에서 몇 번째 줄 (0~11)
const ALL=[...Array(N).keys()],MID=ALL.filter(i=>Y(i)>=4&&Y(i)<=7),LAND4=[5,6].flatMap(y=>[6,7,8,9].map(x=>at(x,y)));
const O4=[[1,0],[-1,0],[0,1],[0,-1]],D4=[[1,1],[1,-1],[-1,1],[-1,-1]],A8=[...O4,...D4],kn=(a,b)=>[[a,b],[b,a],[-a,b],[-b,a],[a,-b],[b,-a],[-a,-b],[-b,-a]];
const VAL={P:1,N:3,B:3,R:5,Q:9,S:5,A:3,E:4,O:1,X:5,M:3,Y:3,C:4,G:2,Z:1,K:60};
const CHS=[7,0,4,5,6,11,36],BCH=[7,0,4,5,6,11],UN={36:5,7:5,0:5,4:5,5:5,6:5,11:4};
const TG={c19:2,c22:2,c23:2,u03:1};
/* 난수: 상태 안에 넣어 둠 */
const R=S=>{S.rng=(S.rng+0x6D2B79F5)|0;let t=Math.imul(S.rng^S.rng>>>15,1|S.rng);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const ri=(S,n)=>Math.floor(R(S)*n),mix=(S,a)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=ri(S,i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const has=(S,s,k)=>S.aug[s].includes(k),fx=(S,k,o)=>S.fx.push({k,...o}),find=(S,f)=>{const r=[];for(let i=0;i<N;i++)if(S.b[i]&&f(S.b[i],i))r.push(i);return r};
const mk=(S,t,s,o,e)=>({t,s,id:++S.pid,o,d:0,...e}),kingAt=(S,s)=>S.b.findIndex(p=>p&&p.t=='K'&&p.s==s);
const wall=(S,i)=>S.walls.some(w=>w.i==i)||S.land&&LAND4.includes(i),isH=(S,i)=>!!S.iso&&S.iso.h.some(h=>h.includes(i)),free=(S,i)=>!S.b[i]&&!wall(S,i)&&!S.caps.includes(i)&&!isH(S,i);
const prot=(S,p)=>p.g>S.ply||p.gt>S.tc[p.s];
const jgt=t=>'XMYCGZO'.includes(t);

function start(seed,ch){const S={v:1,n:0,rng:seed|0,ply:0,turn:0,capL:0,phase:'uniq',b:Array(N).fill(null),pid:0,ch:ch.map(Number),aug:[[],[],[],[]],tc:[0,0,0,0],dead:[0,0,0,0],rv:[0,0,0,0],used:{},xm:[0,0,0,0],walls:[],traps:[],gate:null,land:0,caps:[],capAt:0,r:0,gone:[],offer:null,up:[null,null,null,null],uo:[],wish:[null,null,null,null],last:[null,null,null,null],lm:null,fx:[],win:null,auto:[0,0,0,0],kills:[0,0,0,0]};
 for(let s=0;s<4;s++){'RNBQKBNR'.split('').forEach((t,x)=>{const i=at(off(s)+x,row(s,0));S.b[i]=mk(S,t,s,i)});for(let x=0;x<8;x++){const i=at(off(s)+x,row(s,1));S.b[i]=mk(S,'P',s,i)}
  const n=UN[S.ch[s]]||0,l=mix(S,[...Array(n).keys()]);S.uo[s]=l.slice(0,S.ch[s]==11?4:3)}if(S.ch.includes(36))S.iso={t:mix(S,[...'v'.repeat(24),...'i'.repeat(24),...'t'.repeat(15),...'r'.repeat(18),...'w'.repeat(9),...'g'.repeat(102)]),b:Array(N).fill(null),ex:[],h:[],cr:[],g:0,cd:[8,8,8,8]};S.turn=ri(S,4);S.dir=R(S)<.5?1:3;
 return S}

/* 캡슐이 떨어지고 한 바퀴 동안은 죽은 사람이 있는 팀만 먹을 수 있음 */
const capLock=(S,s)=>S.caps.length>0&&S.capL>S.ply&&!S.dead[s]&&!S.dead[(s+2)%4];
/* ── 움직임 ── m.def: 우리 편이 지키는 칸까지 셈 */
function gen(S,f,m){const p=S.b[f],r=[];if(!p)return r;const s=p.s,x=X(f),y=Y(f),d=fw(s),mom=has(S,s,'u61')&&S.tc[s]<=2,def=m&&m.def;
 if(p.t=='E'||S.tc[s]<=(p.st||-1)&&!(m&&m.raw))return r;
 let t=p.t;if(t=='A'){t=S.last[s];if(!t||t=='A'||t=='K')return r}
 const add=(a,b,o)=>{if(!inn(a,b))return false;const j=at(a,b);if(isH(S,j)&&!S.b[j]){if(!def&&o!=2&&isoGo(S,p))r.push(j);return false}if(wall(S,j)||S.caps.includes(j)&&capLock(S,s))return false;const q=S.b[j];if(!q){if(o!=2||def)r.push(j);return true}if(tm(q.s)==tm(s)){if(def&&o!=1)r.push(j);return false}if(o!=1&&!prot(S,q)&&!(mom&&q.t=='K'))r.push(j);return false};
 const run=(v,n)=>{for(const[a,b]of v)for(let k=1;k<=n&&add(x+a*k,y+b*k);k++);};
 const un=S.um&&S.um.s==S.turn&&S.um.ply==S.ply&&'KQBRP'.includes(t)&&!p.jg?S.um.n:0;
 if(mom&&!jgt(t))run(A8,RG);
 else if(t=='P'){let n=has(S,s,'u54')?4:has(S,s,'c5')?3:has(S,s,'u43')||p.p2?2:1;if(!p.d)n=Math.max(n,3);if(un)n=un;for(let k=1;k<=n&&add(x,y+d*k,1);k++);add(x-1,y+d,2);add(x+1,y+d,2)}
 else if(t=='N'){for(const[a,b]of has(S,s,'u63')?kn(3,1):kn(1,2))add(x+a,y+b)}
 else if(t=='B')run(D4,un||RG);else if(t=='R')run(O4,un||RG);else if(t=='Q')run(A8,un||RG);else if(t=='S')run(A8,3);
 else if(t=='K'&&p.jg){const cx=off(s)+4,cy=row(s,1);for(const[a,b]of A8)if(ds(at(x+a,y+b),at(cx,cy))<=1&&Math.abs(y+b-cy)<2&&(!a||!b||x==cx&&y==cy||x+a==cx&&y+b==cy))add(x+a,y+b)}
 else if(t=='K'){run(A8,un||1);if(has(S,s,'c7')&&!un)for(const[a,b]of O4){const q=S.b[at(x+a,y+b)];if(inn(x+a,y+b)&&!q&&!wall(S,at(x+a,y+b)))add(x+2*a,y+2*b)}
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
const legal=(S,s,f)=>{const p=S.b[f];if(!p||S.turn!=s||S.phase!='play'||S.ask||!mine(S,s,p)||S.isx!=null&&S.isx!=f)return[];const l=gen(S,f);return S.isx!=null?l.filter(t=>S.b[t]?.t!='K'):l};
const anyMove=(S,s)=>S.b.some((p,f)=>p&&mine(S,s,p)&&gen(S,f).length)||!!S.iso&&S.iso.b.some((p,f)=>p&&mine(S,s,p)&&(subGen(S,f).length||isoExit(S,f)>=0));

/* ── 제거 ── by: 잡은 기물 */
function near(S,i,n,f){return ALL.filter(j=>free(S,j)&&(!f||f(j))).sort((a,b)=>ds(a,i)-ds(b,i)).slice(0,n)}
function kill(S,i,by,why){const p=S.b[i];if(!p)return;S.b[i]=null;const s=p.s;if(by)S.kills[by.s]++;
 if(p.t=='K'){if(has(S,s,'c1')&&!S.used['c1'+s]){S.used['c1'+s]=1;const j=near(S,p.o,1)[0];if(j!=null){S.b[j]={...p,d:1,st:0};fx(S,'ghost',{i,to:j,s});return}}
  S.dead[s]=S.ply+1;S.rv[s]=0;S.auto[s]=0;for(const q of S.b)if(q&&q.s==s){delete q.gt;delete q.g}fx(S,'kdie',{i,s});if(S.dead[(s+2)%4]){S.phase='end';S.win=1-tm(s);S.ask=null;fx(S,'end',{w:S.win})}else if(!S.caps.length&&!S.capAt)S.capAt=S.ply+CAPT;return}
 if(p.mj&&free(S,p.o)){delete p.mj;S.b[p.o]=p;fx(S,'mjback',{i,to:p.o,s});return}
 if(p.t=='Q'&&S.ch[s]==6&&!S.dead[s]&&free(S,p.o)&&R(S)<.05){S.b[p.o]=p;fx(S,'loved',{i,to:p.o,s});return}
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
 if(q){if(p.t=='K'&&has(S,o,'c18')&&(X(f)==X(t)||Y(f)==Y(t))&&ds(f,t)>(has(S,o,'c7')?2:1)){fx(S,'snipe',{f,t,s:o});p.d++;if(q.vest){delete q.vest;fx(S,'block',{i:t,s:q.s})}else kill(S,t,p);return f}
  const home=j=>rk(o,j)<H/2,qh=rk(q.s,t)<H/2;
  if(q.vest){delete q.vest;p.d++;fx(S,'block',{i:t,f,s:q.s});return f}
  if(has(S,q.s,'c2')&&R(S)<.12){const j=stopAt(S,f,t);hop(S,f,j);p.d++;fx(S,'dodge',{i:t,f,to:j,s:q.s});return j}
  if(has(S,q.s,'u73')&&qh&&R(S)<.2){const j=stopAt(S,f,t);hop(S,f,j);p.d++;fx(S,'homedodge',{i:t,f,to:j,s:q.s});return j}
  if(has(S,o,'u73')&&!home(f)&&R(S)<.1){p.d++;fx(S,'homeshy',{i:f,s:o});return f}
  if(p.t!='K'&&has(S,q.s,'c8')&&R(S)<.08){fx(S,'counter',{i:t,f,s:q.s});kill(S,f,q);return -1}
  const qt=q.t;S.b[f]=null;S.b[t]=null;S.b[t]=q;const ps=p;kill(S,t,p);if(S.b[t]){S.b[f]=p;return f}S.b[t]=ps;fx(S,'take',{f,i:t,s:o,t:qt});if(p.t=='P'&&has(S,o,'c6')&&!'KE'.includes(qt)){p.t=qt=='P'?'P':qt;if(qt!='P')fx(S,'steal',{i:t,s:o,t:qt})}
  if(has(S,q.s,'c0')&&qt=='P'&&S.fx.some(e=>e.k=='boom'&&e.i==t)&&!'KQ'.includes(p.t)&&S.b[t]===p)kill(S,t,null,'boom');p.d++;return S.b[t]===p?t:-1}
 hop(S,f,t);p.d++;return t}
function hop(S,f,t){if(f==t)return;S.b[t]=S.b[f];S.b[f]=null}
function arrive(S,s,i){if(i<0||!S.b[i])return;let p=S.b[i];const o=p.s;
 if(p.t=='P'&&!p.np&&rk(o,i)==H-1){p.t='Q';fx(S,'promo',{i,s:o})}
 const g=S.gate;if(g&&p.t!='K'&&g.c.includes(i)&&S.lm.t==i){const j=g.c[0]==i?g.c[1]:g.c[0];if(!S.b[j]&&!wall(S,j)){hop(S,i,j);fx(S,'warp',{i,to:j,s:o});i=j}}
 const k=S.traps.findIndex(a=>a.i==i);if(k>=0&&tm(S.traps[k].s)!=tm(o)&&p.t!='K'){p.st=S.tc[o]+1;fx(S,'trap',{i,s:S.traps[k].s});S.traps.splice(k,1)}
 if(p.tr&&rk(o,i)>=H-3){delete p.tr;const L=mix(S,ALL.filter(j=>ds(i,j)==1&&free(S,j)&&rk(o,j)<H-1)).slice(0,2);L.forEach(j=>S.b[j]=mk(S,'P',o,j,{d:1}));fx(S,'troy',{i,to:L,s:o,go:1})}
 if(S.caps.includes(i)&&p.t!='O'){S.caps=S.caps.filter(j=>j!=i);const a=(s+2)%4;if(S.dead[a]&&!S.dead[s]){const L=sacs(S,s);if(L.length){S.ask={k:'sac',s};fx(S,'capget',{i,s})}else{fx(S,'capget',{i,s});revive(S,s,null)}}else{fx(S,'capno',{i,s});recap(S)}}}
const sacs=(S,s)=>find(S,p=>p.s==s&&p.t!='K'&&p.t!='E'),recap=S=>{if(S.phase=='end')return;if(!S.dead.some(Boolean)){S.caps=[];S.capAt=0}else if(!S.caps.length&&!S.capAt)S.capAt=S.ply+CAPT};
function revive(S,s,i){const a=(s+2)%4;let j=i;if(i!=null){const p=S.b[i];S.b[i]=null;fx(S,'sac',{i,s,t:p.t})}else{const k=kingAt(S,s),z=0;j=near(S,k>=0?k:at(off(s)+4,row(s,0)),1)[0]}if(j==null)return;
 S.b[j]=mk(S,'K',a,at(off(a)+4,row(a,0)),{d:1,gt:S.tc[a]+1});S.dead[a]=0;S.rv[a]=1;for(const p of S.b)if(p&&p.s==a&&p.t!='K')delete p.st;fx(S,'revive',{i:j,s:a});recap(S)}
function goCap(S){if(!S.b.some(p=>p&&p.t=='O'))return;const L=find(S,(q,i)=>q.t!='K'&&!prot(S,q)&&O4.map(([a,b])=>[X(i)+a,Y(i)+b]).filter(([a,b])=>inn(a,b)).every(([a,b])=>{const n=S.b[at(a,b)];return n&&n.t=='O'&&tm(n.s)!=tm(q.s)}));if(L.length){fx(S,'surround',{hit:L});L.forEach(i=>kill(S,i,null))}}
function perfect(S,s){if(!has(S,s,'u04')||S.used['u04'+s])return;for(const[a,b]of[[1,0],[0,1],[1,1],[1,-1]])for(const i of ALL){const L=[0,1,2,3].map(k=>[X(i)+a*k,Y(i)+b*k]);if(!L.every(([x,y])=>inn(x,y)&&S.b[at(x,y)]?.s==s&&S.b[at(x,y)].d>=2))continue;const T=find(S,q=>tm(q.s)!=tm(s)&&q.t=='P'&&!prot(S,q));if(!T.length)return;S.used['u04'+s]=1;fx(S,'perfect',{c:L.map(([x,y])=>at(x,y)),hit:T,s});T.forEach(j=>kill(S,j,null));return}}

/* ── 차례 ── */
function finish(S,s){if(S.phase=='end'||S.ask||S.isp)return;S.isx=null;goCap(S);perfect(S,s);if(S.phase=='end')return;
 if(!S.dead[s]&&S.xm[s]>0){S.xm[s]--;if(anyMove(S,s)){fx(S,'again',{s});S.um=null;return}}
 if(!S.dead[s]&&S.ch[s]==0&&!S.jack&&R(S)<.07&&anyMove(S,s)){S.jack=1;fx(S,'jackpot',{s});S.um=null;return}
 const T=S.trol;if(T&&T.s==s&&S.tc[s]>=T.tc){S.trol=null;const L=find(S,q=>tm(q.s)!=tm(s)&&!prot(S,q)&&!S.dead[q.s]);if(L.length&&!S.dead[s]){const i=L[ri(S,L.length)];S.ask={k:'trol',s:S.b[i].s,by:s,id:S.b[i].id};fx(S,'trolley',{i,s});return}}
 next(S)}
function next(S,dep=0){S.jack=0;S.um=null;S.isx=null;S.isp=null;if(S.iso)for(let i=0;i<N;i++){const p=S.iso.b[i];if(p&&p.s==S.turn&&!S.dead[p.s]&&p.inn!==S.ply&&--p.ix<=0){S.iso.b[i]=null;killSub(S,p,i,null,'islate');if(S.phase=='end')return}}S.ply++;let t=S.turn;do t=(t+S.dir)%4;while(S.dead[t]);S.turn=t;tick(S);if(S.phase=='end')return;
 if(S.ply>=MAXP){const v=[0,1].map(k=>S.b.reduce((n,p)=>n+(p&&tm(p.s)==k?p.t=='K'?20:VAL[p.t]:0),0));S.phase='end';S.win=v[0]==v[1]?2:v[0]>v[1]?0:1;fx(S,'end',{w:S.win,lim:1});return}
 while(S.dead[S.turn])S.turn=(S.turn+S.dir)%4;
 if(S.r<3&&S.ply>=PICKS[S.r]){offer(S);return}turnOn(S,dep)}
function turnOn(S,dep=0){const s=S.turn;S.tc[s]++;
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
function tick(S){const P=S.ply;if(S.iso)for(const k of S.iso.cr.slice())if(P>=k.at)isoOpen(S,k);for(let k=S.walls.length;k--;)if(S.walls[k].un<=P){fx(S,'wallend',{i:S.walls[k].i});S.walls.splice(k,1)}
 for(let i=0;i<N;i++){const p=S.b[i];if(!p)continue;if(p.psn&&p.psn<=P){delete p.psn;fx(S,'psnend',{i});kill(S,i,null);continue}
  if(p.t=='E'&&P>=p.at){S.b[i]=null;const L=mix(S,find(S,q=>tm(q.s)!=tm(p.s)&&q.t!='K'&&!prot(S,q))).slice(0,5);fx(S,'dragon',{i,hit:L,s:p.s});L.forEach(j=>kill(S,j,null))}}
 for(let s=0;s<4;s++)if(S.ch[s]==5&&!S.dead[s]&&P%30==0){const L=find(S,(p,i)=>p.s==s&&p.t=='P'&&inn(X(i),Y(i)+fw(s))&&free(S,i+fw(s)*W));if(L.length){const i=L[ri(S,L.length)],j=i+fw(s)*W;hop(S,i,j);S.b[j].d++;fx(S,'grow',{i,to:j,s});if(rk(s,j)==H-1&&!S.b[j].np)S.b[j].t='Q'}}
 /* 캡슐은 아군이 죽은 사람의 차례가 시작될 때, 왼쪽 절반과 오른쪽 절반에 1개씩 떨어짐 */
 if(S.capAt&&P>=S.capAt&&!S.caps.length&&S.dead[(S.turn+2)%4]&&!S.dead[S.turn]){const L=mix(S,MID.filter(i=>free(S,i)&&!S.traps.some(a=>a.i==i)&&!S.gate?.c.includes(i))),two=[L.find(i=>X(i)<8),L.find(i=>X(i)>7)].filter(i=>i!=null);if(two.length){S.caps=two;S.capAt=0;S.capL=S.ply+CAPL;fx(S,'capdrop',{i:two[0],to:two})}}}

/* ── 증강 고르기 ── 팀마다 3장. 먼저 고르는 사람은 번갈아 */
function offer(S){const L=mix(S,[...Array(27).keys()].filter(k=>!S.gone.includes(k)));S.offer=[L.slice(0,3),L.slice(3,6)];S.gone.push(...L.slice(0,6));S.up=[null,null,null,null];S.wish=[null,null,null,null];S.phase='pick';fx(S,'deal',{r:S.r+1})}
const first=(S,t)=>{const a=S.r%2?t+2:t,b=(a+2)%4;return S.dead[a]?b:a};
function picker(S,t){const a=first(S,t),b=(a+2)%4;if(S.up[a]==null)return a;return S.dead[b]||S.up[b]!=null?-1:b}
const canPick=(S,s)=>S.phase=='uniq'?S.up[s]==null:S.phase=='pick'?picker(S,tm(s))==s:false;
const need=(S,k)=>TG[k]||0;
function spotOK(S,s,k,i){if(!(i>=0&&i<N))return false;if(k=='u03')return S.b[i]?.s==s&&S.b[i].t!='K';if(!free(S,i)||S.traps.some(a=>a.i==i)||S.gate?.c.includes(i))return false;if(k=='c23')return!S.b.some((p,j)=>p&&p.t=='K'&&tm(p.s)!=tm(s)&&ds(i,j)<=1);return true}
function cellsFor(S,s,k,l){const n=need(S,k);if(!n)return[];const o=[...new Set(Array.isArray(l)?l.map(Number):[])].filter(i=>spotOK(S,s,k,i)).slice(0,n);if(o.length<n){const M=mix(S,(k=='u03'?find(S,p=>p.s==s&&p.t!='K').sort((a,b)=>0):MID).filter(i=>!o.includes(i)&&spotOK(S,s,k,i)));o.push(...M.slice(0,n-o.length))}return o}
function applyU(S,s,k,l){const c=S.ch[s],id='u'+c+k;S.aug[s].push(id);const own=(f)=>find(S,(p,i)=>p.s==s&&f(p,i)),foe=f=>find(S,(p,i)=>tm(p.s)!=tm(s)&&p.t!='K'&&!prot(S,p)&&(!f||f(p,i))),K=kingAt(S,s),pw=()=>own(p=>p.t=='P');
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
 if(k=='rr'){if(S.phase!='pick'||S.ch[s]!=4||S.used['rr'+s]||!canPick(S,s)||!(a[1]>=0&&a[1]<3)||S.up[(s+2)%4]?.[0]===a[1])return false;const L=[...Array(27).keys()].filter(c=>!S.gone.includes(c));if(!L.length)return false;S.fx=[];S.used['rr'+s]=1;const c=L[ri(S,L.length)];S.offer[tm(s)][a[1]]=c;S.gone.push(c);for(const q of[s,(s+2)%4])if(S.wish[q]===a[1])S.wish[q]=null;fx(S,'reroll',{s,z:a[1]});S.n++;return true}
 if(k=='ai'){if(!has(S,s,'u41')||S.dead[s])return false;S.fx=[];S.auto[s]=S.auto[s]?0:1;S.n++;return true}
 if(S.ask){if(S.ask.s!=s)return false;if(S.ask.k=='sac'&&k=='sac'){if(!sacs(S,s).includes(a[1]))return false;S.fx=[];S.ask=null;revive(S,s,a[1]);S.n++;finish(S,S.turn);return true}
  if(S.ask.k=='trol'&&k=='tr'&&(a[1]==1||a[1]==2)){S.fx=[];const q=S.ask,i=S.b.findIndex(p=>p&&p.id==q.id);S.ask=null;if(a[1]==2&&i>=0){fx(S,'train',{hit:[i],s:q.by,n:2});kill(S,i,null)}else{const L=z=>mix(S,find(S,p=>p.s==z&&!'KE'.includes(p.t))).slice(0,3),T=[...L(q.by),...L(s)];fx(S,'train',{hit:T,s:q.by,n:1});T.forEach(j=>kill(S,j,null))}S.n++;if(S.phase!='end')next(S);return true}return false}
 if(S.phase=='play'&&S.turn==s&&S.iso&&!S.ask){const I=S.iso,f=a[1]|0,end=()=>{S.n++;finish(S,s);return true};
  if(S.isp){if(k!='id'||!N8(S.isp.i).includes(f)||I.b[f])return false;S.fx=[];const u=S.isp,p=I.b[u.i];S.isp=null;I.b[u.i]=null;I.b[f]=p;fx(S,'isice',{i:u.i,to:f,s:p.s});if(subStep(S,f,u.n+1)){S.n++;return true}return end()}
  if(k=='is'){if(S.isx==null)return false;S.fx=[];return end()}
  if(S.isx==null){if(k=='ic'){if(!isoCutOk(S,s)||!(f>=0&&f<N))return false;const x=isoBox(S,s,f);if(!isoCutAt(S,x))return false;S.fx=[];I.cr.push({x,s,at:S.ply+S.dead.filter(d=>!d).length});I.cd[s]=S.tc[s]+ISCD+1;S.lm=S.lm||{f,t:f,s};fx(S,'iscut',{x,i:x[0],s});return end()}
   if(k=='im'){const t=a[2]|0,p=I.b[f];if(!p||!mine(S,s,p)||!subGen(S,f).includes(t))return false;S.fx=[];if(S.used['h'+s])S.used['h'+s]--;const q=I.b[t],br=I.t[f]=='r';I.b[f]=null;I.b[t]=p;p.d++;if(br)I.t[f]='v';fx(S,'isgo',{i:f,to:t,s:p.s,br:br?1:0});if(q)killSub(S,q,t,p,'ishit');if(S.phase!='end'&&subStep(S,t)){S.n++;return true}return end()}
   if(k=='io'){const p=I.b[f];if(!p||!mine(S,s,p))return false;const e=isoExit(S,f);if(e<0)return false;S.fx=[];const q=S.b[e];S.lm={f,t:e,s};if(q){if(q.vest){delete q.vest;fx(S,'block',{i:e,s:q.s});return end()}kill(S,e,p);if(S.b[e]||S.phase=='end')return end()}I.b[f]=null;if(I.t[f]=='r')I.t[f]='v';delete p.ix;delete p.iz;delete p.inn;p.io=I.g;S.b[e]=p;fx(S,'isout',{i:e,s:p.s,x:q?1:0});arrive(S,s,e);if(q&&S.b[e]===p&&!S.ask&&has(S,p.s,'u363')&&!'QRB'.includes(p.t)&&S.phase!='end'){S.isx=e;if(legal(S,s,e).length){fx(S,'isamb',{i:e,s:p.s});S.n++;return true}S.isx=null}return end()}}else if(k!='m'&&k!='ai')return false}
 if(k=='m'){const f=a[1]|0,t=a[2]|0;if(!legal(S,s,f).includes(t))return false;S.fx=[];const id=S.b[f].id;if(S.used['h'+s])S.used['h'+s]--;const j=doMove(S,s,f,t);S.used['lm'+s]={f,t:j,id};if(S.phase!='end')arrive(S,s,j);S.n++;finish(S,s);return true}
 return false}

/* 지금 누구를 기다리나 */
function waiting(S){if(S.phase=='end')return[];if(S.ask)return[S.ask.s];if(S.phase=='uniq')return[0,1,2,3].filter(s=>S.up[s]==null);if(S.phase=='pick')return[0,1].map(t=>picker(S,t)).filter(s=>s>=0);return[S.turn]}

/* ── 봇 ── lv 0 쉬움, 1 보통, 2 어려움 */
const vOf=(p)=>p.t=='P'?1:VAL[p.t]||3;
function threat(S,t){const m=new Map();for(let f=0;f<N;f++){const p=S.b[f];if(!p||tm(p.s)!=t||S.dead[p.s])continue;const v=vOf(p);for(const j of gen(S,f)){const o=m.get(j);if(o==null||v<o)m.set(j,v)}}return m}
function guard(S,t){const m=new Set();for(let f=0;f<N;f++){const p=S.b[f];if(p&&tm(p.s)==t&&!S.dead[p.s])for(const j of gen(S,f,{def:1}))if(S.b[j]&&tm(S.b[j].s)==t)m.add(j)}return m}
function score(S,s,f,t,lv){const p=S.b[f],q=S.b[t],T=tm(s);let v=0;if(isH(S,t)&&!q){return-.6-(p.t=='K'&&!threat(S,1-T).has(f)?6:0)}if(S.iso)for(const k of S.iso.cr){const w=p.t=='K'?9:vOf(p)*.35;if(k.x.includes(f))v+=w;if(k.x.includes(t))v-=w}if(q){v+=q.t=='K'?S.dead[(q.s+2)%4]?9000:has(S,q.s,'c1')&&!S.used['c1'+q.s]?25:600:S.dead[q.s]?vOf(q)*.55:vOf(q);if(q.t=='E')v+=7;if(q.vest)v=.4}
 if(S.caps.includes(t)&&p.t!='O')v+=S.dead[(s+2)%4]?30:S.dead.some(Boolean)?9:0;else if(S.caps.length&&p.t!='P'){const d0=Math.min(...S.caps.map(c=>ds(f,c))),d1=Math.min(...S.caps.map(c=>ds(t,c)));v+=(d0-d1)*(S.dead[(s+2)%4]?.5:.12)}
 const b=S.b;S.b=b.slice();const snp=q&&p.t=='K'&&ds(f,t)>2;if(snp)S.b[t]=null;else if(!(q&&q.vest)){S.b[t]={...p,d:p.d+1};S.b[f]=null}
 const E=threat(S,1-T),D=guard(S,T);let worst=0,sum=0;for(const[j,a]of E){const r=S.b[j];if(!r||tm(r.s)!=T)continue;let l;if(r.t=='K')l=S.dead[(r.s+2)%4]?2500:r.s==s?420:260;else{l=vOf(r);if(D.has(j))l-=a;if(S.dead[r.s])l*=.5;if(r.s!=s)l*=.7}if(l>worst)worst=l;if(l>0)sum+=Math.min(l,9)}v-=worst*.9+sum*.05;
 if(lv>0){const M=threat(S,T);for(const[j]of M){const r=S.b[j];if(r&&tm(r.s)!=T&&!(prot(S,r)))v+=r.t=='K'?1.1:vOf(r)*.05}}
 S.b=b;const pr=rk(p.s,t)-rk(p.s,f);v+=p.t=='P'?pr*(.12+rk(p.s,f)*.03)+(rk(p.s,t)==H-1&&!p.np?7:0):p.t=='K'?-.35-pr*.1:pr*.05*(S.ply<60?1:.6)-(p.d>3?0:0)+(p.d==0&&'NB'.includes(p.t)?.25:0);
 if(S.ply>70&&p.t!='P'&&p.t!='K')for(let z=0;z<4;z++)if(tm(z)!=T&&!S.dead[z]){const k=kingAt(S,z);if(k>=0&&t!=k)v+=(ds(f,k)-ds(t,k))*.09}
 if(p.t!='P'&&p.t!='K')v+=(6-Math.abs(X(t)-7.5))*.015-(6-Math.abs(X(f)-7.5))*.015;return v}
function best(S,s,lv,rnd=Math.random){const L=[];S.b.forEach((p,f)=>{if(p&&mine(S,s,p))for(const t of gen(S,f))L.push([f,t])});if(!L.length)return null;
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
function bot(S,s,lv=1,rnd=Math.random){if(S.iso&&S.phase=='play'&&S.turn==s&&!S.ask){const a=isoBot(S,s,rnd);if(a)return a}if(S.ask&&S.ask.s==s){if(S.ask.k=='sac'){const E=threat(S,1-tm(s)),L=sacs(S,s).map(i=>[vOf(S.b[i])+(E.has(i)?8:0)-(6-rk(s,i))*.2+rnd()*.3,i]).sort((a,b)=>a[0]-b[0]);return['sac',L[0][1]]}const i=S.b.findIndex(p=>p&&p.id==S.ask.id);return['tr',i>=0&&S.b[i].t!='K'&&vOf(S.b[i])<8?2:1]}
 if(S.phase=='uniq'&&S.up[s]==null){const l=S.uo[s].filter(k=>!(k==1&&S.ch[s]==4)&&!(k==0&&S.ch[s]==7)),k=l[Math.floor(rnd()*l.length)]??S.uo[s][0];return['u',k]}
 if(S.phase=='pick'&&canPick(S,s)){const o=S.offer[tm(s)],tk=S.up[(s+2)%4]?.[0],w=S.wish[(s+2)%4],L=[0,1,2].filter(z=>z!==tk).map(z=>[CV[o[z]]+rnd()*(lv?1.5:5)-(z===w?20:0),z]).sort((a,b)=>b[0]-a[0]);return['c',L[0][1]]}
 if(S.phase=='play'&&S.turn==s&&!S.ask){const m=best(S,s,lv,rnd);return m?['m',m[0],m[1]]:isoCutOk(S,s)?['ic',(b=>b<0?100:b)(ALL.findIndex(i=>isoCutAt(S,isoBox(S,s,i))))]:null}return null}
const inCheck=(S,s)=>{const z=subKing(S,s);if(z>=0)return subThr(S,1-tm(s)).has(z);const k=kingAt(S,s);return k>=0&&threat(S,1-tm(s)).has(k)};
const E={SW,SH,isoGate,isH,isoHs,isoBox,isoCd,isoCutAt,isoCutOk,subGen,isoExit,subKing,N8,BCH,W,H,N,RG,CAPT,PICKS,CHS,VAL,TG,LAND4,MID,tm,X,Y,at,ds,fw,off,rk,start,gen,legal,mine,act,waiting,bot,best,canPick,picker,first,need,spotOK,sacs,capLock,inCheck,threat,kingAt,has,prot,wall,free,anyMove};
if(typeof module!='undefined'&&module.exports)module.exports=E;else root.DUOENG=E;
})(typeof window!='undefined'?window:globalThis);
