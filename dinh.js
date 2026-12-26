// Phim ngắn 3 giây mùa Tết: dê (linh vật năm Đinh Mùi 2027) phi nước đại, nhảy qua vực rồi đứng trên đỉnh núi.
// Tự vẽ bằng WebGL2, không cần thư viện. Hình khối con dê nằm trong de.bin.gz. mua.js gọi window.phim().
(()=>{
const DAI=3,{sin,cos,PI,hypot,min,max,abs,floor,random,atan2,acos,sqrt,exp}=Math;
const kep=(x,a=0,b=1)=>x<a?a:x>b?b:x,tron=(a,b,x)=>{x=kep((x-a)/(b-a));return x*x*(3-2*x)},pha=(a,b,t)=>a+(b-a)*t;
const cong=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],chuan=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
const cheo=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],cham=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const nhan=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const dat=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
// xoay quanh trục z tại điểm (x,y)
const quay=(x,y,a)=>{const c=cos(a),s=sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,x-c*x+s*y,y-s*x-c*y,0,1]};
const quayY=(x,z,a)=>{const c=cos(a),s=sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,x-c*x-s*z,0,z+s*x-c*z,1]};
const nhin=(e,t,ng)=>{const f=chuan(cong(t,e,-1)),s0=chuan(cheo(f,[0,1,0])),u0=cheo(s0,f),c=cos(ng),d=sin(ng),s=s0.map((x,i)=>x*c+u0[i]*d),u=u0.map((x,i)=>x*c-s0[i]*d);
  return[s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-cham(s,e),-cham(u,e),cham(f,e),1]};

// ----- địa hình: [x, độ cao] của sống núi, đỉnh ở gần gốc toạ độ -----
const NUI=[[-44,-21],[-27,-12.8],[-14.3,-7.6],[-13.5,-7.9],[-12.7,-15],[-9.6,-16],[-8.7,-6],[-8,-5.05],[-6.3,-5],[-5.7,-4.5],[-4.7,-2.7],[-3,-2.6],[-2.5,-2],[-1.6,-.12],[-1.2,0],[.25,0],[.42,.3],[.95,.32],[1.25,-.3],[2.3,-3.6],[6,-10],[30,-26]];
const song=x=>{for(let i=1;i<NUI.length;i++)if(x<NUI[i][0]){const[a,b]=NUI[i-1],[c,d]=NUI[i];return pha(b,d,(x-a)/(c-a))}return -26};
const bam=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const on=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return pha(pha(bam(i,j),bam(i+1,j),a),pha(bam(i,j+1),bam(i+1,j+1),a),b)};
const go=(x,y)=>{let s=0,k=.5;for(let i=0;i<4;i++){s+=k*(1-abs(2*on(x,y)-1));x=x*2.03+7;y=y*2.03+3;k*=.5}return s};
const cao=(x,z)=>{const a=abs(z),r=max(0,a-.5-.35*on(x*.7,9)),n=go(x*.42+3,z*.42),f=tron(.3,3.5,a);
  return song(x+(n-.5)*f*2.4)-1.9*r**1.08*(.75+.5*on(x*.5,z*.3+20))+(n-.55)*(.10+3.2*f)+(go(x*1.7,z*1.7)-.5)*(.07+.55*f)};

// ----- xương và dáng: chân đặt theo điểm chạm (IK hai khớp) -----
const goc=(x,y)=>atan2(y,x);
const ik=(o,a,b,t,dau)=>{let dx=t[0]-o[0],dy=t[1]-o[1];const la=hypot(...a),lb=hypot(...b);let d=hypot(dx,dy);const D=kep(d,abs(la-lb)+.02,(la+lb)*.998);
  const g=goc(dx,dy),q=acos(kep((la*la+D*D-lb*lb)/(2*la*D),-1,1)),r=acos(kep((lb*lb+D*D-la*la)/(2*lb*D),-1,1));
  return[g+dau*q-goc(...a),g-dau*r-goc(...b)]};
const nghich=(m,p)=>{const x=p[0]-m[12],y=p[1]-m[13];return[m[0]*x+m[1]*y,m[4]*x+m[5]*y]}; // chỉ xoay quanh z
// d: {lung,nguc,co,dau,quay,duoi,ft,fp,rt,rp} chân: [trái trước, phải trước, trái sau, phải sau] = [x,y,góc móng]
function xuong(goc0,d){const B=[],n=nhan;
  const pel=quay(-.1,1.4,d.lung),ng=quay(-.1,1.4,d.nguc);B[0]=n(goc0,pel);B[1]=n(goc0,ng);
  B[2]=n(B[1],n(quayY(.6,0,d.quay*.45),quay(.62,1.5,d.co)));B[3]=n(B[2],n(quayY(1.12,0,d.quay*.55),quay(1.13,2.08,d.dau)));B[4]=n(B[0],quay(-.93,1.56,d.duoi));
  d.chan.forEach(([x,y,m],i)=>{const k=5+(i%2)*8;
    if(i<2){const t=nghich(ng,[x,y]),S=[.6,1.4],a1=kep((goc(t[1]-S[1],-(t[0]-S[0]))-goc(.175-S[1],-(.572-S[0]))),-1.6,1.6)*.42;
      const f1=quay(...S,a1),e=dat(f1,[.46,1.05,0]),[a2,a3]=ik(e,[.112,-.485],[0,-.39],t,1);
      const c=[e[0]+cos(a2)*.112+sin(a2)*.485,e[1]+sin(a2)*.112-cos(a2)*.485];
      const g=(o,b,a)=>n([1,0,0,0,0,1,0,0,0,0,1,0,o[0],o[1],0,1],n(quay(0,0,a),[1,0,0,0,0,1,0,0,0,0,1,0,-b[0],-b[1],0,1]));
      B[k]=n(B[1],f1);B[k+1]=n(B[1],g(e,[.46,1.05],a2));B[k+2]=n(B[1],g(c,[.572,.565],a3));B[k+3]=n(B[1],g([c[0]+sin(a3)*.39,c[1]-cos(a3)*.39],[.572,.175],m))}
    else{const t=nghich(pel,[x,y]),h=[-.72,1.42],A=[.2+.065,-.46-.39],V=[-.345,-.4],[a,b]=ik(h,A,V,t,1);
      const q=(p,w)=>[p[0]*cos(w)-p[1]*sin(w),p[0]*sin(w)+p[1]*cos(w)],s=cong([...h,0],[...q([.2,-.46],a),0]),k2=cong(s,[...q(V,b),0]),f=cong(k2,[...q([.065,-.39],a),0]);
      const g=(o,b,a)=>n([1,0,0,0,0,1,0,0,0,0,1,0,o[0],o[1],0,1],n(quay(0,0,a),[1,0,0,0,0,1,0,0,0,0,1,0,-b[0],-b[1],0,1]));
      B[k+4]=n(B[0],g(h,h,a));B[k+5]=n(B[0],g(s,[-.52,.96],b));B[k+6]=n(B[0],g(k2,[-.865,.56],a));B[k+7]=n(B[0],g(f,[-.80,.17],m))}});
  return B}
const noi=(ks,t)=>{let i=0;while(i<ks.length-2&&t>ks[i+1][0])i++;const a=ks[max(0,i-1)],b=ks[i],c=ks[i+1],d=ks[min(ks.length-1,i+2)],u=kep((t-b[0])/(c[0]-b[0]));
  return b[1].map((_,k)=>{const m0=(c[1][k]-a[1][k])/max(.001,c[0]-a[0])*(c[0]-b[0]),m1=(d[1][k]-b[1][k])/max(.001,d[0]-b[0])*(c[0]-b[0]),u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[1][k]+(u3-2*u2+u)*m0+(3*u2-2*u3)*c[1][k]+(u3-u2)*m1})};
