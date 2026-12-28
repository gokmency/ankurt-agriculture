// Yükseklik verisinden manzara çizer. Kullanım: r grid(.f32/.json değerleri) sahne dosyası
#include <stdio.h>
#include <stdlib.h>
#include <string.h>
#include <math.h>
#include <omp.h>
typedef struct{double x,y,z;}V; typedef double D;
static V v(D x,D y,D z){V a={x,y,z};return a;} static V add(V a,V b){return v(a.x+b.x,a.y+b.y,a.z+b.z);} static V mul(V a,D s){return v(a.x*s,a.y*s,a.z*s);} static V mix(V a,V b,D t){return add(mul(a,1-t),mul(b,t));} static V had(V a,V b){return v(a.x*b.x,a.y*b.y,a.z*b.z);}
static D dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;} static V norm(V a){return mul(a,1/sqrt(dot(a,a)));} static V cross(V a,V b){return v(a.y*b.z-a.z*b.y,a.z*b.x-a.x*b.z,a.x*b.y-a.y*b.x);}
static D cl(D x,D a,D b){return x<a?a:x>b?b:x;} static D ss(D a,D b,D x){D t=cl((x-a)/(b-a),0,1);return t*t*(3-2*t);}
static float*G,*AO;static int gw,gh;static D mpp,ex=1.4,zmax;
static inline D hp(int x,int y){x=x<0?0:x>=gw?gw-1:x;y=y<0?0:y>=gh?gh-1:y;D h=G[y*gw+x];return h>0?h:0;}
static inline D H(D X,D Y){D x=X/mpp,y=-Y/mpp;if(x<0||y<0||x>gw-2||y>gh-2)return 0;int i=(int)x,j=(int)y;D fx=x-i,fy=y-j;const float*p=G+j*gw+i;D a=p[0],b=p[1],c=p[gw],d=p[gw+1];D h=(a*(1-fx)+b*fx)*(1-fy)+(c*(1-fx)+d*fx)*fy;return (h>0?h:0)*ex;}
static inline D A(D X,D Y){D x=X/mpp,y=-Y/mpp;if(x<0||y<0||x>gw-2||y>gh-2)return 1;int i=(int)x,j=(int)y;D fx=x-i,fy=y-j;const float*p=AO+j*gw+i;return(p[0]*(1-fx)+p[1]*fx)*(1-fy)+(p[gw]*(1-fx)+p[gw+1]*fx)*fy;}
static V N(D X,D Y,D e){return norm(v(H(X-e,Y)-H(X+e,Y),H(X,Y-e)-H(X,Y+e),2*e));}
static D march(V o,V d,D tmax,D k){D t=0;if(o.z>zmax){if(d.z>=0)return-1;t=(zmax-o.z)/d.z;}D pt=t,pd=1e9;
 while(t<tmax){V p=add(o,mul(d,t));if(d.z>0&&p.z>zmax)return-1;D hh=p.z-H(p.x,p.y);if(hh<=0){D a=pt,b=t;for(int i=0;i<18;i++){D m=(a+b)/2;V q=add(o,mul(d,m));if(q.z-H(q.x,q.y)<=0)b=m;else a=m;}return b;}
  pt=t;pd=hh;D s=hh*0.35;D mn=mpp*0.35+t*k;if(s<mn)s=mn;if(s>mpp*40)s=mpp*40;t+=s;}return-1;}
