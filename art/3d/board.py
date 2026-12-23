import numpy as np
from PIL import Image
rng=np.random.default_rng(7)
def noise(w,h,fx,fy,o=4):
  r=np.zeros((h,w))
  for k in range(o):
    a=rng.random((max(2,int(fy*2**k))+1,max(2,int(fx*2**k))+1)).astype(np.float32);import cv2
    r+=cv2.resize(a,(w,h),interpolation=cv2.INTER_CUBIC)/2**k
  return (r-r.min())/(r.max()-r.min())
def tile(a,b,n=128):
  y,x=np.mgrid[0:n,0:n]/n;g=noise(n,n,1.5,3);f=noise(n,n,3,40,2);v=.5+.5*np.sin((y*9+g*7)*2.4);m=(.55*v+.45*f)[...,None]
  c=np.array(a)*(1-m)+np.array(b)*m;e=np.minimum.reduce([x,y,1-x,1-y]);c*=(.90+.10*np.clip(e/.035,0,1))[...,None];c[:2]*=1.10;c[:,:2]*=1.06
  return c.clip(0,255)
def sheet(a,b,f):
  T=np.concatenate([np.concatenate([tile(a,b) for _ in range(4)],1) for _ in range(4)],0);Image.fromarray(T.astype(np.uint8)).save(f,quality=88)
sheet((228,196,146),(206,168,114),'tl.webp');sheet((150,103,66),(122,79,49),'td.webp')
