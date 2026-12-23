import numpy as np,cv2,subprocess,sys
from PIL import Image
N=512
def spl(P,n=14,closed=False):
  P=np.array(P,float);out=[];m=len(P);rng=range(m if closed else m-1)
  for i in rng:
    g=lambda k:P[k%m] if closed else P[min(max(k,0),m-1)]
    a,b,c,d=g(i-1),g(i),g(i+1),g(i+2)
    for t in np.linspace(0,1,n,endpoint=False):
      out.append(.5*((2*b)+(-a+c)*t+(2*a-5*b+4*c-d)*t*t+(-a+3*b-3*c+d)*t**3))
  if not closed:out.append(P[-1])
  return np.array(out)
def grid(poly):
  S=4;M=N*S;pts=np.stack([(poly[:,0]+1.1)/2.2*(N-1)*S+S/2,(poly[:,1]+.2)/2.2*(N-1)*S+S/2],1)
  im=np.zeros((M,M),np.uint8);cv2.fillPoly(im,[np.round(pts*16).astype(np.int32)],255,cv2.LINE_8,4)
  di=cv2.distanceTransform(im,cv2.DIST_L2,5);do=cv2.distanceTransform(255-im,cv2.DIST_L2,5)
  g=(do-di)/S*2.2/(N-1);g=cv2.GaussianBlur(cv2.resize(g,(N,N),interpolation=cv2.INTER_AREA),(0,0),.8);return g.astype(np.float32)
def lathe(segs):  # segs: 부드러운 구간들의 목록 → 좌우 대칭 다각형
  p=np.concatenate([spl(s) for s in segs]);return grid(np.concatenate([p,p[::-1]*[-1,1]]))
base=[[(0,0),(.40,0)],[(.40,0),(.455,.015),(.475,.055),(.455,.10),(.425,.115)],[(.425,.125),(.435,.15),(.425,.185),(.385,.205)]]
PAWN=base+[[(.375,.215),(.30,.25),(.225,.33),(.175,.45),(.15,.58),(.145,.68)],[(.145,.69),(.215,.70),(.245,.725),(.235,.755),(.17,.78)],[(.13,.785),(.19,.815),(.24,.88),(.255,.955),(.235,1.04),(.18,1.105),(.10,1.145),(0,1.155)]]
KBASE=base+[[(.375,.215),(.335,.235),(.325,.26)],[(.325,.27),(.35,.29),(.345,.32),(.31,.335)],[(.30,.34),(.0,.36)]]
HORSE=[(-.27,.31),(-.33,.45),(-.36,.62),(-.36,.82),(-.325,1.02),(-.25,1.19),(-.16,1.31),(-.06,1.385),(.04,1.36),(.12,1.29),(.21,1.215),(.32,1.12),(.42,1.05),(.495,1.01),(.525,.965),(.515,.915),(.50,.875),(.455,.845),(.385,.855),(.30,.865),(.215,.85),(.15,.81),(.125,.74),(.16,.64),(.23,.52),(.275,.40),(.265,.31)]
MANE=[(-.42,.42),(-.44,.84),(-.39,1.08),(-.29,1.28),(-.16,1.42),(-.05,1.44),(.0,1.38),(-.05,1.27),(-.11,1.11),(-.15,.94),(-.18,.76),(-.235,.58),(-.31,.42)]
ROOK=base+[[(.375,.215),(.32,.25),(.265,.33),(.235,.45),(.222,.62),(.225,.80)],[(.225,.81),(.285,.825),(.295,.85),(.27,.88)],[(.265,.89),(.30,.95),(.325,.99)],[(.33,1.0),(.335,1.235)],[(.33,1.245),(.255,1.245)],[(.25,1.24),(.245,1.09)],[(.24,1.085),(0,1.075)]]
BISH=base+[[(.375,.215),(.31,.25),(.235,.34),(.18,.47),(.148,.64),(.138,.80)],[(.138,.81),(.215,.82),(.235,.845),(.21,.87)],[(.15,.88),(.185,.895),(.19,.915),(.15,.935)],[(.135,.94),(.195,.99),(.222,1.06),(.205,1.15),(.145,1.25),(.075,1.325)],[(.045,1.335),(.075,1.36),(.082,1.395),(.062,1.44),(0,1.46)]]
QUEEN=base+[[(.375,.215),(.32,.25),(.25,.34),(.195,.48),(.160,.68),(.150,.90)],[(.150,.91),(.235,.925),(.25,.95),(.225,.975)],[(.16,.985),(.20,1.0),(.205,1.02),(.165,1.04)],[(.15,1.05),(.17,1.16),(.215,1.30),(.29,1.42)],[(.295,1.43),(.285,1.445),(.24,1.43)],[(.235,1.425),(.17,1.475),(.08,1.51)],[(.05,1.515),(.075,1.54),(.078,1.575),(.055,1.61),(0,1.625)]]
KING=base+[[(.375,.215),(.325,.25),(.26,.34),(.205,.48),(.170,.70),(.160,.95)],[(.160,.96),(.25,.975),(.265,1.0),(.235,1.03)],[(.17,1.04),(.21,1.055),(.215,1.075),(.175,1.095)],[(.16,1.10),(.18,1.20),(.225,1.33),(.275,1.43)],[(.28,1.44),(.27,1.47),(.22,1.505),(.14,1.54),(.07,1.56)],[(.05,1.565),(.055,1.60),(0,1.615)]]
DISC=base+[[(.375,.21),(.0,.215)]]
PRIN=base+[[(.375,.215),(.392,.245),(.375,.33),(.315,.46),(.225,.62),(.135,.785)],[(.13,.79),(.15,.86),(.165,.93),(.14,.985),(.07,1.02)],[(.062,1.03),(.062,1.075)],[(.09,1.085),(.155,1.15),(.182,1.25),(.16,1.355),(.09,1.42),(0,1.435)]]
STONE=[[(0,0),(.20,.012),(.36,.09),(.42,.20),(.36,.31),(.20,.385),(0,.40)]]
DKP=KING[:-1]+[[(.05,1.565),(.05,1.60),(0,1.61)]]
#        모델 번호, 단면, 화면 폭
SPEC={'P':(0,PAWN,1.60),'N':(1,KBASE,1.64),'R':(2,ROOK,1.62),'B':(3,BISH,1.66),'Q':(4,QUEEN,1.78),'K':(5,KING,2.06),
 'U':(6,KBASE,1.86),'H':(7,KBASE,1.64),'S':(8,PRIN,1.80),'E':(9,DISC,1.60),'F':(10,DISC,1.42),'A':(11,DISC,1.74),'V':(12,DISC,1.68),'DK':(13,DKP,2.22),'O':(14,STONE,1.22)}
