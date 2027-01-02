/* 놀이방 — 체스 본체(index.html) 뒤에 불러옴. 닫힌 방: 안의 이름은 밖에서 안 보이고, 밖으로는 window.PLAY 하나만 엶 */
;(()=>{ // 놀이방 방 시작
/* 놀이방 게임 엔진: 오목·사목·오델로·체커·장기·바둑 (먼저 두는 쪽이 'b') */
const MGO={w:'b',b:'w'};
const mgRnd=n=>Math.floor(Math.random()*n);
const mgEnd=(S,wc,why)=>{S.phase='end';S.wc=wc;S.win=wc?MG_NAMES[S.game][wc]+' 승리'+(why?' ('+why+')':''):'무승부'+(why?' ('+why+')':'')};
const MG_NAMES={omok:{b:'흑',w:'백'},c4:{b:'빨강',w:'노랑'},othello:{b:'흑',w:'백'},checkers:{b:'흑',w:'백'},janggi:{b:'초',w:'한'},baduk:{b:'흑',w:'백'},alkkagi:{b:'흑',w:'백'},calk:{b:'흑',w:'백'}};
const MG_TITLE={chess:'체스',omok:'오목',janggi:'장기',baduk:'바둑',othello:'오델로',c4:'사목',checkers:'체커',alkkagi:'알까기',calk:'캐릭터 알까기'};
const MG_MOVE_MS={alkkagi:60000,calk:60000,omok:60000,c4:60000,othello:60000,checkers:60000,janggi:60000,baduk:60000};
const line5=(b,N,i,c,need)=>{const x=i%N,y=(i/N)|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let n=1;for(const s of[1,-1]){let a=x+dx*s,c2=y+dy*s;while(a>=0&&a<N&&c2>=0&&c2<b.length/N&&b[c2*N+a]===c){n++;a+=dx*s;c2+=dy*s}}if(n>=need)return true}return false};

/* ---------- 오목 (15줄, 5목 이상 승리) ---------- */
const OMOK={N:15,
  init(){return{game:'omok',b:Array(225).fill(0),turn:'b',ply:0,n:1,phase:'play'}},
  moves(S){const r=[];S.b.forEach((v,i)=>{if(!v)r.push(i)});return r},
  play(S,i){if(S.phase!='play'||S.b[i])return false;S.b[i]=S.turn;S.last=i;S.ply++;
    if(line5(S.b,15,i,S.turn,5))mgEnd(S,S.turn,'오목');else if(S.ply>=225)mgEnd(S,null);else S.turn=MGO[S.turn];return true},
  ai(S,lv){const N=15,b=S.b,me=S.turn,op=MGO[me];if(!S.ply)return 112;
    const cand=[];for(let i=0;i<225;i++){if(b[i])continue;const x=i%N,y=(i/N)|0;let near=false;for(let dy=-2;dy<=2&&!near;dy++)for(let dx=-2;dx<=2;dx++){const a=x+dx,c=y+dy;if(a>=0&&a<N&&c>=0&&c<N&&b[c*N+a]){near=true;break}}if(near)cand.push(i)}
    const pat=(i,c)=>{const x=i%N,y=(i/N)|0;let sc=0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){let n=1,open=0;for(const s of[1,-1]){let a=x+dx*s,d=y+dy*s;while(a>=0&&a<N&&d>=0&&d<N&&b[d*N+a]===c){n++;a+=dx*s;d+=dy*s}if(a>=0&&a<N&&d>=0&&d<N&&!b[d*N+a])open++}
      sc+=n>=5?1e7:n==4?(open==2?2e5:open?3e4:0):n==3?(open==2?8e3:open?600:0):n==2?(open==2?300:open?40:0):open*2}return sc};
    let best=cand[0],top=-1;const noise=[300,120,40,10,3][lv]??10;for(const i of cand){const v=pat(i,me)*1.1+pat(i,op)+Math.random()*noise;if(v>top){top=v;best=i}}return best}};

