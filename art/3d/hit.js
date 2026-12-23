/* 2단계 타격감: 기물 조각·흔들림·순간 멈춤·킹 확대·착지 먼지·효과음 (연출마다 따로 넣지 않고, 기물이 사라지는 순간을 찾아 공통으로 붙임) */
const hit3={parts:[],cv:null,cx:null,raf:0,last:0,snd:0,cap:null,imgs:{},stops:0,kg:null,kd:0,bufs:{}};
const hit3Calm=()=>!CFG.shake||matchMedia?.('(prefers-reduced-motion:reduce)').matches,hit3Lv=t=>t=='K'?3:'QRVU'.includes(t)?2:1;
function hit3Img(src){let i=hit3.imgs[src];if(!i){i=hit3.imgs[src]=new Image();i.src=src}return i}
function hit3Canvas(){if(hit3.cv)return;const c=document.createElement('canvas'),d=Math.min(2,devicePixelRatio||1);c.className='hit3cv';c.width=innerWidth*d;c.height=innerHeight*d;document.body.append(c);hit3.cv=c;hit3.cx=c.getContext('2d');hit3.cx.scale(d,d)}
function hit3Loop(t){const h=hit3,dt=Math.min(.034,(t-h.last)/1000||.016);h.last=t;const x=h.cx;x.clearRect(0,0,innerWidth,innerHeight);
 h.parts=h.parts.filter(p=>{p.a+=dt;if(p.a<0)return true;if(p.a>=p.l)return false;p.vy+=p.g*dt;p.vx*=p.f;p.x+=p.vx*dt;p.y+=p.vy*dt;p.r+=p.w*dt;const k=p.a/p.l;
  if(p.k=='d'){x.globalAlpha=(1-k)*p.o;x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,p.s*(.5+k),0,7);x.fill();return true}
  if(p.k=='o'){x.globalAlpha=k<.7?1:(1-k)/.3;x.fillStyle=p.col;x.beginPath();x.arc(p.x,p.y,p.s*(1-k*.4),0,7);x.fill();return true}
  if(p.k=='z'){x.globalAlpha=1-k;x.strokeStyle=p.col;x.lineWidth=p.s;x.lineCap='round';x.beginPath();x.moveTo(p.x,p.y);x.lineTo(p.x-p.vx*.045,p.y-p.vy*.045);x.stroke();return true}
  if(p.k=='f'){p.x+=Math.sin(p.a*7+p.ph)*p.s*.09;x.globalAlpha=k<.6?1:(1-k)/.4;x.save();x.translate(p.x,p.y);x.rotate(p.r+Math.sin(p.a*7+p.ph)*.7);x.fillStyle=p.col;x.beginPath();x.ellipse(0,0,p.s,p.s*.3,0,0,7);x.fill();x.fillStyle='#0003';x.fillRect(-p.s,-p.s*.04,p.s*2,p.s*.08);x.restore();return true}
  x.globalAlpha=k<.6?1:(1-k)/.4;x.save();x.translate(p.x,p.y);x.rotate(p.r);
  if(p.k=='c'){x.beginPath();p.q.forEach(([a,b],n)=>n?x.lineTo(a,b):x.moveTo(a,b));x.closePath();x.clip();try{x.drawImage(p.im,-p.ox,-p.oy,p.sz,p.sz)}catch(e){}}
  else{x.fillStyle=p.col;x.fillRect(-p.s/2,-p.s/7,p.s,p.s/3.5)}x.restore();return true});x.globalAlpha=1;
 if(h.parts.length)h.raf=requestAnimationFrame(hit3Loop);else{h.cv.remove();h.cv=h.cx=null;h.raf=0}}
function hit3Go(){hit3Canvas();if(!hit3.raf){hit3.last=performance.now();hit3.raf=requestAnimationFrame(hit3Loop)}}
/* 기물 조각: 기물마다 부서지는 모양과 튀는 것이 다름 */
const HIT3GOLD=['#ffe28a','#f2b33d','#c98a1c'],hit3R=()=>Math.random()-.5;
function hit3Px(src){try{const k=Object.keys(PXIM).find(k=>PXIM[k]==src);return k?k.slice(1):'P'}catch(e){return'P'}}
/* 자르는 법: 돌려주는 값은 0~1 좌표의 다각형 목록 */
function hit3Grid(nx,ny,j,brick){const J=[],L=[];if(brick){for(let y=0;y<ny;y++)for(let x=-1;x<nx;x++){const o=y%2?.5:0,a=Math.max(0,(x+o)/nx),b=Math.min(1,(x+1+o)/nx);b>a&&L.push([[a,y/ny],[b,y/ny],[b,(y+1)/ny],[a,(y+1)/ny]])}return L}
 for(let i=0;i<=nx;i++){J[i]=[];for(let k=0;k<=ny;k++)J[i][k]=[(i+(i&&i<nx?hit3R()*j:0))/nx,(k+(k&&k<ny?hit3R()*j:0))/ny]}for(let i=0;i<nx;i++)for(let k=0;k<ny;k++)L.push([J[i][k],J[i+1][k],J[i+1][k+1],J[i][k+1]]);return L}
