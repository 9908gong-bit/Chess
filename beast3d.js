;(()=>{ // 3D 용: 청룡(청람)과 별의 용(별의 창조자). WebGL로 그려서 연출 캔버스에 붙임. 밖으로는 window.DRG3만 내보냄. 안 되는 폰은 null을 돌려줘서 예전 그림을 씀
const MESH=()=>window.DRG3M||{};
const VS=`attribute vec3 aP;attribute vec3 aN;attribute vec3 aU;uniform mat4 uM;uniform float uZ;varying vec3 vN,vU,vO,vW;
void main(){vec4 w=uM*vec4(aP,1.);vW=w.xyz;vN=mat3(uM[0].xyz,uM[1].xyz,uM[2].xyz)*aN;vU=aU;vO=aP;float f=15./(15.-w.z);gl_Position=vec4(w.xy*f/uZ,-w.z/14.,1.);}`;
const FS=`precision highp float;varying vec3 vN,vU,vO,vW;uniform float uT,uB,uC,uG;uniform vec2 uS;uniform float uH;uniform vec4 uK;
float h2(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.55+ns(p*2.1+7.)*.28+ns(p*4.3+3.)*.17;}
vec3 scl(vec2 p){float r=floor(p.y);vec3 o=vec3(1.,0.,0.);for(int k=0;k<2;k++){float q=r+1.-float(k);float x=p.x+.5*mod(q,2.);vec2 c=vec2(x-floor(x)-.5,p.y-q);float d=length(c*vec2(1.12,.86));if(d<.62&&c.y<=0.02||k==1){o=vec3(clamp(d/.62,0.,1.),c.x,c.y);break;}}return o;}
void main(){if(vW.z<0.){vec2 q=(vW.xy-uK.xy)/uK.zw;if(dot(q,q)<1.)discard;}vec3 N=normalize(vN);if(!gl_FrontFacing&&uB>.5)N=-N;if(N.z<0.&&uB>1.5)N=-N;float m=floor(vU.z+.5);vec3 L=normalize(vec3(-.45,.78,.62)),H=normalize(L+vec3(0,0,1));vec3 c;float sp=.35,gl=36.,em=0.,rimk=1.;float al=1.;
 vec2 st=vW.xy+uS;
 if(uC>2.5){ // 주작: 불타는 깃털
  if(m<.5){vec3 s;float up;if(uB>.5&&uB<1.5){up=abs(vU.x);s=scl(vec2(vU.x*3.4,vU.y));}else{up=clamp(.8-vO.y*2.,0.,2.);s=scl(vec2(atan(vO.z,vO.y+.05)*3.2,-vO.x*13.));}
   float e=smoothstep(.55,1.,s.x);c=mix(vec3(.62,.03,.02),vec3(.95,.30,.04),smoothstep(.85,.0,up)*(uB>.5?1.:.45)+.18*e);c=mix(c,vec3(1.,.62,.16),smoothstep(.80,1.,s.x)*.45);c*=mix(1.12,.72,smoothstep(.2,.75,s.x)*(1.-e));N=normalize(N+vec3(s.y*.5,s.z*.35,0.)*.8);sp=.25;em=.28;}
  else if(m<1.5){c=mix(vec3(1.,.62,.12),vec3(1.,.90,.52),clamp(vO.y*2.+.6,0.,1.));sp=1.1;}
  else if(m<2.5){c=vec3(.05,.0,.0);sp=.2;}
  else if(m<3.5){c=vec3(.22,.08,.06);sp=1.;}else if(m<4.5)c=vec3(.45,.05,.05);
  else{float k=floor((vU.x+2.)/4.),x=vU.x-k*4.,v=vU.y,ax=abs(x);float bb=.5+.5*sin((v*46.-ax*7.)*1.4);vec3 a,b,d;
   if(k<.5){a=vec3(.42,.0,.04);b=vec3(.96,.22,.02);d=vec3(1.,.72,.14);}else if(k<1.5){a=vec3(.34,.0,.04);b=vec3(.74,.06,.03);d=vec3(1.,.62,.13);}else if(k<2.5){a=vec3(.62,.03,.03);b=vec3(1.,.30,.03);d=vec3(1.,.66,.14);}else if(k<3.5){a=vec3(.95,.20,.03);b=vec3(1.,.50,.06);d=vec3(1.,.88,.45);}else{a=vec3(.72,.08,.02);b=vec3(.98,.42,.05);d=vec3(1.,.82,.34);}
   c=mix(a,b,smoothstep(.05,.62,v));c=mix(c,d,smoothstep(.60,.98,v));c*=.86+.18*bb;c=mix(c,d,smoothstep(.70,1.,ax)*(k>.5&&k<1.5?.75*smoothstep(.45,.9,v):.35));c*=1.-.30*smoothstep(.55,.95,x)*(1.-v);c=mix(c,vec3(1.,.80,.40),smoothstep(.09,.0,ax)*.55);
   if(k>1.5&&k<2.5){vec2 q=vec2(x*.72,(v-.875)*7.);float e=length(q);c=mix(c,vec3(1.,.42,.05),smoothstep(.85,.60,e));c=mix(c,vec3(1.,.86,.40),smoothstep(.60,.52,e));c=mix(c,vec3(.86,.10,.03),smoothstep(.47,.40,e));c=mix(c,vec3(.24,.0,.06),smoothstep(.28,.18,e));c*=.88+.16*bb;}
   em=.38+.42*smoothstep(.45,1.,v);sp=.18;
   float n=fb(vec2(x*2.2+k*5.+floor(vU.x)*0.,v*7.-uT*4.2)+vW.xy*1.3);float bn=k>.5&&k<1.5?0.:smoothstep(k>1.5&&k<2.5?.975:.70,1.02,v+(ax*.10));if(n<bn*.86)discard;al=1.-bn*.25;float fl=smoothstep(.20,.0,n-bn*.86)*bn;c=mix(c,vec3(1.,.42,.05)*1.25,fl*.9);em=min(1.,em+fl*.5);}
  if(uB<.5&&(m<.5||(m>1.5&&m<2.5))&&vO.x>-.2&&vO.x<.45&&vO.y>-.1){vec2 q=vec2(vO.x-.185,vO.y-.058);q=vec2(q.x*.94-q.y*.34,q.y*.94+q.x*.34);
   float x=q.x/.165,w=max(0.,1.-x*x);w=pow(w,.8);float a=q.y>0.?.034:.044,d=abs(q.y)/max(a*w,.0004);
   float x2=(q.x+.035)/.255,w2=max(0.,1.-x2*x2),d2=abs(q.y)/max(.078*w2,.0004);float b=1.-smoothstep(.82,1.05,d2),k=1.-smoothstep(.84,1.02,d);
   c=mix(c,vec3(.045,.0,.005),b);sp*=1.-b;em*=1.-b;c=mix(c,mix(vec3(1.,.36,.25),vec3(1.,.04,.02),smoothstep(.0,.6,d)),k);if(k>.5){em=1.3;sp=0.;N=normalize(vN);}}
 }else if(uC>1.5){ // 현무 뱀: 검푸른 비늘, 청록 무늬, 밝은 배
  if(m<.5){float up;vec3 s;float hv=0.;if(uB>.5){up=abs(vU.x);s=scl(vec2(vU.x*4.6,vU.y*1.1));}else{hv=1.;up=clamp(.75-vO.y*2.1+.10*abs(vO.z),0.,2.);s=scl(vec2(atan(vO.z,vO.y+.05)*3.4,-vO.x*12.));}
   vec2 q=uB>.5?vec2(vU.x*1.5,vU.y*.21):vO.xz*2.6;float pt=smoothstep(.42,.60,fb(q+3.));c=mix(vec3(.085,.15,.165),vec3(.08,.38,.34),pt);c=mix(c,vec3(.17,.55,.48),smoothstep(.55,1.1,up)*.75);
   float e=smoothstep(.68,1.,s.x);c*=mix(1.25,.42,e);c+=vec3(.20,.85,.70)*smoothstep(.80,.97,s.x)*(1.-smoothstep(.97,1.,s.x))*.22*pt;c+=vec3(.25,.8,.7)*smoothstep(.45,.0,s.x)*.07;N=normalize(N+vec3(s.y*.6,s.z*.4,0.)*(hv<.5?1.:.45));sp=.85;gl=24.;
   if(uB>.5&&up>1.08){float b=fract(vU.y*.55);float k=smoothstep(1.08,1.16,up);c=mix(c,mix(vec3(.62,.86,.72),vec3(.24,.46,.40),smoothstep(.70,1.,b)),k);N=normalize(vN);sp=.35;}
   else if(hv>.5&&vO.y<-.24)c=mix(c,vec3(.58,.82,.70),smoothstep(-.24,-.34,vO.y));}
  else if(m<1.5){float l=length(vO);c=mix(vec3(.07,.26,.25),vec3(.50,.95,.80),smoothstep(.45,1.35,l))*(.84+.2*sin(l*50.));sp=.9;em=.10;}
  else if(m<2.5){vec2 q=vec2(vO.x-.74,vO.y-.135);float d=length(q*vec2(.8,1.2));c=mix(vec3(.85,1.,.95),vec3(.10,.95,.78),smoothstep(.0,.07,d));if(abs(q.x)<.013*(1.-abs(q.y)*13.)+.003)c=vec3(.0,.10,.09);c*=1.-smoothstep(.016,.055,q.y)*.7;em=1.05;sp=1.3;gl=80.;}
  else if(m<3.5){c=vec3(.95,1.,.94);sp=.8;}else if(m<4.5){c=vec3(.42,.08,.20);sp=.6;em=.1;}
  else if(m>8.5){ // 거북 등딱지: 육각 판, 나이테, 이끼
   vec2 p=vU.xy*2.15;vec2 r2=vec2(1.,1.732),a1=mod(p,r2)-r2*.5,b1=mod(p-r2*.5,r2)-r2*.5,g=dot(a1,a1)<dot(b1,b1)?a1:b1;vec2 id=p-g,ag=abs(g);float hx=max(ag.x,dot(ag,vec2(.5,.866)))*2.;float rm=length(vU.xy*vec2(.80,1.));
   float v=vU.z>9.5?0.:1.;float rg=.5+.5*sin(hx*24.);c=mix(vec3(.10,.27,.24),vec3(.17,.46,.37),h2(id+3.));c*=.72+.34*(1.-hx)+.12*rg;float ed=smoothstep(.84,.98,hx);c=mix(c,vec3(.02,.06,.07),ed);N=normalize(N+vec3(g.x,g.y*.6,0.)*.9*(1.-ed));
   float gl2=smoothstep(.80,.90,hx)*(1.-smoothstep(.90,.99,hx));c+=vec3(.25,.95,.75)*gl2*.35;em=gl2*.35;
   if(rm>.86){float an=atan(vU.y,vU.x*.8),q=fract(an*3.82);c=mix(vec3(.12,.34,.29),vec3(.42,.78,.60),smoothstep(.86,1.,rm));c*=mix(.35,1.,smoothstep(.0,.08,q)*smoothstep(1.,.92,q));em=0.;}
   float ms=smoothstep(.55,.72,fb(vU.xy*3.+11.));c=mix(c,vec3(.20,.42,.16),ms*.55*(1.-em*2.));sp=.75;gl=22.;
   if(v<.5){c=mix(vec3(.62,.72,.50),vec3(.40,.50,.34),smoothstep(.7,1.,hx));sp=.3;em=0.;}}
  else{c=mix(vec3(.05,.30,.27),vec3(.42,.98,.80),smoothstep(.1,1.,vU.y))*(.9+.12*sin(vU.y*24.));em=.30;al=.90;sp=.4;}
  if(uH>0.){float g=dot(c,vec3(.33));c=mix(c,vec3(.74,.88,.80)*(.62+g*1.5),uH);al*=mix(1.,.80,uH);em*=1.-uH*.7;}
 }else if(uC<.5){ // 청룡
  if(m<.5){float up;vec3 s;if(uB>.5&&uB<1.5){up=vU.x;s=scl(vec2(vU.x*4.6,vU.y));}else if(uB>.2){up=clamp(.35-vO.y*.75,0.,1.02);s=scl(vec2(atan(vO.z-.12,vO.x)*3.,-vO.y*11.));}else{up=clamp(.92-vO.y*1.5+.12*abs(vO.z),0.,2.);s=scl(vec2(atan(vO.z,vO.y+.04)*3.2,-vO.x*11.));}
   up=abs(up);vec3 bk=vec3(.03,.17,.52),sd=vec3(.05,.46,.86),lo=vec3(.42,.93,.95);c=mix(bk,sd,smoothstep(.05,.62,up));c=mix(c,lo,smoothstep(.62,1.05,up));
   float e=smoothstep(.70,1.,s.x);c*=mix(1.22,.50,e);c+=vec3(.25,.75,.85)*smoothstep(.45,.0,s.x)*.16;N=normalize(N+vec3(s.y*.55,s.z*.35,0.)*(uB>.5?1.:.5));
   if(uB>.5&&uB<1.5&&up>1.18){float b=fract(vU.y*.55);c=mix(vec3(.99,.93,.72),vec3(.80,.66,.40),smoothstep(.72,1.,b));N=normalize(vN);sp=.2;}else if(uB<.2&&vO.y<-.28)c=mix(c,vec3(.95,.93,.76),smoothstep(-.28,-.42,vO.y));sp=.75;gl=26.;}
  else if(m<1.5){float r=.5+.5*sin(length(vO)*46.);c=mix(vec3(.93,.72,.30),vec3(1.,.93,.66),clamp(length(vO)*.55-.1,0.,1.))*(.86+.18*r);sp=.7;}
  else if(m<2.5){vec2 q=vec2(vO.x-.83,vO.y-.165);float d=length(q*vec2(1.,1.1));c=mix(vec3(1.,.80,.12),vec3(1.,.35,.04),smoothstep(.02,.08,d));if(abs(q.x)<.015*(1.-abs(q.y)*13.)+.003&&abs(q.y)<.06)c=vec3(.02);c*=1.-smoothstep(.012,.05,q.y)*.75;em=.75;sp=1.4;gl=90.;}
  else if(m<3.5){c=vec3(1.,.98,.9);sp=.6;}else if(m<4.5){c=vec3(.62,.07,.12);sp=.5;}
  else if(m<5.5){c=mix(vec3(.10,.55,.82),vec3(.85,1.,.95),clamp(length(vO.xz)*.95-.35,0.,1.));}
  else if(m<7.5){c=mix(vec3(.10,.62,.86),vec3(.93,1.,.98),smoothstep(.0,.75,vU.y));c*=.82+.3*sin(vU.x*9.+vU.y*3.);sp=.35;em=.12;} // 갈기
  else if(m<8.5){c=mix(vec3(.12,.55,.88),vec3(.95,1.,1.),smoothstep(.1,.95,vU.y));em=.15;sp=.4;} // 등지느러미
  else{c=mix(vec3(1.,.86,.45),vec3(1.,1.,.9),vU.y);em=.2;} // 수염
 }else{ // 별의 용: 몸 안에 은하가 흐름
  float a=fb(st*.85+vec2(uT*.10,-uT*.05)),b=fb(st*1.7-vec2(uT*.07,uT*.09)+9.);vec3 neb=mix(vec3(.035,.03,.13),vec3(.13,.10,.52),smoothstep(.32,.66,a));neb=mix(neb,vec3(.56,.16,.74),smoothstep(.50,.76,b)*.85);neb=mix(neb,vec3(.10,.50,.95),smoothstep(.54,.78,a*b*1.9)*.75);neb+=vec3(1.,.55,.62)*pow(max(0.,b-.60)*3.2,2.)*.8;
  float star=0.;for(int k=0;k<2;k++){vec2 g=st*(k==0?5.5:10.5)+float(k)*31.;vec2 i=floor(g),f=fract(g)-.5;float r=h2(i);vec2 o=(vec2(h2(i+3.),h2(i+8.))-.5)*.7;float d=length(f-o);if(r>.52)star+=smoothstep(.13*r,.0,d)*(.55+.45*sin(uT*4.+r*40.))*(k==0?1.35:.8);}
  if(m<.5){vec3 s;float up;if(uB>.5&&uB<1.5){s=scl(vec2(vU.x*4.2,vU.y));up=abs(vU.x);}else{s=uB>.2?scl(vec2(atan(vO.z-.12,vO.x)*3.,-vO.y*11.)):scl(vec2(atan(vO.z,vO.y+.04)*3.,-vO.x*11.));up=clamp(.9-vO.y*1.6,0.,2.);}
   float e=smoothstep(.66,1.,s.x);c=neb*mix(1.25,.45,e)+vec3(.20,.22,.62)*smoothstep(.93,1.,s.x)*.55;c+=star*vec3(.85,.93,1.);N=normalize(N+vec3(s.y*.5,s.z*.35,0.)*(uB>.5?1.:.5));em=.72;sp=.8;gl=22.;rimk=2.1;
   if(uB>.5&&uB<1.5&&up>1.12){float q=fract(vU.y*.5);float w=.5+.5*sin(uT*3.-vU.y*.35);c=mix(vec3(.24,.14,.50),mix(vec3(.35,.75,1.),vec3(1.,.50,.78),w)*1.25,smoothstep(.70,.98,q)*.95);N=normalize(vN);}}
  else if(m<2.5&&m>1.5){c=vec3(1.,.86,.42);em=1.3;}
  else if(m<3.5&&m>2.5){c=vec3(.93,.92,1.);sp=.6;}else if(m<4.5&&m>3.5){c=vec3(.45,.10,.55);em=.4;}
  else if(m<6.5){float r=uB>1.5?.5:.5+.5*sin(length(vO)*38.);c=mix(vec3(.30,.17,.15),vec3(.86,.58,.38),clamp(N.y*.5+.5,0.,1.))*(.82+.22*r);sp=1.25;gl=30.;rimk=1.5;} // 청동 갑·뿔
  else if(m<7.5){c=mix(mix(vec3(.10,.35,1.),vec3(.62,.24,1.),.5+.5*sin(vU.x*7.)),vec3(.78,.95,1.),smoothstep(.2,1.,vU.y));em=.85;al=1.-smoothstep(.55,1.,vU.y)*.75;} // 빛 갈기
  else if(m<8.5){c=mix(vec3(.24,.14,.14),vec3(.92,.62,.42),vU.y);sp=1.2;}
  else{ // 날개 막
   c=neb*1.15+star*vec3(1.);float ed=smoothstep(.80,1.,vU.y);c=mix(c,vec3(.55,.70,1.),ed*.8);c+=vec3(.45,.20,.75)*(1.-vU.y)*.22;em=.85;sp=.25;al=.93;rimk=.6;}
 }
 float df=max(0.,dot(N,L)),hm=.5+.5*N.y,rm=pow(1.-clamp(abs(N.z),0.,1.),2.4);vec3 amb=uC>2.5?mix(vec3(.42,.18,.16),vec3(.95,.72,.55),hm):uC>1.5?mix(vec3(.16,.30,.30),vec3(.60,.86,.80),hm):uC<.5?mix(vec3(.20,.30,.48),vec3(.62,.80,.98),hm):mix(vec3(.22,.14,.42),vec3(.46,.48,.86),hm);
 vec3 o=c*(amb*.72+vec3(1.,.96,.88)*df*.92)*(1.-em*.55)+c*em;o+=vec3(1.)*pow(max(0.,dot(N,H)),gl)*sp*.75;o+=(uC>2.5?vec3(1.,.50,.12):uC>1.5?vec3(.30,.95,.78):uC<.5?vec3(.45,.95,1.):vec3(.42,.52,1.))*rm*.62*rimk;
 float fg=clamp((-vW.z-.4)*.16,0.,.45);o=mix(o,uC>2.5?vec3(.22,.02,.02):uC>1.5?vec3(.01,.10,.10):uC<.5?vec3(.03,.12,.30):vec3(.05,.03,.16),fg);al*=uG;gl_FragColor=vec4(min(o,1.)*al,al);}`;
let gl=null,cv=null,dead=false,pr,U={},A={},bufs={},dyn;
const b64=(s,T)=>{const b=atob(s),u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return new T(u.buffer)};
function boot(){if(gl)return true;if(dead)return false;try{cv=document.createElement('canvas');cv.width=cv.height=960;gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,preserveDrawingBuffer:false});if(!gl)throw 0;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();gl=null;dead=true});const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(o));return o};
  pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,FS));gl.linkProgram(pr);if(!gl.getProgramParameter(pr,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(pr));gl.useProgram(pr);
  for(const k of['uM','uZ','uT','uB','uC','uG','uS','uH','uK'])U[k]=gl.getUniformLocation(pr,k);for(const k of['aP','aN','aU']){A[k]=gl.getAttribLocation(pr,k);gl.enableVertexAttribArray(A[k])}
  dyn={v:gl.createBuffer(),e:gl.createBuffer()};gl.enable(gl.DEPTH_TEST);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);return true}catch(e){console.warn('3D 용',e);gl=null;dead=true;return false}}
