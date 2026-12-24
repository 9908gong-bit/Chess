from PIL import Image,ImageDraw,ImageFilter
import numpy as np
U='/mnt/user-data/uploads/';O='/home/claude/chess/ui/'
src=[Image.open(U+f+'-image.png') for f in('c87ce44b','91cf0f17','cfc5f232')]
def poly(im,P,name,size,q=88):
    m=Image.new('L',im.size,0);ImageDraw.Draw(m).polygon(P,fill=255);m=m.filter(ImageFilter.GaussianBlur(3));a=np.asarray(im).copy();a[...,3]=(a[...,3].astype(np.float32)*np.asarray(m)/255).astype(np.uint8);t=Image.fromarray(a);xs=[p[0] for p in P];ys=[p[1] for p in P];t=t.crop((min(xs),min(ys),max(xs),max(ys)));k=size/max(t.size);t=t.resize((round(t.width*k),round(t.height*k)),Image.LANCZOS);t.save(O+name+'.webp',quality=q,method=6);return t
S=[poly(src[1],[(538,122),(702,122),(706,330),(664,336),(596,306),(600,262),(538,262)],'p3_snake',300),
 poly(src[2],[(522,140),(692,140),(692,306),(610,318),(536,318),(518,262)],'p3_yeoui',256),
 poly(src[0],[(694,560),(792,560),(792,640),(775,690),(715,694),(698,676),(694,640)],'p3_firegg',200),
 poly(src[1],[(106,552),(258,552),(258,740),(236,802),(170,800),(106,700)],'p3_shell',240)]
for im in src:im.paste((0,0,0,0),(700,1015,864,1152))
for n,(im,face) in enumerate(zip(src,((334,52,558,276),(330,34,552,256),(322,30,560,268)))):
    f=im.crop(face).resize((256,256),Image.LANCZOS);f.save(f'/tmp/sas_face{n}.webp',quality=90,method=6)
    b=im.getbbox();t=im.crop((0,30,864,1152));t=t.resize((640,round(t.height*640/864)),Image.LANCZOS);c=Image.new('RGBA',(640,960));c.paste(t,(0,960-t.height-40));c.save(f'/tmp/sas_stand{n}.webp',quality=86,method=6);S+=[f,c.resize((200,300))]
o=Image.new('RGB',(1500,640),(60,70,80));x=0
for i,t in enumerate(S[:4]):o.paste(t,(x,0),t);x+=t.width+10
x=0
for t in S[4:]:o.paste(t,(x,320),t);x+=t.width+6
e=Image.open('/tmp/eg.png');o.paste(e,(1000,0));o.save('/tmp/sas.png')
