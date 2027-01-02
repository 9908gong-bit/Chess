/* 총싸움 규칙 (서버용, mind.js 와 같은 내용) */
/* ═════ 마스터마음: 싸움 규칙 (화면과 따로. 서버·시험에서도 돌릴 수 있음) ═════ */
const TAU=6.28319,hyp=Math.hypot,clamp=(v,a,b)=>v<a?a:v>b?b:v,mix=(a,b,t)=>a+(b-a)*t;
/* 무기: d 피해, r 쏘는 간격, m 탄창, rl 재장전, s 퍼짐, n 알 수, f0·f1 거리 따라 약해지기 시작·끝, lo 먼 거리 피해 비율, hd 머리 */
const WPN={
 P:{n:'권총',d:22,r:.24,m:12,rl:1.1,s:.011,c:1,f0:18,f1:40,lo:.6,hd:1.5,kick:.016},
 N:{n:'기관단총',d:9,r:.08,m:32,rl:1.5,s:.03,c:1,f0:11,f1:28,lo:.5,hd:1.35,kick:.007,auto:1},
 B:{n:'저격총',d:95,r:1.1,m:5,rl:1.9,s:.06,zs:.0008,c:1,f0:99,f1:100,lo:1,hd:1.6,kick:.05,zoom:1},
 R:{n:'샷건',d:10,r:.9,m:6,rl:1.8,s:.07,c:9,f0:8,f1:22,lo:.3,hd:1.2,kick:.05},
 Q:{n:'활',d:0,r:.35,m:0,rl:0,s:.004,c:1,f0:26,f1:60,lo:.7,hd:1.4,kick:.012,bow:1},
 K:{n:'검',d:66,r:.5,m:0,rl:0,s:0,c:1,reach:3.5,hd:1,kick:0,melee:1,auto:1}};
/* 기물: hp 체력, v 빠르기, sk 능력 이름, cd 다시 쓰기(초) */
const PCE={P:{n:'폰',hp:260,v:5.9,sk:'분신',cd:10},N:{n:'나이트',hp:265,v:7.4,sk:'비행',cd:16},B:{n:'비숍',hp:240,v:6.2,sk:'그랩',cd:7},R:{n:'룩',hp:390,v:5.4,sk:'내려찍기',cd:12},Q:{n:'퀸',hp:320,v:6.6,sk:'은신',cd:12},K:{n:'킹',hp:550,v:7,sk:'염동력',cd:8}};
/* 활: 누르고 있으면 BOW_S 초마다 1단씩, 5단까지. BOW 는 단마다 피해 */
const BOW=[20,38,58,82,112],BOW_S=.3,bowQ=c=>c>0?Math.min(5,1+Math.floor(c/BOW_S+1e-6)):0,HID_T=3;
const T_MAX=90,GRAV=21,JUMP=8,EYE=1.5,TALL=1.8,RAD=.48,STEP=.55,WALL_HP=200,WALL_T=18,DEC_T=9,FLY_T=4,SLAM_D=120,SLAM_R=5,THROW_D=90,PULL_R=17;
const dirOf=(y,p)=>[-Math.sin(y)*Math.cos(p),Math.sin(p),-Math.cos(y)*Math.cos(p)];
/* 맵: 단단한 것들. 상자 {x0,x1,y0,y1,z0,z1} · 기둥 {x,z,r,y0,y1}. k 는 그리는 모양 */
const box=(x,y,z,w,h,d,k='',o={})=>({x0:x-w/2,x1:x+w/2,y0:y,y1:y+h,z0:z-d/2,z1:z+d/2,k,...o}),cyl=(x,z,r,y0,y1,k='',o={})=>({x,z,r,y0,y1,k,cy:1,...o});
const MAPS={
 board:{n:'거대 체스판',L:21,mk(){const S=[],two=f=>{for(const s of[1,-1])f(s)};
  /* 쓰러진 것·서 있는 큰 기물 (엄폐물) */
  two(s=>{S.push(cyl(-9*s,-7*s,1.5,0,1.1,'rook',{g:1}),cyl(-9*s,-7*s,1.05,1.1,5.6,'rookb'));S.push(cyl(10.5*s,-5.5*s,1.3,0,1,'bish',{g:1}),cyl(10.5*s,-5.5*s,.8,1,6.2,'bishb'));
   S.push(cyl(3.2*s,-12*s,1.25,0,.9,'pawn',{g:1}),cyl(3.2*s,-12*s,.85,.9,4,'pawnb'));S.push(cyl(-16*s,3*s,1.25,0,.9,'pawn',{g:1}),cyl(-16*s,3*s,.85,.9,4,'pawnb'));
   /* 낮은 벽과 상자 */
   S.push(box(-3.5*s,0,-5.5*s,3.4,1.25,.8,'low'),box(5.2*s,0,1.6*s,.8,1.25,3.4,'low'),box(-12.5*s,0,-1.5*s,.9,2.3,4,'high'));
   /* 모서리 단과 계단 */
   S.push(box(16*s,0,-15.5*s,8,2.4,8,'deck'));for(let i=0;i<5;i++)S.push(box((11.5-i*.9)*s,0,-15.5*s,.9,2-i*.4,3.4,'step'));
   S.push(box(16*s,2.4,-11.9*s,8,.95,.5,'rail'))});
  S.push(box(0,0,0,5,.45,5,'dais'),box(0,.45,0,3.6,.45,3.6,'dais2'));S.push(cyl(0,0,.95,.9,5.4,'king'));
  return{S,O:[[-6,3],[6,-3],[-1.5,9],[1.5,-9],[-14,-10.5],[14,10.5]],sp:[[.8,17.5,0],[-.8,-17.5,Math.PI]]}}}};
const two=f=>{for(const s of[1,-1])f(s)};
/* 나머지 맵. fav: 그 맵에서 유리한 기물(지형으로만). vd: 바닥이 없는 맵 */
MAPS.board.fav='K';
/* 장난감 방: 넓고 탁 트여 저격이 좋고, 블록 탑과 선반은 그랩으로만 올라감 */
MAPS.toy={n:'장난감 방',fav:'B',L:27,mk(){const S=[];two(s=>{
  S.push(box(18*s,0,-9*s,4.4,5.2,4.4,'blk',{t:0}),box(-18.5*s,0,-15*s,4.4,4.2,4.4,'blk',{t:1}),box(-18.5*s,4.2,-15*s,2.6,2.6,2.6,'blk',{t:2}),box(-9*s,0,1*s,3.4,6,3.4,'blk',{t:3}));
  S.push(box(25.9*s,5.4,0,2,.4,20,'shelf'),box(0,6.2,-25.9*s,26,.4,2,'shelf'));
  S.push(box(7*s,0,-13*s,5,1.3,.9,'domi'),box(-5*s,0,-9.5*s,.9,1.3,4,'domi'),cyl(11*s,3*s,1.7,0,3.2,'ball')) });
  S.push(box(0,0,0,7,1.35,2.2,'train'));
  return{S,pr:[[18,5.2,-9],[-18,5.2,9],[-9,6,1],[9,6,-1],[25.6,5.8,6],[-25.6,5.8,-6],[6,6.6,-25.6],[-6,6.6,25.6]],O:[[-6,5],[6,-5],[-3,13],[3,-13],[-13,-8],[13,8]],sp:[[2,23,0],[-2,-23,Math.PI]]}}};
/* 성벽 위: 둘레 길이 마당보다 높고, 네 탑 꼭대기는 날아야 올라감 */
MAPS.keep={n:'성벽 위',fav:'N',L:20,mk(){const S=[];two(s=>{
  S.push(box(17.5*s,0,0,5,2.6,30,'ramp'),box(0,0,-17.5*s,40,2.6,5,'ramp'));
  for(let i=0;i<5;i++)S.push(box((14.6-i*.85)*s,0,6.5*s,.85,2.15-i*.43,3.2,'stone'));
  for(let i=0;i<5;i++)S.push(box(-6.5*s,0,(-14.6+i*.85)*s,3.2,2.15-i*.43,.85,'stone'));
  S.push(cyl(17*s,-17*s,2.7,2.6,7.4,'tower'),cyl(-17*s,-17*s,2.7,2.6,7.4,'tower'));
  S.push(box(-5.5*s,0,-4.5*s,7,3.6,1.1,'ruin'),box(6.8*s,0,-1*s,1.1,3.6,6,'ruin'),box(1.5*s,0,-9*s,2,1.25,2,'crate'),box(10.5*s,0,-9.5*s,1.8,1.8,1.8,'crate')) });
  S.push(cyl(0,0,1.7,0,1.15,'well'));
  return{S,pr:[[17,7.4,-17],[-17,7.4,-17],[17,7.4,17],[-17,7.4,17]],O:[[-9,3],[9,-3],[-2,8],[2,-8],[-11,-8],[11,8]],sp:[[-1,13,0],[1,-13,Math.PI]]}}};
/* 오락실: 오락기 사이 좁은 골목. 오락기 위로 뛰어넘어 내려찍기 좋음 */
MAPS.arcade={n:'오락실',fav:'Q',L:16,mk(){const S=[];two(s=>{
  S.push(box(-11*s,0,-5*s,1.5,2.3,9,'cab',{f:s}),box(-5.6*s,0,-7.5*s,1.5,2.3,6,'cab',{f:-s}),box(5.8*s,0,-8*s,1.5,2.3,6,'cab',{f:s}),box(11*s,0,-4*s,1.5,2.3,7,'cab',{f:-s}));
  S.push(box(0,0,-9.5*s,2.4,3,2.4,'claw'),box(6.5*s,0,-1.5*s,4,1.05,2.2,'hock')) });
  S.push(cyl(0,0,1.9,0,.5,'stage'),cyl(0,0,.5,.5,3.6,'pole'));
  return{S,O:[[-3,4],[3,-4],[-8,2],[8,-2],[-13,-12],[13,12]],sp:[[-2.5,14,0],[2.5,-14,Math.PI]]}}};
/* 하늘 섬: 좁은 다리를 벽으로 막기 좋고, 섬이 작아 가까이서 싸움. 떨어지면 피해 */
MAPS.sky={n:'하늘 섬',fav:'R',L:19,vd:1,mk(){const S=[];
  S.push(box(0,-2.5,0,11,2.5,11,'isle'));two(s=>{S.push(box(0,-2.5,14.5*s,12,2.5,7.5,'isle'),box(13.5*s,-2.5,1.5*s,7.5,2.5,9,'isle'));
  S.push(box(-3*s,-.5,8.1*s,2.5,.5,5.6,'brdg'),box(7.7*s,-.5,1.5*s,4.6,.5,2.5,'brdg'),box(8.6*s,-.5,11.6*s,5.6,.5,2.5,'brdg'),box(12.4*s,-.5,8.6*s,2.5,.5,5.4,'brdg'));
  S.push(cyl(-3*s,3*s,.85,0,4.2,'pil'),cyl(3.4*s,2.6*s,.85,0,2.6,'pil'),box(0,0,5*s,3,1.3,.7,'hedge'),box(3*s,0,13*s,3.2,2.2,.8,'hedge'),box(-3.4*s,0,15.6*s,.8,2.2,2.6,'hedge'),box(13.5*s,0,-.2*s,3,2.2,.8,'hedge'),cyl(15.6*s,4*s,.85,0,4.2,'pil')) });
  S.push(cyl(0,0,1.15,0,3.6,'crys'));
  return{S,O:[[-4,-1],[4,1],[-1,13],[1,-13],[13,3],[-13,-3]],sp:[[-3.5,13.2,0],[3.5,-13.2,Math.PI]]}}};
