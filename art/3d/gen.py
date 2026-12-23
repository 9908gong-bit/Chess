# r.c 의 기물 모양(map)을 그대로 가져와 장면용 렌더러 scene.c 를 만든다
s=open('../r.c').read()
a=s.index('static __thread int GM;');b=s.index('static v3 norm(v3 p)')
head=s[:a].replace('float LG[N*N],KG[N*N],MG[N*N];int kn,col;float JS=.5f;float rotc,rots;','float LGS[16][N*N],KG[N*N],MG[N*N];static __thread int kn,col;static __thread float*LG;float JS=.5f;')
mp=s[a:b].replace('static float map(v3 q){GM=0;v3 p=V(q.x*rotc-q.z*rots,q.y,q.x*rots+q.z*rotc);','static float pmap(v3 p){GM=0;')
tail=s[s.index('static float hsh('):s.index('static float shad(')]
C=s[s.index('{static const float C[18]')+1:];C=C[:C.index('};')+2]
open('scene.c','w').write(head.replace('#include <string.h>','#include <string.h>\n#include <omp.h>')+mp+tail+r'''
typedef struct{int ty,op,mat,grp,kn,col;float k,p[8];v3 c;float R[9];float s,br;}Ob;Ob O[200];int no;
typedef struct{v3 a,b;float me,sp,em;int pat;}Mt;Mt M[64];typedef struct{v3 p,c;float i;}Lt;Lt LT[12];int nl;
static __thread int HO;int FLOOR=1;float FC[2][3]={{.50f,.33f,.17f},{.13f,.075f,.045f}};v3 BG0,BG1;float FADE=2.6f,FS=.5f;v3 FCEN;
static inline v3 lc(const Ob*o,v3 p){v3 q=add(p,mul(o->c,-1));const float*R=o->R;return mul(V(q.x*R[0]+q.y*R[3]+q.z*R[6],q.x*R[1]+q.y*R[4]+q.z*R[7],q.x*R[2]+q.y*R[5]+q.z*R[8]),1/o->s);}
static float prim(const Ob*o,v3 p){const float*a=o->p;switch(o->ty){
 case 1:return ell(p,V(0,0,0),V(a[0],a[1],a[2]))*.9f;case 2:return bx(p,V(0,0,0),V(a[0],a[1],a[2]),a[3]);
 case 3:{v3 A=V(0,0,0),ba=V(a[0],a[1],a[2]);float h=cl(dot(p,ba)/dot(ba,ba),0,1);v3 d=add(p,mul(ba,-h));return(sqrtf(dot(d,d))-(a[3]+(a[4]-a[3])*h))*.9f;}
 case 4:{float q=sqrtf(p.x*p.x+p.z*p.z)-a[0];return sqrtf(q*q+p.y*p.y)-a[1];}
 case 5:{float q=sqrtf(p.x*p.x+p.z*p.z)-a[0]+a[2],y=fabsf(p.y)-a[1]+a[2];return sqrtf(fmaxf(q,0)*fmaxf(q,0)+fmaxf(y,0)*fmaxf(y,0))+fminf(fmaxf(q,y),0)-a[2];}
 case 6:{float q=sqrtf(p.x*p.x+p.z*p.z),h=a[1],r1=a[0],r2=a[2],t=cl((p.y+h)/(2*h),0,1),r=r1+(r2-r1)*t;float w=q-r,y=fabsf(p.y)-h;return(sqrtf(fmaxf(w,0)*fmaxf(w,0)+fmaxf(y,0)*fmaxf(y,0))+fminf(fmaxf(w,y),0)-a[3])*.75f;}
 case 7:{float e=smp(KG,p.x,p.y);float z=fabsf(p.z)-a[0]+a[1],u=e+a[1];return(sqrtf(fmaxf(u,0)*fmaxf(u,0)+fmaxf(z,0)*fmaxf(z,0))+fminf(fmaxf(u,z),0)-a[1])*.8f;}
 case 8:{float y=p.y,q=sqrtf(p.x*p.x+p.z*p.z);float t=atan2f(p.z,p.x);float v=y-a[2]*(t/(2*M_PI));v-=a[2]*floorf(v/a[2]+.5f);float e=sqrtf((q-a[0])*(q-a[0])+v*v)-a[1];return fmaxf(e*.6f,fabsf(y)-a[3]);}
 }return 9;}
static float map(v3 p){float d=9;int ho=-1,gm=0;for(int i=0;i<no;){const Ob*o=O+i;int g=o->grp;float gd=9;int gh=-1,gg=0;
  do{o=O+i;v3 w=add(p,mul(o->c,-1));float far=sqrtf(dot(w,w))-o->br;float v;int m=0;if(o->op==0&&far>.35f)v=far;else{v3 q=lc(o,p);if(o->ty==0){kn=o->kn;col=o->col;LG=LGS[kn];v=pmap(q)*o->s;m=GM;}else v=prim(o,q)*o->s;}
   if(o->op==1){if(far<.3f)gd=-smin(-gd,v,fmaxf(o->k,.002f));}else{if(v<gd){gh=i;gg=m;}gd=o->k>0?smin(gd,v,o->k):fminf(gd,v);}i++;}while(i<no&&O[i].grp==g&&g>0);
  if(gd<d){d=gd;ho=gh;gm=gg;}}HO=ho;GM=gm;return d;}
static v3 norm(v3 p){float e=.0025f;return nrm(V(map(V(p.x+e,p.y,p.z))-map(V(p.x-e,p.y,p.z)),map(V(p.x,p.y+e,p.z))-map(V(p.x,p.y-e,p.z)),map(V(p.x,p.y,p.z+e))-map(V(p.x,p.y,p.z-e))));}
static float shad(v3 p,v3 l,float k){float r=1,t=.02f;for(int i=0;i<70&&t<4.f;i++){float h=map(add(p,mul(l,t)));if(h<.0008f)return 0;r=fminf(r,k*h/t);t+=cl(h,.014f,.2f);}return cl(r,0,1);}
static float ao(v3 p,v3 n){float o=0,s=1;for(int i=1;i<6;i++){float h=.04f*i;o+=(h-map(add(p,mul(n,h))))*s;s*=.75f;}return cl(1-2.3f*o,0,1);}
static float box(v3 r,v3 d,float a,float b){float k=dot(r,d);return ss(a,b,k);}
static v3 wood(v3 p,int col){v3 q=V(p.x*1.0f+.35f,p.y*.22f,p.z+.12f);float n=ns(V(q.x*4,q.y*4,q.z*4));float r=sqrtf(q.x*q.x+q.z*q.z)*15+n*2.2f+p.y*.7f;float g=.5f+.5f*sinf(r*2.2f);g=g*g;float f=ns(V(p.x*70,p.y*5,p.z*70));float m=cl(.72f*g+.35f*(f-.4f),0,1);
 v3 a,b;if(col==0){a=V(.70f,.52f,.30f);b=V(.50f,.315f,.145f);}else{a=V(.030f,.0185f,.015f);b=V(.012f,.0075f,.007f);}return add(mul(a,1-m),mul(b,m));}
static v3 mix(v3 a,v3 b,float t){return add(mul(a,1-t),mul(b,t));}
'''+'static const float C'+C[len('static const float C'):]+r'''
int main(int c,char**v){int W=atoi(v[2]),A=atoi(v[3]);FILE*f=fopen("grids.bin","rb");if(fread(LGS,4,16*N*N,f)+fread(KG,4,N*N,f)+fread(MG,4,N*N,f)<18*N*N)return 1;fclose(f);
 float el=20,az=0,vh=3,cx=0,cy=.8f;char ln[512];f=fopen(v[1],"r");BG0=V(.05f,.05f,.1f);BG1=V(.2f,.2f,.35f);v3 sun=V(1.f,.95f,.86f),amb=V(.62f,.70f,.85f);float si=2.05f,ai=.5f;
 while(fgets(ln,512,f)){float a[24]={0};int n=0;char t=ln[0];char*q=ln+1;for(;n<24;n++){char*e;a[n]=strtof(q,&e);if(e==q)break;q=e;}
  if(t=='V'){el=a[0];az=a[1];vh=a[2];cx=a[3];cy=a[4];}
  if(t=='G'){BG0=V(a[0],a[1],a[2]);BG1=V(a[3],a[4],a[5]);FLOOR=a[6];FADE=a[7]?a[7]:2.6f;}
  if(t=='F'){for(int i=0;i<6;i++)FC[i/3][i%3]=a[i];if(a[6])FS=a[6];}
  if(t=='S'){si=a[0];ai=a[1];sun=V(a[2],a[3],a[4]);amb=V(a[5],a[6],a[7]);}
  if(t=='L'){LT[nl].p=V(a[0],a[1],a[2]);LT[nl].c=V(a[3],a[4],a[5]);LT[nl++].i=a[6];}
  if(t=='M'){Mt*m=M+(int)a[0];m->a=V(a[1],a[2],a[3]);m->b=V(a[4],a[5],a[6]);m->me=a[7];m->sp=a[8];m->em=a[9];m->pat=a[10];}
  if(t=='O'){Ob*o=O+no++;o->ty=a[0];o->op=a[1];o->mat=a[2];o->grp=a[3];o->k=a[4];o->c=V(a[5],a[6],a[7]);float ry=a[8]*M_PI/180,rx=a[9]*M_PI/180,rz=a[10]*M_PI/180;o->s=a[11];for(int i=0;i<8;i++)o->p[i]=a[12+i];
   if(o->ty==0){o->kn=a[12];o->col=a[13];}float cyy=cosf(ry),sy=sinf(ry),cx_=cosf(rx),sx=sinf(rx),cz=cosf(rz),sz=sinf(rz);
   float Y[9]={cyy,0,sy,0,1,0,-sy,0,cyy},X[9]={1,0,0,0,cx_,-sx,0,sx,cx_},Z[9]={cz,-sz,0,sz,cz,0,0,0,1},T[9];
   for(int i=0;i<3;i++)for(int j=0;j<3;j++){T[i*3+j]=0;for(int k=0;k<3;k++)T[i*3+j]+=Y[i*3+k]*X[k*3+j];}for(int i=0;i<3;i++)for(int j=0;j<3;j++){o->R[i*3+j]=0;for(int k=0;k<3;k++)o->R[i*3+j]+=T[i*3+k]*Z[k*3+j];}
   float*p=o->p;float b=0;switch(o->ty){case 0:b=2.2f;break;case 1:b=fmaxf(p[0],fmaxf(p[1],p[2]));break;case 2:b=sqrtf(p[0]*p[0]+p[1]*p[1]+p[2]*p[2]);break;case 3:b=sqrtf(p[0]*p[0]+p[1]*p[1]+p[2]*p[2])+fmaxf(p[3],p[4]);break;case 4:b=p[0]+p[1];break;case 5:b=sqrtf(p[0]*p[0]+p[1]*p[1]);break;case 6:b=sqrtf(fmaxf(p[0],p[2])*fmaxf(p[0],p[2])+p[1]*p[1])+p[3];break;case 7:b=1.6f;break;case 8:b=sqrtf(p[0]*p[0]+p[3]*p[3])+p[1];}o->br=b*o->s;}}
 fclose(f);el*=M_PI/180;az*=M_PI/180;float se=sinf(el),ce=cosf(el),sa=sinf(az),ca=cosf(az);
 v3 fw=V(-ce*sa,-se,-ce*ca),rt=V(ca,0,-sa),up=V(-se*sa,ce,-se*ca),L=nrm(add(add(mul(rt,-.55f),V(0,1.0f,0)),mul(V(-fw.x,0,-fw.z),.62f))),L2=nrm(add(add(mul(rt,.9f),V(0,.45f,0)),mul(fw,.35f)));
 v3 E1=nrm(add(add(mul(rt,-.6f),V(0,.75f,0)),mul(V(-fw.x,0,-fw.z),.55f))),E2=nrm(add(mul(rt,.92f),V(0,.35f,0)));
 float*o=calloc(W*W*5,4);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<W;y++)for(int x=0;x<W;x++){float R=0,G=0,B=0,AA=0,DD=0;for(int s=0;s<A*A;s++){float px=((x+(s%A+.5f)/A)/W-.5f)*vh+cx,py=(.5f-(y+(s/A+.5f)/A)/W)*vh;
  v3 ro=add(add(mul(rt,px),V(0,cy,0)),add(mul(up,py),mul(fw,-6))),p;float t=1.0f;int hit=0;for(int i=0;i<260&&t<13;i++){p=add(ro,mul(fw,t));if(FLOOR&&p.y<0)break;float h=map(p);if(h<.0009f){hit=1;break;}t+=h*.88f;}
  v3 e=mul(fw,-1),a,n;float me=0,spm=1,em=0;int fl=0;v3 bg=mix(BG0,BG1,ss(-.15f,.75f,(float)y/W));
  if(hit){n=norm(p);map(add(p,mul(n,-.0012f)));int gm=GM;Ob*ob=O+(HO<0?0:HO);v3 pl=lc(ob,p);
   if(ob->ty==0&&ob->mat<0){int cc=ob->col;a=wood(pl,cc);if(gm){const float*k=C[gm][cc];a=V(k[0],k[1],k[2]);if(gm==1){me=1;spm=2.2f;}if(gm==8){me=.75f;spm=2.6f;}if(gm==2)spm=.35f;if(gm==9||gm==12)em=1;if(gm==11)spm=2;if(gm==3||gm==4||gm==14||gm==16)spm=1.5f;
     if(gm==13){float q=ns(V(pl.x*7+3,pl.y*7,pl.z*7));if(q>.6f){float w=ss(.6f,.66f,q);a=mix(a,cc?V(.05f,.42f,.16f):V(.12f,.52f,.14f),w);}spm=1.4f;}}}
   else{Mt*m=M+(ob->mat<0?0:ob->mat);a=m->a;me=m->me;spm=m->sp;em=m->em;v3 z=mul(pl,ob->s);
    if(m->pat==1){float q=ns(V(z.x*9,z.y*9,z.z*9))*.6f+ns(V(z.x*23,z.y*23,z.z*23))*.4f;a=mix(m->a,m->b,ss(.25f,.75f,q));}
    if(m->pat==2){float q=ns(V(z.x*3+5,z.y*42,z.z*3));float g=z.y*5.5f;g-=floorf(g);float ln=ss(.0f,.06f,g)*ss(1.f,.94f,g);a=mul(mix(m->a,m->b,q),.35f+.65f*ln);}
    if(m->pat==3){float g=z.y/.19f;int r_=floorf(g);float u=(fabsf(n.x)>.6f?z.z:z.x)/.36f+(r_&1)*.5f;float gv=g-r_,gu=u-floorf(u);float ln=ss(0,.09f,gv)*ss(1,.91f,gv)*ss(0,.05f,gu)*ss(1,.95f,gu);float q=hsh(r_,(int)floorf(u),3);a=mul(mix(m->a,m->b,q*.7f+.3f*ns(V(z.x*20,z.y*20,z.z*20))),.3f+.7f*ln);}
    if(m->pat==4){float g=(z.x+z.y)*7;g-=floorf(g);a=g<.5f?m->a:m->b;}
    if(m->pat==5){a=mix(m->b,m->a,powf(cl(dot(n,e),0,1),1.5f));}
    if(m->pat==7){float q=atan2f(pl.z,pl.x)/(2*M_PI)*8+.25f;q-=floorf(q/2)*2;a=q<1?m->a:m->b;}
    if(m->pat==6){float g=z.x*8;g-=floorf(g);a=g<.5f?m->a:m->b;}}}
  else if(FLOOR&&fw.y<0){float tt=ro.y/-fw.y;p=add(ro,mul(fw,tt));p.y=0;n=V(0,1,0);fl=1;int k=((int)floorf(p.x/FS+100)+(int)floorf(p.z/FS+100))&1;v3 w=wood(V(p.x*.8f,p.z*2+k*7,k*.6f),0);float q=.55f+.9f*w.x;a=mul(V(FC[k][0],FC[k][1],FC[k][2]),q);spm=.6f;}
  else{R+=bg.x;G+=bg.y;B+=bg.z;continue;}
   v3 r=add(mul(n,2*dot(n,e)),mul(e,-1));float sh=shad(add(p,mul(n,.006f)),L,11),oc=ao(p,n),df=fmaxf(dot(n,L),0)*sh,sk=.5f+.5f*n.y,rm=fmaxf(dot(n,L2),0),nv=cl(dot(n,e),0,1);
   float fr=.045f+.955f*powf(1-nv,5),env=1.9f*box(r,E1,.86f,.97f)*(.25f+.75f*sh)+.75f*box(r,E2,.80f,.95f)+.30f*ss(-.1f,1,r.y);if(fl)env*=.25f;
   v3 lt=add(add(mul(sun,si*df),mul(amb,(ai*sk+.10f)*oc)),add(mul(V(1,.85f,.7f),.42f*rm*oc*si/2.05f),mul(V(.55f,.42f,.3f),.22f*(1-sk)*oc)));v3 sx=V(0,0,0);
   for(int i=0;i<nl;i++){v3 q=add(LT[i].p,mul(p,-1));float d2=dot(q,q);q=mul(q,1/sqrtf(d2+1e-6f));float k=LT[i].i/(.12f+d2*2.2f)*(.25f+.75f*oc);lt=add(lt,mul(LT[i].c,k*fmaxf(dot(n,q),0)));float h=fmaxf(dot(r,q),0);h=powf(h,24)*k*.35f*spm*(fl?.3f:1);sx=add(sx,mul(LT[i].c,h));}
   float dk=(a.x+a.y+a.z<.12f)?1:0,sp=(env*(dk?.105f:.085f)*spm*(.55f+.45f*oc)+fr*.42f*env*oc+(dk?.034f:0)*powf(1-nv,2.2f))*(.4f+.6f*si/2.05f);v3 cc;
   if(me>0){float mk=(env*.95f+.34f*ss(-.6f,.9f,r.y)+.05f)*(.45f+.55f*oc)*me*(.4f+.6f*si/2.05f);v3 D=mul(lt,1-.62f*me);cc=V(a.x*(D.x+mk)+sp*.25f,a.y*(D.y+mk)+sp*.25f,a.z*(D.z+mk)+sp*.25f);}
   else cc=V(a.x*lt.x+sp,a.y*lt.y+sp*.97f,a.z*lt.z+sp*.92f);
   cc=add(cc,sx);cc=add(cc,mul(a,em));
   if(fl){float rr=sqrtf((p.x-FCEN.x)*(p.x-FCEN.x)+(p.z-FCEN.z)*(p.z-FCEN.z));cc=mix(cc,bg,ss(FADE*.45f,FADE,rr));}
   R+=cc.x;G+=cc.y;B+=cc.z;if(!fl){AA+=1;DD+=t;}}
  float q=1.f/(A*A);float*d=o+(y*W+x)*5;d[0]=R*q;d[1]=G*q;d[2]=B*q;d[3]=AA*q;d[4]=DD*q;}
 f=fopen(v[4],"wb");fwrite(o,4,W*W*5,f);fclose(f);return 0;}
''')