function hit3Star(n,cy,rings){const L=[],A=[...Array(n)].map((_,i)=>(i+hit3R()*.6)/n*Math.PI*2),at=(a,r)=>[.5+Math.cos(a)*r,cy+Math.sin(a)*r],R=[0,...rings,.85];for(let i=0;i<n;i++){const a=A[i],b=i==n-1?A[0]+Math.PI*2:A[i+1];for(let k=0;k<R.length-1;k++)L.push(k?[at(a,R[k]),at(a,R[k+1]),at(b,R[k+1]),at(b,R[k])]:[[.5,cy],at(a,R[1]),at(b,R[1])])}return L}
function hit3Slab(n,ang,parts){const L=[],c=Math.cos(ang),s=Math.sin(ang),at=(u,v)=>[.5+u*c-v*s,.5+u*s+v*c];for(let i=0;i<n;i++){const a=(i/n-.5)*1.3,b=((i+1)/n-.5)*1.3;let p=-.75;for(let k=1;k<=parts;k++){const q=k==parts?.75:-.45+.9*k/parts+hit3R()*.22;L.push([at(a,p),at(b,p+hit3R()*.06),at(b,q+hit3R()*.06),at(a,q)]);p=q}}return L}
function hit3Halves(zig){const L=[[0,0]],Z=[];for(let k=0;k<=zig;k++)Z.push([.5+(k&&k<zig?(k%2?.05:-.05)+hit3R()*.03:0),k/zig]);return[[...L,...Z,[0,1]],[...Z,[1,1],[1,0]]]}
const hit3Lid=(y,rest)=>[[[0,0],[1,0],[1,y+hit3R()*.04],[.5,y+.03],[0,y+hit3R()*.04]],...rest.map(q=>q.map(([a,b])=>[a,y+b*(1-y)]))];
/* 기물별: q 자르기 · out 퍼지는 힘 · up 솟는 힘 · g 무게 · w 회전 · sp 나무 가시 · ds 먼지 · life · ex 특별히 튀는 것[종류,개수,색,크기] · top 윗부분이 따로 튀어 오름 */
const HIT3KIND={
 P:()=>({q:hit3Lid(.42,hit3Grid(2,2,.5)),out:.8,up:.7,g:28,w:12,sp:5,ds:1,top:1.5}),
 N:()=>({q:hit3Slab(4,.62,3),out:1.25,up:.9,g:25,w:14,sp:14,ds:2}),
 B:()=>({q:hit3Halves(7),out:.75,up:.45,g:20,w:5,sp:6,ds:2,life:.2}),
 R:()=>({q:hit3Grid(4,6,0,1),out:.7,up:.2,g:36,w:5,sp:2,ds:6}),
 Q:()=>({q:hit3Star(9,.45,[.2]),out:1.7,up:.7,g:20,w:18,sp:6,ds:3,ex:[['z',16,HIT3GOLD,.03],['o',8,HIT3GOLD,.035]]}),
 K:()=>({q:hit3Lid(.27,hit3Star(8,.5,[.24])),out:1.5,up:.8,g:20,w:13,sp:16,ds:6,life:.25,top:2,ex:[['z',18,HIT3GOLD,.035],['o',10,HIT3GOLD,.04]]}),
 U:()=>({q:hit3Slab(4,-.6,2),out:1.1,up:.9,g:22,w:11,sp:6,ds:2,ex:[['f',12,HIT3GOLD,.12]]}),
 H:()=>({q:hit3Star(7,.5,[.22]),out:1.1,up:1.1,g:14,w:12,sp:0,ds:2,ex:[['o',18,['#d9c2ff','#a884f0','#f3eaff'],.04]]}),
 A:()=>({q:hit3Grid(2,3,.5),out:.9,up:.9,g:24,w:12,sp:3,ds:1,ex:[['f',18,['#6cc42e','#e03a2a','#1fb0a6','#9be04a'],.1]]}),
 F:()=>({q:hit3Grid(3,2,.6),out:1,up:1.1,g:30,w:9,sp:0,ds:1,ex:[['o',22,['#8ed64a','#62b32c','#c4f08a'],.05]]}),
 E:()=>({q:hit3Star(11,.42,[.17,.32]),out:1.1,up:.6,g:30,w:16,sp:0,ds:2,ex:[['o',12,['#57c98a','#bff0cf','#fff6dc'],.04]]}),
 S:()=>({q:hit3Lid(.36,hit3Grid(3,2,.5)),out:.9,up:.7,g:22,w:9,sp:2,ds:1,top:1.6,ex:[['f',14,['#f59ac0','#ffd0e2','#e8649a'],.08],['z',8,HIT3GOLD,.03]]}),
 V:()=>({q:hit3Grid(4,4,.12),out:1.3,up:.8,g:32,w:20,sp:0,ds:1,ex:[['z',24,['#7ff4ff','#fff3a0','#ffffff'],.035]]}),
 O:()=>({q:hit3Star(8,.5,[.26]),out:1.3,up:.4,g:34,w:14,sp:0,ds:2}),
 J:()=>({q:hit3Halves(5).flatMap(q=>{const L=q.map(([a,b])=>[a,Math.min(b,.5)]),M=q.map(([a,b])=>[a,Math.max(b,.5)]);return[L,M]}),out:1,up:.7,g:28,w:9,sp:8,ds:2}),
 L:()=>({q:hit3Star(8,.5,[.3]),out:1.3,up:.8,g:24,w:10,sp:14,ds:5,ex:[['z',12,HIT3GOLD,.03]]})};