/* ---------- 사목 (7×6) ---------- */
const C4={W:7,H:6,
  init(){return{game:'c4',b:Array(42).fill(0),turn:'b',ply:0,n:1,phase:'play'}},
  drop(b,c){for(let r=5;r>=0;r--)if(!b[r*7+c])return r*7+c;return -1},
  moves(S){const r=[];for(let c=0;c<7;c++)if(!S.b[c])r.push(c);return r},
  play(S,c){if(S.phase!='play')return false;const i=C4.drop(S.b,c);if(i<0)return false;S.b[i]=S.turn;S.last=i;S.ply++;
    if(line5(S.b,7,i,S.turn,4))mgEnd(S,S.turn,'4목');else if(S.ply>=42)mgEnd(S,null);else S.turn=MGO[S.turn];return true},
  ai(S,lv){const me=S.turn,depth=[2,3,5,6,7][lv]??5;
    const evalB=(b,p)=>{let s=0;const o=MGO[p],W=(a)=>{let m=0,t=0,e=0;for(const v of a){if(v===p)m++;else if(v===o)t++;else e++}if(m==4)return 1e5;if(t==4)return -1e5;if(m==3&&e==1)return 50;if(m==2&&e==2)return 5;if(t==3&&e==1)return -60;if(t==2&&e==2)return -4;return 0};
      for(let r=0;r<6;r++)for(let c=0;c<7;c++)for(const[dr,dc]of[[0,1],[1,0],[1,1],[1,-1]]){const a=[];for(let k=0;k<4;k++){const rr=r+dr*k,cc=c+dc*k;if(rr<0||rr>5||cc<0||cc>6)break;a.push(b[rr*7+cc])}if(a.length==4)s+=W(a)}for(let r=0;r<6;r++)if(b[r*7+3]===p)s+=3;return s};
    const neg=(b,p,d,al,be)=>{const ms=[3,2,4,1,5,0,6].filter(c=>!b[c]);if(!ms.length)return 0;if(!d)return evalB(b,p);let best=-1e9;
      for(const c of ms){const i=C4.drop(b,c);b[i]=p;let v;if(line5(b,7,i,p,4))v=1e6+d;else v=-neg(b,MGO[p],d-1,-be,-al);b[i]=0;if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best};
    let best=3,top=-1e18;for(const c of[3,2,4,1,5,0,6]){if(S.b[c])continue;const b=S.b.slice(),i=C4.drop(b,c);b[i]=me;const v=(line5(b,7,i,me,4)?1e7:-neg(b,MGO[me],depth-1,-1e9,1e9))+Math.random()*(lv<2?40:1);if(v>top){top=v;best=c}}return best}};

/* ---------- 오델로 (8×8) ---------- */
const OTH={
  init(){const b=Array(64).fill(0);b[27]='w';b[36]='w';b[28]='b';b[35]='b';return{game:'othello',b,turn:'b',ply:0,n:1,phase:'play'}},
  flips(b,i,p){if(b[i])return[];const o=MGO[p],x=i%8,y=i>>3,out=[];for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const l=[];let a=x+dx,c=y+dy;while(a>=0&&a<8&&c>=0&&c<8&&b[c*8+a]===o){l.push(c*8+a);a+=dx;c+=dy}if(l.length&&a>=0&&a<8&&c>=0&&c<8&&b[c*8+a]===p)out.push(...l)}return out},
  movesFor(b,p){const r=[];for(let i=0;i<64;i++)if(!b[i]&&OTH.flips(b,i,p).length)r.push(i);return r},
  moves(S){return OTH.movesFor(S.b,S.turn)},
  play(S,i){if(S.phase!='play')return false;const f=OTH.flips(S.b,i,S.turn);if(!f.length)return false;S.b[i]=S.turn;f.forEach(j=>S.b[j]=S.turn);S.last=i;S.flip=f;S.ply++;S.passed=null;
    const o=MGO[S.turn];if(OTH.movesFor(S.b,o).length)S.turn=o;else if(OTH.movesFor(S.b,S.turn).length)S.passed=o;else{const cb=S.b.filter(v=>v=='b').length,cw=S.b.filter(v=>v=='w').length;mgEnd(S,cb>cw?'b':cw>cb?'w':null,cb+' : '+cw)}return true},
  W:[100,-20,10,5,5,10,-20,100,-20,-50,-2,-2,-2,-2,-50,-20,10,-2,1,1,1,1,-2,10,5,-2,1,0,0,1,-2,5,5,-2,1,0,0,1,-2,5,10,-2,1,1,1,1,-2,10,-20,-50,-2,-2,-2,-2,-50,-20,100,-20,10,5,5,10,-20,100],
  ai(S,lv){const me=S.turn,depth=[1,2,3,4,4][lv]??3;
    const ev=(b,p)=>{let s=0;for(let i=0;i<64;i++)if(b[i])s+=(b[i]===p?1:-1)*OTH.W[i];return s+3*(OTH.movesFor(b,p).length-OTH.movesFor(b,MGO[p]).length)};
    const neg=(b,p,d,al,be)=>{if(!d)return ev(b,p);const ms=OTH.movesFor(b,p);if(!ms.length){if(!OTH.movesFor(b,MGO[p]).length){let s=0;for(const v of b)if(v)s+=v===p?1:-1;return s*1000}return -neg(b,MGO[p],d-1,-be,-al)}let best=-1e9;
      for(const i of ms){const c=b.slice(),f=OTH.flips(c,i,p);c[i]=p;f.forEach(j=>c[j]=p);const v=-neg(c,MGO[p],d-1,-be,-al);if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best};
    const ms=OTH.moves(S);let best=ms[0],top=-1e18;for(const i of ms){const c=S.b.slice(),f=OTH.flips(c,i,me);c[i]=me;f.forEach(j=>c[j]=me);const v=-neg(c,MGO[me],depth-1,-1e9,1e9)+Math.random()*(lv<2?30:2);if(v>top){top=v;best=i}}return best}};

/* ---------- 체커 (영국식 8×8, 잡기 강제·연속 잡기) ---------- */
// 칸 값: {c:'b'|'w', k:왕 여부}. 'b'는 위(0~2줄)에서 아래로, 'w'는 아래(5~7줄)에서 위로
const CHK={
  init(){const b=Array(64).fill(null);for(let i=0;i<64;i++){const x=i%8,y=i>>3;if((x+y)%2==1){if(y<3)b[i]={c:'b',k:0};else if(y>4)b[i]={c:'w',k:0}}}return{game:'checkers',b,turn:'b',ply:0,n:1,phase:'play',quiet:0}},
  dirs(p){return p.k?[[1,1],[1,-1],[-1,1],[-1,-1]]:p.c=='b'?[[1,1],[-1,1]]:[[1,-1],[-1,-1]]},
  jumps(b,i,p,path,out){const x=i%8,y=i>>3;let any=false;for(const[dx,dy]of CHK.dirs(p)){const mx=x+dx,my=y+dy,tx=x+2*dx,ty=y+2*dy;if(tx<0||tx>7||ty<0||ty>7)continue;const m=b[my*8+mx],t=ty*8+tx;if(m&&m.c!=p.c&&!b[t]){any=true;const c=b.slice();c[i]=null;c[my*8+mx]=null;const crown=!p.k&&(p.c=='b'?ty==7:ty==0);c[t]=p;if(crown)out.push([...path,t]);else CHK.jumps(c,t,p,[...path,t],out)}}if(!any&&path.length>1)out.push(path)},
  movesFor(b,c){const jumps=[],steps=[];for(let i=0;i<64;i++){const p=b[i];if(!p||p.c!=c)continue;CHK.jumps(b,i,p,[i],jumps);const x=i%8,y=i>>3;for(const[dx,dy]of CHK.dirs(p)){const tx=x+dx,ty=y+dy;if(tx>=0&&tx<8&&ty>=0&&ty<8&&!b[ty*8+tx])steps.push([i,ty*8+tx])}}return jumps.length?jumps:steps},
  moves(S){return CHK.movesFor(S.b,S.turn)},
  apply(b,mv){const p={...b[mv[0]]};b[mv[0]]=null;let cap=0;for(let k=1;k<mv.length;k++){const a=mv[k-1],t=mv[k];if(Math.abs((t>>3)-(a>>3))==2){b[(a+t)/2]=null;cap++}}const t=mv[mv.length-1];if(p.c=='b'&&t>>3==7||p.c=='w'&&t>>3==0)p.k=1;b[t]=p;return cap},
  play(S,mv){if(S.phase!='play')return false;const ok=CHK.moves(S).find(m=>m.length==mv.length&&m.every((v,k)=>v==mv[k]));if(!ok)return false;const cap=CHK.apply(S.b,mv);S.last=mv;S.ply++;S.quiet=cap?0:(S.quiet||0)+1;
    const o=MGO[S.turn];if(!CHK.movesFor(S.b,o).length)mgEnd(S,S.turn,'상대가 둘 수 없음');else if(S.quiet>=80)mgEnd(S,null,'40수 동안 잡기 없음');else S.turn=o;return true},
  ai(S,lv){const me=S.turn,depth=[1,3,5,6,7][lv]??5;
    const ev=(b,p)=>{let s=0;for(let i=0;i<64;i++){const q=b[i];if(!q)continue;const y=i>>3,v=q.k?1.7:1+(q.c=='b'?y:7-y)*.04;s+=q.c===p?v:-v}return s};
    const neg=(b,p,d,al,be)=>{const ms=CHK.movesFor(b,p);if(!ms.length)return -1000-d;if(!d)return ev(b,p);let best=-1e9;for(const m of ms){const c=b.slice();CHK.apply(c,m);const v=-neg(c,MGO[p],d-1,-be,-al);if(v>best)best=v;if(v>al)al=v;if(al>=be)break}return best};
    const ms=CHK.moves(S);let best=ms[0],top=-1e18;for(const m of ms){const c=S.b.slice();CHK.apply(c,m);const v=-neg(c,MGO[me],depth-1,-1e9,1e9)+Math.random()*(lv<2?.6:.01);if(v>top){top=v;best=m}}return best}};

/* ---------- 장기 (9×10, 초 먼저) ---------- */
// 'b'=초(아래, 6~9줄), 'w'=한(위, 0~3줄). 기물: K궁 A사 R차 C포 H마 E상 P졸(병)
const JGM={W:9,H:10,
  init(){const b=Array(90).fill(null),back=['R','H','E','A',null,'A','H','E','R'],put=(f,r,t,c)=>b[r*9+f]={t,c};
    back.forEach((t,f)=>{if(t){put(f,0,t,'w');put(f,9,t,'b')}});put(4,1,'K','w');put(4,8,'K','b');for(const f of[1,7]){put(f,2,'C','w');put(f,7,'C','b')}for(const f of[0,2,4,6,8]){put(f,3,'P','w');put(f,6,'P','b')}
    return{game:'janggi',b,turn:'b',ply:0,n:1,phase:'play'}},
  inPal:(f,r)=>f>=3&&f<=5&&(r<=2||r>=7),
  palDiag(f,r){// 궁성 대각선으로 이어진 이웃 (모서리↔가운데)
    const c=r<=2?1:8,out=[];if(!JGM.inPal(f,r))return out;const isC=f==4&&r==c,isCorner=(f==3||f==5)&&(r==c-1||r==c+1);if(isC){for(const[a,d]of[[3,c-1],[5,c-1],[3,c+1],[5,c+1]])out.push([a,d])}else if(isCorner)out.push([4,c]);return out},
  pseudo(b,i){const p=b[i],f=i%9,r=(i/9)|0,out=[],at=(a,d)=>a>=0&&a<9&&d>=0&&d<10?b[d*9+a]:undefined,can=(a,d)=>{if(a<0||a>8||d<0||d>9)return false;const q=b[d*9+a];if(!q||q.c!=p.c){out.push(d*9+a);return!q}return false};
    const t=p.t;
    if(t=='K'||t=='A'){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){const a=f+dx,d=r+dy;if(JGM.inPal(a,d)&&((p.c=='w')==(d<=2)))can(a,d)}for(const[a,d]of JGM.palDiag(f,r))if((p.c=='w')==(d<=2))can(a,d)}
    else if(t=='R'){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){let a=f+dx,d=r+dy;while(can(a,d)){a+=dx;d+=dy}}
      if(JGM.inPal(f,r)){const c=r<=2?1:8;for(const[dx,dy]of[[1,1],[1,-1],[-1,1],[-1,-1]]){let a=f+dx,d=r+dy;while(JGM.inPal(a,d)&&Math.abs(a-4)==Math.abs(d-c)&&((r<=2)==(d<=2))){if(!can(a,d))break;a+=dx;d+=dy}}}}
    else if(t=='C'){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){let a=f+dx,d=r+dy,jumped=false;while(a>=0&&a<9&&d>=0&&d<10){const q=b[d*9+a];if(!jumped){if(q){if(q.t=='C')break;jumped=true}}else{if(q){if(q.t!='C'&&q.c!=p.c)out.push(d*9+a);break}out.push(d*9+a)}a+=dx;d+=dy}}
      if(JGM.inPal(f,r)&&(f==3||f==5)){const c=r<=2?1:8;if(r==c-1||r==c+1){const mid=b[c*9+4],a=8-f,d=2*c-r;if(mid&&mid.t!='C'){const q=b[d*9+a];if(!q||q.c!=p.c&&q.t!='C')out.push(d*9+a)}}}}
    else if(t=='H'){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(at(f+dx,r+dy)!==null)continue;for(const s of[-1,1]){const a=f+2*dx+(dx?0:s),d=r+2*dy+(dy?0:s);can(a,d)}}}
    else if(t=='E'){for(const[dx,dy]of[[1,0],[-1,0],[0,1],[0,-1]]){if(at(f+dx,r+dy)!==null)continue;for(const s of[-1,1]){const ex=dx?dx:s,ey=dy?dy:s,m2x=f+dx+ex,m2y=r+dy+ey;if(at(m2x,m2y)!==null)continue;can(f+dx+2*ex,r+dy+2*ey)}}}
    else if(t=='P'){const fw=p.c=='b'?-1:1;can(f,r+fw);can(f-1,r);can(f+1,r);if(JGM.inPal(f,r)){for(const[a,d]of JGM.palDiag(f,r))if(d-r==fw)can(a,d)}}
    return out},
  attacked(b,c){const k=b.findIndex(q=>q&&q.t=='K'&&q.c==c);if(k<0)return true;for(let i=0;i<90;i++){const q=b[i];if(q&&q.c!=c&&JGM.pseudo(b,i).includes(k))return true}return false},
  movesFor(b,c){const out=[];for(let i=0;i<90;i++){const q=b[i];if(!q||q.c!=c)continue;for(const t of JGM.pseudo(b,i)){const n=b.slice();n[t]=n[i];n[i]=null;if(!JGM.attacked(n,c))out.push([i,t])}}return out},
  moves(S){return JGM.movesFor(S.b,S.turn)},
  V:{K:0,A:3,E:3,H:5,C:7,R:13,P:2},
  score:(b,c)=>b.reduce((s,q)=>s+(q&&q.c==c?JGM.V[q.t]:0),0)+(c=='w'?1.5:0),
  play(S,mv){if(S.phase!='play')return false;const[f,t]=mv;if(!JGM.moves(S).some(m=>m[0]==f&&m[1]==t))return false;S.cap=S.b[t]||null;S.b[t]=S.b[f];S.b[f]=null;S.last=mv;S.ply++;const o=MGO[S.turn];
    if(!JGM.movesFor(S.b,o).length)mgEnd(S,S.turn,JGM.attacked(S.b,o)?'외통수':'상대가 둘 곳 없음');else if(S.ply>=200){const a=JGM.score(S.b,'b'),w=JGM.score(S.b,'w');mgEnd(S,a>w?'b':'w','점수 '+a+' : '+w)}else{S.turn=o;S.chk=JGM.attacked(S.b,o)}return true},
  ai(S,lv){const me=S.turn,depth=lv>=4?4:lv>=2?3:2;
    const ev=(b,p)=>JGM.score(b,p)-JGM.score(b,MGO[p]);
    const neg=(b,p,d,al,be)=>{if(!d)return ev(b,p);let best=-1e9,any=false;for(let i=0;i<90;i++){const q=b[i];if(!q||q.c!=p)continue;for(const t of JGM.pseudo(b,i)){any=true;const cap=b[t];if(cap&&cap.t=='K')return 1000+d;const n=b.slice();n[t]=q;n[i]=null;const v=-neg(n,MGO[p],d-1,-be,-al);if(v>best)best=v;if(v>al)al=v;if(al>=be)return best}}return any?best:-1000};
    const ms=JGM.moves(S);let best=ms[0],top=-1e18;for(const m of ms){const n=S.b.slice();n[m[1]]=n[m[0]];n[m[0]]=null;const v=-neg(n,MGO[me],depth-1,-1e9,1e9)+Math.random()*(lv<2?3:.3);if(v>top){top=v;best=m}}return best}};

