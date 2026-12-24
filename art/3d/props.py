from scenes import *
def cut(s,W=256,shadow=None):
  x=s.render(W,3,'h');k=x[...,3:4];im=tone(x[...,:3]/np.maximum(k,1e-3)*(k>.004))**(1/2.2);al=k;rgb=im
  if shadow:
    X,Y=s.proj(*shadow[0],W);yy,xx=np.mgrid[0:W,0:W].astype(np.float32);u=W/s.cam[2];q=np.sqrt(((xx-X)/(shadow[1]*u))**2+((yy-Y)/(shadow[2]*u))**2);sh=(np.clip(1-q,0,1)**.9*.72)[...,None];al=k+(1-k)*sh;rgb=im*k/np.maximum(al,1e-3)
  return Image.fromarray((np.concatenate([rgb,al],-1).clip(0,1)*255+.5).astype(np.uint8))
def base(s):
  s.gold=s.mat(GOLD,me=1,sp=2.2);s.steel=s.mat((.55,.60,.68),me=.9,sp=2.6);s.t='n'
def pawnsh(col):
  s=Sc(el=30,vh=1.92,cy=.77,floor=0);s.sun(2.05,.5);base(s);s.pc('P',-.10,-.05,1.2,col=col)
  g=s.grp();c=(.14,.50,.52);tr=s.gold;f=s.mat((.02,.09,.36),(.012,.05,.22),sp=2,me=.3) if col==0 else s.mat((.36,.012,.02),(.20,.006,.012),sp=2,me=.3)
  # 연 모양 방패: 테두리 + 안쪽 색 + 십자 + 가운데 징
  def kite(m,k,z,th):
    q=s.grp();s.ell(m,(c[0],c[1]+.10,c[2]+z),(.40*k,.36*k,th),g=q,r=(12,0,0));s.cone(m,(c[0],c[1]-.17,c[2]+z),.385*k,.34*k,.02,.01,g=q,k=.06,r=(180,0,0));s.box(m,(c[0],c[1],c[2]+z),(.8,.9,th),.02,g=q,op=2 if 0 else 1,k=.01) if 0 else None
  s.ell(tr,(c[0],c[1],c[2]),(.40,.46,.10),r=(14,0,0));s.ell(f,(c[0]+.012,c[1],c[2]+.030),(.335,.395,.095),r=(14,0,0))
  s.box(tr,(c[0]+.03,c[1],c[2]+.112),(.035,.33,.018),.012,r=(14,0,0));s.box(tr,(c[0]+.03,c[1]+.05,c[2]+.112),(.26,.035,.018),.012,r=(14,0,0));s.ell(s.steel,(c[0]+.035,c[1]+.05,c[2]+.12),(.095,.095,.07),r=(14,0,0))
  return cut(s,256,((.05,0,.05),.70,.38))
def gate(t):
  s=Sc(el=84,vh=2.1,cy=0,floor=0);s.sun(1.7,.6);base(s);C=(.55,.18,1) if t=='n' else (1,.62,.10);st=s.mat((.26,.25,.32),(.15,.14,.20),pat=1,sp=.7) if t=='n' else s.mat((.62,.40,.10),(.40,.22,.04),me=.75,sp=2.2);gl=s.mat(C,em=2.6);dk=s.mat((.05,.03,.09) if t=='n' else (.12,.06,.01),sp=1)
  s.tor(dk,(0,.02,0),.84,.13);R=random.Random(3)
  for i in range(12):
    a=i/12*6.283;s.box(st,(math.cos(a)*.84,.10,math.sin(a)*.84),(.155,.09,.185),.045,r=(90-math.degrees(a)+R.uniform(-3,3),0,0));
    if i%3==0:s.ell(gl,(math.cos(a)*.84,.21,math.sin(a)*.84),(.075,.05,.075))
    else:s.box(gl,(math.cos(a)*.84,.195,math.sin(a)*.84),(.018,.012,.10),.005,r=(90-math.degrees(a),0,0))
  s.tor(gl,(0,.06,0),.625,.022)
  return cut(s,256)
if __name__=='__main__':
  O='/home/claude/chess/ui/';L=[]
  for c in(0,1):m=pawnsh(c);m.save(O+f"p3_{'wb'[c]}ps.webp",quality=88,method=6);L.append(m)
  for t in'ng':m=gate(t);m.save(O+f'gate_{t}.webp',quality=86,method=6);L.append(m)
  L.append(Image.open(O+'p3_wpa.webp') if os.path.exists(O+'p3_wpa.webp') else Image.open(O+'p3_wp.webp'))
  o=Image.new('RGB',(256*5,512))
  for i,m in enumerate(L):
    for j,b in enumerate(((218,186,138),(138,94,60))):o.paste(b,(i*256,j*256,i*256+256,j*256+256));mm=m.convert('RGBA').resize((256,256));o.paste(mm,(i*256,j*256),mm)
  o.save('/tmp/props.png')
