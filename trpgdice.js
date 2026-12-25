// TRPG 입체 주사위: 4·6·8·10·12·20면체를 직접 그리고, 던지고, 부딪치게 함. window.DQDICE로 내보냄
;(()=>{
const N3=v=>{const l=Math.hypot(...v);return v.map(x=>x/l)},DOT=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],CRS=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],MV=(m,v)=>[DOT(m[0],v),DOT(m[1],v),DOT(m[2],v)],MM=(a,b)=>a.map(r=>[0,1,2].map(j=>r[0]*b[0][j]+r[1]*b[1][j]+r[2]*b[2][j]));
const ROT=(ax,t)=>{const[x,y,z]=N3(ax),c=Math.cos(t),s=Math.sin(t),k=1-c;return[[c+x*x*k,x*y*k-z*s,x*z*k+y*s],[y*x*k+z*s,c+y*y*k,y*z*k-x*s],[z*x*k-y*s,z*y*k+x*s,c+z*z*k]]};
const G=(1+5**.5)/2,ICO=[],DOD=[];for(const a of[-1,1])for(const b of[-G,G])ICO.push([0,a,b],[a,b,0],[b,0,a]);for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])DOD.push([a,b,c]);for(const a of[-1/G,1/G])for(const b of[-G,G])DOD.push([0,b,a],[b,a,0],[a,0,b]);
const SHAPE={};
function mk(n){if(SHAPE[n])return SHAPE[n];let V,F;const by=(V,NS)=>NS.map(q=>{const nn=N3(q),m=Math.max(...V.map(v=>DOT(v,nn)));return V.filter(v=>DOT(v,nn)>m-1e-6)});
 if(n==4){V=[[1,1,1],[1,-1,-1],[-1,1,-1],[-1,-1,1]];F=by(V,V.map(v=>v.map(x=>-x)))}else if(n==6){V=[];for(const a of[-1,1])for(const b of[-1,1])for(const c of[-1,1])V.push([a,b,c]);F=by(V,[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]])}
 else if(n==8){V=[[1,0,0],[-1,0,0],[0,1,0],[0,-1,0],[0,0,1],[0,0,-1]];F=by(V,[[1,1,1],[1,1,-1],[1,-1,1],[1,-1,-1],[-1,1,1],[-1,1,-1],[-1,-1,1],[-1,-1,-1]])}
 else if(n==10){const H=1.08,c=Math.cos(Math.PI/5),h=H*(1-c)/(1+c),R=k=>[Math.cos(k*Math.PI/5),Math.sin(k*Math.PI/5),k%2?h:-h];V=[[0,0,H],[0,0,-H],...Array.from({length:10},(_,k)=>R(k))];F=[];for(let k=0;k<10;k++)F.push([k%2?V[1]:V[0],R((k+9)%10),R(k),R((k+1)%10)])}
 else if(n==12){V=DOD;F=by(V,ICO)}else{V=ICO;F=by(V,DOD)}
 const mx=Math.max(...V.map(v=>Math.hypot(...v)));F=F.map(f=>{f=f.map(v=>v.map(x=>x/mx));const c=[0,1,2].map(i=>f.reduce((a,v)=>a+v[i],0)/f.length);let nn=N3(CRS([0,1,2].map(i=>f[1][i]-f[0][i]),[0,1,2].map(i=>f[2][i]-f[0][i])));if(DOT(nn,c)<0)nn=nn.map(x=>-x);
  const u0=n==6?[0,1,2].map(i=>(f[0][i]+f.slice(1).sort((a,b)=>Math.hypot(...a.map((x,j)=>x-f[0][j]))-Math.hypot(...b.map((x,j)=>x-f[0][j])))[0][i])/2-c[i]):[0,1,2].map(i=>f[0][i]-c[i]),k=DOT(u0,nn),up=N3(u0.map((x,i)=>x-nn[i]*k)),d=up.map(x=>-x),r=CRS(d,nn);
  const s=f.map(v=>{const w=[0,1,2].map(i=>v[i]-c[i]);return[Math.atan2(DOT(w,d),DOT(w,r)),v]}).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);let ir=9;for(let i=0;i<s.length;i++){const a=s[i],b=s[(i+1)%s.length],e=[0,1,2].map(j=>b[j]-a[j]),w=[0,1,2].map(j=>c[j]-a[j]);ir=Math.min(ir,Math.hypot(...CRS(e,w))/Math.hypot(...e))}return{v:s,c,n:nn,r,d,ir}});
 let q=1;for(const f of F){if(f.k)continue;const o=F.find(g=>!g.k&&g!==f&&DOT(g.n,f.n)<-.999);f.k=q;if(o)o.k=n+1-q;q++}if(n==4)F.forEach((f,i)=>f.k=i+1);return SHAPE[n]={F,n}}
