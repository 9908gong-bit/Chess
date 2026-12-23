from scenes import *
def hero(col):
  s=Sc(el=30,vh=1.92,cy=.77,floor=0);s.sun(2.05,.5)
  gd=s.mat(GOLD,me=1,sp=2.2);cp=s.mat((.010,.115,.060),(.006,.075,.040),sp=.5) if col==0 else s.mat((.15,.006,.022),(.09,.004,.014),sp=.5);lf=s.mat((.85,.62,.12),me=.8,sp=2);wd=s.mat((.55,.27,.09),sp=1.8);dk=s.mat((.05,.025,.012),sp=1.4);st=s.mat((.9,.88,.8),sp=1.5)
  s.pc('P',0,0,1.18,col=col);hy=.955*1.18
  # 망토: 등 뒤에서 옆으로 펄럭
  g=s.grp();s.cone(cp,(0,.53,-.06),.50,.36,.20,.06,g=g);s.box(cp,(0,.5,.70),(.8,.8,.52),.10,g=g,op=1,k=.10)
  s.tor(gd,(0,.875,-.01),.225,.035);s.ell(gd,(0,.86,.24),(.055,.06,.04))
  for sg in(-1,1):s.ell(gd,(sg*.20,.875,.13),(.04,.04,.03))
  # 월계관
  s.tor(gd,(0,hy+.09,0),.262,.016,r=(0,-8,0))
  for sg in(-1,1):
    for i in range(6):
      a=math.radians(90-sg*(14+i*25));x,z=math.cos(a)*.285,math.sin(a)*.285;s.ell(lf,(x,hy+.125-z*.10+.02*i,z),(.042,.085,.024),r=(90-math.degrees(a),-25,sg*-32))
  # 류트
  c=(-.05,.50,.40);a=math.radians(33);d=(math.cos(a),math.sin(a));g=s.grp();s.ell(wd,c,(.26,.20,.085),r=(0,0,33),g=g);s.ell(wd,(c[0]+d[0]*.16,c[1]+d[1]*.16,c[2]),(.13,.09,.05),r=(0,0,33),g=g,k=.05)
  s.ell(dk,(c[0]+d[0]*.04,c[1]+d[1]*.04,c[2]+.068),(.055,.055,.014));e=(c[0]+d[0]*.56,c[1]+d[1]*.56,c[2]-.02);s.cap(dk,(c[0]+d[0]*.2,c[1]+d[1]*.2,c[2]+.03),e,.030,.026);s.cap(dk,e,(e[0]+.05,e[1]+.10,e[2]-.08),.03,.02)
  for k in(-1,1):s.cap(gd,(e[0]-d[1]*.05*k,e[1]+d[0]*.05*k,e[2]),(e[0]+d[1]*.05*k,e[1]-d[0]*.05*k,e[2]),.012)
  s.box(dk,(c[0]-d[0]*.13,c[1]-d[1]*.13,c[2]+.075),(.012,.055,.012),.004,r=(0,0,33));s.cap(st,(c[0]-d[0]*.12,c[1]-d[1]*.12,c[2]+.088),(e[0],e[1],e[2]+.03),.005)
  W=256;x=s.render(W,3,'h');k=x[...,3:4];im=tone(x[...,:3]/np.maximum(k,1e-3)*(k>.004))**(1/2.2)
  X,Y=s.proj(.10,0,.02,W);yy,xx=np.mgrid[0:W,0:W].astype(np.float32);u=W/1.92;q=np.sqrt(((xx-X)/(.66*u))**2+((yy-Y)/(.36*u))**2);sh=(np.clip(1-q,0,1)**.9*.72)[...,None];al=k+(1-k)*sh;rgb=im*k/np.maximum(al,1e-3)
  return Image.fromarray((np.concatenate([rgb,al],-1).clip(0,1)*255+.5).astype(np.uint8))
if __name__=='__main__':
  o=Image.new('RGB',(1024,256))
  for c in(0,1):
    m=hero(c);m.save(f"/home/claude/chess/ui/p3_{'wb'[c]}i.webp",quality=88,method=6);o.paste((218,186,138),(c*256,0,c*256+256,256));o.paste(m,(c*256,0),m)
    p=Image.open(f"/home/claude/chess/ui/p3_{'wb'[c]}q.webp");o.paste((138,94,60),(512+c*256,0,768+c*256,256));o.paste(p,(512+c*256,0),p)
  o.save('hero.png')
