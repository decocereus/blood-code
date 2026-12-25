// How the ride into Blood Mode looks: light, blood, water, wood. What happens and when is in ride/src; what is drawn is ride_show.js.
const NOISE = `
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p,vec2 w){vec2 i=floor(p),f=p-i;f=f*f*f*(f*(f*6.-15.)+10.);
 vec2 a=mod(i,w),b=mod(i+1.,w);return mix(mix(h1(a),h1(vec2(b.x,a.y)),f.x),mix(h1(vec2(a.x,b.y)),h1(b),f.x),f.y);}
float vn(vec2 p,float w){return vn(p,vec2(w));}`
const HEAD = `#version 300 es
precision highp float;precision highp int;`
export const FULL = HEAD + `out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,0,1);}`
// Tiling noise, drawn once: soft fbm, ridges, fibre streaks, grit.
export const BAKE = HEAD + `in vec2 uv;out vec4 o;${NOISE}
void main(){float a=0.,r=0.,s=0.,g=0.,k=.5;for(int i=0;i<6;i++){float w=6.*exp2(float(i));vec2 q=uv*w+float(i)*17.;float n=vn(q,w);a+=n*k;r+=(1.-abs(2.*vn(q+5.,w)-1.))*k;k*=.5;}
 k=.5;for(int i=0;i<4;i++){float w=exp2(float(i));s+=vn(vec2(uv.x*5.*w,uv.y*48.*w)+9.,vec2(5.*w,48.*w))*k;k*=.5;}
 g=vn(uv*256.,256.)*.6+vn(uv*128.+3.,128.)*.4;o=vec4(a,r,s,g);}`
export const BOLT_V = HEAD + `layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform vec4 Z;out vec2 p;flat out vec4 A;flat out vec2 H;
void main(){vec2 d=b.xy-a.xy;float l=length(d);d=l>.01?d/l:vec2(1,0);vec2 n=vec2(-d.y,d.x),q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;float m=46.*sqrt(a.z);
 p=(q.x<0.?a.xy-d*m:b.xy+d*m)+n*q.y*m;A=vec4(a.xy,b.xy);H=vec2(a.z*Z.x*step(a.w,Z.y),m);gl_Position=H.x<.004?vec4(3,3,3,1):vec4(p/vec2(720.,-450.)+vec2(-1,1),0,1);}`
export const BOLT_F = HEAD + `in vec2 p;flat in vec4 A;flat in vec2 H;out vec4 o;
void main(){vec2 d=A.zw-A.xy;float t=clamp(dot(p-A.xy,d)/max(dot(d,d),.01),0.,1.);float q=length(p-A.xy-d*t),w=.55+1.0*sqrt(H.x);float f=max(1.-q/H.y,0.);o=vec4(H.x*exp(-q*q/(w*w)),H.x*f*f/(1.+q*q*.045),0,0);}`

export const CLEAR = HEAD + `in vec2 uv;out vec4 o;uniform highp sampler3D vox;uniform sampler2D flat_,ui,film,nz,bolt;uniform vec4 T;uniform vec4 Z;
const float C=12.857,DEEP=16.*12.857,EYE=1500.;vec2 px;
// T: time, how much of the page has gone dark, flash.
float f(vec3 p){vec3 c=vec3((p.xy/C+1.)*2.,(p.z/C+1.)*2.)/vec3(228.,144.,32.);return textureLod(vox,c,0.).r;}
vec3 page(vec2 p){vec3 c=textureLod(ui,vec2(p.x/1440.,1.-p.y/900.),0.).rgb;return c*c;}
vec3 g3(vec3 p,float e){return vec3(f(p+vec3(e,0,0))-f(p-vec3(e,0,0)),f(p+vec3(0,e,0))-f(p-vec3(0,e,0)),f(p+vec3(0,0,e))-f(p-vec3(0,0,e)));}
// A dark studio: one long cool softbox above, a narrow strip, a red wall. Seen only in the blood.
vec3 room(vec3 r){float top=smoothstep(.10,.0,abs(r.y+.62+.12*r.x)-.10)*smoothstep(.95,.35,abs(r.x+.12));float strip=smoothstep(.035,.0,abs(r.x-.72)-.02)*smoothstep(.85,.2,abs(r.y));float low=smoothstep(.25,.95,r.y);float back=smoothstep(.2,1.,r.z);
 return vec3(1.,.90,.86)*top*1.5+vec3(1.,.72,.66)*strip*1.1+vec3(.62,.012,.02)*low*.55+vec3(.055,.010,.012)*back;}
const float ISO=.40;
void main(){px=vec2(uv.x,1.-uv.y)*vec2(1440,900);vec3 ro=vec3(720.,450.,EYE),rd=normalize(vec3(px,0.)-ro);
 vec2 toC=(vec2(720,450)-px)*DEEP/EYE;vec4 F=textureLod(film,uv,0.);
 // The page: stained, shaded by what hangs over it.
 float sh=0.;for(int i=0;i<4;i++){float k=float(i);sh+=textureLod(flat_,(px+vec2(-10.,-16.)*(k+.6)+toC*.12*k)/vec2(1440,900)*vec2(224./228.,140./144.)+vec2(2./228.,2./144.),1.6+k*.55).r;}sh*=.25;
 vec3 base=page(px);float st=F.r;float rim=smoothstep(.10,.28,st)*smoothstep(.62,.30,st);vec3 stain=exp(-vec3(.35,3.6,3.3)*(st*1.55+rim*.5));vec3 back=(base+vec3(.0050,.0052,.0056)*0.)*stain+vec3(.085,.0012,.003)*st*(.5+.5*textureLod(nz,px/300.,1.).x);
 back*=1.-.80*smoothstep(.05,.9,sh);back*=1.-T.y*.45;vec3 c=back;
 // How much is on the way at all?
 vec2 fu=(px+toC*.4)/vec2(1440,900)*vec2(224./228.,140./144.)+vec2(2./228.,2./144.);float any=textureLod(flat_,fu,3.).r+textureLod(flat_,fu+toC*.4/vec2(1440,900),2.).r+textureLod(flat_,fu-toC*.35/vec2(1440,900),2.).r;
 if(any>.02){float tA=(EYE-DEEP+14.)/-rd.z,tB=EYE/-rd.z,dt=(tB-tA)/52.;float t=tA+dt*(.35+.3*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5));float hit=-1.,was=0.;
  for(int i=0;i<52;i++){float v=f(ro+rd*t);if(v>ISO){hit=t-dt*(v-ISO)/max(v-was,.001);break;}was=v;t+=dt;}
  if(hit>0.){float a=hit-dt*.6,b=hit+dt*.4;for(int i=0;i<5;i++){float m=(a+b)*.5;if(f(ro+rd*m)>ISO)b=m;else a=m;}vec3 p=ro+rd*b;
   vec3 g=g3(p,7.)*.45+g3(p,15.)*.40;vec3 n=-normalize(g+vec3(0,0,-1e-4));vec4 q=textureLod(nz,p.xy/210.+vec2(T.x*.01,-T.x*.02),1.5);n=normalize(n+vec3(q.x-.5,q.y-.5,0.)*.10);if(n.z<.02)n=normalize(vec3(n.xy,.02));
   // Through it: bent, and darker the deeper it is.
   vec3 rr=refract(rd,n,1./1.36);float th=0.;vec3 k=p;float st_=8.5;for(int i=0;i<24;i++){k+=rr*st_;if(k.z<0.)break;float v=f(k);th+=st_*smoothstep(ISO*.55,ISO*1.1,v);}
   vec2 out_=p.xy+rr.xy/max(-rr.z,.25)*p.z;vec3 beh=page(clamp(out_,vec2(0),vec2(1440,900)))*(1.-.35*smoothstep(0.,1.,sh));
   vec3 through=exp(-vec3(.012,.105,.095)*(th+7.));vec3 K=normalize(vec3(-.35,-.72,.60));float dif=max(dot(n,K),0.),wrap=max(dot(n,K)*.6+.4,0.);
   // Light that got in and came out again: only where it is thin or turned to the lamp.
   float thin=exp(-th/34.);vec3 body=vec3(.23,.0024,.0052)*(.06+.95*wrap*wrap)*mix(.22,1.,thin)+vec3(.70,.016,.014)*thin*.30*pow(1.-n.z,1.2);body+=vec3(.62,.008,.012)*T.w*(.10+.5*pow(1.-n.z,1.5));
   vec3 R=reflect(rd,n);float fr=min(.035+.965*pow(1.-max(dot(-rd,n),0.),5.),.42);c=beh*through*2.3+body*(1.-through.r*.35);
   float occ=smoothstep(-.1,.35,.42-f(p+R*26.));c*=mix(.55,1.,occ);c+=room(R)*(fr*1.5+.075)*mix(.25,1.,occ);
   vec3 h=normalize(K-rd);c+=vec3(1.,.95,.92)*(pow(max(dot(n,h),0.),900.)*5.+pow(max(dot(n,h),0.),90.)*.12)*occ;
   if(Z.x>0.){vec2 bu=vec2(p.x/1440.,1.-p.y/900.);float w=textureLod(bolt,bu+n.xy*vec2(.03,-.05),4.).g+textureLod(bolt,bu,5.5).g*.7;c+=vec3(1.,.03,.03)*w*(.12+.9*pow(1.-n.z,1.3)+.5*thin);}
  }}
 if(Z.x>0.){vec2 b=textureLod(bolt,uv,0.).rg;float w=textureLod(bolt,uv,5.).g;c+=vec3(1.,.02,.03)*(w*.10+b.g*.9)+vec3(1.,.60,.52)*b.r*1.8;}
 vec2 v=uv-.5;c*=1.-dot(v,v)*.75*T.y;c+=vec3(1.,.05,.04)*T.z;c=c*(1.+c*.16)/(1.+c*.42);c=pow(max(c,0.),vec3(1./2.));c+=(fract(sin(dot(gl_FragCoord.xy+fract(T.x)*91.,vec2(12.9898,78.233)))*43758.5)-.5)*.022*T.y;o=vec4(c,1);}`