const TH={ally:['#2f5fc4','#0f2458','#ffe9a8','#a8c8ff'],foe:['#a8242c','#3c060c','#ffeedd','#ff9a8a'],gold:['#f0b020','#7a4204','#3a1a00','#fff3b8'],fire:['#ff7a24','#8a1c04','#fff2c0','#ffd08a'],water:['#2aa4e8','#0a3a78','#ffffff','#b8ecff'],bolt:['#ffd21f','#8a5a00','#33240a','#fff8b8'],dark:['#6a2cb0','#17042c','#f0d8ff','#c890ff'],light:['#fff2b8','#c89a30','#5a3a00','#ffffff'],wind:['#4ad0a0','#0c5a44','#f0fff8','#c8ffe8'],ice:['#a8e4fa','#3a7fa8','#0c3048','#ffffff'],earth:['#b0793c','#4a2a0c','#fff0d0','#e8c490'],think:['#8a5ae8','#2a1060','#fff6c8','#d8c0ff'],dead:['#777','#333','#ddd','#aaa']};
const hx=h=>{if(h.length==4)h='#'+[...h.slice(1)].map(c=>c+c).join('');return[1,3,5].map(i=>parseInt(h.slice(i,i+2),16))},mix=(a,b,t)=>`rgb(${hx(a).map((x,i)=>Math.round(x+(hx(b)[i]-x)*t)).join()})`;
/* 결과 면이 앞을 보게 하는 자세 (살짝 기울여 옆면도 보임) */
const pose=(f,n)=>MM(n==4?ROT([1,.55,0],-.62):n==6?ROT([1,.8,0],-.42):ROT([1,.35,0],-.3),[f.r,f.d,f.n]);
function drawDie(g,o){const S=mk(o.n),R=o.s,T=TH[o.th]||TH.ally,L=N3([-.4,-.6,1.05]);g.save();g.globalAlpha=o.a??1;const P=v=>{const w=MV(o.m,v),k=1+w[2]*.16;return[o.x+w[0]*R*k,o.y-o.z+w[1]*R*k,w[2]]};
 const vis=S.F.map(f=>({f,n:MV(o.m,f.n)})).filter(x=>x.n[2]>-.05).sort((a,b)=>a.n[2]-b.n[2]);if(o.glow){g.shadowColor=o.glow;g.shadowBlur=26}
 for(const{f,n}of vis){const p=f.v.map(P),l=Math.max(0,DOT(n,L)),path=q=>{g.beginPath();q.forEach((v,i)=>i?g.lineTo(v[0],v[1]):g.moveTo(v[0],v[1]));g.closePath()};path(p);g.fillStyle=mix(T[1],T[0],.15+l*.85);g.fill();g.shadowBlur=0;g.lineJoin='round';g.lineWidth=1.6;g.strokeStyle=mix(T[1],T[3],.35+l*.65);g.stroke();
  const c=P(f.c),q=p.map(v=>[c[0]+(v[0]-c[0])*.86,c[1]+(v[1]-c[1])*.86]);path(q);g.fillStyle=l>.55?`rgba(255,255,255,${(l-.55)*.38})`:'rgba(0,0,0,.07)';g.fill();
  if(n[2]>.12){const r=MV(o.m,f.r),d=MV(o.m,f.d),k=1+c[2]*.16,z=R*k*f.ir*(o.n==4?1.05:o.n>=10?1.15:1.1);g.save();g.transform(r[0],r[1],d[0],d[1],c[0],c[1]);g.font=`900 ${z}px Jua,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillStyle=T[2];g.globalAlpha=(o.a??1)*Math.min(1,n[2]*1.6);const y=o.n==4||o.n==8||o.n==20?z*.12:o.n==10?-z*.02:z*.06;g.fillText(f.k,0,y);if(o.n>6&&(f.k==6||f.k==9))g.fillRect(-z*.22,y+z*.42,z*.44,z*.08);g.restore()}}
 g.restore()}
const ez=t=>1-(1-t)**3;
/* 바닥에 튕기는 높이: 네 번, 점점 낮게 */
const BN=[[0,.34,1],[.34,.62,.42],[.62,.81,.16],[.81,.93,.05]],hop=t=>{for(const[a,b,h]of BN)if(t<b){const u=(t-a)/(b-a);return a?4*h*u*(1-u):h*(1-u*u)}return 0};
/* 탁자 하나 = 캔버스 하나 */
function table(cv,o={}){const g=cv.getContext('2d'),dpr=Math.min(2,window.devicePixelRatio||1),W=cv.clientWidth||340,H=cv.clientHeight||200;cv.width=W*dpr;cv.height=H*dpr;const D=[],SP=[];let run=true,last=Date.now(),shake=0;const now=()=>Date.now();
 function frame(){if(!run||!cv.isConnected){run=false;return}const t=now(),dt=Math.min(50,t-last)/1000;last=t;g.setTransform(dpr,0,0,dpr,0,0);g.clearRect(0,0,W,H);if(shake>.3){g.translate((Math.random()-.5)*shake,(Math.random()-.5)*shake);shake*=.86}
  for(const d of D){d.step?.(t,d);if(d.a===0)continue;g.save();g.globalAlpha=(d.a??1)*.42/(1+d.z*.02);g.fillStyle='#000';g.beginPath();g.ellipse(d.x+d.z*.18,d.y+d.s*.78,d.s*(.86+d.z*.003),d.s*.3,0,0,7);g.fill();g.restore()}
  for(const d of[...D].sort((a,b)=>a.y-b.y))if(d.a!==0)drawDie(g,d);
  for(let i=SP.length-1;i>=0;i--){const p=SP[i];p.l-=dt;if(p.l<=0){SP.splice(i,1);continue}p.x+=p.vx*dt;p.y+=p.vy*dt;p.vy+=520*dt;p.r+=p.vr*dt;g.save();g.globalAlpha=Math.min(1,p.l*2.6);g.translate(p.x,p.y);g.rotate(p.r);g.fillStyle=p.c;g.beginPath();g.moveTo(0,-p.s);g.lineTo(p.s,p.s*.7);g.lineTo(-p.s*.8,p.s*.6);g.fill();g.restore()}
  requestAnimationFrame(frame)}requestAnimationFrame(frame);
 const wait=ms=>new Promise(r=>setTimeout(r,ms)),spark=(x,y,c,n,v=230)=>{for(let i=0;i<n;i++){const a=Math.random()*6.28,q=v*(.35+Math.random());SP.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-90,l:.35+Math.random()*.4,s:2+Math.random()*4,r:a,vr:(Math.random()-.5)*20,c:c[i%c.length]})}};
 /* 던지기: L=[{n 면,k 눈,th 색,side}] */
 async function toss(L,ms){const grp={l:L.filter(d=>d.side=='l'),r:L.filter(d=>d.side=='r')},solo=!grp.r.length;for(const sd of['l','r'])grp[sd].forEach((d,i,A)=>{const cnt=A.length,s=Math.min(cnt==1?50:cnt==2?(solo?44:37):cnt==3?(solo?38:29):25,H*.25)*(d.n==4||d.n==8?1.1:1),w=solo?W*.64:W*.45,x0=sd=='l'?(solo?W*.02:W*.02):W*.53,X=x0+w*(i+.5)/cnt,Y=H*(o.y||.5)+(cnt>1?(i%2?7:-7):0),dir=sd=='l'?1:-1,F=mk(d.n).F.find(f=>f.k==d.k)||mk(d.n).F[0],fin=pose(F,d.n),ax=N3([(Math.random()-.5)*.9,dir,(Math.random()-.5)*.7]),ax2=N3([1,(Math.random()-.5),.4*dir]),turn=9+Math.random()*4,t0=now()+i*70,sx=sd=='l'?-60:W+60,sy=Y+(Math.random()-.5)*50,e={n:d.n,k:d.k,th:d.th,s,x:sx,y:sy,z:0,m:fin,side:sd,hx:X,hy:Y,fin,bn:0};
   e.step=t=>{const u=Math.max(0,Math.min(1,(t-t0)/ms)),q=ez(u);e.x=sx+(X-sx)*q;e.y=sy+(Y-sy)*q;e.z=hop(u)*H*.62;const w2=(1-u)**1.7;e.m=MM(ROT(ax,-turn*w2),MM(ROT(ax2,5*w2),fin));const b=u>.81?3:u>.62?2:u>.34?1:0;if(b>e.bn){e.bn=b;shake=Math.max(shake,[0,7,3.5,1.5][b]);o.snd?.('clack',[0,1,.55,.3][b]);if(b==1)spark(e.x,e.y+s*.7,['#d8b070','#8a6432'],5,90)}if(u>=1){e.step=null;if(d.k==d.n&&d.n>4){e.glow='#ffd84a';spark(X,Y,['#fff3b0','#ffc420'],14,200);o.snd?.('max',1)}}};D.push(e)});
  await wait(ms+70*(Math.max(grp.l.length,grp.r.length)-1)+40)}
 const side=s=>D.filter(d=>d.side==s),mid=A=>A.length?[A.reduce((a,d)=>a+d.hx,0)/A.length,A.reduce((a,d)=>a+d.hy,0)/A.length]:[W*.8,H*.5];
 const go=(d,x,y,ms,f=u=>u*u*u)=>{const t0=now(),a=d.x,b=d.y,m0=d.m;d.step=t=>{const u=Math.min(1,(t-t0)/ms);d.x=a+(x-a)*f(u);d.y=b+(y-b)*f(u);d.z=Math.sin(u*Math.PI)*16;if(u>=1)d.step=null}};
 const fling=(d,vx)=>{const t0=now();let l=t0;const v=[vx*(.8+Math.random()*.5),-190-Math.random()*170],ax=[Math.random(),Math.random()-.5,1],m0=d.m;d.th='dead';d.glow=null;d.step=t=>{const dt=(t-l)/1000;l=t;v[1]+=620*dt;d.x+=v[0]*dt;d.y+=v[1]*dt;const u=(t-t0)/750;d.m=MM(ROT(ax,u*9),m0);d.a=Math.max(0,1-u);if(u>=1){d.a=0;d.step=null}}};
 /* 이긴 쪽이 진 쪽을 들이받음. win: 'l' | 'r' | '' (비김) | 'hit' (맞설 상대 없음) */
 async function smash(win,ms){const A=side('l'),B=side('r');if(win=='l'||win=='r'){const V=win=='l'?A:B,Q=win=='l'?B:A,[tx,ty]=mid(Q),dir=win=='l'?1:-1;V.forEach((d,i)=>{d.glow=d.glow||(TH[d.th]||TH.ally)[3];go(d,tx-dir*24+(i-(V.length-1)/2)*20,ty+(i-(V.length-1)/2)*8,ms)});await wait(ms);shake=16;o.snd?.('smash',1);spark(tx,ty,['#fff','#ffe08a','#ff9a4a',(TH[Q[0]?.th]||TH.foe)[0]],26,300);Q.forEach(d=>fling(d,dir*330));await wait(120);V.forEach(d=>go(d,d.hx,d.hy,ms*1.5,ez))}
  else if(win===''){const cx=W*.5;A.forEach((d,i)=>go(d,cx-d.s*.9-i*12,d.hy,ms));B.forEach((d,i)=>go(d,cx+d.s*.9+i*12,d.hy,ms));await wait(ms);shake=11;o.snd?.('tie',1);spark(cx,H*.5,['#fff','#cfe8ff','#9ad0ff'],24,280);[...A,...B].forEach(d=>go(d,d.hx,d.hy,ms*1.7,ez));await wait(120)}
  else{A.forEach((d,i)=>{d.glow=d.glow||(TH[d.th]||TH.ally)[3];go(d,W*.86,H*.45,ms)});await wait(ms);shake=12;o.snd?.('smash',.8);spark(W*.88,H*.45,['#fff','#ffe08a','#ff9a4a'],18,260);A.forEach(d=>go(d,d.hx,d.hy,ms*1.6,ez))}}
 /* 생각 판정: 성공이면 빛나며 떠오르고, 실패면 회색으로 식음 */
 function judge(ok,big){for(const d of D){const t0=now();if(ok){d.glow=big?'#ffe14a':'#b8ffb0';spark(d.hx,d.hy,big?['#fff','#ffe14a','#ff9ad0','#9ad8ff']:['#d8ffd0','#fff'],big?40:18,big?330:210);if(big)shake=12;d.step=t=>{const u=(t-t0)/900;d.z=Math.sin(Math.min(1,u)*Math.PI/2)*14}}else{d.th='dead';d.glow=null;shake=6;spark(d.hx,d.hy,['#999','#555'],10,140)}}}
 return{toss,smash,judge,stop:()=>run=false,_d:D}}
window.DQDICE={table,mk,drawDie,TH,pose};
})();
