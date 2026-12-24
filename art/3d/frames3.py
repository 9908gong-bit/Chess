from ticket import *
R=.86 # 안쪽 네모 반(여기까지 얼굴)
def ring(s,m,r,q,z=0,g=None):
  g=g or s.grp();c=r-.10
  for a,b in(((-c,r),(c,r)),((-c,-r),(c,-r)),((-r,-c),(-r,c)),((r,-c),(r,c))):s.cap(m,(*a,z),(*b,z),q,g=g,k=.03)
  for sx in(-1,1):
    for sy in(-1,1):s.cap(m,(sx*c,sy*r,z),(sx*r,sy*c,z),q,g=g,k=.03)
  return g
def new():
  s=Sc(el=0,az=0,vh=2.8,cy=0,floor=0);s.sun(1.9,.55);s.t='n';return s
def wall():
  s=new();st=s.mat((.40,.50,.68),(.24,.31,.47),me=.6,sp=2.2);dk=s.mat((.20,.24,.33),me=.4,sp=1.6);gm=s.mat((.35,.75,1),sp=3,em=.35);gd=s.mat(GOLD,me=1,sp=2.4)
  r=R+.07
  for sy in(-1,1):s.box(st,(0,sy*r,0),(r+.05,.085,.07),.02);s.box(st,(sy*r,0,0),(.085,r+.05,.07),.02)
  for sy in(-1,1):s.box(dk,(0,sy*(r-.075),.05),(r-.06,.012,.03),.006);s.box(dk,(sy*(r-.075),0,.05),(.012,r-.06,.03),.006)
  for i in range(7):
    x=-.66+i*.22
    s.box(st,(x,r+.115,0),(.066,.055,.065),.014)
    for sy in(-1,1):s.box(dk,(x+.11,sy*r,.066),(.008,.075,.01),.003) if i<6 else None
  for i in range(6):
    for sx in(-1,1):s.box(dk,(sx*r,-.62+i*.25,.066),(.075,.008,.01),.003)
  # 네 귀퉁이 탑
  for sx in(-1,1):
    for sy in(-1,1):
      c=(sx*r,sy*r);s.box(st,(c[0],c[1],.06),(.155,.155,.10),.03);s.box(dk,(c[0],c[1],.165),(.085,.085,.012),.01);s.ell(gm,(c[0],c[1],.175),(.052,.052,.035))
      if sy>0:
        for q in(-1,0,1):s.box(st,(c[0]+q*.105,c[1]+.185,.06),(.036,.045,.09),.012)
  # 아래 가운데 방패
  s.box(gd,(0,-r-.02,.10),(.13,.10,.035),.03);s.cone(gd,(0,-r-.175,.10),.012,.075,.125,.01);s.ell(gm,(0,-r-.045,.145),(.062,.07,.03))
  return s