const hit3Kind=t=>t=='JK'?'L':t=='DK'?'K':HIT3KIND[t=(t||'P')[0]]?t:'CGMXYZ'.includes(t)?'J':'P';
function hit3Burst(r,src,c,lv,dx=0,dy=0,t='P'){if(document.hidden||hit3.parts.length>420)return;const im=hit3Img(src),sz=r.width*1.08,L=r.left-r.width*.04,T=r.top-r.height*.06,R=hit3R,K=HIT3KIND[hit3Kind(t)](),few=hit3.parts.length>200?.5:1,pw=sz*(2.6+lv*.8);
 K.q.forEach((Q,n)=>{const q=Q.map(([a,b])=>[a*sz,b*sz]),N=q.length,mx=q.reduce((v,p)=>v+p[0],0)/N,my=q.reduce((v,p)=>v+p[1],0)/N,ax=(mx-sz/2)/sz,ay=(my-sz*.58)/sz,lid=K.top&&!n;
  hit3.parts.push({k:'c',im,sz,ox:mx,oy:my,q:q.map(([a,b])=>[a-mx,b-my]),x:L+mx,y:T+my,vx:(ax*2.6*K.out+R()*.5*K.out+dx*.7)*pw,vy:((lid?-K.top:ay*1.5*K.out-K.up*(.5+Math.random()*.6))+dy*.5)*pw,g:sz*K.g,f:.985,r:0,w:R()*K.w*(lid?1.6:1)+Math.sign(ax)*K.w*.25,a:0,l:.58+Math.random()*.3+(K.life||0)})});
 const cs=c=='w'?['#f3e6c4','#dcc391','#c8a86e']:['#3a2720','#22150f','#5a4032'],X=L+sz/2,Y=T+sz*.55;for(let n=0;n<K.sp*few;n++)hit3.parts.push({k:'s',s:sz*(.06+Math.random()*.1),col:cs[n%3],x:X+R()*sz*.4,y:Y+R()*sz*.4,vx:(R()*2.6+dx)*pw,vy:(dy-.3-Math.random()*1.1)*pw,g:sz*26,f:.985,r:Math.random()*6,w:R()*30,a:0,l:.45+Math.random()*.4});
 for(const[k,N,cols,z]of K.ex||[])for(let n=0;n<N*few;n++){const a=Math.random()*Math.PI*2,v=pw*(.5+Math.random()*(k=='z'?1.6:1));hit3.parts.push({k,col:cols[n%cols.length],s:sz*z*(.7+Math.random()*.6),x:X+R()*sz*.3,y:Y+R()*sz*.4,vx:Math.cos(a)*v+dx*pw*.4,vy:Math.sin(a)*v-pw*.45,g:sz*(k=='f'?3.2:k=='z'?9:20),f:k=='f'?.93:.975,ph:Math.random()*6,r:Math.random()*6,w:k=='f'?R()*3:0,a:0,l:k=='f'?.9+Math.random()*.6:.35+Math.random()*.4})}
 hit3Dust(r,K.ds);hit3Go()}
