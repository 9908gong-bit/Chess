;(()=>{ // 뽑기 방: 화면·연출·확률 보기·기록 (밖으로는 window.PULL만 내보냄). 확률표는 pulltab.js, 결과는 서버(pullsv.js)가 정함
const T=PULLTAB,PX={tab:'l',page:'main',log:null,busy:0,fx:null,err:''};
const pxNow=()=>T.now(Date.now()),pxTk=b=>user?.tk?.[b]||0,pxN=n=>(+n||0).toLocaleString();
const pxStars=(s,c='')=>`<span class="plxst s${s} ${c}">${'★'.repeat(s)}</span>`;
const pxLeft=ms=>{ms=Math.max(0,ms);const d=Math.floor(ms/864e5),h=Math.floor(ms/36e5)%24,m=Math.floor(ms/6e4)%60;return d?`${d}일 ${h}시간`:h?`${h}시간 ${m}분`:`${Math.max(1,m)}분`};
const pxImg=b=>`<img class="plxtk" src="ui/tk_${b}.webp" alt="${T.B[b].tk}">`,pxDia='<i class="lbdc"></i>';
const pxPct=v=>(Math.round(v*100)/100)+'%';
const pxHave=i=>user?.beta?(user.bhave||[7]).includes(i):owned(i);
const pxSnd=(n,v=1)=>{try{imp4Snd(n,v)}catch(e){}};
/* ───── 화면 ───── */
function pxTop(t,bk="PULL.out()"){return`<div class="plxtop"><button class="plxbk" onclick="${bk}" aria-label="뒤로">‹</button><b>${t}</b><span class="plxcur">${pxDia}<span>${pxN(user.dia)}</span></span><span class="plxcur ml"><i>M</i><span>${pxN(user.mile)}</span></span></div>`}
function pxMain(){const b=PX.tab,B=pxNow(),L=T.LIM,cost=k=>T.cost(b,k,pxTk(b)),n=(user.pity||0)+1;
  const tabs=['s','p','l'].map(k=>`<button class="${k==b?'on':''} plxT${k}" onclick="PULL.tab('${k}')">${pxImg(k)}<span>${T.B[k].n}</span></button>`).join('');
  const ch=b=='p'?B.pick:b=='l'?B.lim:-1,art=b=='s'?[21,20,23].map((i,k)=>`<img class="pa${k}" src="${CH[i].st||CH[i].i}" alt="">`).join(''):`<img class="pa1" src="${CH[ch].st||CH[ch].i}" alt="${cfull(ch)}" onclick="PULL.info(${ch})">`;
  const head=b=='s'?`<small>항상 열려 있어요</small><h2>상시 뽑기</h2><p>무조건 캐릭터가 나와요</p>`:b=='p'?`<small>이번 주 픽업 · ${B.pickN}번째 등장 · ${pxLeft(B.pickEnd-Date.now())} 남음</small><h2>${cfull(ch)}</h2>${pxStars(2)}<p>${cfull(ch)} 확률 <b>${T.PICK.star}%</b>, 무조건 캐릭터가 나와요</p>`:`<small>한정 뽑기 · ${B.limN}번째 등장 · ${pxLeft(B.limEnd-Date.now())} 남음</small><h2>${cfull(ch)}</h2>${pxStars(3)}<p>3성이 나오면 <b>${T.WIN}%</b> 확률로 ${cfull(ch)}</p>`;
  const next=b=='s'?'':`<div class="plxnext">다음 <img src="${CH[b=='p'?B.pickNext:B.limNext].i}" alt=""><b>${cfull(b=='p'?B.pickNext:B.limNext)}</b></div>`;
  const pity=b=='l'?`<div class="plxpity"><div><span>3성 확정까지 <b>${T.HARD-n+1}번</b></span><span>지금 확률 <b>${pxPct(T.p3(n)*100)}</b></span></div><i><u style="width:${(n-1)/T.HARD*100}%"></u><em style="left:${(T.SOFT-1)/T.HARD*100}%"></em></i><small>${n<T.SOFT?`${T.SOFT}번째부터 확률이 올라가요 (앞으로 ${T.SOFT-n}번)`:'확률이 올라가는 중!'} · 쌓은 횟수는 다음 한정으로 이어져요</small></div>`:'';
  const bt=k=>{const c=cost(k);return`<button class="plxgo k${k}" onclick="PULL.ask(${k})" ${PX.busy?'disabled':''}><b>${k}번 뽑기</b><span>${c.t?`${pxImg(b)}×${c.t}`:''}${c.t&&c.dia?' + ':''}${c.dia?`${pxDia}${c.dia}`:''}</span></button>`};
  return`<div class="plxw plxT${b}">${pxTop('뽑기')}<div class="plxtabs">${tabs}</div><div class="plxban plxT${b}"><div class="plxbg"></div>${art}<div class="plxhd">${head}${ch>=0&&pxHave(ch)?'<em class="plxown">보유 중</em>':''}</div>${next}</div>${pity}
  <div class="plxhold">${pxImg(b)}<span>${T.B[b].tk} <b>${pxTk(b)}장</b></span></div><div class="plxgos">${bt(1)}${bt(10)}</div>${PX.err?`<p class="plxerr">${PX.err}</p>`:''}
  <div class="plxln"><button onclick="PULL.page('rate')">확률 보기</button><button onclick="PULL.logs()">뽑기 기록</button></div>${user.beta?'<p class="plxsm">베타: 이 기기에서만 저장되는 체험이에요</p>':''}</div>`}
function pxRate(){const b=PX.tab,B=pxNow(),row=(a,p,c='')=>`<tr class="${c}"><td>${a}</td><td>${p}</td></tr>`,L=T.LIM,one=(p,l)=>`1명당 ${pxPct(p/l)}`,names=l=>l.map(i=>cfull(i)).join(', ');
  const tb=b=='s'?row(`${pxStars(2)}<small>${names(T.S2)}</small>`,`${T.STD[2]}%<small>${one(T.STD[2],T.S2.length)}</small>`)+row(`${pxStars(1)}<small>${names(T.S1)}</small>`,`${T.STD[1]}%<small>${one(T.STD[1],T.S1.length)}</small>`)
   :b=='p'?row(`${pxStars(2)} <b>${cfull(B.pick)}</b> (픽업)`,T.PICK.star+'%','hi')+row(`${pxStars(2)}<small>${names(T.S2.filter(i=>i!=B.pick))}</small>`,`${T.PICK[2]}%<small>${one(T.PICK[2],T.S2.length-1)}</small>`)+row(`${pxStars(1)}<small>${names(T.S1)}</small>`,`${T.PICK[1]}%<small>${one(T.PICK[1],T.S1.length)}</small>`)
   :row(`${pxStars(3)} <b>${cfull(B.lim)}</b> (픽업)`,pxPct(L[3]*T.WIN/100),'hi')+row(`${pxStars(3)}<small>${names(T.S3.filter(i=>i!=B.lim))}</small>`,`${pxPct(L[3]*(100-T.WIN)/100)}<small>${one(L[3]*(100-T.WIN)/100,T.S3.length-1)}</small>`)+row(`${pxStars(2)}<small>${names(T.S2)}</small>`,`${L[2]}%<small>${one(L[2],T.S2.length)}</small>`)+row(`${pxStars(1)}<small>${names(T.S1)}</small>`,`${L[1]}%<small>${one(L[1],T.S1.length)}</small>`)+row('상시 뽑기권 1장',L.t+'%')+row('골드 300',L.g300+'%')+row('골드 200',L.g200+'%')+row('골드 100',L.g100+'%');
  let up='';if(b=='l'){let a=1;const c=[];for(let n=1;n<=T.HARD;n++){a*=1-T.p3(n);if([1,69,70,72,75,80,85,90].includes(n))c.push(`<tr><td>${n}번째</td><td>${pxPct(Math.round(T.p3(n)*1000)/10)}</td><td>${n==T.HARD?'100%':pxPct(Math.min(99.9,Math.round((1-a)*1000)/10))}</td></tr>`)}up=`<h3>확률 업</h3><table class="plxtb t3"><tr><th>뽑은 횟수</th><th>3성 확률</th><th>3성이 나왔을 확률</th></tr>${c.join('')}</table><p class="plxsm l">${T.SOFT}번째부터 3성 확률이 올라가고, 오르는 만큼 나머지는 같은 비율로 줄어요. 3성이 나오면 횟수는 0으로 돌아가요.</p><h3>픽업과 픽뚫</h3><p class="plxsm l">3성이 나올 때 ${T.WIN}%는 픽업 캐릭터, ${100-T.WIN}%는 픽업이 아닌 다른 3성이에요(픽뚫). 다른 3성은 이미 가진 캐릭터도 나올 수 있어요.<br>픽뚫이 나면 다음 3성은 무조건 픽업이고, 픽업을 뽑으면 다시 ${T.WIN}%로 돌아가요. 한정 캐릭터가 바뀌어도 이어져요. 마지막 3성이 무엇이었는지는 뽑기 기록에서 볼 수 있어요.</p>`}
  return`<div class="plxw plxT${b}">${pxTop(T.B[b].n+' 뽑기 확률',"PULL.page('main')")}<table class="plxtb"><tr><th>나오는 것</th><th>확률</th></tr>${tb}</table>${up}<h3>이미 가진 캐릭터가 나오면</h3><p class="plxsm l">${dolOpen()?`돌파할 수 있는 캐릭터(${names(T.DOLS)})는 별 조각 1개를 얻어요. 별 조각은 돌파 화면에서 써요 (6돌파까지 쓸 만큼만 나와요). 그 밖에는 마일리지로 바뀌어요.`:'마일리지로 바뀌어요.'} 1성 ${T.MILE[1]} · 2성 ${T.MILE[2]} · 3성 ${T.MILE[3]}<br>별은 강한 정도가 아니라 얼마나 희귀한지를 나타내요. 라라는 처음부터 갖고 있어요.</p><div class="plxln"><button onclick="PULL.page('main')">돌아가기</button></div></div>`}
/* 뽑기 기록: 종류별, 1쪽에 5번, 맨 위가 가장 최근. 한정 3성은 그때 픽업도 표시 */
const PXL=5,pxFlat=l=>l.flatMap(r=>r.res.map((x,k)=>({...x,at:r.at,k})).reverse());
const pxRow=x=>{const s=x.c!=null?T.star(x.c):0,pic=x.c!=null?`<img src="${CH[x.c].i}" alt="">`:x.t?pxImg('s'):'<i class="lbgc"></i>',pk=x.pk??x.c;
  return`<div class="plxrw s${s}">${pic}<span><b>${x.c!=null?cfull(x.c):x.t?'상시 뽑기권 1장':'골드 '+x.g}</b>${s?pxStars(s):''}${x.n?'<em>NEW</em>':''}${s==3?`<small>그때 픽업: ${cfull(pk)}</small>`:''}</span><time>${new Date(x.at).toLocaleString('ko-KR',{month:'numeric',day:'numeric',hour:'2-digit',minute:'2-digit',hour12:false})}</time></div>`};
function pxLog(){const l=PX.log?.[PX.lt],L=l&&pxFlat(l),N=L?Math.max(1,Math.ceil(L.length/PXL)):1,p=PX.lp=Math.min(Math.max(0,PX.lp||0),N-1),b=(t,q,o,a)=>`<button onclick="PULL.logp(${q})" ${o?'disabled':''} aria-label="${a}">${t}</button>`;
  return`<div class="plxw">${pxTop('뽑기 기록',"PULL.page('main')")}<div class="plxtabs">${['s','p','l'].map(k=>`<button class="${k==PX.lt?'on':''} plxT${k}" onclick="PULL.logb('${k}')">${pxImg(k)}<span>${T.B[k].n}</span></button>`).join('')}</div>${!L?'<p class="plxsm">불러오는 중이에요</p>':!L.length?'<p class="plxsm">아직 뽑은 기록이 없어요</p>':`<p class="plxsm">맨 위가 가장 최근에 뽑은 것이에요</p><div class="plxrows">${L.slice(p*PXL,p*PXL+PXL).map(pxRow).join('')}</div><div class="plxpg">${b('«',0,!p,'첫 쪽')}${b('‹',p-1,!p,'앞 쪽')}<b>${p+1} / ${N}</b>${b('›',p+1,p>N-2,'다음 쪽')}${b('»',N-1,p>N-2,'마지막 쪽')}</div>`}</div>`}
function pxView(){return PX.page=='rate'?pxRate():PX.page=='log'?pxLog():pxMain()}
async function pxLogs(b){PX.page='log';PX.lt=b||PX.tab;PX.lp=0;const k=PX.lt;if(!b)PX.log={};draw();if(!b)window.scrollTo?.(0,0);if(PX.log[k])return;
  if(user.beta){try{PX.log[k]=JSON.parse(load('betalog')||'[]').filter(r=>r.b==k)}catch{PX.log[k]=[]}return draw()}
  try{const r=await api({a:'pulllog',b:k});if(r.err)throw 0;PX.log[k]=r.log||[]}catch{PX.log[k]=[];msg='기록을 불러오지 못했어요.'}draw()}
/* ───── 뽑기 ───── */
const pxBoxOff=()=>document.getElementById('plxbox')?.remove();
function pxBox(h){pxBoxOff();const d=document.createElement('div');d.id='plxbox';d.onclick=e=>{if(e.target==d)d.remove()};d.innerHTML=`<div class="tixin">${h}</div>`;document.body.append(d)}
function pxAsk(k){if(PX.busy||PX.fx)return;const b=PX.tab,c=T.cost(b,k,pxTk(b));PX.err='';
  if(c.dia>(user.dia||0))return pxBox(`${pxImg(b)}<b>다이아가 부족해요</b><p>다이아 ${c.dia-(user.dia||0)}개가 더 필요해요.<br>일일 미션, 출석, 보스전, 던전에서 얻을 수 있어요.</p><button class="tixn" onclick="PULL.shut()">확인</button>`);
  if(!c.dia)return pxGo(k);
  pxBox(`${pxImg(b)}<b>${T.B[b].n} ${k}번 뽑기</b><p>${c.t?`${T.B[b].tk} <em>${c.t}장</em> + `:''}다이아 <em>${c.dia}개</em>를 쓸까요?</p><button class="tixy" onclick="PULL.shut();PULL.go(${k})">뽑기</button><button class="tixn" onclick="PULL.shut()">취소</button>`)}
const pxRid=()=>[...crypto.getRandomValues(new Uint8Array(12))].map(v=>(v%36).toString(36)).join('')+Date.now().toString(36);
async function pxGo(k){if(PX.busy||PX.fx)return;const b=PX.tab,B=pxNow();PX.busy=1;PX.err='';PX.k=k;let res=null;
  if(user.beta){const c=T.cost(b,k,pxTk(b)),r=T.run(b,k,user.bhave||[7],user.pity||0,B,Math.random,user.plose||0,Object.fromEntries(T.DOLS.map(i=>[i,dolLv(i)+dolBit(i)])));for(const i of T.DOLS)if(r.dol[i]!=dolLv(i)+dolBit(i))user.bdol={...user.bdol,[i]:[dolLv(i),dolOff(i),r.dol[i]-dolLv(i)]};user.plose=r.lose;user.dia-=c.dia;user.tk[b]-=c.t;user.tk.s+=r.tks;user.mile+=r.mile;user.coins+=r.coins;user.pity=r.pity;user.bhave=r.have;betaKeep();betaUse();res=r.res;try{const l=JSON.parse(load('betalog')||'[]');l.unshift({at:Date.now(),b,res});save('betalog',JSON.stringify(l.slice(0,400)))}catch{}}
  else{const rid=pxRid();for(let t=0;t<3&&!res;t++){try{const r=await api({a:'pull',b,k,rid,see:b=='p'?B.pick:b=='l'?B.lim:null});if(r.err){PX.err=r.err;break}PX.after=r.user;res=r.res}catch{if(t==2)PX.err='서버에 연결하지 못했어요. 뽑혔는지 "뽑기 기록"에서 확인해 주세요.';else await sleep(900)}}}
  PX.busy=0;if(res)pxShow(b,res);else draw()}

/* ───── 연출 ───── 상시: 성문이 열림 / 픽업: 무대 막이 열림 / 한정: 별똥별 */
const PXC={0:'#cfd8e6',1:'#7cc8ff',2:'#c884ff',3:'#ffd447'};
const pxBest=l=>Math.max(...l.map(x=>x.c!=null?T.star(x.c):0));
const pxE=(a,b,t)=>{t=Math.max(0,Math.min(1,(t-a)/(b-a)));return t*t*(3-2*t)};
function pxShow(b,res){const best=pxBest(res),el=document.createElement('div');el.id='plxfx';el.className='plxT'+b;el.innerHTML='<canvas></canvas><div class="plxst2"></div><button class="plxskip">건너뛰기 ›</button>';document.body.append(el);
  const cv=el.querySelector('canvas'),R=Math.min(2,devicePixelRatio||1),W=innerWidth,H=innerHeight;cv.width=W*R;cv.height=H*R;const g=cv.getContext('2d');g.scale(R,R);
  const f=PX.fx={b,res,best,el,cv,g,W,H,t0:performance.now(),T:(matchMedia('(prefers-reduced-motion:reduce)').matches?.6:best==3?4.2:2.9),pt:[],snd:{},st:0};
  f.stars=[...Array(90)].map(()=>[Math.random()*W,Math.random()*H,Math.random()*1.4+.3,Math.random()*6]);
  el.querySelector('.plxskip').onclick=e=>{e.stopPropagation();pxSkip()};
  const loop=()=>{if(PX.fx!==f||f.st)return;const t=(performance.now()-f.t0)/1000;try{pxDraw(f,t)}catch(e){console.error(e);f.T=0}if(t>=f.T)return pxStage2();f.raf=requestAnimationFrame(loop)};loop();
  // 화면이 가려져 그림이 멈춰도 결과는 꼭 나오게
  f.guard=setTimeout(()=>{if(PX.fx===f&&!f.st)pxStage2()},f.T*1000+1500)}
const pxOnce=(f,t,at,n,v)=>{const k=n+at;if(t>=at&&!f.snd[k]){f.snd[k]=1;pxSnd(n,v)}};
function pxSpark(f,x,y,n,c,sp=5,gr=.08){for(let i=0;i<n;i++){const a=Math.random()*6.283,s=Math.random()*sp+.6;f.pt.push({x,y,vx:Math.cos(a)*s,vy:Math.sin(a)*s,l:1,d:.012+Math.random()*.02,r:Math.random()*2.6+.8,c,gr})}}
function pxParts(f){const g=f.g;g.globalCompositeOperation='lighter';for(const p of f.pt){p.x+=p.vx;p.y+=p.vy;p.vy+=p.gr;p.vx*=.985;p.l-=p.d;if(p.l<=0)continue;g.globalAlpha=p.l;g.fillStyle=p.c;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()}f.pt=f.pt.filter(p=>p.l>0);g.globalAlpha=1;g.globalCompositeOperation='source-over'}
const pxGlow=(g,x,y,r,c,a)=>{if(r<=0||a<=0)return;const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');g.globalAlpha=Math.min(1,a);g.fillStyle=q;g.fillRect(x-r,y-r,r*2,r*2);g.globalAlpha=1};
function pxRays(g,x,y,r,c,a,rot,n=14){g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=a;g.fillStyle=c;for(let i=0;i<n;i++){g.rotate(6.283/n);g.beginPath();g.moveTo(0,0);g.lineTo(r,-r*.07);g.lineTo(r,r*.07);g.fill()}g.restore()}
function pxDraw(f,t){const{g,W,H,best}=f,cx=W/2,cy=H*.46,c=PXC[best],pre='#dbe6ff',big=best==3;g.globalAlpha=1;g.globalCompositeOperation='source-over';
  const K=big?1.25:0; // 3성은 한 번 더 뜸을 들임
  if(f.b=='s'){ // 성문
    const o=pxE(1.35+K,2.35+K,t),z=1+pxE(0,1.4,t)*.12+pxE(2+K,2.9+K,t)*.9;pxOnce(f,t,.05,'chain');pxOnce(f,t,.85,'steel');pxOnce(f,t,1.35+K,'gong');pxOnce(f,t,1.6+K,big?'holy':'rise');
    g.fillStyle='#060b18';g.fillRect(0,0,W,H);g.save();g.translate(cx,cy);g.scale(z,z);if(big&&t>1.1&&t<1.35+K){g.translate(Math.random()*5-2.5,Math.random()*5-2.5)}
    const w=Math.min(W*.82,360,H*.62),h=w*1.36,x=-w/2,y=-h*.55;
    // 돌벽
    const gr=g.createLinearGradient(0,y-60,0,y+h);gr.addColorStop(0,'#2a3550');gr.addColorStop(1,'#121a2e');g.fillStyle=gr;g.fillRect(-W,y-H,W*2,H*2.4);g.strokeStyle='#0a1020';g.lineWidth=2;for(let r=-9;r<16;r++)for(let q=-7;q<7;q++){g.strokeRect(q*64+(r%2?32:0),y+r*32,64,32)}
    // 문 안쪽 빛
    const arch=()=>{g.beginPath();g.moveTo(x,y+h);g.lineTo(x,y+w*.45);g.quadraticCurveTo(x,y,0,y-w*.12);g.quadraticCurveTo(-x,y,-x,y+w*.45);g.lineTo(-x,y+h);g.closePath()};
    g.save();arch();g.clip();g.fillStyle='#fff';g.fillRect(x,y-w*.2,w,h*1.2);const L=g.createRadialGradient(0,y+h*.5,10,0,y+h*.5,h*.75);L.addColorStop(0,'#fff');L.addColorStop(.45,c);L.addColorStop(1,'#0a1433');g.fillStyle=L;g.fillRect(x,y-w*.2,w,h*1.2);
    for(const s of[-1,1]){g.save();g.scale(s,1);const dw=w/2*(1-o*.94);g.translate(w/2-dw,0);g.scale(dw/(w/2),1);const D=g.createLinearGradient(0,0,w/2,0);D.addColorStop(0,'#6b4a2c');D.addColorStop(.5,'#8a6238');D.addColorStop(1,'#4a311c');g.fillStyle=D;g.fillRect(0,y-w*.2,w/2,h*1.2);g.strokeStyle='#3a2513';g.lineWidth=3;for(let q=1;q<4;q++){g.beginPath();g.moveTo(w/8*q,y-w*.2);g.lineTo(w/8*q,y+h);g.stroke()}
      g.fillStyle='#d2a64a';for(const q of[.24,.52,.8]){g.fillRect(0,y+h*q,w/2,12);g.fillStyle='#fff0b8';for(let z=0;z<5;z++){g.beginPath();g.arc(16+z*w/10.5,y+h*q+6,3,0,7);g.fill()}g.fillStyle='#d2a64a'}g.fillStyle=`rgba(0,0,0,${.15+o*.5})`;g.fillRect(0,y-w*.2,w/2,h*1.2);g.restore()}
    // 틈새 빛과 자물쇠
    const s1=pxE(.8,1.35,t),cc=t>1.1?c:pre;g.globalCompositeOperation='lighter';g.globalAlpha=s1*Math.max(0,1-o*4);g.fillStyle=cc;g.fillRect(-2-s1*3,y,4+s1*6,h);g.globalAlpha=1;g.globalCompositeOperation='source-over';g.restore();
    g.lineWidth=16;g.strokeStyle='#3d4a68';arch();g.stroke();g.lineWidth=5;g.strokeStyle='#c9a24a';arch();g.stroke();
    if(o<.05){const r=w*.13;g.save();g.translate(0,y+h*.5);g.rotate(pxE(.5,.95,t)*1.57);g.fillStyle='#d9ae52';g.beginPath();g.arc(0,0,r,0,7);g.fill();g.strokeStyle='#6a4512';g.lineWidth=4;g.stroke();g.fillStyle=t>1.1?c:'#1b1206';g.beginPath();g.arc(0,-r*.18,r*.24,0,7);g.fill();g.beginPath();g.moveTo(-r*.13,-r*.1);g.lineTo(r*.13,-r*.1);g.lineTo(r*.22,r*.52);g.lineTo(-r*.22,r*.52);g.fill();g.restore()}
    g.restore();if(o>0){g.globalCompositeOperation='lighter';pxRays(g,cx,cy,H,c,o*.16,t*.25);pxGlow(g,cx,cy,H*.7*o,c,o*.7);g.globalCompositeOperation='source-over';if(Math.random()<.8)pxSpark(f,cx,cy,big?7:4,c,7,.02)}
    if(t>.93&&!f.k1){f.k1=1;pxSpark(f,cx,cy,30,'#ffe9a8',5)}}
  if(f.b=='p'){ // 무대
    const o=pxE(1.3+K,2.3+K,t);pxOnce(f,t,.05,'drum');pxOnce(f,t,.9,'crowd',.7);pxOnce(f,t,1.3+K,'trumpet');pxOnce(f,t,1.9+K,'bell');
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#2a0720');bg.addColorStop(1,'#120210');g.fillStyle=bg;g.fillRect(0,0,W,H);pxGlow(g,cx,cy,H*.6,c,.25+o*.7);g.globalCompositeOperation='lighter';pxRays(g,cx,cy,H,c,o*.18,t*.3,18);g.globalCompositeOperation='source-over';
    g.fillStyle='#3a1a12';g.fillRect(0,H*.84,W,H);g.fillStyle='#6b3420';g.fillRect(0,H*.84,W,7);
    // 막: 주름
    for(const s of[-1,1]){g.save();g.translate(cx,0);g.scale(s,1);const wd=W/2*(1-o*.8),n=9;for(let i=0;i<n;i++){const a=i/n*wd+(W/2-wd),q=wd/n+1,sw=Math.sin(t*2.2+i)*2*(1-o);const m=g.createLinearGradient(a,0,a+q,0);m.addColorStop(0,'#7a1038');m.addColorStop(.45,'#ea4d86');m.addColorStop(1,'#5a0a28');g.fillStyle=m;g.beginPath();g.moveTo(a,0);g.lineTo(a+q,0);g.lineTo(a+q+sw,H*.85);g.lineTo(a+sw,H*.85);g.fill()}g.fillStyle='#f0c04c';g.fillRect(W/2-wd,H*.82,wd,H*.02);g.restore()}
    // 위 장식 막
    g.fillStyle='#b32458';g.beginPath();g.moveTo(0,0);g.lineTo(W,0);g.lineTo(W,H*.09);for(let i=6;i>0;i--){g.quadraticCurveTo(W*(i-.5)/6,H*.2,W*(i-1)/6,H*.09)}g.fill();g.strokeStyle='#ffd77a';g.lineWidth=5;g.beginPath();g.moveTo(W,H*.09);for(let i=6;i>0;i--)g.quadraticCurveTo(W*(i-.5)/6,H*.2,W*(i-1)/6,H*.09);g.stroke();
    // 조명
    g.globalCompositeOperation='lighter';for(const s of[-1,1]){const aim=cx+s*Math.sin(t*2.4+(s>0?1:0))*W*.34*(1-pxE(.7,1.2,t)),x0=cx+s*W*.42,cc=t>1.05?c:'#ffe6f1';g.globalAlpha=.24;g.fillStyle=cc;g.beginPath();g.moveTo(x0-9,0);g.lineTo(x0+9,0);g.lineTo(aim+W*.2,H*.78);g.lineTo(aim-W*.2,H*.78);g.fill();g.globalAlpha=.5;g.beginPath();g.ellipse(aim,H*.78,W*.2,H*.035,0,0,7);g.fill()}g.globalAlpha=1;g.globalCompositeOperation='source-over';
    if(o>.1&&Math.random()<.9)for(let i=0;i<(big?5:3);i++)f.pt.push({x:Math.random()*W,y:-8,vx:Math.random()*2-1,vy:1+Math.random()*3,l:1,d:.007,r:2+Math.random()*3,c:['#ff7fb0','#ffd77a','#ffffff',c][i%4],gr:.03})}
  if(f.b=='l'){ // 별똥별
    const hit=1.75+K*.6;pxOnce(f,t,.05,'cosmos',.8);pxOnce(f,t,.7,'whoosh');pxOnce(f,t,hit,'nova');if(big){pxOnce(f,t,hit+.25,'holy');pxOnce(f,t,hit+.8,'trumpet')}
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,'#05041a');bg.addColorStop(.6,'#1a0f48');bg.addColorStop(1,'#3a1c6a');g.fillStyle=bg;g.fillRect(0,0,W,H);
    pxGlow(g,W*.2,H*.25,W*.7,'#4a2aa0',.5);pxGlow(g,W*.85,H*.6,W*.6,'#1a5aa8',.35);
    for(const[x,y,r,p]of f.stars){g.globalAlpha=.4+.6*Math.abs(Math.sin(t*1.7+p));g.fillStyle='#fff';g.beginPath();g.arc(x,y,r,0,7);g.fill()}g.globalAlpha=1;
    // 산과 성 그림자
    g.fillStyle='#140b38';g.beginPath();g.moveTo(0,H);g.lineTo(0,H*.8);g.quadraticCurveTo(W*.25,H*.7,W*.5,H*.8);g.quadraticCurveTo(W*.78,H*.69,W,H*.79);g.lineTo(W,H);g.fill();
    g.fillStyle='#080418';g.fillRect(0,H*.9,W,H*.1);for(const[a,w,h2,k]of[[.06,.1,.1,1],[.2,.07,.16,1],[.31,.13,.07,0],[.44,.12,.21,1],[.57,.13,.07,0],[.7,.07,.15,1],[.83,.12,.1,1]]){const x=W*a,y=H*(.905-h2),q=W*w;g.fillRect(x,y,q,H*.95-y);if(k){g.beginPath();g.moveTo(x-q*.14,y+1);g.lineTo(x+q/2,y-q*.95);g.lineTo(x+q*1.14,y+1);g.fill()}else for(let i=0;i<4;i++)g.fillRect(x+q*i/3.6,y-q*.13,q*.15,q*.15);g.fillStyle='#ffcf6a';if(k)g.fillRect(x+q*.4,y+q*.4,q*.2,q*.32);g.fillStyle='#080418'}
    if(t<hit){const p=Math.max(0,Math.min(1,(t-.25)/(hit-.25))),q=Math.pow(p,1.7),x=W*1.15+(cx-W*1.15)*q,y=-H*.12+(cy+H*.12)*q,cc=t>hit-.55?c:pre;if(p>0){g.globalCompositeOperation='lighter';const dx=(W*1.15-cx),dy=-(cy+H*.12),m=Math.hypot(dx,dy),L=130+q*170,tg=g.createLinearGradient(x,y,x+dx/m*L,y+dy/m*L);tg.addColorStop(0,'#ffffff');tg.addColorStop(.2,cc);tg.addColorStop(1,cc+'00');g.strokeStyle=tg;g.lineCap='round';g.lineWidth=7+q*15;g.beginPath();g.moveTo(x,y);g.lineTo(x+dx/m*L,y+dy/m*L);g.stroke();pxGlow(g,x,y,26+q*60,cc,1);pxGlow(g,x,y,14+q*20,'#ffffff',1);g.globalCompositeOperation='source-over';if(Math.random()<.9)f.pt.push({x,y,vx:dx/m*2+Math.random()*2-1,vy:dy/m*2+Math.random()*2-1,l:1,d:.025,r:2,c:cc,gr:0})}}
    else{const u=t-hit;if(!f.k1){f.k1=1;pxSpark(f,cx,cy,big?170:90,c,big?13:9,.03);pxSpark(f,cx,cy,40,'#ffffff',6,.02);try{navigator.vibrate?.(big?[40,60,90]:35)}catch(e){}}
      g.globalCompositeOperation='lighter';pxRays(g,cx,cy,H,c,.2*pxE(0,.5,u),t*.4,16);pxGlow(g,cx,cy,H*(.25+u*.35),c,.95);for(const d of[0,.16,.32]){const r=(u-d)*W*1.1;if(r>0){g.globalAlpha=Math.max(0,.8-(u-d)*.9);g.strokeStyle=c;g.lineWidth=5;g.beginPath();g.arc(cx,cy,r,0,7);g.stroke()}}
      // 별자리가 별 모양으로 이어짐
      const S=Math.min(W*.27,H*.3);g.globalAlpha=.9;g.strokeStyle='#fff';g.lineWidth=2;const P=[...Array(10)].map((_,i)=>{const a=-1.571+i*.6283,r=i%2?S*.42:S;return[cx+Math.cos(a)*r,cy+Math.sin(a)*r]}),dn=pxE(.05,.75,u)*10;g.beginPath();for(let i=0;i<=dn;i++){const[a,b]=P[i%10];i?g.lineTo(a,b):g.moveTo(a,b)}g.stroke();for(let i=0;i<Math.min(10,dn);i++)pxGlow(g,P[i][0],P[i][1],12,'#ffffff',1);g.globalAlpha=1;g.globalCompositeOperation='source-over';if(big&&Math.random()<.7)pxSpark(f,cx,cy,5,['#ffd447','#ff8ad0','#8ad8ff'][t*9%3|0],9,.02)}}
  pxParts(f);const w=pxE(f.T-.45,f.T-.02,t);if(w>0){g.globalAlpha=w;g.fillStyle='#fff';g.fillRect(0,0,W,H);g.globalAlpha=1}}
/* 2단계: 캐릭터가 한 명씩 나타남 → 마지막에 한눈에 보기 */
function pxStage2(){const f=PX.fx;if(!f||f.st)return;f.st=1;clearTimeout(f.guard);cancelAnimationFrame(f.raf);f.cv.remove();f.q=f.res.length==1?[...f.res]:f.res.filter(x=>x.c!=null&&(T.star(x.c)==3||x.n&&T.star(x.c)==2));if(f.skip&&f.res.length>1)f.q=f.q.filter(x=>x.c!=null&&T.star(x.c)==3);pxNext()}
function pxNext(){const f=PX.fx;if(!f)return;const x=f.q.shift(),box=f.el.querySelector('.plxst2'),sk=f.el.querySelector('.plxskip');if(!x)return f.res.length==1?pxEnd():pxGrid();
  const s=x.c!=null?T.star(x.c):0,l=f.cur={};sk.hidden=!f.q.length&&f.res.length==1;
  box.innerHTML=s?`<div class="plxrv s${s}"><div class="plxry"></div><div class="plxfl"></div><img class="plxbod" src="${CH[x.c].st||CH[x.c].i}" alt=""><div class="plxnm">${c5n(x.c)}<b>${cfull(x.c)}</b><span>${[...Array(s)].map((_,k)=>`<i style="animation-delay:${1.15+k*.17}s">★</i>`).join('')}</span>${x.n?'<em class="nw">NEW</em>':x.d?`<em class="dolup">별 조각 +1</em>`:`<em>이미 보유 · 마일리지 +${x.m}</em>`}</div><small class="plxtap">화면을 눌러 계속</small></div>`
   :`<div class="plxrv s0"><div class="plxry"></div><div class="plxfl"></div><div class="plxit">${x.t?pxImg('s'):'<i class="lbgc"></i>'}</div><div class="plxnm"><b>${x.t?'상시 뽑기권 1장':'골드 '+x.g}</b></div><small class="plxtap">화면을 눌러 계속</small></div>`;
  pxSnd('whoosh');setTimeout(()=>{if(PX.fx===f&&f.cur===l)pxSnd(s==3?'trumpet':s==2?'holy':s?'bell':'coin')},s?850:250);const at=Date.now();box.onclick=()=>{if(Date.now()-at<(s==3?1500:s?1050:450))return;pxNext()}}
const c5n=i=>CH[i].n!=cfull(i)?`<small>${CH[i].n}</small>`:'';
function pxGrid(){const f=PX.fx,box=f.el.querySelector('.plxst2');f.cur=null;f.el.querySelector('.plxskip').hidden=true;box.onclick=null;const m=f.res.reduce((a,x)=>a+(x.m||0),0),g=f.res.reduce((a,x)=>a+(x.g||0),0),t=f.res.filter(x=>x.t).length,b=f.b,after=pxAfter(),c=T.cost(b,10,after.tk[b]),can=c.dia<=(after.dia||0);
  box.innerHTML=`<div class="plxgrid"><h2>뽑기 결과</h2><div class="plxcards">${f.res.map((x,k)=>{const s=x.c!=null?T.star(x.c):0;return`<div class="plxcd s${s}" style="--k:${k}"><div class="bk"></div><div class="ft">${s?`<img src="${CH[x.c].i}" alt=""><b>${cfull(x.c)}</b>${pxStars(s)}${x.n?'<em class="nw">NEW</em>':x.d?`<em class="dolup">별 조각 +1</em>`:`<em>M +${x.m}</em>`}`:x.t?`${pxImg('s')}<b>상시 뽑기권</b>`:`<i class="lbgc"></i><b>골드 ${x.g}</b>`}</div></div>`}).join('')}</div><p class="plxsum">${[m?`마일리지 +${m}`:'',g?`골드 +${pxN(g)}`:'',t?`상시 뽑기권 +${t}`:''].filter(Boolean).join(' · ')}</p><div class="plxgos"><button class="plxgo" onclick="PULL.end()"><b>확인</b></button><button class="plxgo k10" onclick="PULL.again()" ${can?'':'disabled'}><b>10번 더</b><span>${c.t?`${pxImg(b)}×${c.t}`:''}${c.t&&c.dia?' + ':''}${c.dia?`${pxDia}${c.dia}`:''}</span></button></div></div>`;f.res.forEach((x,k)=>setTimeout(()=>{if(PX.fx===f)pxSnd(x.c!=null&&T.star(x.c)>1?'ding':'paper',.6)},350+k*110))}
const pxAfter=()=>PX.after||user;
function pxSkip(){const f=PX.fx;if(!f)return;if(!f.st){f.skip=1;return pxStage2()}f.q=f.q.filter(x=>x.c!=null&&T.star(x.c)==3);pxNext()}
function pxEnd(){const f=PX.fx;if(!f)return;clearTimeout(f.guard);cancelAnimationFrame(f.raf);f.el.remove();PX.fx=null;if(PX.after){user=PX.after;PX.after=null}draw()}
function pxOut(){PX.err='';go(PX.back||'menu')}
window.PULL={view:pxView,tab:b=>{PX.tab=b;PX.err='';draw()},page:p=>{PX.page=p;draw();window.scrollTo?.(0,0)},logs:()=>pxLogs(),logb:b=>pxLogs(b),logp:n=>{PX.lp=n;draw()},ask:pxAsk,go:pxGo,shut:pxBoxOff,end:pxEnd,again:()=>{pxEnd();pxAsk(10)},out:pxOut,info:i=>{retTo='pull';look=i;go('info')},
  open:(b,back)=>{if(b)PX.tab=b;PX.page='main';PX.back=back||'menu';PX.err='';go('pull')},room:()=>'plroom plxT'+(PX.page=='log'?'x':PX.tab),show:pxShow,_p:PX,_d:pxDraw};
})();