// What stays on the page where blood has touched it. It thins, and gathers into runs.
export const FILM = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D film,nz;uniform highp sampler3D vox;uniform vec4 T;
void main(){vec2 p=vec2(uv.x,1.-uv.y)*vec2(1440,900);vec2 q=(p/12.857+1.)*2./vec2(228.,144.);float now=max(textureLod(vox,vec3(q,3.2/32.),0.).r,textureLod(vox,vec3(q,4.6/32.),0.).r*.7);float wet=smoothstep(.30,.62,now);
 float lane=textureLod(nz,vec2(p.x/420.,.13),0.).w*.6+textureLod(nz,vec2(p.x/160.,.61),0.).w*.4;float s=textureLod(film,uv,0.).r;float run=T.y*smoothstep(.42,.75,lane)*(1.2+3.5*smoothstep(.35,.9,s));vec2 up=uv+vec2((textureLod(nz,p/90.,0.).x-.5)*.0009,run/900.);float a=textureLod(film,up,0.).r;
 float v=max(a*.55+s*.45,wet*.8)-T.z;o=vec4(max(v,0.),0,0,1);}`
const SIZE = 64
const G0 = `#version 300 es
precision highp float;precision highp int;precision highp sampler2D;
uniform mat4 VP;uniform vec3 eye;uniform vec4 T;uniform vec4 Z;uniform vec4 W;uniform vec3 moon;uniform vec4 bolt3;uniform vec4 lamp[4];uniform vec4 lampc[4];uniform sampler2D nz;uniform vec2 res;
// T: time, level of the sea, how far the page has let go, beat. Z: lightning, flash, mist, moonlight. W: chop of the small waves, rain, foam, storm.
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float sq(float x){return x*x;}
const vec3 MOON=vec3(.80,.90,1.),RED=vec3(1.,.10,.07);
float ggx(vec3 n,vec3 v,vec3 l,float a){vec3 h=normalize(v+l);float nh=max(dot(n,h),0.),nl=max(dot(n,l),0.);float a2=a*a;float d=a2/(3.1416*sq(nh*nh*(a2-1.)+1.));float f=.03+.97*pow(1.-max(dot(v,h),0.),5.);return d*f*nl*.25/max(.1,max(nl,dot(n,v)));}`
const SKYF = `uniform sampler2D bolt;uniform mat4 VP0;
// A black sky. Cloud shows only where the moon is behind it, or lightning inside it.
vec3 sky(vec3 d,float blur){float y=max(d.y,.0);vec2 q=d.xz/(y+.22);float a=textureLod(nz,q*.075+vec2(T.x*.0016,0.),blur).x,b=textureLod(nz,q*.21+a*.25-vec2(T.x*.003,.0),blur).x;float cl=smoothstep(.36,.74,a*.62+b*.44);
 float m=max(dot(d,moon),0.);vec3 c=vec3(.0010,.0011,.0014)*(.6+.9*cl);float halo=pow(m,60.)*.0014+pow(m,600.)*.040;c+=MOON*Z.w*halo*(.10+1.3*cl*cl)*(1.-.75*W.w);
 float edge=smoothstep(.30,.48,a*.62+b*.44)*smoothstep(.74,.5,a*.62+b*.44);c+=MOON*Z.w*pow(m,190.)*edge*.16*(1.-.6*W.w);
 float disc=smoothstep(.99978,.99986,dot(d,moon));c+=MOON*Z.w*disc*2.6*(1.-W.w)*(.15+1.5*smoothstep(.3,.7,textureLod(nz,d.xy*7.+.2,0.).x))*(1.-.93*smoothstep(.30,.60,a*.62+b*.44))*step(blur,.5);
 if(blur<.5&&d.y>.05){vec2 g=d.xz/(d.y+.6)*60.;vec2 i=floor(g);float s=h1(i);if(s>.985){vec2 o=fract(g)-.5;c+=vec3(.5,.55,.6)*exp(-dot(o,o)*260.)*fract(s*913.)*(1.-cl)*.35*(1.-W.w);}}
 if(Z.x>0.&&blur<5.){vec4 s=VP0*vec4(eye+d*200.,1.);if(s.w>0.){vec2 u=s.xy/s.w*.5+.5;if(u.x>0.&&u.x<1.&&u.y<1.3&&u.y>0.){vec2 k=textureLod(bolt,u,blur*.9).rg;if(blur>.6)k*=smoothstep(1.,.86,u.y);float w=textureLod(bolt,u,5.5).g+textureLod(bolt,u,7.).g*1.6;c+=RED*k.g*1.0+vec3(1.,.72,.66)*k.r*4.+RED*w*(.03+1.1*cl*cl);}}c+=RED*Z.x*cl*cl*.020;}
 return c;}`
const WAVES = `uniform sampler2D seaT,ringT;const float SIZE=${SIZE}.;
vec2 ro(vec2 p){return vec2(p.x*.80-p.y*.60,p.x*.60+p.y*.80);}vec2 rb(vec2 p){return vec2(p.x*.80+p.y*.60,-p.x*.60+p.y*.80);}
vec2 rp(vec2 p){return p/40.;}
uniform vec4 big;uniform vec4 pond;
// How high the one great wave stands here, and how far its lip leans ahead. The same sum as in Blood.
vec3 wall(vec2 p){float s=clamp((p.y-big.x+.0012*p.x*p.x)/big.z,-12.,12.);float b=s<0.?exp(-s*s/5.):exp(-s*s*1.1);float d=s-2.4;return vec3(big.y*(b-.08*exp(-d*d/1.2)),big.w*b*b*b,b);}`
// A fan of the sea in front of the eye: fine near it, coarse far off.
export const SEA_V = G0 + WAVES + `uniform vec4 fan;out vec2 p;out vec3 w;const int NA=400,NR=330;
void main(){int q=gl_VertexID;int i=gl_InstanceID;float a=fan.x+(float(q>>1)/float(NA-1)-.5)*fan.y;float r=.35*pow(900.,(float(i+(q&1)))/float(NR));
 p=eye.xz+vec2(sin(a),-cos(a))*r;float l=max(log2(r*.0155*256./SIZE),0.);vec4 d=textureLod(seaT,p/SIZE,l);vec2 u=ro(p);vec4 e=textureLod(seaT,u/13.7+.31,max(log2(r*.0155*256./13.7),0.));float fade=exp(-r*r/60000.);
 float ring=textureLod(ringT,rp(p),0.).r*smoothstep(19.,13.,length(p-pond.xy));vec3 g=wall(p);w=vec3(p.x+d.y*fade,T.y+(d.x+e.x*W.x)*fade+ring+g.x,p.y+d.z*fade+g.y);gl_Position=VP*vec4(w,1);}`
export const SEA_F = G0 + SKYF + WAVES + `in vec2 p;in vec3 w;out vec4 o;uniform sampler2D mir;uniform vec4 body[14];uniform vec4 body2[14];uniform int bodies;uniform mat4 boat;
vec3 at(vec2 q){vec3 g=wall(q);return texture(seaT,q/SIZE).xyz+vec3(g.x,0.,g.y);}float small(vec2 q){return texture(seaT,ro(q)/13.7+.31).x*W.x+texture(seaT,rb(q)/3.9+.17).x*W.x*.20;}
void main(){{vec3 l=(w-boat[3].xyz)*mat3(boat);float z=l.z/2.3;float wd=.92*pow(max(1.-pow(abs(z),2.4),0.),.75)-.05;if(abs(l.x)<wd&&l.y<.80&&l.y>-1.2)discard;}
 float r=length(w-eye);vec3 V=(eye-w)/r;float e=max(.07,r*.004);
 vec3 a=at(p+vec2(e,0)),b=at(p-vec2(e,0)),c1=at(p+vec2(0,e)),d=at(p-vec2(0,e));float e2=max(.022,r*.0016);
 vec2 sm=vec2(small(p+vec2(e2,0))-small(p-vec2(e2,0)),small(p+vec2(0,e2))-small(p-vec2(0,e2)))/(2.*e2);
 vec2 rq=rp(p);vec2 rs=vec2(0);float near_=smoothstep(19.,13.,length(p-pond.xy));if(near_>0.){float k=1./256.;rs=vec2(texture(ringT,rq+vec2(k,0)).r-texture(ringT,rq-vec2(k,0)).r,texture(ringT,rq+vec2(0,k)).r-texture(ringT,rq-vec2(0,k)).r)/(80./256.)*near_;}
 vec3 G=wall(p);vec3 tx=vec3(2.*e+a.y-b.y,a.x-b.x,a.z-b.z),tz=vec3(c1.y-d.y,c1.x-d.x,2.*e+c1.z-d.z);vec3 N=normalize(cross(tz,tx));if(N.y<0.&&G.z<.05)N=-N;
 vec4 m=texture(nz,p*.16+T.x*vec2(.012,.007)),m2=texture(nz,p*.43-T.x*vec2(.016,-.011));vec2 mic=(vec2(m.x+m2.x,m.y*.7+m2.w)-vec2(1.,.95))*.13*(.45+W.w);float far=exp(-r*.018);
 N=normalize(N-vec3(sm.x+rs.x*1.7+mic.x,0,sm.y+rs.y*1.7+mic.y)*vec3(1,0,1)*mix(.35,1.,far));if(dot(N,V)<.03)N=normalize(N+V*(.03-dot(N,V)));
 float tall=G.x;float h=w.y-T.y-tall*.86;float nv=max(dot(N,V),0.);float rough=clamp(.075+.05*W.w+.0036*r,.07,.36);
 float F=.022+.978*pow(1.-nv,5.)*(1.-rough*.7);vec3 R=reflect(-V,N);R.y=abs(R.y)+.01;vec3 rf=sky(R,1.2+rough*7.);
 vec2 su=gl_FragCoord.xy/res;vec2 off=vec2(N.x-0.,(N.z)*.9)*vec2(.16,.22)*mix(1.,.35,smoothstep(3.,40.,r));vec4 k=textureLod(mir,clamp(su+off,.002,.998),1.+rough*4.+min(r*.02,1.));k*=smoothstep(2.2,.4,abs(tall));rf=rf*(1.-k.a)+k.rgb;
 // Blood is thick. Light goes in a little way and comes back red; only a thin crest lets it through.
 float crest=smoothstep(.05,1.25,h+.25*(1.-N.y));vec3 L=moon;float wrap=max((dot(N,L)+.45)/1.45,0.);vec3 blood=vec3(.190,.0024,.0046);
 vec3 c=blood*vec3(.012+.018*N.y)+blood*MOON*Z.w*wrap*wrap*.105;float path=pow(max(dot(normalize(vec3(-V.x,0,-V.z)),normalize(vec3(L.x,0,L.z))),0.),24.);c+=vec3(.30,.0030,.0050)*path*Z.w*.055*(.4+.6*nv);float thru=pow(max(dot(-V,normalize(L*vec3(1,.4,1)-N*.35)),0.),3.);c+=vec3(.62,.010,.008)*thru*crest*Z.w*.085;
 float up=smoothstep(.30,.98,G.z)*smoothstep(1.5,6.,big.y);c+=vec3(.50,.0050,.0050)*up*up*(Z.w*.085+Z.x*.26)*(.35+.65*nv);
 float pull=textureLod(nz,vec2(p.y*.010-T.x*.045,p.x*.030+.01*sin(p.y*.4)),0.).z;float pull2=textureLod(nz,vec2(p.y*.045-T.x*.12,p.x*.11+.03*sin(p.y*.7)),0.).z,lump=textureLod(nz,vec2(p.x*.018,p.y*.03-T.x*.03),0.).x;c*=mix(1.,(.50+.55*smoothstep(.28,.74,pull)+.50*smoothstep(.35,.7,pull2))*(.35+1.3*smoothstep(.32,.66,lump)),smoothstep(.04,.30,G.z)*smoothstep(1.,5.,big.y));
 vec3 sp=vec3(1.,.74,.72)*Z.w*min(ggx(N,V,L,rough*.55)*.42,6.);
 if(Z.x>0.){vec3 D=normalize(bolt3.xyz-w);float q=Z.x;c+=blood*vec3(1.,.5,.5)*q*(sq(max((dot(N,D)+.4)/1.4,0.))*.55+.03)+vec3(.75,.012,.010)*q*crest*.17;sp+=vec3(1.,.42,.36)*q*min(ggx(N,V,D,rough*.7)*1.1,6.);}
 for(int i=0;i<4;i++){vec3 D=lamp[i].xyz-w;float l2=dot(D,D);if(lamp[i].w<.001||l2>500.)continue;D/=sqrt(l2);float at=lamp[i].w/(l2+1.6);c+=blood*lampc[i].rgb*at*sq(max((dot(N,D)+.2)/1.2,0.))*1.25;sp+=lampc[i].rgb*min(ggx(N,V,D,rough*.8)*at*2.4,5.);}
 // Froth: old on the backs of waves, new around whatever floats.
 float fo=texture(seaT,p/SIZE).a*W.z;fo=max(fo,smoothstep(.66,1.,G.z+.20*(textureLod(nz,vec2(p.x*.07,p.y*.02),0.).x-.5)+.12*(pull2-.5))*smoothstep(1.,4.,big.w)*1.15);fo=max(fo,.66*smoothstep(.50,.72,pull*.5+pull2*.5)*smoothstep(.06,.5,G.z)*smoothstep(3.,8.,big.y));float touch=0.,shade=1.;for(int i=0;i<bodies;i++){vec2 q=w.xz-body[i].xy;vec2 ax=body2[i].xy;q=vec2(dot(q,ax),dot(q,vec2(-ax.y,ax.x)));vec2 g=abs(q)-body[i].zw;float dd=length(max(g,0.))+min(max(g.x,g.y),0.);touch=max(touch,exp(-abs(dd)*body2[i].w)*body2[i].z);shade*=1.-.55*exp(-max(dd,0.)*2.6)*body2[i].z;}
 float bub=texture(nz,p*.95+N.xz*.1).x*.55+texture(nz,p*2.9-.3*N.xz).w*.45;float lace=smoothstep(.62-.5*fo,.86-.42*fo,bub+fo*.28)*smoothstep(.02,.25,fo);lace=max(lace,smoothstep(.98,1.30,touch*.72+bub*.95));lace*=exp(-r*.012);
 float light=.016+Z.w*max(dot(N,L)*.6+.4,0.)*.20+Z.x*.9;vec3 froth=vec3(.36,.075,.070)*light;for(int i=0;i<4;i++){vec3 D=lamp[i].xyz-w;froth+=vec3(.5,.10,.09)*lampc[i].rgb*lamp[i].w/(dot(D,D)+.5)*.6;}
 vec3 col=mix(c,rf,F)*mix(1.,shade,.9)+rf*.018+sp*(1.-lace*.8)*shade;col=mix(col,froth,lace*.62);
 float fog=1.-exp(-r*(.011+.035*Z.z));vec3 fd=normalize(vec3(-V.x,.02,-V.z));vec3 haze=sky(fd,5.5)+vec3(.0030,.0022,.0024)*Z.z*(.4+Z.w)+MOON*.010*Z.z*pow(max(dot(fd,moon),0.),6.);o=vec4(mix(col,haze,fog),1);}`
export const SKY_V = `#version 300 es
out vec2 uv;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);uv=p;gl_Position=vec4(p*2.-1.,.99999,1);}`
export const SKY_P = G0 + SKYF + `in vec2 uv;out vec4 o;uniform mat3 cam;uniform vec2 lens;void main(){vec3 d=normalize(cam*vec3((uv*2.-1.)*lens,1.));vec3 c=sky(d,0.);float low=exp(-max(d.y,0.)*22.);c+=(vec3(.0030,.0022,.0024)*(.4+Z.w)+MOON*.010*pow(max(dot(normalize(vec3(d.x,.02,d.z)),moon),0.),6.))*Z.z*low;o=vec4(c,1);}`
// The page: a sheet standing in the sea. Its background dissolves and its letters stay, lit from within.
export const PAGE_V = G0 + `out vec2 q;out vec3 w;uniform float lvl;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1);w=vec3((q.x-.5)*14.4,-1.35+q.y*9.,0.);q.y=1.-q.y;gl_Position=VP*vec4(w,1);}`
export const PAGE_F = G0 + `in vec2 q;in vec3 w;out vec4 o;uniform sampler2D ui;uniform float under;uniform vec4 leaf;uniform vec2 runs[6];
// leaf: 1 when its paper is bright, then where the page begins and ends. runs: where blood starts to run down.
void main(){if(under>0.&&w.y<T.y)discard;if(q.x<leaf.y||q.x>leaf.z)discard;vec3 c=texture(ui,vec2(q.x,1.-q.y)).rgb;float g=dot(c,vec3(.3,.6,.1));vec3 night=clamp(c+(1.-2.*g)*leaf.x,0.,1.);float ink=smoothstep(.20,.60,max(night.r,max(night.g,night.b)));/* Bright paper goes out before its words light up, or halfway there would be only grey. */c=mix(mix(c,night,T.z),c*(1.-T.z)*(1.-T.z)+night*T.z*T.z,leaf.x);c*=c;float a=mix(1.,ink*.97,T.z);vec3 col=c*(1.+.12*T.z);
 // From where its words begin blood runs down into the sea.
 vec2 p=q*vec2(1440,900);if(T.z>.02){for(int i=0;i<6;i++){float gy=runs[i].y,gx=runs[i].x;if(gx<0.||abs(p.x-gx)>34.||p.y<gy+4.)continue;float f=float(i);float dy=p.y-gy,open=smoothstep(f*.09,f*.09+.4,T.z);float at=gx-10.+sin(f*2.1)*4.;float n=texture(nz,vec2(f*.17+.05,p.y/620.)).x;float x=p.x-at-(n-.5)*22.*smoothstep(0.,160.,dy);
  float bead=fract(dy/ (190.+40.*f)-T.x*(.23+.03*f)+f*.37);float drop=smoothstep(.0,.03,bead)*smoothstep(.22,.03,bead);float wd=(1.05+.5*sin(dy*.02+f)+3.2*drop*(.7+.6*T.w))*step(dy,open*1100.);float e=x/max(wd,.05);if(abs(e)<1.){float nz_=sqrt(1.-e*e);vec3 n3=vec3(e,.25*(drop-.3),nz_);float s=pow(max(dot(normalize(n3),normalize(vec3(-.45,.35,.8))),0.),26.);vec3 r=vec3(.15,.0022,.004)*(.25+.75*nz_)+vec3(.9,.80,.78)*s*(.10+.5*drop)+vec3(.35,.006,.006)*T.w*.25;col=mix(col,r,(1.-ink*.8)*T.z);a=max(a,smoothstep(1.,.7,abs(e))*T.z);}}}
 float edge=w.y-T.y;col+=RED*Z.x*.12*ink;{float r=length(w-eye);col*=1.+.9*T.z*smoothstep(12.,40.,r);a*=exp(-max(r-14.,0.)*.009*T.z);}o=vec4(col*a,a);}`
export const POST = `#version 300 es
precision highp float;in vec2 uv;out vec4 o;uniform sampler2D hdr,held,nz;uniform vec4 T;uniform vec4 Z;uniform vec4 W;uniform float veil;uniform vec2 res;uniform vec4 D;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
vec3 soft(vec2 u,float l){vec2 e=exp2(l)/res*.6;return (textureLod(hdr,u+e,l).rgb+textureLod(hdr,u-e,l).rgb+textureLod(hdr,u+vec2(e.x,-e.y),l).rgb+textureLod(hdr,u+vec2(-e.x,e.y),l).rgb)*.25;}
// D: how far blood has closed over the lens, how much it still swims, how far it has shut.
void main(){vec2 uv=uv;vec4 sw=textureLod(nz,uv*vec2(.7,.45)+vec2(T.x*.05,T.x*.31),1.);if(D.x+D.y>0.)uv=clamp(uv+(sw.xy-.5)*(.16*D.x+.05*D.y),.002,.998);vec3 c=textureLod(hdr,uv,0.).rgb;vec3 b=soft(uv,2.)*.30+soft(uv,3.)*.26+soft(uv,4.)*.22+soft(uv,5.)*.16+soft(uv,6.)*.12;c+=max(b-.004,0.)*.20*(1.-veil);
 // Rain, seen only where there is light to catch.
 if(W.y>0.){float r=0.;vec3 glow=soft(uv,5.);for(int i=0;i<3;i++){float f=float(i);vec2 q=uv*vec2(1.6,1.)*(1.+f*.8);q.x+=q.y*(.10+.02*f);vec2 g=vec2(q.x*(120.+70.*f),q.y*1.6+T.x*(3.1-.5*f));float id=h1(vec2(floor(g.x),f));g.y+=id*17.;float s=h1(vec2(floor(g.x)+f*31.,floor(g.y)));float x=abs(fract(g.x)-.5);float y=fract(g.y);r+=step(.80,s)*fract(s*57.)*smoothstep(.22,.0,x)*smoothstep(.0,.35,y)*smoothstep(.55,.35,y)*(.8-.2*f);}c+=r*W.y*(vec3(.0040,.0042,.0046)+glow*.42+vec3(1.,.35,.3)*Z.x*.045)*(1.-veil);}
 if(D.x>0.){vec2 q=uv-vec2(.5,1.15);float an=atan(q.x,-q.y)*2.2,ra=length(q);float s=textureLod(nz,vec2(an*.55,ra*.35-T.x*1.1),0.).z*.5+textureLod(nz,vec2(an*1.7+.3,ra*.8-T.x*1.9),0.).x*.6;float edge=1.25-1.5*D.x;float in_=smoothstep(edge-.12,edge+.10,uv.y+(s-.55)*.55);float froth=smoothstep(.52,.80,s)*in_;c=mix(c,vec3(.050,.0012,.0020)+vec3(.30,.075,.070)*froth*froth*(.6+Z.x)+vec3(.12,.002,.003)*s,in_);}
 // It shuts round whoever looks: from the edge inwards, in folds, never as a circle.
 if(D.z>0.){vec2 q=(uv-.5)*vec2(1.6,1.);float an=atan(q.y,q.x),r=length(q);float n=textureLod(nz,vec2(an*.318,.2+T.x*.05),1.).x*.34+.05*sin(an*9.+T.x);float R=mix(1.55,-.42,D.z);c*=1.-smoothstep(R-.42,R,r+n-.17);}
 c+=vec3(1.,.05,.04)*Z.y;vec2 v=uv-.5;c*=1.-dot(v,v)*.75*T.z;c*=1.55;c=c*(1.+c*.10)/(1.+c*.62);c=pow(max(c,0.),vec3(1./2.15));if(veil>0.)c=mix(c,textureLod(held,uv,0.).rgb,veil);c+=(h1(gl_FragCoord.xy+fract(T.x)*91.)-.5)*.022*(1.-veil);o=vec4(c,1);}`
// Things that float. Each is a shape in its own box, found by walking along the ray.
export const BOX_V = G0 + `uniform mat4 M;uniform vec3 half_;out vec3 w;void main(){int f=gl_VertexID/6,k=gl_VertexID%6;vec2 q=vec2(k==1||k==2||k==4,k==2||k==4||k==5);q=q*2.-1.;float s=f<3?1.:-1.;vec3 v=f%3==0?vec3(s,q.x,q.y*s):f%3==1?vec3(q.y*s,s,q.x):vec3(q.x,q.y*s,s);w=(M*vec4(v*half_,1)).xyz;gl_Position=VP*vec4(w,1);}`
const SDF = `
float box(vec3 p,vec3 b,float r){vec3 q=abs(p)-b+r;return length(max(q,0.))+min(max(q.x,max(q.y,q.z)),0.)-r;}
float cyl(vec3 p,float r,float h,float e){vec2 d=vec2(length(p.xz)-r,abs(p.y)-h)+e;return min(max(d.x,d.y),0.)+length(max(d,0.))-e;}
float seg(vec3 p,vec3 a,vec3 b,float r){vec3 q=p-a,d=b-a;return length(q-d*clamp(dot(q,d)/dot(d,d),0.,1.))-r;}
float tor(vec3 p,float R,float r){return length(vec2(length(p.xz)-R,p.y))-r;}
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
vec2 u2(vec2 a,vec2 b){return a.x<b.x?a:b;}
float nn(vec3 p){return textureLod(nz,p.xy*.21+p.z*.13,0.).x*.5+textureLod(nz,p.zy*.23+p.x*.11,0.).x*.5;}`
// Each answers with a distance and a stuff: 1 iron, 2 wood, 3 plastic, 4 glass, 5 lamp, 6 blood, 7 pale paint, 8 dark rubber, 9 black hide.
const SHAPES = {
  // The boat, as its rower sees it. kin.xy tilts what lies in it; cut keeps one half when it has broken.
  hull: `uniform vec2 cut;vec2 map(vec3 p){float z=p.z/2.3;float sh=.10*z*z+.14*max(z,0.)*z;float pr=pow(max(1.-pow(abs(z),2.4),0.),.75);float w=.92*pr*(.58+.42*smoothstep(-.5,.30,p.y));float o=(abs(p.x)-w)*.66;o=max(o,abs(p.z)-2.28);float keel=-.46+.30*pow(abs(z),4.);o=max(o,(keel-p.y)*.9);float top=.40+sh;float lap=.014*abs(fract((p.y-sh)*6.5)-.5);float shell=max(max(o-lap,-(o+.040+lap)),p.y-top);
   float gap=abs(fract(p.x*5.5+.5)-.5)/5.5;float fl=max(max(o+.01,abs(p.y+.25)-.022),.006-gap);vec2 d=vec2(min(shell,fl),2.);float rib=abs(p.z-.36*floor(p.z/.36+.5))-.022;d.x=min(d.x,max(max(rib,max(o+.03,-(o+.085))),p.y-top+.05));
   d.x=min(d.x,max(abs(o+.022)-.045,abs(p.y-top)-.024));vec3 q=p;d.x=min(d.x,max(box(q-vec3(0,.155,.66),vec3(1.,.022,.13),.008),o+.03));d.x=min(d.x,max(box(q-vec3(0,.155,-.98),vec3(1.,.022,.12),.008),o+.03));d.x=min(d.x,max(box(q-vec3(0,.20,-1.86),vec3(1.,.022,.30),.008),o+.03));d.x=min(d.x,max(box(q-vec3(0,-.15,-.62),vec3(1.,.05,.022),.006),o+.03));
   vec3 k=vec3(abs(p.x)-.90,p.y-.445,p.z+.35);d=u2(d,vec2(min(cyl(k+vec3(0,.05,0),.016,.05,.004),max(tor(k.xzy,.040,.009),k.y-.012)),1.));
   d=u2(d,vec2(max(o+.05,p.y+.208+dot(kin.xy,p.xz)-.006*sin(p.x*9.+T.x*2.3)*sin(p.z*7.-T.x*1.7)),6.));
   if(cut.x!=0.){float jag=.20*abs(fract(p.x*3.3+.2)-.5)+.34*textureLod(nz,vec2(p.x*.8,p.y*.6),0.).x+.10*abs(fract(p.x*9.1+p.y*2.)-.5);d.x=max(d.x,cut.x*(p.z-.30+jag));}return d;}`,
  // One oar. Its lock is at x = -.55; the blade is out along x.
  oar: `vec2 map(vec3 p){float x=p.x+.55;float r=mix(.025,.019,smoothstep(.2,1.4,x));vec2 d=vec2(max(length(p.yz)-r,max(-x-.76,x-1.7)),2.);d.x=min(d.x,max(length(p.yz)-.016,max(-x-.83,x)));float b=smoothstep(1.25,1.5,x);d.x=min(d.x,box(vec3(x-1.66,p.y,p.z),vec3(.34,.030+.070*b,.013),.010));d=u2(d,vec2(max(length(p.yz)-.031,abs(x)-.11),8.));return d;}`,
  // Whoever is rowing: sleeves, gloves, knees and boots. half_ is the box; hand is where the hands are.
  crew: `uniform vec4 hand;vec2 map(vec3 p){p+=vec3(0,.25,-.25);vec3 q=vec3(abs(p.x),p.yz);vec3 H=hand.xyz,E=vec3(.41,mix(.30,.42,hand.w),(H.z+.46)*.5+.10),S=vec3(.25,.66,.50);float f=.0045*sin(q.z*58.+q.x*31.+3.*sin(q.y*23.))+.020*(textureLod(nz,q.xz*2.3+q.y*1.7,0.).x-.5)+.012*(textureLod(nz,q.zy*5.1,0.).x-.5);
   vec3 c=H+(E-H)*.24;float t=clamp(dot(q-c,E-c)/dot(E-c,E-c),0.,1.);vec2 d=vec2(length(q-c-(E-c)*t)-mix(.049,.068,t)-f,10.);d.x=smin(d.x,seg(q,E,S,.076)-f,.10);vec3 cu=q-c;d.x=min(d.x,length(cu)-.057);
   vec3 g=q-H;vec3 g2=g;float fi=.0028*cos(g.x*250.)*smoothstep(.01,-.02,g.z)*smoothstep(.05,.02,g.y);float fist=box(g2-vec3(0,.004,.004),vec3(.052,.044,.047),.032)+fi;fist=smin(fist,seg(g,vec3(-.046,-.004,.02),vec3(-.016,-.036,-.040),.015),.012);fist=smin(fist,seg(q,H+(E-H)*.10,c,.038),.03);d=u2(d,vec2(fist,11.));
   vec3 K=vec3(.185,.33,-.10),A=vec3(.165,-.07,-.44);float lg=smin(seg(q,vec3(.14,.24,.52),K,.088),seg(q,K,A,.068),.05)-f*.8;d=u2(d,vec2(lg,10.));float bt=smin(seg(q,A+vec3(0,.10,.03),A+vec3(0,-.03,0),.071),seg(q,A+vec3(0,-.065,-.01),A+vec3(.02,.01,-.20),.056),.04);d=u2(d,vec2(bt,8.));d.x*=.85;return d;}`,
  lantern: `vec2 map(vec3 p){p.y+=.20;float r=length(p.xz);vec2 d=vec2(cyl(p-vec3(0,.030,0),.088,.030,.010),1.);d.x=min(d.x,cyl(p-vec3(0,.075,0),.052,.018,.005));vec3 g=p-vec3(0,.165,0);d=u2(d,vec2(length(g*vec3(1.,.72,1.))-.056,5.));d.x=min(d.x,max(r-mix(.080,.030,clamp((p.y-.245)/.07,0.,1.)),abs(p.y-.28)-.035));vec3 a=vec3(abs(p.x),p.yz);float s=min(seg(a,vec3(.080,.04,0),vec3(.092,.16,0),.007),seg(a,vec3(.092,.16,0),vec3(.066,.265,0),.007));s=min(s,abs(length(p-vec3(0,.30,0))-.098)<.02&&p.y>.30?length(vec2(length(p.xy-vec2(0,.30))-.098,p.z))-.005:1.);s=min(s,length(vec2(length(vec3(p.x,g.y,p.z).xz)-.066,abs(g.y)-.03))-.004);if(s<d.x)d=vec2(s,1.);return d;}`,
  plank: `vec2 map(vec3 p){float e=textureLod(nz,vec2(p.z*1.3+.2+kin.w,sign(p.x)*.3+.1),0.).x;float L=.95-.45*e;return vec2(max(box(p,vec3(1.,.022,.10),.006),abs(p.x)-L)*.9,2.);}`,
  // Far off, for the length of one flash: arches of something going by.
  // rope: where each of its four loops runs now, nine places for each. span: from where to where across.
  coil: `uniform vec3 rope[36];uniform vec2 span[4];vec2 map(vec3 p){float d=1e9;for(int i=0;i<4;i++){float off=max(span[i].x-p.x,p.x-span[i].y);if(off>d+.4)continue;for(int j=1;j<9;j++)d=smin(d,seg(p,rope[i*9+j-1],rope[i*9+j],mix(.52,.09,float(j)/8.)),.30);}return vec2((d-.05*nn(p*2.3))*.8,9.);}`
}
export const BOX_F = k => G0 + SKYF + `in vec3 w;out vec4 o;uniform mat4 M;uniform vec3 half_;uniform sampler2D say;uniform sampler2D seaT;uniform vec4 kin;uniform float under;uniform vec4 DP;
// kin: which sign it wears, how high the sea stands here, its lamp, a number of its own.
const float k_near=${k === 'crew' || k === 'coil' ? '.02' : k === 'plank' ? '.70' : '.34'},k_own=${k === 'hull' ? '1.' : '0.'},k_lamp=${k === 'lantern' ? '.05' : '1.'},k_wet=${k === 'hull' || k === 'coil' ? '1.' : '0.'},k_blood=${k === 'crew' ? '.35' : k === 'lantern' ? '.25' : k === 'hull' ? '.75' : '.8'};
${SDF}
${SHAPES[k]}
vec3 gR;float hue(vec3 p){return textureLod(nz,p.xy*.9+kin.w,1.).x*.4+textureLod(nz,p.zy*.8+kin.w,1.).x*.4+textureLod(nz,p.xz*.7,0.).w*.3;}
vec3 stuff(float m,vec3 p,vec3 n,out float ro,out vec3 em){em=vec3(0);float r=hue(p);vec3 g=vec3(textureLod(nz,p.xz*vec2(3.,.35)+kin.w,0.).z);
 if(m<1.5){ro=.55;return mix(vec3(.030,.026,.026),vec3(.105,.034,.016),smoothstep(.42,.66,r));}
 if(m<2.5){ro=.62;vec3 q=abs(n);float gr=q.x>.6?textureLod(nz,p.zy*vec2(.5,2.6),0.).z:q.y>.6?textureLod(nz,${k === 'plank' || k === 'oar' ? 'p.xz*vec2(.5,2.6)' : 'p.zx*vec2(.5,2.6)'},0.).z:textureLod(nz,p.xy*vec2(.5,2.6),0.).z;return mix(vec3(.020,.015,.012),vec3(.086,.064,.049),smoothstep(.20,.85,gr*.6+.4*textureLod(nz,p.xz*1.7+p.y,0.).x))*(.35+1.1*smoothstep(.30,.68,r));}
 if(m<3.5){ro=.34;${k === 'none' ? `vec3 b=kin.w>.5?vec3(.30,.018,.020):vec3(.20,.19,.175);if(n.y>.6){vec2 q=p.xz/.44*.5+.5;q=clamp(q,0.,1.);float s=textureLod(say,vec2((kin.x+q.x)*.25,.5+q.y*.5),0.).r;b=mix(b,kin.w>.5?vec3(.75,.70,.65):vec3(.02),s*step(abs(p.x),.44)*step(abs(p.z),.44));}return b*(.65+.5*r);` : `return vec3(.235,.215,.175)*(.45+.75*r);`}}
 if(m<5.5){ro=.2;{vec3 fc=p-vec3(0,-.050,0);fc-=gR*dot(fc,gR);float fl=exp(-dot(fc.xz,fc.xz)*5200.-sq(fc.y*(fc.y>0.?26.:52.)));float ha=exp(-dot(fc,fc)*520.);em=vec3(1.,.34,.085)*kin.z*(.10+.75*ha)+vec3(1.,.62,.24)*kin.z*fl*9.;}return vec3(.030,.020,.012);}
 if(m<6.5){ro=.05;return vec3(.050,.0008,.0016);}
 if(m<7.5){ro=.5;float ch=smoothstep(.45,.55,r);vec3 pt=${/drum/.test(k) ? 'vec3(.19,.17,.15)' : 'vec3(.27,.040,.030)'};return mix(pt,vec3(.075,.028,.016),ch);}
 if(m<8.5){ro=.66;return vec3(.022,.019,.018)*(.6+r);}
 if(m<9.5){ro=.28;return vec3(.010,.0022,.0026)*(.5+r);}
 if(m<10.5){ro=.55;return vec3(.075,.062,.050)*(.5+.9*r);}
 ro=.62;return vec3(.060,.034,.024)*(.5+.9*r);}
