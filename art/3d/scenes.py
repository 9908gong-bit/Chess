from kit import *
import math,random
GOLD=(1,.60,.16);CY=(.25,.85,1);W0=(.8,.78,.72)
TH={'red':((.05,.012,.01),(.42,.09,.04)),'blue':((.012,.02,.06),(.08,.17,.42)),'green':((.01,.035,.02),(.09,.30,.14)),'vio':((.03,.012,.06),(.25,.10,.45)),'pink':((.12,.03,.07),(.60,.22,.36)),'sky':((.10,.22,.42),(.55,.70,.85)),'dusk':((.06,.03,.05),(.55,.24,.10)),'grey':((.02,.022,.03),(.16,.17,.21)),'cyan':((.006,.03,.04),(.03,.22,.28)),'goldb':((.05,.022,.003),(.42,.19,.02)),'dia':((.01,.03,.08),(.18,.50,.75))}
def S(th,t,**k):
  s=Sc(bg=TH['goldb' if t=='g' else 'dia' if t=='d' else th],**{'fade':3.6,**k});s.t=t;s.th=th
  s.gold=s.mat(GOLD,me=1,sp=2.2);s.steel=s.mat((.55,.58,.62),me=.85,sp=2.4);s.dark=s.mat((.03,.032,.04),me=.3,sp=2);s.red=s.mat((.55,.02,.02),sp=1.4);s.woodm=s.mat((.42,.23,.09),(.26,.13,.045),pat=2,sp=.8);s.stone=s.mat((.34,.33,.33),(.20,.20,.21),pat=1,sp=.5);s.wh=s.mat((.82,.80,.76),sp=1.2);s.blk=s.mat((.008,.008,.01),sp=1.4)
  s.trim=s.gold if t=='g' else s.mat((.35,.85,1),me=.7,sp=3,em=.25) if t=='d' else s.steel
  if t=='g':s.floor((.50,.33,.10),(.15,.07,.02))
  if t=='d':s.floor((.42,.60,.75),(.05,.12,.22))
  s.G=[];s.bk=[];s.lay=[];return s
def glow(s,p,r,c,i=1,back=0):(s.bk if back else s.G).append(('g',p,r,c,i))
def rays(s,p,r,c,n=14,i=.5,w=.05):s.bk.append(('r',p,r,c,n,i,w))
def spark(s,p,r,c,n=20,seed=1,r0=.15,up=0,w=1.6):
  R=random.Random(seed)
  for _ in range(n):
    a=R.random()*6.283;q=r*(.35+.65*R.random());b=q*(.55+.25*R.random());s.G.append(('l',p,(math.cos(a)*b,math.sin(a)*b+up),(math.cos(a)*q,math.sin(a)*q+up),c,w))
def dust(s,n,c,seed=2,r=.02,box=(-1.2,1.2,.1,2)):
  R=random.Random(seed)
  for _ in range(n):s.G.append(('g',(R.uniform(*box[:2]),R.uniform(*box[2:]),.6),r*R.uniform(.6,2.2),c,R.uniform(.5,1.1)))
def smoke(s,p,r,c,a=.5,n=7,seed=3,back=0):
  R=random.Random(seed)
  for _ in range(n):(s.bk if back else s.G).append(('s',(p[0]+R.uniform(-r,r),p[1]+R.uniform(-r*.4,r*.5),p[2]),r*R.uniform(.5,.9),c,a*.5))
def crown(s,m,c,r=.26,h=.2,rot=(0,0,0),n=7,gem=None):
  M=np.radians(rot[2]);
  g=s.grp();s.tor(m,c,r,.028,r=rot,g=g)
  for i in range(n):
    a=i/n*6.283;l=np.array([r*math.cos(a),0,r*math.sin(a)]);u=np.array([l[0]*1.14,h,l[2]*1.14])
    def T(v):
      ry,rx,rz=np.radians(rot);x,y,z=v;x,y=x*math.cos(rz)-y*math.sin(rz),x*math.sin(rz)+y*math.cos(rz);y,z=y*math.cos(rx)-z*math.sin(rx),y*math.sin(rx)+z*math.cos(rx);x,z=x*math.cos(ry)+z*math.sin(ry),-x*math.sin(ry)+z*math.cos(ry);return(c[0]+x,c[1]+y,c[2]+z)
    A,B=T(l),T(u);s.cap(m,A,B,.034,.014,g=g,k=.02);s.ell(gem if gem is not None else m,B,(.032,)*3)
def sword(s,c,ang,L=1.15,col=None,z=0,grip=None):
  a=math.radians(ang);d=(math.cos(a),math.sin(a));b=col if col is not None else s.steel
  s.box(b,(c[0]+d[0]*(L/2+.1),c[1]+d[1]*(L/2+.1),z),(L/2,.05,.014),.012,r=(0,0,ang));s.box(s.gold,(c[0]+d[0]*.08,c[1]+d[1]*.08,z),(.03,.17,.04),.02,r=(0,0,ang));s.cap(grip or s.dark,(c[0]-d[0]*.2,c[1]-d[1]*.2,z),(c[0]+d[0]*.05,c[1]+d[1]*.05,z),.035);s.ell(s.gold,(c[0]-d[0]*.24,c[1]-d[1]*.24,z),(.05,)*3)
def ghost(s,al,tint,f):s.lay.append((al,tint,f))
def out(s,W=288,A=2):
  d=s.render(W,A);im=tone(d[...,:3])**(1/2.2);a=np.clip(d[...,3:4],0,1);yy,xx=np.mgrid[0:W,0:W].astype(np.float32);u=W/s.cam[2]
  def draw(im,L):
    for e in L:
      x,y=s.proj(*e[1],W)
      if e[0]=='g':
        q=np.sqrt((xx-x)**2+(yy-y)**2)/(e[2]*u);k=np.exp(-q*q*2.2)*e[4]+.0;im=1-(1-im)*(1-np.clip(k[...,None]*np.array(e[3]),0,1))
      if e[0]=='s':
        q=np.sqrt((xx-x)**2+(yy-y)**2)/(e[2]*u);k=(np.clip(1-q*q,0,1)**1.3*e[4])[...,None];im=im*(1-k)+np.array(e[3])*k
      if e[0]=='r':
        ang=np.arctan2(yy-y,xx-x);q=np.sqrt((xx-x)**2+(yy-y)**2)/(e[2]*u);k=np.clip(np.cos(ang*e[4])*.5+.5,0,1)**(1/(e[6]*6))*np.exp(-q*1.6)*e[5];im=1-(1-im)*(1-np.clip(k[...,None]*np.array(e[3]),0,1))
      if e[0]=='l':
        m=np.zeros((W,W),np.float32);cv2.line(m,(int((x+e[2][0]*u)*8),int((y-e[2][1]*u)*8)),(int((x+e[3][0]*u)*8),int((y-e[3][1]*u)*8)),1.,max(1,round(e[5]*W/288)),cv2.LINE_AA,3);k=np.clip(m+cv2.GaussianBlur(m,(0,0),W/110)*1.4,0,1);im=1-(1-im)*(1-k[...,None]*np.array(e[4]))
      if e[0]=='x':im=e[2](im,x,y,u,W)
    return im
  if s.bk:im=im*a+draw(im,s.bk)*(1-a)
  for al,tint,f in s.lay:
    q=Sc(bg=s.bg if hasattr(s,'bg') else TH['blue'],floor=0,el=s.cam[0],az=s.cam[1],vh=s.cam[2],cx=s.cam[3],cy=s.cam[4]);f(q);e=q.render(W,A,'tl');c=tone(e[...,:3]/np.maximum(e[...,3:4],1e-3)*(e[...,3:4]>.02))**(1/2.2);k=np.clip(e[...,3:4],0,1)*al
    near=(e[...,4:5]/np.maximum(e[...,3:4],1e-3)<d[...,4:5]/np.maximum(d[...,3:4],1e-3)-.02)|(d[...,3:4]<.5);k=k*near
    if tint is not None:c=c.mean(-1,keepdims=True)*.55+.45;c=c*np.array(tint)
    im=im*(1-k)+c*k
  im=draw(im,s.G)
  if s.t!='n':
    R=random.Random(9);col=np.array((1,.85,.4) if s.t=='g' else (.6,.95,1))
    for _ in range(9 if s.t=='g' else 13):
      x,y,r=R.uniform(.06,.94)*W,R.uniform(.05,.75)*W,R.uniform(.012,.03)*W;k=np.clip(np.exp(-np.abs(xx-x)/(r*.16)-np.abs(yy-y)/r)+np.exp(-np.abs(yy-y)/(r*.16)-np.abs(xx-x)/r),0,1);im=1-(1-im)*(1-k[...,None]*col)
  b=cv2.GaussianBlur(np.clip(im-.72,0,1).astype(np.float32),(0,0),W/38);im=1-(1-np.clip(im,0,1))*(1-np.clip(b*.9,0,1));q=((xx/W-.5)**2+(yy/W-.5)**2)*1.0;im=im*(1-.75*np.clip(q-.12,0,1))[...,None]
  return Image.fromarray((np.clip(im,0,1)*255).astype(np.uint8))
