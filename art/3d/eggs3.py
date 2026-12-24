from ticket import *
# 단하의 불새 알: 백 = 상아빛 알 + 붉은 금, 흑 = 흑요석 알 + 용암 금
def egg(col):
  s=Sc(el=18,az=20,vh=1.72,cy=.70,floor=0);s.sun(1.9,.5);s.t='n'
  if col=='w':sh=s.mat((.97,.80,.56),(.92,.52,.24),sp=2.2,pat=1);cr=s.mat((.80,.035,.004),em=.32);bs=s.mat((.74,.60,.38),(.62,.48,.28),sp=1.2,pat=1)
  else:sh=s.mat((.030,.020,.030),(.10,.030,.035),sp=2.8,pat=1);cr=s.mat((1,.13,.006),em=.75);bs=s.mat((.030,.013,.010),(.016,.008,.007),sp=1.8)
  gd=s.mat(GOLD,me=1,sp=2.4);fl=[s.mat((.95,.055,.004),em=.40),s.mat((1,.22,.008),em=.55)]
  for y,r,h in((.05,.56,.05),(.13,.49,.035)):s.cyl(bs,(0,y,0),r,h,.03)
  s.tor(gd,(0,.165,0),.45,.022)
  g=s.grp();s.ell(sh,(0,.66,0),(.40,.44,.40),g=g);s.ell(sh,(0,.80,0),(.325,.47,.325),g=g,k=.12)
  def rad(y):
    a=max(0,1-((y-.66)/.44)**2)**.5*.40;b=max(0,1-((y-.80)/.47)**2)**.5*.325;return max(a,b)+.006
  R=random.Random(4)
  def P(a,y):r=rad(y);return(math.cos(a)*r,y,math.sin(a)*r)
  for a0,y0,n in((.9,.62,7),(1.9,.86,6),(2.7,.55,6),(.2,.80,6),(1.35,1.02,4),(3.4,.8,5),(-.5,.6,5),(1.0,.80,7),(1.6,.52,7),(2.2,1.0,5),(.6,.98,5),(1.3,.70,6)):
    a,y=a0,y0
    for i in range(n):
      a2=a+R.uniform(.10,.30)*R.choice((-1,1));y2=min(1.2,max(.36,y+R.uniform(-.13,.13)));w=.021*(1-i/n*.6);s.cap(cr,P(a,y),P(a2,y2),w,w*.7)
      if R.random()<.5:a3=a2+R.uniform(-.25,.25);y3=min(1.2,max(.36,y2+R.uniform(-.12,.12)));s.cap(cr,P(a2,y2),P(a3,y3),w*.6,w*.3)
      a,y=a2,y2
  for i in range(11):
    a=i/11*6.283+.2;h=.26+.14*((i*7)%5)/4;m=fl[i%2];x,z=math.cos(a)*.40,math.sin(a)*.40;q=s.grp();s.cap(m,(x*.95,.20,z*.95),(x*1.16,.20+h*.55,z*1.16),.070,.050,g=q);s.cap(m,(x*1.16,.20+h*.55,z*1.16),(x*1.06,.20+h,z*1.06),.048,.006,g=q,k=.03)
  return s
if __name__=='__main__':
  U='/home/claude/chess/ui/';o=Image.new('RGB',(620,260),(120,130,110))
  for i,c in enumerate('wb'):
    t=cut(egg(c),256);t.save(f'{U}p3_{c}dhe.webp',quality=90,method=6);o.paste(t,(i*256,0),t);k=t.resize((44,44),Image.LANCZOS);o.paste(k,(530,40+i*90),k)
  o.save('/tmp/eg.png')