// khoá: ftx fty mong | rtx rty mong | lung nguc co dau pitch dy
const PHI=[[1.16,.86,.7, -1.42,.42,-1.0, .10,.12,-.32,.30,.05,.10],[1.12,.20,.15, -1.05,.80,-1.3, .02,.02,-.20,.16,-.13,.0],[.02,.40,-1.1, -.18,.52,-.5, -.20,-.20,-.10,.05,-.03,-.06],[.62,.88,-1.2, -.02,.20,.25, -.16,-.12,-.22,.18,.13,-.05]];
const phi=p=>{p-=floor(p);const f=p*4,i=f|0;return noi([[-1,PHI[(i+3)%4]],[0,PHI[i]],[1,PHI[(i+1)%4]],[2,PHI[(i+2)%4]]],f-i)};
const NHAY=[[0,[.80,1.02,-1.1,-1.18,.10,-.3,.05,.12,-.25,.15,.42,0]],[.25,[1.12,1.12,-.5,-1.50,.42,-1.1,.12,.16,-.34,.28,.30,0]],[.6,[1.24,.80,.5,-1.36,.66,-1.2,.06,.10,-.34,.30,.02,0]],[.88,[1.12,.24,.3,-.80,.80,-1.1,-.05,-.02,-.16,.14,-.16,0]],[1,[.86,.17,.1,-.5,.62,-.8,-.14,-.12,-.08,.08,-.12,-.08]]];
const DUNG=[.66,.475,0,-.92,.17,0,.02,.10,-.02,-.16,.10,-.05];

// ----- kịch bản -----
const A1=.72,B1=1.42,L1=1.70,L2=2.04; // cắt cảnh 1, cắt cảnh 2, chạm mỏm, chạm đỉnh
const bay=(a,b,h,u)=>[pha(a[0],b[0],u),pha(a[1],b[1],u)+h*4*u*(1-u),0];
function canh(t){let p,v,w,qd=0; // p: vị trí, v: dáng trái, w: dáng phải (lệch nhịp)
  if(t<A1){const u=t/A1,x=pha(-25.4,-17.4,u);p=[x,song(x)-.07,0];const q=.12+u*2.25;v=phi(q);w=phi(q-.075);qd=.12;p[3]=.36}
  else if(t<B1){let u=(t-A1)/(B1-A1);u=pha(u,.5+.5*(2*u-1)**3,.42);p=bay([-14.9,song(-14.9)],[-7.55,-5.05],1.55,u);v=noi(NHAY,u);w=noi(NHAY,max(0,u-.05));w[0]-=.12;w[1]-=.12;p[3]=0;qd=.1}
  else if(t<L1){const u=(t-B1)/(L1-B1);p=bay([-7.3,-5.03],[-3.9,-2.62],.75,u);v=noi(NHAY,u);w=noi(NHAY,max(0,u-.08));p[3]=.12*(1-u);qd=.12}
  else if(t<L2){const u=(t-L1)/(L2-L1);p=bay([-3.7,-2.62],[-.12,0],.85,u);v=noi(NHAY,u);w=noi(NHAY,max(0,u-.08));p[3]=.12*(1-u);qd=.12}
  else{const u=t-L2,k=tron(0,.34,u),e=noi(NHAY,1);p=[-.12,0,0];v=e.map((x,i)=>pha(x,DUNG[i],k));w=v.slice();v[1]=pha(.17,.475,tron(0,.26,u))+.35*sin(PI*kep(u/.26))*(u<.26);w[1]=pha(.17,.475,tron(.08,.34,u))+.35*sin(PI*kep((u-.08)/.26));w[0]-=.12*k;w[3]+=.22*k;
    const nen=exp(-u*9)*sin(u*16);v[11]-=.16*nen;v[8]+=.14*tron(.15,.6,u);v[9]-=.10*tron(.15,.6,u);v[7]+=.02*sin(t*5);p[3]=0;qd=pha(.12,.62,tron(.1,.6,u))}
  return{p,v,w,qd}}
function dang(t){const{p,v,w,qd}=canh(t);const c=v,g0=nhan([1,0,0,0,0,1,0,0,0,0,1,0,p[0],p[1]+c[11],0,1],quay(-.1,1.1,c[10]+p[3]));
  // chân tính theo hệ thân đã nghiêng, riêng lúc đứng thì giữ móng đúng chỗ trên đá
  const giu=t>L2?tron(0,.2,t-L2):0,gn=nghich(quay(-.1,1.1,c[10]+p[3]),[0,0]);
  const ch=(x,y,m)=>{const f=nghich(g0,[p[0]+x,p[1]+y]);return[pha(x,f[0],giu),pha(y,f[1],giu),m-giu*c[10]]};
  const chan=[ch(v[0],v[1],v[2]),ch(w[0],w[1],w[2]),ch(v[3],v[4],v[5]),ch(w[3],w[4],w[5])];
  return{B:xuong(g0,{lung:c[6],nguc:c[7],co:c[8],dau:c[9],quay:-qd,duoi:.25*sin(t*20)-.1,chan}),p}}
// máy quay: đích, hướng nhìn từ đâu, nửa bề ngang khung hình, nghiêng máy
function may(t,ty){let d,h,r,ng=0;const p=canh(t).p;
  if(t<A1){const u=t/A1;d=[p[0]+.55,p[1]+1.35+.1*u,0];h=[1,pha(.02,.10,u),pha(.95,.62,u)];r=pha(1.42,1.12,u);ng=.07}
  else if(t<B1){const u=(t-A1)/(B1-A1);d=[p[0]+.35,p[1]+1.25,0];h=[pha(.55,-.12,u),pha(-.42,-.2,u),1];r=pha(1.9,2.15,sin(u*PI));ng=pha(-.08,.05,u)}
  else{const u=tron(B1,L2+.15,t),k=1-(1-tron(L2-.1,DAI,t))**2;const q=t<L2?p:[-.12,0,0];d=[q[0]+.32,q[1]+pha(1.35,1.72,k),0];h=[pha(-.55,.30,u)+.12*k,pha(-.34,-.20,u)+.10*k,1];r=pha(pha(1.95,1.62,u),1.95,k);ng=pha(.09,0,u)}
  const f=ty<1?.60:.42,D=max(r/(f*ty),max(r*.95,t<A1?1.7:0)/f);let e=cong(d,chuan(h),D);
  const rung=.012+.10*exp(-max(0,t-L2)*9)*(t>L2)+.05*exp(-max(0,t-L1)*12)*(t>L1&&t<L2)+(t<A1?.022:0);
  e=cong(e,[sin(t*61)*rung,sin(t*73+1)*rung,sin(t*53+2)*rung*.6]);d=cong(d,[sin(t*57+3)*rung*.7,cos(t*67)*rung*.7,0]);
  e[1]=max(e[1],cao(e[0],e[2])+.4);return{e,d,ng,f}}