function hit3Dust(r,n=1){if(document.hidden)return;for(let k=0;k<5+n*2;k++){const a=Math.random()*Math.PI*2;hit3.parts.push({k:'d',col:'#e8d6b0',o:.34,s:r.width*(.08+Math.random()*.07),x:r.left+r.width/2+Math.cos(a)*r.width*.25,y:r.top+r.height*.86+Math.sin(a)*r.height*.06,vx:Math.cos(a)*r.width*(1.2+n*.35),vy:Math.sin(a)*r.width*.4-r.width*.25,g:0,f:.93,r:0,w:0,a:0,l:.32+Math.random()*.2})}hit3Go()}
/* 화면 흔들림: 1 약함 · 2 보통 · 3 강함 */
function hit3Shake(lv){if(hit3Calm())return;const A=[0,2.5,5.5,11][lv],D=[0,150,240,420][lv],n=[0,5,7,11][lv],K=[...Array(n+1)].map((_,i)=>{const k=1-i/n;return{translate:i==n?'0px 0px':`${((i%2?1:-1)*A*k*(.7+Math.random()*.5)).toFixed(1)}px ${((Math.random()-.5)*A*1.5*k).toFixed(1)}px`}});for(const e of[document.getElementById('bd'),document.querySelector('#fx.cine')])try{e?.animate(K,{duration:D,easing:'linear'})}catch(e){}}
/* 순간 멈춤: 연출의 움직임을 아주 잠깐 정지 */
function hit3Stop(el,ms){if(hit3Calm()||!el?.getAnimations)return;const L=el.getAnimations({subtree:true}).filter(a=>a.playState=='running');L.forEach(a=>a.pause());setTimeout(()=>L.forEach(a=>{try{a.play()}catch(e){}}),ms)}
/* 효과음: 음높이가 들리는 "띵" 소리를 빼고, 짧은 잡음과 바로 멎는 울림으로 "톡/탁/우지끈"을 직접 그려서 재생 */
function hit3Syn(sr,kind,P={}){const len=kind=='fx'?HIT3LEN[P.s]||.5:{land:.16,crack:.62,boom:1.15}[kind],n=Math.ceil(sr*len),o=new Float32Array(n),rn=()=>Math.random()*2-1;
 /* 잡음 한 덩이: t0 시작 · tau 사그라드는 시간 · hi/lo 걸러낼 높이(초당) */
 const puff=(t0,tau,lo,hi,v,lo2)=>{let a=0,b=0,h=0,s=Math.floor(t0*sr),N=Math.min(n-s,Math.ceil(tau*9*sr));const kh=1-Math.exp(-6.283*hi/sr);for(let i=0;i<N;i++){const u=i/sr,f=lo2?lo2+(lo-lo2)*Math.exp(-u/tau):lo,k=1-Math.exp(-6.283*f/sr),x=rn();a+=k*(x-a);b+=k*(a-b);h+=kh*(b-h);o[s+i]+=(b-(hi?h:0))*v*Math.exp(-u/tau)*Math.min(1,i/(sr*.0006))}};
 /* 나무 몸통: 두세 번 떨고 멎어서 음으로 들리지 않음 */
 const knock=(t0,f,v,d=1)=>{const s=Math.floor(t0*sr);[[1,1,.0085],[1.57,.7,.006],[2.33,.5,.004],[3.71,.28,.0025]].forEach(([m,a,tau])=>{const ff=f*m*(1+rn()*.05),ph=Math.random()*.6,N=Math.min(n-s,Math.ceil(tau*d*9*sr));for(let i=0;i<N;i++){const u=i/sr;o[s+i]+=Math.sin(6.283*ff*u*(1-u*2)+ph)*a*v*Math.exp(-u/(tau*d))*Math.min(1,i/(sr*.0004))}})};
 const thud=(t0,f1,f2,tau,v)=>{const s=Math.floor(t0*sr);let p=0;for(let i=0;s+i<n&&i<tau*8*sr;i++){const u=i/sr;p+=6.283*(f2+(f1-f2)*Math.exp(-u/(tau*.4)))/sr;o[s+i]+=Math.sin(p)*v*Math.exp(-u/tau)*Math.min(1,i/(sr*.001))}};
 const w=P.w??.5;
 if(kind=='land'){const f=430-w*190;knock(0,f,.42);puff(0,.004,3200,300,1.5);puff(.001,.016+w*.008,900,90,2.4);thud(0,150-w*40,80,.016+w*.01,.34);knock(.034+w*.012,f*1.12,.09,.8);puff(.034+w*.012,.006,1600,200,.5)}
 if(kind=='crack'){const m=P.m||'wood',N={wood:9,stone:14,shell:12,metal:7,soft:0}[m]+Math.round(w*5),hi={wood:3000,stone:1700,shell:5200,metal:4200,soft:900}[m];
  if(m=='soft'){puff(0,.03,900,60,4,250);thud(0,210,70,.045,.8);puff(.05,.05,700,120,1.6)}
  else{knock(0,320-w*130,.5,1.2);puff(0,.006,hi*1.4,400,2);thud(0,140-w*35,55,.05+w*.05,.65);puff(.004,.05+w*.03,1100,120,2.1,350)}
  /* 결이 뜯기는 소리: 아주 짧은 딱딱거림이 몰려서 "우지끈" */
  for(let k=0;k<N;k++){const u=Math.pow(Math.random(),1.6)*(.09+w*.09);puff(u,.0018+Math.random()*.004,hi*(.6+Math.random()*.7),500,(1.7+Math.random())*(1-u*3.5))}
  /* 조각이 판에 떨어지는 소리 */
  const C=m=='soft'?2:3+Math.round(w*4);for(let k=0;k<C;k++){const u=.14+Math.random()*.32,v=.5*(1-u*1.3)*(.5+Math.random()*.6);puff(u,.0035,m=='stone'?1500:2300,400,v*1.6);knock(u,(m=='stone'?300:520)*(1+Math.random()*.6),v*.14,.55)}
  if(m=='metal'){puff(0,.05,5200,1800,1.1);puff(.09,.04,4200,1600,.6)}
  if(P.big){thud(.005,95,34,.16,.8);puff(.01,.16,700,40,2.4,120)}}
 if(kind=='boom'){puff(0,.008,5200,300,2.4);thud(0,120,33,.24,1.1);puff(.004,.1,2600,60,2.4,300);puff(.01,.26,800,30,3.4,90);for(let k=0;k<11;k++){const u=.12+Math.random()*.6;puff(u,.004+Math.random()*.004,1300+Math.random()*1500,300,.9*(1-u))}}
 /* 천천히 차올랐다 빠지는 바람·숨소리: f1→f2로 밝기가 변함 */
 const swell=(t0,dur,f1,f2,hi,v,pk=.35,tr=0)=>{let a=0,b=0,h=0;const s=Math.floor(t0*sr),N=Math.min(n-s,Math.ceil(dur*sr));for(let i=0;i<N;i++){const u=i/N,f=f1*Math.pow(f2/f1,u),k=1-Math.exp(-6.283*f/sr),kh=1-Math.exp(-6.283*hi/sr);a+=k*(rn()-a);b+=k*(a-b);h+=kh*(b-h);const e=u<pk?u/pk:Math.pow(1-(u-pk)/(1-pk),1.6);o[s+i]+=(b-h)*v*e*(tr?.6+.4*Math.sin(6.283*tr*i/sr):1)}};
 const many=(N,t0,t1,f)=>{for(let k=0;k<N;k++)f(t0+Math.random()*(t1-t0),k/N)};
 /* 맑은 소리(방울·동전·반짝임): 짧고 작게 울림 */
 const ring=(t0,f,v,tau,atk=.002,f2)=>{const s=Math.floor(t0*sr);let p=Math.random()*6;for(let i=0;s+i<n&&i<tau*7*sr;i++){const u=i/sr;p+=6.283*(f2?f2+(f-f2)*Math.exp(-u/tau):f)/sr;o[s+i]+=Math.sin(p)*v*Math.exp(-u/tau)*Math.min(1,u/atk)}};
 const buzz=(t0,d,f1,f2,v,hold=1)=>{const s=Math.floor(t0*sr);let p=0,q=0;for(let i=0;s+i<n&&i<d*sr;i++){const u=i/(d*sr);p+=(f1+(f2-f1)*u)/sr;if(i%hold==0)q=(p%1<.5?1:-1)*(.8+rn()*.2);o[s+i]+=q*v*Math.min(1,u*20,(1-u)*12)}};
 if(kind=='fx')({
  virus(){[[0,620,250],[.13,780,300],[.25,540,230],[.4,880,320]].forEach(([t,a,b],k)=>{ring(t,a,.75,.045,.008,b);puff(t+.012,.022,1500,260,1.8,500);buzz(t+.05,.035,900-k*140,300,.13,14)});many(9,0,.5,u=>ring(u,260+Math.random()*260,.22,.012,.003,820));swell(0,.6,380,800,200,1.2,.4,23)},
  glitch(){let t=0;for(let k=0;k<8;k++){const d=.014+Math.random()*.03;buzz(t,d,220+Math.random()*1500,160+Math.random()*900,.34*(1-k*.08),4+(Math.random()*16|0));if(k%3==1)puff(t,.008,5200,900,1.4);t+=d+Math.random()*.018}},
  beep(){[0,.075].forEach(t=>{ring(t,1240,.5,.03,.004);ring(t,2480,.12,.02,.004)})},ding(){[[0,1047],[.17,831]].forEach(([t,f])=>{ring(t,f,.6,.13,.003);ring(t,f*2.76,.14,.05,.002);puff(t,.002,5000,1200,.5)})},
  bell(){[0,.085,.19,.27,.4].forEach((t,k)=>{const v=[1,.7,.9,.55,.35][k],m=1+rn()*.02;[[2380,.5,.075],[3170,.42,.06],[4510,.3,.04],[6080,.18,.025]].forEach(([f,a,q])=>ring(t,f*m,a*v,q,.0012));puff(t,.0022,7000,2400,1.1*v)})},
  coin(){[0,.045,.12,.165].forEach((t,k)=>{const v=1-k*.18,m=1+rn()*.04;[[3850,.4,.03],[5230,.45,.045],[7340,.3,.03],[9100,.14,.018]].forEach(([f,a,q])=>ring(t,f*m,a*v,q,.0008));puff(t,.002,8800,2600,1.3*v)})},
  magic(){[1319,1568,1976,2349,2637,3136,3951].forEach((f,k)=>{const t=k*.042+Math.random()*.012;ring(t,f,.34*(1-k*.07),.075,.006);ring(t,f*2.01,.08,.03,.004)});swell(0,.5,1800,5200,1500,.5,.4)},
  holy(){[[523,.34],[659,.28],[784,.26],[1047,.16]].forEach(([f,a],k)=>{const N=Math.floor(sr*.75);let p=0;for(let i=0;i<N&&i<n;i++){const u=i/N;p+=6.283*f/sr;o[i]+=Math.sin(p)*a*Math.min(1,u*3.2)*Math.pow(1-u,1.4)}});swell(0,.6,900,3400,500,.7,.6)},
  warp(){const N=Math.floor(sr*.42);let p=0;for(let i=0;i<N&&i<n;i++){const u=i/N;p+=6.283*(u<.5?260+1500*u*u*4:1760-1500*(u-.5)*2)/sr;o[i]+=Math.sin(p+Math.sin(6.283*34*i/sr)*.9)*.42*Math.sin(3.14*u)}swell(0,.42,500,3000,300,1.5,.5)},
  croak(){[[0,.15],[.2,.2]].forEach(([t0,d])=>{for(let u=0;u<d;u+=.021){const e=Math.sin(3.14*Math.min(1,(u+.02)/d));ring(t0+u,430,.6*e,.006,.0008,360);ring(t0+u,890,.4*e,.004,.0006);puff(t0+u,.003,1300,350,.9*e)}})},
  rain(){many(46,0,.75,u=>{puff(u,.0025+Math.random()*.003,3200+Math.random()*3000,900,.7+Math.random());});many(8,.05,.7,u=>ring(u,700+Math.random()*600,.14,.01,.002,1500));swell(0,.85,2400,3000,900,.9,.35)},
  whoosh(){swell(0,.34,500,2600,250,3.2,.45)},gust(){swell(0,.8,350,1500,160,3.4,.3,5);swell(.12,.5,900,3000,500,1.4,.4)},flap(){for(let k=0;k<4;k++)swell(k*.085,.09,1700,600,250,2.6*(1-k*.18),.25)},
  slash(){swell(0,.16,2200,7500,1500,2.2,.6);puff(.1,.014,7000,1800,2.4);puff(.12,.05,4200,1400,.9)},
  steel(){puff(0,.004,8000,1500,2.6);[[760,.5],[1290,.36],[2110,.26],[3370,.16]].forEach(([f,a])=>knock(.001,f,a,.9));puff(.004,.03,5200,2200,1.1);puff(.045,.012,4600,2000,.6)},
  zap(){many(26,0,.24,(u,k)=>puff(u,.002+Math.random()*.006,5200+Math.random()*3500,900,(2+Math.random()*2)*(1-u*2.6)));swell(0,.28,2600,900,600,1.1,.05,58);thud(0,170,70,.03,.4)},
  fire(){swell(0,.55,500,1300,120,3.2,.18,9);many(16,.03,.48,u=>puff(u,.002+Math.random()*.003,3000+Math.random()*2500,900,1.6*(1-u)));thud(0,130,60,.05,.35)},
  fuse(){swell(0,.3,4200,6800,2600,1.1,.3,31);many(7,0,.28,u=>puff(u,.0016,6500,2200,1.2))},
  ice(){puff(0,.005,8000,2200,2.4);many(18,.004,.24,u=>puff(u,.0018+Math.random()*.004,8500,2600,(1.9+Math.random())*(1-u*3)));knock(0,520,.22,.7)},
  glass(){puff(0,.004,8800,2400,2.8);many(24,.004,.34,u=>puff(u,.0014+Math.random()*.003,9000,3200,(1.7+Math.random())*(1-u*2.4)))},
  poof(){puff(0,.05,1300,160,3,500);swell(0,.26,1100,500,200,1.7,.12)},gas(){swell(0,.5,2600,3800,1400,1.7,.2)},
  
  rise(){swell(0,.5,260,2600,140,3,.8);puff(.4,.05,5200,1400,.8)},ghost(){const N=Math.floor(sr*.66);let p=0,q=0;for(let i=0;i<N&&i<n;i++){const u=i/N,f=(330+150*Math.sin(3.14*u)-70*u)*(1+.035*Math.sin(6.283*6.5*i/sr));p+=6.283*f/sr;q+=6.283*f*1.503/sr;const e=Math.sin(3.14*Math.pow(u,.8));o[i]+=(Math.sin(p)*.34+Math.sin(q)*.12)*e}swell(0,.62,700,1100,350,1.3,.45,6)},
  
  thump(){thud(0,170,62,.045,.9);puff(0,.02,1700,200,4.4,700);puff(.012,.05,1300,300,.9);knock(0,210,.3)},stone(){thud(0,150,70,.035,.6);puff(0,.01,1900,200,3);many(7,.02,.2,u=>puff(u,.004,1500+Math.random()*900,350,1.5*(1-u*4)))},
  stamp(){thud(0,200,80,.03,.7);puff(0,.007,2600,250,3.2);puff(.006,.028,1000,150,2.4);knock(0,300,.35)},dig(){many(26,0,.2,u=>puff(u,.003+Math.random()*.004,1500+Math.random()*1400,350,1.7*Math.sin(Math.min(1,u*5)*2.9+.2)));puff(.02,.05,700,100,1.6)},
  grow(){swell(0,.3,500,2100,260,2.2,.75);puff(.26,.012,1800,300,1.6)},splash(){puff(0,.02,2600,400,2.4,900);many(12,.02,.34,u=>{puff(u,.006,1500+Math.random()*1700,600,1.3*(1-u*2));thud(u,420+Math.random()*300,760,.008,.1)});swell(0,.3,1900,900,400,1.2,.15)},
  bubble(){many(5,0,.2,u=>thud(u,330+Math.random()*180,720,.011,.34));puff(0,.02,900,250,.8)},pop(){thud(0,460,170,.012,.8);puff(0,.005,3000,400,2.2)},
  paper(){swell(0,.1,2600,6200,1300,1.7,.35);puff(.085,.006,4600,900,2)},scratch(){for(let k=0;k<5;k++)swell(k*.075,.06,3600,5200,2200,1.4,.4)},tick(){puff(0,.0025,4200,900,2.4);knock(0,880,.22,.45)},
  roll(){many(15,0,.5,u=>{puff(u,.003,2300,500,1.8*(1-u));knock(u,560+Math.random()*240,.12*(1-u),.5)})},gallop(){[0,.07,.15,.3,.37,.45].forEach((t,k)=>{puff(t,.01,1000,140,2.6*(k%3==2?1:.7));thud(t,190,90,.018,.42)})},
  engine(){let t=0;for(let k=0;t<.66;k++){const v=Math.min(1,t*6)*Math.min(1,(.7-t)*5);thud(t,210,110,.009,.5*v);puff(t,.007,1100,180,2.2*v);t+=.036-.012*Math.min(1,t*2.2)}},train(){[0,.09,.28,.37,.56,.65].forEach(t=>{puff(t,.014,1200,200,2.6);knock(t,300,.24)});swell(0,.85,420,1300,130,2.4,.6)},
  boom(){puff(0,.008,5200,300,2);thud(0,130,40,.16,.9);puff(.004,.16,1600,60,3,160);many(6,.08,.4,u=>puff(u,.004,1500,300,.8))},alarm(){[0,.17].forEach((t,k)=>{thud(t,190,95,.04,k?.75:1);puff(t,.018,1700,220,4.2);knock(t,330,.3)})}
 }[P.s]||(()=>puff(0,.01,1500,200,2)))();
 /* 폰 스피커에서 안 들리는 낮은 울림은 줄임 */{const f=kind=='boom'?150:kind=='crack'?240:260,k=1-Math.exp(-6.283*f/sr),m=kind=='boom'?.8:.85;let a=0,b=0;for(let i=0;i<n;i++){a+=k*(o[i]-a);b+=k*(a-b);o[i]=(o[i]-b*m)*1.4}}
 let pk=0;for(let i=0;i<n;i++){o[i]=Math.tanh(o[i]*1.15);pk=Math.max(pk,Math.abs(o[i]))}const G=kind=='fx'?HIT3VOL[P.s]||.5:{land:.5,crack:.78,boom:.95}[kind]/(pk||1),fe=sr*.02;for(let i=0;i<n;i++)o[i]*=G*Math.min(1,(n-i)/fe);return o}
