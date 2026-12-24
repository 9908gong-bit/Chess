// 3D 기물 렌더러: 회전체(2D 단면) + 나이트(두께 있는 실루엣) SDF 레이마칭
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
typedef struct{float x,y,z;}v3;
static inline v3 V(float x,float y,float z){v3 r={x,y,z};return r;}
static inline v3 add(v3 a,v3 b){return V(a.x+b.x,a.y+b.y,a.z+b.z);}static inline v3 mul(v3 a,float s){return V(a.x*s,a.y*s,a.z*s);}
static inline float dot(v3 a,v3 b){return a.x*b.x+a.y*b.y+a.z*b.z;}static inline v3 nrm(v3 a){return mul(a,1/sqrtf(dot(a,a)));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}static inline float ss(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
#define N 512
float LGS[16][N*N],KG[N*N],MG[N*N];static __thread int kn,col;static __thread float*LG;float JS=.5f;
// 격자: x -1..1, y -0.3..1.7+
static float smp(float*g,float x,float y){float u=(x+1.1f)/2.2f*(N-1),v=(y+.2f)/2.2f*(N-1);u=cl(u,0,N-1.01f);v=cl(v,0,N-1.01f);int i=u,j=v;float a=u-i,b=v-j;float*p=g+j*N+i;return(p[0]*(1-a)+p[1]*a)*(1-b)+(p[N]*(1-a)+p[N+1]*a)*b;}
static inline float smin(float a,float b,float k){float h=cl(.5f+.5f*(b-a)/k,0,1);return b+(a-b)*h-k*h*(1-h);}
static float cap(v3 p,v3 a,v3 b,float r){v3 pa=add(p,mul(a,-1)),ba=add(b,mul(a,-1));float h=cl(dot(pa,ba)/dot(ba,ba),0,1);v3 d=add(pa,mul(ba,-h));return sqrtf(dot(d,d))-r;}
static float ell(v3 p,v3 c,v3 r){v3 a=V((p.x-c.x)/r.x,(p.y-c.y)/r.y,(p.z-c.z)/r.z),b=V(a.x/r.x,a.y/r.y,a.z/r.z);float k=sqrtf(dot(a,a)),k1=sqrtf(dot(b,b));return k1<1e-6f?-fminf(r.x,fminf(r.y,r.z)):k*(k-1)/k1;}
static float bx(v3 p,v3 c,v3 h,float r){v3 q=V(fabsf(p.x-c.x)-h.x+r,fabsf(p.y-c.y)-h.y+r,fabsf(p.z-c.z)-h.z+r);v3 m=V(fmaxf(q.x,0),fmaxf(q.y,0),fmaxf(q.z,0));return sqrtf(dot(m,m))+fminf(fmaxf(q.x,fmaxf(q.y,q.z)),0)-r;}
static __thread int GM;
#define U(x,k) {float _u=(x);if(_u<d){d=_u;GM=k;}}
static float pmap(v3 p){GM=0;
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
static float hsh(int x,int y,int z){unsigned h=x*374761393u+y*668265263u+z*2147483647u;h=(h^(h>>13))*1274126177u;return((h^(h>>16))&65535)/65535.f;}
static float ns(v3 p){int x=floorf(p.x),y=floorf(p.y),z=floorf(p.z);float a=p.x-x,b=p.y-y,c=p.z-z;a=a*a*(3-2*a);b=b*b*(3-2*b);c=c*c*(3-2*c);float r=0;for(int i=0;i<8;i++)r+=hsh(x+(i&1),y+((i>>1)&1),z+(i>>2))*((i&1)?a:1-a)*((i&2)?b:1-b)*((i&4)?c:1-c);return r;}

typedef struct{int ty,op,mat,grp,kn,col;float k,p[8];v3 c;float R[9];float s,br;}Ob;Ob O[200];int no;
static float HD[4]={0,0,1,1};typedef struct{v3 a,b;float me,sp,em;int pat;}Mt;Mt M[64];typedef struct{v3 p,c;float i;}Lt;Lt LT[12];int nl;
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
static const float C[18][2][3]={{{0}},{{1,.60f,.16f},{.85f,.46f,.10f}},{{.50f,.018f,.022f},{.42f,.012f,.018f}},{{.86f,.20f,.36f},{.40f,.035f,.14f}},{{.17f,.50f,.06f},{.022f,.150f,.045f}},{{.74f,.78f,.38f},{.30f,.40f,.19f}},{{.80f,.80f,.78f},{.74f,.74f,.70f}},{{.008f,.008f,.01f},{.006f,.006f,.008f}},{{.60f,.64f,.66f},{.085f,.10f,.11f}},{{.02f,.75f,.62f},{.02f,.80f,.66f}},{{.92f,.33f,.03f},{.80f,.24f,.02f}},{{.40f,.29f,.82f},{.026f,.008f,.085f}},{{.55f,.25f,1.f},{.75f,.25f,1.f}},{{.86f,.72f,.40f},{.17f,.075f,.33f}},{{.03f,.36f,.30f},{.010f,.075f,.13f}},{{.035f,.038f,.042f},{.018f,.02f,.022f}},{{.80f,.80f,.77f},{.012f,.012f,.014f}},{{.004f,.17f,.085f},{.46f,.010f,.016f}}};
int main(int c,char**v){int W=atoi(v[2]),A=atoi(v[3]);FILE*f=fopen("grids.bin","rb");if(fread(LGS,4,16*N*N,f)+fread(KG,4,N*N,f)+fread(MG,4,N*N,f)<18*N*N)return 1;fclose(f);
 float el=20,az=0,vh=3,cx=0,cy=.8f;char ln[512];f=fopen(v[1],"r");BG0=V(.05f,.05f,.1f);BG1=V(.2f,.2f,.35f);v3 sun=V(1.f,.95f,.86f),amb=V(.62f,.70f,.85f);float si=2.05f,ai=.5f;
 while(fgets(ln,512,f)){float a[24]={0};int n=0;char t=ln[0];char*q=ln+1;for(;n<24;n++){char*e;a[n]=strtof(q,&e);if(e==q)break;q=e;}
  if(t=='V'){el=a[0];az=a[1];vh=a[2];cx=a[3];cy=a[4];}
  if(t=='G'){BG0=V(a[0],a[1],a[2]);BG1=V(a[3],a[4],a[5]);FLOOR=a[6];FADE=a[7]?a[7]:2.6f;}
  if(t=='F'){for(int i=0;i<6;i++)FC[i/3][i%3]=a[i];if(a[6])FS=a[6];}
  if(t=='S'){si=a[0];ai=a[1];sun=V(a[2],a[3],a[4]);amb=V(a[5],a[6],a[7]);}
  if(t=='L'){LT[nl].p=V(a[0],a[1],a[2]);LT[nl].c=V(a[3],a[4],a[5]);LT[nl++].i=a[6];}
  if(t=='H'){for(int i=0;i<4;i++)HD[i]=a[i];}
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
    if(m->pat==8){float X=p.x*HD[3],w=ns(V(X*5,p.y*5,fabsf(p.z)*5))-.5f,y=p.y,up=ss(.42f,.95f,y),leg=1-ss(.44f,.58f,y);
      float v=sinf(X*46+w*9+y*4*HD[3]),br=ns(V(X*4+9,y*6,fabsf(p.z)*6+3));float b1=ss(.0f,.35f,v-(.55f-.75f*up)-.5f*(br-.5f))*ss(.50f,.60f,y);
      float v2=sinf(y*62+w*7+X*5),b2=ss(.35f,.7f,v2)*leg*ss(.27f,.31f,y)*ss(.30f,.5f,br+.12f);a=mix(m->a,m->b,cl(fmaxf(b1,b2),0,1));}
    if(m->pat==9){float qx=(p.x-HD[0])/HD[2]*HD[3],qy=(p.y-HD[1])/HD[2],qz=fabsf(p.z)/HD[2],w=ns(V(qx*9,qy*9,qz*9))-.5f,k=0;
      for(int i=0;i<3;i++){float yy=.175f-.047f*i+qz*qz*(1.6f)-.0f,wd=.0105f*(1-qz/(.105f-.018f*i));if(qx>-.05f&&wd>0)k=fmaxf(k,ss(wd+.004f,wd-.002f,fabsf(qy-yy)));}
      if(qx>-.02f&&qy>.06f){float wd=.009f;k=fmaxf(k,ss(wd+.004f,wd-.002f,qz)*ss(.07f,.09f,qy));}
      if(qz>.105f&&qx<.17f){float an=atan2f(qy-.01f,qz-.02f)+w*.25f,v=sinf(an*8.5f+1.2f),t=ss(.105f,.15f,qz);k=fmaxf(k,ss(.15f,.5f,v-.55f*(1-t))*t*ss(.17f,.12f,qx));}
      if(qx<-.03f&&qy>-.12f){float v=sinf(qx*52+w*6);k=fmaxf(k,ss(.1f,.45f,v)*ss(-.03f,-.07f,qx));}a=mix(m->a,m->b,cl(k,0,1));}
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