// ----- chương trình tô bóng -----
const DAU=`#version 300 es
precision highp float;precision highp int;`;
const ANH=`uniform sampler2D N;uniform vec3 E,S;uniform float T;
float fb(vec2 p){return texture(N,p).r*.6+texture(N,p*2.7+.3).r*.28+texture(N,p*6.1+.7).r*.12;}
vec3 troi(vec3 d){float s=max(dot(d,S),0.),y=d.y;
 vec3 c=mix(vec3(.86,.27,.09),vec3(.33,.05,.075),smoothstep(-.02,.24,y));c=mix(c,vec3(.045,.022,.075),smoothstep(.18,.85,y));
 c+=vec3(1.3,.42,.10)*pow(s,14.)*.42+vec3(1.7,.75,.24)*pow(s,160.)*.7+vec3(9.,6.2,3.)*smoothstep(.9982,.9990,s);
 return c;}
vec3 suong(vec3 c,vec3 p,float d){vec3 r=(p-E)/d;float h=smoothstep(-4.,-15.,p.y);float a=1.-exp(-d*(.0022+.022*h));
 return mix(c,mix(vec3(.36,.11,.10),vec3(1.0,.42,.16),pow(max(dot(r,S),0.),3.)),a);}`;
const V_NEN=DAU+`in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,1.,1.);}`;
const F_TROI=DAU+ANH+`uniform mat4 I;in vec2 u;out vec4 o;
void main(){vec4 q=I*vec4(u,1.,1.);vec3 d=normalize(q.xyz/q.w-E);vec3 c=troi(d);float az=atan(d.x,-d.z),y=d.y;
 float m=fb(vec2(az*.35+T*.004,y*1.6-.1));float dm=smoothstep(.46,.74,m)*smoothstep(.02,.12,y)*(1.-smoothstep(.45,.9,y));
 float lo=smoothstep(.46,.74,fb(vec2(az*.35+T*.004+.012,y*1.6-.075)));
 c=mix(c,mix(vec3(.20,.03,.06),vec3(1.7,.60,.20),clamp(dm-lo*.75+.35,0.,1.))*(.6+1.2*pow(max(dot(d,S),0.),4.)),dm*.75);
 for(int i=0;i<3;i++){float f=float(i),k=.055-.035*f,h=k+(.10-.018*f)*(fb(vec2(az*(.16+.07*f)+f*.37,.13+f*.21))-.36)*1.9;
  float a=smoothstep(h+.0018,h-.0018,y);vec3 n=mix(vec3(.55,.15,.14),vec3(.16,.045,.085),f*.5);n+=vec3(1.1,.42,.12)*pow(max(dot(d,S),0.),6.)*(.5-.14*f);c=mix(c,mix(n,vec3(.70,.24,.12),smoothstep(h,h-.10,y)*.5),a);}
 if(y<.012){float t=(E.y+11.)/max(-y+.012,.004);vec2 g=(E.xz+d.xz*t);float a=fb(g*.0085+vec2(T*.006,0.)),b=fb(g*.0085+vec2(T*.006,0.)+S.xz*.012);
  float l=clamp((a-b)*5.+.5,0.,1.);vec3 n=mix(vec3(.16,.045,.085),vec3(1.05,.42,.19),l)*(.55+.8*a);n+=vec3(1.6,.75,.25)*pow(max(dot(d,S),0.),5.)*.5;c=mix(c,mix(n,vec3(.82,.28,.11),smoothstep(60.,500.,t)),smoothstep(.012,-.02,y));}
 o=vec4(c,1.);}`;
const BONG=`uniform highp sampler2DShadow D;uniform mat4 Q;uniform vec3 K;
float bong(vec3 p,vec3 n){vec4 q=Q*vec4(p+n*.03,1.);vec3 c=q.xyz*.5+.5;if(any(lessThan(c.xy,vec2(.01)))||any(greaterThan(c.xy,vec2(.99))))return 1.;c.z-=.0016;float s=0.;
 for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;s+=texture(D,vec3(c.xy+o*.0011,c.z));}return s*.25;}`;
const V_DA=DAU+`in vec3 p,n;uniform mat4 VP;out vec3 w,m;void main(){w=p;m=n;gl_Position=VP*vec4(p,1.);}`;
const F_DA=DAU+ANH+BONG+`in vec3 w,m;uniform float G;out vec4 o;
void main(){vec3 n=normalize(m),a=pow(abs(n),vec3(4.));a/=a.x+a.y+a.z;
 vec3 q=abs(n)+(texture(N,w.xy*.9+w.z).r-.5)*vec3(.35,.2,-.35);vec2 g=q.y>q.x&&q.y>q.z?w.xz:(q.x>q.z?w.zy:w.xy)*vec2(1.,.42);vec3 t1=q.y>q.x&&q.y>q.z?vec3(1,0,0):q.x>q.z?vec3(0,0,1):vec3(1,0,0),t2=q.y>q.x&&q.y>q.z?vec3(0,0,1):vec3(0,1,0);
 #define CAO(u) (texture(N,(u)*.17).g*.66+texture(N,(u)*.53+.4).g*.24+texture(N,(u)*1.9).r*.08)
 float h0=CAO(g),hx=CAO(g+vec2(.018,0.)),hy=CAO(g+vec2(0.,.018));n=normalize(n-(t1*(hx-h0)+t2*(hy-h0))/.018*.5);
 vec4 c1=texture(N,g*.08);float lop=texture(N,vec2(w.y*.21+c1.r*.5+w.x*.02,.31)).r;
 vec3 b=mix(vec3(.085,.052,.056),vec3(.27,.17,.15),smoothstep(.38,.8,h0));b=mix(b,vec3(.36,.19,.12),smoothstep(.5,.75,lop)*.5);
 float tuyet=smoothstep(.70,.84,m.y+(c1.r-.5)*.5+(h0-.6)*.5);b=mix(b,vec3(.74,.68,.72),tuyet*.8);
 float d=distance(w,E),s=bong(w,n),l=max(dot(n,K),0.)*s;vec3 v=(E-w)/d;
 float ho=smoothstep(.35,.75,h0);vec3 c=b*(vec3(2.5,1.55,.95)*l+mix(vec3(.13,.055,.075),vec3(.34,.24,.34),n.y*.5+.5)*(.35+.65*ho));
 c+=b*vec3(2.6,1.15,.4)*pow(max(dot(n,S),0.),1.)*.75*ho;c+=vec3(1.9,.8,.28)*pow(1.-max(dot(normalize(m),v),0.),5.)*max(dot(-v,S),0.)*.3*ho;
 c+=b*vec3(3.,1.5,.4)*G*exp(-dot(w-vec3(.2,.6,0.),w-vec3(.2,.6,0.))*.7)*.6;
 o=vec4(suong(c,w,d),clamp((d-14.)/40.,0.,1.));}`;
const XUONG=`in vec3 p,n;in vec4 b,w;in vec2 a;in float l;uniform mat4 B[21];mat4 da(){return B[int(b.x)]*w.x+B[int(b.y)]*w.y+B[int(b.z)]*w.z;}`;
const V_BONG=DAU+XUONG+`uniform mat4 Q;void main(){gl_Position=Q*(da()*vec4(p*4.0958,1.));}`;
const F_BONG=DAU+`void main(){}`;
const V_DE=DAU+XUONG+`uniform mat4 VP;uniform float SO,GIO;out vec3 W,M,L;out vec2 A;out float H,F;flat out int m;
void main(){mat4 d=da();vec3 q=p*4.0958;float h=float(gl_InstanceID)/SO,k=l*l*.060+l*.012;vec3 g=mat3(d)*vec3(-.75,-.45,0.);g+=vec3(-.35,.12*sin(q.x*9.+GIO*26.),.1*sin(q.y*7.+GIO*19.))*.8;
 vec3 x=(d*vec4(q,1.)).xyz;M=normalize(mat3(d)*n);x+=M*h*k+g*h*h*k*.95;W=x;L=q;A=a;H=h;F=l;m=int(b.w+.5);gl_Position=VP*vec4(x,1.);}`;