void main(){mat3 A=mat3(M);vec3 ro_=(eye-M[3].xyz)*A,rd=normalize(w-eye);vec3 rl=rd*A;gR=rl;vec3 iv=1./rl;vec3 t0=(-half_-ro_)*iv,t1=(half_-ro_)*iv;vec3 a=min(t0,t1),b=max(t0,t1);float t=max(max(a.x,max(a.y,a.z)),k_near),te=min(b.x,min(b.y,b.z));if(te<t||length(w-eye)<te-.02*max(half_.x,1.))discard;
 float best=1e9,bt=t;vec2 d=vec2(1.);bool hit=false;if(t<=k_near&&map(ro_+rl*t).x<0.)discard;for(int i=0;i<60;i++){d=map(ro_+rl*t);if(d.x<best){best=d.x;bt=t;}if(d.x<.0009*t*.35+.0006){hit=true;break;}t+=d.x;if(t>te)break;}
 float cov=1.;if(!hit){cov=smoothstep(.00085*bt,.0,best);if(cov<.08)discard;t=bt;}
 // What comes too near the eye is let through, not cut open.
 if(k_near>.1){cov*=smoothstep(k_near,k_near*1.5,t);if(cov<.04)discard;}vec3 p=ro_+rl*t;vec2 e=vec2(max(.0011*t,.004),-max(.0011*t,.004))*.6;d=map(p);vec3 n=normalize(e.xyy*map(p+e.xyy).x+e.yyx*map(p+e.yyx).x+e.yxy*map(p+e.yxy).x+e.xxx*map(p+e.xxx).x);
 vec3 P=eye+rd*t;if(under>0.&&P.y<T.y-.05)discard;float ro;vec3 em;vec3 alb=stuff(d.y,p,n,ro,em);
 // Grain, then blood: it has soaked what the sea reaches, and it runs from the edges.
 float g=hue(p*3.1);n=normalize(n+(vec3(g,hue(p.yzx*2.7),hue(p.zxy*3.3))-.5)*(d.y>3.5&&d.y<6.5?.0:.20));vec3 N=normalize(A*n);
 float line=k_own>.5?p.y+.28:P.y-T.y+.25;if(k_wet<.5)line=9.;float run=textureLod(nz,vec2(p.x*.9+p.z*.7+kin.w,P.y*.10),0.).x;float soak=DP.w>.5?0.:smoothstep(.34,-.02,line-.55*(run-.45));float drip=smoothstep(.56,.66,textureLod(nz,vec2((p.x+p.z*.8)*1.7+kin.w*3.,P.y*.09+.2),0.).x)*.85;if(d.y>3.5&&d.y<5.5){soak*=.75;drip*=.5;}float bl=max(soak,drip);bl*=k_blood;alb=mix(alb,vec3(.105,.0016,.0032),bl);ro=mix(ro,.11,bl);em*=1.-.65*bl;
 float ao=clamp(map(p+n*.16).x/.16,0.,1.)*.5+clamp(map(p+n*.05).x/.05,0.,1.)*.5;vec3 V=-rd;vec3 L=moon;float sh=1.;{float s=.05;for(int i=0;i<7;i++){float q=map(p+(L*A)*s).x;sh=min(sh,q*9./s);s+=clamp(q,.05,.35);if(sh<.02||s>3.)break;}sh=clamp(sh,0.,1.);}
 vec3 c=alb*(vec3(.030,.031,.034)*(.4+.6*N.y)*(.3+Z.w)+blood0()*max(-N.y,0.)*.05)*ao;c+=alb*MOON*Z.w*max(dot(N,L),0.)*sh*1.25;float a_=max(ro*ro,.02);vec3 sp=MOON*Z.w*min(ggx(N,V,L,a_)*1.1,5.)*sh;
 // A second, weak light from the front, or everything would be an outline.
 vec3 K=normalize(vec3(-.5,.65,.6));c+=alb*vec3(.55,.62,.72)*max(dot(N,K),0.)*(.055+.07*Z.w)*ao;sp+=vec3(.55,.62,.72)*min(ggx(N,V,K,a_*1.4),3.)*(.035+.05*Z.w)*ao;
 if(Z.x>0.){vec3 D=normalize(bolt3.xyz-P);c+=alb*vec3(1.,.45,.40)*Z.x*(max(dot(N,D),0.)*3.2+.22)*ao;sp+=vec3(1.,.5,.45)*Z.x*min(ggx(N,V,D,a_)*2.,6.);}
 for(int i=0;i<4;i++){vec3 D=lamp[i].xyz-P;float l2=dot(D,D);if(lamp[i].w<.001)continue;float at=lamp[i].w/(l2+.12)*k_lamp;D/=sqrt(l2);c+=alb*lampc[i].rgb*at*max(dot(N,D),0.)*2.2;sp+=lampc[i].rgb*min(ggx(N,V,D,a_)*at,4.);}
 float F=.03+.97*pow(1.-max(dot(N,V),0.),5.);vec3 rf=sky(reflect(rd,N),2.+ro*5.);c+=rf*F*ao*1.2+sp+em;
 float r=length(P-eye);if(DP.w>.5){float f=exp(-r*.060);c=c*vec3(1.,.42,.40)*f+vec3(.020,.0010,.0016)*(DP.x+DP.z*.8)*(1.-f)*(.35+.65*max(rd.y*.5+.5,0.));}
 else{float fog=1.-exp(-r*(.011+.035*Z.z));vec3 fd=normalize(vec3(rd.x,.02,rd.z));vec3 haze=sky(fd,5.5)+vec3(.0030,.0022,.0024)*Z.z*(.4+Z.w)+MOON*.010*Z.z*pow(max(dot(fd,moon),0.),6.);c=mix(c,haze,fog);}
 vec4 q=VP*vec4(P,1);gl_FragDepth=clamp(q.z/q.w*.5+.5,0.,1.);o=vec4(c,cov);}`.replace('float hue(vec3 p)', 'vec3 blood0(){return vec3(.215,.003,.005);}\nfloat hue(vec3 p)')
// Under the surface, the thing that lives there, its throat, and the same thing as it shows on the page.
const MURK = `uniform vec4 DP;uniform sampler2D nz;
// DP: light left from above, glow of the thing below, lightning, 1 when under water.
float beat(float x){x=fract(x);return exp(-sq((x-.17)/.07))+.55*exp(-sq((x-.42)/.09));}
float sq2(float x){return x*x;}`
export const DEEP = HEAD + `in vec2 uv;out vec4 o;float sq(float x){return x*x;}${MURK}
uniform sampler2D seaT;uniform mat3 cam;uniform mat4 VP;uniform vec2 lens;uniform vec3 eye,moon;uniform vec4 core;uniform vec4 G;uniform vec4 lamp;uniform float phase;
// core: where it is, how wide its throat stands open. G: how far its arms have closed, time, how much of it can be seen, bubbles.
float smin(float a,float b,float k){float h=max(k-abs(a-b),0.)/k;return min(a,b)-h*h*k*.25;}
float ss(float a,float b,float v){return smoothstep(a,b,v);}
// Only where a ray has landed does it matter how far round its arm that is.
bool near_=false;
// Three rings of arms. reach: for each arm which way it stands from the middle, how high it goes, how far out it begins. turn: its own swing.
uniform vec4 reach[26],turn[26];
vec3 arms(vec3 q,int N,int from,float R,float L,float th,float seed,float close,float other){
 // Far from the ring that the arms stand in, how far it is will do.
 float t=G.y,hi=clamp(q.y,-3.,L*1.14),ua=max(hi,0.)/(L*1.14),ub=min(max(hi,0.)/(L*.80),1.),sway=2.6*ub*(1.-.82*close),wide=th*(pow(1.-ua,.85)*.96+.05)*1.24,ring=length(q.xz),shaft=1.-ss(0.,12.,q.y-(eye.y-core.y));
 float inn=R*.78*(1.-close*ss(.04,1.05,ub)*.95)-sway,outer=max(R*1.22*(1.-close*ss(.04,1.05,ua)*.95)+sway,(wide+1.5)*shaft)+1.7*ub;
 float least=length(vec2(max(max(inn-ring,ring-outer),0.),q.y-hi))-wide;if(least>3.||least>other+2.3)return vec3(least,0,0);
 int id=int(floor((atan(q.z,q.x)+seed)*float(N)/6.28318)),J=close>.12&&ring<inn*.6+1.6?2:1;
 vec2 A=hi*vec2(.27,.61)-t*vec2(1.,1.7);vec4 w=vec4(sin(A),cos(A));vec2 g=vec2(sin(hi*.21+t*.7),cos(hi*.21+t*.7));float pulse=th*(1.+.24*beat(phase-ua*.9));
 vec3 best=vec3(1e9,0,0),V=vec3(0);vec2 D=vec2(1,0);float at=0.;for(int j=-J;j<=J;j++){int m=(id+j+2*N)%N;vec4 K=reach[from+m],P=turn[from+m];float h=min(hi,K.z),u=max(h,0.)/K.z;
  float c=K.w*(1.-close*ss(.04,1.05,u)*.95)+(1.9*(w.x*P.x+w.z*P.y)+.7*(w.y*P.z+w.w*P.w))*u*(1.-.82*close),tg=1.7*(g.x*P.z+g.y*P.w)*u*(1.-.6*close);
  float r=pulse*((1.-u)*(1.17-.17*(1.-u))*.96+.05);
  // Below and around whoever is looking, the arms leave a shaft; they only meet above.
  c=max(c,(r+1.5)*shaft);tg*=1.-.7*shaft*close;vec3 v=vec3(q.xz-K.xy*c-vec2(-K.y,K.x)*tg,q.y-h);float k=length(v)-r;if(k<best.x){best=vec3(k,u,0.);V=v;D=K.xy;at=float(m);}}
 if(near_)best.z=atan(dot(V.xy,D),dot(V.xy,vec2(-D.y,D.x)))+at*3.;return best;}