const HIT3LEN={gust:.85,flap:.42,fire:.6,fuse:.34,glass:.4,gas:.55,rise:.62,ghost:.7,roll:.56,gallop:.68,alarm:.4,engine:.75,train:.9,virus:.72,glitch:.42,beep:.24,ding:.85,bell:.8,magic:.72,holy:.8,warp:.5,croak:.46,rain:.9,coin:.42,boom:.75,whoosh:.4,paper:.16,tick:.08,pop:.16,stamp:.32,slash:.36,thump:.4,splash:.45},HIT3VOL={virus:.5,glitch:.34,beep:.26,ding:.36,holy:.32,warp:.4,croak:.5,rain:.36,boom:.9,thump:.7,stamp:.66,stone:.62,steel:.6,slash:.55,zap:.52,fire:.5,glass:.5,ice:.48,train:.6,gallop:.55,alarm:.62,dig:.5,whoosh:.42,gust:.45,rise:.42,magic:.24,ghost:.36,gas:.28,poof:.36,coin:.32,bell:.36,paper:.3,scratch:.26,tick:.26,fuse:.28,pop:.4,bubble:.36,flap:.36,roll:.4};
const HIT3MAT={O:'stone',C:'wood',R:'stone',E:'shell',V:'metal',F:'soft',A:'soft'},HIT3WT={P:.1,Z:.1,G:.2,O:.05,A:.2,F:.4,N:.45,H:.45,B:.35,S:.4,M:.45,Y:.45,C:.5,R:.8,X:.7,V:.8,U:.6,E:.6,Q:.75,K:1};
function hit3Play(kind,key,P,v=1){const c=sfxCtx();if(!c||c.state!='running')return;const id=kind+key,L=hit3.bufs[id]=hit3.bufs[id]||[];if(L.length<3){const d=hit3Syn(c.sampleRate,kind,P),b=c.createBuffer(1,d.length,c.sampleRate);b.getChannelData(0).set(d);L.push(b)}
 const s=c.createBufferSource(),g=c.createGain();s.buffer=L[L.length<3?L.length-1:Math.random()*3|0];s.playbackRate.value=.95+Math.random()*.1;g.gain.value=v;s.connect(g);g.connect(SFX.o);s.start()}