SC={}
def aug(*ks):
  def d(f):
    for k in ks:SC[k]=f
    return f
  return d
def tier_bg(s,p=(0,.9,-1)):
  if s.t!='n':rays(s,p,2.6,(1,.8,.35) if s.t=='g' else (.5,.9,1),12,.7,.07)

@aug('0n','0g')
def boom(t):
  s=S('red',t,vh=2.9,cy=.72);tier_bg(s);f=s.mat((1,.20,.015),(1,.50,.06),em=1.5,pat=1);h=s.mat((.12,.05,.03),(1,.3,.03),em=.5,pat=1)
  R=random.Random(4);g=s.grp()
  for i in range(15):
    a=i/15*6.283+R.random()*.4;r=.34+R.random()*.30;s.ell(f if i%3 else h,(math.cos(a)*r,.28+R.random()*.75,-.35+math.sin(a)*r*.5),(.20+R.random()*.13,)*3,g=g,k=.12)
  s.pc('P',0,.35,1.05);
  for i in range(13):
    a=i/13*6.283;r=.9+R.random()*.3;s.box(s.stone if i%2 else s.gold if t=='g' else s.stone,(math.cos(a)*r,.45+R.random()*1.25,math.sin(a)*.45),(.05+R.random()*.04,)*3,.01,r=(R.random()*90,R.random()*90,R.random()*90))
  s.pc('N',-.98,-.1,.72,ry=180,rz=32,y=.25,col=1);s.pc('B',1.0,-.1,.72,rz=-38,y=.3,col=1)
  s.lamp(0,.8,.5,(1,.45,.12),1.3);s.lamp(-.5,.4,0,(1,.35,.1),.8);s.lamp(.5,.4,0,(1,.35,.1),.8)
  glow(s,(0,.75,-.4),1.25,(1,.5,.12),.85,1);spark(s,(0,.7,0),1.35,(1,.75,.3),30,w=2);return s
@aug('1n','1g')
def revive(t):
  s=S('cyan',t,vh=3.0,cy=.85);tier_bg(s,(0,1.2,-1));s.sun(.8,.4)
  g=s.grp();s.box(s.stone,(0,.42,-.25),(.42,.42,.10),.04,g=g);s.cyl(s.stone,(0,.84,-.25),.42,.10,.03,r=(0,90,0),g=g);s.box(s.stone,(0,.05,-.1),(.6,.06,.4),.03)
  s.box(s.gold if t=='g' else s.dark,(0,.66,-.13),(.03,.18,.025),.008);s.box(s.gold if t=='g' else s.dark,(0,.73,-.13),(.11,.03,.025),.008)
  e=s.mat((.10,.07,.045),(.05,.035,.02),pat=1,sp=.3);s.ell(e,(0,0,.42),(.55,.10,.36))
  for x,z,r in((-.8,.3,.12),(.85,.5,.09),(.7,-.4,.14)):s.ell(s.stone,(x,.03,z),(r,r*.7,r))
  c=(1,.9,.5) if t=='g' else (.55,1,.9);ghost(s,.80,c,lambda q:q.pc('K',0,.42,.98,y=.30,mat=q.mat((.8,.8,.8),sp=1.6)))
  s.lamp(0,.6,.7,(.3,1,.8) if t=='n' else (1,.8,.3),1.1);glow(s,(0,1.2,.3),.95,(.15,.6,.5) if t=='n' else (.6,.4,.1),.75);smoke(s,(0,.12,.6),.5,(.35,.75,.7) if t=='n' else (.9,.75,.4),.22,8);dust(s,14,(.4,1,.85) if t=='n' else (1,.85,.4));return s
@aug('2n','2g')
def speed(t):
  s=S('blue',t,vh=2.7,cy=.72);tier_bg(s,(.4,.8,-1));s.pc('N',.42,.15,1.05,ry=8,rz=-9,y=.03)
  for i,(x,a) in enumerate(((-.02,.42),(-.42,.26),(-.80,.13))):ghost(s,a,(.55,.8,1) if t=='n' else (1,.85,.45),lambda q,x=x:q.pc('N',x,.12,1.05,ry=8,rz=-9,y=.03))
  sword(s,(-1.0,1.42),-24,.8,z=.75)
  R=random.Random(5);c=(.55,.85,1) if t=='n' else (1,.85,.4)
  for i in range(13):y=R.uniform(.05,1.6);x=R.uniform(-1.3,-.2);s.G.append(('l',(x,y,.3),(0,0),(R.uniform(.3,.85),0),c,R.choice((1,1,2))))
  smoke(s,(-.35,.1,.4),.3,(.8,.85,.95),.3,6);return s
@aug('3n')
def mongol(t):
  s=S('dusk',t,vh=3.1,cy=.72);s.floor((.42,.30,.12),(.33,.22,.08));glow(s,(.9,1.6,-1),.7,(1,.65,.25),.9,1)
  s.pc('N',-.75,-.55,.95,ry=-14,rz=8,y=.03).pc('N',.72,-.55,.95,ry=20,rz=8,y=.03);s.pc('N',0,.35,1.12,ry=2,rz=13,y=.10)
  s.cap(s.woodm,(-1.05,0,.1),(-1.05,1.75,.1),.022);s.box(s.red,(-.86,1.52,.1),(.19,.16,.012),.01,r=(8,0,0));s.ell(s.gold,(-1.05,1.8,.1),(.045,.07,.045))
  smoke(s,(0,.08,.7),.75,(.80,.62,.40),.34,13);dust(s,12,(1,.75,.4));return s