float knots(vec3 p){return textureLod(nz,p.xz*.055+p.y*.021,0.).x;}
vec4 map(vec3 p){vec3 q=p-core.xyz;float r=length(q.xz),d,low;
 // Well above it the bed is only as near as its highest places.
 bool up=q.y>6.5;float an=0.;if(up)low=min(q.y-.4+.020*r*r,length(vec2(r-3.0-core.w*1.4,(q.y-.6)*.85))-1.9);else{an=atan(q.z,q.x);float lip=length(vec2(r-3.0-core.w*1.4,(q.y-.6)*.85))-(1.55+.16*sin(an*26.+3.*sin(r*2.))+.18*beat(phase-.9));low=smin(q.y+1.2+.020*r*r-1.6*knots(q*2.),lip,2.6);}
 vec3 a=arms(q,8,0,7.2,33.,1.75,.0,G.x,low);d=smin(low,a.x,1.7);vec3 b=arms(q+vec3(0,2.,0),7,8,15.,44.,2.9,.45,G.x*.55,d);d=smin(d,b.x,2.2);vec3 e=q.y>24.?vec3(q.y-19.8,0.,0.):arms(q-vec3(0,1.,0),11,15,4.6,15.,.62,.2,G.x,d);d=smin(d,e.x,.9);
 if(!up){float sh=r-(.55+core.w*2.0+.22*sin(q.y*2.6+phase*6.28)+.10*sin(an*17.));d=max(d,-max(sh,q.y-6.));}
 vec3 n=a.x<b.x?a:b;if(e.x<n.x)n=e;return vec4(d,n.y,n.z,step(n.x,low));}