JANG={'X':('車車',.50),'M':('馬馬',.50),'Y':('象象',.50),'C':('包包',.50),'G':('士士',.42),'Z':('卒兵',.42),'JK':('楚漢',.58)}
def glyph(ch):
  from PIL import ImageFont,ImageDraw
  S=4;M=N*S;im=Image.new('L',(M,M),0);px=.86/2.2*M;ft=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc',int(px),index=1)
  ImageDraw.Draw(im).text((M/2,(1-(.9+.2)/2.2)*M),ch,font=ft,fill=255,anchor='mm');a=np.array(im)[::-1].copy();a=((a>127)*255).astype(np.uint8)
  di=cv2.distanceTransform(a,cv2.DIST_L2,5);do=cv2.distanceTransform(255-a,cv2.DIST_L2,5);return cv2.resize((do-di)/S*2.2/(N-1),(N,N),interpolation=cv2.INTER_AREA).astype(np.float32)
def make(name,W=256,A=3,el=30,az=0,out=None,cols=(0,1)):
  J=name in JANG
  if J:kn,prof,vh=15,STONE,1.36;el=64;js=JANG[name][1]
  else:kn,prof,vh=SPEC[name];js=.5
  if name=='O':el=48
  L=lathe(prof)
  for c in cols:
    K=glyph(JANG[name][0][c]) if J else grid(spl(HORSE,10,True))
    open('grid.bin','wb').write(L.tobytes()+K.tobytes()+grid(spl(MANE,10,True)).tobytes())
    e=np.radians(el);mid=.13*np.cos(e) if J else .2*np.cos(e) if name=='O' else -.475*np.sin(e)+vh*(.5-.035)
    subprocess.run(['./r',str(kn),str(c),str(W),str(A),str(el),str(az),str(vh),str(mid),'o.bin',str(js)],check=True)
    o=np.fromfile('o.bin',np.float32).reshape(W,W,4);a=o[...,3:4];x=np.maximum(o[...,:3],0)
    x=x*(2.51*x+.03)/(x*(2.43*x+.59)+.14)*1.02;x=np.clip(x,0,1)**(1/2.2)
    im=np.concatenate([np.where(a>0,x,0),a],-1);Image.fromarray((im*255+.5).clip(0,255).astype(np.uint8)).save(f"{'wb'[c]}{out or name}.png")
def sheet(names,f,W):
  o=Image.new('RGB',(W*len(names),W*2))
  for i,n in enumerate(names):
    for c in(0,1):
      m=Image.open(f"{'wb'[c]}{n}.png").resize((W,W));o.paste((218,186,138) if (i+c)%2==0 else (138,94,60),(W*i,W*c,W*i+W,W*c+W));o.paste(m,(W*i,W*c),m)
  o.save(f)
