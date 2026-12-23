// 歓声の合成: 大勢の声(声帯波→フォルマント)+息+拍手+指笛
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#define SR 44100
static double U(double a,double b){return a+(b-a)*(rand()/(double)RAND_MAX);}
typedef struct{double a1,a2,g,y1,y2,x1,x2;}Rz;
static void setr(Rz*r,double f,double bw){double R=exp(-M_PI*bw/SR);r->a1=2*R*cos(2*M_PI*f/SR);r->a2=-R*R;r->g=(1-R*R)*.5;}
static double run(Rz*r,double x){double y=r->g*(x-r->x2)+r->a1*r->y1+r->a2*r->y2;r->x2=r->x1;r->x1=x;r->y2=r->y1;r->y1=y;return y;}
static double ip(const double*t,const double*v,int n,double x){if(x<=t[0])return v[0];for(int i=1;i<n;i++)if(x<t[i]){double k=(x-t[i-1])/(t[i]-t[i-1]);k=k*k*(3-2*k);return v[i-1]+(v[i]-v[i-1])*k;}return v[n-1];}
int main(int c,char**v){int mode=atoi(v[1]);double len=atof(v[2]);int nv=atoi(v[3]);srand(7+mode);int N=len*SR;float*o=calloc(N*2,sizeof(float));
 for(int k=0;k<nv;k++){int fem=k%5>=3;double st=mode==1?fabs(U(-.05,.05))+.01:U(0,.16)+(U(0,1)<.25?U(0,.35):0),dur=mode==1?U(.5,.85):mode==2?U(1.8,len-1.2):U(1.2,len-.8);
  double p0=fem?U(290,440):U(165,285),sc=fem?U(1.08,1.22):U(.94,1.06),pan=U(.12,.88),dist=pow(U(.25,1),1.5),ph=U(0,1),jit=0,vr=U(4,6.5),vd=U(.004,.018),br=U(.08,.3),nn=0,lp=0,tilt=U(.45,.85);
  int open=mode==1?0:U(0,1)<.72;double rep=mode==2&&U(0,1)<.4?U(.7,1.3):0;Rz r[4]={0};int s0=st*SR,L=dur*SR;double PL=pan<.5?1:cos((pan-.5)*M_PI),PR=pan>.5?1:cos((.5-pan)*M_PI);int dl=(pan-.5)*24;
  double ta[]={0,.12,.35,1},pa[]={.78,1.02,1.12,.8};if(mode==1){pa[0]=.86;pa[1]=1.12;pa[2]=1.02;pa[3]=.66;}
  for(int i=0;i<L;i++){double t=i/(double)SR,x=t/dur,xx=rep?fmod(t,rep)/rep:x,pit=p0*ip(ta,pa,4,xx);
   if(i%64==0){double w=ip((double[]){0,.09,.2},(double[]){0,.55,1},3,rep?fmod(t,rep):t);double F1,F2,F3;if(open){F1=330+w*470;F2=760+w*(560);F3=2350+w*250;}else{F1=mode==1?430+90*w-120*x:460;F2=mode==1?820+60*w:860;F3=2450;}
    setr(r,F1*sc,110);setr(r+1,F2*sc,140);setr(r+2,F3*sc,220);setr(r+3,3500*sc,320);jit+=U(-.006,.006)-jit*.05;}
   ph+=pit*(1+jit+vd*sin(2*M_PI*vr*t))/SR;if(ph>=1)ph-=1;double dt=pit/SR,s=2*ph-1;if(ph<dt){double q=ph/dt;s-=q+q-q*q-1;}else if(ph>1-dt){double q=(ph-1)/dt;s-=q*q+q+q+1;}
   lp+=(s-lp)*tilt;nn=U(-1,1);double e=lp+nn*br,y=run(r,e)+1.15*run(r+1,e)+.95*run(r+2,e)+.6*run(r+3,e);
   double a=ip((double[]){0,.07,.3,.62,1},mode==1?(double[]){0,1,.85,.45,0}:(double[]){0,.8,1,.7,0},5,mode==1?x:fmin(1,x));a*=fmin(1,t/.03);if(rep)a*=ip((double[]){0,.08,.75,1},(double[]){.05,1,.8,.05},4,xx);
   y=tanh(y*3)*a*dist;int j=s0+i;if(j>=0&&j<N)o[2*j]+=y*PL;int j2=j+dl;if(j2>=0&&j2<N)o[2*j2+1]+=y*PR;}}
 if(mode!=1){// 拍手
  int cl=mode==2?46:16;double e0=mode==2?.25:.5;for(int k=0;k<cl;k++){double rt=U(3.6,5.6),pan=U(.1,.9),d=pow(U(.3,1),1.5)*(mode==2?2.6:1.6),f=U(900,1900);for(double t=e0+U(0,.5);t<len-.5;t+=(1+U(-.07,.07))/rt){Rz a={0},b={0};setr(&a,f*U(.93,1.07),420);setr(&b,f*2.2,900);double en=fmin(1,(t-e0)*2)*fmin(1,(len-.5-t)/1.4)*d;int s=t*SR;for(int i=0;i<SR*.03&&s+i<N;i++){double n=U(-1,1)*exp(-i/(SR*.0045)),y=(run(&a,n)*2+run(&b,n)*1.4)*en;o[2*(s+i)]+=y*(1-pan);o[2*(s+i)+1]+=y*pan;}}}
  int wh=mode==2?4:1;for(int k=0;k<wh;k++){double t0=mode==2?.5+k*U(.8,1.05):.75,d=U(.45,.65),ph=0,pan=U(.2,.8),f=U(2100,2700);for(int i=0;i<d*SR;i++){double x=i/(d*SR),fr=f*ip((double[]){0,.3,.5,1},(double[]){.75,1.12,.86,1.35},4,x);ph+=fr/SR;double y=sin(2*M_PI*ph)*sin(M_PI*x)*.5;int s=t0*SR+i;if(s<N){o[2*s]+=y*(1-pan);o[2*s+1]+=y*pan;}}}}
 fwrite(o,4,N*2,stdout);return 0;}