#ifdef FAR
// First for squares of eight by eight: how far every ray in them can go before it could touch anything.
void main(){vec3 rd=normalize(cam*vec3((uv*2.-1.)*lens,1.));float w=lamp.x,t=.25;for(int i=0;i<64;i++){float d=map(eye+rd*t).x-w*t;if(d<.02+.004*t)break;t+=d*.62;if(t>72.)break;}o=vec4(max(t*(1.-w)-.05,.25),0,0,1);}
#else
uniform sampler2D far;uniform vec4 part;
void main(){vec3 rd=normalize(cam*vec3((uv*2.-1.)*lens,1.));float up=max(rd.y,0.);vec3 water=vec3(.030,.0011,.0019)*DP.x*(.10+.90*pow(rd.y*.5+.5,2.2))+vec3(.045,.002,.003)*DP.z*pow(rd.y*.5+.5,2.);vec3 c=water;float T=G.y;
 // The surface, from below: a bright round window that breaks up as it moves.
 if(rd.y>.02&&eye.y<0.){float t=-eye.y/rd.y;vec3 P=eye+rd*t;vec4 s=textureLod(seaT,P.xz/64.,2.);vec2 e=vec2(.25,0);vec2 g=vec2(textureLod(seaT,(P.xz+e)/64.,1.).x-textureLod(seaT,(P.xz-e)/64.,1.).x,textureLod(seaT,(P.xz+e.yx)/64.,1.).x-textureLod(seaT,(P.xz-e.yx)/64.,1.).x)*2.+(textureLod(nz,P.xz*.17+T*.03,0.).xy-.5)*.55;vec3 n=normalize(vec3(-g.x,1.,-g.y));float win=ss(.60,.80,dot(rd,n));float glit=pow(max(dot(normalize(rd+n*vec3(.55,0.,.55)),normalize(moon*vec3(1,1.6,1))),0.),18.);float f=exp(-t*.075);
  c+=(vec3(.095,.0045,.0055)*win+vec3(1.,.27,.21)*glit*win*1.5)*f*DP.x+vec3(1.,.15,.12)*(win*.38+glit)*DP.z*f*.9;}
 // Shafts of what light there is.
 {vec3 L=normalize(moon*vec3(1,1.8,1));float acc=0.;for(int i=0;i<5;i++){float t=2.+float(i)*2.6+1.5*fract(sin(dot(gl_FragCoord.xy,vec2(12.98,78.23)))*43758.5);vec3 p=eye+rd*t;vec2 h=(p-L*(p.y/L.y)).xz;acc+=pow(textureLod(nz,h*.045+T*.004,1.).x,5.)*exp(p.y*.11)*exp(-t*.05);}c+=vec3(.55,.018,.016)*acc*(DP.x*.30+DP.z*.55)*(.35+.65*pow(max(dot(rd,L),0.),3.));}
 float tl=1e3;if(G.z>.001){vec3 ro=eye;ivec2 hi=ivec2(part.zw)-1,fi=ivec2(floor(uv*part.zw-.5)),oo=ivec2(0);float t=min(min(texelFetch(far,clamp(fi,oo,hi),0).r,texelFetch(far,clamp(fi+ivec2(1,0),oo,hi),0).r),min(texelFetch(far,clamp(fi+ivec2(0,1),oo,hi),0).r,texelFetch(far,clamp(fi+ivec2(1,1),oo,hi),0).r));vec4 m;bool hit=false;for(int i=0;i<72;i++){m=map(ro+rd*t);if(m.x<.004*t*.5+.004){hit=true;break;}t+=m.x*.66;if(t>70.)break;}
  vec3 q0=core.xyz-eye;float ca=max(dot(rd,normalize(q0)),0.);
  if(hit){tl=t;vec3 p=ro+rd*t;float e=.010*t*.5+.012;near_=true;m=map(p);near_=false;vec2 k=vec2(e,0);vec3 n=normalize(vec3(map(p+k.xyy).x,map(p+k.yxy).x,map(p+k.yyx).x)-m.x);
   float fib=textureLod(nz,vec2(m.y*2.2,m.z*.42),0.).z,fi2=textureLod(nz,vec2(m.y*5.,m.z*1.1+.3),0.).z;vec3 qq=p-core.xyz;if(m.w<.5){fib=textureLod(nz,vec2(length(qq.xz)*.10,atan(qq.z,qq.x)*1.6),0.).z;fi2=textureLod(nz,qq.xz*.21,0.).x;}n=normalize(n+(fib-.5)*.75*normalize(cross(n,vec3(.2,1.,.1)))+(fi2-.5)*.35*n.yzx);
   float ao=clamp(map(p+n*.7).x/.7,0.,1.)*.6+.4*clamp(map(p+n*.2).x/.2,0.,1.);vec3 alb=mix(vec3(.060,.0035,.005),vec3(.25,.014,.015),ss(.25,.75,fib))*(.40+1.1*fi2)*(.55+.75*ss(.30,.62,textureLod(nz,p.xz*.05+p.y*.043,0.).x));
   vec3 lit=vec3(0);lit+=alb*max(n.y*.5+.5,0.)*vec3(1.,.35,.32)*(DP.x*.10*exp(p.y*.035)+DP.z*.55);vec3 H=normalize(normalize(vec3(.15,1.,-.2))-rd);lit+=vec3(1.,.5,.45)*pow(max(dot(n,H),0.),38.)*(DP.x*.035+DP.z*.5);
   if(lamp.w>.001){vec3 D=lamp.xyz-p;float l2=dot(D,D);D/=sqrt(l2);float at=lamp.w/(l2+.4);lit+=alb*vec3(1.,.50,.20)*max(dot(n,D),0.)*at*6.+vec3(1.,.55,.25)*pow(max(dot(n,normalize(D-rd)),0.),42.)*at*1.7;}
   // Its own light: it runs under the skin, down every arm, towards the middle.
   float patch_=ss(.30,.62,textureLod(nz,p.xz*.05+p.y*.043,0.).x);float vein=(ss(.50,.78,fib)*.55+ss(.56,.72,fi2)*.35)*(.25+patch_)+.10;float band=beat(phase+m.y*1.1)*(m.w<.5?beat(phase-.25)*.9+.1:1.);lit+=vec3(1.,.055,.032)*vein*band*DP.y*.85*(.35+.65*ao);vec3 C=core.xyz+vec3(0,2.5,0)-p;float cl=dot(C,C);lit+=alb*vec3(1.,.13,.08)*DP.y*(.25+beat(phase))*max(dot(n,normalize(C))*.7+.3,0.)*52./(cl+16.);
   float rim=pow(1.-max(dot(n,-rd),0.),3.);lit+=vec3(.55,.022,.018)*rim*(DP.y*.10+DP.x*.04+DP.z*.3);lit*=ao;
   float in_=length((p-core.xyz).xz);if(p.y<core.y+1.&&in_<.9+core.w*2.3){float hol=.5+.5*sin((p.y-core.y)*2.6+phase*6.28);lit*=ss(-9.,1.,p.y-core.y)*(.10+.55*hol*hol);}
   float f=exp(-t*.040);c=mix(c,lit,f*G.z);}
  c+=vec3(.30,.008,.007)*DP.y*(.18+beat(phase))*pow(ca,7.)*.30*exp(-length(q0)*.018)*(1.-core.w*.75)*(tl<900.?1.-exp(-tl*.05):1.);}
 // Specks and air, at three distances.
 for(int i=0;i<3;i++){float f=float(i);vec2 a=vec2(atan(rd.x,-rd.z),asin(clamp(rd.y,-1.,1.)))*(7.+6.*f);a.y+=-T*(.16-.03*f)*(1.+6.*G.w)+f*3.1;a.x+=.3*sin(T*.4+f);vec2 g=floor(a);float h=fract(sin(dot(g,vec2(41.3,289.1)))*45758.5);vec2 q=fract(a)-.5-vec2(h-.5,fract(h*71.)-.5)*.7;float r=(.010+.045*fract(h*13.)*G.w+.012*fract(h*7.));float dd=length(q*vec2(max(cos(asin(clamp(rd.y,-1.,1.))),.3),1.));if(h>.62-.4*G.w){float rg=exp(-sq((dd-r)/.009))*G.w+exp(-sq(dd/(r*.8)))*.35;vec3 lc=lamp.w>.001?vec3(1.,.5,.2)*lamp.w*.05:vec3(0);c+=(vec3(.32,.055,.05)*(DP.x+DP.z*2.)+vec3(.5,.03,.02)*DP.y*.25+lc)*rg*.35;}}
 if(tl<900.){vec4 q=VP*vec4(eye+rd*tl,1);o=vec4(c,clamp(q.z/q.w*.5+.5,0.,.99998));}else o=vec4(c,.99999);}
