import sys,os,subprocess,numpy as np,cv2
os.chdir('/home/claude/p3d/sc');sys.path.insert(0,'/home/claude/p3d')
_c=os.getcwd();os.chdir('/home/claude/p3d')
import mk
os.chdir(_c)
from PIL import Image
KN={'P':0,'N':1,'R':2,'B':3,'Q':4,'K':5,'U':6,'H':7,'S':8,'E':9,'F':10,'A':11,'V':12,'DK':13,'O':14}
if not os.path.exists('grids.bin'):
  L=[np.zeros((512,512),np.float32) for _ in range(16)]
  for k,n in KN.items():L[n]=mk.lathe(mk.SPEC[k][1])
  open('grids.bin','wb').write(b''.join(x.tobytes() for x in L)+mk.grid(mk.spl(mk.HORSE,10,True)).tobytes()+mk.grid(mk.spl(mk.MANE,10,True)).tobytes())
class Sc:
  def __init__(s,el=22,az=0,vh=3,cx=0,cy=.75,bg=((.02,.025,.06),(.10,.12,.25)),floor=1,fade=2.7):
    s.L=[];s.g=0;s.m=0;s.cam=(el,az,vh,cx,cy);s.fx=[];s.L.append(f"V {el} {az} {vh} {cx} {cy}");s.bg=bg;s.L.append("G %g %g %g %g %g %g %d %g"%(*bg[0],*bg[1],floor,fade))
  def raw(s,t):s.L.append(t);return s
  def sun(s,i=2.05,a=.5,c=(1,.95,.86),b=(.62,.7,.85)):s.L.append("S %g %g %g %g %g %g %g %g"%(i,a,*c,*b));return s
  def floor(s,a,b,fs=.5):s.L.append("F %g %g %g %g %g %g %g"%(*a,*b,fs));return s
  def lamp(s,x,y,z,c,i=1):s.L.append("L %g %g %g %g %g %g %g"%(x,y,z,*c,i));return s
  def mat(s,a,b=None,me=0,sp=1,em=0,pat=0):
    b=b or a;s.L.append("M %d %g %g %g %g %g %g %g %g %g %d"%(s.m,*a,*b,me,sp,em,pat));s.m+=1;return s.m-1
  def grp(s):s.g+=1;return s.g
  def o(s,ty,mat,c,p,r=(0,0,0),sc=1,g=0,k=0,op=0):
    s.L.append("O %d %d %d %d %g %g %g %g %g %g %g %g "%(ty,op,mat,g or s.grp(),k,*c,*r,sc)+' '.join('%g'%v for v in p));return s
  def pc(s,t,x=0,z=0,sc=1,ry=0,rx=0,rz=0,y=0,col=0,mat=-1):  # 기물
    return s.o(0,mat,(x,y,z),(KN[t],col),(ry,rx,rz),sc)
  def ell(s,m,c,q,**k):return s.o(1,m,c,q,**k)
  def box(s,m,c,h,rd=.02,**k):return s.o(2,m,c,(*h,rd),**k)
  def cap(s,m,a,b,q,r2=None,**k):return s.o(3,m,a,(b[0]-a[0],b[1]-a[1],b[2]-a[2],q,q if r2 is None else r2),**k)
  def tor(s,m,c,R,q,**k):return s.o(4,m,c,(R,q),**k)
  def cyl(s,m,c,q,h,rd=.01,**k):return s.o(5,m,c,(q,h,rd),**k)
  def cone(s,m,c,r1,h,r2=0,rd=.01,**k):return s.o(6,m,c,(r1,h,r2,rd),**k)
  def horse(s,m,c,t=.15,rd=.05,**k):return s.o(7,m,c,(t,rd),**k)
  def spring(s,m,c,R,q,pitch,h,**k):return s.o(8,m,c,(R,q,pitch,h),**k)
  def render(s,W=256,A=2,name='t'):
    open(f'{name}.txt','w').write('\n'.join(s.L)+'\n');subprocess.run(['./scene',f'{name}.txt',str(W),str(A),f'{name}.bin'],check=True)
    d=np.fromfile(f'{name}.bin',np.float32).reshape(W,W,5);os.remove(f'{name}.bin');return d
  def proj(s,x,y,z,W):
    el,az,vh,cx,cy=s.cam;e,a=np.radians(el),np.radians(az);rt=np.array([np.cos(a),0,-np.sin(a)]);up=np.array([-np.sin(e)*np.sin(a),np.cos(e),-np.sin(e)*np.cos(a)])
    p=np.array([x,y-cy,z]);return((p@rt-cx)/vh+.5)*W,(.5-(p@up)/vh)*W
def tone(x):
  x=np.maximum(x,0);x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14)*1.02;return np.clip(x,0,1)