def rose():
  s=new();pk=s.mat((.92,.24,.44),(.66,.06,.24),sp=1.8);lp=s.mat((1,.55,.70),(.86,.26,.46),sp=1.8);gn=s.mat((.13,.42,.17),(.05,.24,.09),sp=1.4);gd=s.mat(GOLD,me=1,sp=2.4);rb=s.mat((.98,.70,.80),(.88,.42,.58),sp=2)
  ring(s,gd,R+.05,.045);ring(s,rb,R+.13,.032,.02)
  # 덩굴
  P=[];r=R+.09;n=64
  def pt(t):
    t=(t%1)*4;k=int(t);f=(t-k)*2-1;a=[(f,1),(1,-f),(-f,-1),(-1,f)][k];w=.055*math.sin(t*9.4);n_=[(0,1),(1,0),(0,-1),(-1,0)][k];return(a[0]*r+n_[0]*w,a[1]*r+n_[1]*w,.05+.025*math.cos(t*9.4))
  g=s.grp()
  for i in range(n):s.cap(gn,pt(i/n),pt((i+1)/n),.017,g=g,k=.01)
  def leaf(x,y,a,q=.095):s.ell(gn,(x+math.cos(a)*q,y+math.sin(a)*q,.07),(q,q*.45,.022),r=(0,0,math.degrees(a)))
  def flower(x,y,q,m,m2):
    for k in range(5):
      a=k*1.2566+.3;s.ell(m,(x+math.cos(a)*q*.52,y+math.sin(a)*q*.52,.11),(q*.50,q*.46,q*.26),r=(0,0,math.degrees(a)))
    for k in range(4):
      a=k*1.571+.7;s.ell(m2,(x+math.cos(a)*q*.24,y+math.sin(a)*q*.24,.11+q*.20),(q*.34,q*.30,q*.24),r=(0,0,math.degrees(a)))
    s.ell(m,(x,y,.11+q*.40),(q*.21,q*.21,q*.16))
  for x,y,q,b in((-r,r,.20,0),(r,-r,.20,0),(r,r,.135,1),(-r,-r,.135,1),(-r+.29,r+.02,.10,1),(-r-.01,r-.30,.105,1),(r-.29,-r-.02,.10,1),(r+.01,-r+.30,.105,1),(.28,r,.075,1),(-.28,-r,.075,1)):
    for a in(.6,2.4,4.4):leaf(x+math.cos(a+x)*q*.55,y+math.sin(a+x)*q*.55,a+x,q*.55)
    flower(x,y,q,lp if b else pk,pk if b else lp)
  return s
def star():
  s=new();gd=s.mat(GOLD,me=1,sp=2.6);pu=s.mat((.42,.16,.80),(.22,.06,.50),sp=2.6,me=.3);gm=s.mat((.55,.90,1),sp=3,em=.4);wh=s.mat((1,.93,.62),me=.8,sp=3,em=.15)
  ring(s,pu,R+.08,.085);ring(s,gd,R+.005,.022,.05);ring(s,gd,R+.155,.024,.04)
  r=R+.08
  for sx in(-1,1):
    for f in(-.5,-.17,.17,.5):s.ell(gm if abs(f)<.3 else wh,(sx*r,f,.08),(.026,.026,.018))
  for f in(-.6,-.35,.35,.6):s.ell(gm if abs(f)<.4 else wh,(f,-r,.08),(.026,.026,.018))
  for sx in(-1,1):star5(s,gd,(sx*r,-r,.11),.165,.05);s.ell(gm,(sx*r,-r,.15),(.034,.034,.02));star5(s,gd,(sx*r,r-.02,.10),.12,.04)
  star5(s,gd,(0,-r-.02,.11),.14,.045)
  # 위 왕관
  y=r+.02;g=s.grp();s.cap(gd,(-.36,y,.10),(.36,y,.10),.055,g=g)
  for dx,h,q in((-.34,.17,.10),(-.17,.20,.10),(0,.29,.12),(.17,.20,.10),(.34,.17,.10)):
    for u in(-1,-.5,0,.5,1):s.cap(gd,(dx+u*q*.8,y+.01,.10),(dx,y+h,.10),.034,.012,g=g,k=.02)
    s.ell(gm if dx in(0,) else wh,(dx,y+h+.02,.11),(.036 if dx else .048,)*3)
  for dx in(-.24,-.08,.08,.24):s.ell(pu,(dx,y,.16),(.034,.028,.02))
  s.ell(gm,(0,y+.02,.165),(.045,.045,.025))
  return s
if __name__=='__main__':
  o=Image.new('RGB',(1230,420),(16,22,48))
  for i,(k,f) in enumerate((('wall',wall),('rose',rose),('star',star))):
    m=cut(f(),512);a=np.asarray(m).copy();W=512;u=W/2.8
    # 가운데(얼굴 자리)는 비움
    m=Image.fromarray(a);m=m.resize((256,256),Image.LANCZOS);m.save(f'/home/claude/chess/ui/fr_{k}.webp',quality=90,method=6)
    b=m.resize((390,390),Image.LANCZOS);face=Image.new('RGB',(int(390*2*R/2.8),)*2,(90,110,160));o.paste(face,(i*410+195-face.width//2+10,215-face.width//2));o.paste(b,(i*410+10,20),b)
  o.save('/tmp/fr.png')
