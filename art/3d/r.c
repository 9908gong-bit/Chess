// 3D 기물 렌더러: 회전체(2D 단면) + 나이트(두께 있는 실루엣) SDF 레이마칭
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
typedef struct{float x,y,z;}v3;
static inline v3 V(float x,float y,float z){v3 r={x,y,z};return r;}
static inline v3 add(v3 a,v3 b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}static inline v3 mul(v3 a,float s){return V(a.x*s,a.y*s,a.z*s);}
static inline float dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline v3 nrm(v3 a){return mul(a,1/sqrtf(dot(a,a)));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
#define N 512
float LG[N*N],KG[N*N],MG[N*N];int kn,col;float JS=.5f;float rotc,rots;
// 격자: x -1..1, y -0.3..1.7+
static float smp(float*g,float x,float y){float u=(x+1.1f)/2.2f*(N-1),v=(y+.2f)/2.2f*(N-1);u=cl(u,0,N-1.01f);v=cl(v,0,N-1.01f);int i=u,j=v;float a=u-i,b=v-j;float*p=g+j*N+i;return(p[0]*(1-a)+p[1]*a)*(1-b)+(p[N]*(1-a)+p[N+1]*a)*b;}
static inline float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h);}
static float cap(v3 p,v3 a,v3 b,float r){v3 pa=add(p,mul(a,-1)),ba=add(b,mul(a,-1));float h=cl(dot(pa,ba)/dot(ba,ba),0,1);v3 d=add(pa,mul(ba,-h));return sqrtf(dot(d,d))-r;}
static float ell(v3 p,v3 c,v3 r){v3 a=V((p.x-c.x)/r.x,(p.y-c.y)/r.y,(p.z-c.z)/r.z),b=V(a.x/r.x,a.y/r.y,a.z/r.z);float k=sqrtf(dot(a,a)),k1=sqrtf(dot(b,b));return k1<1e-6f?-fminf(r.x,fminf(r.y,r.z)):k*(k-1)/k1;}
static float bx(v3 p,v3 c,v3 h,float r){v3 q=V(fabsf(p.x-c.x)-h.x+r,fabsf(p.y-c.y)-h.y+r,fabsf(p.z-c.z)-h.z+r);v3 m=V(fmaxf(q.x,0),fmaxf(q.y,0),fmaxf(q.z,0));return sqrtf(dot(m,m))+fminf(fmaxf(q.x,fmaxf(q.y,q.z)),0)-r;}
static __thread int GM;
#define U(x,k) {float _u=(x);if(_u<d){d=_u;GM=k;}}
static float map(v3 q){GM=0;v3 p=V(q.x*rotc-q.z*rots,q.y,q.x*rots+q.z*rotc);
 float d=smp(LG,sqrtf(p.x*p.x+p.z*p.z),p.y);
 if(kn==2){float a=atan2f(p.z,p.x)+.26f,q=2*M_PI/6;a-=q*floorf(a/q+.5f);float r=sqrtf(p.x*p.x+p.z*p.z),zz=r*sinf(a);float sl=fmaxf(fabsf(zz)-.052f,1.115f-p.y);d=-smin(-d,sl,.018f);}   // 룩: 성가퀴
 if(kn==3){v3 c=V(p.x-.03f,p.y-1.09f,p.z);float n=c.x*.80f-c.y*.60f,t=c.x*.60f+c.y*.80f;float sl=fmaxf(fabsf(n)-.024f,-t);d=-smin(-d,sl,.012f);}   // 비숍: 비스듬한 홈
 if(kn==4){float a=atan2f(p.z,p.x),q=2*M_PI/9;a-=q*floorf(a/q+.5f);float r=sqrtf(p.x*p.x+p.z*p.z);v3 e=V(r*cosf(a)-.285f,p.y-1.462f,r*sinf(a));d=-smin(-d,sqrtf(dot(e,e))-.062f,.02f);}   // 퀸: 왕관 물결
 if(kn==5){float ax=fabsf(p.x),y=p.y-1.745f,ay=fabsf(y),z=fabsf(p.z);float w1=.036f+.45f*ay*ay*3,w2=.036f+.45f*ax*ax*3;float b=fmaxf(fminf(fmaxf(ax-w1,ay-.150f),fmaxf(ay-w2,ax-.145f)),z-.045f)*.7f-.008f;d=smin(d,b,.015f);}   // 킹: 십자가
 if(kn==1||kn==6||kn==7){float s=smp(KG,p.x,p.y),az=fabsf(p.z);v3 r=V(p.x,p.y,az);
  float hd=ss(.80f,1.0f,p.y)*ss(-.16f,.06f,p.x);                      // 머리 쪽
  float T=.15f+.115f*ss(1.2f,.4f,p.y);T=T*(1-hd)+(.150f-.050f*ss(.16f,.42f,p.x))*hd;
  float R=.16f*(1-hd)+.085f*hd,w=T;
  float m=smp(MG,p.x,p.y),mk=ss(.012f,-.03f,m);                         // 갈기: 부드럽게 솟고 물결 홈
  {float a=atan2f(p.y-.90f,p.x-.16f);w+=mk*ss(0,.03f,-s)*(.022f+.017f*sinf(a*21+p.x*9));}
  float u=fmaxf(0,1+s/R),q2=az/w;float h=(sqrtf(u*u+q2*q2)-1)*fminf(w,R)*.72f;
  {v3 e=V((p.x-.045f)/.150f,(p.y-1.005f)/.165f,(az-.055f)/.125f);float l=sqrtf(dot(e,e));h=smin(h,(l-1)*.125f*.8f,.045f);} // 턱·볼
  h=smin(h,cap(r,V(.09f,1.225f,.105f),V(.24f,1.155f,.085f),.030f)*.9f,.035f); // 눈썹뼈
  h=smin(h,cap(r,V(.435f,1.00f,.055f),V(.46f,.955f,.055f),.055f)*.9f,.03f);  // 콧방울
  {float t=cl((p.y-1.29f)/.20f,0,1);v3 c=V(p.x-(-.055f+.035f*t),0,az-(.075f+.012f*t));float e=(sqrtf(c.x*c.x+c.z*c.z*1.7f)-(.066f*sqrtf(1-t*t)*(.62f+.75f*t*(1-t)*2)+.004f));e=fmaxf(e,fmaxf(1.27f-p.y,p.y-1.495f));e=fmaxf(e,-(sqrtf((p.x-.02f)*(p.x-.02f)+(p.y-1.40f)*(p.y-1.40f)*.25f+(az-.10f)*(az-.10f))-.038f));h=smin(h,e*.7f,.02f);} // 귀
  h=-smin(-h,cap(r,V(.315f,.905f,.13f),V(.53f,.925f,.09f),.013f),.010f);   // 입
  h=-smin(-h,cap(r,V(.462f,1.0f,.112f),V(.478f,.985f,.112f),.017f),.010f); // 콧구멍
  h=-smin(-h,cap(r,V(.135f,1.158f,.165f),V(.205f,1.135f,.155f),.034f),.014f); // 눈구멍
  float ey;{v3 e=V(p.x-.168f,p.y-1.147f,az-.118f);ey=sqrtf(dot(e,e))-.034f;}
  if(kn==6&&m<.004f&&h<d)GM=1;if(kn==7)GM=11;
  d=smin(d,h,.03f);if(kn==7){U(ey,12)}else d=fminf(d,ey);
  if(kn==6){static const float T2[6][3]={{-.27f,1.44f,.40f},{-.43f,1.33f,.46f},{-.55f,1.17f,.49f},{-.60f,.99f,.48f},{-.57f,.82f,.43f},{-.47f,.68f,.36f}};float g=ell(r,V(-.07f,.86f,.20f),V(.13f,.17f,.10f));
   for(int i=0;i<6;i++){v3 A=V(-.04f-.02f*i,.93f-.045f*i,.21f),B=V(T2[i][0],T2[i][1],T2[i][2]),ba=add(B,mul(A,-1)),pa=add(r,mul(A,-1));float hh=cl(dot(pa,ba)/dot(ba,ba),0,1);v3 e=add(pa,mul(ba,-hh));g=smin(g,sqrtf(dot(e,e))-(.030f+.034f*sinf(2.4f*hh+.35f)),.012f);}U(g*.9f,1)}}
 float az=fabsf(p.z),R0=sqrtf(p.x*p.x+p.z*p.z);v3 r=V(p.x,p.y,az);
 if(kn==8){float a=atan2f(p.z,p.x);float w=ss(.80f,.45f,p.y)*ss(.215f,.27f,p.y);d-=w*.020f*(cosf(a*10)-.3f);d*=.8f;if(p.y>.212f&&p.y<1.015f)GM=3;if(p.y>.775f&&p.y<.80f)GM=1;
  U(ell(r,V(0,.94f,.165f),V(.075f,.075f,.07f)),6)
  float t=sqrtf((R0-.172f)*(R0-.172f)+(p.y-1.345f)*(p.y-1.345f))-.017f;U(t,1)
  float q=2*M_PI/8;a-=q*floorf(a/q+.5f);v3 e=V(R0*cosf(a),p.y,R0*sinf(a));U(cap(e,V(.172f,1.35f,0),V(.205f,1.475f,0),.016f),1)U(sqrtf((e.x-.21f)*(e.x-.21f)+(e.y-1.49f)*(e.y-1.49f)+e.z*e.z)-.026f,2)}
 if(kn==9){float a=atan2f(p.z,p.x),y=(p.y-.80f);float g=ell(p,V(0,.80f,0),V(.355f,y>0?.56f:.46f,.355f));if(g<.06f){float vv=p.y*8.5f,ro=floorf(vv),u=a/(2*M_PI)*11+(((int)ro)&1)*.5f;float fu=u-floorf(u)-.5f,fv=vv-ro;float k=1-sqrtf(fu*fu*3.2f+(fv-.95f)*(fv-.95f));g-=.030f*ss(0,.75f,k)*ss(1.33f,1.15f,p.y);}U(g*.75f,13)
  float q=2*M_PI/5;a-=q*floorf(a/q+.5f);v3 e=V(R0*cosf(a),p.y,R0*sinf(a));float c=smin(cap(e,V(.33f,.2f,0),V(.395f,.46f,0),.045f),cap(e,V(.395f,.46f,0),V(.315f,.66f,0),.030f),.03f);U(c,1)}
 if(kn==10){float h=smin(ell(r,V(-.07f,.49f,0),V(.31f,.27f,.27f)),ell(r,V(.10f,.71f,0),V(.28f,.185f,.31f)),.07f);h=smin(h,ell(r,V(-.12f,.37f,.27f),V(.23f,.18f,.12f)),.03f);h=smin(h,cap(r,V(.13f,.50f,.17f),V(.23f,.26f,.23f),.048f),.04f);h=smin(h,ell(r,V(.11f,.875f,.155f),V(.115f,.115f,.105f)),.03f);
  float mo=fmaxf(fabsf(p.y-(.665f+.25f*az*az))-.008f,.10f-p.x);h=-smin(-h,fmaxf(mo,-(h+.03f)),.008f);U(h,(p.x>.06f&&p.y<.655f+.25f*az*az&&az<.19f)?5:4)
  U(smin(cap(r,V(-.16f,.235f,.36f),V(.12f,.235f,.41f),.040f),smin(cap(r,V(.23f,.235f,.23f),V(.36f,.23f,.17f),.028f),cap(r,V(.23f,.235f,.23f),V(.35f,.23f,.30f),.028f),.02f),.02f),4)
  U(ell(r,V(.165f,.895f,.185f),V(.078f,.078f,.075f)),6)U(ell(r,V(.215f,.90f,.215f),V(.038f,.048f,.042f)),7)}
 if(kn==11){float ca=.94f,sa=.34f;v3 t=V((p.x+.04f)*ca-(p.y-.64f)*sa,(p.x+.04f)*sa+(p.y-.64f)*ca,az);float h=smin(ell(t,V(0,0,0),V(.215f,.35f,.205f)),ell(r,V(.10f,1.04f,0),V(.20f,.195f,.18f)),.09f);U(h,(t.x>.12f&&t.y>-.25f&&t.y<.17f)?5:4)
  float wv=.012f*sinf(t.y*38);U((ell(t,V(-.03f,-.03f,.195f),V(.155f,.30f,.055f))-wv)*.8f,14)
  U(smin(ell(r,V(.285f,1.045f,0),V(.115f,.085f,.065f)),cap(r,V(.365f,1.03f,0),V(.345f,.945f,0),.026f),.05f),10)
  U(smin(smin(cap(r,V(.05f,1.20f,0),V(-.13f,1.40f,0),.040f),cap(r,V(.08f,1.21f,0),V(.0f,1.455f,0),.036f),.02f),cap(r,V(.0f,1.17f,0),V(-.21f,1.29f,0),.036f),.02f),2)
  U(ell(V(r.x*.80f+(r.y-.33f)*.6f,r.y*.8f-(r.x+.28f)*.6f,az),V(-.24f,.26f,0),V(.24f,.045f,.10f)),14)
  U(ell(r,V(.185f,1.085f,.135f),V(.060f,.062f,.052f)),6)U(ell(r,V(.215f,1.09f,.170f),V(.030f,.034f,.028f)),7)
  U(smin(cap(r,V(.0f,.36f,.09f),V(.03f,.24f,.10f),.028f),cap(r,V(.0f,.235f,.10f),V(.16f,.235f,.12f),.026f),.02f),10)}
 if(kn==12){U(bx(r,V(0,.38f,.125f),V(.095f,.19f,.075f),.02f),8)U(bx(r,V(.03f,.245f,.13f),V(.15f,.05f,.095f),.02f),8)U(bx(r,V(0,.56f,0),V(.10f,.06f,.15f),.02f),15)
  float t=bx(r,V(0,.755f,0),V(.150f+.02f*(p.y-.755f)*4,.165f,.205f+.05f*(p.y-.755f)*4),.035f);t=-smin(-t,bx(r,V(.18f,.70f,0),V(.035f,.012f,.12f),.004f),.008f);U(t*.9f,8)
  U(ell(r,V(.165f,.80f,0),V(.035f,.058f,.058f)),9)U(sqrtf((p.x)*(p.x)+(p.y-.955f)*(p.y-.955f)+p.z*p.z)-.10f,15)
  U(bx(r,V(0,.88f,.325f),V(.125f,.085f,.085f),.03f),8)U(cap(r,V(0,.82f,.335f),V(.03f,.62f,.345f),.045f),15)U(bx(r,V(.05f,.56f,.345f),V(.085f,.13f,.065f),.025f),8)
  float h=bx(r,V(.02f,1.13f,0),V(.155f,.125f,.165f),.045f);h=-smin(-h,bx(r,V(.19f,1.145f,0),V(.05f,.040f,.135f),.01f),.01f);U(h,8)U(bx(r,V(.125f,1.145f,0),V(.032f,.034f,.13f),.01f),9)
  U(cap(r,V(-.03f,1.12f,.17f),V(-.03f,1.12f,.205f),.045f),15)U(cap(r,V(-.05f,1.15f,.195f),V(-.12f,1.36f,.215f),.013f),8)}
 if(kn==13){float b=ss(1.355f,1.365f,p.y)*ss(1.465f,1.455f,p.y);d-=.016f*b;if(b>.5f)GM=2;b=ss(.955f,.965f,p.y)*ss(1.105f,1.095f,p.y);if(b>.5f)GM=2;d*=.85f;
  U(cap(p,V(0,1.56f,0),V(0,2.06f,0),.017f),1)U(sqrtf(p.x*p.x+(p.y-2.075f)*(p.y-2.075f)+p.z*p.z)-.032f,1)
  float x=p.x-.02f,z=p.z-.045f*sinf(x*13)*ss(0,.12f,x);U(bx(V(x,p.y-.03f*sinf(x*9),z),V(.215f,1.885f,0),V(.215f,.145f,.013f),.010f)*.7f,2)}
 if(kn==14)GM=16;
 if(kn==15){float a=atan2f(p.z,p.x),q=2*M_PI/8;a-=q*floorf(a/q+.5f);float e=R0*cosf(a)-JS,y=fabsf(p.y-.13f)-.13f;float ex=e+.035f,yy=y+.035f;d=sqrtf(fmaxf(ex,0)*fmaxf(ex,0)+fmaxf(yy,0)*fmaxf(yy,0))+fminf(fmaxf(ex,yy),0)-.035f;
  if(p.y>.2f){float g=smp(KG,p.x/JS*.62f,.9f-p.z/JS*.62f);float rim=fabsf(R0*cosf(a)-JS*.84f)-.010f;if(g<0||rim<0)GM=17;d+=.012f*fmaxf(ss(.006f,-.012f,g),ss(.004f,-.006f,rim));}d*=.8f;}
 return d;}