/* ---------- 바둑 (19줄, 따내기·자충수 금지·패, 두 번 연속 패스로 끝, 집 계산은 돌+집, 덤 6.5) ---------- */
const BD={N:19,
  init(){return{game:'baduk',b:Array(361).fill(0),turn:'b',ply:0,n:1,phase:'play',pass:0,cap:{b:0,w:0},ko:-1}},
  nb(i){const N=19,x=i%N,y=(i/N)|0,o=[];if(x>0)o.push(i-1);if(x<N-1)o.push(i+1);if(y>0)o.push(i-N);if(y<N-1)o.push(i+N);return o},
  group(b,i){const c=b[i],g=[i],seen=new Set(g),lib=new Set();for(let k=0;k<g.length;k++)for(const j of BD.nb(g[k])){if(!b[j])lib.add(j);else if(b[j]===c&&!seen.has(j)){seen.add(j);g.push(j)}}return{g,lib}},
  tryPlace(b,i,c,ko){if(b[i]||i===ko)return null;const n=b.slice();n[i]=c;const o=MGO[c];let caps=[];for(const j of BD.nb(i))if(n[j]===o){const G=BD.group(n,j);if(!G.lib.size)caps=caps.concat(G.g)}caps=[...new Set(caps)];caps.forEach(j=>n[j]=0);if(!BD.group(n,i).lib.size)return null;return{b:n,caps}},
  moves(S){const r=['pass'];for(let i=0;i<361;i++)if(!S.b[i]&&BD.tryPlace(S.b,i,S.turn,S.ko))r.push(i);return r},
  areaScore(b){const sc={b:0,w:0},seen=new Set();for(let i=0;i<361;i++){if(b[i]){sc[b[i]]++;continue}if(seen.has(i))continue;const reg=[i],own=new Set();seen.add(i);for(let k=0;k<reg.length;k++)for(const j of BD.nb(reg[k])){if(b[j])own.add(b[j]);else if(!seen.has(j)){seen.add(j);reg.push(j)}}if(own.size==1)sc[[...own][0]]+=reg.length}sc.w+=6.5;return sc},
  play(S,mv){if(S.phase!='play')return false;if(mv==='pass'){S.pass=(S.pass||0)+1;S.ko=-1;S.last='pass';S.ply++;if(S.pass>=2){const s=BD.areaScore(S.b);mgEnd(S,s.b>s.w?'b':'w',`흑 ${s.b} : 백 ${s.w}`)}else S.turn=MGO[S.turn];return true}
    const r=BD.tryPlace(S.b,mv,S.turn,S.ko);if(!r)return false;S.b=r.b;S.cap[S.turn]+=r.caps.length;S.ko=-1;if(r.caps.length==1){const G=BD.group(S.b,mv);if(G.g.length==1&&G.lib.size==1)S.ko=r.caps[0]}
    S.last=mv;S.pass=0;S.ply++;if(S.ply>=600){const s=BD.areaScore(S.b);mgEnd(S,s.b>s.w?'b':'w',`흑 ${s.b} : 백 ${s.w}`)}else S.turn=MGO[S.turn];return true},
  ai(S,lv){const b=S.b,me=S.turn,op=MGO[me],N=19;
    if(S.ply<4){const st=[60,72,288,300,180].filter(i=>!b[i]);if(st.length)return st[mgRnd(st.length)]}
    let best='pass',top=lv>=3?8:4;const lastOp=typeof S.last=='number'?S.last:-1;
    for(let i=0;i<361;i++){if(b[i])continue;const x=i%N,y=(i/N)|0;let near=0;for(let dy=-2;dy<=2;dy++)for(let dx=-2;dx<=2;dx++){const a=x+dx,c=y+dy;if(a>=0&&a<N&&c>=0&&c<N&&b[c*N+a])near++}
      if(!near&&S.ply>8)continue;const own=BD.nb(i).every(j=>b[j]===me);if(own){const g0=BD.group(b,BD.nb(i)[0]);if(g0.lib.size>1)continue} // 내 집(눈) 메우기 금지
      const r=BD.tryPlace(b,i,me,S.ko);if(!r)continue;let v=r.caps.length*60;const G=BD.group(r.b,i);v+=Math.min(G.lib.size,4)*4;if(G.lib.size==1)v-=80;
      for(const j of BD.nb(i)){if(b[j]===me){const g=BD.group(b,j);if(g.lib.size==1)v+=70+g.g.length*5}else if(b[j]===op){const g=BD.group(r.b,j);if(r.b[j]&&g.lib.size==1)v+=30+g.g.length*4;if(r.b[j]&&g.lib.size==2)v+=6}}
      const edge=Math.min(x,y,N-1-x,N-1-y);v+=edge==0?-8:edge==1?-3:edge==2||edge==3?5:2;if(lastOp>=0){const d=Math.abs(lastOp%N-x)+Math.abs(((lastOp/N)|0)-y);if(d<=3)v+=6-d}
      v+=Math.random()*(lv<2?20:6);if(v>top){top=v;best=i}}
    if(S.pass&&best!=='pass'&&top<20&&S.ply>120)return'pass';return best}};