#endif`
// Drawn smaller than the screen, then laid over it with its depth, so that wreckage can pass behind an arm.
export const LAY = HEAD + `in vec2 uv;out vec4 o;uniform sampler2D low;uniform vec4 part;void main(){vec4 c=texture(low,uv*part.xy);o=vec4(c.rgb,1);gl_FragDepth=c.a;}`
// The page while it is alive: what is red on it pumps, and the trunk swells.
export const SKIN = HEAD + `in vec2 uv;out vec4 o;float sq(float x){return x*x;}uniform sampler2D ui,nz;uniform vec4 Y;uniform vec4 X;uniform vec4 own;uniform vec2 root;uniform float phase;
// Y: zoom, how alive, flash, darkness. X: how grown, 1 when the page itself lies under this, shake. own: where a thing already lives on the page (from, to), and where the sidebar ends.
float beat(float x){x=fract(x);return exp(-sq((x-.17)/.07))+.55*exp(-sq((x-.42)/.09));}
void main(){vec2 p=vec2(uv.x,1.-uv.y)*vec2(1440,900)+X.zw;p=(p-root)/Y.x+root;vec2 d=p-root;float r=length(d);float b=beat(phase-r/900.);vec2 v=uv-.5;float hal=exp(-r/170.);
 // Over the living page: only the dark, which opens from the trunk outwards, and the glow.
 if(X.y>.5){float n=textureLod(nz,p/700.,2.).x;float dark=clamp(1.-smoothstep(-.35,.35,(1.-Y.w)*2.2-.35-r/1500.-(n-.5)*.5),0.,1.);dark=max(dark,min(dot(v,v)*1.1+.20,1.)*Y.y);o=vec4(vec3(.42,.012,.014)*Y.y*hal*(.10+.34*b)*(1.-dark),dark);return;}
 // It bulges under the page: near the trunk a lot, along the arms a little.
 float sw=Y.y*(.16+.30*beat(phase))*exp(-dot(d,d)/(2.*9500.));vec2 q=root+d*(1.-sw);if(p.x<own.z-1.&&q.x>own.z-2.)q=p;vec3 c=textureLod(ui,vec2(q.x/1440.,1.-q.y/900.),0.).rgb;
 float red=own.y>own.x?smoothstep(.06,.26,c.r-max(c.g,c.b))*step(own.x,p.x)*step(p.x,own.y):0.;c*=mix(1.,smoothstep(own.x-4.,own.x+84.,p.x),red*Y.y*.9);c+=red*Y.y*vec3(.62,.10,.07)*b*(.35+c.r)*smoothstep(own.x+6.,own.x+94.,p.x);c*=mix(1.,.80+.10*b,Y.y*(1.-red));c+=vec3(.42,.012,.014)*Y.y*hal*(.10+.34*b)*(1.-red);
 c*=1.-dot(v,v)*1.1*Y.y;c+=vec3(.8,.05,.04)*Y.z;o=vec4(c,1);}`
