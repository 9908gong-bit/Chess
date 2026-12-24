from scenes import *
from props import cut
def star5(s,m,c,R,z=.03,g=None):
  for i in range(5):
    a=math.radians(90+i*72);s.cone(m,(c[0]+math.cos(a)*R*.42,c[1]+math.sin(a)*R*.42,c[2]),R*.30,R*.50,.004,.004,r=(0,0,-(90-math.degrees(a)) if 0 else math.degrees(a)-90))
  s.ell(m,c,(R*.36,R*.36,z))
def ticket(body=((.03,.05,.30),(.05,.09,.46)),trim=GOLD,gem=(.10,.75,1)):
  s=Sc(el=9,az=-20,vh=2.5,cy=0,floor=0);s.sun(1.9,.55);s.t='n'
  gd=s.mat(trim,me=1,sp=2.6);bd=s.mat(body[1],body[0],sp=2.2,pat=0,me=.35);dk=s.mat(tuple(v*.45 for v in body[0]),sp=1.2);gm=s.mat(gem,sp=3,em=.35);wh=s.mat((.95,.86,.62),me=.9,sp=2.4)
  W,H=1.08,.56;X=.60  # X: 뜯는 선
  def plate(m,w,h,d,z,nr):
    g=s.grp();s.box(m,(0,0,z),(w,h,d),.05,g=g)
    for sx in(-1,1):s.cyl(m,(sx*w,0,z),nr,.3,.01,r=(0,90,0),g=g,op=1,k=.01)
    for sy in(-1,1):s.cyl(m,(X,sy*h,z),nr*.62,.3,.01,r=(0,90,0),g=g,op=1,k=.01)
  plate(gd,W,H,.045,0,.17);plate(bd,W-.055,H-.055,.052,.006,.165)
  # 안쪽 금선
  for sy in(-1,1):s.cap(gd,(-W+.26,sy*(H-.12),.062),(X-.16,sy*(H-.12),.062),.010)
  s.cap(gd,(-W+.22,-.26,.062),(-W+.22,-.26,.062),.0001)
  for i in range(7):s.ell(gd,(X,-.36+i*.12,.062),(.017,.030,.014))
  # 가운데: 왕관 + 열쇠구멍
  c=(-.24,-.03);s.tor(gd,(c[0],c[1],.062),.335,.022,r=(0,90,0));s.cyl(dk,(c[0],c[1],.058),.325,.012,.004,r=(0,90,0))
  g=s.grp();s.ell(wh,(c[0],c[1]-.05,.085),(.088,.088,.040),g=g);s.cone(wh,(c[0],c[1]-.155,.085),.080,.085,.040,.012,g=g,k=.01)
  y=c[1]+.105;s.box(gd,(c[0],y,.095),(.165,.040,.035),.012)
  for dx,h in((-.13,.10),(0,.145),(.13,.10)):[s.cap(gd,(c[0]+dx+q*.062,y+.01,.095),(c[0]+dx,y+h+.02,.095),.034,.012) for q in(-1,-.5,0,.5,1)];s.ell(gm if dx==0 else gd,(c[0]+dx,y+h+.045,.098),(.026,.026,.026))
  for dx in(-.09,0,.09):s.ell(gm,(c[0]+dx,y,.132),(.018,.018,.012))
  for sx in(-1,1):star5(s,gd,(c[0]+sx*.53,c[1],.075),.115)
  star5(s,wh,(X+.135,0,.075),.105)
  return s
def out2(s,W=512,rot=9):
  m=cut(s,W);a=np.asarray(m).astype(np.float32)/255;al=a[...,3:4]
  m=m.rotate(rot,Image.BICUBIC);a=np.asarray(m).astype(np.float32)/255;al=a[...,3:4];rgb=a[...,:3].copy()
  # 대각선 빛줄기
  yy,xx=np.mgrid[0:W,0:W].astype(np.float32)/W;d=(xx+yy*.55);sh=np.exp(-((d-.70)/.035)**2)*.42+np.exp(-((d-.79)/.012)**2)*.30;rgb=1-(1-rgb)*(1-sh[...,None]*np.array((1,.97,.88)))
  # 바깥 은은한 빛 + 그림자
  gl=cv2.GaussianBlur(al[...,0],(0,0),W*.022);sd=cv2.GaussianBlur(np.roll(al[...,0],(int(W*.022),int(W*.008)),(0,1)),(0,0),W*.012)*.55
  ba=np.clip(np.maximum(sd,gl*.55),0,1)[...,None];bc=np.where(sd[...,None]>gl[...,None]*.75,np.array((.05,.03,.02)),np.array((1,.80,.35)));A=al+(1-al)*ba;C=(rgb*al+bc*(1-al)*ba)/np.maximum(A,1e-3)
  im=np.concatenate([C,A],-1);R=random.Random(5)
  for x,y,r in((.17,.27,.055),(.86,.36,.040),(.78,.74,.030),(.30,.77,.024)):
    X,Y=x*W,y*W;q=np.exp(-np.abs(xx*W-X)/(r*W*.42))*np.exp(-((yy*W-Y)/(r*W*.075))**2)+np.exp(-np.abs(yy*W-Y)/(r*W*.42))*np.exp(-((xx*W-X)/(r*W*.075))**2);q=np.clip(q,0,1)[...,None]
    im[...,:3]=im[...,:3]*(1-q)+np.array((1,.97,.82))*q;im[...,3:]=np.maximum(im[...,3:],q)
  return Image.fromarray((im.clip(0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
  m=out2(ticket());m.save('/tmp/ticket.png');o=Image.new('RGB',(1100,512))
  for i,b in enumerate(((20,58,50),(244,235,215))):o.paste(b,(i*440,0,i*440+440,512));mm=m.resize((440,440),Image.LANCZOS);o.paste(mm,(i*440,36),mm)
  o.paste((20,58,50),(880,0,1100,512))
  for z,y in((160,30),(80,230),(40,350)):mm=m.resize((z,z),Image.LANCZOS);o.paste(mm,(990-z//2,y),mm)
  o.save('/tmp/ticket_s.png')
