from ticket import *
def tick(kind):
  C={'s':(((.02,.20,.24),(.04,.42,.47)),(.80,.86,.92),(.75,1,1)),'p':(((.36,.03,.16),(.72,.09,.33)),(1,.80,.50),(1,.75,.85)),'l':(((.10,.03,.20),(.17,.05,.36)),GOLD,(1,.85,.35))}[kind];body,trim,gem=C
  s=Sc(el=9,az=-20,vh=2.5,cy=0,floor=0);s.sun(1.9,.55);s.t='n'
  gd=s.mat(trim,me=1,sp=2.6);bd=s.mat(body[1],body[0],sp=2.2,pat=0,me=.35);dk=s.mat(tuple(v*.45 for v in body[0]),sp=1.2);gm=s.mat(gem,sp=3,em=.3);wh=s.mat((.97,.95,.90),me=.5,sp=2.4)
  W,H,X=1.08,.56,.60
  def plate(m,w,h,d,z,nr):
    g=s.grp();s.box(m,(0,0,z),(w,h,d),.05,g=g)
    for sx in(-1,1):s.cyl(m,(sx*w,0,z),nr,.3,.01,r=(0,90,0),g=g,op=1,k=.01)
    for sy in(-1,1):s.cyl(m,(X,sy*h,z),nr*.62,.3,.01,r=(0,90,0),g=g,op=1,k=.01)
  plate(gd,W,H,.045,0,.17);plate(bd,W-.055,H-.055,.052,.006,.165)
  for sy in(-1,1):s.cap(gd,(-W+.26,sy*(H-.12),.062),(X-.16,sy*(H-.12),.062),.010)
  for i in range(7):s.ell(gd,(X,-.36+i*.12,.062),(.017,.030,.014))
  cx=-.24
  s.tor(gd,(cx,0,.062),.345,.024,r=(0,90,0));s.cyl(dk,(cx,0,.058),.335,.012,.004,r=(0,90,0))
  if kind=='s': # 폰
    g=s.grp();s.ell(wh,(cx,.135,.10),(.098,.098,.055),g=g);s.cone(wh,(cx,-.04,.09),.085,.15,.045,.012,g=g,k=.02);s.ell(wh,(cx,.045,.09),(.115,.024,.05),g=g);s.ell(wh,(cx,-.165,.09),(.165,.052,.055),g=g)
  if kind=='p': # 하트
    g=s.grp()
    for sx in(-1,1):s.ell(wh,(cx+sx*.082,.062,.09),(.112,.105,.05),r=(0,0,sx*30),g=g,k=.02);
    for q in(-1,-.6,-.2,.2,.6,1):s.cap(wh,(cx+q*.125,.03,.09),(cx,-.18,.09),.05,.018,g=g,k=.02)
  if kind=='l': # 큰 별 + 작은 보석
    star5(s,gd,(cx,0,.09),.27,.06);s.ell(gm,(cx,0,.135),(.062,.062,.03))
    for i in range(5):
      a=math.radians(90+i*72+36);s.ell(gm,(cx+math.cos(a)*.24,math.sin(a)*.24,.075),(.022,.022,.014))
  for sx in(-1,1):star5(s,gd,(cx+sx*.55,0,.075),.10) if kind=='l' else s.ell(gm,(cx+sx*.53,0,.075),(.045,.045,.02))
  star5(s,wh,(X+.135,0,.075),.105) if kind=='l' else s.ell(wh,(X+.135,0,.075),(.05,.05,.022))
  return s
if __name__=='__main__':
  o=Image.new('RGB',(1260,330),(18,24,52))
  for i,k in enumerate('spl'):
    m=out2(tick(k));a=m.split()[3].point(lambda v:255 if v>12 else 0).getbbox();m=m.crop(a);m.thumbnail((420,420),Image.LANCZOS);m.save(f'/home/claude/chess/ui/tk_{k}.webp',quality=88,method=6);o.paste(m,(i*420,10),m)
  o.save('/tmp/tk.png')