const F_DE=DAU+ANH+BONG+`in vec3 W,M,L;in vec2 A;in float H,F;flat in int m;uniform float G;out vec4 o;
void main(){vec3 n=normalize(M),v=E-W;float d=length(v);v/=d;vec3 t=abs(cross(dFdx(L),dFdy(L)));t=pow(t/(t.x+t.y+t.z+1e-9),vec3(5.));t/=t.x+t.y+t.z;
 vec2 e=vec2(.42,.17);float r=texture(N,L.zy*e.x,-.7).b*t.x+texture(N,L.xz*e.xx,-.7).b*t.y+texture(N,(L.xy+vec2(L.y*.4,0.))*vec2(.44,.25),-.7).b*t.z;
 if(H>0.&&(F<.03||r<.22+H*.62))discard;
 float ao=A.x,cv=A.y,s=bong(W,n),kl=dot(n,K),l=max(kl,0.)*s,bo=max(dot(n,S),0.);float vien=pow(1.-max(dot(n,v),0.),3.);
 vec3 c;float dl=max(dot(n,normalize(K+v)),0.);
 vec3 tr=mix(vec3(.10,.05,.075),vec3(.36,.27,.36),n.y*.5+.5);
 if(m==0){float xa=texture(N,L.xy*.6).r,ch=smoothstep(.95,.35,L.y),mo=smoothstep(1.42,1.66,L.x)*step(1.7,L.y);
  float vet=smoothstep(.13,.02,abs(L.x-.60-(1.45-L.y)*.35+(xa-.5)*.15))*smoothstep(1.75,1.55,L.y)*smoothstep(.95,1.15,L.y);vec3 b=mix(vec3(.165,.100,.064),vec3(.32,.205,.128),smoothstep(.3,.7,xa));b=mix(b,vec3(.52,.40,.28),smoothstep(1.22,1.02,L.y)*smoothstep(.45,.1,L.x)*step(-.45,L.x)*smoothstep(.22,.12,abs(L.z))*.7);b=mix(b,vec3(.11,.065,.045),smoothstep(1.45,1.72,L.y)*step(L.x,.55)*.6);b=mix(b,vec3(.10,.055,.04),max(vet*.8,smoothstep(.70,.92,L.x)*smoothstep(1.45,1.2,L.y)*.75));b=mix(b,vec3(.60,.50,.39),smoothstep(1.62,1.95,L.y)*smoothstep(1.5,1.2,L.x)*.5);b=mix(b,vec3(.74,.65,.53),step(1.24,L.x)*step(L.y,1.84)*step(1.3,L.y)*.8);b=mix(b,vec3(.20,.105,.065),ch*.88);b=mix(b,vec3(.17,.085,.06),mo*.85);
  b=mix(b,vec3(.40,.22,.12),smoothstep(.055,.0,abs(L.z))*smoothstep(1.5,1.62,L.y)*step(L.x,1.0)*.7);
  float mat=length(vec3(L.x-1.352,L.y-2.165,abs(L.z)-.112));b=mix(b,vec3(.05,.025,.02),smoothstep(.062,.036,mat));
  float mui=length(vec2(L.x-1.685,L.y-1.89)*vec2(1.,1.2))+abs(abs(L.z)-.034)*1.3;b=mix(b,vec3(.03,.015,.015),smoothstep(.045,.022,mui));
  float mieng=smoothstep(.010,.003,abs((L.y-1.842)-(L.x-1.6)*-.62))*step(1.44,L.x)*step(L.x,1.70);b*=1.-.75*mieng;
  b*=mix(.22,1.1,smoothstep(.15,.95,ao))*mix(.34,1.36,smoothstep(.34,.68,cv));b*=.50+.68*mix(r,H,.5);
  c=b*(vec3(3.7,2.5,1.62)*pow(max(kl*.82+.18,0.),1.35)*mix(.22,1.,s)+tr*1.25*ao);c+=b*vec3(2.8,1.15,.42)*bo*.75;
  c+=mix(vec3(2.6,1.15,.42),vec3(3.2,1.8,.9),bo)*vien*(.10+.95*max(dot(n,S)*.75+.4,0.))*(.35+.8*H)*(.4+.6*ao);c+=vec3(1.,.8,.6)*pow(dl,18.)*.10*s;
 }else if(m==1){vec3 b=mix(vec3(.10,.045,.018),vec3(.56,.275,.075),smoothstep(.25,.75,cv+ (texture(N,L.xy*vec2(1.4,3.)).g-.5)*.5));
  c=b*(vec3(2.8,1.9,1.2)*l+tr*1.3)*(.45+.55*ao)+vec3(3.2,2.,.8)*pow(dl,42.)*s+b*vec3(3.,1.4,.5)*(bo*.9+vien*1.7);c+=vec3(1.9,.62,.09)*G*(.10+.75*smoothstep(.55,.2,cv)+.5*vien);
 }else if(m==2)c=vec3(.055,.035,.03)*(vec3(2.6,1.8,1.2)*l+tr)+vec3(1.4,.9,.5)*pow(dl,30.)*.35+vec3(1.2,.5,.2)*vien*.5;
 else if(m==3){float mg=step(abs(L.y-2.166+(L.x-1.352)*.25),.0085)*step(abs(L.x-1.356),.022);c=mix(vec3(.85,.34,.04)*(.35+l*.8)+vec3(2.4,.95,.14)*G,vec3(.01),mg)+vec3(2.)*pow(dl,160.);}
 else if(m==4){float al=(L.x-.6)*.679+(L.y-1.53)*.734-.4;vec3 b=abs(al)>.030?vec3(.95,.58,.14):vec3(.62,.03,.045);c=b*(vec3(2.8,1.8,1.2)*l+tr*1.2)+vec3(1.6,.8,.3)*(pow(dl,24.)*.35+vien*.5);}
 else c=vec3(1.,.62,.16)*(vec3(2.6,1.8,1.2)*l+tr*1.4)+vec3(4.,2.6,1.1)*pow(dl,36.)+vec3(2.,1.,.3)*vien+vec3(2.2,1.,.2)*G*.5;
 o=vec4(suong(c,W,d),0.);}`;
const V_KHAN=DAU+`in vec3 p,n;in vec2 u;uniform mat4 VP;out vec3 W,M;out vec2 U;void main(){W=p;M=n;U=u;gl_Position=VP*vec4(p,1.);}`;
const F_KHAN=DAU+ANH+BONG+`in vec3 W,M;in vec2 U;out vec4 o;void main(){vec3 v=normalize(E-W),n=normalize(M);if(dot(n,v)<0.)n=-n;float s=bong(W,n);
 vec3 b=abs(U.y)>.80||U.x>.955?vec3(1.,.60,.15):vec3(.70,.025,.045);b*=.85+.3*texture(N,U*vec2(2.,.4)).r;vec3 h=normalize(K+v);
 vec3 c=b*(vec3(2.7,1.7,1.1)*max(dot(n,K)*.8+.2,0.)*mix(.4,1.,s)+vec3(.26,.14,.17));c+=b*vec3(3.4,1.3,.5)*max(dot(-n,S),0.)*.55+b*vec3(2.6,1.,.4)*max(dot(n,S),0.);c+=vec3(1.5,.6,.35)*pow(max(dot(n,h),0.),16.)*.35;c+=b*pow(1.-max(dot(n,v),0.),3.)*1.8;
 o=vec4(c,0.);}`;