static v3 norm(v3 p){float e=.0025f;return nrm(V(map(V(p.x+e,p.y,p.z))-map(V(p.x-e,p.y,p.z)),map(V(p.x,p.y+e,p.z))-map(V(p.x,p.y-e,p.z)),map(V(p.x,p.y,p.z+e))-map(V(p.x,p.y,p.z-e))));}
static float hsh(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&65535)/65535.f;}
static float ns(v3 p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);float r=0;for(int i=0;i<8;i++)r+=hsh(x+(i&1),y+((i>>1)&1),z+(i>>2))*((i&1)?a:1-a)*((i&2)?b:1-b)*((i&4)?c:1-c);return r;}
static float shad(v3 p,v3 l,float k){float r=1,t=.02f;for(int i=0;i<60&&t<2.6f;i++){float h=map(add(p,mul(l,t)));if(h<.0008f)return 0;r=fminf(r,k*h/t);t+=cl(h,.012f,.12f);}return cl(r,0,1);}
static float ao(v3 p,v3 n){float o=0,s=1;for(int i=1;i<6;i++){float h=.035f*i;o+=(h-map(add(p,mul(n,h))))*s;s*=.75f;}return cl(1-2.6f*o,0,1);}
static float box(v3 r,v3 d,float a,float b){float k=dot(r,d);return ss(a,b,k);}
static v3 wood(v3 p){v3 q=V(p.x*1.0f+.35f,p.y*.22f,p.z+.12f);float n=ns(V(q.x*4,q.y*4,q.z*4));float r=sqrtf(q.x*q.x+q.z*q.z)*15+n*2.2f+p.y*.7f;float g=.5f+.5f*sinf(r*2.2f);g=g*g;float f=ns(V(p.x*70,p.y*5,p.z*70));float m=cl(.72f*g+.35f*(f-.4f),0,1);
 v3 a,b;if(col==0){a=V(.70f,.52f,.30f);b=V(.50f,.315f,.145f);}else{a=V(.026f,.0155f,.012f);b=V(.009f,.0055f,.005f);}return add(mul(a,1-m),mul(b,m));}