/* 모델은 따로 받은 파일(beast_*.js)이 window.DRG3M에 넣어 둔 것을 처음 쓸 때 올림 */
function load(k){if(bufs[k])return true;const m=MESH()[k];if(!m)return false;const p=b64(m.p,Int16Array),o=b64(m.o,Int8Array),ix=b64(m.i,Uint16Array),N=m.n*(m.h?2:1),F=new Float32Array(N*9),I=new Uint16Array(ix.length*(m.h?2:1));
   for(let i=0;i<N;i++){const j=i%m.n,z=i<m.n?1:-1;F.set([p[j*3]/32767*m.s,p[j*3+1]/32767*m.s,p[j*3+2]/32767*m.s*z,o[j*4]/127,o[j*4+1]/127,o[j*4+2]/127*z,0,0,o[j*4+3]],i*9)}
   I.set(ix);if(m.h)for(let i=0;i<ix.length;i+=3){I[ix.length+i]=ix[i]+m.n;I[ix.length+i+1]=ix[i+2]+m.n;I[ix.length+i+2]=ix[i+1]+m.n}
   const v=gl.createBuffer(),e=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,F,gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,I,gl.STATIC_DRAW);bufs[k]={v,e,n:I.length};return true}
const NEED=[['ah','aj','al'],['ch','cj','al'],['sh','sj','th'],['ph','pf']];
/* 벡터 */
const ad=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],sb=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],dt=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],nm=a=>{const l=Math.hypot(...a)||1;return[a[0]/l,a[1]/l,a[2]/l]},ml=(a,k)=>[a[0]*k,a[1]*k,a[2]*k];
const mix=(a,b,k)=>a+(b-a)*k,sat=v=>Math.max(0,Math.min(1,v)),ss=(a,b,v)=>{v=sat((v-a)/(b-a));return v*v*(3-2*v)};
let P=[],I=[];const vx=(p,n,u,v,m)=>{P.push(p[0],p[1],p[2],n[0],n[1],n[2],u,v,m);return P.length/9-1};
/* 끝이 가늘어지는 가닥(갈기·수염·가시·날개뼈) */
function strand(L,R,m,id=0,sd=5,flat=1,side=null){const n=L.length;let pr=null;for(let i=0;i<n;i++){const t=nm(sb(L[Math.min(n-1,i+1)],L[Math.max(0,i-1)]));let a=side?nm(ad(side,t,-dt(side,t))):nm(cr(t,Math.abs(t[1])<.9?[0,1,0]:[1,0,0]));const b=cr(t,a),r=typeof R=='function'?R(i/(n-1)):R[i],row=[];for(let k=0;k<sd;k++){const w=k/sd*6.283,c=Math.cos(w),s=Math.sin(w);row.push(vx(ad(ad(L[i],a,c*r),b,s*r*flat),nm(ad(ml(a,c*flat),b,s)),id+k*.1,i/(n-1),m))}if(pr)for(let k=0;k<sd;k++){const q=(k+1)%sd;I.push(pr[k],pr[q],row[k],pr[q],row[q],row[k])}pr=row}}
const flush=(B,C)=>{if(!I.length)return;gl.uniform1f(U.uB,B);gl.uniformMatrix4fv(U.uM,false,[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]);gl.bindBuffer(gl.ARRAY_BUFFER,dyn.v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(P),gl.DYNAMIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,dyn.e);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(I),gl.DYNAMIC_DRAW);ptr();gl.drawElements(gl.TRIANGLES,I.length,gl.UNSIGNED_SHORT,0);P=[];I=[]};
const ptr=()=>{gl.vertexAttribPointer(A.aP,3,gl.FLOAT,false,36,0);gl.vertexAttribPointer(A.aN,3,gl.FLOAT,false,36,12);gl.vertexAttribPointer(A.aU,3,gl.FLOAT,false,36,24)};
/* 부품: 자리 o, 축 x(앞)·y(위)·z(옆), 크기 k. mz=-1이면 좌우 뒤집음 */
function part(n,o,x,y,z,k,mz=1){const b=bufs[n];gl.uniform1f(U.uB,n=='al'?.3:0);gl.uniformMatrix4fv(U.uM,false,[...ml(x,k),0,...ml(y,k),0,...ml(z,k*mz),0,...o,1]);gl.bindBuffer(gl.ARRAY_BUFFER,b.v);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,b.e);ptr();gl.drawElements(gl.TRIANGLES,b.n,gl.UNSIGNED_SHORT,0)}
const rot=(v,ax,a)=>{const c=Math.cos(a),s=Math.sin(a);return ad(ad(ml(v,c),cr(ax,v),s),ax,dt(ax,v)*(1-c))};
/* pts: 꼬리→머리 [x,y,z?] (판 칸 단위, y는 아래로). o: k 종류(0 청룡, 1 별의 용) · z 크기 · al · t 시간 · jaw 입 벌림 · view 화면 반쪽 크기 */
let lag=0,tick=0,small=false;const slow=T0=>{const ms=performance.now()-T0;if(++tick>2&&!window.DRG3.force){lag=ms>45?lag+1:Math.max(0,lag-.5);if(lag>=4){lag=0;if(small)dead=true,gl=null;else{small=true;cv.width=cv.height=560}}}};
function draw(g,pts,o={}){if(!boot()||!NEED[o.k||0].every(load))return false;const T0=performance.now();const SN=o.k==2,K=o.k==1?1:0,z=o.z||1,t=o.t||0,al=o.al??1;
 // 길을 같은 간격으로 다시 나눔
 let x0=99,x1=-99,y0=99,y1=-99;for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1])}const cx=(x0+x1)/2,cy=(y0+y1)/2,V=o.view||(SN?Math.max(x1-x0,y1-y0)/2+z*1.9:6); // 그림판의 가운데를 용에 맞춤
 const S=pts.map(p=>[p[0]-cx,cy-p[1],p[2]||0]),D=[0];for(let i=1;i<S.length;i++)D.push(D[i-1]+Math.hypot(...sb(S[i],S[i-1])));const T=D[D.length-1];if(T<.2)return true;const N=84,C=[];for(let i=0,j=0;i<=N;i++){const d=T*i/N;while(j<S.length-2&&D[j+1]<d)j++;const a=S[Math.max(0,j-1)],b=S[j],c=S[j+1],e=S[Math.min(S.length-1,j+2)],u=(d-D[j])/((D[j+1]-D[j])||1);C.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*u+(2*a[q]-5*b[q]+4*c[q]-e[q])*u*u+(3*b[q]-a[q]-3*c[q]+e[q])*u*u*u)))}
 const Fr=C.map((p,i)=>{const f=nm(sb(C[Math.min(N,i+1)],C[Math.max(0,i-1)]));let u=[0,1,.55];u=nm(ad(u,f,-dt(u,f)));return{p,f,u,s:cr(f,u)}});
 const R0=z*(K?.26:.27),rad=SN?v=>z*.235*(v<.5?mix(.07,1,Math.pow(ss(0,.5,v),.75)):mix(1,.72,ss(.66,.95,v)))*(1+.02*Math.sin(v*30-t*4)):v=>R0*(v<.62?mix(.10,1,Math.pow(ss(0,.62,v),.8)):mix(1,.80,ss(.62,.93,v)))*(1+.02*Math.sin(v*40-t*5));
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.uZ,V);gl.uniform1f(U.uT,t);gl.uniform1f(U.uC,SN?2:K);gl.uniform1f(U.uH,o.husk||0);{const c=o.cut;gl.uniform4f(U.uK,c?c[0]-cx:99,c?cy-c[1]:99,c?c[2]:.01,c?c[3]:.01)}gl.uniform1f(U.uG,1);gl.uniform2f(U.uS,cx,-cy);
 // 거북 몸 (o.tur = {p:[x,y], z, f 앞, u 위, w 헤엄, in 움츠림})
 if(o.tur){const q=o.tur,tz=q.z||1,F=nm(q.f||[.86,-.08,.45]),Uq=q.u||[-.15,.85,.50],U2=nm(ad(Uq,F,-dt(Uq,F))),S2=cr(F,U2),ct=[q.p[0]-cx,cy-q.p[1],q.p[2]||0],wv2=q.w||0,hin=q.in||0,X=(a,b,c)=>ad(ad(ad(ct,F,a*tz),U2,b*tz),S2,c*tz);
  for(const top of[1,0]){const G=[];const f=(a,b)=>{const r=b,c=Math.cos(a)*1.25*r,d=Math.sin(a)*1.0*r,e=Math.max(0,1-Math.pow(r,2.3));return X(c*(1+.04*(r>.9?1:0)),top?.60*Math.pow(e,.62)+.03*Math.sin(a*12)*(r>.86?1:0)-.02:-.24*Math.pow(e,.5)-.02,d)};
   for(let j=0;j<=12;j++){const row=[];for(let k=0;k<=40;k++){const a=k/40*6.2832,b=j/12,p=f(a,b),d1=sb(f(a+.02,Math.max(.03,b)),f(a-.02,Math.max(.03,b))),d2=sb(f(a,Math.min(1,b+.02)),f(a,Math.max(0,b-.02)));let n=nm(cr(d1,d2));if(dt(n,U2)*(top?1:-1)<0)n=ml(n,-1);if(b<.03)n=ml(U2,top?1:-1);row.push(vx(p,n,Math.cos(a)*1.25*b,Math.sin(a)*b,top?9:10))}G.push(row)}
   for(let j=0;j<12;j++)for(let k=0;k<40;k++)I.push(G[j][k],G[j+1][k],G[j][k+1],G[j][k+1],G[j+1][k],G[j+1][k+1])}
  flush(2);
  // 지느러미발·꼬리·목: 납작한 관
  const tb=(L0,R,fl,sd2,ks=9)=>{const L=[],M=L0.length-1;for(let i=0;i<=M*4;i++){const j=Math.min(M-1,i>>2),k=i/4-j,a=L0[Math.max(0,j-1)],b=L0[j],c=L0[j+1],e=L0[Math.min(M,j+2)];L.push([0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*k+(2*a[q]-5*b[q]+4*c[q]-e[q])*k*k+(3*b[q]-a[q]-3*c[q]+e[q])*k*k*k)))}const n=L.length-1;let pr=null;for(let i=0;i<=n;i++){const v=i/n,f=nm(sb(L[Math.min(n,i+1)],L[Math.max(0,i-1)])),s=nm(ad(sd2,f,-dt(sd2,f))),u=cr(s,f),r=R(v),row=[];for(let k=0;k<=12;k++){const a=(k/12*2-1)*3.1416,c=Math.cos(a),e=Math.sin(a);row.push(vx(ad(ad(L[i],u,c*r*fl),s,e*r),nm(ad(ml(u,c/fl),s,e)),a/3.1416*1.0,v*ks,0))}if(pr)for(let k=0;k<12;k++)I.push(pr[k],row[k],pr[k+1],pr[k+1],row[k],row[k+1]);pr=row}};
  const h1=1-hin;if(h1>.08){for(const m of[-1,1]){const a=Math.sin(wv2+(m<0?.25:0))*.55,b=Math.sin(wv2*1.0+1.6)*.35,o1=[.72,-.06,.62*m],R1=(c,l,y)=>X(o1[0]+c*h1,o1[1]+(y+Math.sin(a)*l)*h1,o1[2]+Math.cos(a)*l*m*h1);tb([X(...o1),R1(.16,.35,.02),R1(.10,.75,.05),R1(-.18,1.15,.05-Math.cos(wv2)*.10),R1(-.55,1.42,-Math.cos(wv2)*.24)],v=>tz*(.10+.22*Math.sin(Math.min(1,v*.9+.12)*2.9))*Math.pow(1-Math.pow(v,5),.6),.24,F,11);
    const o2=[-.82,-.08,.52*m],R2=(c,l,y)=>X(o2[0]+c*h1,o2[1]+(y+Math.sin(b)*l)*h1,o2[2]+l*m*h1);tb([X(...o2),R2(-.25,.22,0),R2(-.52,.40,0),R2(-.78,.50,-.05)],v=>tz*(.12+.12*Math.sin(Math.min(1,v+.1)*2.8))*Math.pow(1-Math.pow(v,5),.6),.30,F,7)}
   tb([X(-1.05,-.05,0),X(-1.35,-.08,.04*Math.sin(wv2)),X(-1.66,-.04,.12*Math.sin(wv2-.6)),X(-1.95,.04,.2*Math.sin(wv2-1.2))],v=>tz*mix(.15,.02,v),.8,S2,6);tb([X(.85,.02,0),X(1.15*mix(.8,1,h1),.10,0),X(mix(.9,1.42,h1),.20,0)],v=>tz*mix(.33,.25,v),.92,S2,5);flush(1);
   const hy=q.look||0,hf2=nm(ad(ad(F,U2,-.04),[0,0,1],.18+hy)),hu2=nm(ad(U2,hf2,-dt(U2,hf2)));part('th',X(mix(.7,1.52,h1),.24,0),hf2,hu2,cr(hf2,hu2),tz*.62)}
  if(o.tonly){g.save();g.globalAlpha*=al;g.drawImage(cv,cx-V,cy-V,V*2,V*2);g.restore();slow(T0);return true}}
 // 몸통
 const sd=20;let pr=null;for(let i=0;i<=N;i++){const v=i/N,q=Fr[i],r=rad(v),row=[];for(let k=0;k<=sd;k++){const a=(k/sd*2-1)*3.1416,c=Math.cos(a),s=Math.sin(a),y=c*(c<0?.90:1.08);row.push(vx(ad(ad(q.p,q.u,y*r),q.s,s*r*.94),nm(ad(ml(q.u,c),q.s,s)),a/3.1416*1.75,T*(1-v)/(z*.105),0))}if(pr)for(let k=0;k<sd;k++)I.push(pr[k],row[k],pr[k+1],pr[k+1],row[k],row[k+1]);pr=row}
 flush(1,K);
 // 등지느러미
 const nf=SN?Math.round(sat(T/(z*7))*30):K?26:40;for(let i=1;i<nf;i++){const v=.05+.90*i/nf,j=Math.round(v*N),q=Fr[j],r=rad(v),b=ad(q.p,q.u,r*.98),h=r*(SN?.62*ss(.1,.75,v):K?(i%2?1.25:.75):1.0)*(1+.12*Math.sin(t*6-i)),l=T*(K?.024:.020),w=r*.13,tp=ad(ad(b,q.u,h),q.f,-l*(K?2.4:1.9)),A0=ad(b,q.f,l),A1=ad(b,q.f,-l*1.05);for(const m of[1,-1]){const n=nm(ad(ml(q.s,m),q.u,.3)),B=ad(ad(b,q.s,m*w),q.u,-r*.06);const a=vx(A0,n,0,0,8),c=vx(A1,n,0,.1,8),d=vx(tp,n,0,1,8),e=vx(B,n,0,0,8);I.push(a,e,d,e,c,d)}}
 // 머리 틀
 const hf=Fr[N-3],hd=nm(ad(hf.f,[0,0,1],K?.22:.30)),hu=nm(ad(hf.u,hd,-dt(hf.u,hd))),hs=cr(hd,hu),hk=z*(K?.80:.84),ho=ad(Fr[N-1].p,hd,-hk*.06),J=o.jaw??(.30+.10*Math.sin(t*4));const at=(x,y,s)=>ad(ad(ad(ho,hd,x*hk),hu,y*hk),hs,s*hk);
 const wv=(b,d,L,n,ph,am,gr=0)=>{const l=[];for(let i=0;i<=n;i++){const v=i/n,w=Math.sin(v*4.2-t*6+ph)*am*v;l.push(ad(ad(ad(b,d,L*v),hu,w+gr*v*v),hs,Math.cos(v*3.6-t*5+ph)*am*v*.6))}return l};
 if(SN){ // 현무 뱀: 귀지느러미, 갈라진 혀
  for(const m of[1,-1]){const o0=at(-.02,.06,.36*m),F=[[-.42,.52,.72],[-.70,.26,.84],[-.72,-.06,.78],[-.50,-.32,.62]].map(([a,b,c],k)=>at(a+.03*Math.sin(t*5+k),b,(c+.05*Math.sin(t*4+k*.8))*m));F.forEach(p=>strand([o0,ad(ad(o0,sb(p,o0),.5),hu,hk*.04),p],v=>hk*mix(.034,.010,v),1,0,5));
   for(let k=0;k<3;k++){const A=F[k],B=F[k+1],M=ad(ad(ml(ad(A,B),.5),o0,0),sb(o0,ml(ad(A,B),.5)),.24),n=nm(cr(sb(A,o0),sb(B,o0))),q=[[o0,0],[A,1],[M,.8],[B,1]].map(([p,v])=>vx(p,n[2]<0?ml(n,-1):n,k,v,8));I.push(q[0],q[1],q[2],q[0],q[2],q[3])}}
  const fk=Math.max(0,Math.sin(t*3.1))*Math.max(.25,Math.sin(t*17)*.5+.5)*(o.tongue??1);if(fk>.05){const b=at(1.15,-.13-J*.10,0),e=ad(ad(b,hd,hk*.62*fk),hu,-hk*(.10+.10*Math.sin(t*21)));strand([b,ad(ml(ad(b,e),.5),hu,hk*.03),e],v=>hk*.024,4,0,5);for(const m of[1,-1])strand([e,ad(ad(ad(e,hd,hk*.20*fk),hs,m*hk*.10),hu,m*hk*.05)],v=>hk*mix(.020,.007,v),4,0,4)}
 }else if(!K){ // 청룡: 흰 갈기, 턱수염, 긴 수염, 꼬리털
  for(let j=0;j<4;j++)for(let k=0;k<13;k++){const a=(k/12*2-1)*2.35,c=Math.cos(a),s=Math.sin(a),b=at(.10-.16*j,.05+c*.33,s*.33),d=nm(ad(ad(ml(hd,-1),hu,c*(.62-.12*j)),hs,s*(.62-.12*j)));strand(wv(b,d,hk*(.66+.34*((k*7+j*3)%5)/5+.13*j),8,k*1.7+j,hk*.13),v=>hk*(.088*(1-v*v)*(.55+.45*Math.min(1,v*5))+.004),7,k+j*2,5,.5)}
  for(const m of[1,-1]){strand(wv(at(1.46,.02,.15*m),nm(ad(ad(ml(hd,-.35),hs,m*.75),hu,.35)),hk*1.75,16,m,hk*.22,hk*-.35),v=>hk*(.034*(1-v)+.007),9,0,5);for(let k=0;k<3;k++)strand(wv(at(.55+.25*k,-.40-J*.35*(.3+k*.35),.10*m),nm(ad(ad(ml(hd,-.7),hu,-.75),hs,m*.18)),hk*(.42-.05*k),6,k+m,hk*.05),v=>hk*(.05*(1-v)+.004),7,k,5,.6)}
  const e=Fr[1],b=ml(e.f,-1);for(let k=0;k<13;k++){const a=k/13*6.283,d=nm(ad(ad(b,e.u,Math.cos(a)*.55),e.s,Math.sin(a)*.4)),l=[];for(let i=0;i<=7;i++){const v=i/7;l.push(ad(ad(e.p,d,z*(.75+.3*(k%3)/3)*v),e.u,Math.sin(v*4-t*6+k)*z*.10*v))}strand(l,v=>z*(.055*Math.sin(Math.min(1,v+.18)*3.05)+.004),7,k,5,.5)}
 }else{ // 별의 용: 빛나는 갈기, 창끝 꼬리
  for(let j=0;j<4;j++)for(let k=0;k<7;k++){const a=(k/6*2-1)*1.35,c=Math.cos(a),s=Math.sin(a),b=at(.18-.24*j,.06+c*.30,s*.28),d=nm(ad(ad(ml(hd,-1),hu,c*.75),hs,s*.55));strand(wv(b,d,hk*(.95+.35*((k*5+j*3)%4)/4),8,k*1.3+j*2,hk*.14),v=>hk*(.07*(1-v*v)+.004),7,k+j,5,.45)}
  const e=Fr[1],b=ml(e.f,-1);for(const[a,l]of[[0,1],[.55,.62],[-.55,.62]]){const d=nm(ad(b,e.u,a));strand([e.p,ad(e.p,d,z*.45*l),ad(e.p,d,z*.95*l)],v=>z*(.12*Math.sin(Math.min(1,v+.25)*2.6)+.004),8,0,5,.4)}
 }
 flush(2,K);
 // 다리
 if(!SN)for(const[v,ph]of K?[[.80,0],[.36,2]]:[[.79,0],[.40,2.2]]){const q=Fr[Math.round(v*N)],r=rad(v);for(const m of[1,-1]){const a=.55*Math.sin(t*3.2+ph+m)+(K?.5:.35),x=rot(q.f,q.s,-a*.6),y=rot(q.u,q.s,-a*.6);part('al',ad(ad(q.p,q.s,m*r*.62),q.u,-r*.35),x,y,q.s,z*(K?.56:.60)*(v>.5?1:.92),m)}}
 // 머리와 턱
 part(SN?'sh':K?'ch':'ah',ho,hd,hu,hs,hk);{const px=K?.34:.38,py=-.12,a=-J,x=rot(hd,hs,a),y=rot(hu,hs,a),pv=at(px,py,0);part(SN?'sj':K?'cj':'aj',ad(ad(pv,x,-px*hk),y,-py*hk),x,y,hs,hk)}
 {const pj=p=>{const f=15/(15-p[2]);return[cx+p[0]*f,cy-p[1]*f]};window.DRG3.hp=(x,y,s,jw)=>{let p=at(x,y,s);if(jw){const px=K?.34:.38,a=-J,X=rot(hd,hs,a),Y=rot(hu,hs,a),pv=at(px,-.12,0);p=ad(ad(ad(pv,X,(x-px)*hk),Y,(y+.12)*hk),hs,s*hk)}return pj(p)};window.DRG3.hk=hk}
 // 날개
 if(K){const q=Fr[Math.round(.74*N)],r=rad(.74),fl=o.flap??(.62+.55*Math.sin(t*4.6)),wz=z*(o.wing||1);const mem=[];for(const m of[-1,1]){const O=nm(ad(ml(q.s,m*Math.cos(fl)),q.u,Math.sin(fl))),O2=nm(ad(ml(q.s,m*Math.cos(fl-.35)),q.u,Math.sin(fl-.35))),bk=ml(q.f,-1),X=(a,b,c=O)=>ad(ad(q0,c,a*wz),bk,b*wz),q0=ad(ad(q.p,q.s,m*r*.5),q.u,r*.55),E=X(.95,-.42),W=X(2.0,-.25,O2),F=[[3.55,.55],[3.0,1.65],[1.95,2.15],[.85,1.95]].map(([a,b])=>X(a,b,O2)),Z=X(.05,1.5);
   const bn=(L,a,b)=>strand(L,v=>wz*mix(a,b,v),6,0,6);const arc=(a,b,h,n=6)=>{const l=[];for(let i=0;i<=n;i++){const v=i/n;l.push(ad(ad(ad(a,sb(b,a),v),bk,-Math.sin(v*3.1416)*h*wz),O,Math.sin(v*3.1416)*h*.35*wz))}return l};
   bn([q0,ad(ad(E,sb(q0,E),.12),O,0),E],.085,.05);bn([E,ad(E,sb(W,E),.5),W],.056,.042);const Fg=F.map((p,k)=>arc(k<3?W:E,p,k<3?.22-.06*k:.05));Fg.forEach(l=>bn(l,.036,.008));bn([W,ad(ad(W,O2,.18*wz),bk,-.42*wz)],.045,.004);
   const nW=nm(cr(sb(W,q0),bk)),pan=(A,B,sag)=>{const n=A.length-1,g2=[];for(let i=0;i<=n;i++){const row=[];for(let k=0;k<=5;k++){const w=k/5,p=ad(A[i],sb(B[i],A[i]),w),e=Math.sin(w*3.1416)*sag*(i/n)*(i/n);const c=ad(p,sb(W,p),e);row.push([c,Math.max(i/n>.86?(i/n-.86)/.14:0,0)])}g2.push(row)}mem.push([g2,nW])};
   pan(Fg[0],Fg[1],.20);pan(Fg[1],Fg[2],.18);pan(Fg[2],Fg[3].map((p,i)=>i?p:W),.15);pan(Fg[3],arc(q0,Z,.02).map((p,i)=>i?p:E),.12);}
  flush(2,K);for(const[g2,n]of mem){let pr=null;for(const row of g2){const r=row.map(([p,e],k)=>vx(p,n,k/5,.2+.8*e,9));if(pr)for(let k=0;k<5;k++)I.push(pr[k],r[k],pr[k+1],pr[k+1],r[k],r[k+1]);pr=r}}flush(2,K)}
 g.save();g.globalAlpha*=al;g.imageSmoothingEnabled=true;g.drawImage(cv,cx-V,cy-V,V*2,V*2);g.restore();slow(T0);return true}