const V_HAT=DAU+`in vec2 q;in vec4 p,c,k;uniform mat4 V,P;out vec2 u;out vec4 C;flat out float t;flat out float s;out vec3 w;
void main(){vec4 e=V*vec4(p.xyz,1.);vec2 z=q;float a=k.x;if(k.y>.5&&k.y<1.5){z.x*=k.z;}z=mat2(cos(a),sin(a),-sin(a),cos(a))*z;e.xy+=z*p.w;u=q;C=c;t=k.y;s=k.w;w=p.xyz;gl_Position=P*e;}`;
const F_HAT=DAU+ANH+`in vec2 u;in vec4 C;flat in float t,s;in vec3 w;out vec4 o;void main(){float r=length(u);
 if(t<.5){float n=fb(u*.16+s);float a=smoothstep(1.,.15,r+(n-.5)*1.5)*C.a;vec2 g=vec2(fb(u*.16+s+.02)-n);vec3 c=C.rgb*(.75+.5*n+u.y*.22+g.x*3.);o=vec4(c*a,a);}
 else if(t<1.5){float a=smoothstep(1.,0.,r);a*=a;o=vec4(C.rgb*a*C.a,0.);}
 else if(t<2.5){float a=smoothstep(1.,.86,length(u*vec2(1.,1.5+.4*u.x)));o=vec4(C.rgb*(.75+.45*u.x+.2*u.y)*a*C.a,a*C.a);}
 else{float g=atan(u.y,u.x),e=.62+.22*sin(g*3.+s*20.)+.13*sin(g*5.+s*50.);float a=smoothstep(e,e-.07,r)*C.a;float l=dot(normalize(vec3(u,.7)),normalize(vec3(.6,.7,.4)));o=vec4(C.rgb*(.35+1.1*max(l,0.)+.5*step(.3,fract(l*3.+s)))*a,a);}}`;
const F_SANG=DAU+`uniform sampler2D X;in vec2 u;out vec4 o;void main(){vec2 q=u*.5+.5,d=1./vec2(textureSize(X,0));vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;c+=min(texture(X,q+k*d).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.2,3.2,l),1.);}`;
const F_MO=DAU+`uniform sampler2D X;uniform vec2 R;in vec2 u;out vec4 o;void main(){vec2 q=u*.5+.5;vec3 c=texture(X,q).rgb*.227;float w[4]=float[4](.1945,.1216,.0541,.0162);for(int i=0;i<4;i++){vec2 d=R*float(i+1)*1.3;c+=(texture(X,q+d).rgb+texture(X,q-d).rgb)*w[i];}o=vec4(c,1.);}`;
const F_TIA=DAU+`uniform sampler2D X;uniform vec2 M;in vec2 u;out vec4 o;void main(){vec2 q=u*.5+.5,d=(M-q)/28.*.92;vec3 c=vec3(0.);float k=1.;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);q+=d*j;for(int i=0;i<28;i++){c+=texture(X,q).rgb*k;q+=d;k*=.945;}o=vec4(c/14.,1.);}`;
const F_CUOI=DAU+`uniform sampler2D X,Y,Z,R,N;uniform vec2 M,VT;uniform vec4 SO;uniform float T,AL,NG,TY,LO;in vec2 u;out vec4 o;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u*.5+.5,z=u*vec2(TY,1.);
 vec2 a=(q-SO.xy)*vec2(TY,1.);float r=length(a),sv=SO.w*smoothstep(.07,.0,abs(r-SO.z));q-=normalize(a+1e-5)/vec2(TY,1.)*sv*.016;
 vec4 g=texture(X,q);vec3 c=vec3(0.);float ca=.0016*dot(u,u);
 vec3 s0=vec3(texture(X,q+u*ca).r,g.g,texture(X,q-u*ca).b);
 vec3 mo=vec3(0.);for(int i=-3;i<4;i++)mo+=texture(X,q+VT*float(i)/3.).rgb;mo/=7.;c=mix(s0,mo,clamp(length(VT)*60.,0.,1.)*smoothstep(.0,.05,g.a)*.92);
 vec3 b=texture(Y,q).rgb*.55+texture(Z,q).rgb*.75;c+=b*.26+texture(R,q).rgb*vec3(1.,.62,.32)*NG*.36;
 vec2 sm=(q-M)*vec2(TY,1.);float vs=exp(-abs(sm.y)*95.)*exp(-abs(sm.x)*1.9);c+=vec3(1.,.42,.22)*vs*.45*NG;
 for(int i=0;i<4;i++){float f=float(i);vec2 h=(q-mix(M,vec2(.5),1.25+f*.42))*vec2(TY,1.);float d=length(h),k=.035+.03*fract(f*1.7);c+=mix(vec3(1.,.4,.15),vec3(.5,.25,.6),fract(f*.6))*smoothstep(k,k*.82,d)*(.4+.6*smoothstep(k*.4,k,d))*.05*NG;}
 c+=vec3(3.,1.7,.7)*LO;
 c*=.88;c=aces(c);c=mix(c,c*c*(3.-2.*c),.42);float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*vec3(.93,.99,1.13),(1.-smoothstep(0.,.42,l))*.55);c=mix(vec3(l),c,1.12);c=pow(c,vec3(.93));
 c*=1.-.42*smoothstep(.55,1.55,length(u*vec2(.82,.88)));c+=(fract(sin(dot(gl_FragCoord.xy+T*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.02;
 float n=texture(N,q*vec2(TY,1.)*.5).r*.6+texture(N,q*vec2(TY,1.)*1.7).r*.4,e=n*.75+length(sm)*.42;float k=(1.-AL)*1.25-.02;float al=T<1.?AL:smoothstep(k-.04,k+.04,e);if(T>1.)c+=vec3(.75,.27,.06)*smoothstep(.16,.0,abs(e-k-.05))*step(.001,1.-AL);
 al=clamp(al,0.,1.);o=vec4(c*al,al);}`;