/* ---------- 알까기 (바둑판 19줄, 3D) : 각자 5알, 한 차례에 1번 튕겨서 상대 알을 판 밖으로. 상대 알이 0개가 되면 승리 ---------- */
const AK={E:9.75,R:.45,VMAX:22,MU:6,DT:1/120,D0:{pow:1,mass:1,acc:1,grip:1,lift:1},
  init(){const s=[];let id=0;for(const c of'bw'){const y=c=='b'?7:-7;for(let k=0;k<5;k++)s.push({id:id++,c,x:-6+k*3,y})}return{game:'alkkagi',s,turn:'b',ply:0,n:1,phase:'play'}},
  /* 결정적 물리 (씨앗 번호로 흔들림까지 똑같이): 같은 입력이면 어느 기기에서나 같은 결과
     - 바닥 마찰은 빠를수록 더 큼, 공중에선 마찰 없음
     - 세게 부딪히면 맞은 알이 뜨고, 아주 세게 치면 친 알도 뜸 → 공중 알은 다른 알 위로 넘어감
     - 착지하면 통통 튀고, 회전(팽이)과 기울기(공중제비)가 있음 */
  rng(seed){let a=seed>>>0;return()=>{a=a+0x6D2B79F5>>>0;let t=a;t=Math.imul(t^t>>>15,t|1);t^=t+Math.imul(t^t>>>7,t|61);return((t^t>>>14)>>>0)/4294967296}},
  sim(s0,shot,rec,st){const R=AK.R,D=2*R,E=AK.E,dt=AK.DT,TH=.38,G=32,rnd=AK.rng(shot.seed||1),ST=c=>st?.[c]||AK.D0,s=s0.map(p=>({id:p.id,c:p.c,x:p.x,y:p.y,z:0,vx:0,vy:0,vz:0,a:0,w:0,pt:0,pw:0,wb:0,out:0,m:ST(p.c).mass,gr:ST(p.c).grip,lf:ST(p.c).lift}));
    const p=s.find(q=>q.id==shot.id);if(p){const P=ST(p.c),sp=Math.hypot(shot.vx,shot.vy),k=sp/(AK.VMAX*P.pow),j=(rnd()-.5)*.05*k*k*P.acc,c=Math.cos(j),sn=Math.sin(j);p.vx=shot.vx*c-shot.vy*sn;p.vy=shot.vx*sn+shot.vy*c;p.w=(rnd()-.5)*10;
      if(k>.72&&rnd()<(k-.72)*2.6*P.lift){p.vz=(4+rnd()*6*k)*Math.sqrt(P.lift);p.pw=(4+rnd()*6)*(rnd()<.5?-1:1)}}
    const frames=[],falls=[],hits=[];let step=0;const F=()=>Math.floor(step/2);
    for(;step<3600;step++){let moving=false;
      for(const q of s){if(q.out)continue;const sp=Math.sqrt(q.vx*q.vx+q.vy*q.vy);
        if(q.z>0||q.vz>0){q.vz-=G*dt;q.z+=q.vz*dt;const k=Math.max(0,1-.25*dt);q.vx*=k;q.vy*=k;q.pt+=q.pw*dt;moving=true;
          if(q.z<=0){q.z=0;if(Math.abs(q.x)>E||Math.abs(q.y)>E){q.out=1;if(rec)falls.push({id:q.id,f:F(),x:q.x,y:q.y,vx:q.vx,vy:q.vy});continue}
            const im=-q.vz;if(rec&&im>2)hits.push({f:F(),v:Math.min(1,im/12),k:'land'});if(im>3.5){q.vz=im*.3;q.pw*=-.5}else{q.vz=0;q.wb=Math.min(.5,Math.abs(q.pt%Math.PI)>.3?.35:.12+im*.04);q.pt=0;q.pw=0}q.vx*=.86;q.vy*=.86;q.w*=.7}}
        else if(sp>0){const ns=Math.max(0,sp-(3.6+.2*sp)*q.gr*dt),k=ns/sp;q.vx*=k;q.vy*=k;if(ns>0)moving=true}
        q.x+=q.vx*dt;q.y+=q.vy*dt;q.a+=q.w*dt;q.w*=Math.max(0,1-1.6*dt);if(q.wb>0){q.wb=Math.max(0,q.wb-.6*dt);moving=moving||q.wb>0}}
      for(let i=0;i<s.length;i++){const a=s[i];if(a.out)continue;for(let j=i+1;j<s.length;j++){const b=s[j];if(b.out||Math.abs(a.z-b.z)>TH)continue;const dx=b.x-a.x,dy=b.y-a.y,d2=dx*dx+dy*dy;if(d2>=D*D||d2==0)continue;
        const d=Math.sqrt(d2),nx=dx/d,ny=dy/d,ov=(D-d)/2;a.x-=nx*ov;a.y-=ny*ov;b.x+=nx*ov;b.y+=ny*ov;const vn=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;if(vn<=0)continue;
        const J=vn*(1+.9)/(1/a.m+1/b.m),ga=J/a.m,gb=J/b.m,vt=(a.vx-b.vx)*-ny+(a.vy-b.vy)*nx;a.vx-=ga*nx;a.vy-=ga*ny;b.vx+=gb*nx;b.vy+=gb*ny;a.w+=vt*.9/a.m;b.w-=vt*.9/b.m;moving=true;
        if(gb>7.2){const h=(gb-7.2)*(.32+rnd()*.48)*b.lf;if(b.z<=0&&b.vz<=0){b.vz=h;b.pw=(3+rnd()*7)*(rnd()<.5?-1:1)}}if(ga>7.2&&a.z<=0&&a.vz<=0&&rnd()<.35){a.vz=(ga-7.2)*(.15+rnd()*.25)*a.lf;a.pw=(2+rnd()*4)*(rnd()<.5?-1:1)}
        if(rec&&vn>.4)hits.push({f:F(),v:Math.min(1,vn/14),k:'hit'})}}
      for(const q of s)if(!q.out&&q.z<=0&&q.vz<=0&&(Math.abs(q.x)>E||Math.abs(q.y)>E)){q.out=1;if(rec)falls.push({id:q.id,f:F(),x:q.x,y:q.y,vx:q.vx,vy:q.vy})}
      if(rec&&step%2==0)frames.push(s.map(q=>[q.x,q.y,q.out,q.z,q.a,q.pt+(q.wb?Math.sin(step*dt*22)*q.wb:0),Math.atan2(q.vy,q.vx)]));
      if(!moving)break}
    if(rec)frames.push(s.map(q=>[q.x,q.y,q.out,0,q.a,0,0]));
    return{s,frames,falls,hits,ids:s.map(q=>q.id)}},
  moves(S){return S.s.filter(q=>q.c==S.turn).map(q=>q.id)},
  play(S,mv){if(S.phase!='play'||!mv||typeof mv!='object')return false;const p=S.s.find(q=>q.id===mv.id);if(!p||p.c!=S.turn)return false;
    let vx=+mv.vx,vy=+mv.vy;if(!isFinite(vx)||!isFinite(vy))return false;const VM=AK.VMAX*(S.st?.[S.turn]?.pow||1),sp=Math.sqrt(vx*vx+vy*vy);if(sp<.5)return false;if(sp>VM){vx*=VM/sp;vy*=VM/sp}
    const seed=Number.isInteger(mv.seed)?mv.seed>>>0:1,r=AK.sim(S.s,{id:p.id,vx,vy,seed},false,S.st);const me=S.turn,op=MGO[me];
    S.prev=S.s;S.last={id:p.id,vx,vy,seed};S.s=r.s.filter(q=>!q.out).map(q=>({id:q.id,c:q.c,x:q.x,y:q.y}));S.ply++;
    const gone=S.prev.filter(q=>!S.s.some(t=>t.id==q.id));S.fell=gone.map(q=>q.id);const oF=gone.filter(q=>q.c==op).length,stay=S.s.some(q=>q.id==p.id);
    const nm=S.s.filter(q=>q.c==me).length,no=S.s.filter(q=>q.c==op).length;S.extra=0;
    if(!nm&&!no)mgEnd(S,null,'둘 다 0알');else if(!no)mgEnd(S,me,'상대 알 전멸');else if(!nm)mgEnd(S,op,'상대 알 전멸');
    else S.turn=op;return true},
  ai(S,lv){const me=S.turn,op=MGO[me],mine=S.s.filter(q=>q.c==me),foes=S.s.filter(q=>q.c==op);let best=null,top=-1e9;
    const PW=S.st?.[me]?.pow||1,pw=[12*PW,17*PW,22*PW],ang=[-.04,0,.04];
    for(const a of mine)for(const b of foes.slice().sort((p,q)=>Math.hypot(p.x-a.x,p.y-a.y)-Math.hypot(q.x-a.x,q.y-a.y)).slice(0,2)){const dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy),base=Math.atan2(dy,dx);
      for(const v of pw)for(const da of ang){const t=base+da,mv={id:a.id,vx:Math.cos(t)*v,vy:Math.sin(t)*v,seed:7},r=AK.sim(S.s,mv,false,S.st);let sc=0;
        for(const q of r.s){if(q.out)sc+=q.c==op?10:-13;else if(q.c==me)sc-=Math.max(0,Math.max(Math.abs(q.x),Math.abs(q.y))-7)*.8}
        if(r.s.find(q=>q.id==a.id).out)sc-=4;sc-=d*.05;sc+=Math.random()*.5;if(sc>top){top=sc;best=mv}}}
    if(!best){const a=mine[0];return a?{id:a.id,vx:0,vy:a.c=='b'?-10:10,seed:1}:null}
    const err=[.13,.08,.045,.02,.008][lv]??.05,t=Math.atan2(best.vy,best.vx)+(Math.random()*2-1)*err,v=Math.hypot(best.vx,best.vy)*(1+(Math.random()*2-1)*err);return{id:best.id,vx:Math.cos(t)*v,vy:Math.sin(t)*v,seed:Math.floor(Math.random()*2147483647)}}};