function hit3Snd(kind,lv=1,t='P'){try{const n=Date.now(),k=(t=='JK'||t=='DK')?'K':(t||'P')[0],w=HIT3WT[k]??.3;if(kind=='land')return hit3Play('land',k,{w},.8);if(n-hit3.snd<70)return;hit3.snd=n;if(kind=='boom')return hit3Play('boom','',{});hit3Play('crack',k,{w,m:HIT3MAT[k],big:k=='K'},.8+Math.min(lv,3)*.06)}catch(e){}}
/* 새 상태가 들어오기 직전: 잡힌 기물·폭발·끝난 이유를 기억 */
function hit3Pre(S){hit3.cap=hit3.kg=null;try{if(!G||G.id!=S.id||scr!='game'||document.hidden)return;const m=S.lm;
 if(m&&m.x&&!(m.h&&m.c!=me)&&!(G.lm&&G.lm.f==m.f&&G.lm.t==m.t&&G.ply==S.ply)){const v=G.b[m.t],n=S.b[m.t];if(v&&v.c!=m.c&&!(n&&n.c==v.c))hit3.cap={i:m.t,t:v.t,c:v.c,src:pim(v)}}
 if(S.boom?.length&&S.boom+''!=(G.boom||'')+''){const L=S.boom.map(i=>G.b[i]&&!S.b[i]&&i!=hit3.cap?.i?[i,pim(G.b[i]),G.b[i].c,G.b[i].t]:null).filter(Boolean);setTimeout(()=>{hit3Snd('boom');hit3Shake(3);for(const[i,src,c,t]of L){const r=hit3Cell(i);r&&hit3Burst(r,src,c,1,0,0,t)}},330)}
 if(S.phase=='end'&&G.phase!='end'){const w=/^(백|흑) 승리/.exec(S.win||''),l=w&&(w[1]=='백'?'b':'w');if(l){const dead=!S.b.some(p=>p&&p.c==l&&p.t=='K'),i=(dead?G:S).b.findIndex(p=>p&&p.c==l&&p.t=='K');if(i>=0&&(dead||/체크메이트/.test(S.win))){const src=pim((dead?G:S).b[i]),kg=dead&&hit3.cap?.i==i&&m.f!=null&&m.f!=i&&S.b[i]?{i,f:m.f}:null;hit3.kg=kg;setTimeout(()=>{const w=fxEnd-Date.now()+60,go=()=>hit3King(i,src,l,dead,kg);w<=60&&kg?go():setTimeout(go,Math.max(kg?0:480,w))},0)}}}}catch(e){}}