// New arms over the page. Each is a curve; the strip along it is shaded as if it were round.
export const ARM_V = HEAD + `float sq(float x){return x*x;}layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;layout(location=3) in vec4 f;uniform vec4 Y;uniform vec4 X;uniform vec4 N;uniform vec2 root;uniform float phase;out vec2 e;out vec4 k;out vec2 pos;
// a: from, first bend. b: second bend, end. c: width, when it starts, a number of its own, its length. N: how far grown, time, shadow, wriggle.
float beat(float x){x=fract(x);return exp(-sq((x-.17)/.07))+.55*exp(-sq((x-.42)/.09));}
vec2 at(float s){float m=1.-s;vec2 p=a.xy*m*m*m+a.zw*3.*m*m*s+b.xy*3.*m*s*s+b.zw*s*s*s;vec2 d=normalize(b.zw-a.xy);float w=(sin(s*8.+c.z*7.-N.y*1.5)*.62+sin(s*15.-N.y*2.3+c.z*3.)*.38)*s*(16.+c.w*.075)*N.w;float k=max(s-f.z,0.)/(1.-f.z+.0001);return p+vec2(-d.y,d.x)*w+f.xy*pow(k,1.25)+vec2(-f.y,f.x)*.22*sin(k*7.+c.z+N.y)*k;}
void main(){float g=clamp((N.x-c.y)/(1.-c.y)*1.0,0.,1.);g=1.-(1.-g)*(1.-g);float s=mix(f.z,g,float(gl_VertexID>>1)/72.);vec2 p=at(s),q=normalize(at(s+.006)-at(s-.006)+vec2(1e-4,0));vec2 n=vec2(-q.y,q.x);float tip=sqrt(clamp((g-s)*c.w/ (c.x*2.2+4.),0.,1.));
 float w=c.x*(1.-.74*(f.z>0.?(s-f.z)/(1.-f.z):s))*tip*(1.+(.20+.30*Y.y)*beat(phase-s*c.w/900.)+.10*sin(s*c.w*.045+c.z*5.))*smoothstep(0.,.05,g)*(f.z>0.?smoothstep(-.03,.05,s-f.z):smoothstep(-.012,.07,s));float side=float(gl_VertexID&1)*2.-1.;float m=N.z>0.?w*1.9+7.:w+1.;p+=n*side*m;if(N.z>0.)p+=vec2(5.,9.)*(.4+c.x/14.);
 e=vec2(side*m/max(w,.01),s*c.w);k=vec4(c.z,s,beat(phase-s*c.w/900.),w);pos=p;p=(p-root)*Y.x+root-X.zw;gl_Position=g<=0.||g<=f.z+.002?vec4(3,3,3,1):vec4(p/vec2(720.,-450.)+vec2(-1,1),0,1);}`