const MAPK=Object.keys(MAPS),FALL_D=60,FAV_CD=.55,FAV_DM=1.15;/* 맵 주인공 기물: 능력이 빨리 돌아오고 피해가 조금 셈 */
/* 빛줄기: 처음 맞는 것. 돌려줌 {t,o,nx,ny,nz} */
function rayBox(b,o,d,mx){let t0=0,t1=mx,ax=-1,sg=0;for(const[k,a,c]of[[0,b.x0,b.x1],[1,b.y0,b.y1],[2,b.z0,b.z1]]){if(Math.abs(d[k])<1e-7){if(o[k]<a||o[k]>c)return null;continue}let u=(a-o[k])/d[k],v=(c-o[k])/d[k],s=-1;if(u>v){[u,v]=[v,u];s=1}if(u>t0){t0=u;ax=k;sg=s}if(v<t1)t1=v;if(t0>t1)return null}return ax<0?null:{t:t0,n:[ax==0?sg:0,ax==1?sg:0,ax==2?sg:0]}}
function rayCyl(c,o,d,mx){const X=o[0]-c.x,Z=o[2]-c.z,a=d[0]*d[0]+d[2]*d[2];let best=null;if(a>1e-9){const b=X*d[0]+Z*d[2],q=X*X+Z*Z-c.r*c.r,D=b*b-a*q;if(D>=0){const t=(-b-Math.sqrt(D))/a,y=o[1]+d[1]*t;if(t>0&&t<mx&&y>=c.y0&&y<=c.y1)best={t,n:[(X+d[0]*t)/c.r,0,(Z+d[2]*t)/c.r]}}}if(Math.abs(d[1])>1e-7)for(const[y,s]of[[c.y1,1],[c.y0,-1]]){const t=(y-o[1])/d[1];if(t>0&&t<(best?.t??mx)&&d[1]*s<0&&hyp(X+d[0]*t,Z+d[2]*t)<=c.r)best={t,n:[0,s,0]}}return best}
class Sim{
 constructor(a,d,map='board',rnd=Math.random){this.rnd=rnd;this.map=map;const m=MAPS[map],M=m.mk();this.L=m.L;this.S=M.S;this.vd=!!m.vd;this.fav=m.fav;this.pr=M.pr||null;this.sp=M.sp;this.t=0;this.left=T_MAX;this.over=null;this.ev=[];this.walls=[];this.decs=[];this.objs=M.O.map(([x,z],i)=>({i,hx:x,hz:z,x,y:0,z,vx:0,vy:0,vz:0,r:.62,rt:rnd()*6,hp:1,by:null,held:null}));
  this.E=[a,d].map((k,i)=>({i,k,x:M.sp[i][0],y:0,z:M.sp[i][1],vx:0,vy:0,vz:0,yaw:M.sp[i][2],pit:0,hp:PCE[k].hp,mh:PCE[k].hp,am:WPN[k].m,rl:0,cd:0,sk:1.5,gr:1,fly:0,slam:0,hook:null,held:null,pull:0,hid:0,chg:0,st:0,kick:0,shots:0,hits:0,dmg:0,zoom:0,lf:-9,lh:-9}))}
 pull(e){return this.fav=='K'?PULL_R+2:12}
 solids(){return this.walls.length?this.S.concat(this.walls):this.S}
 add(k,o){if(!this.ghost)this.ev.push({k,...o})}
 ray(o,d,mx,wallsOnly){let b=null;if(!this.vd&&d[1]<-1e-6){const t=-o[1]/d[1];if(t<mx)b={t,n:[0,1,0],o:null}}for(const s of this.solids()){const h=(s.cy?rayCyl:rayBox)(s,o,d,b?b.t:mx);if(h)b={...h,o:s}}if(!wallsOnly)for(const q of this.objs)if(!q.held){const c=q.r*.8,h=rayBox({x0:q.x-c,x1:q.x+c,y0:q.y,y1:q.y+c*2,z0:q.z-c,z1:q.z+c},o,d,b?b.t:mx);if(h)b={...h,o:q,obj:1}}return b}
 see(a,b,h=1){const o=[a.x,a.y+EYE,a.z],t=[b.x-o[0],b.y+h-o[1],b.z-o[2]],l=hyp(...t)||1;const r=this.ray(o,t.map(v=>v/l),l-.05);return!r}
 /* 몸 맞음: 머리는 위쪽 30% */
 body(e,o,d,mx){const h=rayCyl({x:e.x,z:e.z,r:RAD+.06,y0:e.y,y1:e.y+TALL},o,d,mx);return h?{...h,hd:o[1]+d[1]*h.t>e.y+TALL*.7}:null}
 hurt(e,n,by,src,p,hd){if(this.net||this.over||e.hp<=0)return;n=Math.round(n*(this.E[by]?.k==this.fav?FAV_DM:1));if(n<=0)return;e.hp=Math.max(0,e.hp-n);e.lh=this.t;const b=this.E[by];if(b)b.dmg+=n;this.add('hurt',{i:e.i,by,n,src,p,hd:!!hd});if(e.hp<=0)this.end(1-e.i,'ko')}
 end(w,why){if(!this.net&&!this.over){this.over={w,why};this.add('end',{w,why})}}
 breakDec(D,by){if(this.net)return;D.dead=1;const b=this.E[by];b.seen=this.t+2.5;this.add('dec0',{x:D.x,y:D.y,z:D.z,c:D.i})}
 hitWall(w,n,p){if(this.net)return;w.hp-=n;this.add('wallhit',{x:p[0],y:p[1],z:p[2],hp:w.hp});if(w.hp<=0){w.dead=1;this.add('wall0',{x:(w.x0+w.x1)/2,z:(w.z0+w.z1)/2,y:w.y0,w:w.x1-w.x0,d:w.z1-w.z0,c:w.by})}}
 /* 쏘기 */
 /* 활: 누르는 동안 당기고, 떼면 쏨 */
 bow(e,I,dt){if(e.st>0||e.pull>0){e.chg=0;return}if(I.fire){if(e.cd<=0){const a=bowQ(e.chg);e.chg=Math.min(BOW_S*4+.02,e.chg+dt);const b=bowQ(e.chg);if(b>a)this.add('chg',{i:e.i,n:b})}}else if(e.chg>0){const q=bowQ(e.chg);e.chg=0;this.fire(e,q)}}
 fire(e,q=0){const W=WPN[e.k],f=this.E[1-e.i];if(e.cd>0||e.st>0)return;if(e.hid>0){e.hid=0;this.add('show',{i:e.i})}if(W.melee){e.cd=W.r;e.shots++;e.sw=(e.sw||0)+1;e.lf=this.t;this.add('swing',{i:e.i,n:e.sw});const D=dirOf(e.yaw,e.pit),near=t=>{const x=t.x-e.x,y=(t.y+.9)-(e.y+1.2),z=t.z-e.z,l=hyp(x,y,z);return l<W.reach+.2&&(l<1.1||(x*D[0]+y*D[1]+z*D[2])/l>.55)};
   if(f.hp>0&&near(f)&&this.see(e,f)){e.hits++;this.hurt(f,W.d,e.i,'K',[f.x,f.y+1.1,f.z]);f.vx+=D[0]*4;f.vz+=D[2]*4}for(const d of this.decs)if(d.i!=e.i&&!d.dead&&near(d))this.breakDec(d,e.i);for(const w of this.walls)if(w.by!=e.i&&!w.dead){const h=rayBox(w,[e.x,e.y+1.2,e.z],D,W.reach);if(h)this.hitWall(w,W.d,[e.x+D[0]*h.t,e.y+1.2+D[1]*h.t,e.z+D[2]*h.t])}return}
  if(e.rl>0)return;if(!W.bow){if(e.am<=0){this.reload(e);return}e.am--}const wd=q?BOW[q-1]:W.d;e.cd=W.r;e.shots++;e.lf=this.t;const mv=hyp(e.vx,e.vz)>2?1.35:1,sp=(W.zoom&&e.zoom?W.zs:W.s*mv*(e.gr?1:1.5))*(q?6-q:1)*(W.auto?1+Math.min(1.1,(e.heat||0)):1);if(W.auto)e.heat=Math.min(1.3,(e.heat||0)+.13);if(this.ghost){if(e.am<=0&&!W.bow)this.reload(e);return}
  const o=[e.x,e.y+EYE,e.z],L=[];let dm=0,hd=0,hp=null;for(let n=0;n<W.c;n++){const a=this.rnd()*TAU,r=sp*Math.sqrt(this.rnd()),d=dirOf(e.yaw+Math.cos(a)*r,clamp(e.pit+Math.sin(a)*r,-1.55,1.55));let h=this.ray(o,d,90);let T=h?h.t:90,hit=0;const b=f.hp>0&&this.body(f,o,d,T);let dec=null;for(const q of this.decs)if(!q.dead&&q.i!=e.i){const g=this.body(q,o,d,T);if(g&&g.t<(b?b.t:T)){dec=q;T=g.t}}
   if(dec){this.breakDec(dec,e.i);hit=1}else if(b){T=b.t;hit=2;const k=T<W.f0?1:T>W.f1?W.lo:mix(1,W.lo,(T-W.f0)/(W.f1-W.f0));dm+=wd*k*(b.hd?W.hd:1);if(b.hd)hd++;hp=[o[0]+d[0]*T,o[1]+d[1]*T,o[2]+d[2]*T]}else if(h?.o?.by!=null&&!h.obj)this.hitWall(h.o,wd,[o[0]+d[0]*T,o[1]+d[1]*T,o[2]+d[2]*T]);else if(h?.obj){h.o.vx+=d[0]*2.2;h.o.vz+=d[2]*2.2;h.o.vy+=.8}
   L.push([o[0]+d[0]*T,o[1]+d[1]*T,o[2]+d[2]*T,hit,h&&!hit?h.n:null])}
  this.add('shot',{i:e.i,w:e.k,L,q});e.pit=clamp(e.pit+W.kick*(W.zoom&&e.zoom?.6:1),-1.5,1.5);if(dm){const D=dirOf(e.yaw,0),kb=e.k=='R'?dm*(this.vd?.12:.06):e.k=='B'?3:0;if(kb&&!f.hook){f.vx+=D[0]*kb;f.vz+=D[2]*kb;if(kb>5&&f.gr){f.vy=Math.max(f.vy,2.6);f.gr=0}}e.hits++;this.hurt(f,dm,e.i,e.k,hp,hd*2>W.c)}if(e.am<=0&&!W.bow)this.reload(e)}
 reload(e){const W=WPN[e.k];if(W.melee||W.bow||e.rl>0||e.am>=W.m)return;e.rl=W.rl;this.add('reload',{i:e.i,w:e.k})}
 /* 능력 */
 skill(e){const P=PCE[e.k],f=this.E[1-e.i];if(this.net&&'PK'.includes(e.k))return false;/* 분신·염동력은 서버가 만들어 보내 줌 */if(e.st>0)return false;const D=dirOf(e.yaw,e.pit),o=[e.x,e.y+EYE,e.z];
  if(e.held){const q=e.held;e.held=null;q.held=null;q.by=e.i;q.hot=1.4;q.hitd=0;q.vx=D[0]*27;q.vy=D[1]*27+1.2;q.vz=D[2]*27;this.add('throw',{i:e.i});return true}
  if(e.sk>0)return false;
  if(e.k=='P'){this.decs=this.decs.filter(d=>d.i!=e.i);this.decs.push({i:e.i,k:'P',x:e.x,y:e.y,z:e.z,yaw:e.yaw,t:DEC_T,vy:0});this.add('dec1',{i:e.i,x:e.x,y:e.y,z:e.z})}
  else if(e.k=='N'){e.fly=FLY_T*(this.fav=='N'?1.6:1);e.vy=6;e.gr=0;this.add('fly',{i:e.i})}
  else if(e.k=='B'){const h=this.ray(o,D,34);if(!h||h.t<1.5){this.add('nohook',{i:e.i});return false}e.hook={x:o[0]+D[0]*h.t,y:o[1]+D[1]*h.t,z:o[2]+D[2]*h.t,t:0};e.hook.top=this.ledge(h,e.hook);e.gr=0;this.add('hook',{i:e.i,...e.hook})}
  else if(e.k=='Q'){e.hid=HID_T;this.add('hide',{i:e.i})}
  else if(e.k=='R'){e.slam=1;e.vy=16;e.gr=0;e.vx=-Math.sin(e.yaw)*15;e.vz=-Math.cos(e.yaw)*15;this.add('leap',{i:e.i})}
  else{const x=f.x-e.x,y=f.y-e.y,z=f.z-e.z,l=hyp(x,y,z);if(f.hp>0&&!(f.hid>0)&&l<this.pull(e)&&(x*D[0]+y*D[1]+z*D[2])/l>.86&&this.see(e,f)){f.pull=.42;f.pf=e.i;f.hook=null;f.fly=0;f.slam=0;f.held&&(f.held.held=null,f.held=null);this.add('pull',{i:e.i,o:0})}
   else{let b=null,bs=.72;for(const q of this.objs){if(q.held)continue;const X=q.x-e.x,Y=q.y+.5-e.y-EYE,Z=q.z-e.z,m=hyp(X,Y,Z);if(m>this.pull(e))continue;const c=(X*D[0]+Y*D[1]+Z*D[2])/m;if(c>bs){bs=c;b=q}}if(!b){this.add('nohook',{i:e.i});return false}e.held=b;b.held=e;b.by=null;b.hot=0;this.add('pull',{i:e.i,o:1})}}
  e.sk=P.cd*(e.k==this.fav?FAV_CD:1);return true}
 /* 밀어내기와 바닥 */
 /* 그랩으로 맞힌 벽의 꼭대기: 바깥 모서리 a 를 지나 b 에 올라섬. 위에 다른 것이 얹혀 있으면 그 위까지 */
 ledge(h,p){let s=h.o;if(!s||h.obj||h.n&&h.n[1]>.5)return null;const A=this.solids();let u;
  if(s.cy){const x=p.x-s.x,z=p.z-s.z,l=hyp(x,z)||1;u=[x/l,z/l]}else if(h.n&&Math.abs(h.n[1])<.5)u=[h.n[0],h.n[2]];else u=[[p.x-s.x0,-1,0],[s.x1-p.x,1,0],[p.z-s.z0,0,-1],[s.z1-p.z,0,1]].sort((a,b)=>a[0]-b[0])[0].slice(1);
  const L=this.L-RAD;for(let n=0;n<6;n++){let ex,ez,d;if(s.cy){const v=n?[p.x-s.x,p.z-s.z]:u,l=hyp(...v)||1;u=[v[0]/l,v[1]/l];ex=s.x+u[0]*s.r;ez=s.z+u[1]*s.r;d=s.r}else{ex=u[0]?(u[0]>0?s.x1:s.x0):clamp(p.x,s.x0+.3,s.x1-.3);ez=u[1]?(u[1]>0?s.z1:s.z0):clamp(p.z,s.z0+.3,s.z1-.3);d=(u[0]?s.x1-s.x0:s.z1-s.z0)/2}
   const k=Math.min(.8,d),o=RAD+.06,y=s.y1,b=[clamp(ex-u[0]*k,-L,L),y,clamp(ez-u[1]*k,-L,L)];
   const q=A.find(q=>q!==s&&q.y1>y+STEP&&q.y0<y+TALL&&(q.cy?hyp(b[0]-q.x,b[2]-q.z)<q.r+RAD*.8:hyp(b[0]-clamp(b[0],q.x0,q.x1),b[2]-clamp(b[2],q.z0,q.z1))<RAD*.8));
   if(!q)return{a:[clamp(ex+u[0]*o,-L,L),y+.08,clamp(ez+u[1]*o,-L,L)],b};s=q}return null}
 push(e,r=RAD,tall=TALL){let hit=false;for(const s of this.solids()){if(e.y+tall<=s.y0+.01||e.y>=s.y1-.01)continue;if(s.y1-e.y<=STEP&&e.vy<=.1&&!(e.fly>0))continue;if(s.cy){const x=e.x-s.x,z=e.z-s.z,l=hyp(x,z)||.001,m=s.r+r;if(l<m){e.x=s.x+x/l*m;e.z=s.z+z/l*m;hit=true}}else{const cx=clamp(e.x,s.x0,s.x1),cz=clamp(e.z,s.z0,s.z1),x=e.x-cx,z=e.z-cz,l=hyp(x,z);if(l<r){hit=true;if(l>1e-4){e.x=cx+x/l*r;e.z=cz+z/l*r}else{const g=[[e.x-s.x0,-1,0],[s.x1-e.x,1,0],[e.z-s.z0,0,-1],[s.z1-e.z,0,1]].sort((a,b)=>a[0]-b[0])[0];if(g[1])e.x=g[1]<0?s.x0-r:s.x1+r;else e.z=g[2]<0?s.z0-r:s.z1+r}}}}
  const L=this.L-r;if(Math.abs(e.x)>L||Math.abs(e.z)>L){e.x=clamp(e.x,-L,L);e.z=clamp(e.z,-L,L);hit=true}return hit}
 floor(e,r=RAD*.7,up=STEP){let g=this.vd?-99:0;for(const s of this.solids()){if(s.y1>e.y+up||s.y1<=g)continue;const on=s.cy?hyp(e.x-s.x,e.z-s.z)<s.r+r*.6:e.x>s.x0-r&&e.x<s.x1+r&&e.z>s.z0-r&&e.z<s.z1+r;if(on)g=s.y1}return g}
 move(e,I,dt){const P=PCE[e.k],s=Math.sin(e.yaw),c=Math.cos(e.yaw);let mx=clamp(I.x||0,-1,1),mz=clamp(I.z||0,-1,1);const l=hyp(mx,mz);if(l>1){mx/=l;mz/=l}let v=this.spd?this.spd(e):P.v*(e.zoom?.55:1)*(e.chg>0?.72:1)*(e.st>0?0:1);const wx=(c*mx-s*mz)*v,wz=(-s*mx-c*mz)*v;
  if(e.pull>0){const f=this.E[e.pf],D=dirOf(f.yaw,0),tx=f.x+D[0]*2.1,tz=f.z+D[2]*2.1,ty=f.y+.15,k=Math.min(1,dt/Math.max(dt,e.pull));e.x+=(tx-e.x)*k;e.y+=(ty-e.y)*k;e.z+=(tz-e.z)*k;e.pull-=dt;e.vx=e.vy=e.vz=0;if(e.pull<=0){e.st=.32;this.add('pulled',{i:e.i})}this.push(e);return}
  if(e.hook&&e.hook.up){/* 벽 타고 올라서기 */const h=e.hook,T=h.top;let w=h.up==1?[T.a[0],T.a[2]]:[T.b[0],T.b[2]];h.t+=dt;if(h.up==1){e.y=Math.min(T.a[1],e.y+14*dt);if(e.y>=T.a[1]-.001||e.y>T.a[1])h.up=2}
   const x=w[0]-e.x,z=w[1]-e.z,l=hyp(x,z),m=Math.min(l,10*dt);if(l>1e-4){e.x+=x/l*m;e.z+=z/l*m}e.vx=e.vy=e.vz=0;e.gr=0;
   if(h.up==2&&l<=m+.02&&w[0]==T.b[0]&&w[1]==T.b[2]){e.hook=null;e.y=T.b[1];e.gr=1;this.add('land',{i:e.i,v:6})}return}
  if(e.hook){const h=e.hook,x=h.x-e.x,y=h.y-e.y-1,z=h.z-e.z,m=hyp(x,y,z);h.t+=dt;e.vx=x/m*25;e.vy=y/m*25;e.vz=z/m*25;const cut=I.jump&&h.t>.15;if(m<1.5||h.t>1.6||cut){if(h.top&&!cut&&m<3.5){h.up=1;h.x=h.top.b[0];h.y=h.top.b[1];h.z=h.top.b[2];e.vx=e.vy=e.vz=0;this.add('unhook',{i:e.i});return}e.hook=null;e.vx*=.45;e.vz*=.45;e.vy=Math.max(5.5,e.vy*.35);this.add('unhook',{i:e.i})}}
  else if(e.fly>0){e.fly-=dt;const a=Math.min(1,dt*7);e.vx+=(wx*1.25-e.vx)*a;e.vz+=(wz*1.25-e.vz)*a;const up=I.jump?6:e.y<3.2?3.5:-.6;e.vy+=(up-e.vy)*Math.min(1,dt*6);if(e.y>11)e.vy=Math.min(0,e.vy);if(e.fly<=0)this.add('fly0',{i:e.i})}
  else if(e.slam){if(e.slam==1&&e.vy<2){e.slam=2;e.vx*=.6;e.vz*=.6}if(e.slam==2)e.vy=-42;e.vx+=wx*dt*2;e.vz+=wz*dt*2;if(e.slam==1)e.vy-=GRAV*dt}
  else{const a=Math.min(1,dt*(e.gr?13:e.flo>0?.5:3.2));e.vx+=(wx-e.vx)*a;e.vz+=(wz-e.vz)*a;e.vy-=GRAV*dt;if(I.jump&&e.gr&&e.st<=0){e.vy=JUMP;e.gr=0;this.add('jump',{i:e.i})}}
  if(this.vd&&e.y<-9){/* 떨어짐: 피해를 받고 내 섬으로 */const[x,z]=this.sp[e.i];this.add('fall',{i:e.i,x:e.x,z:e.z});e.x=x;e.z=z;e.y=.4;e.vx=e.vy=e.vz=0;e.hook=null;e.slam=0;e.fly=0;e.st=.35;this.hurt(e,FALL_D,-1,'fall',null);return}
  this.carry(e,dt)}
 carry(e,dt){const n=Math.max(1,Math.ceil(hyp(e.vx,e.vy,e.vz)*dt/.3)),h=dt/n;for(let q=0;q<n;q++){e.x+=e.vx*h;e.z+=e.vz*h;e.y+=e.vy*h;const hit=this.push(e);if(hit&&e.hook&&e.hook.t>.25&&!e.hook.top){e.hook=null;e.vx*=.2;e.vz*=.2;e.vy=7;this.add('unhook',{i:e.i})}
   if(e.vy>0)for(const s of this.solids())if(!s.cy&&e.y+TALL>s.y0&&e.y+TALL<s.y0+.5&&e.x>s.x0&&e.x<s.x1&&e.z>s.z0&&e.z<s.z1)e.vy=0;
   const g=this.floor(e);if(e.y<=g+.001||e.gr&&e.vy<=0&&e.y-g<STEP&&!e.fly){const f=e.vy;if(!e.gr&&f<-3&&!(e.slam==2))this.add('land',{i:e.i,v:-f});e.y=g;if(e.vy<=0){e.vy=0;e.gr=1}if(e.slam==2){e.slam=0;this.slam(e)}}else if(e.y>g+.05)e.gr=0}}
 slam(e){const f=this.E[1-e.i],l=hyp(f.x-e.x,f.z-e.z);this.add('slam',{i:e.i,x:e.x,y:e.y,z:e.z});if(f.hp>0&&l<SLAM_R&&Math.abs(f.y-e.y)<2.6){this.hurt(f,SLAM_D*(l<1.6?1:mix(1,.45,(l-1.6)/(SLAM_R-1.6))),e.i,'slam',[f.x,f.y+1,f.z]);f.vy=6.5;f.gr=0;f.hook=null;f.slam=0;f.vx+=(f.x-e.x)/(l||1)*6;f.vz+=(f.z-e.z)/(l||1)*6}for(const d of this.decs)if(d.i!=e.i&&!d.dead&&hyp(d.x-e.x,d.z-e.z)<SLAM_R)this.breakDec(d,e.i);for(const w of this.walls)if(w.by!=e.i&&hyp((w.x0+w.x1)/2-e.x,(w.z0+w.z1)/2-e.z)<SLAM_R)this.hitWall(w,80,[w.x0,w.y0+1,w.z0]);for(const q of this.objs){const m=hyp(q.x-e.x,q.z-e.z);if(!q.held&&m<SLAM_R){q.vy=5;q.vx+=(q.x-e.x)/(m||1)*5;q.vz+=(q.z-e.z)/(m||1)*5}}}
 objStep(q,dt){if(q.held){const e=q.held,D=dirOf(e.yaw,clamp(e.pit,-.4,.9)),tx=e.x+D[0]*2+Math.cos(e.yaw)*.9,ty=e.y+1+D[1]*1.5,tz=e.z+D[2]*2-Math.sin(e.yaw)*.9,k=Math.min(1,dt*9);q.x+=(tx-q.x)*k;q.y+=(ty-q.y)*k;q.z+=(tz-q.z)*k;q.rt+=dt*3;q.vx=q.vy=q.vz=0;if(e.hp<=0){q.held=null;e.held=null}return}
  if(q.hot>0){q.hot-=dt;const f=this.E[1-q.by];if(!q.hitd&&f.hp>0){const n=3;for(let s=0;s<n;s++){const x=q.x+q.vx*dt*s/n,y=q.y+q.vy*dt*s/n+.5,z=q.z+q.vz*dt*s/n;if(hyp(f.x-x,f.z-z)<RAD+q.r+.15&&y>f.y-.3&&y<f.y+TALL+.4){q.hitd=1;this.hurt(f,THROW_D,q.by,'obj',[x,y,z]);f.vx+=q.vx*.3;f.vz+=q.vz*.3;f.vy=4;f.gr=0;q.vx*=-.15;q.vz*=-.15;break}}}for(const d of this.decs)if(d.i!=q.by&&!d.dead&&hyp(d.x-q.x,d.z-q.z)<1.1)this.breakDec(d,q.by)}
  const sp=hyp(q.vx,q.vy,q.vz);if(sp<.02&&q.rest)return;q.vy-=GRAV*dt;const n=Math.max(1,Math.ceil(sp*dt/.35)),h=dt/n,T={x:q.x,y:q.y,z:q.z,vy:q.vy,fly:1};for(let s=0;s<n;s++){T.x+=q.vx*h;T.z+=q.vz*h;T.y+=q.vy*h;if(this.push(T,q.r,q.r*1.6)){if(sp>8)this.add('clunk',{x:T.x,y:T.y,z:T.z});q.vx*=-.35;q.vz*=-.35;if(q.hot>0)q.hot=Math.min(q.hot,.1)}const g=this.floor(T,q.r*.5,.35);if(T.y<=g){T.y=g;if(q.vy<-5)this.add('clunk',{x:T.x,y:T.y,z:T.z});q.vy=q.vy<-3?-q.vy*.35:0;const k=Math.exp(-h*5);q.vx*=k;q.vz*=k}}q.rt+=hyp(q.vx,q.vz)*dt*1.4;q.rest=T.y==q.y&&q.vy==0;q.x=T.x;q.y=T.y;q.z=T.z;if(q.y<-14){q.x=q.hx;q.z=q.hz;q.y=6;q.vx=q.vy=q.vz=0;q.hot=0}}
 step(dt,In){this.clock(dt);for(const e of this.E)this.stepE(e,In[e.i],dt);this.stepW(dt)}
 clock(dt){this.t+=dt;if(!this.over){this.left-=dt;if(this.left<=0){this.left=0;const[a,d]=this.E,r=a.hp/a.mh-d.hp/d.mh;this.end(r>.0001?0:1,'time')}}}
 stepE(e,I,dt){if(this.over||!I)I={};if(e.hp<=0){e.dead=(e.dead||0)+dt;e.vy-=GRAV*dt;e.y=Math.max(this.floor(e),-9,e.y+e.vy*dt);return}
   if(I.yaw!=null){e.yaw=I.yaw;e.pit=clamp(I.pit,-1.5,1.5)}e.zoom=WPN[e.k].zoom&&I.zoom&&!e.rl?1:0;e.cd=Math.max(0,e.cd-dt);e.sk=Math.max(0,e.sk-dt);e.st=Math.max(0,e.st-dt);if(e.hid>0&&(e.hid-=dt)<=0){e.hid=0;this.add('show',{i:e.i})}e.heat=Math.max(0,(e.heat||0)-dt*1.6);if(e.rl>0){e.rl-=dt;if(e.rl<=0){e.rl=0;e.am=WPN[e.k].m;this.add('loaded',{i:e.i})}}
   if(!this.over){if(I.reload)this.reload(e);if(I.skill)this.skill(e);if(WPN[e.k].bow)this.bow(e,I,dt);else if(I.fire)this.fire(e)}this.move(e,I,dt)}
 stepW(dt){/* 둘이 겹치지 않게 */const[a,b]=this.E;if(a.hp>0&&b.hp>0&&Math.abs(a.y-b.y)<TALL){const x=b.x-a.x,z=b.z-a.z,l=hyp(x,z)||.001,m=RAD*2;if(l<m){const k=(m-l)/2/l;a.x-=x*k;a.z-=z*k;b.x+=x*k;b.z+=z*k;this.push(a);this.push(b)}}
  for(const q of this.objs)this.objStep(q,dt);
  for(const d of this.decs){d.t-=dt;d.vy-=GRAV*dt;const g=this.floor(d);d.y=Math.max(g,d.y+d.vy*dt);if(d.y<=g)d.vy=0;if((d.t<=0||d.y<-9)&&!d.dead){d.dead=1;this.add('dec0',{x:d.x,y:d.y,z:d.z,c:d.i})}}this.decs=this.decs.filter(d=>!d.dead);
  for(const w of this.walls){w.a=Math.min(1,w.a+dt*5);w.t-=dt;if(w.t<=0&&!w.dead){w.dead=1;this.add('wall0',{x:(w.x0+w.x1)/2,z:(w.z0+w.z1)/2,y:w.y0,w:w.x1-w.x0,d:w.z1-w.z0,c:w.by,q:1})}}this.walls=this.walls.filter(w=>!w.dead)}
}
/* ───── 봇 ───── lv 0~5 */
const hurt1=(S,e)=>e.lh>S.t-.6;
const BOTL={err:[.13,.095,.068,.048,.034,.025],rea:[.85,.65,.48,.35,.26,.2],turn:[2.6,3.4,4.6,6,7.5,9.5],fool:[1,.9,.75,.6,.5,.4],gap:[.55,.4,.25,.12,.04,0]};
const BEST={P:12,N:8,B:22,R:4.5,Q:14,K:1.9};
class Brain{constructor(S,i,lv){this.S=S;this.i=i;this.lv=clamp(Math.round(lv),0,5);const e=S.E[i];this.yaw=e.yaw;this.pit=0;this.st=0;this.sv=S.rnd()<.5?-1:1;this.nx=0;this.seen=0;this.ex=0;this.ey=0;this.fm=0;this.goal=null;this.gt=0;this.lp=[e.x,e.z];this.stk=0;this.last={x:0,z:0};
  /* 길찾기 격자 1m: H 는 그 칸 바닥 높이, 99 는 막힘 */const n=this.n=S.L*2,H=this.H=new Float32Array(n*n);for(let j=0;j<n;j++)for(let k=0;k<n;k++){const x=k-S.L+.5,z=j-S.L+.5,on=(q,m)=>q.cy?hyp(x-q.x,z-q.z)<q.r+m:x>q.x0-m&&x<q.x1+m&&z>q.z0-m&&z<q.z1+m;let h=S.vd?99:0;for(const q of S.S)if(q.y1<3&&on(q,S.vd&&q.y1<.01?-.25:0)&&(h==99||q.y1>h)&&q.y0<2)h=q.y1;if(h<99&&S.S.some(q=>q.y1>h+.95&&q.y0<h+1.5&&on(q,.42)))h=99;H[j*n+k]=h}}
 at(x,z){const n=this.n,L=this.S.L;return clamp(Math.floor(z+L),0,n-1)*n+clamp(Math.floor(x+L),0,n-1)}
 /* 발 디딜 곳이 있는지 (바닥 없는 맵) */
 solid(x,z){return!this.S.vd||this.S.S.some(q=>q.y1>-1&&q.y0<.5&&(q.cy?hyp(x-q.x,z-q.z)<q.r:x>q.x0&&x<q.x1&&z>q.z0&&z<q.z1))}
 path(fx,fz,tx,tz){const n=this.n,H=this.H,L=this.S.L,a=this.at(tx,tz),b=this.at(fx,fz);if(a==b)return[tx,tz];const D=new Int16Array(n*n).fill(-1),q=[a];D[a]=0;let near=a,nd=1e9;const go=(u,v)=>{/* u 에서 v 로 걸어갈 수 있나 */const x=H[u]==99?0:H[u],y=H[v];return y!=99&&y-x<=.56};for(let h=0;h<q.length&&D[b]<0;h++){const c=q[h],x=c%n,z=c/n|0;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1]]){const X=x+i,Z=z+j,k=Z*n+X;if(X<0||Z<0||X>=n||Z>=n||D[k]>=0||H[k]==99&&k!=b||c!=a&&!go(k,c))continue;D[k]=D[c]+1;q.push(k)}}
  if(D[b]<0){/* 못 가는 곳(탑 위 등): 아래로 가까이 */return[tx,tz]}let c=b;for(let s=0;s<3;s++){const x=c%n,z=c/n|0;let m=c;for(const[i,j]of[[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){const X=x+i,Z=z+j,k=Z*n+X;if(X<0||Z<0||X>=n||Z>=n||D[k]<0||D[k]>=D[m]||k!=a&&!go(c,k)||i&&j&&(D[z*n+X]<0||D[Z*n+x]<0||H[z*n+X]!=H[c]||H[Z*n+x]!=H[c]))continue;m=k}c=m}return[c%n-L+.5,(c/n|0)-L+.5]}
 act(dt){const S=this.S,e=S.E[this.i],f=S.E[1-this.i],lv=this.lv,R=S.rnd,I={x:0,z:0};if(e.hp<=0)return I;this.st-=dt;this.fm-=dt;this.gt-=dt;
  /* 누구를 볼까 (분신에 속기) */let T=f;const dc=S.decs.find(d=>d.i!=this.i);if(dc){if(this.dq!=dc){this.dq=dc;this.fool=R()<BOTL.fool[lv]?.8+R()*2.2:0}this.fool-=dt;if(this.fool>0&&S.see(e,dc))T=dc}
  const dx=T.x-e.x,dz=T.z-e.z,d=hyp(dx,dz)||.01,hid=T===f&&f.hid>0&&d>2.6,vis=T.hp===0||hid?false:S.see(e,T,1)||S.see(e,T,1.6);if(vis){this.seen+=dt;this.mem=[T.x,T.z]}else this.seen=Math.max(0,this.seen-dt*2);
  /* 겨누기: 조금씩 틀림 */if(this.st<=0){this.st=.25+R()*.45;const k=BOTL.err[lv]*(1+hyp(f.vx,f.vz)/11)*(T.gr===0?1.3:1);this.ex=(R()+R()-1)*k*1.6;this.ey=(R()+R()-1)*k;if(R()<.45)this.sv*=-1}
  const ty=vis?Math.atan2(-dx,-dz)+this.ex:this.hd??e.yaw,tp=vis?Math.atan2(T.y+1.05-e.y-EYE,d)+this.ey:0;let dy=((ty-e.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;const ts=BOTL.turn[lv]*dt*(.35+Math.min(1,Math.abs(dy)*2.2));I.yaw=e.yaw+clamp(dy,-ts,ts);I.pit=e.pit+clamp(tp-e.pit,-ts*.8,ts*.8);
  const on=vis&&Math.abs(dy)<Math.max(.05,Math.atan(.75/d))&&this.seen>BOTL.rea[lv];
  /* 움직이기 */let want=BEST[e.k],wx=0,wz=0;if(vis&&!(e.k=='K'&&d>2.4)){const ux=dx/d,uz=dz/d,g=clamp((d-want)/4,-1,1);wx=ux*g+uz*this.sv*.85;wz=uz*g-ux*this.sv*.85;if(e.rl>0&&d<12){wx-=ux*.8;wz-=uz*.8}}else{if(this.gt<=0||!this.goal){this.gt=.3;const m=this.mem||[f.x,f.z],k=!hid&&(S.t-Math.max(f.lf,0)<2||S.t%7<3)?[f.x,f.z]:m;this.goal=this.path(e.x,e.z,...k)}wx=this.goal[0]-e.x;wz=this.goal[1]-e.z;const l=hyp(wx,wz)||1;wx/=l;wz/=l;if(!vis)this.hd=Math.atan2(-wx,-wz)}
  const l=hyp(wx,wz)||1;if(l>1){wx/=l;wz/=l}if(S.vd&&e.y>-1&&!(e.fly>.5)){/* 낭떠러지 피하기 */const ok=(a,b)=>this.solid(e.x+a*.9,e.z+b*.9)&&this.solid(e.x+a*1.7,e.z+b*1.7);if(!ok(wx,wz)){let g=null;for(const t of[.7,-.7,1.4,-1.4,2.2,-2.2,3.1]){const a=wx*Math.cos(t)-wz*Math.sin(t),b=wx*Math.sin(t)+wz*Math.cos(t);if(ok(a,b)){g=[a,b];break}}this.sv*=-1;[wx,wz]=g||[0,0]}}const s=Math.sin(I.yaw),c=Math.cos(I.yaw);I.x=c*wx-s*wz;I.z=-(s*wx+c*wz);
  this.nx+=dt;if(this.nx>.3){const m=hyp(e.x-this.lp[0],e.z-this.lp[1]);this.stk=m<.35&&l>.3?this.stk+1:0;this.lp=[e.x,e.z];this.nx=0;if(this.stk>=1){I.jump=1;this.sv*=-1;if(this.stk>3)this.gt=0}else if(vis&&lv>1&&R()<.06+lv*.02)I.jump=1}
  if(e.fly>0)I.jump=e.y<(4+lv*.5);
  /* 쏘기 */const W=WPN[e.k];if(W.zoom)I.zoom=vis&&d>7;if(on&&this.fm<=0){const rng=e.k=='R'?15:e.k=='K'?W.reach+.3:60;if(d<rng){I.fire=1;if(W.melee){/* 봇 킹은 사람보다 잘 붙어서, 휘두르는 사이를 벌림 */if(e.cd<=0)this.fm=W.r+[1,.8,.6,.45,.3,.2][lv]*(.6+R()*.8)}else if(!W.auto)this.fm=BOTL.gap[lv]*(.5+R());else if(R()<dt*1.6)this.fm=BOTL.gap[lv]*1.5}}
  /* 활: 겨냥한 만큼 당겼다가 놓음 */if(W.bow){if(!(e.chg>0))this.cq=clamp(1+Math.floor(R()*3)+Math.round(lv/2)-(d<6?1:0),1,5);I.fire=vis||e.chg>0?1:0;if(e.chg>0&&on&&bowQ(e.chg)>=this.cq&&!(e.hid>.4))I.fire=0}
  if(!vis&&e.am<W.m*.5)I.reload=1;
  /* 능력 */if(e.held){if(vis&&Math.abs(dy)<.07&&this.seen>.25)I.skill=1}else if(e.sk<=0&&R()<dt*(.9+lv*.7)){const hurt=e.lh>S.t-1;if(e.k=='P')I.skill=vis&&(hurt||R()<.3);else if(e.k=='N')I.skill=vis&&d<24;else if(e.k=='B'){if(vis&&(d<9||hurt)){this.hk=1}}else if(e.k=='Q')I.skill=vis&&(hurt||d<9);else if(e.k=='R')I.skill=vis&&d<15&&d>5&&Math.abs(dy)<.3&&[7,10,12].every(t=>this.solid(e.x-Math.sin(I.yaw)*t,e.z-Math.cos(I.yaw)*t));else I.skill=vis&&d<S.pull(e)-1&&Math.abs(dy)<.35}
  /* 높은 자리 쓰기: 비숍은 그랩으로, 나이트는 날아서. 상대가 너무 붙으면 다른 자리로 */const pr=S.pr,up=pr&&e.y>4&&e.gr;if(up&&vis){I.x=I.z=0;I.jump=0}
  if(pr&&e.k=='B'&&e.sk<=0&&lv>0&&(!up||d<9||hurt1(S,e))){let b=null,bs=-9;for(const[x,y,z]of pr){const X=x-e.x,Y=y-.35-e.y-EYE,Z=z-e.z,m=hyp(X,Y,Z);if(m<5||m>33)continue;const D=[X/m,Y/m,Z/m],h=S.ray([e.x,e.y+EYE,e.z],D,34);if(!h||h.t<m-3.2)continue;const v=Math.min(26,hyp(x-f.x,z-f.z))+R()*4;if(v>bs){bs=v;b=[Math.atan2(-X,-Z),Math.asin(Y/m)]}}if(b){I.yaw=b[0];I.pit=b[1];I.skill=1;I.fire=0;this.hk=0}}
  /* 나이트 맵: 날면서 위를 돌며 쏨 */if(S.fav=='N'&&e.k=='N'){if(e.sk<=0&&e.fly<=0&&lv>0&&vis&&d<26&&R()<dt*4)I.skill=1;if(e.fly>0)I.jump=e.y<7}
  if(this.hk){/* 그랩: 뒤쪽이나 옆의 높은 곳으로 */let b=null,bs=-9;for(let n=0;n<7;n++){const y=R()*TAU,p=.05+R()*.5,D=dirOf(y,p),h=S.ray([e.x,e.y+EYE,e.z],D,32);if(h&&h.t>6&&h.o){const x=e.x+D[0]*h.t,z=e.z+D[2]*h.t,v=Math.min(24,hyp(x-f.x,z-f.z))+R()*3;if(v>bs){bs=v;b=[y,p]}}}this.hk=0;if(b){I.yaw=b[0];I.pit=b[1];I.skill=1;I.fire=0}}
  return I}}

/* 온라인: 내 기물 상태 중 주고받는 것 */
const NF=['x','y','z','vx','vy','vz','gr','fly','slam','pull','pf','hid','chg','st','sk','cd','rl','am','heat','hp','hook'],NE=['x','y','z','yaw','pit','vx','vz','gr','fly','slam','rl','zoom','hp','pull','st','hid','chg'];
/* ═════ 마스터G의 결투장 규칙 ═════ 기물은 겉모습만. 무기 4칸(메인·서브·근접·보조), 탄창+여분, 반동, 6분 5점 내기.
   d 피해, hd 머리 배수, r 간격, m 탄창, rs 여분, rl 재장전, s 퍼짐, c 알 수, f0·f1·lo 거리 약화, kv·kh 반동(위·옆), v 들었을 때 빠르기 */
const AWD={
 sr:{n:'저격총',q:0,d:100,hd:2.5,zm:1.5,r:1.5,m:5,rs:10,rl:2.5,s:.07,zs:.0006,c:1,f0:99,f1:100,lo:1,kv:.075,kh:.012,zoom:1,w:20,t:'조준하고 맞히면 1.5배',ab:'조준'},
 ar:{n:'돌격소총',q:0,d:24,hd:40/24,r:.125,m:30,rs:60,rl:2,s:.011,c:1,f0:25,f1:55,lo:.7,kv:.0085,kh:.0062,auto:1,w:15,t:'어느 거리든 무난해요'},
 mp:{n:'기관단총',q:0,d:16,hd:1.5,r:.077,m:35,rs:70,rl:1.7,s:.02,c:1,f0:12,f1:30,lo:.55,kv:.0056,kh:.0072,auto:1,w:9,t:'빠르게 쏘고 가까이서 세요'},
 sg:{n:'샷건',q:0,d:17,hd:1,r:.95,m:6,rs:12,rl:2.2,s:.072,c:10,f0:6,f1:18,lo:.2,kv:.055,kh:.01,w:5,t:'바로 앞에서 가장 세요'},
 bw:{n:'활',q:0,d:0,hd:1.4,r:.35,m:1,rs:14,rl:0,s:.004,c:1,f0:26,f1:60,lo:.75,kv:0,kh:0,bow:1,w:16,t:'오래 당길수록 세져요 (5단)',ab:'모아 쏘기'},
 ps:{n:'권총',q:1,d:28,hd:50/28,r:.2,m:12,rs:24,rl:1.2,s:.009,c:1,f0:20,f1:45,lo:.6,kv:.013,kh:.003,w:12,t:'반동이 약하고 정확해요'},
 rv:{n:'리볼버',q:1,d:60,hd:110/60,r:.45,m:6,rs:12,rl:2,s:.008,c:1,f0:22,f1:50,lo:.6,kv:.036,kh:.006,w:13,t:'느리지만 아파요 · 난사',ab:'난사'},
 ap:{n:'연사권총',q:1,d:15,hd:1.5,r:.07,m:18,rs:36,rl:1.5,s:.026,c:1,f0:9,f1:24,lo:.5,kv:.0095,kh:.0115,auto:1,w:7,t:'빠르지만 많이 흔들려요'},
 kn:{n:'단검',q:2,d:50,r:.4,reach:2.4,cone:.6,v:1.2,t:'뒤에서 찌르면 즉사 · 대쉬',ab:'대쉬',cd:4},
 kt:{n:'카타나',q:2,d:75,r:.55,reach:3.1,cone:.5,v:1.08,t:'1초 동안 총알 튕겨내기',ab:'튕겨내기',cd:60},
 gs:{n:'대검',q:2,d:160,r:1.1,reach:3.9,cone:.35,v:1,t:'느리지만 가장 세고 길어요'},
 sd:{n:'방패',q:2,d:30,r:.5,reach:1.8,cone:.6,v:.85,t:'정면 피해 400까지 막기'},
 fr:{n:'수류탄',q:3,t:'2초 뒤 폭발. 나도 맞아요'},fl:{n:'섬광탄',q:3,t:'보면 화면이 하얘져요'},sm:{n:'연막탄',q:3,t:'6초 동안 시야를 가려요'},pd:{n:'점프패드',q:3,t:'높이 뛰기 · 상대도 사용'}};
const AW_L=[['sr','ar','mp','sg','bw'],['ps','rv','ap'],['kn','kt','gs','sd'],['fr','fl','sm','pd']],AW_Q=['메인','서브','근접','보조'];
const A_HP=300,A_V=6.4,A_T=360,A_OT=60,A_WIN=5,A_INV=10,A_DEAD=3,A_SH=400,A_PICK=20,A_RF=40,BOWA=[20,42,65,88,110],SMK_R=3.1,SMK_T=6,PAD_T=20,BST={d:45,r:.35,reach:2.1,cone:.45,v:1.1,n:'부서진 방패'};
const loFix=l=>{const ok=(q,v,d)=>AW_L[q].includes(v)?v:d;l=l&&typeof l=='object'?l:{};const b=Array.isArray(l.b)?l.b:[],x=ok(3,b[0],'fr');let y=ok(3,b[1],'sm');if(y==x)y=AW_L[3].find(v=>v!=x);return{m:ok(0,l.m,'ar'),s:ok(1,l.s,'ps'),c:ok(2,l.c,'kn'),b:[x,y]}};
const loRnd=r=>{const p=l=>l[Math.floor(r()*l.length)],x=p(AW_L[3]);return{m:p(AW_L[0]),s:p(AW_L[1]),c:p(AW_L[2]),b:[x,p(AW_L[3].filter(v=>v!=x))]}};
/* 반동: 몇 번째 총알인지에 따라 정해진 모양 (위, 옆) */
const kickOf=(k,n)=>{const W=AWD[k];if(!W.auto)return[W.kv,W.kh*(n%2?1:-1)];const g=k=='ar'?8:6;return[W.kv*(n<2?.7:n<g?1:k=='ap'?.5:.28),W.kh*Math.sin(n*(k=='ar'?.62:k=='mp'?.8:1.05)+.4)*(n<g?.35:1.25)]};
/* 훈련장 */
MAPS.range={n:'훈련장',L:24,mk(){const S=[box(0,0,-22.6,20,6,.8,'tgtw')];for(const s of[-1,1])S.push(box(9*s,0,4,3.4,1.25,.8,'tcov'),box(-15*s,0,-6,2.4,2.4,2.4,'tbox'),box(17*s,0,9,6,2.4,6,'tdeck'));for(let i=0;i<5;i++)S.push(box(17-3.4-i*.8,0,9,.8,2-i*.4,3,'tstep'));return{S,O:[],sp:[[0,15,0],[0,3,Math.PI]]}}};
/* 높은 곳으로 가는 붙박이 점프패드 [x,y,z,힘] */
const APADS={board:[[6.5,0,-15.5,11.5],[-6.5,0,15.5,11.5]],toy:[[14.2,0,-9,16.5],[-14.2,0,9,16.5],[-12.5,0,1,17],[12.5,0,-1,17]],keep:[[13.2,2.6,-17,15.5],[-13.2,2.6,17,15.5],[10,0,10,11.5],[-10,0,-10,11.5]],arcade:[[-8.3,0,-10.5,11],[8.3,0,10.5,11]],sky:[[0,0,-2.6,14],[0,0,2.6,14]],range:[[-17,0,3,11.5]]};
const ANF=['x','y','z','vx','vy','vz','gr','hp','lo','sl','tt','mg','rs','th','sh','bk','kc','dc','df','ds','dx','dz','bl','zt','inv','rd','sw','cs','rl','chg','sn','ls','heat','hl','fan','pu','pv','s0'],ANE=['x','y','z','yaw','pit','vx','vz','gr','hp','wk','bk','sh','df','ds','zoom','rl','chg','inv','hl'];
class ASim extends Sim{
 constructor(a,d,map='board',rnd=Math.random,o={}){super(a,d,map,rnd);this.ar=1;this.tr=o.tr?1:0;this.objs=[];this.left=o.tr?1e9:A_T;this.ot=0;this.pt=[0,0];this.nd=[];this.smk=[];this.rf=[];this.tg={z:7,x:0};this.nid=1;this.NF=ANF;this.NE=ANE;this.fav='';this.pads=(APADS[map]||[]).map(([x,y,z,v])=>({id:this.nid++,x,y,z,v,t:1e9,by:-1}));
  for(const e of this.E){Object.assign(e,{hp:A_HP,mh:A_HP,sk:0,kc:0,dc:0,inv:0,rd:1,nl:null,mo:o.mo?.[e.i]?1:0,s0:[e.x,e.z],kl:0,de:0});this.equip(e,loFix(o.lo?.[e.i]))}}
 equip(e,lo){e.lo=lo;const g=[AWD[lo.m],AWD[lo.s]];Object.assign(e,{sl:0,pv:0,tt:0,mg:g.map(w=>w.m),rs:g.map(w=>w.rs),th:[1,1],sh:A_SH,bk:0,df:0,ds:0,dx:0,dz:0,bl:0,zt:0,sw:.3,cs:[0,0,0,0],rl:0,chg:0,sn:0,ls:9,heat:0,hl:0,fan:0,pu:0,zoom:0});e.wk=this.wkOf(e)}
 wkOf(e){return e.sl==0?e.lo.m:e.sl==1?e.lo.s:e.sl==2?e.lo.c:e.lo.b[e.tt]}
 W(e){return e.sl==2&&e.bk?BST:AWD[this.wkOf(e)]}
 spd(e){const W=this.W(e);return A_V*(W.v||1)*(e.zoom?.5:1)*(e.chg>0?.75:1)*(e.df>0?.8:1)}
 smoky(a,b){for(const s of this.smk){if(s.g<.5)continue;const ax=a.x,ay=a.y+1.3,az=a.z,dx=b.x-ax,dy=b.y+1-ay,dz=b.z-az,l=dx*dx+dy*dy+dz*dz||1,t=clamp(((s.x-ax)*dx+(s.y+1.2-ay)*dy+(s.z-az)*dz)/l,0,1);if(hyp(ax+dx*t-s.x,ay+dy*t-s.y-1.2,az+dz*t-s.z)<SMK_R*.85)return true}return false}
 clr(a,b,h=1){return super.see(a,b,h)}
 see(a,b,h=1){return super.see(a,b,h)&&!this.smoky(a,b)}
 body(e,o,d,mx){const t=e.ds>0?1.05:TALL,h=rayCyl({x:e.x,z:e.z,r:RAD+.06,y0:e.y,y1:e.y+t},o,d,mx);return h?{...h,hd:!(e.ds>0)&&o[1]+d[1]*h.t>e.y+TALL*.7}:null}
 front(e,x,z,c=.42){const a=x-e.x,b=z-e.z,l=hyp(a,b)||1;return(-Math.sin(e.yaw)*a-Math.cos(e.yaw)*b)/l>c}
 /* 피해. from 은 피해가 온 자리 [x,z] */
 hurt(e,n,by,src,p,hd,from){if(this.net||this.over||e.hp<=0||e.inv>0)return 0;n=Math.round(n);if(n<=0)return 0;const b=this.E[by];if(!from&&b&&b!==e)from=[b.x,b.z];
  if(e.sl==2&&e.lo.c=='sd'&&!e.bk&&e.sw<=0&&from&&src!='back'&&this.front(e,...from)){const a=Math.min(e.sh,n);e.sh-=a;n-=a;this.add('blk',{i:e.i,by,n:a,sh:e.sh,p});if(e.sh<=0){e.bk=1;e.cs[2]=.4;e.pu=0;this.add('brk',{i:e.i});const f=this.E[1-e.i];if(f.hp>0&&!(f.inv>0)){const l=hyp(f.x-e.x,f.z-e.z);if(l<3.2&&this.front(e,f.x,f.z,.2)&&Math.abs(f.y-e.y)<2){this.hurt(f,20,e.i,'K',[f.x,f.y+1,f.z],0);f.vx+=(f.x-e.x)/(l||1)*11;f.vz+=(f.z-e.z)/(l||1)*11;f.vy=3;f.gr=0}}}if(n<=0)return a}
  e.lh=this.t;if(b&&b!==e)b.dmg+=Math.min(n,e.hp);e.hp=Math.max(0,e.hp-n);this.add('hurt',{i:e.i,by,n,src:src=='back'?'K':src,p,hd:!!hd,bs:src=='back'?1:0});
  if(e.hp<=0){if(this.tr&&!e.i){e.hp=A_HP;this.add('heal',{i:0});return n}this.die(e,by,src,hd)}return n}
 die(e,by,src,hd){e.dead=0;e.zoom=0;e.fan=0;e.chg=0;e.hl=0;e.df=0;e.ds=0;e.de++;const k=by===e.i||!(by>=0)?1-e.i:by,K=this.E[k];if(!this.tr)this.pt[k]++;K.kl++;
  if(K.hp>0){K.hp=Math.min(A_HP,K.hp+100);[K.lo.m,K.lo.s].forEach((w,i)=>{const W=AWD[w],T=W.m+W.rs,c=K.mg[i]+K.rs[i];K.rs[i]+=Math.min(T-c,Math.ceil(T/2))});if(K.lo.c=='sd'){K.sh=K.bk?A_SH/2:Math.min(A_SH,K.sh+A_SH/2);K.bk=0}}
  this.add('kill',{i:e.i,by:k,me:by===e.i||!(by>=0)?1:0,src,w:by>=0&&by!==e.i?this.E[by].wk:'',hd:!!hd,pt:[...this.pt]});
  if(!this.tr&&(this.pt[k]>=A_WIN||this.ot))this.end(k,'ko')}
 clock(dt){this.t+=dt;if(this.over||this.tr)return;this.left-=dt;if(this.left<=0){const[a,b]=this.pt;if(a!=b)this.end(a>b?0:1,'time');else if(!this.ot){this.ot=1;this.left=A_OT;this.add('ot',{})}else{this.left=0;this.end(-1,'time')}}}
 /* 되살아날 자리: 상대와 가장 멀고, 안 보이고, 방금 쓰러진 곳이 아닌 곳 */
 spots(){if(this.cand)return this.cand;const C=this.cand=[],L=this.L;for(let x=-L+1.5;x<L-1;x+=1.5)for(let z=-L+1.5;z<L-1;z+=1.5){const T={x,y:3.1,z,vy:0,fly:1},y=this.floor(T,RAD*.7,0);if(y<-1||y>3)continue;const Q={x,y,z,vy:0,fly:1};if(this.push(Q,RAD+.25)||this.pads.some(p=>hyp(p.x-x,p.z-z)<1.6))continue;if(this.vd&&![[1,0],[-1,0],[0,1],[0,-1]].every(([a,b])=>this.floor({x:x+a*1.3,y:y+.3,z:z+b*1.3})>-1))continue;C.push([x,y,z])}return C}
 spawn(e){if(this.tr&&e.i&&this.tg.m!='bot'){Object.assign(e,{x:this.tg.x,y:0,z:this.tg.z,vx:0,vy:0,vz:0,gr:1,hp:A_HP,dead:0,inv:0,rd:1,yaw:Math.PI,pit:0});this.equip(e,e.lo);this.add('spawn',{i:1,x:e.x,y:0,z:e.z,yaw:e.yaw});return}const f=this.E[1-e.i],o=[e.x,e.z];let b=null,bs=-1e9;for(const[x,y,z]of this.spots()){const q={x,y,z},d=hyp(x-f.x,z-f.z);let s=d+this.rnd()*3;if(s<bs-.1&&b)continue;if(f.hp>0&&d<60&&super.see(f,q,1))s-=45;if(hyp(x-o[0],z-o[1])<6)s-=14;for(const n of this.nd)if(hyp(x-n.x,z-n.z)<8)s-=25;for(const n of this.smk)if(hyp(x-n.x,z-n.z)<5)s-=8;if(s>bs){bs=s;b=q}}b=b||{x:this.sp[e.i][0],y:0,z:this.sp[e.i][1]};
  const c0=Math.atan2(b.x,b.z);let yw=c0,ys=-9;for(let n=0;n<16;n++){const a=c0+n*.3927,h=this.ray([b.x,b.y+EYE,b.z],dirOf(a,0),30,1),v=Math.min(18,h?h.t:30)-Math.min(n,16-n)*.9;if(v>ys){ys=v;yw=a}}
  Object.assign(e,{x:b.x,y:b.y+.02,z:b.z,vx:0,vy:0,vz:0,gr:1,hp:A_HP,dead:0,inv:A_INV,rd:0,s0:[b.x,b.z],yaw:yw,pit:0});if(this.tr)e.inv=e.i?.2:0;this.equip(e,e.nl||e.lo);e.nl=null;this.add('spawn',{i:e.i,x:e.x,y:e.y,z:e.z,yaw:e.yaw})}
 /* 장비 바꾸기: 쓰러져 있거나 무적일 때만 (훈련장은 언제나) */
 setLo(i,lo,ok){const e=this.E[i];lo=loFix(lo);if(e.hp<=0){e.nl=lo;return true}if(this.tr||e.inv>0){if(JSON.stringify(lo)!=JSON.stringify(e.lo))this.equip(e,lo);if(ok)e.rd=1;return true}return false}
 use(e){if(e.inv>0)e.inv=0}
 stepE(e,I,dt){if(this.over||!I)I={};if(e.hp<=0){e.dead=(e.dead||0)+dt;e.vy-=GRAV*dt;e.y=Math.max(this.floor(e),-9,e.y+e.vy*dt);if(!this.net&&!this.over&&e.dead>=(this.tr?1:A_DEAD))this.spawn(e);return}
  if(I.yaw!=null){e.yaw=I.yaw;e.pit=clamp(I.pit,-1.5,1.5)}
  for(let q=0;q<4;q++)e.cs[q]=Math.max(0,e.cs[q]-dt);for(const k of['kc','dc','df','bl','sw'])if(e[k]>0)e[k]=Math.max(0,e[k]-dt);e.ls+=dt;if(e.ls>.3+this.W(e).r)e.sn=0;e.heat=Math.max(0,e.heat-dt*1.8);
  if(e.inv>0){const m=hyp(e.x-e.s0[0],e.z-e.s0[1]);if(e.rd&&m>.6||m>2.5)e.inv=Math.min(e.inv,2);e.inv=Math.max(0,e.inv-dt);if(e.inv<=0)this.add('inv0',{i:e.i})}
  if(!this.over&&I.sel)this.pick(e,I.sel-1);const W=this.W(e);
  const z=W.zoom&&I.zoom&&!(e.rl>0)&&!(e.sw>0)?1:0;e.zoom=z;e.zt=z?e.zt+dt:0;
  if(e.rl>0&&(e.rl-=dt)<=0){e.rl=0;const s=e.sl,n=Math.min(W.m-e.mg[s],e.rs[s]);e.mg[s]+=n;if(!this.tr)e.rs[s]-=n;this.add('loaded',{i:e.i})}
  if(!this.over){if(I.reload)this.reload(e);if(I.skill)this.skill(e);if(e.fan>0)this.fanStep(e);else if(e.sl==3)this.toss(e,I);else if(W.bow)this.bow(e,I,dt);else if(I.fire)this.fire(e)}
  this.move(e,I,dt);if(e.gr)for(const p of this.pads)if(hyp(e.x-p.x,e.z-p.z)<.85&&Math.abs(e.y-p.y)<.4){e.vy=p.v;e.gr=0;e.ds=0;this.add('pad',{i:e.i,x:p.x,y:p.y,z:p.z});break}}
 pick(e,s){let wt=-1;if(s>3){wt=s-4;if(!(e.th[wt]>0))return;if(e.sl!=3){e.tt=wt;s=3}else if(e.tt==wt)return;else s=3}if(s==3&&e.sl==3){const t=1-e.tt;if(e.th[t]>0){e.tt=t;e.hl=0;this.add('swap',{i:e.i})}}else{if(s==3){if(!(e.th[0]+e.th[1]>0))return;if(!(e.th[e.tt]>0))e.tt=1-e.tt}if(s==e.sl||s<0||s>3)return;e.pv=e.sl==3?e.pv:e.sl;e.sl=s;this.add('swap',{i:e.i})}e.rl=0;e.chg=0;e.hl=0;e.fan=0;e.df=0;e.sn=0;e.heat=0;e.sw=.28;e.wk=this.wkOf(e)}
 reload(e){const W=this.W(e),s=e.sl;if(s>1||W.bow||e.rl>0||e.sw>0||e.fan>0||e.mg[s]>=W.m||!(e.rs[s]>0||this.tr))return;if(this.tr)e.rs[s]=W.rs;e.rl=W.rl;this.add('reload',{i:e.i,w:e.wk})}
 skill(e){const k=e.wk;if(e.sw>0)return;if(k=='kt'&&e.kc<=0){this.use(e);e.df=1;e.kc=this.tr?4:60;this.add('dfl',{i:e.i})}
  else if(k=='kn'&&e.dc<=0){e.ds=.35;e.dc=4;const s=Math.sin(e.yaw),c=Math.cos(e.yaw),x=e.wx||0,z=e.wz||0,l=hyp(x,z);if(l>.3){e.dx=x/l;e.dz=z/l}else{e.dx=-s;e.dz=-c}this.add('dash',{i:e.i})}
  else if(k=='rv'&&e.mg[1]>0&&!(e.rl>0)&&!(e.cs[1]>0)){this.use(e);e.fan=e.mg[1]}}
 fanStep(e){if(e.cs[1]>0||e.sl!=1)return;if(e.mg[1]<=0){e.fan=0;return}e.fan--;this.shoot(e,AWD.rv,0,.05,.11,1.15);if(e.mg[1]<=0)e.fan=0}
 bow(e,I,dt){const n=e.mg[0]+e.rs[0];if(e.sw>0||n<=0&&!this.tr){e.chg=0;return}if(I.fire){if(e.cs[0]<=0){const a=bowQ(e.chg);e.chg=Math.min(BOW_S*4+.02,e.chg+dt);const b=bowQ(e.chg);if(b>a)this.add('chg',{i:e.i,n:b})}}else if(e.chg>0){const q=bowQ(e.chg);e.chg=0;this.shoot(e,AWD.bw,q)}}
 fire(e){const W=this.W(e),s=e.sl;if(e.cs[s]>0||e.sw>0)return;if(s==2)return this.slash(e,W);if(e.rl>0)return;if(e.mg[s]<=0){if(e.rs[s]>0||this.tr)this.reload(e);else{e.cs[s]=.4;this.add('empty',{i:e.i})}return}this.shoot(e,W)}
 shoot(e,W,q=0,sp0,rate,kk=1){const s=e.sl,f=this.E[1-e.i],k=e.wk;this.use(e);if(W.bow){if(e.rs[0]>0){if(!this.tr)e.rs[0]--}else e.mg[0]=0}else e.mg[s]--;e.cs[s]=rate||W.r;e.shots++;e.lf=this.t;const mv=hyp(e.vx,e.vz)>2?1.6:1,zm=W.zoom&&e.zoom&&e.zt>=.3,wd=q?BOWA[q-1]:W.d*(zm?W.zm:1),sp=sp0||(W.zoom&&e.zoom?W.zs:W.s*mv*(e.gr?1:2))*(q?6-q:1)*(1+e.heat);if(W.auto)e.heat=Math.min(1.1,e.heat+.1);
  const n=e.sn++;e.ls=0;const o=[e.x,e.y+(e.ds>0?.9:EYE),e.z],yw=e.yaw,pt=e.pit,[a,b]=kickOf(k,n),g=(e.mo?.7:1)*kk*(e.zoom?.5:1)*(.9+this.rnd()*.2);e.pit=clamp(e.pit+a*g,-1.5,1.5);e.yaw+=b*g;
  if(this.ghost||this.net){/* 내 화면에서는 줄만 미리 보여 줌. 맞았는지는 서버가 정함 */if(!this.ghost)this.add('gun',{i:e.i,w:k,q,L:this.rays(e,W,o,yw,pt,sp).map(r=>r.v)});return}
  const R=this.rays(e,W,o,yw,pt,sp);let dm=0,hd=0,hp=null;for(const r of R){if(!r.b)continue;const T=r.t,m=T<W.f0?1:T>W.f1?W.lo:mix(1,W.lo,(T-W.f0)/(W.f1-W.f0));dm+=wd*m*(r.b.hd?W.hd:1);if(r.b.hd)hd++;hp=r.v}
  this.add('gun',{i:e.i,w:k,q,L:R.map(r=>r.v)});if(k=='sg'&&e.gr){const D=dirOf(yw,0);e.vx-=D[0]*2.5;e.vz-=D[2]*2.5}
  if(dm>0){dm=Math.round(dm);const h=hd*2>W.c;if(f.df>0)this.bounce(f,dm,h,k,[e.x,e.y+1.05,e.z]);else{e.hits++;this.hurt(f,dm,e.i,k,hp.slice(0,3),h);if(k=='sg'&&f.hp>0){const D=dirOf(yw,0);f.vx+=D[0]*dm*.04;f.vz+=D[2]*dm*.04}}}}
 rays(e,W,o,yw,pt,sp){const f=this.E[1-e.i],R=[];for(let n=0;n<W.c;n++){const a=this.rnd()*TAU,r=sp*Math.sqrt(this.rnd()),d=dirOf(yw+Math.cos(a)*r,clamp(pt+Math.sin(a)*r,-1.55,1.55)),h=this.ray(o,d,95);let t=h?h.t:95;const b=f.hp>0&&this.body(f,o,d,t)||null;if(b)t=b.t;const c=v=>Math.round(v*100)/100;R.push({t,b,v:[c(o[0]+d[0]*t),c(o[1]+d[1]*t),c(o[2]+d[2]*t),b?2:0,h&&!b?h.n:null]})}return R}
 /* 카타나: 튕긴 총알은 쏜 자리로 날아감 (따라가지 않음) */
 bounce(e,d,hd,w,to){const o=[e.x,e.y+1.15,e.z],v=[to[0]-o[0],to[1]-o[1],to[2]-o[2]],l=hyp(...v)||1,q={id:this.nid++,x:o[0]+v[0]/l*.7,y:o[1]+v[1]/l*.7,z:o[2]+v[2]/l*.7,d:v.map(c=>c/l),n:d,hd,w,by:e.i,t:0};this.rf.push(q);this.add('rfl',{i:e.i,x:q.x,y:q.y,z:q.z,d:q.d,id:q.id})}
 slash(e,W){if(e.df>0)return;this.use(e);const f=this.E[1-e.i],bk=e.bk,k=e.wk;e.cs[2]=W.r;e.ls=0;e.pu++;const n=e.pu;e.sg0=n;this.add('swing',{i:e.i,n,w:bk?'bk':k});if(this.net||f.hp<=0)return;const D=dirOf(e.yaw,e.pit),x=f.x-e.x,y=f.y-e.y-.2,z=f.z-e.z,l=hyp(x,y,z);if(l>W.reach+.35||l>1&&(x*D[0]+y*D[1]+z*D[2])/l<W.cone||!this.clr(e,f))return;
  let d=bk&&n%3==0?70:W.d,src='K';if(k=='kn'){const h=hyp(x,z)||1;if((-Math.sin(f.yaw)*x-Math.cos(f.yaw)*z)/h>.643){d=9999;src='back'}}e.hits++;const h=this.hurt(f,d,e.i,src,[f.x,f.y+1.1,f.z],src=='back');if(h&&f.hp>0){const p=k=='gs'?8:bk?4:2.5;f.vx+=D[0]*p;f.vz+=D[2]*p}}
 /* 보조무기: 누르고 있다가 떼면 던짐 */
 tv(e){const D=dirOf(e.yaw,clamp(e.pit+.12,-1.4,1.4));return[D[0]*17+e.vx*.4,D[1]*17+2,D[2]*17+e.vz*.4]}
 toss(e,I){if(e.sw>0)return;if(!(e.th[e.tt]>0)){if(e.th[1-e.tt]>0)e.tt=1-e.tt;else this.pick(e,e.pv??0);e.wk=this.wkOf(e);return}if(I.fire){e.hl=1;return}if(!e.hl)return;e.hl=0;this.use(e);const k=e.lo.b[e.tt];e.th[e.tt]--;this.add('toss',{i:e.i,w:k});if(!this.net){const v=this.tv(e);this.nd.push({id:this.nid++,k,by:e.i,x:e.x+v[0]*.035,y:e.y+EYE-.1,z:e.z+v[2]*.035,vx:v[0],vy:v[1],vz:v[2],t:k=='fr'?2:k=='fl'?1.5:k=='sm'?1.2:6,rt:0})}if(this.tr)e.th=[1,1];const p=e.th[0]+e.th[1]>0&&!this.tr?null:e.pv??0;if(!this.tr){this.pick(e,e.pv??0)}}
 ndMove(q,dt){const sp=hyp(q.vx,q.vy,q.vz);q.vy-=GRAV*.8*dt;const n=Math.max(1,Math.ceil(sp*dt/.25)),h=dt/n,T={x:q.x,y:q.y,z:q.z,vy:q.vy,fly:1};let land=0;for(let s=0;s<n;s++){const X=T.x,Z=T.z;T.x+=q.vx*h;T.z+=q.vz*h;T.y+=q.vy*h;if(this.push(T,.14,.25)){const nx=T.x-X-q.vx*h,nz=T.z-Z-q.vz*h;if(Math.abs(nx)>Math.abs(nz))q.vx*=-.45;else q.vz*=-.45;if(sp>4)this.add('clink',{x:T.x,y:T.y,z:T.z})}const g=this.floor(T,.08,.2);if(T.y<=g){T.y=g;land=1;if(q.vy<-3)this.add('clink',{x:T.x,y:T.y,z:T.z});q.vy=q.vy<-2.5?-q.vy*.38:0;const k=Math.exp(-h*(q.vy?6:5));q.vx*=k;q.vz*=k}}q.x=T.x;q.y=T.y;q.z=T.z;q.rt+=sp*dt*2;return land}
 stepW(dt){super.stepW(dt);for(const q of this.pads)if(q.t<1e8)q.t-=dt;this.pads=this.pads.filter(q=>q.t>0);for(const s of this.smk){s.t-=dt;s.g=Math.min(1,s.g+dt*2)}this.smk=this.smk.filter(s=>s.t>0);if(this.net)return;
  for(const q of this.nd){q.t-=dt;const land=this.ndMove(q,dt);if(q.y<-12){q.t=-1;q.k='';continue}if(q.k=='pd'&&land){q.t=-1;this.pads=this.pads.filter(p=>p.by!=q.by);this.pads.push({id:this.nid++,x:q.x,y:q.y,z:q.z,v:13,t:PAD_T,by:q.by});this.add('padup',{x:q.x,y:q.y,z:q.z})}
   else if(q.t<=0){const P={x:q.x,y:q.y,z:q.z};if(q.k=='fr'){this.add('boom',P);for(const e of this.E){const l=hyp(e.x-q.x,e.y+.8-q.y,e.z-q.z);if(e.hp>0&&l<6.5&&this.clr({x:q.x,y:q.y-EYE+.35,z:q.z},e)){this.hurt(e,l<1.6?150:mix(150,30,(l-1.6)/4.9),q.by,'fr',[e.x,e.y+1,e.z],0,[q.x,q.z]);if(e.hp>0&&!(e.inv>0)){e.vx+=(e.x-q.x)/(l||1)*6;e.vz+=(e.z-q.z)/(l||1)*6;e.vy=Math.max(e.vy,4);e.gr=0}}}}
    else if(q.k=='fl'){this.add('flash',P);for(const e of this.E){if(e.hp<=0||e.inv>0)continue;const v=[q.x-e.x,q.y+.3-e.y-EYE,q.z-e.z],l=hyp(...v)||1,D=dirOf(e.yaw,e.pit),c=(v[0]*D[0]+v[1]*D[1]+v[2]*D[2])/l;if(l<26&&c>.25&&this.clr({x:q.x,y:q.y-EYE+.35,z:q.z},e,EYE)){e.bl=Math.max(e.bl,1.5*(c>.6?1:.6)*(l<15?1:.65));this.add('blind',{i:e.i})}}}
    else if(q.k=='sm'){this.smk.push({id:this.nid++,...P,t:SMK_T,g:0});this.add('smoke',P)}}}this.nd=this.nd.filter(q=>q.t>0);
  for(const q of this.rf){q.t+=dt;const s=A_RF*dt,o=[q.x,q.y,q.z],h=this.ray(o,q.d,s),f=this.E[1-q.by],b=f.hp>0&&!(f.inv>0)&&this.body(f,o,q.d,h?h.t:s);if(b){q.t=9;this.add('rf0',{id:q.id});if(f.df>0){const g=this.E[q.by];this.bounce(f,q.n,q.hd,q.w,[g.x,g.y+1.05,g.z])}else this.hurt(f,q.n,q.by,'rf',[q.x+q.d[0]*b.t,q.y+q.d[1]*b.t,q.z+q.d[2]*b.t],q.hd,[q.x-q.d[0],q.z-q.d[2]])}else if(h){q.t=9;this.add('rf0',{id:q.id,x:o[0]+q.d[0]*h.t,y:o[1]+q.d[1]*h.t,z:o[2]+q.d[2]*h.t})}q.x+=q.d[0]*s;q.y+=q.d[1]*s;q.z+=q.d[2]*s}this.rf=this.rf.filter(q=>q.t<2.5)}
 move(e,I,dt){const s=Math.sin(e.yaw),c=Math.cos(e.yaw),x=clamp(I.x||0,-1,1),z=clamp(I.z||0,-1,1);e.wx=c*x-s*z;e.wz=-s*x-c*z;if(e.ds>0){e.ds=Math.max(0,e.ds-dt);e.vx=e.dx*(e.dv||17);e.vz=e.dz*(e.dv||17);e.vy-=GRAV*dt;if(this.vd&&e.y<-9){e.ds=0;return super.move(e,I,dt)}this.carry(e,dt);if(e.ds<=0){e.vx*=.45;e.vz*=.45}return}super.move(e,I,dt)}
 /* 온라인: 서버가 보내는 것 중 몸 말고 나머지 */
 pack(){const c=v=>Math.round(v*100)/100;return{pt:this.pt,ot:this.ot,nd:this.nd.map(q=>[q.id,q.k,c(q.x),c(q.y),c(q.z),c(q.vx),c(q.vy),c(q.vz),c(q.rt),c(q.t)]),sm:this.smk.map(q=>[q.id,c(q.x),c(q.y),c(q.z),c(q.t),c(q.g)]),pa:this.pads.filter(p=>p.t<1e8).map(p=>({id:p.id,x:c(p.x),y:c(p.y),z:c(p.z),v:p.v,t:c(p.t),by:p.by}))}}
 unpack(m){if(!m)return;this.pt=m.pt;this.ot=m.ot;const old=new Map(this.nd.map(q=>[q.id,q]));this.nd=m.nd.map(([id,k,x,y,z,vx,vy,vz,rt,t])=>{const o=old.get(id),q={id,k,x,y,z,vx,vy,vz,rt,t};if(o&&hyp(o.x-x,o.y-y,o.z-z)<2){q.ox=(o.x+(o.ox||0))-x;q.oy=(o.y+(o.oy||0))-y;q.oz=(o.z+(o.oz||0))-z}return q});this.smk=m.sm.map(([id,x,y,z,t,g])=>({id,x,y,z,t,g}));this.pads=this.pads.filter(p=>p.t>1e8).concat(m.pa)}
}
/* ───── 봇 ───── */
const ABO=[.15,.11,.08,.058,.042,.031];
class ABrain extends Brain{constructor(S,i,lv,o={}){super(S,i,lv);const e=S.E[i];this.pc=o.pc?1:0;this.tk=this.pc?1.25:.85;this.ek=this.pc?.92:1.12;this.ws=0;this.wt=0;this.rt=.6;this.bu=0;this.nt=2+S.rnd()*4}
 act(dt){const S=this.S,e=S.E[this.i],f=S.E[1-this.i],lv=this.lv,R=S.rnd,I={x:0,z:0,yaw:e.yaw,pit:e.pit};if(e.hp<=0){this.seen=0;this.mem=null;this.rt=.8+R()*2.5;if(!this.cg){this.cg=1;if(R()<.35)S.setLo(this.i,loRnd(R))}return I}this.cg=0;
  if(e.inv>0&&!e.rd){this.rt-=dt;if(this.rt>0)return I;e.rd=1}
  this.st-=dt;this.fm-=dt;this.gt-=dt;this.wt-=dt;this.nt-=dt;const L=e.lo,am=s=>e.mg[s]+e.rs[s]>0,dx=f.x-e.x,dz=f.z-e.z,d=hyp(dx,dz)||.01,bl=e.bl>.25,vis=f.hp>0&&!bl&&(S.see(e,f,1)||S.see(e,f,1.6)),safe=f.inv>0;
  if(vis){this.seen+=dt;this.mem=[f.x,f.z];this.mt=S.t}else this.seen=Math.max(0,this.seen-dt*2);
  /* 무기 고르기 */const hit=e.lh>S.t-.5;if(this.wt<=0&&!e.fan&&!(e.chg>0)&&!e.hl){let w=this.ws;this.wt=.35;const near=d<6&&vis,ok=am(0)||am(1);
   if(!ok)w=2;else if(this.nt<=0&&e.th[0]+e.th[1]>0&&!safe&&(vis&&d>7&&d<19||!vis&&this.mem&&S.t-this.mt<4&&d<20)&&R()<.25+lv*.08){w=3;this.nt=7+R()*8}
   else if(L.c=='kt'&&e.kc<=0&&hit&&vis&&d>4&&R()<.08+lv*.1){w=2;this.df=1}
   else if(near&&d<(L.c=='gs'?4.5:3.2)&&L.c!='sd'&&R()<.3+lv*.06)w=2;
   else if(L.c=='sd'&&!e.bk&&vis&&d<6&&e.hp<150&&R()<.3)w=2;
   else if(e.sl==2&&near&&d<4.5&&R()<.8)w=2;
   else if(am(0)&&!(e.mg[0]<=0&&vis&&d<13&&am(1)&&e.mg[1]>0&&L.m!='bw')&&!(L.m=='sg'&&d>20&&vis&&am(1)))w=0;else if(am(1))w=1;else w=am(0)?0:2;
   if(w!=this.ws){this.ws=w;this.wt=w==3?1.6:w==2?1.1:.8}}
  if(e.sl!=this.ws&&!(e.sw>0)){if(this.ws==3&&!(e.th[0]+e.th[1]>0))this.ws=0;else I.sel=this.ws+1}
  const W=S.W(e),k=e.wk;if(this.df&&k=='kt'&&e.sw<=0){I.skill=1;this.df=0;this.wt=1}
  /* 겨누기 */if(this.st<=0){this.st=.22+R()*.4;const q=ABO[lv]*this.ek*(1+hyp(f.vx,f.vz)/11)*(f.gr===0?1.3:1)*(f.ds>0?2:1);this.ex=(R()+R()-1)*q*1.6;this.ey=(R()+R()-1)*q;if(R()<.45)this.sv*=-1}
  const hy=f.ds>0?.5:lv>2&&k=='sr'&&R()<1&&this.hs?1.5:1.05,ty=vis?Math.atan2(-dx,-dz)+this.ex:this.hd??e.yaw;let tp=vis?Math.atan2(f.y+hy-e.y-EYE,d)+this.ey:0;if(e.sl==3)tp+=clamp(d/40,.05,.5);let dy=((ty-e.yaw+Math.PI)%TAU+TAU)%TAU-Math.PI;const ts=BOTL.turn[lv]*this.tk*dt*(.35+Math.min(1,Math.abs(dy)*2.2));I.yaw=e.yaw+clamp(dy,-ts,ts);I.pit=e.pit+clamp(tp-e.pit,-ts*.8,ts*.8);if(bl){I.yaw=e.yaw+Math.sin(S.t*3)*dt}
  const on=vis&&!safe&&Math.abs(dy)<Math.max(.05,Math.atan(.75/d))&&this.seen>BOTL.rea[lv];
  /* 움직이기 */let want=e.sl==2?1.2:W.w||10,wx=0,wz=0;if(safe)want=14;if(vis&&!(e.sl==2&&d>2.2)){const ux=dx/d,uz=dz/d,g=clamp((d-want)/4,-1,1);wx=ux*g+uz*this.sv*.85;wz=uz*g-ux*this.sv*.85;if(e.rl>0&&d<12){wx-=ux*.8;wz-=uz*.8}}else{if(this.gt<=0||!this.goal){this.gt=.3;const m=this.mem||[f.x,f.z],q=S.t-Math.max(f.lf,0)<2||S.t%7<3?[f.x,f.z]:m;this.goal=this.path(e.x,e.z,...q)}wx=this.goal[0]-e.x;wz=this.goal[1]-e.z;const l=hyp(wx,wz)||1;wx/=l;wz/=l;if(!vis)this.hd=Math.atan2(-wx,-wz)}
  for(const n of S.nd)if(n.k=='fr'){const a=e.x-n.x,b=e.z-n.z,m=hyp(a,b);if(m<6.5&&lv>1){wx=a/(m||1);wz=b/(m||1)}}
  const l=hyp(wx,wz)||1;if(l>1){wx/=l;wz/=l}if(S.vd&&e.y>-1){const ok=(a,b)=>this.solid(e.x+a*.9,e.z+b*.9)&&this.solid(e.x+a*1.7,e.z+b*1.7);if(!ok(wx,wz)){let g=null;for(const t of[.7,-.7,1.4,-1.4,2.2,-2.2,3.1]){const a=wx*Math.cos(t)-wz*Math.sin(t),b=wx*Math.sin(t)+wz*Math.cos(t);if(ok(a,b)){g=[a,b];break}}this.sv*=-1;[wx,wz]=g||[0,0]}}
  const s=Math.sin(I.yaw),c=Math.cos(I.yaw);I.x=c*wx-s*wz;I.z=-(s*wx+c*wz);this.nx+=dt;if(this.nx>.3){const m=hyp(e.x-this.lp[0],e.z-this.lp[1]);this.stk=m<.35&&l>.3?this.stk+1:0;this.lp=[e.x,e.z];this.nx=0;if(this.stk>=1){I.jump=1;this.sv*=-1;if(this.stk>3)this.gt=0}else if(vis&&lv>1&&R()<.05+lv*.02)I.jump=1}
  if(k=='kn'&&e.dc<=0&&vis&&d>3&&d<12&&R()<dt*(1+lv)&&(!S.vd||[3,5,7].every(t=>this.solid(e.x+wx*t,e.z+wz*t))))I.skill=1;
  if(k=='rv'&&on&&d<5&&e.mg[1]>2&&R()<dt*2)I.skill=1;
  /* 쏘기 */if(W.zoom)I.zoom=vis&&d>7;if(e.sl==3){if(!(e.sw>0)){if(!e.hl)I.fire=!safe&&(vis||S.t-this.mt<4);else I.fire=!(Math.abs(dy)<.15||!vis)}}
  else if(W.bow){if(!(e.chg>0))this.cq=clamp(1+Math.floor(R()*3)+Math.round(lv/2)-(d<6?1:0),1,5);I.fire=vis&&!safe||e.chg>0?1:0;if(e.chg>0&&on&&bowQ(e.chg)>=this.cq)I.fire=0}
  else if(on&&this.fm<=0){if(e.sl==2){if(d<W.reach+.2){I.fire=1;if(e.cs[2]<=0)this.fm=W.r+[1,.8,.6,.4,.25,.15][lv]*(.6+R()*.8)}}else if(d<(k=='sg'?15:70)&&!(W.zoom&&d>7&&e.zt<.35)){I.fire=1;if(!W.auto){this.fm=BOTL.gap[lv]*(.5+R());this.hs=R()<lv*.09}else{this.bu+=dt;if(this.bu>.35+R()*.8){this.bu=0;this.fm=(d>14?.3:.12)+BOTL.gap[lv]}}}}
  if(!vis&&e.sl<2&&e.mg[e.sl]<W.m*.5)I.reload=1;return I}}
module.exports={Sim,Brain,PCE,WPN,MAPS,NF,NE,ASim,ABrain,loFix,loRnd};