const hit3Cell=i=>document.querySelector(`#bd>div[onclick="tap(${i})"]`)?.getBoundingClientRect();
/* 이동: 살짝 들렸다가 "탁" 놓임. 잡으면 닿는 순간 멈칫했다가 부서짐 */
function hit3Move(tc,img,dx,dy,big){const cap=hit3.cap,cw=tc.clientWidth;hit3.cap=null;if(cap&&hit3.kg?.i==cap.i)return;let gv=null;if(cap){gv=document.createElement('img');gv.src=cap.src;gv.alt='';gv.className='hit3v';tc.insertBefore(gv,img)}
 const lv=cap?hit3Lv(cap.t):0,D=230,h=-cw*(big?.55:.22);img.style.zIndex=6;tc.style.zIndex=5;
 img.animate([{transform:`translate(${dx}px,${dy}px)`,easing:'cubic-bezier(.3,0,.4,1)'},{offset:.55,transform:`translate(${dx*.36}px,${dy*.36+h}px) scale(1.12)`,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'none'}],{duration:D});
 const hid=()=>Date.now()<fxEnd-90,stop=cap&&!hit3Calm()?[0,0,22,34][lv]:0;
 setTimeout(()=>{const r=tc.isConnected?tc.getBoundingClientRect():null,cover=hid();if(cap){if(stop&&r)img.animate([{filter:'brightness(1.9)'},{filter:'brightness(1.4)'}],{duration:stop});setTimeout(()=>{gv?.remove();hit3Snd('break',lv,cap.t);if(r&&!cover){const k=Math.hypot(dx,dy)||1;hit3Burst(r,cap.src,cap.c,lv,-dx/k*.8,-dy/k*.8,cap.t);hit3Shake(lv)}},stop)}else{hit3Snd('land',lv,G?.lm?.pt);if(r&&!cover)hit3Dust(r)}
  setTimeout(()=>{img.style.zIndex='';tc.style.zIndex=''},stop+40)},D-12)}
