from ticket import *
# 골드(왕관이 새겨진 금화)와 다이아(깎은 보석) 아이콘
def coin():
  s=Sc(el=6,az=-24,vh=2.12,cy=0,floor=0);s.sun(1.7,.5);s.t='n'
  gd=s.mat((1,.58,.12),me=1,sp=2.4);dk=s.mat((.80,.36,.05),(.62,.25,.03),me=.75,sp=1.6);hi=s.mat((1,.74,.28),me=1,sp=3);gm=s.mat((.75,.03,.06),sp=3,em=.12)
  g=s.grp();s.cyl(gd,(0,0,0),.96,.13,.05,r=(0,90,0),g=g)
  for i in range(36):
    a=i*math.pi/18;s.cap(gd,(math.cos(a)*.965,math.sin(a)*.965,-.10),(math.cos(a)*.965,math.sin(a)*.965,.10),.028)
  s.cyl(dk,(0,0,.075),.80,.075,.02,r=(0,90,0));s.tor(hi,(0,0,.135),.84,.055,r=(0,90,0))
  y=-.28;s.box(hi,(0,y,.17),(.47,.095,.06),.03);s.box(hi,(0,y+.13,.165),(.43,.04,.05),.02)
  for dx,h in((-.40,.46),(0,.66),(.40,.46)):
    for q in(-1,-.6,-.2,.2,.6,1):s.cap(hi,(dx*.78+q*.13,y+.14,.165),(dx,y+h,.165),.075,.03)
    s.ell(hi,(dx,y+h+.07,.17),(.085,.085,.07))
  for dx in(-.27,0,.27):s.ell(gm,(dx,y,.235),(.05,.05,.03))
  return s
def gem(W=256,A=4):
  import math
  N=8;R=W*A;P=lambda r,y,k:(r*math.cos((k+.5)*2*math.pi/N),y,r*math.sin((k+.5)*2*math.pi/N))
  T=[P(.60,.40,k) for k in range(N)];M=[P(.86,.24,k+.5) for k in range(N)];G=[P(1,.02,k/2) for k in range(2*N)];B=[P(1,-.06,k/2) for k in range(2*N)];L=[P(.50,-.52,k+.5) for k in range(N)];C=(0,-1.0,0);F=[(T,'t')]
  for k in range(N):
    n=(k+1)%N;F+=[([T[k],T[n],M[k]],'s'),([T[n],M[k],G[2*n],M[n]],'k'),([M[k],G[2*k+1],G[2*k]],'u'),([M[k],G[2*k+1],G[(2*k+2)%16]],'v'),([G[2*k],G[2*k+1],B[2*k+1],B[2*k]],'g'),([G[2*k+1],G[(2*k+2)%16],B[(2*k+2)%16],B[2*k+1]],'g'),([B[2*k],B[2*k+1],L[k]],'p'),([B[2*k+1],B[(2*k+2)%16],L[k]],'q'),([L[k],B[2*n],L[n],C],'r')]
  el,az=math.radians(24),math.radians(11);ce,se,ca,sa=math.cos(el),math.sin(el),math.cos(az),math.sin(az)
  def V(p):
    x,y,z=p;x,z=x*ca+z*sa,-x*sa+z*ca;return np.array((x,y*ce-z*se,y*se+z*ce))
  sc=R*.445;im=np.zeros((R,R,4),np.uint8);al=np.zeros((R,R),np.uint8);li=np.array((-.45,.72,.53));li/=np.linalg.norm(li)
  pal=[(8,52,150),(16,92,205),(34,140,238),(84,190,255),(160,228,255),(236,252,255)]
  def col(t):
    t=max(0,min(.999,t))*5;i=int(t);f=t-i;return np.array(pal[i])*(1-f)+np.array(pal[i+1])*f
  yy,xx=np.mgrid[0:R,0:R].astype(np.float32);rgb=np.zeros((R,R,3),np.float32);edges=[]
  for i,(f,t) in enumerate(F):
    v=[V(p) for p in f];n=np.cross(v[1]-v[0],v[2]-v[0]);n/=np.linalg.norm(n)+1e-9
    c3=sum(v)/len(v);o=np.array(V((0,-.1,0)))
    if n@(c3-o)<0:n=-n
    if n[2]<=.01:continue
    q=np.array([(R/2+p[0]*sc,R*.40-p[1]*sc) for p in v],np.float32);h=cv2.convexHull(q);m=np.zeros((R,R),np.uint8);cv2.fillPoly(m,[np.int32(h*16)],255,cv2.LINE_AA,4)
    b=.30+.55*max(0,n@li)+{'t':.12,'s':.10,'k':.02,'u':-.10,'v':.14,'g':.05,'p':-.16,'q':.10,'r':-.04}[t]+.10*math.sin(i*2.7)
    cx,cy=q.mean(0);d=((xx-cx)*-.55+(yy-cy)*-.83)/(R*.22);w=(m/255.)[...,None]
    a0,a1=col(b-.17),col(b+.17);u=np.clip(.5+d,0,1)[...,None];rgb=rgb*(1-w)+(a0*(1-u)+a1*u)*w;al=np.maximum(al,m);edges.append(np.int32(h*16))
  # 윗면 안쪽에 비치는 별 무늬
  tp=[V(p) for p in T];c=sum(tp)/N
  for k in range(N):
    a=c+(tp[k]-c)*.98;b=c+(tp[(k+1)%N]-c)*.98;m=np.zeros((R,R),np.uint8);q=np.int32(np.array([(R/2+p[0]*sc,R*.40-p[1]*sc) for p in(c,(a+b)/2,a)],np.float32)*16);cv2.fillPoly(m,[q],255,cv2.LINE_AA,4);w=(m/255.)[...,None]*.42;rgb=rgb*(1-w)+col((.95,.35)[k%2])*w
  ln=np.zeros((R,R),np.uint8)
  for h in edges:cv2.polylines(ln,[h],True,255,max(1,int(A*.9)),cv2.LINE_AA,4)
  w=(ln/255.)[...,None]*.62*(al/255.)[...,None];rgb=rgb*(1-w)+np.array((240,253,255))*w
  im=np.dstack([rgb.clip(0,255).astype(np.uint8),al]);return Image.fromarray(im).resize((W,W),Image.LANCZOS)