/* 알까기 3D 화면 (three.js: 처음 들어갈 때만 불러옴) */
const AKV={st:0,cb:[],r:null,scene:null,cam:null,meshes:new Map(),n:-1,anim:null,drag:null,raf:0,side:'b',W:0,H:0};
function akLoad(){if(window.THREE)return Promise.resolve();if(AKV.st==1)return new Promise((ok,no)=>AKV.cb.push([ok,no]));AKV.st=1;return new Promise((ok,no)=>{AKV.cb.push([ok,no]);const sc=document.createElement('script');sc.src='https://cdnjs.cloudflare.com/ajax/libs/three.js/r128/three.min.js';sc.onload=()=>{AKV.st=2;AKV.cb.splice(0).forEach(([a])=>a())};sc.onerror=()=>{AKV.st=3;AKV.cb.splice(0).forEach(([,b])=>b())};document.head.append(sc)})}
function akBoardTex(){const c=document.createElement('canvas'),N=1024;c.width=c.height=N;const x=c.getContext('2d');const g=x.createLinearGradient(0,0,N,N);g.addColorStop(0,'#e2b26a');g.addColorStop(1,'#cf9a4e');x.fillStyle=g;x.fillRect(0,0,N,N);
  for(let k=0;k<90;k++){x.strokeStyle=`rgba(120,70,20,${.03+Math.random()*.05})`;x.lineWidth=1+Math.random()*3;x.beginPath();const y=Math.random()*N;x.moveTo(0,y);x.bezierCurveTo(N*.3,y+Math.random()*30-15,N*.7,y+Math.random()*30-15,N,y+Math.random()*20-10);x.stroke()}
  const s=N/20.4,o=N/2,P=v=>o+v*s;x.strokeStyle='#2a1a08';x.lineWidth=2.2;for(let k=-9;k<=9;k++){x.beginPath();x.moveTo(P(-9),P(k));x.lineTo(P(9),P(k));x.stroke();x.beginPath();x.moveTo(P(k),P(-9));x.lineTo(P(k),P(9));x.stroke()}
  x.fillStyle='#2a1a08';for(const a of[-6,0,6])for(const b of[-6,0,6]){x.beginPath();x.arc(P(a),P(b),6,0,7);x.fill()}const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t}