export const ARM_F = HEAD + `in vec2 e;in vec4 k;in vec2 pos;out vec4 o;uniform sampler2D nz;uniform vec4 Y;uniform vec4 N;
void main(){float x=abs(e.x);if(N.z>0.){float f=exp(-x*x*1.1)*.62*smoothstep(1.9+7./max(k.w,.5),.6,x);o=vec4(0,0,0,f*(1.-Y.w));return;}
 float z=sqrt(max(1.-x*x,0.));float an=asin(clamp(e.x,-1.,1.));float f=textureLod(nz,vec2(e.y/330.+k.x,an*.16+e.y/1400.+k.x*.37),0.).z,g=textureLod(nz,vec2(e.y/90.,an*.3+k.x),0.).x;float lit=.18+.72*z*z;vec3 n=normalize(vec3(e.x+(f-.5)*1.1,(g-.5)*.5,z+.12));
 vec3 c=mix(vec3(.20,.028,.036),vec3(.74,.135,.125),smoothstep(.26,.76,f))*lit*(.70+.5*g);float s=max(dot(n,normalize(vec3(-.42,.10,.86))),0.);c+=vec3(1.,.70,.64)*pow(s,34.)*.34;c+=vec3(.70,.10,.06)*k.z*(.18+.6*smoothstep(.45,.7,f))*(.3+z);c*=mix(.86,1.,k.y);float al=smoothstep(1.,1.-1.6/max(k.w,1.),x);
 // In the dark only what runs through it is seen.
 c=mix(c,vec3(.62,.045,.035)*k.z*k.z*(.10+.7*smoothstep(.42,.72,f))*(.25+z),Y.w);o=vec4(c,1.)*al;}`
export const DROP_V = G0 + `layout(location=0) in vec4 a;layout(location=1) in vec4 b;uniform mat3 cam;out vec2 q;out vec3 w;out float f;void main(){q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;vec3 v=b.xyz;float l=length(v);vec3 d=l>.01?v/l:cam[1];vec3 s=normalize(cross(d,cam[2]));w=a.xyz+s*q.x*a.w+d*q.y*a.w*(1.+min(l*.30,5.));f=b.w;gl_Position=VP*vec4(w,1);}`
export const DROP_F = G0 + `in vec2 q;in vec3 w;in float f;out vec4 o;void main(){float r=dot(q,q);if(r>1.)discard;float z=sqrt(1.-r);vec3 c=vec3(.16,.0024,.004)*(.10+.5*z)*(.35+Z.w)+vec3(1.,.50,.45)*pow(max(dot(vec3(q,z),normalize(vec3(-.4,.6,.7))),0.),40.)*(.05+.16*Z.w+.7*Z.x)+vec3(.20,.003,.003)*Z.x*.3;for(int i=0;i<2;i++){vec3 D=lamp[i].xyz-w;c+=vec3(.5,.06,.03)*lampc[i].rgb*lamp[i].w/(dot(D,D)+.3)*(.3+z);}o=vec4(c*f,f*smoothstep(1.,.7,r));}`