@aug('3g')
def pegas(t):
  s=S('sky',t,vh=2.7,cy=.82);tier_bg(s);s.pc('U',.12,0,1.0,ry=4,rz=10,y=.18);smoke(s,(0,.08,.6),.8,(1,.97,.9),.42,14);smoke(s,(0,.1,-.8),.9,(1,.93,.8),.4,8,5,1);glow(s,(0,1.1,-.6),1.1,(1,.85,.4),.6,1);return s
def beam(s,x,z,c,w=.34,i=.5,h=2.2):
  def f(im,X,Y,u,W):
    yy,xx=np.mgrid[0:W,0:W];k=np.exp(-((xx-X)/(w*u))**4)*np.clip(1-(Y-yy)/(h*u),0,1)*(yy<Y+.10*u)*i;return 1-(1-im)*(1-k[...,None]*np.array(c))
  s.G.append(('x',(x,0,z),f))
@aug('4n')
def demote(t):
  s=S('grey',t,vh=2.7,cy=.62);s.sun(1.3,.45);s.pc('P',-.05,.2,1.12);crown(s,s.gold,(.74,.13,.66),.25,.2,(25,22,-20),gem=s.red);s.pc('R',-.82,-.75,.95,col=0).pc('B',.78,-.75,.95,col=0)
  dr=s.mat((.2,.5,1),sp=2.5,em=.2);[s.ell(s.blk,(-.05+d,1.10,.47),(.030,.040,.02)) for d in(-.10,.10)];s.ell(dr,(-.16,.99,.475),(.032,.050,.025));s.cap(s.blk,(-.10,.975,.485),(-.05,.995,.49),.010);s.cap(s.blk,(.0,.975,.485),(-.05,.995,.49),.010);smoke(s,(0,.75,-.6),1.1,(.12,.13,.17),.42,9,4,1)
  for x in(-1.05,-.7,-.35,.05,.4,.75,1.08):
    for y in(.55,1.15,1.7):s.G.append(('l',(x+y*.12,y,.9),(0,0),(-.03,-.17),(.42,.5,.65),1))
  return s
@aug('4g')
def promo(t):
  s=S('blue',t,vh=3.0,cy=.85);tier_bg(s,(0,1.4,-1));s.pc('R',-.78,-.35).pc('N',.80,-.35,ry=14);s.pc('P',0,.35,1.05);crown(s,s.gold,(0,1.50,.35),.26,.2,gem=s.red);beam(s,0,.35,(1,.85,.45),.36,.42);glow(s,(0,1.55,.35),.5,(1,.8,.3),.5);dust(s,16,(1,.85,.4));return s
@aug('5n','5g')
def grow(t):
  s=S('green',t,vh=2.7,cy=.68);tier_bg(s);lf=s.mat((.12,.50,.07),sp=1.5);so=s.mat((.16,.085,.04),(.08,.04,.02),pat=1,sp=.4);st=s.mat((.25,.6,.1),sp=1.4)
  def leaf(x,y,z,k):
    s.cap(st,(x,y,z),(x,y+.16*k,z),.022*k);g=s.grp();s.ell(lf,(x-.13*k,y+.22*k,z),(.17*k,.045*k,.085*k),r=(0,0,-28),g=g);s.ell(lf,(x+.13*k,y+.22*k,z),(.17*k,.045*k,.085*k),r=(0,0,28),g=g)
  L=((-.88,.35,.42),(-.33,.25,.74),(.45,0,1.2 if t=='n' else 1.32))
  for x,z,k in L:s.pc('P',x,z,k);leaf(x,1.14*k,z,.7+k*.6);s.ell(so,(x,0,z),(.6*k,.09,.55*k))
  if t=='g':s.pc('P',.98,.62,.55,rz=-88,y=.22,col=1)
  s.lamp(.45,1.7,.6,(.6,1,.4),.4);dust(s,14,(.6,1,.4) if t=='n' else (1,.9,.4));glow(s,(.45,1,-.5),.95,(.3,.8,.3) if t=='n' else (1,.8,.3),.45,1);return s
@aug('6n','6g')
def thief(t):
  s=S('vio',t,vh=2.4,cy=.62);tier_bg(s);s.sun(1.5,.45);s.pc('P',-.22,.1,1.12)
  hy=.955*1.12;g=s.grp();s.tor(s.blk,(-.22,hy+.03,.1),.247,.062,g=g);s.cap(s.blk,(-.45,hy+.04,.0),(-.72,hy+.15,.0),.045,.02);s.cap(s.blk,(-.45,hy+.02,.0),(-.70,hy-.09,.0),.045,.02)
  for x in(-.33,-.12):s.ell(s.wh,(x,hy+.04,.375),(.055,.045,.03));s.ell(s.blk,(x+.012,hy+.035,.402),(.02,.026,.012))
  sk=s.mat((.40,.27,.14),(.30,.19,.09),pat=1,sp=.5);g=s.grp();s.ell(sk,(.60,.36,.25),(.40,.37,.34),g=g);s.cap(sk,(.58,.70,.25),(.53,.86,.25),.09,.15,g=g,k=.07);s.tor(s.red,(.57,.735,.25),.105,.025)
  cn=s.gold
  for x,z,a in((.18,.85,0),(.42,.98,20),(-.35,.95,0),(.95,.85,70)):s.cyl(cn,(x,.04 if a<50 else .11,z),.10,.022,.008,r=(0,a and 0,a))
  if t=='g':crown(s,s.gold,(.53,.98,.25),.19,.16,(10,0,14),gem=s.red);s.pc('Q',1.0,-.6,.6,col=1)
  glow(s,(.6,.8,.3),.5,(1,.75,.25),.3);dust(s,8,(1,.85,.5));return s
@aug('7n','7g','7d')
def tower(t):
  s=S('dusk',t,vh=3.1,cy=1.02,el=16);tier_bg(s,(0,1.5,-1))
  br={'n':s.mat((.42,.36,.31),(.28,.24,.22),pat=3,sp=.5),'g':s.mat((.9,.55,.16),(.6,.33,.08),pat=3,me=.7,sp=2),'d':s.mat((.35,.75,.95),(.16,.42,.7),pat=3,me=.35,sp=3,em=.12)}[t]
  s.cone(br,(0,.46,0),.56,.46,.44,.01);s.cyl(br,(0,.98,0),.56,.09,.01)
  for i in range(9):a=i/9*6.283;s.box(br,(math.sin(a)*.50,1.14,math.cos(a)*.50),(.09,.09,.055),.01,r=(math.degrees(a),0,0))
  s.pc('K',0,0,.72,y=1.02);s.box(s.blk,(0,.20,.555),(.11,.20,.03),.02,r=(0,-7,0));s.box(s.mat((1,.75,.3),em=1.5),(0,.68,.475),(.045,.09,.02),.01)
  for x in(-1,1):s.cap(s.trim,(x*.95,0,.1),(x*.95,1.3,.1),.02);s.box(s.red if t!='d' else s.trim,(x*.95-.0,1.0,.12),(.14,.22,.01),.008,r=(x*12,0,0))
  if t=='d':
    cr=s.mat((.4,.9,1),me=.4,sp=3,em=.3)
    for x,z,h in((-.7,.6,.35),(.72,.65,.28),(.45,.9,.16)):s.cone(cr,(x,h*.8,z),.10,h*.8,.01,.01,r=(20,0,-x*18))
  glow(s,(0,1.7,-.5),.95,(1,.6,.25) if t!='d' else (.4,.8,1),.5,1);dust(s,8,(1,.85,.5) if t!='d' else (.6,.95,1));return s