/* 주작: 가운데 x,y · z 크기 · o 날개 편 정도(0~1) · f 날갯짓 · rot 기울기. 서서 날개를 편 자세, 고개는 옆을 봄 */
function bird(g,x,y,o={}){if(!boot()||!NEED[3].every(load))return false;const T0=performance.now(),z=(o.z||1)*.66,t=o.t||0,O=sat(o.o??1),f=o.f||0,al=o.al??1,V=z*(4.9),ro=-(o.rot||0),cs=Math.cos(ro),sn=Math.sin(ro),sw=o.sway??Math.sin(t*2.2)*.05;
 const Rr=[cs,sn,0],Uu=[-sn,cs,0],Nn=[0,0,1],w=(a,b,c)=>[(Rr[0]*a+Uu[0]*b)*z,(Rr[1]*a+Uu[1]*b)*z,c*z],vd=(a,b,c)=>nm([Rr[0]*a+Uu[0]*b,Rr[1]*a+Uu[1]*b,c]);
 gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);gl.uniform1f(U.uZ,V);gl.uniform1f(U.uT,t);gl.uniform1f(U.uC,3);gl.uniform1f(U.uG,1);gl.uniform2f(U.uS,x,-y);gl.uniform1f(U.uH,0);gl.uniform4f(U.uK,99,99,.01,.01);
 // 깃 한 장: 뿌리 b, 방향 d, 옆 s(넓이 방향), 길이·폭, 종류 k, 휨 bd
 const fea=(b,d,L,W,k,bd=0,wv=0,n=6)=>{const s0=nm(cr(d,Nn)),u0=nm(cr(s0,d)),tw=k<2?.30*(d[0]<0?-1:1):0,s=ad(ml(s0,Math.cos(tw)),u0,Math.sin(tw)),up=ad(ml(u0,Math.cos(tw)),s0,-Math.sin(tw));let pr=null;for(let i=0;i<=n;i++){const v=i/n,q=wv*Math.sin(v*4.4-t*5.5+k+b[0]*3)*v,c=ad(ad(ad(b,d,L*z*v),s,(bd*v*v+q)*L*z),up,(Math.sin(v*2.4)*.05)*L*z),pw=(k==2?(.42+.30*Math.sin(v*9+k)*.25+.95*Math.exp(-Math.pow((v-.88)/.10,2))):Math.pow(Math.sin(Math.min(1,v*.86+.14)*3.0),.55))*(v>.985&&k==2?.25:1)*W*z,row=[-1,0,1].map(j=>vx(ad(ad(c,s,j*pw),up,j?-pw*.30:0),nm(ad(up,s,j*.75+.22)),k*4+j,v,8));if(pr)for(const j of[0,1])I.push(pr[j],row[j],pr[j+1],pr[j+1],row[j],row[j+1]);pr=row}};
 if(o.plume){ // [x,y,기울기,길이,비틀림] 여러 장. 주작의 큰 깃만
  const V2=o.view||8;gl.uniform1f(U.uZ,V2);for(const[X,Y,a,L,tw]of o.plume){const d=nm([Math.sin(a)*Math.cos(tw*.6),Math.cos(a),Math.sin(tw)*.5]),b=[X-x-d[0]*L*.5,y-Y-d[1]*L*.5,0],s0=nm(cr(d,[Math.sin(tw)*.7,0,1])),u0=nm(cr(s0,d));if(u0[2]<0){for(let i=0;i<3;i++)u0[i]*=-1}let pr=null;const n=22,W=L*.17;for(let i=0;i<=n;i++){const v=i/n,c=ad(ad(ad(b,d,L*v),s0,Math.sin(v*3.0+t*1.6)*L*.05),u0,Math.sin(v*2.6)*L*.06),pw=W*Math.pow(Math.sin(Math.min(1,v*.90+.05)*3.02),.7)*(v<.12?.18+v*3:1)*(v>.985?.3:1),row=[-1,0,1].map(j=>vx(ad(ad(c,s0,j*pw),u0,j?-pw*.22:0),nm(ad(u0,s0,j*.55)),8+j,v,8));if(pr)for(const j of[0,1])I.push(pr[j],row[j],pr[j+1],pr[j+1],row[j],row[j+1]);pr=row}strand([ad(b,d,-L*.12),b,ad(b,d,L*.3)],v=>L*.012*(1.2-v),1,0,5)}
  flush(2);g.save();g.globalAlpha*=al;g.drawImage(cv,x-V2,y-V2,V2*2,V2*2);g.restore();slow(T0);return true}
 // 긴 꽁지 셋 + 짧은 꽁지
 const tb=w(sw*-.4,-.52,-.10);for(let k=-4;k<=4;k++)fea(ad(tb,Rr,k*.04*z),vd(k*.16+sw,-1,-.10),1.45-Math.abs(k)*.13,.15,0,k*.05,.04,7);
 for(const k of[-1,1,0])fea(ad(ad(tb,Rr,k*.07*z),Nn,.05*z),vd(k*mix(.20,.40,O)+sw*2,-1,.03),k?2.7:3.3,.175,2,k*-.20+.05,.085,24);
 // 날개
 for(const m of[-1,1]){const A=(q,c=0)=>vd(m*Math.cos(q),Math.sin(q),c),th=(a,b,k)=>mix(a,b,O)+f*k,q1=th(-1.05,.50,.55),q2=th(-1.30,.72,.85),q3=th(-1.42,.20,1.15),dz=-.25-f*.5,S=w(m*.20,.26,.0),E=ad(S,A(q1,dz*.4),.66*z),Wt=ad(E,A(q2,dz),.80*z),Tp=ad(Wt,A(q3,dz),.42*z);
  const lay=(cnt,k,len,wid,inset,front)=>{for(let i=0;i<cnt;i++){const v=i/(cnt-1);/* 0 끝 → 1 몸 */const p=v<.40?ad(Tp,sb(Wt,Tp),v/.40):v<.78?ad(Wt,sb(E,Wt),(v-.40)/.38):ad(E,sb(S,E),(v-.78)/.22*.9),an=v<.40?mix(q3+.10,q3-mix(.25,.95,O),v/.40):mix(q3-mix(.25,.95,O),-1.62,ss(.40,1,v)),L=len*(v<.40?mix(1.16,.98,v/.40)*(k?1:1+.05*(i%2)):mix(.98,.66,(v-.40)/.60)),R0=(k?1:v<.40?.74:1);fea(ad(ad(p,A(an),inset*z),Nn,front*z+i*.0035*z*(k?1:-1)),vd(m*Math.cos(an),Math.sin(an),-.10+(k?.10:.0)),L,wid*R0,k,-m*(.16-.10*v),k?.0:.022*(1-v*.6),k?4:7)}};
  lay(20,0,1.72,.150,0,-.12);lay(17,1,.98,.155,-.02,.07);lay(18,1,.62,.125,-.04,.17);lay(18,1,.36,.105,-.06,.25);lay(16,1,.19,.085,-.06,.31);
  strand([S,ad(ad(E,A(q1),0),Nn,.02*z),ad(Wt,sb(E,Wt),.5),Wt,Tp],v=>z*mix(.115,.035,v),8,4+.5,7,.8)}
 flush(2);
 // 몸통과 목
 const hy=1.10+Math.sin(t*2.2)*.02,sp=[[0,-.62,-.06],[0,-.36,.02],[0,-.02,.10],[0,.32,.10],[.05,.60,.10],[.06,.84,.15],[.0,hy-.06,.24],[-.05,hy,.28]],rr=[.08,.235,.325,.30,.205,.150,.135,.125],Q=sp.map(p=>w(p[0]+sw*p[1]*.5,p[1],p[2])),N=26;let pr=null;
 for(let i=0;i<=N;i++){const u=i/N*7,j=Math.min(6,u|0),k=u-j,a=Q[Math.max(0,j-1)],b=Q[j],c=Q[j+1],e=Q[Math.min(7,j+2)],p=[0,1,2].map(q=>.5*(2*b[q]+(c[q]-a[q])*k+(2*a[q]-5*b[q]+4*c[q]-e[q])*k*k+(3*b[q]-a[q]-3*c[q]+e[q])*k*k*k)),R=mix(rr[j],rr[j+1],k)*z,fw=nm(sb(c,b)),n=nm(ad(Nn,fw,-dt(Nn,fw))),s=cr(fw,n),row=[];for(let q=0;q<=16;q++){const A=(q/16*2-1)*3.1416,C=Math.cos(A),D=Math.sin(A);row.push(vx(ad(ad(p,n,C*R*.95),s,D*R),nm(ad(ml(n,C),s,D)),A/3.1416*1.2,(1-i/N)*17,0))}if(pr)for(let q=0;q<16;q++)I.push(pr[q],row[q],pr[q+1],pr[q+1],row[q],row[q+1]);pr=row}
 flush(1);
 // 가슴·목 깃: 아래 줄부터 위로 겹침
 for(let r=0;r<13;r++){const v=.12+r*.066,i=v*7,j=Math.min(6,i|0),k=i-j,p=ad(Q[j],sb(Q[j+1],Q[j]),k),R=mix(rr[j],rr[j+1],k)*z,fw=nm(sb(Q[j+1],Q[j])),n=nm(ad(Nn,fw,-dt(Nn,fw))),s=cr(fw,n),c=R/z>.2?7:5;for(let q=0;q<c;q++){const a=((q+(r%2)*.5)/(c-.5)*2-1)*1.75,C=Math.cos(a),D=Math.sin(a),b=ad(ad(p,n,C*R*1.0),s,D*R*1.03),no=nm(ad(ml(n,C),s,D)),d=nm(ad(ml(fw,-1),no,.10+.10*(r>7))),sd=nm(cr(d,no)),L=(.17+R/z*.42)*z,W=(.05+R/z*.30)*z;let e=null;for(let i=0;i<=4;i++){const v=i/4,c=ad(ad(b,d,L*v),no,Math.sin(v*2.6)*.045*z),pw=Math.pow(Math.sin(Math.min(1,v*.80+.20)*3.0),.6)*W,row=[-1,0,1].map(j=>vx(ad(ad(c,sd,j*pw),no,j?-pw*.25:0),nm(ad(no,sd,j*.6)),(r>6||Math.abs(a)>1.2?1:4)*4+j,v*.86,8));if(e)for(const j of[0,1])I.push(e[j],row[j],e[j+1],e[j+1],row[j],row[j+1]);e=row}}}
 flush(2);
 // 머리·볏·발
 const hd=vd(-.86,-.04+Math.sin(t*1.7)*.05,.50),hu=nm(ad(Uu,hd,-dt(Uu,hd))),hs=cr(hd,hu),ho=ad(Q[7],hu,.06*z),hk=z*.60;for(let k=0;k<6;k++){const a=(k-2.5)*.2;fea(ad(ad(ad(ho,hd,-.10*hk),hu,.24*hk),hs,a*.35*hk),nm(ad(ad(ml(hd,-1),hu,1.5-.30*k),hs,a*.6)),.80-.07*k,.062,3,(hd[0]<0?-1:1)*.22,.05,8)}
 for(let k=0;k<9;k++){const a=(k/8*2-1)*1.9,b=ad(ad(ad(ho,hd,-.20*hk),hu,(Math.cos(a)*.22-.12)*hk),hs,Math.sin(a)*.26*hk);fea(b,nm(ad(ad(ml(hd,-.7),hu,-.8+Math.cos(a)*.5),hs,Math.sin(a)*.6)),.34,.07,1,0,.02,4)}
 flush(2);part('ph',ho,hd,hu,hs,hk);for(const m of[-1,1])part('pf',w(m*.13,-.52-.05*O,.18),vd(1,m*.1,0),vd(-m*.12,1,-.25),nm(cr(vd(1,m*.1,0),vd(-m*.12,1,-.25))),z*.62,1);
{g.save();g.globalAlpha*=al*.5;g.globalCompositeOperation='lighter';const q=g.createRadialGradient(x,y,0,x,y,z*3.4);q.addColorStop(0,'#ff7a1c90');q.addColorStop(.45,'#ff3a0c38');q.addColorStop(1,'#ff200000');g.fillStyle=q;g.fillRect(x-V,y-V,V*2,V*2);g.restore()}
 g.save();g.globalAlpha*=al;g.imageSmoothingEnabled=true;g.drawImage(cv,x-V,y-V,V*2,V*2);{const e=ad(ad(ho,hd,.19*hk),hu,.06*hk),p=15/(15-e[2]),X=x+e[0]*p,Y=y-e[1]*p,R=hk*(.34+.04*Math.sin(t*7)),q=g.createRadialGradient(X,Y,0,X,Y,R);q.addColorStop(0,'#ff2a1880');q.addColorStop(.35,'#ff140a38');q.addColorStop(1,'#ff000000');g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(X-R,Y-R,R*2,R*2)}g.restore();slow(T0);return true}
