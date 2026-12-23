from mk import *
import os
U='/home/claude/chess/ui/'
def sv(src,dst):Image.open(src+'.png').save(U+dst+'.webp',quality=88,method=6)
FACE={'N':(38,218),'U':(38,218),'H':(38,218),'F':(28,212),'A':(28,212),'V':(38,222)}
for n,(a,f) in FACE.items():
  make(n,256,3,az=a,out=n+'a');make(n,256,3,az=f,out=n+'f')
  for c in 'wb':sv(c+n+'a',f'p3_{c}{n.lower()}a');sv(c+n+'f',f'p3_{c}{n.lower()}f')
for n in ['P','R','B','Q','K','S','E','DK','O',*JANG]:
  make(n,256,3)
  for c in 'wb':sv(c+n,f'p3_{c}{n.lower()}')
for t in('tl','td'):os.system(f'cp {t}.webp {U}p3_{t}.webp')
sheet([n+s for n in FACE for s in 'af'],'s1.png',200)