function akInit(){const T=THREE,r=new T.WebGLRenderer({antialias:true,alpha:true});r.setPixelRatio(Math.min(2,window.devicePixelRatio||1));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFSoftShadowMap;r.domElement.className='akc';
  const sc=new T.Scene();sc.fog=new T.Fog(0x1a1410,70,140);const cam=new T.PerspectiveCamera(40,1,.1,200);
  sc.add(new T.HemisphereLight(0xfff4e0,0x3a2a1a,.65));const dl=new T.DirectionalLight(0xffffff,.9);dl.position.set(-8,22,10);dl.castShadow=true;dl.shadow.mapSize.set(1024,1024);Object.assign(dl.shadow.camera,{left:-13,right:13,top:13,bottom:-13,near:1,far:60});dl.shadow.camera.updateProjectionMatrix();sc.add(dl);
  const side=new T.MeshStandardMaterial({color:0xb07a3a,roughness:.7}),top=new T.MeshStandardMaterial({map:akBoardTex(),roughness:.55});
  const board=new T.Mesh(new T.BoxGeometry(20.4,1.2,20.4),[side,side,top,side,side,side]);board.position.y=-.6;board.receiveShadow=true;board.castShadow=true;sc.add(board);
  for(const[x,z]of[[-9,-9],[9,-9],[-9,9],[9,9]]){const leg=new T.Mesh(new T.CylinderGeometry(.9,1.1,2.6,16),side);leg.position.set(x,-2.5,z);sc.add(leg)}
  const fl=new T.Mesh(new T.PlaneGeometry(200,200),new T.MeshStandardMaterial({color:0x2a2018,roughness:1}));fl.rotation.x=-Math.PI/2;fl.position.y=-3.8;fl.receiveShadow=true;sc.add(fl);
  AKV.geo=new T.SphereGeometry(AK.R,32,16);AKV.mat={b:new T.MeshStandardMaterial({color:0x151515,roughness:.28,metalness:.1}),w:new T.MeshStandardMaterial({color:0xf2f0ea,roughness:.32})};
  const ring=new T.Mesh(new T.RingGeometry(.55,.68,32),new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.9,side:T.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.visible=false;sc.add(ring);
  const arrow=new T.Group(),am=new T.MeshBasicMaterial({color:0xffd23f,transparent:true,opacity:.85}),shaft=new T.Mesh(new T.BoxGeometry(.18,.05,1),am),head=new T.Mesh(new T.ConeGeometry(.35,.7,12),am);head.rotation.x=Math.PI/2;arrow.add(shaft,head);arrow.visible=false;sc.add(arrow);
  Object.assign(AKV,{r,scene:sc,cam,ring,arrow,shaft,head,am});
  const el=r.domElement;el.addEventListener('pointerdown',akDown);el.addEventListener('pointermove',akMove);el.addEventListener('pointerup',akUp);el.addEventListener('pointercancel',()=>{AKV.drag=null;akAimHide()})}
function akMount(){const w=$('#akw');if(!w||!MG||!AKG(MG.game))return;if(!window.THREE){w.innerHTML=`<p class="c akload">${AKV.st==3?'3D 화면을 불러오지 못했어요. 인터넷 연결을 확인하고 다시 들어와 주세요.':'3D 화면을 불러오는 중…'}</p>`;if(AKV.st!=3)akLoad().then(()=>draw(),()=>draw());return}
  if(!AKV.r)akInit();if(AKV.r.domElement.parentNode!==w){w.innerHTML='';w.append(AKV.r.domElement)}
  const W=Math.min(w.clientWidth||360,520),H=Math.round(W*1.18);if(W!=AKV.W||H!=AKV.H){AKV.W=W;AKV.H=H;AKV.r.setSize(W,H);AKV.cam.aspect=W/H;AKV.cam.updateProjectionMatrix();AKV.side=''}
  const side=mode=='watch'?'b':me;if(side!=AKV.side){AKV.side=side;const a=AKV.cam.aspect,vf=AKV.cam.fov*Math.PI/180,hf=2*Math.atan(Math.tan(vf/2)*a),el=58*Math.PI/180,d=Math.max(10.7/Math.tan(hf/2)+10.2*Math.cos(el),9.5/Math.tan(vf/2)+3),z=side=='b'?1:-1;AKV.cam.position.set(0,Math.sin(el)*d,Math.cos(el)*d*z);AKV.cam.lookAt(0,-.4,.9*z);AKV.camBase=AKV.cam.position.clone()}
  if(!AKV.raf)AKV.raf=requestAnimationFrame(akLoop)}
function akStone(id,c){let m=AKV.meshes.get(id);if(!m){m=new THREE.Mesh(AKV.geo,AKV.mat[c]);m.scale.set(1,.42,1);m.castShadow=true;m.receiveShadow=true;AKV.scene.add(m);AKV.meshes.set(id,m)}return m}
function akLoop(t){AKV.raf=0;if(scr!='mg'||!MG||!AKG(MG.game)||!AKV.r||!document.body.contains(AKV.r.domElement))return;
  const S=MG,y0=AK.R*.42,gk=S.game+':'+(S.ch?.b??'')+','+(S.ch?.w??'');if(AKV.gk!==gk){AKV.gk=gk;for(const m of AKV.meshes.values())AKV.scene.remove(m);AKV.meshes.clear();AKV.n=-1}
  if(S.n!==AKV.n){const first=AKV.n<0;AKV.n=S.n;AKV.anim=null;if(!first&&S.prev&&S.last){const res=AK.sim(S.prev,S.last,true,S.st);AKV.anim={...res,t0:t,c:Object.fromEntries(S.prev.map(q=>[q.id,q.c])),sound:0,fs:0};;{const c=sfxCtx();if(c&&c.state=='running')sfxWood(c,c.currentTime+.01,.9,950)}}}
  const seen=new Set();
  if(AKV.anim){const A=AKV.anim,f=Math.max(0,Math.floor((t-A.t0)/(1000/60)));
    while(A.sound<A.hits.length&&A.hits[A.sound].f<=f){const h=A.hits[A.sound++];const c=sfxCtx();if(c&&c.state=='running'){if(h.k=='land')sfxWood(c,c.currentTime+.005,.3+h.v*.7,380+h.v*200);else sfxWood(c,c.currentTime+.005,.4+h.v*.8,700+h.v*500)}if(h.v>.55)AKV.shake=Math.max(AKV.shake||0,(h.v-.45)*.5)}
    while(A.fs<A.falls.length&&A.falls[A.fs].f+30<=f){A.fs++;const c=sfxCtx();if(c&&c.state=='running'){sfxWood(c,c.currentTime+.005,.8,260);sfxWood(c,c.currentTime+.09,.4,300)}}
    const fr=A.frames[Math.min(f,A.frames.length-1)];A.ids.forEach((id,k)=>{const m=akStone(id,A.c[id]);seen.add(id);const[x,y,out,z,a,pt,hd]=fr[k];const fa=A.falls.find(q=>q.id==id);
      if(out&&fa){const dt=Math.max(0,(f-fa.f)/60);m.position.set(fa.x+fa.vx*dt*.6,y0-9.8*dt*dt*2.2,fa.y+fa.vy*dt*.6);akRot(m,a,dt*5,Math.atan2(fa.vy,fa.vx));m.visible=dt<1.4}else{m.position.set(x,y0+(z||0),y);akRot(m,a||0,pt||0,hd||0);m.visible=true}});
    const endF=Math.max(A.frames.length,...A.falls.map(q=>q.f+80));if(f>endF){AKV.anim=null;if(S.phase=='end')draw()}}
  if(!AKV.anim)for(const q of S.s){const m=akStone(q.id,q.c);seen.add(q.id);m.position.set(q.x,y0,q.y);if(!m.userData.keep)akRot(m,0,0,0);m.visible=true}
  for(const[id,m]of AKV.meshes)if(!seen.has(id))m.visible=false;
  const cp=AKV.camBase;if(cp){const k=AKV.shake||0;AKV.cam.position.set(cp.x+(Math.random()-.5)*k,cp.y+(Math.random()-.5)*k,cp.z+(Math.random()-.5)*k);AKV.shake=k>.01?k*.85:0}
  AKV.r.render(AKV.scene,AKV.cam);AKV.raf=requestAnimationFrame(akLoop)}
function akRot(m,yaw,tilt,hd){const T=THREE,q1=AKV.q1||(AKV.q1=new T.Quaternion()),q2=AKV.q2||(AKV.q2=new T.Quaternion()),ax=AKV.ax||(AKV.ax=new T.Vector3()),up=AKV.up||(AKV.up=new T.Vector3(0,1,0));ax.set(-Math.sin(hd),0,Math.cos(hd));q1.setFromAxisAngle(ax,tilt);q2.setFromAxisAngle(up,yaw);m.quaternion.copy(q1).multiply(q2)}

const akCan=()=>MG&&MG.phase=='play'&&MG.turn==me&&mode!='watch'&&!AKV.anim;
function akPt(e){const r=AKV.r.domElement.getBoundingClientRect(),v=new THREE.Vector2((e.clientX-r.left)/r.width*2-1,-(e.clientY-r.top)/r.height*2+1),rc=new THREE.Raycaster();rc.setFromCamera(v,AKV.cam);const p=new THREE.Vector3();return rc.ray.intersectPlane(new THREE.Plane(new THREE.Vector3(0,1,0),-AK.R*.42),p)?{x:p.x,y:p.z}:null}
function akDown(e){if(!akCan())return;const p=akPt(e);if(!p)return;let best=null,bd=1.1;for(const q of MG.s)if(q.c==me){const d=Math.hypot(q.x-p.x,q.y-p.y);if(d<bd){bd=d;best=q}}if(!best)return;e.preventDefault();AKV.r.domElement.setPointerCapture?.(e.pointerId);AKV.drag={id:best.id,x:best.x,y:best.y,vx:0,vy:0};AKV.ring.position.set(best.x,.03,best.y);AKV.ring.visible=true}
function akMove(e){const d=AKV.drag;if(!d)return;e.preventDefault();const p=akPt(e);if(!p)return;let dx=d.x-p.x,dy=d.y-p.y;const L=Math.hypot(dx,dy),k=Math.min(L,6)/6;if(L<.35){d.vx=d.vy=0;AKV.arrow.visible=false;return}const VM=AK.VMAX*(MG.st?.[me]?.pow||1);d.vx=dx/L*k*VM;d.vy=dy/L*k*VM;
  const len=1+k*5,a=AKV.arrow;a.visible=true;a.position.set(d.x,.08,d.y);a.rotation.set(0,Math.atan2(dx,dy),0);AKV.shaft.scale.z=len;AKV.shaft.position.z=.6+len/2;AKV.head.position.z=.6+len+.3;AKV.am.color.setHSL(.33-.33*k,1,.55)}
function akAimHide(){AKV.ring.visible=false;AKV.arrow.visible=false}
function akUp(){const d=AKV.drag;AKV.drag=null;akAimHide();if(!d||!akCan()||Math.hypot(d.vx,d.vy)<1)return;mgPlay({id:d.id,vx:d.vx,vy:d.vy,seed:Math.floor(Math.random()*2147483647)})}

/* ---------- 캐릭터 알까기: 알까기 + 각자 고른 캐릭터 능력치 (힘·무게·정확·마찰·띄우기) ---------- */
const CKST={0:[1.1,1,1.2,1,1.1],1:[.9,1.15,1,1.1,.8],2:[.95,1.1,1.05,1,.9],3:[1.15,1,1.1,1,1],4:[.95,.95,.6,1,1],5:[.95,1.1,1.05,1.05,.9],6:[1,.95,.7,.95,1.05],7:[1,1,1,1,1],8:[1.1,1,.8,.95,1.1],9:[1.25,1,1.2,1,1],10:[1,1.15,1.1,1,.85],11:[1,1,.8,1,1],12:[1.05,1,.85,.9,1],13:[.95,.95,.55,1,1],14:[1.1,.95,.9,1,1.1],15:[.95,1.1,1,1.1,.85],16:[1.15,1.05,1.15,1,.95],17:[1.05,.95,.8,1,1.2],18:[1.05,.95,.95,.9,1.1],19:[.95,1,.6,1,1],20:[1,1,.8,1,1],21:[1.1,1.15,1.25,1.05,.6]};
const ckStat=ch=>{const a=CKST[+ch]||CKST[7];return{pow:a[0],mass:a[1],acc:a[2],grip:a[3],lift:a[4]}};
const CK={...AK,init(r){const S=AK.init(),hc=r?.hc,gc=r?.gc,hw=r?.col!='b',ch={w:+(hw?hc:gc),b:+(hw?gc:hc)};for(const c of'wb')if(!Number.isInteger(ch[c])||!CH[ch[c]])ch[c]=7;S.game='calk';S.ch=ch;S.st={w:ckStat(ch.w),b:ckStat(ch.b)};return S}};
const ckTxt=st=>{const f=(n,v,inv)=>{const d=Math.round((v-1)*100);return d?`${n} ${(inv?-d:d)>0?'▲':'▼'}`:''};return[f('힘',st.pow),f('무게',st.mass),f('정확',st.acc,1),f('미끄럼',st.grip,1),f('띄우기',st.lift)].filter(Boolean).join(' · ')||'표준'};
const AKG=g=>g=='alkkagi'||g=='calk';

const MGE={omok:OMOK,c4:C4,othello:OTH,checkers:CHK,janggi:JGM,baduk:BD,alkkagi:AK,calk:CK};

/* 놀이방: 체스·오목·장기·바둑·오델로·사목·체커 (보상 없음) */
let MG=null,mgSel=null,mgActKey='',mgActAt=0,mgResign=false;
const PLAY_GAMES=['chess','omok','janggi','baduk','othello','c4','checkers','alkkagi','calk'];
const MG_DESC={chess:'증강 없는 일반 체스',omok:'15줄 · 5목 이상이면 승리',janggi:'9×10 · 초가 먼저 둬요',baduk:'19줄 · 집 계산 · 덤 6.5',othello:'8×8 · 끝나고 돌이 많으면 승리',c4:'7×6 · 4개를 이으면 승리',checkers:'8×8 · 잡을 수 있으면 꼭 잡아야 해요',alkkagi:'3D · 상대 알을 모두 판 밖으로 떨어뜨리면 승리',calk:'내 캐릭터 능력치(힘·무게·정확)로 하는 알까기'};
const MG_ICO={chess:'<b class="pi">♞</b>',omok:'<b class="pi st"><i class="sb"></i><i class="sw"></i></b>',janggi:'<b class="pi jg">將</b>',baduk:'<b class="pi st go"><i class="sw"></i><i class="sb"></i></b>',othello:'<b class="pi st ot"><i class="sb"></i><i class="sw"></i></b>',c4:'<b class="pi st c4"><i class="sr"></i><i class="sy"></i></b>',checkers:'<b class="pi st ck"><i class="sr"></i><i class="sk"></i></b>',alkkagi:'<b class="pi st ak"><i class="sb"></i><i class="sw"></i></b>',calk:'<b class="pi st ak ck2"><i class="sb"></i><i class="sw"></i></b>'};
function playView(){return`<h1>🎲 놀이방</h1><p class="c">골드 보상은 없어요.</p><div class="pgrid">${PLAY_GAMES.map(g=>`<button class="pcard" onclick="PLAY.go('${g}')" ${busy?'disabled':''}>${MG_ICO[g]}<b>${MG_TITLE[g]}</b></button>`).join('')}${typeof dlrCard=='function'?dlrCard():''}${dsrCard()}${typeof lampCard=='function'?lampCard():''}${typeof grnCard=='function'?grnCard():''}</div>${big2([btn('뒤로',"go('start')")])}`}
function playGo(g){if(busy)return;if(user?.beta){if(g=='chess')return startAI(true);const R5=n=>Math.floor(Math.random()*n);mode='net';rewardText='';rankText='';MG=null;startBot({ticket:'beta'+Math.random().toString(36).slice(2),game:g,ch:aiChar(),com:false,col:Math.random()<.5?'w':'b',lv:1+R5(4),nick:['졸린','배고픈','심심한','용감한','수상한','촉촉한'][R5(6)]+['고양이','판다','감자','만두','기사','펭귄'][R5(6)]+(R5(2)?R5(99):'')});scr='wait';return draw()}
  if(g=='chess')return enter('match',{com:false,game:'chess'});MG=null;enter('match',{com:false,game:g})}
// 서버 방 상태 → 놀이방 화면
function mgRoom(r){if(r.host&&r.joined&&!r.g&&solving!=code){solving=code;send({u:{g:JSON.stringify(MGE[r.game].init(r))}}).then(()=>{if(!lastG)solving=''})}
  if(r.g&&r.g!==lastG){const S=JSON.parse(r.g);if(!MG||MG.game!=S.game||S.n>=MG.n){lastG=r.g;MG=S;scr='mg'}}
  if(MG&&r.left&&MG.phase!='end'){MG.phase='end';MG.wc=MGO[r.left];MG.win=MG_NAMES[MG.game][MGO[r.left]]+' 승리 (탈주)'}chat();draw()}
function mgCommit(S){S.n=(MG.n||0)+1;MG=S;mgSel=null;lastG=JSON.stringify(S);draw();send({u:{g:lastG}})}
function mgPlay(mv){if(!MG||MG.phase!='play'||MG.turn!=me||mode=='watch')return;const S=JSON.parse(JSON.stringify(MG));if(MGE[S.game].play(S,mv))mgCommit(S)}
function mgDoResign(why){if(!MG||MG.phase!='play'||mode=='watch')return;const S=JSON.parse(JSON.stringify(MG));S.phase='end';S.wc=MGO[me];S.win=MG_NAMES[S.game][MGO[me]]+' 승리 ('+(why||'기권')+')';mgCommit(S)}
function mgResignTap(){if(!mgResign){mgResign=true;draw();setTimeout(()=>{mgResign=false;draw()},3000);return}mgResign=false;mgDoResign('기권')}
// 판 위 좌표 → 칸
function mgTap(i){const S=MG;if(!S||S.phase!='play'||S.turn!=me||mode=='watch')return;const g=S.game;
  if(g=='omok'||g=='baduk'||g=='othello')return mgPlay(i);
  if(g=='c4')return mgPlay(i%7);
  if(g=='checkers'){const ms=MGE.checkers.moves(S);if(mgSel!=null){const m=ms.find(m=>m[0]==mgSel&&m[m.length-1]==i);if(m)return mgPlay(m)}mgSel=ms.some(m=>m[0]==i)?i:null;return draw()}
  if(g=='janggi'){if(mgSel!=null&&MGE.janggi.moves(S).some(m=>m[0]==mgSel&&m[1]==i))return mgPlay([mgSel,i]);mgSel=S.b[i]?.c==me&&MGE.janggi.moves(S).some(m=>m[0]==i)?i:null;return draw()}}
function mgClick(e,W,H,m,flip){const r=e.currentTarget.getBoundingClientRect(),vw=W-1+2*m,vh=H-1+2*m;let x=Math.round((e.clientX-r.left)/r.width*vw-m),y=Math.round((e.clientY-r.top)/r.height*vh-m);if(x<0||y<0||x>=W||y>=H)return;if(flip){x=W-1-x;y=H-1-y}mgTap(y*W+x)}
const mgFlip=()=>MG&&(MG.game=='janggi'&&me=='w'||MG.game=='checkers'&&me=='b');
const JGTX={b:{K:'楚',A:'士',R:'車',C:'包',H:'馬',E:'象',P:'卒'},w:{K:'漢',A:'士',R:'車',C:'包',H:'馬',E:'象',P:'兵'}};
function mgBoard(){const S=MG,g=S.game,fl=mgFlip(),P=(x,y,W,H)=>fl?[W-1-x,H-1-y]:[x,y];
  if(AKG(g)){setTimeout(akMount,0);return'<div id="akw" class="akw"></div>'}
  if(g=='omok'||g=='baduk'){const N=g=='omok'?15:19,m=.7,last=typeof S.last=='number'?S.last:-1;let L='';for(let k=0;k<N;k++)L+=`<line x1="0" y1="${k}" x2="${N-1}" y2="${k}"/><line x1="${k}" y1="0" x2="${k}" y2="${N-1}"/>`;
    const stars=g=='baduk'?[3,9,15]:[3,7,11];let st='';for(const a of stars)for(const b of stars)st+=`<circle cx="${a}" cy="${b}" r=".13" class="star"/>`;
    let sto='';S.b.forEach((v,i)=>{if(!v)return;const x=i%N,y=(i/N)|0;sto+=`<circle cx="${x}" cy="${y}" r=".46" class="stone ${v}"/>`+(i==last?`<circle cx="${x}" cy="${y}" r=".16" class="lastm ${v}"/>`:'')});
    const ko=g=='baduk'&&S.ko>=0&&S.turn==me?`<rect x="${S.ko%N-.2}" y="${((S.ko/N)|0)-.2}" width=".4" height=".4" class="kom"/>`:'';
    return`<svg class="mgb ${g}" viewBox="${-m} ${-m} ${N-1+2*m} ${N-1+2*m}" onclick="PLAY.click(event,${N},${N},${m},false)"><rect x="${-m}" y="${-m}" width="${N-1+2*m}" height="${N-1+2*m}" class="wood"/><g class="mgrid">${L}</g>${st}${sto}${ko}</svg>`}
  if(g=='janggi'){const m=.6;let L='';for(let r=0;r<10;r++)L+=`<line x1="0" y1="${r}" x2="8" y2="${r}"/>`;for(let f=0;f<9;f++)L+=`<line x1="${f}" y1="0" x2="${f}" y2="9"/>`;for(const c of[1,8])L+=`<line x1="3" y1="${c-1}" x2="5" y2="${c+1}"/><line x1="5" y1="${c-1}" x2="3" y2="${c+1}"/>`;
    const dests=mgSel!=null?MGE.janggi.moves(S).filter(x=>x[0]==mgSel).map(x=>x[1]):[];let pcs='';
    S.b.forEach((q,i)=>{const[x,y]=P(i%9,(i/9)|0,9,10);const lm=S.last&&(S.last[0]==i||S.last[1]==i);if(q){const big=q.t=='K',r=big?.44:q.t=='P'||q.t=='A'?.33:.39,pts=[...Array(8)].map((_,k)=>{const a=Math.PI/8+k*Math.PI/4;return(x+r*Math.cos(a)).toFixed(3)+','+(y+r*Math.sin(a)).toFixed(3)}).join(' ');
      pcs+=`<polygon points="${pts}" class="jp ${q.c} ${i==mgSel?'sel':''} ${lm?'lm':''}"/><text x="${x}" y="${y+.02}" class="jt ${q.c}" font-size="${big?.5:r*1.15}">${JGTX[q.c][q.t]}</text>`}else if(lm)pcs+=`<circle cx="${x}" cy="${y}" r=".12" class="lmd"/>`;
      if(dests.includes(i))pcs+=`<circle cx="${x}" cy="${y}" r="${q?.46:.2}" class="dest ${q?'cap':''}"/>`});
    return`<svg class="mgb janggi" viewBox="${-m} ${-m} ${8+2*m} ${9+2*m}" onclick="PLAY.click(event,9,10,${m},${fl})"><rect x="${-m}" y="${-m}" width="${8+2*m}" height="${9+2*m}" class="wood"/><g class="mgrid">${L}</g>${pcs}</svg>`}
  if(g=='othello'){const hint=S.turn==me&&mode!='watch'?MGE.othello.moves(S):[];let h='';for(let i=0;i<64;i++){const v=S.b[i];h+=`<div onclick="PLAY.tap(${i})" class="${i==S.last?'lm':''}">${v?`<i class="disc ${v} ${S.flip?.includes(i)?'flip':''}"></i>`:hint.includes(i)?'<i class="hint"></i>':''}</div>`}return`<div class="mgc oth">${h}</div>`}
  if(g=='c4'){let h='';for(let i=0;i<42;i++){const v=S.b[i];h+=`<div onclick="PLAY.tap(${i})">${v?`<i class="disc ${v} ${i==S.last?'drop':''}" style="--r:${(i/7|0)+1}"></i>`:''}</div>`}return`<div class="mgc c4b">${h}</div>`}
  if(g=='checkers'){const ms=S.turn==me&&mode!='watch'?MGE.checkers.moves(S):[],from=new Set(ms.map(m=>m[0])),dest=mgSel!=null?ms.filter(m=>m[0]==mgSel).map(m=>m[m.length-1]):[],last=new Set(S.last||[]);let h='';
    for(let n=0;n<64;n++){const i=fl?63-n:n,x=i%8,y=i>>3,p=S.b[i];h+=`<div onclick="PLAY.tap(${i})" class="${(x+y)%2?'d':''} ${last.has(i)?'lm':''} ${i==mgSel?'sel':''}">${p?`<i class="ckp ${p.c} ${p.k?'king':''} ${from.has(i)&&mgSel==null?'can':''}"></i>`:''}${dest.includes(i)?'<i class="hint"></i>':''}</div>`}return`<div class="mgc ckb">${h}</div>`}
  return''}
function mgRest(){if(!MG||MG.phase!='play')return null;const k=(MG.id||code||'')+':'+MG.n+':'+MG.turn;if(k!=mgActKey){mgActKey=k;mgActAt=Date.now()}return Math.max(0,60000-(Date.now()-mgActAt))}
function mgView(){const S=MG,g=S.game,nm=MG_NAMES[g],rest=mgRest(),mine=c=>mode!='watch'&&c==me;
  const pl=c=>`<div class="mgp ${S.phase=='play'&&S.turn==c?'on':''}"><i class="chip ${g} ${c}"></i><span>${nm[c]} · ${attr(R?.nm?.[c]||(mine(c)?'나':'상대'))}${mine(c)?' (나)':''}</span>${g=='baduk'?`<small>따낸 돌 ${S.cap?.[c]||0}</small>`:g=='othello'?`<small>${S.b.filter(v=>v==c).length}개</small>`:AKG(g)?`<small>${g=='calk'?attr(cfull(S.ch[c]))+' · ':''}${S.s.filter(q=>q.c==c).length}알</small>`:''}${S.phase=='play'&&S.turn==c?'<b class="mgt" id="mgt"></b>':''}</div>`;
  const status=S.phase=='end'?`<b class="mgwin">${attr(S.win)}</b>`:S.passed?`${nm[S.passed]}이 둘 곳이 없어 한 번 쉬어요`:g=='janggi'&&S.chk?'<b class="mgchk">장군!</b>':g=='baduk'&&S.last=='pass'?`${nm[MGO[S.turn]]}이 패스했어요`:AKG(g)?(S.turn==me&&mode!='watch'?(S.extra?'<b class="akx">상대 알을 떨어뜨렸어요! 한 번 더</b>':'내 차례예요 · 내 알을 뒤로 끌었다 놓으세요'):S.extra?'상대가 한 번 더 쳐요':'상대 차례예요'):S.turn==me&&mode!='watch'?'내 차례예요':'상대 차례예요';
  const top=mode=='watch'?'w':MGO[me],bot=mode=='watch'?'b':me;
  return`<h2 class="mgh">${MG_TITLE[g]}</h2>${pl(top)}<div class="mgwrap">${mgBoard()}</div>${pl(bot)}<p class="c mgs">${status}</p>${g=='calk'?`<p class="c ckst"><small>${['b','w'].map(c=>`${nm[c]} ${attr(cfull(S.ch[c]))}: ${ckTxt(S.st[c])}`).join('<br>')}</small></p>`:''}<div class="row">${S.phase=='play'&&mode!='watch'?(g=='baduk'&&S.turn==me?btn('패스',"PLAY.play('pass')"):'')+btn(mgResign?'한 번 더 누르면 기권':'기권','PLAY.resign()'):btn('나가기','leave()')}</div>`}
// 한 수 60초: 넘기면 기권. 상대(사람)가 65초 넘게 안 두면 내 승리
setInterval(()=>{if(scr!='mg'||!MG)return;const r=mgRest(),e=$('#mgt');if(e&&r!=null){e.textContent=Math.ceil(r/1000);e.classList.toggle('hot',r<=10000)}if(r==null||mode=='watch')return;if(MG.turn==me&&r<=0)mgDoResign('시간 초과 기권');else if(MG.turn!=me&&!BOT&&Date.now()-mgActAt>65000){const S=JSON.parse(JSON.stringify(MG));S.phase='end';S.wc=me;S.win=MG_NAMES[S.game][me]+' 승리 (상대 시간 초과)';mgCommit(S)}},250);
// 봇 차례 (놀이방 게임)
async function mgBotTurn(B){const r=B.room,g0=r.g,S=JSON.parse(g0),c=MGO[r.col],key='mg'+S.n;if(B.key===key||S.phase!='play'||S.turn!=c)return;B.key=key;
  await sleep(600+rnd(1400)+(AKG(S.game)?3200:0));if(BOT!==B||r.g!==g0)return;const mv=MGE[S.game].ai(S,B.lv);const T=JSON.parse(g0);if(mv==null||!MGE[S.game].play(T,mv)){T.phase='end';T.wc=MGO[c];T.win=MG_NAMES[S.game][MGO[c]]+' 승리 (기권)'}T.n=S.n+1;r.g=JSON.stringify(T);r.v++;botEnd();saveBot()}
// 밖으로 여는 문: 체스 본체가 부르는 것 + 놀이방 버튼이 부르는 것
window.PLAY={view:playView,mgView,room:mgRoom,bot:mgBotTurn,games:PLAY_GAMES,title:MG_TITLE,on:()=>!!MG,reset(){MG=null;mgSel=null;mgActKey=''},
  tap:mgTap,click:mgClick,play:mgPlay,go:playGo,resign:mgResignTap};
window.PLAYX={MGE,get MG(){return MG}}; // 시험용 (안쪽 보기)
})(); // 놀이방 방 끝