/* 증강 연출: 사라지는 기물 그림을 찾아 그 순간에 맞춰 조각·흔들림·소리 */
const HIT3GONE=/(^|\s)(hmgone|vic|zv|sdvic|gkvic|wxvic|cmvic|twgone|wcgone)(\s|$)/;
function hit3Scene(el){imp4Scan(el);try{if(document.hidden)return;const root=el.firstElementChild,V=[...el.querySelectorAll('img')].filter(i=>HIT3GONE.test(i.className)&&!/stay/.test(i.className)).slice(0,24);let stops=0;const n=V.length;
 V.forEach((im,k)=>{const st=getComputedStyle(im),d=Math.max(...(st.animationDelay||'0s').split(',').map(v=>parseFloat(v)*1000||0));setTimeout(()=>{if(el.firstElementChild!==root||!im.isConnected)return;const cell=im.parentElement.getBoundingClientRect(),m=/p3_([wb])([a-z]+?)[af]?\.webp/.exec(im.src),T=(m?.[2]||'p').toUpperCase(),lv=n>=4?(k==0?3:1):Math.max(1,hit3Lv(T[0]));
  if(!cell.width)return;const src=im.getAttribute('src');im.style.visibility='hidden';const ty=m?T:hit3Px(im.src);if(ty[0]=='K'||ty=='JK'||ty=='DK')hit3.kd=Date.now();hit3Snd('break',lv,ty);hit3Shake(lv);if(lv>1&&stops<2){stops++;hit3Stop(el,lv>2?40:26)}hit3Burst(cell,src,m?.[1]||'w',Math.min(lv,n>8?1:3),0,0,ty)},d+90)})}catch(e){}}
/* 킹이 쓰러질 때: 그 칸으로 확대. 기물에 잡혔으면 확대된 화면에서 잡는 순간까지 보여 주고, 킹만 부서짐 */
function hit3King(i,src,c,dead,kg){try{const bd=document.getElementById('bd'),r=hit3Cell(i);if(!bd||!r||scr!='game'||G?.phase!='end'||document.hidden||document.querySelector('.hit3k')||dead&&Date.now()-hit3.kd<7000)return;const B=bd.getBoundingClientRect(),w=document.createElement('div'),cl=bd.cloneNode(true);w.className='hit3k';cl.querySelectorAll('[onclick]').forEach(e=>e.removeAttribute('onclick'));
 const n=[...bd.children].findIndex(e=>e.getAttribute('onclick')==`tap(${i})`),cell=cl.children[n],ox=r.left-B.left+r.width/2,oy=r.top-B.top+r.height/2;cl.style.cssText=`position:absolute;margin:0;left:${B.left}px;top:${B.top}px;width:${B.width}px;height:${B.height}px;transform-origin:${ox}px ${oy}px`;w.append(cl);document.body.append(w);bd.style.visibility='hidden';
 const show=()=>{const e=document.getElementById('bd');if(e)e.style.visibility=''},off=()=>{show();w.remove()};w.onclick=off;setTimeout(off,2600);
 const here=[...cell.querySelectorAll('img')].filter(e=>!/gh|drk|hit3v/.test(e.className));let k=dead?null:here[0];if(!k){k=document.createElement('img');k.src=src;k.alt='';k.className='hit3v';cell.prepend(k)}cell.style.zIndex=8;
 const at=kg&&here[0],fr=kg&&hit3Cell(kg.f),hitAt=at?600:dead?600:830;if(dead&&!at)here.forEach(e=>e.style.visibility='hidden');
 const tx=innerWidth/2-(B.left+ox),ty=innerHeight*.42-(B.top+oy),calm=hit3Calm();cl.animate([{transform:'none'},{transform:calm?'none':`translate(${tx}px,${ty}px) scale(2.1)`}],{duration:340,easing:'cubic-bezier(.2,.8,.2,1)',fill:'forwards'});
 if(at&&fr){const dx=fr.left-r.left,dy=fr.top-r.top,s=`translate(${dx}px,${dy}px)`;at.style.zIndex=6;at.animate([{transform:s},{offset:.6,transform:s,easing:'cubic-bezier(.3,0,.5,1)'},{offset:.8,transform:`translate(${dx*.4}px,${dy*.4-r.height*.4}px) scale(1.15)`,easing:'cubic-bezier(.5,0,.9,.6)'},{transform:'none'}],{duration:hitAt})}
 k.style.transformOrigin='50% 88%';if(!dead)setTimeout(()=>w.isConnected&&k.animate([{transform:'none'},{transform:'rotate(-7deg)',offset:.3},{transform:'rotate(84deg)',easing:'cubic-bezier(.6,0,1,.6)'}],{duration:400,fill:'forwards'}),420);
 setTimeout(()=>{if(!w.isConnected)return;const q=cell.getBoundingClientRect();hit3Snd('break',3,'K');if(!calm)cl.animate([{translate:'0 0'},{translate:'-9px 5px'},{translate:'8px -6px'},{translate:'-5px 3px'},{translate:'3px -2px'},{translate:'0 0'}],{duration:360});k.style.visibility='hidden';if(!at)here.forEach(e=>e!=k&&(e.style.visibility=''));hit3Burst(q,src,c,3,0,0,/jk\./.test(src)?'JK':'K')},hitAt);
 setTimeout(()=>{if(!w.isConnected)return;show();w.animate([{opacity:1},{opacity:0}],{duration:300,fill:'forwards'});setTimeout(off,310)},1700)}catch(e){document.getElementById('bd')?.style.removeProperty('visibility')}}