static D shadow(V p,V s){ if(s.z<=-0.02)return 0; D res=1,t=mpp*1.2;V q; for(int i=0;i<900;i++){q=add(p,mul(s,t));if(q.z>zmax)break;D hh=q.z-H(q.x,q.y);if(hh<0)return 0;D r=hh/t*46;if(r<res)res=r;D st=hh*0.4;if(st<mpp*0.5)st=mpp*0.5;t+=st;if(t>90000)break;}return ss(0,1,res);}
static double hash(int x,int y){unsigned n=x*374761393u+y*668265263u;n=(n^(n>>13))*1274126177u;return((n^(n>>16))&0xffff)/65535.0;}
static D noise(D x,D y){int i=floor(x),j=floor(y);D a=x-i,b=y-j;a=a*a*(3-2*a);b=b*b*(3-2*b);return(hash(i,j)*(1-a)+hash(i+1,j)*a)*(1-b)+(hash(i,j+1)*(1-a)+hash(i+1,j+1)*a)*b;}
static V SUNC,SKYT,SKYH,HAZE,GLOW;static V S;static D bump=260;static D sunE,hazeL,snowLine;static int style;
static V sky(V d){D e=d.z;V c=mix(SKYH,SKYT,pow(cl(e*1.9,0,1),0.62));D m=cl(dot(d,S),0,1);c=add(c,mul(GLOW,0.30*pow(m,5)+0.9*pow(m,70)+1.2*pow(m,900)));{D q=ss(0.999962,0.999974,m);if(!getenv("NODISK"))c=add(c,mul(add(SUNC,v(1.5,1,.5)),q*3));};return c;}
static __thread unsigned RS=1;static D rnd(){RS^=RS<<13;RS^=RS>>17;RS^=RS<<5;return(RS&0xffffff)/16777215.0-.5;}
static D fbm(D x,D y){return noise(x,y)*.45+noise(x*2.17+5,y*2.17)*.27+noise(x*4.7,y*4.7+3)*.17+noise(x*10.1,y*10.1)*.11;}
static V shade(V o,V d,D far){D t=march(o,d,far,0.00055);D ts=d.z<0?-o.z/d.z:-1;int sea=0;if(t<0||(ts>0&&ts<t)){t=ts;sea=1;}
 if(t<0||t>far)return sky(v(d.x,d.y,d.z<0?0:d.z)); V p=add(o,mul(d,t));V c;D h=H(p.x,p.y)/ex; if(!sea&&h<=0.6)sea=1;
 if(sea){D w=t*0.00002;V n=norm(v((noise(p.x/210+31,p.y/160)-.5)*0.035/(1+w*4)+(noise(p.x/60,p.y/47)-.5)*0.02/(1+w*9),(noise(p.x/190,p.y/230+9)-.5)*0.035/(1+w*4),1));n=norm(add(n,v(rnd()*0.05,rnd()*0.05,0)));
  V r=add(d,mul(n,-2*dot(d,n)));r.z=fabs(r.z);r=norm(r);D f=0.03+0.97*pow(1-cl(-dot(d,n),0,1),5);f*=0.62;V deep=style==1?v(0.012,0.035,0.05):v(0.010,0.045,0.062);D day=cl(S.z*2.2+0.12,0.03,1);V rs=sky(r);D m=march(add(p,v(0,0,2)),r,60000,0.004);if(m>0)rs=mix(rs,mul(HAZE,0.35),0.75);
  c=add(mul(deep,day*1.5),mul(rs,f));D sp=pow(cl(dot(r,S),0,1),240)*shadow(add(p,v(0,0,3)),S);c=add(c,mul(SUNC,sp*0.9));
 }else{D e=mpp*0.75+t*0.0005;V n=N(p.x,p.y,e);D sl=n.z;{D q=bump,a0=fbm(p.x/q,p.y/q),b1=(fbm(p.x/q+.12,p.y/q)-a0)*8,b2=(fbm(p.x/q,p.y/q+.12)-a0)*8,k=.16*cl(1-t/60000,0.15,1);n=norm(add(n,v(-b1*k,-b2*k,0)));}D nz=fbm(p.x/700,p.y/700),nf=fbm(p.x/90,p.y/90);
  V rock=v(0.43,0.395,0.35),pine=v(0.115,0.155,0.095),scrub=v(0.30,0.29,0.19),plain=v(0.36,0.36,0.25);
  if(style==1){rock=v(0.60,0.57,0.53);pine=v(0.44,0.43,0.38);scrub=v(0.52,0.49,0.44);plain=v(0.56,0.53,0.47);}
  D fo=ss(0.46,0.74,sl+nf*.12-.06)*(1-ss(1500,2050,h+nz*500))*ss(1,14,h);V al=mix(rock,mix(scrub,pine,ss(0.22,0.52,nz*.75+nf*.25)),cl(fo*1.0,0,1));al=mix(al,plain,(1-ss(40,200,h))*ss(0.970,0.996,sl)*0.8);
  al=mul(al,0.80+0.40*nf);D sn=ss(snowLine,snowLine+420,h+nz*260)*ss(0.50,0.74,sl);al=mix(al,v(0.86,0.88,0.92),sn);
  D ao=A(p.x,p.y);D sh=shadow(add(p,add(mul(n,mpp*0.25),v(0,0,1.5))),S);D nl=cl(dot(n,S),0,1);
  V amb=mul(add(mul(SKYT,0.55),mul(SKYH,0.16)),ao*(0.55+0.45*n.z));V b=mul(HAZE,0.05*(1-ao)+0.015);D back=cl(dot(n,norm(v(-S.x,-S.y,0.25))),0,1)*0.06;
  c=had(al,add(add(mul(SUNC,nl*sh*1.0),amb),add(b,mul(SUNC,back*cl(S.z*2,0,1)))));
 }
 D hh=exp(-(p.z/ex)/1500);D fg=1-exp(-pow(t/hazeL,1.35)*(0.35+0.65*hh));D m=cl(dot(d,S),0,1);V hz=add(HAZE,mul(GLOW,0.28*pow(m,5)));return mix(c,hz,cl(fg,0,1));}