int main(int c,char**v){kn=atoi(v[1]);col=atoi(v[2]);int W=atoi(v[3]),A=atoi(v[4]);float el=atof(v[5])*M_PI/180,az=atof(v[6])*M_PI/180,vh=atof(v[7]),cy=atof(v[8]);rotc=cosf(az);rots=sinf(az);
 if(c>10)JS=atof(v[10]);FILE*f=fopen("grid.bin","rb");if(fread(LG,4,N*N,f)+fread(KG,4,N*N,f)+fread(MG,4,N*N,f)<3*N*N)return 1;fclose(f);
 v3 fw=V(0,-sinf(el),-cosf(el)),up=V(0,cosf(el),-sinf(el)),L=nrm(V(-.55f,1.0f,.62f)),L2=nrm(V(.9f,.45f,-.35f));
 float*o=calloc(W*W*4,4);
 for(int y=0;y<W;y++)for(int x=0;x<W;x++){float R=0,G=0,B=0,AA=0;for(int s=0;s<A*A;s++){float px=((x+(s%A+.5f)/A)/W-.5f)*vh,py=(.5f-(y+(s/A+.5f)/A)/W)*vh+cy;
  v3 ro=add(V(px,0,0),add(mul(up,py),mul(fw,-4))),p;float t=1.5f;int hit=0;for(int i=0;i<220&&t<7;i++){p=add(ro,mul(fw,t));if(p.y<0)break;float h=map(p);if(h<.0007f){hit=1;break;}t+=h*.85f;}
  if(hit){v3 n=norm(p),e=mul(fw,-1),r=add(mul(n,2*dot(n,e)),mul(e,-1));v3 pl=V(p.x*rotc-p.z*rots,p.y,p.x*rots+p.z*rotc);map(add(p,mul(n,-.0012f)));int gm=GM;v3 a=wood(pl);float me=0,spm=1,em=0;
   {static const float C[18][2][3]={{{0}},{{1,.60f,.16f},{.85f,.46f,.10f}},{{.50f,.018f,.022f},{.42f,.012f,.018f}},{{.86f,.20f,.36f},{.40f,.035f,.14f}},{{.17f,.50f,.06f},{.022f,.150f,.045f}},{{.74f,.78f,.38f},{.30f,.40f,.19f}},{{.80f,.80f,.78f},{.74f,.74f,.70f}},{{.008f,.008f,.01f},{.006f,.006f,.008f}},{{.60f,.64f,.66f},{.085f,.10f,.11f}},{{.02f,.75f,.62f},{.02f,.80f,.66f}},{{.92f,.33f,.03f},{.80f,.24f,.02f}},{{.40f,.29f,.82f},{.026f,.008f,.085f}},{{.55f,.25f,1.f},{.75f,.25f,1.f}},{{.86f,.72f,.40f},{.17f,.075f,.33f}},{{.03f,.36f,.30f},{.010f,.075f,.13f}},{{.035f,.038f,.042f},{.018f,.02f,.022f}},{{.80f,.80f,.77f},{.012f,.012f,.014f}},{{.004f,.17f,.085f},{.46f,.010f,.016f}}};
   if(gm){const float*k=C[gm][col];a=V(k[0],k[1],k[2]);if(gm==1){me=1;spm=2.2f;}if(gm==8){me=.75f;spm=2.6f;}if(gm==2)spm=.35f;if(gm==9||gm==12)em=1;if(gm==11)spm=2.0f;if(gm==3||gm==4||gm==14||gm==16)spm=1.5f;
    if(gm==13){float f=ns(V(p.x*7+3,p.y*7,p.z*7));if(f>.60f){float w=ss(.60f,.66f,f);v3 g=col?V(.05f,.42f,.16f):V(.12f,.52f,.14f);a=add(mul(a,1-w),mul(g,w));}spm=1.4f;}}
   if(kn==15&&gm==0){int c0=col;col=0;a=wood(V(pl.x,pl.z*3,pl.y));col=c0;}}
   float sh=shad(add(p,mul(n,.006f)),L,11),oc=ao(p,n),df=fmaxf(dot(n,L),0)*sh,sk=.5f+.5f*n.y,rm=fmaxf(dot(n,L2),0);
   float fr=.045f+.955f*powf(1-cl(dot(n,e),0,1),5);
   float env=1.9f*box(r,nrm(V(-.6f,.75f,.55f)),.86f,.97f)*(.25f+.75f*sh)+.75f*box(r,nrm(V(.92f,.35f,.1f)),.80f,.95f)+.30f*ss(-.1f,1,r.y);
   v3 lt=add(add(mul(V(1.0f,.95f,.86f),2.05f*df),mul(V(.62f,.70f,.85f),(.50f*sk+.10f)*oc)),add(mul(V(1,.85f,.7f),.42f*rm*oc),mul(V(.55f,.42f,.3f),.22f*(1-sk)*oc)));
   float sp=env*(col?.105f:.085f)*spm*(.55f+.45f*oc)+fr*.42f*env*oc+(col?.030f:.0f)*powf(1-cl(dot(n,e),0,1),2.2f);
   if(me>0){float mk=(env*.95f+.34f*ss(-.6f,.9f,r.y)+.05f)*(.45f+.55f*oc)*me;v3 D=mul(lt,1-.62f*me);R+=a.x*(D.x+mk)+sp*.25f;G+=a.y*(D.y+mk)+sp*.25f;B+=a.z*(D.z+mk)+sp*.25f;}else{R+=a.x*lt.x+sp+em*a.x*.9f;G+=a.y*lt.y+sp*.97f+em*a.y*.9f;B+=a.z*lt.z+sp*.92f+em*a.z*.9f;}AA+=1;}
  else{float tt=ro.y/-fw.y;v3 g=add(ro,mul(fw,tt));float k=1-shad(add(g,V(0,.004f,0)),L,5),q=1-ao(g,V(0,1,0));float al=1-(1-.50f*k)*(1-.55f*q);float rr=sqrtf(g.x*g.x+g.z*g.z);al*=ss(.80f,.45f,rr);AA+=al;}}
  float q=1.f/(A*A);float*d=o+(y*W+x)*4;d[0]=R*q;d[1]=G*q;d[2]=B*q;d[3]=AA*q;}
 f=fopen(v[9],"wb");fwrite(o,4,W*W*4,f);fclose(f);return 0;}