@aug('8n','8g')
def counter(t):
  s=S('red',t,vh=2.6,cy=.72);tier_bg(s,(.2,1,-1));s.pc('B',-.55,.05,1.08);s.pc('N',.95,-.3,.95,ry=180,rz=-20,y=.14,col=1)
  sword(s,(-.42,.52),50,1.0,s.gold if t=='g' else s.steel,z=.55);sword(s,(1.02,.52),132,1.0,s.dark,z=.62)
  p=(.24,1.22,.6);s.lamp(*p,(1,.75,.35),1.1);glow(s,p,.42,(1,.8,.4),1);glow(s,p,.14,(1,1,.9),1);spark(s,p,.75,(1,.85,.45),26,3,w=2);return s
def holo(s,x,y,z,c,w=.5,h=.34,gl=None):
  def f(im,X,Y,u,W):
    m=np.zeros((W,W),np.float32);a,b=int(X-w/2*u),int(X+w/2*u);p,q=int(Y-h/2*u),int(Y+h/2*u);cv2.rectangle(m,(a,p),(b,q),.28,-1);cv2.rectangle(m,(a,p),(b,q),1.,2,cv2.LINE_AA)
    for i in range(1,4):cv2.line(m,(a+(b-a)*i//4,p),(a+(b-a)*i//4,q),.5,1);cv2.line(m,(a,p+(q-p)*i//4),(b,p+(q-p)*i//4),.5,1)
    if gl:
      for (i,j) in gl:cv2.rectangle(m,(a+(b-a)*i//4+1,p+(q-p)*j//4+1),(a+(b-a)*(i+1)//4-1,p+(q-p)*(j+1)//4-1),1.,-1)
    k=np.clip(m+cv2.GaussianBlur(m,(0,0),4)*.6,0,1)[...,None];return 1-(1-im)*(1-k*np.array(c))
  s.G.append(('x',(x,y,z),f))
@aug('9n','9g')
def aig(t):
  s=S('cyan',t,vh=2.6,cy=.75);tier_bg(s);s.sun(1.1,.5);s.pc('N',0,.1,1.08,ry=14);c=s.mat((.1,.9,1),em=2.2);s.tor(c,(0,.03,.1),.66,.014);s.tor(c,(0,.03,.1),.80,.007);s.tor(c,(0,1.0,.1),.62,.010,r=(0,14,12));s.lamp(0,.2,.9,(.2,.9,1),.9)
  ey=s.mat((.1,1,1),em=2.5)
  C=(.25,.95,1);holo(s,-.82,1.32,.5,C,.62,.5,[(2,1),(1,2)]);holo(s,.82,.62,.6,C,.5,.4,[(1,1)])
  if t=='g':holo(s,.80,1.55,.4,(1,.35,.35),.5,.4,[(2,2)])
  glow(s,(0,.05,.1),.9,(.05,.6,.7),.5);dust(s,14,(.4,1,1),r=.014);return s
def heart(s,m,c,k,ry=0,rz=0):g=s.grp();s.cap(m,(c[0],c[1]-.10*k,c[2]),(c[0]-.075*k,c[1]+.04*k,c[2]),.012*k,.082*k,g=g);s.cap(m,(c[0],c[1]-.10*k,c[2]),(c[0]+.075*k,c[1]+.04*k,c[2]),.012*k,.082*k,g=g,k=.01)
@aug('10n','10g')
def princess(t):
  s=S('pink',t,vh=2.6,cy=.75);tier_bg(s);s.floor((.80,.55,.58),(.50,.20,.30));h=s.mat((.95,.12,.28),sp=1.8)
  if t=='g':s.pc('S',-.55,-.25,.92,ry=10).pc('S',.62,-.25,.92,ry=-10);s.pc('S',0,.35,1.1)
  else:s.pc('S',.30,.2,1.12);s.pc('P',-.66,-.15,.85);crown(s,s.gold,(-.66,1.02,-.15),.15,.12,gem=h)
  for x,y,z,k in((-.95,1.45,.2,1.3),(.95,1.15,.4,1),(-.25,1.62,0,.8),(1.02,.45,.7,.8),(-1.0,.55,.7,.8)):heart(s,h,(x,y,z),k)
  glow(s,(.2,.9,-.5),1.2,(1,.5,.7),.5,1);dust(s,18,(1,.75,.85),r=.018);return s
@aug('11n','11g')
def egg(t):
  s=S('red',t,vh=2.6,cy=.72);tier_bg(s);s.sun(1.2,.4);s.pc('E',0,0,1.08,ry=20);f=s.mat((1,.16,.01),(1,.42,.04),em=1.7,pat=1)
  R=random.Random(7);
  for i in range(9):a=i/9*6.283;s.cone(s.stone,(math.cos(a)*.72,.10,math.sin(a)*.72),.14,.13,.05,.03,r=(R.random()*90,R.uniform(-15,15),R.uniform(-15,15)))
  for i in range(7 if t=='n' else 11):
    a=i/(7 if t=='n' else 11)*6.283+.3;x,z=math.cos(a)*.98,math.sin(a)*.8;h=.26+R.random()*.2;g=s.grp();s.ell(f,(x,.10,z),(.10,.11,.10),g=g);s.cap(f,(x,.14,z),(x+.03,.2+h,z),.075,.004,g=g,k=.05);s.cap(f,(x+.06,.1,z),(x+.12,.12+h*.6,z),.05,.004,g=g,k=.04);s.cap(f,(x-.06,.1,z),(x-.11,.12+h*.5,z),.05,.004,g=g,k=.04);s.lamp(x,.4,z,(1,.4,.08),.35)
  cr=s.mat((1,.5,.05),em=3)
  for a,b in(((.02,1.40,.24),(.10,1.22,.36)),((.10,1.22,.36),(-.02,1.08,.42)),((-.02,1.08,.42),(.08,.92,.43)),((.10,1.22,.36),(.22,1.14,.36))):s.cap(cr,a,b,.014)
  glow(s,(.05,1.2,.4),.5,(1,.5,.1),.55);glow(s,(0,.7,-.6),1.2,(1,.35,.08),.55,1);dust(s,18,(1,.6,.2),box=(-1.1,1.1,.4,1.9));return s
def note(s,m,c,k=1,two=0):
  s.ell(m,c,(.07*k,.052*k,.04*k),r=(0,0,22));s.cap(m,(c[0]+.06*k,c[1]+.02*k,c[2]),(c[0]+.06*k,c[1]+.33*k,c[2]),.014*k)
  if two:s.ell(m,(c[0]+.24*k,c[1]+.04*k,c[2]),(.07*k,.052*k,.04*k),r=(0,0,22));s.cap(m,(c[0]+.30*k,c[1]+.06*k,c[2]),(c[0]+.30*k,c[1]+.37*k,c[2]),.014*k);s.cap(m,(c[0]+.06*k,c[1]+.33*k,c[2]),(c[0]+.30*k,c[1]+.37*k,c[2]),.026*k)
  else:s.cap(m,(c[0]+.06*k,c[1]+.33*k,c[2]),(c[0]+.15*k,c[1]+.22*k,c[2]),.022*k,.008)
@aug('12n','12g')
def parrot(t):
  s=S('sky',t,vh=2.9,cy=.95);tier_bg(s,(0,1.4,-1));s.floor((.55,.42,.2),(.22,.32,.12));s.pc('R' if t=='n' else 'Q',-.05,0,1.0 if t=='n' else .85);yb=1.02 if t=='n' else 1.28
  s.pc('A',-.03,0,.72,y=yb-.05,ry=28);
  s.pc('B',-1.0,-.6,.75,col=0).pc('R' if t=='g' else 'N',.98,-.55,.75,col=1 if t=='g' else 0,ry=180 if t=='g' else 0);n=s.mat((.98,.95,.85),sp=1.4) if t=='n' else s.gold;note(s,n,(.62,1.55,.3),1.1,1);note(s,n,(-.85,1.38,.3),1)
  lf=s.mat((.10,.42,.08),sp=1.3)
  for x,y,a in((-1.25,2.1,-30),(1.25,2.2,215),(-1.35,.25,40),(1.3,.2,140)):
    for d in(-26,0,26):b=math.radians(a+d);s.ell(lf,(x+math.cos(b)*.28,y+math.sin(b)*.28,.8),(.32,.07,.03),r=(0,0,a+d))
  return s
def relic(t,f):
  s=S('grey',t,vh=2.2,cy=.55);s.sun(1.15,.35,(.8,.88,1));f(s);e=s.mat((.2,.8,.9),em=1.2);smoke(s,(0,.05,.7),.8,(.45,.55,.65),.22,9);glow(s,(0,.9,-.5),.9,(.2,.35,.5),.5,1);dust(s,10,(.6,.85,1),r=.012);return s
@aug('13n')
def head(t):
  def f(s):
    m=s.mat((.40,.40,.42),(.22,.22,.24),pat=1,sp=.6);g=s.grp();s.box(m,(0,.55,0),(.44,.36,.38),.09,g=g,r=(18,0,-7));s.box(m,(.09,.60,.36),(.34,.085,.12),.02,g=g,op=1,k=.02,r=(18,0,-7));s.cyl(m,(-.40,.60,-.1),.12,.07,.02,r=(18,0,83));s.cap(m,(-.03,.9,0),(-.1,1.22,.0),.03,.022);s.cyl(m,(.0,.12,0),.24,.10,.03);s.box(s.blk,(.08,.61,.30),(.30,.05,.04),.02,r=(18,0,-7))
    for x,z,r in((-.75,.4,.12),(.7,.55,.09),(.55,-.5,.15)):s.ell(m,(x,.04,z),(r,r*.7,r))
  return relic(t,f)
@aug('14n')
def arm(t):
  def f(s):
    m=s.mat((.40,.40,.42),(.22,.22,.24),pat=1,sp=.6);d=s.mat((.16,.16,.18),(.08,.08,.09),pat=1);s.ell(m,(-.62,.24,-.1),(.22,.22,.22));s.cap(d,(-.6,.24,-.1),(-.25,.30,0),.10);s.cap(m,(-.42,.28,-.05),(-.08,.34,.05),.15,.13);s.ell(d,(.04,.36,.08),(.13,.13,.13));s.cap(m,(.10,.42,.08),(.30,.80,.1),.14,.17);s.box(m,(.35,.98,.1),(.16,.12,.10),.04,r=(0,0,-25))
    for i,a in enumerate((95,78,60,42)):b=math.radians(a);x,y=.33+i*.055,1.10-i*.035;s.cap(m,(x,y,.1),(x+math.cos(b)*.2,y+math.sin(b)*.2,.13),.042,.034)
    s.cap(m,(.24,.98,.2),(.12,1.10,.26),.045,.036)
  return relic(t,f)
@aug('15n')
def leg(t):
  def f(s):
    m=s.mat((.40,.40,.42),(.22,.22,.24),pat=1,sp=.6);d=s.mat((.16,.16,.18),(.08,.08,.09),pat=1);s.box(m,(.10,.12,.06),(.34,.12,.21),.05);s.ell(d,(-.02,.28,0),(.12,.12,.12));s.box(m,(-.03,.52,0),(.15,.22,.15),.05,r=(0,0,5));s.ell(d,(-.06,.78,0),(.14,.14,.14));s.cap(m,(-.06,.84,0),(.06,1.18,0),.17,.19);s.box(m,(.08,.74,.02),(.07,.11,.13),.04)
    for x,z,r in((-.7,.4,.13),(.78,.45,.09),(-.55,-.4,.12)):s.ell(m,(x,.04,z),(r,r*.7,r))
  return relic(t,f)
@aug('16n','16g')
def poison(t):
  s=S('green',t,vh=2.6,cy=.72);tier_bg(s);s.sun(1.4,.45);gm=s.mat((.28,.75,.05),(.10,.30,.02),sp=3.2,pat=5) if t=='n' else s.mat((.50,.12,.85),(.18,.03,.38),sp=3.2,pat=5)
  if t=='g':s.pc('Q',-.62,-.5,1.0,rz=16,col=1,y=.08)
  else:s.pc('B',.85,-.5,.95,rz=-14,col=1,y=.08)
  s.pc('P',0 if t=='n' else .3,.2,1.15);x0=0 if t=='n' else .3;g=s.grp();s.ell(gm,(x0,1.19,.2),(.25,.17,.25),g=g)
  for a,l in((20,.45),(80,.25),(120,.62),(165,.33),(230,.3),(300,.5),(345,.2)):
    b=math.radians(a);x,z=x0+math.cos(b)*.235,.2+math.sin(b)*.235;s.cap(gm,(x,1.15,z),(x*1.0+math.cos(b)*.03,1.12-l,z+math.sin(b)*.03),.050,.038,g=g,k=.05);s.ell(gm,(x+math.cos(b)*.03,1.10-l,z+math.sin(b)*.03),(.048,.06,.048),g=g,k=.02)
  g=s.grp();s.ell(gm,(x0,.0,.35),(.78,.05,.62),g=g);s.ell(gm,(x0+.7,.0,.75),(.3,.04,.22),g=g,k=.08);s.ell(gm,(x0-.75,.0,.8),(.25,.04,.2),g=g,k=.08)
  for x,z,r in((x0+.6,.75,.09),(x0-.55,.8,.07),(x0+.35,.98,.05),(x0-.8,.55,.05)):s.ell(gm,(x,.04,z),(r,)*3)
  # 해골
  sk=s.wh;X,Y,Z=(-.85,.24,.35) if t=='n' else (-.72,.22,.62);s.ell(sk,(X,Y+.04,Z),(.19,.19,.19));s.box(sk,(X,Y-.13,Z+.05),(.10,.07,.09),.03)
  for d in(-.07,.07):s.ell(s.blk,(X+d,Y+.03,Z+.16),(.05,.055,.04))
  c=(.5,1,.2) if t=='n' else (.75,.35,1);smoke(s,(x0,1.5,-.3),.55,c,.16,7,2,1);glow(s,(x0,.1,.5),.8,c,.28);dust(s,14,c,r=.016);return s
@aug('17n','17g')
def clone(t):
  s=S('blue',t,vh=2.8,cy=.72);tier_bg(s);c=(.55,.85,1) if t=='n' else (1,.88,.5)
  if t=='n':
    s.pc('P',-.62,.25,1.1);g=s.grp();s.box(s.gold,(.52,.80,-.25),(.48,.80,.05),.05,g=g,r=(-24,0,0));s.box(s.gold,(.52,.80,-.25),(.40,.72,.12),.02,g=g,op=1,r=(-24,0,0));gl=s.mat((.10,.25,.42),me=.6,sp=3,em=.2);s.box(gl,(.52,.80,-.27),(.41,.73,.02),.01,r=(-24,0,0));ghost(s,.78,c,lambda q:q.pc('P',.55,.12,1.02));glow(s,(.55,.8,0),.75,(.3,.7,1),.5)
  else:
    s.pc('P',0,.25,1.15);ghost(s,.92,c,lambda q:q.pc('P',-.82,-.1,1.05));ghost(s,.92,c,lambda q:q.pc('P',.82,-.1,1.05));glow(s,(-.82,.6,0),.6,(1,.8,.3),.45);glow(s,(.82,.6,0),.6,(1,.8,.3),.45)
    for d in(-1,1):s.G.append(('l',(d*.35,.62,.4),(0,0),(d*.2,0),(1,.9,.5),3))
  dust(s,16,c,r=.016);return s
def rifle(s,c,ang,b,m,k=1):
  a=math.radians(ang);d=lambda u,v:(c[0]+(math.cos(a)*u-math.sin(a)*v)*k,c[1]+(math.sin(a)*u+math.cos(a)*v)*k,c[2])
  s.cap(b,d(.2,.03),d(1.25,.03),.028*k);s.box(b,d(.12,.02),(.26*k,.065*k,.05*k),.02,r=(0,0,ang));s.box(m,d(-.30,-.05),(.22*k,.075*k,.045*k),.03,r=(0,0,ang+8));s.box(b,d(.12,-.13),(.045*k,.10*k,.035*k),.01,r=(0,0,ang));s.cap(b,d(-.05,.16),d(.30,.16),.045*k);s.cap(s.trim,d(.30,.16),d(.33,.16),.055*k);s.cap(b,d(1.22,.03),d(1.33,.03),.042*k)
@aug('18n')
def sniper(t):
  s=S('green' if t=='n' else 'dia',t,vh=2.9,cy=.88);tier_bg(s);s.sun(1.5,.45);s.pc('K',-.50,.2,1.0);rifle(s,(-.42,.95,.62),14,s.dark if t=='n' else s.trim,s.woodm if t=='n' else s.wh,.98);s.pc('Q',1.02,-1.0,.72,col=1)
  if t=='d':s.pc('R',-1.15,-.7,.72)
  def f(im,X,Y,u,W):
    m=np.zeros((W,W),np.float32);r=int(.36*u);X,Y=int(X),int(Y);cv2.circle(m,(X,Y),r,1.,2,cv2.LINE_AA);cv2.circle(m,(X,Y),int(r*.45),.8,1,cv2.LINE_AA)
    for a,b in((1,0),(-1,0),(0,1),(0,-1)):cv2.line(m,(X+int(a*r*.6),Y+int(b*r*.6)),(X+int(a*r*1.3),Y+int(b*r*1.3)),1.,2,cv2.LINE_AA)
    k=np.clip(m+cv2.GaussianBlur(m,(0,0),3)*.7,0,1)[...,None];return 1-(1-im*(1-k*.6))*(1-k*np.array((1,.15,.12)))
  s.G.append(('x',(1.02,.75,-1.0),f));e=(-.42+math.cos(.244)*1.33,.95+math.sin(.244)*1.33,.62);return s
@aug('18d')
def lastbullet(t):
  s=S('dia',t,vh=2.75,cy=.86,el=20);tier_bg(s);s.sun(1.35,.45);s.pc('K',-.62,-.05,1.04)
  A=8;c,sn=math.cos(math.radians(A)),math.sin(math.radians(A));o=(-.30,.80,.62);P=lambda x,y,z=0:(o[0]+x*c-y*sn,o[1]+x*sn+y*c,o[2]+z)
  st=s.mat((.52,.60,.68),me=.95,sp=3);dk=s.mat((.05,.07,.10),me=.6,sp=2.4);w=s.mat((.50,.20,.07),(.28,.10,.03),pat=2,sp=1.6);br=s.mat((1,.62,.16),me=1,sp=2.8);sh=s.mat((.70,.03,.03),sp=1.8)
  for z in(-.052,.052):s.cap(st,P(.02,.06,z),P(1.12,.06,z),.052)
  for z in(-.052,.052):s.cyl(dk,P(1.165,.06,z),.034,.012,.004,r=(0,0,90+A))
  s.box(dk,P(.55,.10,0),(.52,.012,.02),.006,r=(0,0,A));s.ell(br,P(1.10,.135,0),(.022,.022,.022));s.box(w,P(.48,-.03,0),(.24,.050,.095),.03,r=(0,0,A));s.box(st,P(-.10,.03,0),(.16,.088,.095),.03,r=(0,0,A));s.box(br,P(-.10,.03,.09),(.09,.045,.012),.01,r=(0,0,A))
  s.cap(w,P(-.22,.0,0),P(-.72,-.19,0),.075,.115);s.box(dk,P(-.74,-.20,0),(.018,.13,.085),.01,r=(0,0,A+20));s.tor(dk,P(-.06,-.11,0),.062,.013,r=(90,0,0))
  # 총알 9발: 앞에 세운 8발 + 크게 떠 있는 마지막 한 발
  for i in range(8):
    x=-1.02+i*.27;z=1.05+.05*math.sin(i*2.1);s.cyl(sh,(x,.155,z),.068,.095,.012);s.cyl(br,(x,.040,z),.076,.040,.010)
  s.pc('P',1.24,-.95,.72,rz=-34,y=.16,col=1).pc('N',.72,-1.35,.70,rz=-16,y=.05,col=1)
  m=P(1.24,.06);glow(s,m,.62,(1,.72,.28),1.5);glow(s,m,.26,(1,.97,.82),1.9)
  R=random.Random(4)
  for k in range(26):
    a=math.radians(A+R.uniform(-27,27));q=R.uniform(.30,.95);b=q*R.uniform(.45,.75);s.G.append(('l',m,(math.cos(a)*b,math.sin(a)*b),(math.cos(a)*q,math.sin(a)*q),(1,.86,.45) if k%3 else (1,1,.92),2))
  s.lamp(m[0],m[1],1.0,(1,.65,.3),.9);smoke(s,(1.05,1.15,.3),.40,(.85,.9,.97),.26,8);return s
@aug('19n','19g')
def wall(t):
  s=S('grey',t,vh=2.8,cy=.70);tier_bg(s);b=s.mat((.46,.36,.28),(.30,.23,.18),pat=3,sp=.5) if t=='n' else s.mat((.42,.44,.50),(.26,.28,.33),pat=3,me=.75,sp=2.4)
  s.box(b,(0,.48,0),(1.05,.48,.16),.015)
  for i in range(5):s.box(b,(-.84+i*.42,1.07,0),(.13,.12,.16),.015)
  if t=='g':
    for y in(.16,.80):s.box(s.gold,(0,y,.165),(1.07,.045,.02),.01)
    for i in range(7):
      for y in(.16,.80):s.ell(s.gold,(-.93+i*.31,y,.19),(.04,)*3)
    s.ell(s.gold,(0,.48,.17),(.22,.26,.06));s.ell(s.red,(0,.48,.22),(.09,.11,.04))
  s.pc('P',-.45,-.62,.95).pc('K',.35,-.75,.82);s.pc('R',.62,.85,.72,rz=16,col=1,y=.04)
  spark(s,(.42,.62,.3),.45,(1,.8,.4),16,5,w=2);glow(s,(.42,.62,.3),.28,(1,.7,.3),.8);smoke(s,(-.4,.06,.6),.5,(.6,.55,.5),.25,8);return s
@aug('20n','20g','20d')
def insure(t):
  s=S('blue',t,vh=3.05,cy=1.02);tier_bg(s,(0,1.5,-1));s.pc('Q',-.1,.05,.90);
  um=s.mat((.05,.20,.62),(.85,.84,.80),sp=1.3,pat=7) if t=='n' else s.mat((1,.55,.08),(.85,.80,.65),me=.3,sp=2,pat=7) if t=='g' else s.mat((.12,.55,.95),(.85,.97,1),me=.2,sp=3,em=.1,pat=7)
  C=(.0,2.02,.05);g=s.grp();s.ell(um,(C[0],C[1]-.18,C[2]),(.86,.46,.70),g=g);s.ell(um,(C[0],C[1]-.30,C[2]),(.83,.46,.67),g=g,op=1,k=.01);s.box(um,(C[0],C[1]-.68,C[2]),(1,.42,1),.01,g=g,op=1,k=.01)
  for i in range(8):a=(i+.0)/8*6.283;s.ell(um,(C[0]+math.cos(a)*.86,C[1]-.38,C[2]+math.sin(a)*.70),(.27,.20,.24),g=g,op=1,k=.01)
  for i in range(8):a=i/8*6.283;a+=.3927;s.ell(s.trim if t!='n' else s.gold,(C[0]+math.cos(a)*.83,C[1]-.25,C[2]+math.sin(a)*.68),(.028,)*3)
  s.cap(s.woodm if t=='n' else s.trim,(.44,.55,.35),(.02,2.36,.05),.022);s.ell(s.trim,(.02,2.38,.05),(.04,.06,.04))
  pp=s.mat((.88,.84,.72),sp=.7);s.box(pp,(.82,.42,.55),(.27,.36,.012),.006,r=(-18,-12,-6))
  for i in range(5):s.box(s.mat((.25,.22,.2)),(.80-i*.003,.62-i*.08,.58+.0),(.18 if i<4 else .1,.011,.006),.003,r=(-18,-12,-6))
  s.cyl(s.red,(.93,.18,.68),.07,.014,.006,r=(-18,78,0))
  if t!='n':s.pc('P',-.95,.45,.62);crown(s,s.gold,(-.95,.86,.45),.12,.10,gem=s.red)
  for x in(-1.2,-.85,.9,1.2):
    for y in(.7,1.3,1.9):s.G.append(('l',(x+y*.1,y,.9),(0,0),(-.035,-.17),(.6,.75,1),1))
  return s
def shield(s,c,k=1,ry=0,m=None,gem=1):
  m=m if m is not None else s.steel;g=s.grp();s.ell(m,c,(.33*k,.40*k,.09*k),r=(ry,0,0),g=g);a=math.radians(ry);n=(math.sin(a),math.cos(a));s.ell(s.gold if s.t!='n' or 1 else m,(c[0]+n[0]*.085*k,c[1],c[2]+n[1]*.085*k),(.10*k,.12*k,.035*k),r=(ry,0,0));s.box(s.red if s.t=='n' else s.wh,(c[0]+n[0]*.055*k,c[1],c[2]+n[1]*.055*k),(.035*k,.33*k,.035*k),.01,r=(ry,0,0));s.box(s.red if s.t=='n' else s.wh,(c[0]+n[0]*.055*k,c[1]+.03*k,c[2]+n[1]*.055*k),(.27*k,.035*k,.035*k),.01,r=(ry,0,0))
@aug('21n','21g')
def shieldman(t):
  s=S('blue',t,vh=2.7,cy=.66);tier_bg(s);m=s.steel if t=='n' else s.gold
  if t=='n':s.pc('P',-.52,-.35,.95,rz=-7).pc('P',.28,.10,1.12,rz=-9);shield(s,(-.20,.55,-.02),.9,24,m);shield(s,(.62,.62,.5),1.15,24,m)
  else:
    for x,z,k in((-.85,-.45,.85),(-.25,-.12,.98),(.42,.22,1.12)):s.pc('P',x,z,k,rz=-9);shield(s,(x+.33*k,.56*k,z+.35*k),k,24,m)
  s.pc('P',1.12,-.15,.7,rz=-55,y=.22,col=1);R=random.Random(6)
  for i in range(9):y=R.uniform(.15,1.3);s.G.append(('l',(R.uniform(-1.3,-.7),y,.5),(0,0),(R.uniform(.25,.6),0),(.8,.9,1) if t=='n' else (1,.9,.5),1))
  smoke(s,(-.3,.06,.6),.6,(.75,.75,.8),.28,9);return s
@aug('22n','22g')
def trap(t):
  s=S('grey',t,vh=2.5,cy=.55,el=27);tier_bg(s);s.sun(1.6,.45);m=s.mat((.32,.30,.29),(.20,.13,.09),pat=1,me=.7,sp=1.8) if t=='n' else s.gold;s.pc('N',0,.0,.95,ry=18,col=1)
  for sg in(-1,1):
    g=s.grp();n=11
    for i in range(n):
      a=math.pi*i/(n-1);b=math.pi*(i+1)/(n-1);R=.74;T=lambda q:(math.cos(q)*R,.10+math.sin(q)*.30,sg*math.sin(q)*.50)
      if i<n-1:s.cap(m,T(a),T(b),.040,g=g)
      if 0<i<n-1:p=T(a);s.cone(m,(p[0]*.95,p[1]+.10,p[2]*.87),.055,.10,.004,.004,r=(0,-sg*18,0))
  s.cyl(m,(0,.03,0),.42,.03,.01);
  for x in(-1,1):s.cyl(m,(x*.78,.08,0),.10,.08,.02,r=(0,90,0))
  for i in range(5):s.tor(m,(.95+i*.0+.10*i,.05,.18+i*.13),.06,.018,r=(i*40,75 if i%2 else 10,0))
  spark(s,(-.45,.45,.5),.35,(1,.8,.5),9,8,w=2);spark(s,(.45,.45,.5),.35,(1,.8,.5),9,9,w=2);glow(s,(0,.4,-.5),.95,(.6,.12,.1) if t=='n' else (1,.7,.2),.5,1);return s
@aug('23n','23g')
def warp(t):
  s=S('vio',t,vh=2.8,cy=.68,el=26);tier_bg(s);s.sun(1.2,.45);c=s.mat((.60,.25,1),em=2.4) if t=='n' else s.mat((1,.7,.15),em=2);C=(.65,.35,1) if t=='n' else (1,.8,.35)
  for x,z in((-.66,.25),(.66,-.15)):
    s.tor(c,(x,.02,z),.50,.016);s.tor(c,(x,.02,z),.38,.009);s.lamp(x,.25,z,C,.6)
    for k in range(6):a=k/6*6.283;b=a+2.094;s.cap(c,(x+math.cos(a)*.38,.02,z+math.sin(a)*.38),(x+math.cos(b)*.38,.02,z+math.sin(b)*.38),.006)
    beam(s,x,z,C,.40,.38,1.7)
  ghost(s,.55,C,lambda q:q.pc('N',-.66,.25,.95));s.pc('N',.66,-.15,1.0,ry=10,y=.10);dust(s,22,C,r=.016)
  for i in range(9):
    u=i/8;s.G.append(('g',(-.5+u*1.0,.95+math.sin(u*3.14)*.55,.3),.045+.03*math.sin(u*3.14),C,.9))
  return s
@aug('24n')
def armor(t):
  s=S('blue',t,vh=2.5,cy=.70);m=s.mat((.62,.66,.72),me=.92,sp=2.6);s.pc('N',-.02,.05,1.12,ry=10,mat=m);s.tor(s.gold,(-.04,.36,.05),.375,.03);s.cap(s.gold,(.24,1.30,.20),(.47,1.13,.20),.022);pl=s.mat((.65,.03,.04),sp=1.2);g=s.grp()
  for i in range(6):a=2.1+i*.22;s.cap(pl,(-.03,1.52,.03),(-.03+math.cos(a)*.42,1.52+math.sin(a)*.42,.03),.05,.035,g=g,k=.03)
  sword(s,(1.35,1.32),196,.62,s.dark,z=.5);p=(.60,1.08,.5);spark(s,p,.6,(1,.85,.5),20,4,w=2);glow(s,p,.32,(1,.85,.5),1);s.lamp(*p,(1,.8,.5),.6);return s
@aug('25n')
def trolley(t):
  s=S('dusk',t,vh=3.1,cy=.62,el=30);s.sun(1.7,.45);gd=s.mat((.25,.19,.13),(.14,.10,.07),pat=1,sp=.3);s.floor((.24,.18,.12),(.21,.155,.10));rl=s.steel;tw=s.woodm
  def rail(a,b,n):
    dx,dz=b[0]-a[0],b[1]-a[1];l=math.hypot(dx,dz);nx,nz=-dz/l,dx/l;an=math.degrees(math.atan2(-dz,dx))
    for q in(-.17,.17):s.cap(rl,(a[0]+nx*q,.07,a[1]+nz*q),(b[0]+nx*q,.07,b[1]+nz*q),.022)
    for i in range(n):u=(i+.5)/n;s.box(tw,(a[0]+dx*u,.03,a[1]+dz*u),(.045,.025,.27),.008,r=(an,0,0))
  rail((-1.8,.35),(-.1,.1),8);rail((-.1,.1),(1.6,.95),9);rail((-.1,.1),(1.6,-.85),9)
  A=8;bd=s.mat((.62,.10,.06),sp=1.7);yl=s.mat((.90,.68,.25),sp=1.4);wn=s.mat((1,.85,.45),em=1.0);X,Z=-.95,.225
  s.box(bd,(X,.46,Z),(.46,.22,.23),.05,r=(A,0,0));s.box(yl,(X,.76,Z),(.42,.10,.20),.03,r=(A,0,0));s.box(s.dark,(X,.88,Z),(.50,.03,.26),.03,r=(A,0,0));s.box(yl,(X,.30,Z),(.47,.03,.235),.01,r=(A,0,0))
  for i in(-1,0,1):s.box(wn,(X+i*.26+.03,.58,Z+.23-i*.035),(.09,.085,.012),.01,r=(A,0,0))
  s.box(wn,(X+.455,.60,Z-.06),(.012,.08,.14),.01,r=(A,0,0));s.ell(wn,(X+.47,.38,Z-.07),(.03,.05,.05));s.lamp(X+.8,.4,Z,(1,.8,.4),.6)
  for i in(-.28,.28):s.cyl(s.dark,(X+i,.13,Z+.21-i*.14),.11,.03,.01,r=(A,90,0))
  s.pc('Q',1.12,-.60,.66,col=1)
  for x,z in((.86,.58),(1.16,.72),(1.0,.98)):s.pc('P',x,z,.50)
  glow(s,(X+.5,.4,Z),.4,(1,.8,.4),.5);smoke(s,(-1.2,.2,-.4),.4,(.7,.6,.5),.25,6);return s
@aug('26n','26g')
def trojan(t):
  s=S('dusk' if t=='n' else 'dusk',t,vh=3.0,cy=.86,el=19);tier_bg(s,(0,1.3,-1));s.sun(1.8,.5);wd=s.mat((.50,.29,.12),(.32,.165,.06),pat=2,sp=.9);dk=s.mat((.22,.11,.045),(.13,.06,.025),pat=2);tr=s.gold if t=='g' else s.mat((.35,.20,.08),sp=1)
  X=.05
  s.box(dk,(X,.27,0),(.82,.055,.34),.02);[s.cyl(dk,(X+x,.16,z),.16,.04,.01,r=(0,90,0)) for x in(-.55,.55) for z in(-.38,.38)];[s.cyl(tr,(X+x,.16,.43),.05,.02,.01,r=(0,90,0)) for x in(-.55,.55)]
  for x,z in((-.42,-.2),(-.42,.2),(.36,-.2),(.36,.2)):s.cap(wd,(X+x,.32,z),(X+x*.92,.72,z*.9),.085,.105)
  g=s.grp();s.ell(wd,(X-.04,.90,0),(.60,.29,.29),g=g);s.box(wd,(X-.04,.90,0),(.44,.20,.25),.06,g=g,k=.08)
  s.horse(wd,(X+.40,.70,0),.17,.06,sc=.88);s.cap(dk,(X-.60,.98,0),(X-.86,.62,0),.055,.035)
  mn=dk if t=='n' else s.gold
  for i in range(6):a=(X+.13+i*.048,1.13+i*.135,0);s.box(mn,(a[0]-.03,a[1],0),(.05,.075,.05),.02,r=(0,0,-22))
  for z in(.145,):s.ell(s.blk,(X+.40+.17*.88,.70+1.14*.88,z+.02),(.035,.035,.02))
  # 배의 문과 숨은 병사
  s.box(s.blk,(X-.06,.88,.272),(.24,.16,.03),.01);s.box(dk,(X-.06,.665,.45),(.24,.014,.19),.006,r=(0,8,0))
  if t=='n':s.pc('P',X-.17,.42,.32,y=.67).pc('P',X+.06,.46,.32,y=.66)
  else:s.pc('P',X-.17,.42,.32,y=.67).pc('B',X+.06,.46,.31,y=.66)
  for i in(-.34,.30):s.tor(tr,(X+i,.90,0),.285 if i<0 else .275,.022,r=(0,0,90))
  rb=s.red;s.tor(rb,(X+.50,1.02,0),.0001,.0001)
  if t=='g':crown(s,s.gold,(X+.37,1.96,0),.12,.12,(0,0,-10),6,s.red)
  s.pc('R',-1.15,-1.0,.8,col=1).pc('R',1.18,-1.0,.8,col=1);s.pc('P',-.92,.72,.5).pc('P',1.0,.78,.5) if t=='g' else None
  s.lamp(X-.06,1.0,.75,(1,.7,.35),.3);smoke(s,(0,.05,.8),.8,(.75,.6,.45),.22,9);glow(s,(.0,1.2,-.8),1.1,(1,.6,.25),.35,1);dust(s,8,(1,.8,.4));return s
if __name__=='__main__':
  ks=sys.argv[1:] or list(SC);os.makedirs('out',exist_ok=True)
  for k in ks:out(SC[k](k[-1])).save(f'out/{k}.png')
  L=ks;n=8;w=230;o=Image.new('RGB',(w*n,w*((len(L)+n-1)//n)))
  for i,k in enumerate(L):o.paste(Image.open(f'out/{k}.png').resize((w,w),Image.LANCZOS),(i%n*w,i//n*w))
  o.save('sheet.png')