/* 현무: 거북과 등에 두른 뱀. x,y 가운데 · z 크기 · w 헤엄 · jaw 뱀 입 · snake:0이면 거북만 · hin 움츠림 */
function turtle(g,x,y,z,o={}){const n=v=>nm(v),f=n(o.f||[.86,-.10,.42]),k0=o.u||[-.12,.80,.58],u=n(ad(k0,f,-dt(k0,f))),s=cr(f,u),X=(a,b,c)=>[x+(f[0]*a+u[0]*b+s[0]*c)*z,y-(f[1]*a+u[1]*b+s[1]*c)*z,(f[2]*a+u[2]*b+s[2]*c)*z],w=o.w||0,L=[],m=.15;
 const hug=(X0,a)=>{const c=Math.cos(a),e=Math.sin(a),W=Math.sqrt(Math.max(.05,1-X0*X0/1.5625)),Z=W*e,rr=Math.min(1,Math.hypot(X0/1.25,Z)),q=Math.max(0,1-Math.pow(rr,2.3));const Y=c>=0?.60*Math.pow(q,.62):-.24*Math.pow(q,.5);return[X0,Y+(c>=0?1:-1)*m*Math.pow(Math.abs(c),.5),Z+Math.sign(e)*m*Math.pow(Math.abs(e),1.2)]};
 for(let i=0;i<14;i++){const v=i/14,b=hug(-.70,-2.2);L.push(X(-2.1+v*(b[0]+2.1),-.2+v*(b[1]+.2)-Math.sin(v*3.1)*.12,-.5+v*(b[2]+.5)+Math.sin(v*6+w)*.12))}
 for(let i=0;i<=60;i++){const v=i/60;L.push(X(...hug(-.70+v*.95,-2.2+v*8.35)))}
 const e=hug(.25,6.15);for(let i=1;i<=16;i++){const v=i/16;L.push(X(e[0]+v*1.15-Math.sin(v*3.1)*.35,e[1]+Math.sin(v*2.3)*.95,e[2]+Math.sin(w*.7+v*2)*.10*v+v*.12))}
 return draw(g,L,{k:2,z:z*.60,t:o.t||0,al:o.al??1,jaw:o.jaw??.2,view:o.view||z*3.1,tonly:o.snake===0,tur:{p:[x,y],z,f,u:k0,w,in:o.hin||0,look:o.look||0}})}
window.DRG3={draw,bird,turtle,has:k=>NEED[k].every(n=>MESH()[n]),ok:boot,size:n=>{n=Math.round(Math.max(560,Math.min(1200,n)));if(boot()&&!small&&Math.abs(cv.width-n)>60)cv.width=cv.height=n},dead:()=>dead};
})();