def finish(m,edge,glow):
  # 작게 봐도 또렷하게: 짙은 테두리 + 은은한 빛 + 반짝임
  W=m.width;a=np.asarray(m).astype(np.float32)/255;al=a[...,3];k=cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(11,11));ed=cv2.GaussianBlur(cv2.dilate(al,k),(0,0),1.0);gl=cv2.GaussianBlur(al,(0,0),W*.03)*.55
  A=np.maximum(ed,gl);C=np.where((ed>gl)[...,None],np.array(edge)/255.,np.array(glow)/255.);oA=al+(1-al)*A;rgb=(a[...,:3]*al[...,None]+C*((1-al)*A)[...,None])/np.maximum(oA,1e-3)[...,None]
  yy,xx=np.mgrid[0:W,0:W].astype(np.float32)
  for X,Y,r in((.27,.24,.11),(.76,.70,.06)):
    X*=W;Y*=W;r*=W;q=np.exp(-np.abs(xx-X)/(r*.42))*np.exp(-((yy-Y)/(r*.10))**2)+np.exp(-np.abs(yy-Y)/(r*.42))*np.exp(-((xx-X)/(r*.10))**2)+.6*np.exp(-((xx-X)**2+(yy-Y)**2)/(r*.22)**2);q=np.clip(q,0,1);rgb=rgb*(1-q[...,None])+q[...,None];oA=np.maximum(oA,q)
  return Image.fromarray((np.dstack([rgb,oA]).clip(0,1)*255+.5).astype(np.uint8))
def fit(m,W=256,pad=9):
  b=m.split()[3].point(lambda v:255 if v>60 else 0).getbbox();m=m.crop(b);k=(W-2*pad)/max(m.size);m=m.resize((round(m.width*k),round(m.height*k)),Image.LANCZOS);o=Image.new('RGBA',(W,W));o.paste(m,((W-m.width)//2,(W-m.height)//2));return o
if __name__=='__main__':
  c0=np.asarray(cut(coin(),384)).copy();h=cv2.cvtColor(c0[...,:3],cv2.COLOR_RGB2HSV).astype(np.float32);y=(h[...,0]>8)&(h[...,0]<50);h[...,0]=np.where(y,21+(h[...,2]/255)*3,h[...,0]);h[...,1]=np.where(y,np.minimum(255,h[...,1]*1.35+18),h[...,1]);h[...,2]=np.minimum(255,h[...,2]*1.12);c0[...,:3]=cv2.cvtColor(h.astype(np.uint8),cv2.COLOR_HSV2RGB);c=finish(fit(Image.fromarray(c0)),(92,44,4),(255,200,80));d=finish(fit(gem(384,3)),(6,30,96),(110,210,255))
  for n,m in(('ic_gold',c),('ic_dia',d)):m.resize((192,192),Image.LANCZOS).save(f'/home/claude/chess/ui/{n}.webp',quality=90,method=6)
  o=Image.new('RGB',(900,280),(14,20,48));x=8
  for m in(c,d):
    for z in(256,54,22,14):t=m.resize((z,z),Image.LANCZOS);o.paste(t,(x,12),t);x+=z+16
  o.save('/tmp/ic.png')