let dangChieu=false,tep=null;
const taiDe=()=>tep||=fetch('de.bin.gz?v=1').then(r=>{if(!r.ok)throw 0;return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()});
window.phim=async()=>{
  if(dangChieu)return false;dangChieu=true;const luc=performance.now();let du;
  const cv=document.createElement('canvas'),gl=cv.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance'});
  const thoi=()=>{dangChieu=false;return false};
  if(!gl||!window.DecompressionStream||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return thoi();
  try{du=await taiDe()}catch{tep=null;return thoi()}
  const tre=()=>performance.now()-luc>4000||document.hidden; // mạng hoặc máy chậm thì thôi, không chen ngang lúc đang làm
  if(tre())return thoi();cv.id='phim';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:30;touch-action:none';
  gl.getExtension('OES_texture_float_linear');
  const ct=(v,f)=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}
    ['p','n','b','w','a','l','q','c','k','u'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return p};
  const CT=Object.fromEntries(Object.entries({troi:[V_NEN,F_TROI],da:[V_DA,F_DA],bong:[V_BONG,F_BONG],de:[V_DE,F_DE],khan:[V_KHAN,F_KHAN],hat:[V_HAT,F_HAT],sang:[V_NEN,F_SANG],mo:[V_NEN,F_MO],tia:[V_NEN,F_TIA],cuoi:[V_NEN,F_CUOI]}).map(([k,[v,f]])=>[k,{p:ct(v,f),u:{}}]));
  // chờ trình duyệt biên dịch ở luồng khác để trang không bị khựng
  const ss=gl.getExtension('KHR_parallel_shader_compile');if(ss)while(performance.now()-luc<4000&&Object.values(CT).some(c=>!gl.getProgramParameter(c.p,ss.COMPLETION_STATUS_KHR)))await new Promise(k=>setTimeout(k,16));
  for(const k in CT){const c=CT[k];if(!gl.getProgramParameter(c.p,gl.LINK_STATUS)){console.warn('phim',k,gl.getProgramInfoLog(c.p),...gl.getAttachedShaders(c.p).map(s=>gl.getShaderInfoLog(s)));return thoi()}
    for(let i=gl.getProgramParameter(c.p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(c.p,i).name.replace('[0]','');c.u[n]=gl.getUniformLocation(c.p,n)}}
  if(tre())return thoi();
  let ch;const dung=k=>{ch=CT[k];gl.useProgram(ch.p)},U1=(n,x)=>ch.u[n]&&gl.uniform1f(ch.u[n],x),U2=(n,x,y)=>ch.u[n]&&gl.uniform2f(ch.u[n],x,y),U3=(n,v)=>ch.u[n]&&gl.uniform3fv(ch.u[n],v),UM=(n,m)=>ch.u[n]&&gl.uniformMatrix4fv(ch.u[n],false,m);
  const UT=(n,i,t,k=gl.TEXTURE_2D)=>{if(!ch.u[n])return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(k,t);gl.uniform1i(ch.u[n],i)};
  const dem=(d,k=gl.ARRAY_BUFFER,c=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(k,b);gl.bufferData(k,d,c);return b};
  const tt=(i,n,k,ch_,buoc,lech,chia)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,k,ch_,buoc,lech);if(chia)gl.vertexAttribDivisor(i,chia)};
  const vao=f=>{const v=gl.createVertexArray();gl.bindVertexArray(v);f();gl.bindVertexArray(null);return v};
  // con dê
  const [nv,ni]=new Uint32Array(du,0,2),bv=new Uint8Array(du,8,nv*20),bi=new Uint16Array(du.slice(8+nv*20));
  const vDe=vao(()=>{dem(bv);tt(0,3,gl.SHORT,true,20,0);tt(4,2,gl.UNSIGNED_BYTE,true,20,6);tt(1,3,gl.BYTE,true,20,8);tt(5,1,gl.UNSIGNED_BYTE,true,20,11);tt(2,4,gl.UNSIGNED_BYTE,false,20,12);tt(3,4,gl.UNSIGNED_BYTE,true,20,16);dem(bi,gl.ELEMENT_ARRAY_BUFFER)});
  // núi
  const NX=360,NZ=84,dv=new Float32Array(NX*NZ*6),di=new Uint16Array((NX-1)*(NZ-1)*6);
  {const X=i=>-34+46*i/(NX-1),Z=j=>{const s=j/(NZ-1)*2-1;return s*(1.6+16*s*s)};let k=0;
   for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const o=(i*NZ+j)*6;dv[o]=X(i);dv[o+2]=Z(j);dv[o+1]=cao(dv[o],dv[o+2])}
   for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const o=(i*NZ+j)*6,a=(min(NX-1,i+1)*NZ+j)*6,b=(max(0,i-1)*NZ+j)*6,c=(i*NZ+min(NZ-1,j+1))*6,d=(i*NZ+max(0,j-1))*6;
     const n=chuan([-(dv[a+1]-dv[b+1])/(dv[a]-dv[b]),1,-(dv[c+1]-dv[d+1])/(dv[c+2]-dv[d+2])]);dv.set(n,o+3)}
   for(let i=0;i<NX-1;i++)for(let j=0;j<NZ-1;j++){const a=i*NZ+j,b=a+NZ;di.set([a,a+1,b,b,a+1,b+1],k);k+=6}}
  const vDa=vao(()=>{dem(dv);tt(0,3,gl.FLOAT,false,24,0);tt(1,3,gl.FLOAT,false,24,12);dem(di,gl.ELEMENT_ARRAY_BUFFER)});
  const vNen=vao(()=>{dem(new Float32Array([-1,-1,3,-1,-1,3]));tt(0,2,gl.FLOAT,false,8,0)});
  // khăn lụa: hai dải, mô phỏng dây có quán tính
  const DK=16,kb=new Float32Array(2*DK*2*8),ki=[];for(let r=0;r<2;r++)for(let i=0;i<DK-1;i++){const a=(r*DK+i)*2;ki.push(a,a+1,a+2,a+2,a+1,a+3)}
  let bK;const vKhan=vao(()=>{bK=dem(kb,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);tt(0,3,gl.FLOAT,false,32,0);tt(1,3,gl.FLOAT,false,32,12);tt(9,2,gl.FLOAT,false,32,24);dem(new Uint16Array(ki),gl.ELEMENT_ARRAY_BUFFER)});
  // hạt
  const MAXH=620,hb=new Float32Array(MAXH*12);let bH;const vHat=vao(()=>{dem(new Float32Array([-1,-1,1,-1,-1,1,1,1]));tt(6,2,gl.FLOAT,false,8,0);bH=dem(hb,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);tt(0,4,gl.FLOAT,false,48,0,1);tt(7,4,gl.FLOAT,false,48,16,1);tt(8,4,gl.FLOAT,false,48,32,1)});
  // hoạ tiết nhiễu lặp được: r mây, g đá, b sợi lông, a mịn
  const NN=256,nd=new Uint8Array(NN*NN*4);{const lop=(f,s)=>{const g=new Float32Array(f*f).map(()=>random());return(x,y)=>{const a=x*f/NN,b=y*f/NN,i=a|0,j=b|0,u=a-i,v=b-j,U=u*u*(3-2*u),V=v*v*(3-2*v),q=(m,n)=>g[(n%f)*f+m%f];return pha(pha(q(i,j),q(i+1,j),U),pha(q(i,j+1),q(i+1,j+1),U),V)}};
    const L=[4,8,16,32,64].map(f=>lop(f)),R=[6,12,24,48,96].map(f=>lop(f));
    for(let y=0;y<NN;y++)for(let x=0;x<NN;x++){let a=0,b=0,k=.52;for(let i=0;i<5;i++){a+=L[i](x,y)*k;b+=(1-abs(2*R[i](x,y)-1))*k;k*=.5}const o=(y*NN+x)*4;nd[o]=a*255;nd[o+1]=b*235;nd[o+2]=random()*255;nd[o+3]=random()*255}}
  const tN=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tN);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,NN,NN,0,gl.RGBA,gl.UNSIGNED_BYTE,nd);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  // bóng đổ
  const BD=1024,tB=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tB);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,BD,BD);
  for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const fB=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tB,0);gl.drawBuffers([gl.NONE]);
  // các lớp ảnh trung gian
  let W,H,ty,K0=1,F={};
  const lop=(w,h)=>{w=max(2,w|0);h=max(2,h|0);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{f,t,w,h}};
  const xoa=()=>{for(const k in F){const x=F[k];gl.deleteFramebuffer(x.f);x.t&&gl.deleteTexture(x.t);x.r?.forEach(r=>gl.deleteRenderbuffer(r))}F={}};
  const co=()=>{xoa();const s=min(devicePixelRatio||1,1.75,sqrt(9.5e5/(innerWidth*innerHeight)))*K0;W=max(2,innerWidth*s|0);H=max(2,innerHeight*s|0);ty=W/H;cv.width=W;cv.height=H;
    F.anh=lop(W,H);const f=gl.createFramebuffer(),r=[gl.createRenderbuffer(),gl.createRenderbuffer()],mau=min(4,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,f);
    [[gl.RGBA16F,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].forEach(([k,a],i)=>{gl.bindRenderbuffer(gl.RENDERBUFFER,r[i]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,mau,k,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r[i])});F.ve={f,r};
    F.a=lop(W/4,H/4);F.b=lop(W/4,H/4);F.c=lop(W/10,H/10);F.d=lop(W/10,H/10);F.e=lop(W/4,H/4)};
  co();gl.bindFramebuffer(gl.FRAMEBUFFER,F.ve.f);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return thoi();

  const S=chuan([-.16,.17,-1]),K=chuan([.62,.62,.52]);
  const day=[0,1].map(()=>null),hat=[];
  const them=(loai,x,v,co_,song_,c,a=1,ex={})=>{if(hat.length<MAXH)hat.push({k:loai,x,v,r:co_,d:0,D:song_,c,a,g:random()*6.3,q:(random()-.5)*8,s:random(),...ex})};
  const R=(a,b)=>a+(b-a)*random();
  const bui=(p,n,m)=>{for(let i=0;i<n;i++)them(0,cong(p,[R(-.3,.3),R(0,.12),R(-.3,.3)]),[R(-1.6,1.2)*m,R(.2,1.5)*m,R(-1.5,1.7)*m],R(.18,.42)*m,R(.45,.95),[.72,.40,.28],R(.18,.34));
    for(let i=0;i<n*.8;i++)them(3,cong(p,[R(-.2,.2),.05,R(-.2,.2)]),[R(-3,2.2)*m,R(1.2,4.6)*m,R(-2,3)*m],R(.02,.07),R(.5,1),[.40,.24,.19]);};
  const vong=p=>{for(let i=0;i<46;i++){const g=i/46*2*PI;them(0,cong(p,[cos(g)*.3,.06,sin(g)*.3]),[cos(g)*R(3,5),R(.15,.7),sin(g)*R(3,5)],R(.2,.4),R(.4,.8),[.85,.42,.24],R(.2,.34))}
    for(let i=0;i<120;i++){const g=R(0,6.3),v=R(1.5,6.5);them(1,cong(p,[0,.1,0]),[cos(g)*v*.7,R(1.2,6),sin(g)*v*.7],R(.018,.04),R(.5,1.1),[6,2.7,.7],1)}};
  let t=0,cu=0,dau0=0,lan=0,pT=null,n0=0,khoi=0,VTr=[0,0],truocP=null,xong=false;
  const het=()=>{if(xong)return;xong=true;removeEventListener('resize',co);cv.remove();gl.getExtension('WEBGL_lose_context')?.loseContext();dangChieu=false;window.dangPhim=false};
  addEventListener('resize',co);cv.addEventListener('pointerdown',()=>{t=max(t,DAI-.26)});
  const ve3=()=>{gl.bindVertexArray(vNen);gl.drawArrays(gl.TRIANGLES,0,3)};
  const vaoLop=(l,k,f)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,l.f);gl.viewport(0,0,l.w,l.h);dung(k);f();ve3()};
  const khung=now=>{
    if(gl.isContextLost())return het();
    dau0||=now;if(now-dau0>4500)t=max(t,DAI-.26); // máy quá chậm thì khép phim sớm
    const that=cu?(now-cu)/1000:0,dt=min(.06,that);cu=now;const t0=t;t+=dt;if(t>=DAI)return het();
    // máy yếu: giảm độ nét một lần, giữ chuyển động mượt
    if(++n0>4&&n0<=16){khoi+=that;if(n0===16&&khoi/12>.024&&K0===1){K0=.66;co()}}
    const{B,p}=dang(t),Bn=new Float32Array(21*16);B.forEach((m,i)=>Bn.set(m,i*16));
    // sự kiện kỹ xảo
    const qua=x=>t0<x&&t>=x;
    if(t<A1){lan+=dt;while(lan>.034){lan-=.034;const x=p[0]+R(-1,.9);bui([x,song(x),R(-.3,.3)],3,.62)}
      for(let i=0;i<2;i++)them(1,cong(p,[R(1,6),R(0,3.5),R(-1,3)]),[-9,R(-.5,.5),0],R(.012,.02),.35,[3,1.4,.5],.7)}
    if(qua(A1)){hat.length=0;day.fill(null);bui([-15.6,song(-15.6),0],16,1.1)}
    if(qua(B1)){hat.length=0;day.fill(null);bui([-7.7,-5,.0],18,1)}
    if(qua(L1))bui([-3.6,-2.6,0],22,1);
    if(qua(L2)){vong([.0,.1,.1]);bui([.2,.2,0],22,1.05)}
    if(t>A1&&random()<.75)them(2,cong(p,[R(-3,4),R(0,5),R(-2,2.6)]),[R(-1.8,-.6),R(-.9,-.1),R(-.4,.4)],R(.035,.075),1.4,random()<.5?[1.5,.34,.42]:[1.6,.95,.18]);
    if(t>L2+.1&&random()<.9)them(1,cong(p,[R(-1.2,1.6),R(-.2,1.6),R(-.6,.8)]),[R(-.5,.2),R(.5,1.7),R(-.2,.2)],R(.012,.026),.9,[5,2.3,.6],.9);
    // máy quay
    const m=may(t,ty),V=nhin(m.e,m.d,m.ng),f=m.f,P=[1/(f*ty),0,0,0,0,1/f,0,0,0,0,-1.0012,-1,0,0,-.24012,0],VP=nhan(P,V);
    const chieu=(q,w=1)=>{const o=[0,1,3].map(i=>VP[i]*q[0]+VP[4+i]*q[1]+VP[8+i]*q[2]+VP[12+i]*w);return[o[0]/o[2]*.5+.5,o[1]/o[2]*.5+.5,o[2]]};
    const ms=chieu(S,0);
    // nhoè chuyển động của phông nền theo máy quay
    {const xa=cong(m.d,chuan(cong(m.d,m.e,-1)),14);if(truocP&&!qua(A1)&&!qua(B1)){const a=chieu(xa),b=truocP.map((_,i)=>[0,1,3].map(k=>truocP[k]*xa[0]+truocP[4+k]*xa[1]+truocP[8+k]*xa[2]+truocP[12+k]))[0];const g=.45*(.0167/max(dt,.004));VTr=[kep((a[0]-(b[0]/b[2]*.5+.5))*g,-.03,.03),kep((a[1]-(b[1]/b[2]*.5+.5))*g,-.03,.03)]}else VTr=[0,0];truocP=VP}
    // khăn
    if(pT&&!qua(A1)&&!qua(B1)){const d=cong(p,pT,-1);day.forEach(k=>k?.forEach(q=>{q.x=cong(q.x,d,.86);q.c=cong(q.c,d,.86)}))}pT=p.slice(0,3);
    for(let r=0;r<2;r++){const goc_=dat(B[2],[.70,1.93,r?.13:-.13]);let d=day[r];if(!d){d=day[r]=[];for(let i=0;i<DK;i++){const x=cong(goc_,[-.115*i,.02*i*(r?1:.4),(r?.02:-.02)*i]);d.push({x,c:cong(x,[t<A1?-.13*.8:-.1,0,0])})}}
      const n=max(1,Math.round(dt/.008)),h=dt/n;for(let s=0;s<n;s++){for(let i=1;i<DK;i++){const q=d[i],gio=[-9-5*sin(t*9+i*.7+r),3.2*sin(t*13-i*.8+r*2)+2.5,3.4*sin(t*11-i*.6+r)];const v=q.x.map((x,k)=>(x-q.c[k])*.965);q.c=q.x;q.x=q.x.map((x,k)=>x+v[k]+(gio[k]-(k===1?4.5:0))*h*h*1.3)}
        d[0].x=goc_;for(let z=0;z<4;z++)for(let i=1;i<DK;i++){const a=d[i-1],b=d[i],e=cong(b.x,a.x,-1),l=hypot(...e)||1e-5,k=(l-.115)/l;if(i===1)b.x=cong(b.x,e,-k);else{a.x=cong(a.x,e,k*.5);b.x=cong(b.x,e,-k*.5)}}}
      for(let i=0;i<DK;i++){const a=d[max(0,i-1)].x,b=d[min(DK-1,i+1)].x,tg=chuan(cong(b,a,-1)),ng=chuan(cong([0,.72,.55],[0,sin(t*8-i*.55+r*2)*.5,cos(t*7-i*.5)*.5])),w=chuan(cong(ng,tg,-cham(ng,tg))),rg=.04+.095*tron(0,5,i),n=cheo(tg,w);
        for(let s=0;s<2;s++){const o=((r*DK+i)*2+s)*8,q=cong(d[i].x,w,s?rg:-rg);kb.set([...q,...n,i/(DK-1),s?1:-1],o)}}}
    gl.bindBuffer(gl.ARRAY_BUFFER,bK);gl.bufferSubData(gl.ARRAY_BUFFER,0,kb);
    // hạt: gần sau vẽ sau
    for(let i=hat.length;i--;){const h=hat[i];h.d+=dt;if(h.d>=h.D){hat[i]=hat[hat.length-1];hat.pop();continue}
      if(h.k===0){const c=exp(-dt*3.2);h.v=h.v.map(x=>x*c);h.v[1]+=dt*.5;h.r+=dt*(.9-h.d*.5)}else if(h.k===3){h.v[1]-=dt*11}else if(h.k===1)h.v[1]-=dt*(h.c[0]>5.5?5:.2);else h.v[0]+=sin(t*5+h.s*9)*dt*2;h.x=cong(h.x,h.v,dt);h.g+=h.q*dt*(h.k?1:.12)}
    hat.sort((a,b)=>(V[2]*a.x[0]+V[6]*a.x[1]+V[10]*a.x[2])-(V[2]*b.x[0]+V[6]*b.x[1]+V[10]*b.x[2]));
    hat.forEach((h,i)=>{const u=h.d/h.D,a=h.a*(h.k===0?min(1,u*9)*(1-u)**1.4:h.k===1?(1-u)*(.6+.4*sin(h.d*40+h.s*9)):min(1,(1-u)*4));let g=h.g,dn=1;if(h.k===1){const vx=V[0]*h.v[0]+V[4]*h.v[1]+V[8]*h.v[2],vy=V[1]*h.v[0]+V[5]*h.v[1]+V[9]*h.v[2];g=atan2(vy,vx);dn=1+hypot(vx,vy)*(h.c[0]>5.5?.8:1.5)}hb.set([...h.x,h.r,...h.c,a,g,h.k,dn,h.s],i*12)});
    gl.bindBuffer(gl.ARRAY_BUFFER,bH);gl.bufferSubData(gl.ARRAY_BUFFER,0,hb.subarray(0,hat.length*12));

    // bóng đổ
    const tam=[p[0]+.15,p[1]+1.2,0],Q=nhan([1/2.5,0,0,0,0,1/2.5,0,0,0,0,-1/9,0,0,0,0,1],nhin(cong(tam,K,6),tam,0));{const q=dat(Q,tam);Q[14]-=q[2]}
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.bindFramebuffer(gl.FRAMEBUFFER,fB);gl.viewport(0,0,BD,BD);gl.clear(gl.DEPTH_BUFFER_BIT);dung('bong');UM('Q',Q);UM('B',Bn);gl.bindVertexArray(vDe);gl.drawElements(gl.TRIANGLES,ni,gl.UNSIGNED_SHORT,0);
    // cảnh chính
    const G=t>L2?tron(L2,L2+.2,t)*(.45+.55*tron(L2+.1,L2+.6,t)):0;
    const chung=()=>{UT('N',0,tN);UT('D',1,tB);UM('VP',VP);UM('Q',Q);U3('E',m.e);U3('S',S);U3('K',K);U1('T',t);U1('G',G)};
    gl.bindFramebuffer(gl.FRAMEBUFFER,F.ve.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    dung('de');chung();UM('B',Bn);U1('GIO',t);const lopLong=K0<1?7:12;U1('SO',lopLong);gl.bindVertexArray(vDe);gl.drawElementsInstanced(gl.TRIANGLES,ni,gl.UNSIGNED_SHORT,0,lopLong);
    dung('khan');chung();gl.bindVertexArray(vKhan);gl.drawElements(gl.TRIANGLES,ki.length,gl.UNSIGNED_SHORT,0);
    dung('da');chung();gl.bindVertexArray(vDa);gl.drawElements(gl.TRIANGLES,di.length,gl.UNSIGNED_SHORT,0);
    // nền trời: từ điểm trên màn hình ra hướng nhìn
    {const s=[V[0],V[4],V[8]],u=[V[1],V[5],V[9]],z=[V[2],V[6],V[10]],I=[s[0]*f*ty,s[1]*f*ty,s[2]*f*ty,0,u[0]*f,u[1]*f,u[2]*f,0,0,0,0,0,m.e[0]-z[0],m.e[1]-z[1],m.e[2]-z[2],1];
     gl.depthFunc(gl.LEQUAL);dung('troi');chung();UM('I',I);ve3()}
    if(hat.length){gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);dung('hat');chung();UM('V',V);UM('P',P);gl.bindVertexArray(vHat);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,hat.length);gl.depthMask(true);gl.disable(gl.BLEND)}
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,F.ve.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,F.anh.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);
    // hậu kỳ
    gl.disable(gl.DEPTH_TEST);const mo=(a,b,k)=>{vaoLop(b,'mo',()=>{UT('X',0,a.t);U2('R',k/a.w,0)});vaoLop(a,'mo',()=>{UT('X',0,b.t);U2('R',0,k/a.h)})};
    vaoLop(F.a,'sang',()=>UT('X',0,F.anh.t));
    const ng=ms[2]>0?tron(1.1,.2,hypot(ms[0]-.5,ms[1]-.5)):0;vaoLop(F.e,'tia',()=>{UT('X',0,F.a.t);U2('M',ms[0],ms[1])});
    mo(F.a,F.b,1);vaoLop(F.c,'mo',()=>{UT('X',0,F.a.t);U2('R',0,0)});mo(F.c,F.d,1);mo(F.c,F.d,1.6);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,W,H);dung('cuoi');UT('X',0,F.anh.t);UT('Y',1,F.a.t);UT('Z',2,F.c.t);UT('R',3,F.e.t);UT('N',4,tN);U2('M',ms[0],ms[1]);U2('VT',...VTr);
    const va=t>L2?chieu([.1,.2,0]):[0,0];gl.uniform4f(ch.u.SO,va[0],va[1],max(0,t-L2)*1.9,t>L2?exp(-(t-L2)*6):0);
    U1('T',t);U1('TY',ty);U1('NG',ng);U1('LO',t>L2?.16*exp(-(t-L2)*13):.10*exp(-abs(t-A1)*40)+.10*exp(-abs(t-B1)*40));U1('AL',t<.16?t/.16:t>DAI-.28?(DAI-t)/.28:1);ve3();
    requestAnimationFrame(khung)};
  window.dangPhim=true;document.body.append(cv);requestAnimationFrame(khung);return true};
})();