static D EXPO=1;static D tm(D x){x*=EXPO;D y=(x*(2.51*x+0.03))/(x*(2.43*x+0.59)+0.14);y=cl(y,0,1);return y<=0.0031308?12.92*y:1.055*pow(y,1/2.4)-0.055;}
static V kf(const D(*t)[4],int n,D e){int i=0;while(i<n-2&&e>t[i+1][0])i++;D f=cl((e-t[i][0])/(t[i+1][0]-t[i][0]),0,1);return mix(v(t[i][1],t[i][2],t[i][3]),v(t[i+1][1],t[i+1][2],t[i+1][3]),f);}
int main(int c,char**a){ // r grid gw gh mpp  out W H aa  ox oy oz  tx ty tz fov(deg yatay) shx shy  az el  ex haze snow style  [pts dosyası]
 int i=1;char*gf=a[i++];gw=atoi(a[i++]);gh=atoi(a[i++]);mpp=atof(a[i++]);char*out=a[i++];int W=atoi(a[i++]),Hh=atoi(a[i++]),aa=atoi(a[i++]);
 V o;o.x=atof(a[i++]);o.y=atof(a[i++]);o.z=atof(a[i++]);V T;T.x=atof(a[i++]);T.y=atof(a[i++]);T.z=atof(a[i++]);D fov=atof(a[i++])*M_PI/180;D shx=atof(a[i++]),shy=atof(a[i++]);
 D az=atof(a[i++])*M_PI/180,el=atof(a[i++]);ex=atof(a[i++]);hazeL=atof(a[i++]);snowLine=atof(a[i++]);style=atoi(a[i++]);char*pts=i<c?a[i++]:0;
 G=malloc(4L*gw*gh);AO=malloc(4L*gw*gh);FILE*f=fopen(gf,"rb");if(fread(G,4,(long)gw*gh,f)!=(size_t)gw*gh)return 1;fclose(f);
 {long NN=(long)gw*gh;int*lab=calloc(NN,4);long*st=malloc(8L*NN);int id=0;for(long k=0;k<NN;k++){if(G[k]>0||lab[k])continue;id++;long sp=0,n=0;st[sp++]=k;lab[k]=id;while(n<sp){long c0=st[n++];int X=c0%gw;long q[4]={X>0?c0-1:-1,X<gw-1?c0+1:-1,c0-gw,c0+gw};for(int z=0;z<4;z++)if(q[z]>=0&&q[z]<NN&&!lab[q[z]]&&G[q[z]]<=0){lab[q[z]]=id;st[sp++]=q[z];}}if(sp<6000)for(long z=0;z<sp;z++)G[st[z]]=1.2;}free(lab);free(st);for(long k=0;k<NN;k++)if(G[k]>0&&G[k]<1.2)G[k]=1.2;}
 for(long k=0;k<(long)gw*gh;k++)if(G[k]*ex>zmax)zmax=G[k]*ex;zmax+=5;
 bump=mpp*9;
 // gökyüzü görüş oranı
 char an[600];snprintf(an,600,"%s.ao%.0f",gf,ex*100);f=fopen(an,"rb");if(f){if(fread(AO,4,(long)gw*gh,f)!=(size_t)gw*gh)return 1;fclose(f);}else{
 #pragma omp parallel for schedule(dynamic,8)
 for(int y=0;y<gh;y++)for(int x=0;x<gw;x++){D h0=hp(x,y)*ex,s=0;for(int k=0;k<12;k++){D an=k*M_PI/6+0.2,cx=cos(an),cy=sin(an),m=0;for(D r=1.5;r<70;r*=1.35){D hh=(hp(x+(int)round(cx*r),y+(int)round(cy*r))*ex-h0)/(r*mpp);if(hh>m)m=hh;}s+=1-m/sqrt(1+m*m);}AO[y*gw+x]=s/12;}
 f=fopen(an,"wb");fwrite(AO,4,(long)gw*gh,f);fclose(f);}
 D er=el*M_PI/180;S=v(sin(az)*cos(er),cos(az)*cos(er),sin(er));sunE=el;
 static const D sun[][4]={{-6,0,0,0},{-1.2,0,0,0},{0.5,1.5,.42,.16},{4,2.7,1.25,.58},{12,3.2,2.2,1.4},{30,3.4,2.9,2.3},{60,3.5,3.1,2.6}};
 static const D st[][4]={{-9,.008,.016,.045},{-5,.022,.042,.115},{-1,.055,.095,.23},{4,.075,.155,.36},{14,.085,.21,.47},{50,.075,.215,.52}};
 static const D shh[][4]={{-9,.022,.032,.07},{-5,.10,.095,.17},{-1,.40,.22,.20},{4,.56,.40,.33},{14,.46,.52,.56},{50,.40,.54,.66}};
 static const D gl[][4]={{-9,0,0,0},{-5,.18,.06,.03},{-1,.85,.28,.09},{4,1.0,.45,.16},{14,.55,.40,.22},{50,.2,.18,.14}};
 SUNC=kf(sun,7,el);SKYT=kf(st,6,el);SKYH=kf(shh,6,el);GLOW=kf(gl,6,el);HAZE=mix(SKYH,SKYT,0.32);static const D xp[][4]={{-9,1.5,0,0},{-5,1.15,0,0},{-1,.9,0,0},{4,.84,0,0},{12,.60,0,0},{30,.44,0,0},{60,.40,0,0}};EXPO=kf(xp,7,el).x*(getenv("EXPO")?atof(getenv("EXPO")):1);
 V fw=norm(add(T,mul(o,-1))),rt=norm(cross(fw,v(0,0,1))),up=cross(rt,fw);D tw=tan(fov/2);D as=(D)Hh/W;
 if(pts){FILE*q=fopen(pts,"r");char id[100];D x,y,z;while(fscanf(q,"%99s %lf %lf %lf",id,&x,&y,&z)==4){V p=v(x,y,H(x,y)+z);V r=add(p,mul(o,-1));D dz=dot(r,fw);D L=sqrt(dot(r,r));V d=mul(r,1/L);D t=march(o,d,L*1.2,0.0004);int vis=dz>0&&(t<0||t>L-mpp*2.2-L*0.004);D sx=(dot(r,rt)/dz/tw+1)/2+shx,sy=(1-dot(r,up)/dz/tw/as)/2+shy;printf("%s %.5f %.5f %d %.0f\n",id,sx,sy,vis,L);}fclose(q);if(!strcmp(out,"-"))return 0;}
 unsigned char*I=malloc(3L*W*Hh);
 if(style==3||style==4){
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){D X=o.x+(T.x-o.x)*(x+.5)/W,Y=o.y+(T.y-o.y)*(y+.5)/Hh;V c=shade(v(X,Y,30000),v(0,0,-1),1e6);c=mul(c,1);long k=(y*(long)W+x)*3;I[k]=tm(c.x)*255+.5;I[k+1]=tm(c.y)*255+.5;I[k+2]=tm(c.z)*255+.5;}
 f=fopen(out,"wb");fprintf(f,"P6\n%d %d\n255\n",W,Hh);fwrite(I,3,(long)W*Hh,f);fclose(f);return 0;}
 if(style==2){D near=1e18,farr=0;float*Tm=malloc(4L*W*Hh);unsigned char*K=calloc((long)W*Hh,1);
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){D fx=(x+.5)/W-shx,fy=(y+.5)/Hh-shy;V d=norm(add(add(fw,mul(rt,(2*fx-1)*tw)),mul(up,(1-2*fy)*tw*as)));D t=march(o,d,230000,0.0005),ts=d.z<0?-o.z/d.z:-1;long k=y*(long)W+x;Tm[k]=0;
  if(t<0||(ts>0&&ts<t)){if(ts>0&&ts<230000){K[k]=1;Tm[k]=ts;}}else{V p=add(o,mul(d,t));Tm[k]=t;V n=N(p.x,p.y,mpp*1.6+t*0.0016);D sh=shadow(add(p,v(n.x*mpp,n.y*mpp,n.z*mpp+3)),S);D l=dot(n,S)*sh;D hh=H(p.x,p.y)/ex;K[k]=hh<=0.8?1:l>0.30?3:2;if(K[k]==3&&hh+ (noise(p.x/300,p.y/300)-.5)*300>snowLine)K[k]=4;}}
 f=fopen(out,"wb");int hd[2]={W,Hh};fwrite(hd,4,2,f);fwrite(K,1,(long)W*Hh,f);fwrite(Tm,4,(long)W*Hh,f);fclose(f);return 0;}
 #pragma omp parallel for schedule(dynamic,4)
 for(int y=0;y<Hh;y++)for(int x=0;x<W;x++){D r=0,g=0,b=0;RS=(unsigned)(hash(x+91,y+17)*65535)*65537u+x*31u+y+1;for(int s=0;s<aa*aa;s++){D fx=(x+((s%aa)+.5)/aa)/W-shx,fy=(y+((s/aa)+.5)/aa)/Hh-shy;V d=norm(add(add(fw,mul(rt,(2*fx-1)*tw)),mul(up,(1-2*fy)*tw*as)));V k=shade(o,d,230000);r+=tm(k.x);g+=tm(k.y);b+=tm(k.z);}
  D n=aa*aa,di=(hash(x,y)-.5)/255.;I[(y*(long)W+x)*3]=cl(r/n+di,0,1)*255+.5;I[(y*(long)W+x)*3+1]=cl(g/n+di,0,1)*255+.5;I[(y*(long)W+x)*3+2]=cl(b/n+di,0,1)*255+.5;}
 f=fopen(out,"wb");fprintf(f,"P6\n%d %d\n255\n",W,Hh);fwrite(I,3,(long)W*Hh,f);fclose(f);return 0;}
