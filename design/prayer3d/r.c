// Small distance-field renderer: scene from a text file, picture out as raw RGB.
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <pthread.h>
typedef struct{float x,y,z;}V;
static inline V v(float x,float y,float z){V r={x,y,z};return r;}
static inline V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);}
static inline V sub(V a,V b){return v(a.x-b.x,a.y-b.y,a.z-b.z);}
static inline V mul(V a,float s){return v(a.x*s,a.y*s,a.z*s);}
static inline V mulv(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static inline float len(V a){return sqrtf(dot(a,a));}
static inline V norm(V a){return mul(a,1.f/(len(a)+1e-9f));}
static inline float cl(float x,float a,float b){return x<a?a:x>b?b:x;}
static inline float mixf(float a,float b,float t){return a+(b-a)*t;}
static inline V mix(V a,V b,float t){return add(mul(a,1-t),mul(b,t));}
static inline float sst(float a,float b,float x){x=cl((x-a)/(b-a),0,1);return x*x*(3-2*x);}
typedef struct{int t;V a,b,c;float r1,r2,fold,nf;float R[9];V bc;float br;}P;
typedef struct{int first,n,mat;float k;V bc;float br;}G;
typedef struct{V col;float spec,rough,emit;int tex;V col2;float ts;}M;
#define MP 900
#define MG 300
static P pr[MP];static G gr[MG];static M mt[200];static int np,ng,nm;
static V eye,look;static float fov=35,sunI=1.6,ambI=.5,fogD=0,rimI=.35;static V sun,sunC,skyC,gndC,fogC;static int W,H,AA=2;
typedef struct{V p,c;float r;}L;static L lt[16];static int nl;
static float upd=1;
static inline float roundcone(V p,V a,V b,float r1,float r2){
 V ba=sub(b,a);float l2=dot(ba,ba),rr=r1-r2,a2=l2-rr*rr,il2=1.f/l2;V pa=sub(p,a);float y=dot(pa,ba),z=y-l2;
 V q=sub(mul(pa,l2),mul(ba,y));float x2=dot(q,q),y2=y*y*l2,z2=z*z*l2;float k=(rr>0?1:rr<0?-1:0)*rr*rr*x2;
 if((z>0?1:-1)*a2*z2>k)return sqrtf(x2+z2)*il2-r2;
 if((y>0?1:-1)*a2*y2<k)return sqrtf(x2+y2)*il2-r1;
 return(sqrtf(x2*a2*il2)+y*rr)*il2-r1;}
static inline V rot(const float*R,V p){return v(R[0]*p.x+R[1]*p.y+R[2]*p.z,R[3]*p.x+R[4]*p.y+R[5]*p.z,R[6]*p.x+R[7]*p.y+R[8]*p.z);}
static float prim(const P*q,V p){
 float d;
 switch(q->t){
 case 0:{ d=roundcone(p,q->a,q->b,q->r1,q->r2);
  if(q->fold>0&&d<.12f){V ax=norm(sub(q->b,q->a));V pa=sub(p,q->a);float h=cl(dot(pa,ax)/len(sub(q->b,q->a)),0,1);V u=fabsf(ax.y)>.8f?v(1,0,0):v(0,1,0);V s=norm(cross(ax,u)),w=cross(s,ax);float th=atan2f(dot(pa,s),dot(pa,w));
   d+=q->fold*h*(.5f+.5f*sinf(th*q->nf+sinf(th*2.f+h*3.f)*1.2f))*.9f;}
  return d;}
 case 1:{V l=rot(q->R,sub(p,q->a));V r=q->b;V k=v(l.x/r.x,l.y/r.y,l.z/r.z);float k0=len(k);V m=v(k.x/r.x,k.y/r.y,k.z/r.z);float k1=len(m);d=k0<1e-4f?-fminf(r.x,fminf(r.y,r.z)):k0*(k0-1)/k1;return d;}
 case 2:{V l=rot(q->R,sub(p,q->a));V e=v(fabsf(l.x)-q->b.x+q->r1,fabsf(l.y)-q->b.y+q->r1,fabsf(l.z)-q->b.z+q->r1);V m=v(fmaxf(e.x,0),fmaxf(e.y,0),fmaxf(e.z,0));return len(m)+fminf(fmaxf(e.x,fmaxf(e.y,e.z)),0)-q->r1;}
 case 3:{V l=rot(q->R,sub(p,q->a));float x=sqrtf(l.x*l.x+l.z*l.z)-q->r1;return sqrtf(x*x+l.y*l.y)-q->r2;}
 case 4:return dot(sub(p,q->a),q->b);
 case 5:{V l=rot(q->R,sub(p,q->a));float x=sqrtf(l.x*l.x+l.z*l.z)-q->r1,y=fabsf(l.y)-q->r2;return fminf(fmaxf(x,y),0)+sqrtf(fmaxf(x,0)*fmaxf(x,0)+fmaxf(y,0)*fmaxf(y,0))-.004f;}
 case 6:{/* wall slab facing +z or any (box) with an arch hole: a centre, b half size, r1 half width of hole, r2 height of straight part, c.x hole centre offset, c.y bottom */
  V l=rot(q->R,sub(p,q->a));V e=v(fabsf(l.x)-q->b.x,fabsf(l.y)-q->b.y,fabsf(l.z)-q->b.z);V m=v(fmaxf(e.x,0),fmaxf(e.y,0),fmaxf(e.z,0));float bx=len(m)+fminf(fmaxf(e.x,fmaxf(e.y,e.z)),0);
  float x=fabsf(l.x-q->c.x),y=l.y-q->c.y;float h=q->r2,w=q->r1;float dh;
  if(y<h){dh=fmaxf(x-w,-y);}else{/* pointed arch: circle of radius 1.35w centred across */float R=w*1.35f,cx=-(R-w);float dx=x-cx,dy=y-h;dh=sqrtf(dx*dx+dy*dy)-R;}
  return fmaxf(bx,-dh);}
 }
 return 1e9;}
static float map(V p,int*mat,float lim){
 float best=lim;int bm=-1;
 for(int i=0;i<ng;i++){const G*g=&gr[i];float bd=g->br>0?len(sub(p,g->bc))-g->br:-1;if(bd>best)continue;if(bd>.35f){if(bd<best){best=bd;bm=g->mat;}continue;}
  float d=1e9;const P*q=pr+g->first;
  if(g->k<=0){for(int j=0;j<g->n;j++){float e=prim(q+j,p);if(e<d)d=e;}}
  else{float k=g->k;for(int j=0;j<g->n;j++){float e=prim(q+j,p);float h=fmaxf(k-fabsf(d-e),0)/k;d=fminf(d,e)-h*h*k*.25f;}}
  if(d<best){best=d;bm=g->mat;}}
 if(mat)*mat=bm;return best;}
static V nrm(V p){const float e=.0034f;float m=9;V a=v(1,-1,-1),b=v(-1,-1,1),c=v(-1,1,-1),d=v(1,1,1);
 return norm(add(add(mul(a,map(add(p,mul(a,e)),0,m)),mul(b,map(add(p,mul(b,e)),0,m))),add(mul(c,map(add(p,mul(c,e)),0,m)),mul(d,map(add(p,mul(d,e)),0,m)))));}
static float shadow(V o,V d,float k){float r=1,t=.02f;for(int i=0;i<48&&t<9;i++){float h=map(add(o,mul(d,t)),0,1);if(h<.0008f)return 0;r=fminf(r,k*h/t);t+=cl(h,.015f,.35f);}r=cl(r,0,1);return r*r*(3-2*r);}
static float ao(V p,V n){float o=0,s=1;for(int i=1;i<=5;i++){float h=.012f+.07f*i*.8f;float d=map(add(p,mul(n,h)),0,1);o+=(h-d)*s;s*=.72f;}return cl(1-1.55f*o,0,1);}
static float hash(float x,float y){unsigned a=(unsigned)(int)x*374761393u+(unsigned)(int)y*668265263u;a=(a^(a>>13))*1274126177u;a^=a>>16;return(a&0xffffff)/16777216.f;}
static float noise(float x,float y){float ix=floorf(x),iy=floorf(y),fx=x-ix,fy=y-iy;fx=fx*fx*(3-2*fx);fy=fy*fy*(3-2*fy);return mixf(mixf(hash(ix,iy),hash(ix+1,iy),fx),mixf(hash(ix,iy+1),hash(ix+1,iy+1),fx),fy);}
static float fbm(float x,float y){return .5f*noise(x,y)+.25f*noise(2*x+7,2*y)+.125f*noise(4*x,4*y+3)+.0625f*noise(8*x,8*y);}
static float star8(float x,float y,float s){x=x/s;y=y/s;x-=floorf(x)+.5f;y-=floorf(y)+.5f;float a=fmaxf(fabsf(x),fabsf(y)),b=(fabsf(x)+fabsf(y))*.7071f;return fminf(a,b);}
static V tex(const M*m,V p,V n){
 float s=m->ts;V c=m->col;
 switch(m->tex){
 case 1:{/* prayer rug: x along, z across, centre at 0 : border and mihrab */
  float x=p.x/s,z=p.z;float ex=.62f-fabsf(x),ez=.36f-fabsf(z);float e=fminf(ex,ez);
  V gold=v(.83f,.62f,.27f);
  if(e<.018f)c=gold;else if(e<.085f){float a=star8(x+9,z+9,.067f);c=a<.27f&&a>.2f?gold:mix(m->col2,m->col,.15f);}else if(e<.1f)c=gold;
  else{float w=.2f,h=.18f;float X=fabsf(z),Y=x;float d=Y<h?X-w:sqrtf((X+.07f)*(X+.07f)+(Y-h)*(Y-h))-.27f;if(fabsf(d)<.009f)c=gold;else if(d<0){float a=star8(x+9,z+9,.1f);c=a<.2f?mix(m->col,gold,.28f):m->col;}else{float a=star8(x+9,z+9,.06f);c=a<.22f?mix(m->col2,gold,.35f):m->col2;}}
  float nn=noise(p.x*83.1f+p.z*21.7f,p.z*91.3f-p.x*13.1f);return mul(c,.86f+.24f*nn);}
 case 2:{/* carved wall */float a=star8((fabsf(n.x)>.7f?p.z:p.x)+20,p.y+20,s);float e=sst(.36f,.385f,a)*(1-sst(.40f,.425f,a));float f=sst(.18f,.2f,a)*(1-sst(.215f,.235f,a));c=mix(c,m->col2,.55f*e+.4f*f);return mul(c,.95f+.1f*fbm(p.x*6,p.y*6));}
 case 3:{/* wood */float g=fbm(p.x*2.f+fbm(p.y*3,p.z*3),p.y*26+p.z*26);return mix(c,m->col2,cl(g*1.1f,0,1));}
 case 4:{/* floor carpet, rows */float r=p.x/s;r-=floorf(r);float nn=noise(p.x*61.3f+p.z*17.1f,p.z*67.7f-p.x*9.3f);c=(r<.035f||(r>.07f&&r<.085f))?m->col2:c;return mul(c,.84f+.28f*nn);}
 case 5:return c;
 case 6:{/* sky through a window: y gradient */float t=cl((p.y-m->ts)/2.2f,0,1);V k=mix(m->col,m->col2,t);float cl0=sst(.42f,.62f,fbm(p.x*1.1f+3,p.y*2.6f));return mix(k,v(1,.95f,.88f),cl0*.5f);}
 case 7:{/* night sky */float t=cl((p.y-m->ts)/2.2f,0,1);V k=mix(m->col,m->col2,t);float h=hash(floorf(p.x*38),floorf(p.y*38));if(h>.985f)k=add(k,v(.8f,.8f,.7f));return k;}
 case 8:{/* stripes / quilt */float a=star8(p.x+20,p.z+20+p.y,s);return mix(c,m->col2,sst(.3f,.34f,a)*(1-sst(.38f,.42f,a))*.7f);}
 case 9:{/* small flowers on cloth */float X=(p.x*.8f+p.z*.6f)/s,Y=p.y/s;float ix=floorf(X),iy=floorf(Y);float ox=.3f+.4f*hash(ix,iy),oy=.3f+.4f*hash(iy,ix);float dx=X-ix-ox,dy=Y-iy-oy;float r=sqrtf(dx*dx+dy*dy),th=atan2f(dy,dx);float f=.13f+.06f*cosf(5*th);return r<.05f?v(.95f,.8f,.4f):r<f?m->col2:c;}
 case 10:{/* tiles */float a=(p.x)/s,b=(p.z)/s;a-=floorf(a);b-=floorf(b);float e=fminf(fminf(a,1-a),fminf(b,1-b));return e<.02f?m->col2:mul(c,.95f+.1f*fbm(p.x*5,p.z*5));}
 }
 return c;}
static V shade(V ro,V rd){
 float t=.05f;int m=-1;float T=30;
 int hit=0;for(int i=0;i<230;i++){V p=add(ro,mul(rd,t));float d=map(p,&m,4);if(d<.00012f*t+.0001f){hit=1;break;}t+=d*.86f;if(t>T)break;}
 if(!hit)return fogC;
 V p=add(ro,mul(rd,t));map(p,&m,4);if(m<0)return fogC;const M*M0=&mt[m];V n=nrm(p);
 V base=tex(M0,p,n);
 if(M0->emit>0)return mul(base,M0->emit);
 float a=ao(p,n);float nd=dot(n,sun);float sh=nd>0?shadow(add(p,mul(n,.004f)),sun,14):0;
 float wrap=M0->tex==5||M0->tex==9?.18f:M0->spec<0?.35f:0;float dif=cl((nd+wrap)/(1+wrap),0,1)*mixf(sh,1,wrap*.4f);
 V hv=norm(sub(sun,rd));float sp=powf(cl(dot(n,hv),0,1),mixf(90,8,M0->rough))*fabsf(M0->spec)*sh;
 float up=.5f+.5f*n.y;V amb=mul(mix(gndC,skyC,up),ambI*a);
 V lin=add(mul(sunC,sunI*dif),amb);
 float fr=powf(cl(1+dot(n,rd),0,1),3);lin=add(lin,mul(skyC,fr*rimI*a));
 for(int i=0;i<nl;i++){V d=sub(lt[i].p,p);float l=len(d);V u=mul(d,1/l);float k=cl(dot(n,u)*.85f+.15f,0,1)/(1+l*l/(lt[i].r*lt[i].r));lin=add(lin,mul(lt[i].c,k*(.35f+.65f*a)));sp+=powf(cl(dot(n,norm(sub(u,rd))),0,1),40)*fabsf(M0->spec)*k*.6f;}
 V c=add(mulv(base,lin),mul(v(1,.94f,.82f),sp));
 if(fogD>0)c=mix(c,fogC,1-expf(-t*t*fogD));
 return c;}
static float *buf;static int nextRow;static pthread_mutex_t mu=PTHREAD_MUTEX_INITIALIZER;static V cu,cv,cw;
static int X0=0,Y0=0,X1=0,Y1=0;
static void*work(void*_){for(;;){pthread_mutex_lock(&mu);int y=nextRow++;pthread_mutex_unlock(&mu);if(y>=Y1)break;
 float F=1.f/tanf(fov*.5f*3.14159f/180);
 for(int x=X0;x<X1;x++){V c=v(0,0,0);for(int s=0;s<AA*AA;s++){float px=(2*(x+(s%AA+.5f)/AA)-W)/H,py=(H-2*(y+(s/AA+.5f)/AA))/H;V rd=norm(add(add(mul(cu,px),mul(cv,py)),mul(cw,F)));V k=shade(eye,rd);k.x=k.x/(1+k.x*.18f);k.y=k.y/(1+k.y*.18f);k.z=k.z/(1+k.z*.18f);c=add(c,k);}
  float*o=buf+3*(y*W+x);float q=1.f/(AA*AA);o[0]=c.x*q;o[1]=c.y*q;o[2]=c.z*q;}}
 return 0;}
static float aces(float x){x*=.92f;return cl((x*(2.51f*x+.03f))/(x*(2.43f*x+.59f)+.14f),0,1);}
static void eul(float*R,float ax,float ay,float az){float a=ax*.0174533f,b=ay*.0174533f,c=az*.0174533f;float ca=cosf(a),sa=sinf(a),cb=cosf(b),sb=sinf(b),cc=cosf(c),sc=sinf(c);
 /* world from local = Ry*Rx*Rz ; store transpose */
 float m[9]={cb*cc+sb*sa*sc,-cb*sc+sb*sa*cc,sb*ca, ca*sc,ca*cc,-sa, -sb*cc+cb*sa*sc,sb*sc+cb*sa*cc,cb*ca};
 for(int i=0;i<3;i++)for(int j=0;j<3;j++)R[i*3+j]=m[j*3+i];}
int main(int ac,char**av){
 char line[1024];FILE*f=ac>1?fopen(av[1],"r"):stdin;const char*out=ac>2?av[2]:"out.rgb";
 while(fgets(line,1024,f)){char k[16];int o;if(sscanf(line,"%15s%n",k,&o)!=1||k[0]=='#')continue;char*s=line+o;float q[24]={0};int n=0;char*e;for(;n<24;n++){q[n]=strtof(s,&e);if(e==s)break;s=e;}
  if(!strcmp(k,"size")){W=q[0];H=q[1];AA=q[2];X1=W;Y1=H;}else if(!strcmp(k,"crop")){X0=q[0];Y0=q[1];X1=q[2];Y1=q[3];}
  else if(!strcmp(k,"cam")){eye=v(q[0],q[1],q[2]);look=v(q[3],q[4],q[5]);fov=q[6];}
  else if(!strcmp(k,"sun")){sun=norm(v(q[0],q[1],q[2]));sunC=v(q[3],q[4],q[5]);sunI=q[6];}
  else if(!strcmp(k,"amb")){skyC=v(q[0],q[1],q[2]);gndC=v(q[3],q[4],q[5]);ambI=q[6];rimI=q[7];}
  else if(!strcmp(k,"fog")){fogC=v(q[0],q[1],q[2]);fogD=q[3];}
  else if(!strcmp(k,"light")){lt[nl].p=v(q[0],q[1],q[2]);lt[nl].c=v(q[3],q[4],q[5]);lt[nl++].r=q[6];}
  else if(!strcmp(k,"mat")){M*m=&mt[nm++];m->col=v(q[0],q[1],q[2]);m->spec=q[3];m->rough=q[4];m->emit=q[5];m->tex=q[6];m->col2=v(q[7],q[8],q[9]);m->ts=q[10];}
  else if(!strcmp(k,"g")){G*g=&gr[ng++];g->mat=q[0];g->k=q[1];g->first=np;g->n=0;}
  else{P*p=&pr[np++];G*g=&gr[ng-1];g->n++;memset(p,0,sizeof*p);eul(p->R,0,0,0);float r=0;V c;
   if(!strcmp(k,"cone")){p->t=0;p->a=v(q[0],q[1],q[2]);p->b=v(q[3],q[4],q[5]);if(len(sub(p->a,p->b))<1e-4f)p->b.y+=1e-3f;p->r1=q[6];p->r2=q[7];p->fold=q[8];p->nf=q[9];c=mul(add(p->a,p->b),.5f);r=len(sub(p->a,p->b))*.5f+fmaxf(p->r1,p->r2);}
   else if(!strcmp(k,"ell")){p->t=1;p->a=v(q[0],q[1],q[2]);p->b=v(q[3],q[4],q[5]);eul(p->R,q[6],q[7],q[8]);c=p->a;r=fmaxf(q[3],fmaxf(q[4],q[5]));}
   else if(!strcmp(k,"box")){p->t=2;p->a=v(q[0],q[1],q[2]);p->b=v(q[3],q[4],q[5]);p->r1=q[6];eul(p->R,q[7],q[8],q[9]);c=p->a;r=len(p->b);}
   else if(!strcmp(k,"tor")){p->t=3;p->a=v(q[0],q[1],q[2]);p->r1=q[3];p->r2=q[4];eul(p->R,q[5],q[6],q[7]);c=p->a;r=q[3]+q[4];}
   else if(!strcmp(k,"plane")){p->t=4;p->a=v(q[0],q[1],q[2]);p->b=norm(v(q[3],q[4],q[5]));c=p->a;r=-1;}
   else if(!strcmp(k,"cyl")){p->t=5;p->a=v(q[0],q[1],q[2]);p->r1=q[3];p->r2=q[4];eul(p->R,q[5],q[6],q[7]);c=p->a;r=sqrtf(q[3]*q[3]+q[4]*q[4])+.01f;}
   else if(!strcmp(k,"arch")){p->t=6;p->a=v(q[0],q[1],q[2]);p->b=v(q[3],q[4],q[5]);p->r1=q[6];p->r2=q[7];p->c=v(q[8],q[9],0);eul(p->R,q[10],q[11],q[12]);c=p->a;r=len(p->b);}
   else{fprintf(stderr,"? %s\n",k);return 1;}
   p->bc=c;p->br=r;}}
 for(int i=0;i<ng;i++){G*g=&gr[i];V lo=v(1e9,1e9,1e9),hi=v(-1e9,-1e9,-1e9);int inf=0;for(int j=0;j<g->n;j++){P*p=&pr[g->first+j];if(p->br<0){inf=1;break;}lo.x=fminf(lo.x,p->bc.x);lo.y=fminf(lo.y,p->bc.y);lo.z=fminf(lo.z,p->bc.z);hi.x=fmaxf(hi.x,p->bc.x);hi.y=fmaxf(hi.y,p->bc.y);hi.z=fmaxf(hi.z,p->bc.z);}
  if(inf){g->br=-1;continue;}g->bc=mul(add(lo,hi),.5f);g->br=0;for(int j=0;j<g->n;j++){P*p=&pr[g->first+j];g->br=fmaxf(g->br,len(sub(p->bc,g->bc))+p->br);}g->br+=.02f;}
 cw=norm(sub(look,eye));cu=norm(cross(cw,v(0,1,0)));cv=cross(cu,cw);
 buf=calloc(W*H*3,4);nextRow=Y0;pthread_t t[2];for(int i=0;i<2;i++)pthread_create(&t[i],0,work,0);for(int i=0;i<2;i++)pthread_join(t[i],0);
 unsigned char*o=malloc(W*H*3);for(int i=0;i<W*H*3;i++)o[i]=(unsigned char)(powf(aces(buf[i]),1/2.2f)*255+.5f);
 FILE*w=fopen(out,"wb");fwrite(o,1,W*H*3,w);fclose(w);return 0;}
