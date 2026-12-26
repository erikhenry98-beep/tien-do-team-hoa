// Phần dựng phim Tết (WebGL2): dê núi phi trên sống núi, nhảy qua vực, lên đứng trên đỉnh, trong một cú máy liền 3 giây.
// Chạy trong Web Worker để trang có bận cũng không làm phim giật; trình duyệt cũ thì chạy thẳng trong trang.
(()=>{
const DAI=3,{sin,cos,PI,hypot,min,max,abs,floor,random,atan2,acos,sqrt,exp}=Math;
const kep=(x,a=0,b=1)=>x<a?a:x>b?b:x,tron=(a,b,x)=>{x=kep((x-a)/(b-a));return x*x*(3-2*x)},em=(a,b,x)=>{x=kep((x-a)/(b-a));return x*x*x*(x*(6*x-15)+10)},pha=(a,b,t)=>a+(b-a)*t;
const cong=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],chuan=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
const cheo=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],cham=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
const nhan=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o};
const dat=(m,p)=>[0,1,2].map(i=>m[i]*p[0]+m[4+i]*p[1]+m[8+i]*p[2]+m[12+i]);
const quay=(x,y,a)=>{const c=cos(a),s=sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,x-c*x+s*y,y-s*x-c*y,0,1]}; // quanh trục z tại (x,y)
const quayY=(x,z,a)=>{const c=cos(a),s=sin(a);return[c,0,-s,0,0,1,0,0,s,0,c,0,x-c*x-s*z,0,z+s*x-c*z,1]};
const quayX=(y,a)=>{const c=cos(a),s=sin(a);return[1,0,0,0,0,c,s,0,0,-s,c,0,0,y-c*y,-s*y,1]};
const nhin=(e,t,ng)=>{const f=chuan(cong(t,e,-1)),s0=chuan(cheo(f,[0,1,0])),u0=cheo(s0,f),c=cos(ng),d=sin(ng),s=s0.map((x,i)=>x*c+u0[i]*d),u=u0.map((x,i)=>x*c-s0[i]*d);
  return[s[0],u[0],-f[0],0,s[1],u[1],-f[1],0,s[2],u[2],-f[2],0,-cham(s,e),-cham(u,e),cham(f,e),1]};
const noi=(ks,t)=>{let i=0;while(i<ks.length-2&&t>ks[i+1][0])i++;const a=ks[max(0,i-1)],b=ks[i],c=ks[i+1],d=ks[min(ks.length-1,i+2)],u=kep((t-b[0])/(c[0]-b[0]));
  return b[1].map((_,k)=>{const m0=(c[1][k]-a[1][k])/max(.001,c[0]-a[0])*(c[0]-b[0]),m1=(d[1][k]-b[1][k])/max(.001,d[0]-b[0])*(c[0]-b[0]),u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*b[1][k]+(u3-2*u2+u)*m0+(3*u2-2*u3)*c[1][k]+(u3-u2)*m1})};

// ----- địa hình: [x, độ cao] của sống núi, đỉnh ở gần gốc toạ độ -----
const NUI=[[-60,-15.6],[-21,-5],[-11.5,-2.43],[-10.1,-2.13],[-9.5,-2.5],[-8.9,-8.6],[-7,-9.4],[-6.35,-2.5],[-5.9,-1.56],[-3.2,-1.47],[-2.6,-1.1],[-1.9,-.25],[-1.5,-.02],[.25,0],[.42,.3],[.95,.32],[1.25,-.3],[2.3,-3.2],[6,-8],[30,-20]];
const song=x=>{for(let i=1;i<NUI.length;i++)if(x<NUI[i][0]){const[a,b]=NUI[i-1],[c,d]=NUI[i];return pha(b,d,(x-a)/(c-a))}return -20};
const bam=(x,y)=>{const s=sin(x*127.1+y*311.7)*43758.5453;return s-floor(s)};
const on=(x,y)=>{const i=floor(x),j=floor(y),u=x-i,v=y-j,a=u*u*(3-2*u),b=v*v*(3-2*v);return pha(pha(bam(i,j),bam(i+1,j),a),pha(bam(i,j+1),bam(i+1,j+1),a),b)};
const go=(x,y)=>{let s=0,k=.5;for(let i=0;i<4;i++){s+=k*(1-abs(2*on(x,y)-1));x=x*2.03+7;y=y*2.03+3;k*=.5}return s};
const cao=(x,z)=>{const a=abs(z),r=max(0,a-.5-.35*on(x*.7,9)),n=go(x*.42+3,z*.42),f=tron(.3,3.5,a);
  return song(x+(n-.5)*f*2.4)-1.7*r**1.08*(.75+.5*on(x*.5,z*.3+20))+(n-.55)*(.06+3.4*f)+(go(x*1.7,z*1.7)-.5)*(.05+.7*f)};

// ----- xương; chân tính ngược từ điểm đặt móng -----
const goc=(x,y)=>atan2(y,x);
const ik=(o,a,b,t,dau)=>{const dx=t[0]-o[0],dy=t[1]-o[1],la=hypot(...a),lb=hypot(...b),L=la+lb,d=hypot(dx,dy);
  // vươn gần hết tầm thì chậm dần, khớp không bật thẳng đột ngột
  const m=L*.90,D=max(abs(la-lb)+.03,d<m?d:m+(L*.995-m)*(1-exp(-(d-m)/(L*.095))));
  const g=goc(dx,dy),q=acos(kep((la*la+D*D-lb*lb)/(2*la*D),-1,1)),r=acos(kep((lb*lb+D*D-la*la)/(2*lb*D),-1,1));
  return[g+dau*q-goc(...a),g-dau*r-goc(...b)]};
const nguoc=(m,p)=>{const v=[p[0]-m[12],p[1]-m[13],p[2]-m[14]];return[0,4,8].map(i=>m[i]*v[0]+m[i+1]*v[1]+m[i+2]*v[2])};
const khop=(o,b,a)=>{const c=cos(a),s=sin(a);return[c,s,0,0,-s,c,0,0,0,0,1,0,o[0]-c*b[0]+s*b[1],o[1]-s*b[0]-c*b[1],0,1]};
function xuong(g0,d){const B=[],n=nhan,pel=quay(-.1,1.4,d.lung),ng=quay(-.1,1.4,d.nguc);B[0]=n(g0,pel);B[1]=n(g0,ng);
  B[2]=n(B[1],n(quayY(.6,0,d.quay*.45),quay(.62,1.5,d.co)));B[3]=n(B[2],n(quayY(1.12,0,d.quay*.55),quay(1.13,2.08,d.dau)));B[4]=n(B[0],quay(-.93,1.56,d.duoi));B[21]=n(B[3],quay(1.42,1.86,d.rau));
  const xo=(v,a)=>[v[0]*cos(a)-v[1]*sin(a),v[0]*sin(a)+v[1]*cos(a)],tc=(p,q)=>[p[0]+q[0],p[1]+q[1]];
  d.chan.forEach(([p,m],i)=>{const k=5+(i%2)*8;
    if(i<2){const t=nguoc(B[1],p),S=[.6,1.4],a1=kep(goc(S[1]-t[1],t[0]-S[0])+.0229,-1.5,1.7)*.42,e=tc(S,xo([-.14,-.35],a1)),[a2,a3]=ik(e,[.112,-.485],[0,-.39],t,1),c=tc(e,xo([.112,-.485],a2)),f=tc(c,xo([0,-.39],a3));
      B[k]=n(B[1],khop(S,S,a1));B[k+1]=n(B[1],khop(e,[.46,1.05],a2));B[k+2]=n(B[1],khop(c,[.572,.565],a3));B[k+3]=n(B[1],khop(f,[.572,.175],m-d.nguc))}
    else{const t=nguoc(B[0],p),h=[-.72,1.42],V=[-.345,-.4],[a,b]=ik(h,[.265,-.85],V,t,1),s=tc(h,xo([.2,-.46],a)),q=tc(s,xo(V,b)),f=tc(q,xo([.065,-.39],a));
      B[k+4]=n(B[0],khop(h,h,a));B[k+5]=n(B[0],khop(s,[-.52,.96],b));B[k+6]=n(B[0],khop(q,[-.865,.56],a));B[k+7]=n(B[0],khop(f,[-.80,.17],m-d.lung))}});
  return B}

// ----- quỹ đạo thân: phi, nhún, bay, nhún, bay, tiếp đất; vận tốc nối liền ở mọi chỗ -----
const T0=.80,T1=.93,T2=1.58,T3=1.78,T4=2.22,NHIP=.40;
const doan=(t,t0,p,v,t1,q,w)=>{const h=t1-t0,u=(t-t0)/h,u2=u*u,u3=u2*u;return[0,1].map(i=>(2*u3-3*u2+1)*p[i]+(u3-2*u2+u)*h*v[i]+(3*u2-2*u3)*q[i]+(u3-u2)*h*w[i])};
const goc_=t=>{ // vị trí gốc thân (điểm dưới chân)
  if(t<T0){const x=-11.47+7.4*(t-T0);return[x,-2.42+.272*(x+11.47)+.075*cos(2*PI*(t-.74)/NHIP)*(1-tron(.60,T0,t))]}
  if(t<T1)return doan(t,T0,[-11.47,-2.42],[7.4,2.01],T1,[-10.5,-2.13],[8.5,5.2]);
  if(t<T2){const u=t-T1;return[-10.5+8.5*u,-2.13+5.2*u-6.5*u*u]}
  if(t<T3)return doan(t,T2,[-4.975,-1.496],[8.5,-3.25],T3,[-3.70,-1.45],[6.82,7.8]);
  if(t<T4){const u=t-T3;return[-3.70+6.82*u,-1.45+7.8*u-10*u*u]}
  const u=t-T4,k=exp(-10.5*u),w=11,z=.5,wd=w*sqrt(1-z*z),y0=.046,v0=-1,n=8.5*u;return[-.12+(-.58+.73*u)*k,-.13*n*n*exp(2-2*n)+exp(-z*w*u)*(y0*cos(wd*u)+(v0+z*w*y0)/wd*sin(wd*u))]};
const ZZ=x=>.20*sin((x+20)*.5)*(1-em(-13,-9.5,x));

// ----- mọi khớp phụ là lò xo, tính trước ở 240 bước mỗi giây -----
const NGANG=[[.7,[.24]],[.95,[.46]],[1.25,[.12]],[1.48,[-.24]],[1.66,[-.04]],[1.84,[.46]],[2.02,[.30]],[2.2,[-.02]],[2.4,[.12]],[3,[.12]]]; // thân ngẩng theo đường bay
const MO=240,TA=-.6,SO_=Math.ceil((DAI-TA)*MO)+2,BANG={};
const TIEP=[[],[],[],[]]; // chân: [lúc chạm, lúc rời, x, y, z]
function tinhTruoc(){
  const ngang=[.60,.60,-.72,-.72],be=[.19,-.19,.2,-.2];
  const them=(i,a,b,x)=>{const tm=(a+min(b,a+.14))/2,X=x??goc_(tm)[0]+ngang[i]+.04,Z=be[i]+(x==null?ZZ(X):0);TIEP[i].push([a,b,X,cao(X,Z)+.165,Z])};
  for(let k=3;k>=0;k--){const r=.78-k*NHIP;them(2,r,r+.14);them(3,r+.035,r+.165);if(k){them(0,r+.18,r+.31);them(1,r+.23,r+.35)}}
  them(0,1.575,1.73);them(1,1.61,1.765);them(2,1.65,1.81);them(3,1.675,1.83);
  them(0,2.225,99,.56);them(1,2.255,99,.69);them(2,2.31,99,-1.10);them(3,2.35,99,-.80);
  const ten=['ngang','lung','nguc','co','dau','duoi','rau','jx','jy','cx','cy','lan','quay'];for(const k of ten)BANG[k]=new Float32Array(SO_);
  const lx={};const loxo=(k,dich,w,z,h,luc=0)=>{const s=lx[k]||=[dich,0];s[1]+=((dich-s[0])*w*w-2*z*w*s[1]+luc)*h;s[0]+=s[1]*h;return s[0]};
  const h=1/MO;let cu=[0,0],gt=[0,0];
  for(let i=0;i<SO_;i++){const t=TA+i*h,p=goc_(t),q=goc_(t+.004),v=[(q[0]-p[0])/.004,(q[1]-p[1])/.004];const a=i?[(v[0]-cu[0])/h,(v[1]-cu[1])/h]:[0,0];cu=v;
    gt=[pha(gt[0],kep(a[0],-90,90),.07),pha(gt[1],kep(a[1],-140,140),.07)];
    const phi=1-tron(.66,.80,t);
    const ng=pha(noi(NGANG,t)[0],.22+.15*cos(2*PI*(t-.44)/NHIP)*phi,1-tron(.70,.88,t));
    const ngang_=loxo('n',ng,18,.8,h);BANG.ngang[i]=ngang_;
    // cong lưng theo khoảng cách chân trước và chân sau: co lại thì cong, duỗi ra thì võng
    const F=(chan(0,t,p)[0]+chan(1,t,p)[0])/2,Rr=(chan(2,t,p)[0]+chan(3,t,p)[0])/2,co=kep((1.36-(F-Rr))*.17,-.20,.34);
    const l=loxo('l',co,30,.8,h);BANG.lung[i]=l*.95;BANG.nguc[i]=-l*.62;
    const nh=t>T4?tron(T4+.1,T4+.55,t):0;
    BANG.co[i]=loxo('c',pha(-.22,.14,nh)-.62*(ngang_-.1)+l*.45,15,.62,h,-gt[1]*.42-gt[0]*.10);
    BANG.dau[i]=loxo('d',pha(.10,-.16,nh)-.30*(ngang_-.1),17,.62,h,-gt[1]*.22+gt[0]*.06);
    BANG.duoi[i]=loxo('u',pha(.25,-.1,nh),19,.22,h,gt[1]*1.5+(t<T4?60*sin(t*31):25*sin(t*17)));
    BANG.rau[i]=loxo('r',-.25*(1-nh)-BANG.dau[i]-BANG.co[i]*.6-ngang_*.5,15,.25,h,-gt[0]*1.1-v[0]*7-gt[1]*.5);
    BANG.jx[i]=kep(loxo('x',0,36,.2,h,-gt[0]*.55),-.045,.045);BANG.jy[i]=kep(loxo('y',0,34,.18,h,-gt[1]*.62),-.06,.06);
    BANG.cx[i]=loxo('cx',p[0]+.10*v[0]*(t<T4?1:exp(-(t-T4)*7)),20,1,h);BANG.cy[i]=loxo('cy',p[1],9.5,.95,h);
    BANG.lan[i]=loxo('la',t<T0?.05*sin(2*PI*t/NHIP/2):t<T4?-.05*sin((t-T0)*4.5):0,14,.7,h);
    BANG.quay[i]=loxo('q',t<T3?.10:pha(.10,.55,tron(T4+.12,T4+.5,t)),11,.75,h)}
}
const tra=(k,t)=>{const u=kep((t-TA)*MO,0,SO_-1.001),i=u|0;return pha(BANG[k][i],BANG[k][i+1],u-i)};
// chân đang ở đâu: bám đúng một điểm khi chạm đất, vung theo cung khi rời đất
const VT=[[0,[.42,.42]],[.3,[.55,.86]],[.66,[1.18,.84]],[1,[1.22,.48]]],VS=[[0,[-1.24,.46]],[.34,[-1.08,.86]],[.68,[-.40,.66]],[1,[-.25,.40]]];
const BT=[[0,[.62,.62]],[.24,[.98,1.02]],[.55,[1.42,1.0]],[1,[1.18,.46]]],BS=[[0,[-1.42,.34]],[.32,[-1.62,.62]],[.66,[-1.22,.92]],[1,[-.48,.52]]];
function chan(i,t,p){const L=TIEP[i];let k=0;while(k<L.length-1&&t>=L[k+1][0])k++;const a=L[k];if(t<=a[1])return[a[2],a[3],a[4],0];const b=L[k+1]||a,s=kep((t-a[1])/(b[0]-a[1])),dai=b[0]-a[1]>.33;
  const T=noi(i<2?(dai?BT:VT):(dai?BS:VS),s),g=.22*(dai?0:1),X=p[0]+T[0],Y=p[1]+T[1]+g*T[0],wa=1-tron(0,dai?.34:.52,s),wc=tron(dai?.60:.46,1,s);
  let x=pha(X,a[2],wa),y=pha(Y,a[3],wa);x=pha(x,b[2],wc);y=pha(y,b[3],wc);return[x,y,pha(a[4],b[4],s),sin(PI*s)]}
function dang(t){const p=goc_(t),z=ZZ(p[0]),dz=(ZZ(p[0]+.05)-z)/.05,ng=tra('ngang',t),xoay=-dz-.16*em(T4,T4+.55,t);
  const g0=nhan([1,0,0,0,0,1,0,0,0,0,1,0,p[0],p[1],z,1],nhan(quayY(0,0,xoay),nhan(quayX(1.2,tra('lan',t)),quay(-.1,1.15,ng))));
  const C=[0,1,2,3].map(i=>{const c=chan(i,t,p),d=chan(i,t+.012,goc_(t+.012)),vx=(d[0]-c[0])/.012-7,vy=(d[1]-c[1])/.012;
    return[[c[0],c[1],c[2]],-ng+c[3]*(i<2?-1.0:-1.15)*(1-.55*tron(.0,9,vx))+.12*kep(vy*.1,-1,1)*c[3]]});
  const th=.012*sin(t*4.2)*tron(T4+.3,T4+.6,t);
  return{B:xuong(g0,{lung:tra('lung',t),nguc:tra('nguc',t)+th,co:tra('co',t),dau:tra('dau',t),quay:-tra('quay',t),duoi:tra('duoi',t),rau:kep(tra('rau',t),-1.1,.7),chan:C}),p:[p[0],p[1],z]}}

// ----- một cú máy liền: đuổi theo sau lưng, lượn sang ngang lúc bay qua vực, vòng ra trước khi dê đứng trên đỉnh -----
// [góc quanh, góc ngẩng, nửa bề ngang khung, độ rộng ống kính, đích dịch x, y, nghiêng]
const MAY=[[-.2,[-.86,.16,1.62,.80,.40,1.36,.05]],[.45,[-.72,.09,1.66,.77,.36,1.34,.03]],[.93,[-.42,-.07,1.84,.72,.24,1.36,-.04]],[1.28,[-.12,-.15,2.02,.68,.16,1.34,-.02]],[1.72,[.12,-.12,1.92,.65,.20,1.38,.04]],[2.2,[.33,-.12,1.82,.60,.26,1.50,.02]],[2.65,[.50,-.11,1.80,.56,.30,1.66,0]],[3.05,[.57,-.10,1.88,.55,.30,1.74,-.01]]];
function may(t,ty){const[az,el,hw,f,dx,dy,ng]=noi(MAY,t),d=[tra('cx',t)+dx,tra('cy',t)+dy,0],D=max(hw/(f*ty),(ty<1?max(hw,1.55)*.97:2.1)/f);
  let e=cong(d,[sin(az)*cos(el),sin(el),cos(az)*cos(el)],D);
  const r=.010,n=(a,b)=>sin(t*a+b)*.6+sin(t*a*1.73+b*2)*.4,x=t>T4?exp(-(t-T4)*7)*.075*tron(0,.06,t-T4):0,y=t>T2?exp(-(t-T2)*9)*.03*tron(0,.06,t-T2):0,s=(x+y)*sin(t*36);
  e=cong(e,[n(7,0)*r,n(6,2)*r+s,n(5,4)*r]);const dd=cong(d,[n(6,1)*r,n(8,3)*r+s*.8,0]);const g=cao(e[0],e[2])+.45;e[1]=e[1]>g+.5?e[1]:g+.5*exp(min(0,e[1]-g-.5)/.5);
  return{e,d:dd,ng:ng+s*.12,f}}

// ----- chương trình tô bóng -----
const DAU=`#version 300 es
precision highp float;precision highp int;`;
const ANH=`uniform sampler2D N;uniform vec3 E,S;uniform float T;
float fb(vec2 p){return texture(N,p).r*.6+texture(N,p*2.7+.3).r*.28+texture(N,p*6.1+.7).r*.12;}
float fn(vec2 p){return texture(N,p).a;}
vec3 troi(vec3 d){float s=max(dot(d,S),0.),y=d.y;
 vec3 c=mix(vec3(.86,.27,.09),vec3(.33,.05,.075),smoothstep(-.02,.24,y));c=mix(c,vec3(.045,.022,.075),smoothstep(.18,.85,y));
 c+=vec3(1.3,.42,.10)*pow(s,14.)*.42+vec3(1.7,.75,.24)*pow(s,160.)*.7+vec3(9.,6.2,3.)*smoothstep(.9982,.9990,s);
 return c;}
vec3 suong(vec3 c,vec3 p,float d){vec3 r=(p-E)/d;float s=pow(max(dot(r,S),0.),4.),h=smoothstep(-1.8,-8.5,p.y);float a=1.-exp(-max(d-3.,0.)*(.0065+.05*h));
 return mix(c,mix(mix(vec3(.135,.095,.235),vec3(.33,.17,.27),h),vec3(1.25,.56,.22),s),a);}`;
const V_NEN=DAU+`in vec2 p;out vec2 u;void main(){u=p;gl_Position=vec4(p,1.,1.);}`;
const F_TROI=DAU+`uniform sampler2D X;uniform mat4 I;uniform vec3 E;in vec2 u;out vec4 o;void main(){vec4 q=I*vec4(u,1.,1.);vec3 d=normalize(q.xyz/q.w-E);o=vec4(texture(X,vec2(atan(d.x,-d.z)/6.28318+.5,clamp(d.y*.5+.5,.002,.998))).rgb,.62);}`;
const F_NUONG=DAU+ANH+`in vec2 u;out vec4 o;
void main(){float g=u.x*3.14159;vec3 d=vec3(sin(g),0.,-cos(g))*sqrt(max(0.,1.-u.y*u.y));d.y=u.y;vec3 c=troi(d);float az=g,y=d.y;
 float m=fb(vec2(az*.35+T*.004,y*1.6-.1));float dm=smoothstep(.46,.74,m)*smoothstep(.02,.12,y)*(1.-smoothstep(.45,.9,y));
 float lo=smoothstep(.46,.74,fb(vec2(az*.35+T*.004+.012,y*1.6-.075)));
 c=mix(c,mix(vec3(.20,.03,.06),vec3(1.7,.60,.20),clamp(dm-lo*.75+.35,0.,1.))*(.6+1.2*pow(max(dot(d,S),0.),4.)),dm*.75);
 for(int i=0;i<3;i++){float f=float(i),k=.055-.035*f,h=k+(.10-.018*f)*(fb(vec2(az*(.16+.07*f)+f*.37,.13+f*.21))-.36)*1.9;
  float a=smoothstep(h+.0018,h-.0018,y);vec3 n=mix(vec3(.27,.13,.27),vec3(.10,.055,.15),f*.5);n+=vec3(1.1,.42,.12)*pow(max(dot(d,S),0.),6.)*(.5-.14*f);c=mix(c,mix(n,vec3(.70,.24,.12),smoothstep(h,h-.10,y)*.5),a);}
 if(y<.012){float t=9./max(-y+.012,.004);vec2 e=(E.xz+d.xz*t);float a=fb(e*.0085),b=fb(e*.0085+S.xz*.012);
  float l=clamp((a-b)*5.+.5,0.,1.);vec3 n=mix(vec3(.13,.07,.16),vec3(1.05,.45,.24),l)*(.55+.8*a);n+=vec3(1.6,.75,.25)*pow(max(dot(d,S),0.),5.)*.5;c=mix(c,mix(n,vec3(.82,.28,.11),smoothstep(60.,500.,t)),smoothstep(.012,-.02,y));}
 o=vec4(c,1.);}`;
const BONG=`uniform highp sampler2DShadow D;uniform mat4 Q;uniform vec3 K;
float bong(vec3 p,vec3 n){vec4 q=Q*vec4(p+n*.03,1.);vec3 c=q.xyz*.5+.5;if(any(lessThan(c.xy,vec2(.01)))||any(greaterThan(c.xy,vec2(.99))))return 1.;c.z-=.0016;
 #ifdef LONG
 return texture(D,c);
 #else
 float s=0.;
 for(int i=0;i<4;i++){vec2 o=vec2(i&1,i>>1)*2.-1.;s+=texture(D,vec3(c.xy+o*.0011,c.z));}return s*.25;
 #endif
}`;
const F_DANEN=DAU+`uniform sampler2D N;in vec2 u;out vec4 o;float c(vec2 u){return texture(N,u).g*.66+texture(N,u*3.+.4).g*.24+texture(N,u*11.).r*.08;}
void main(){vec2 g=u*.5+.5;float e=.003,h=c(g);o=vec4(h,(c(g+vec2(e,0.))-h)/.018*.5,(c(g+vec2(0.,e))-h)/.018*.5,1.);}`;
const V_DA=DAU+`in vec3 p,n;uniform mat4 VP;out vec3 w,m;void main(){w=p;m=n;gl_Position=VP*vec4(p,1.);}`;
const V_CHOP=DAU+`in vec3 p,n;in vec4 q,c;uniform mat4 VP;out vec3 w,m;void main(){float a=c.x;mat2 r=mat2(cos(a),sin(a),-sin(a),cos(a));vec3 k=vec3(q.w,c.y,q.w);w=p*k;w.xz=r*w.xz;w+=q.xyz;m=n/k;m.xz=r*m.xz;gl_Position=VP*vec4(w,1.);}`;
const F_DA=DAU+ANH+BONG+`in vec3 w,m;uniform sampler2D C;uniform float G,FO;out vec4 o;
#define NET clamp(max((d-FO-1.5)/(d*1.25),(FO*.62-d)/FO*2.2),0.,1.)
void main(){vec3 n=normalize(m),a=pow(abs(n),vec3(4.));a/=a.x+a.y+a.z;
 vec3 q=abs(n)+(texture(N,w.xy*.9+w.z).r-.5)*vec3(.35,.2,-.35);bool tr=q.y>max(q.x,q.z);vec2 g=tr?w.xz:vec2(w.x*.83+w.z*.56,w.y*.66);vec3 t1=tr?vec3(1,0,0):vec3(.83,0,.56),t2=tr?vec3(0,0,1):vec3(0,1,0);
 vec3 cd=texture(C,g*.17).rgb;float h0=cd.r;n=normalize(n-t1*cd.g-t2*cd.b);
 vec4 c1=texture(N,g*.08);float lop=texture(N,vec2(w.y*.21+c1.r*.5+w.x*.02,.31)).r;
 vec3 b=mix(vec3(.075,.062,.075),vec3(.27,.205,.185),smoothstep(.38,.8,h0));b=mix(b,vec3(.33,.215,.155),smoothstep(.5,.75,lop)*.45);
 float tuyet=smoothstep(.66,.86,m.y+(c1.r-.5)*.45+(h0-.6)*.25);b=mix(b,vec3(.70,.67,.76),tuyet*.9);
 float d=distance(w,E),s=bong(w,n),l=max(dot(n,K),0.)*s;vec3 v=(E-w)/d;
 float ho=smoothstep(.35,.75,h0);vec3 c=b*(vec3(2.5,1.55,.95)*l+mix(vec3(.13,.055,.075),vec3(.34,.24,.34),n.y*.5+.5)*(.35+.65*max(ho,tuyet)));
 c+=b*vec3(2.6,1.15,.4)*pow(max(dot(n,S),0.),1.)*.75*ho;c+=vec3(1.9,.8,.28)*pow(1.-max(dot(normalize(m),v),0.),5.)*max(dot(-v,S),0.)*.3*ho;
 c+=b*vec3(3.,1.5,.4)*G*exp(-dot(w-vec3(.2,.6,0.),w-vec3(.2,.6,0.))*.7)*.6;
 o=vec4(suong(c,w,d),NET);}`;
const XUONG=`in vec3 p,n;in vec4 b,w;in vec2 a;in float l;uniform mat4 B[22];mat4 da(){return B[int(b.x)]*w.x+B[int(b.y)]*w.y+B[int(b.z)]*w.z;}`;
const V_BONG=DAU+XUONG+`uniform mat4 Q;void main(){gl_Position=Q*(da()*vec4(p*4.0958,1.));}`;
const F_BONG=DAU+`void main(){}`;
const V_DE=DAU+XUONG+`uniform mat4 VP;uniform float SO,GIO;uniform vec3 JI;out vec3 W,M,L;out vec2 A;out float H,F;flat out int m;
 #ifdef LONG
in vec4 u;out vec3 R0,B0;
 #endif
void main(){mat4 d=da();vec3 q=p*4.0958;
 #ifdef LONG
 float h=(SO-1.-float(gl_InstanceID))/SO;
 #else
 float h=0.;
 #endif
 float k=l*l*.060+l*.012;vec3 g=mat3(d)*vec3(-.75,-.45,0.);g+=vec3(-.35,.12*sin(q.x*9.+GIO*26.),.1*sin(q.y*7.+GIO*19.))*.8;
 float mem=smoothstep(1.25,1.0,q.y)*smoothstep(-.6,-.2,q.x)*smoothstep(.75,.4,q.x)*.9+smoothstep(.55,.85,q.x)*smoothstep(1.5,1.2,q.y)*step(.75,q.y)*.7+smoothstep(-.35,-.7,q.x)*smoothstep(.75,1.05,q.y)*.55;vec3 x=(d*vec4(q,1.)).xyz+JI*mem;M=normalize(mat3(d)*n);x+=M*h*k+g*h*h*k*.95;W=x;L=q;A=a;H=h;
 #ifdef LONG
 R0=n;B0=u.rgb*u.rgb;
 #endif
 F=l;m=int(b.w+.5);gl_Position=VP*vec4(x,1.);}`;
const F_DE=DAU+ANH+BONG+`in vec3 W,M,L;in vec2 A;in float H,F;flat in int m;uniform float G;out vec4 o;
void main(){vec3 n=normalize(M),v=E-W;float d=length(v);v/=d;vec3 t=abs(cross(dFdx(L),dFdy(L)));t=pow(t/(t.x+t.y+t.z+1e-9),vec3(5.));t/=t.x+t.y+t.z;
 vec2 e=vec2(.42,.17);float r=texture(N,L.zy*e.x,-.7).b*t.x+texture(N,L.xz*e.xx,-.7).b*t.y+texture(N,(L.xy+vec2(L.y*.4,0.))*vec2(.44,.25),-.7).b*t.z;
 #ifdef LONG
 if(F<.03||r<.22+H*.62)discard;
 #endif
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
  c=b*(vec3(2.8,1.9,1.2)*l+tr*1.3)*(.45+.55*ao)+vec3(3.2,2.,.8)*pow(dl,42.)*s+b*vec3(3.,1.4,.5)*(bo*.9+vien*1.7);c+=vec3(1.5,.47,.06)*G*(.10+.75*smoothstep(.55,.2,cv)+.5*vien);
 }else if(m==2)c=vec3(.055,.035,.03)*(vec3(2.6,1.8,1.2)*l+tr)+vec3(1.4,.9,.5)*pow(dl,30.)*.35+vec3(1.2,.5,.2)*vien*.5;
 else if(m==3){float mg=step(abs(L.y-2.166+(L.x-1.352)*.25),.0085)*step(abs(L.x-1.356),.022);c=mix(vec3(.85,.34,.04)*(.35+l*.8)+vec3(2.4,.95,.14)*G,vec3(.01),mg)+vec3(2.)*pow(dl,160.);}
 else if(m==4){float al=(L.x-.6)*.679+(L.y-1.53)*.734-.4;vec3 b=abs(al)>.030?vec3(.95,.58,.14):vec3(.62,.03,.045);c=b*(vec3(2.8,1.8,1.2)*l+tr*1.2)+vec3(1.6,.8,.3)*(pow(dl,24.)*.35+vien*.5);}
 else c=vec3(1.,.62,.16)*(vec3(2.6,1.8,1.2)*l+tr*1.4)+vec3(4.,2.6,1.1)*pow(dl,36.)+vec3(2.,1.,.3)*vien+vec3(2.2,1.,.2)*G*.5;
 o=vec4(suong(c,W,d),0.);}`;
// lớp lông: màu nướng sẵn theo đỉnh, hoa văn sợi chỉ đọc một lần, vì lớp này chồng nhiều lần lên nhau
const LO=s=>s.replace('precision highp int;','precision highp int;\n#define LONG\n');
const V_LONG=LO(V_DE);
const F_LONG=LO(DAU)+ANH+BONG+`in vec3 W,M,L,R0,B0;in float H,F;uniform float LD;out vec4 o;
void main(){vec3 t=abs(R0);vec2 q=t.x>max(t.y,t.z)?L.zy*vec2(.42,.17):t.y>t.z?L.xz*.42:(L.xy+vec2(L.y*.4,0.))*vec2(.44,.25);
 float r=textureLod(N,q,LD).b;if(F<.03||r<.22+H*.62)discard;
 vec3 n=normalize(M),v=E-W;float d=length(v);v/=d;float s=bong(W,n),kl=dot(n,K),bs=dot(n,S),bo=max(bs,0.),e=1.-max(dot(n,v),0.);
 vec3 b=B0*(.50+.68*mix(r,H,.5));
 vec3 c=b*(vec3(3.7,2.5,1.62)*pow(max(kl*.82+.18,0.),1.35)*mix(.22,1.,s)+mix(vec3(.125,.0625,.094),vec3(.45,.3375,.45),n.y*.5+.5)*.85+vec3(2.1,.8625,.315)*bo);
 c+=mix(vec3(2.6,1.15,.42),vec3(3.2,1.8,.9),bo)*e*e*e*(.10+.95*max(bs*.75+.4,0.))*(.35+.8*H)*.9;
 o=vec4(suong(c,W,d),0.);}`;
const V_KHAN=DAU+`in vec3 p,n;in vec2 u;uniform mat4 VP;out vec3 W,M;out vec2 U;void main(){W=p;M=n;U=u;gl_Position=VP*vec4(p,1.);}`;
const F_KHAN=DAU+ANH+BONG+`in vec3 W,M;in vec2 U;out vec4 o;void main(){vec3 v=normalize(E-W),n=normalize(M);if(dot(n,v)<0.)n=-n;float s=bong(W,n);
 vec3 b=abs(U.y)>.80||U.x>.955?vec3(1.,.60,.15):vec3(.70,.025,.045);b*=.85+.3*texture(N,U*vec2(2.,.4)).r;vec3 h=normalize(K+v);
 vec3 c=b*(vec3(2.7,1.7,1.1)*max(dot(n,K)*.8+.2,0.)*mix(.4,1.,s)+vec3(.26,.14,.17));c+=b*vec3(3.4,1.3,.5)*max(dot(-n,S),0.)*.55+b*vec3(2.6,1.,.4)*max(dot(n,S),0.);c+=vec3(1.5,.6,.35)*pow(max(dot(n,h),0.),16.)*.35;c+=b*pow(1.-max(dot(n,v),0.),3.)*1.8;
 o=vec4(c,0.);}`;
const V_HAT=DAU+`in vec2 q;in vec4 p,c,k;uniform mat4 V,P;out vec2 u;out vec4 C;flat out float t;flat out float s;out vec3 w;
void main(){vec4 e=V*vec4(p.xyz,1.);vec2 z=q;float a=k.x;if(k.y>.5&&k.y<1.5){z.x*=k.z;}z=mat2(cos(a),sin(a),-sin(a),cos(a))*z;e.xy+=z*p.w;u=q;C=c;t=k.y;s=k.w;w=p.xyz;gl_Position=P*e;}`;
const F_HAT=DAU+ANH+`in vec2 u;in vec4 C;flat in float t,s;in vec3 w;out vec4 o;void main(){float r=length(u);
 if(t<.5){float n=fn(u*.16+s);float a=smoothstep(1.,.15,r+(n-.5)*1.5)*C.a;vec2 g=vec2(fn(u*.16+s+.02)-n);vec3 c=C.rgb*(.75+.5*n+u.y*.22+g.x*3.);o=vec4(c*a,a);}
 else if(t>3.5){float n=fn(u*.11+s),e=fn(u*.11+s+vec2(.012,.02));float a=smoothstep(1.,.1,r*(.72+.9*n)+.12)*C.a;vec3 v=normalize(w-E);float l=clamp((n-e)*7.+.45+u.y*.35,0.,1.);vec3 c=mix(vec3(.19,.12,.27),vec3(1.05,.52,.34),l)+vec3(1.3,.55,.18)*pow(max(dot(v,S),0.),6.)*(.3+l);a*=smoothstep(4.,11.,distance(w,E));o=vec4(c*a,a);}
 else if(t<1.5){float a=smoothstep(1.,0.,r);a*=a;o=vec4(C.rgb*a*C.a,0.);}
 else if(t<2.5){float a=smoothstep(1.,.86,length(u*vec2(1.,1.5+.4*u.x)));o=vec4(C.rgb*(.75+.45*u.x+.2*u.y)*a*C.a,a*C.a);}
 else{float g=atan(u.y,u.x),e=.62+.22*sin(g*3.+s*20.)+.13*sin(g*5.+s*50.);float a=smoothstep(e,e-.07,r)*C.a;float l=dot(normalize(vec3(u,.7)),normalize(vec3(.6,.7,.4)));o=vec4(C.rgb*(.35+1.1*max(l,0.)+.5*step(.3,fract(l*3.+s)))*a,a);}}`;
const F_SANG=DAU+`uniform sampler2D X;in vec2 u;out vec4 o;void main(){vec2 q=u*.5+.5,d=1./vec2(textureSize(X,0));vec3 c=vec3(0.);for(int i=0;i<4;i++){vec2 k=vec2(i&1,i>>1)*2.-1.;c+=min(texture(X,q+k*d).rgb,vec3(12.));}c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.2,3.2,l),1.);}`;
const F_MO=DAU+`uniform sampler2D X;uniform vec2 R;in vec2 u;out vec4 o;void main(){vec2 q=u*.5+.5;vec3 c=texture(X,q).rgb*.227;float w[4]=float[4](.1945,.1216,.0541,.0162);for(int i=0;i<4;i++){vec2 d=R*float(i+1)*1.3;c+=(texture(X,q+d).rgb+texture(X,q-d).rgb)*w[i];}o=vec4(c,1.);}`;
const F_TIA=DAU+`uniform sampler2D X;uniform vec2 M;in vec2 u;out vec4 o;void main(){vec2 q=u*.5+.5,d=(M-q)/28.*.92;vec3 c=vec3(0.);float k=1.;float j=fract(sin(dot(gl_FragCoord.xy,vec2(12.9,78.2)))*43758.5);q+=d*j;for(int i=0;i<28;i++){c+=texture(X,q).rgb*k;q+=d;k*=.945;}o=vec4(c/14.,1.);}`;
// thu nhỏ rồi làm mờ, giữ độ xa ở kênh alpha để nền không lem lên con dê
const F_XOA=DAU+`uniform sampler2D X;uniform vec2 R;in vec2 u;out vec4 o;void main(){vec2 q=u*.5+.5;vec4 c=vec4(0.);float k=0.;for(int i=0;i<12;i++){float a=float(i)*2.39996,r=sqrt((float(i)+.5)/12.);vec4 t=texture(X,q+vec2(cos(a),sin(a))*r*R);float w=.02+t.a;c+=vec4(min(t.rgb,vec3(6.)),t.a)*w;k+=w;}o=c/k;}`;
const F_CUOI=DAU+`uniform sampler2D X,Y,Z,R,N,O;uniform vec2 M,VT;uniform vec4 SO;uniform float T,AL,NG,TY,LO;in vec2 u;out vec4 o;
vec3 aces(vec3 x){return clamp(x*(2.51*x+.03)/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec2 q=u*.5+.5,z=u*vec2(TY,1.);
 vec2 a=(q-SO.xy)*vec2(TY,1.);float r=length(a),sv=SO.w*smoothstep(.07,.0,abs(r-SO.z));q-=normalize(a+1e-5)/vec2(TY,1.)*sv*.016;
 vec4 g=texture(X,q);vec3 c=vec3(0.);float ca=.0016*dot(u,u);
 vec3 s0=vec3(texture(X,q+u*ca).r,g.g,texture(X,q-u*ca).b);
 vec4 bl=texture(O,q);float net=max(g.a,smoothstep(.45,.9,bl.a)*.0);c=mix(s0,bl.rgb,smoothstep(.04,.55,net));
 if(length(VT)>.0015){vec3 mo=c;for(int i=1;i<4;i++)mo+=mix(texture(X,q+VT*float(i)/3.).rgb,texture(X,q-VT*float(i)/3.).rgb,.5);c=mix(c,mo/4.,clamp(length(VT)*70.,0.,1.)*smoothstep(.02,.3,g.a)*.6);}
 vec3 b=texture(Y,q).rgb*.55+texture(Z,q).rgb*.75;c+=b*.26;
 vec2 sm=(q-M)*vec2(TY,1.);if(NG>0.){c+=texture(R,q).rgb*vec3(1.,.62,.32)*NG*.36;
 float vs=exp(-abs(sm.y)*95.)*exp(-abs(sm.x)*1.9);c+=vec3(1.,.42,.22)*vs*.45*NG;
 for(int i=0;i<4;i++){float f=float(i);vec2 h=(q-mix(M,vec2(.5),1.25+f*.42))*vec2(TY,1.);float d=length(h),k=.035+.03*fract(f*1.7);c+=mix(vec3(1.,.4,.15),vec3(.5,.25,.6),fract(f*.6))*smoothstep(k,k*.82,d)*(.4+.6*smoothstep(k*.4,k,d))*.05*NG;}}
 c+=vec3(3.,1.7,.7)*LO;
 c*=.88;c=aces(c);c=mix(c,c*c*(3.-2.*c),.42);float l=dot(c,vec3(.3,.59,.11));c=mix(c,c*vec3(.93,.99,1.13),(1.-smoothstep(0.,.42,l))*.55);c=mix(vec3(l),c,1.12);c=pow(c,vec3(.93));
 c*=1.-.42*smoothstep(.55,1.55,length(u*vec2(.82,.88)));c+=(fract(sin(dot(gl_FragCoord.xy+T*91.,vec2(12.9898,78.233)))*43758.5453)-.5)*.02;
 if(AL>=1.){o=vec4(clamp(c,0.,1.),1.);return;}
 float n=texture(N,q*vec2(TY,1.)*.5).r*.6+texture(N,q*vec2(TY,1.)*1.7).r*.4,e=n*.75+length(sm)*.42;float k=(1.-AL)*1.08-.02;float al=T<1.?AL:smoothstep(k-.05,k+.05,e);if(T>1.)c+=vec3(.75,.27,.06)*smoothstep(.16,.0,abs(e-k-.05))*step(.001,1.-AL);
 al=clamp(al,0.,1.);o=vec4(c*al,al);}`;


// các mức nét: điểm ảnh, lớp lông, khử răng cưa. Máy chọn mức cao nhất còn vẽ kịp 90 khung hình/giây
const MUC=[{mp:7.2e5,long:9,mau:4},{mp:5.6e5,long:7,mau:4},{mp:4.2e5,long:6,mau:4},{mp:3e5,long:5,mau:2},{mp:2.1e5,long:4,mau:2}],CUOI=MUC.length-1;
self.chieuPhim=async(cv,o,bao)=>{
  const gl=cv.getContext('webgl2',{alpha:true,antialias:false,premultipliedAlpha:true,powerPreference:'high-performance',desynchronized:false});
  if(!gl||!self.DecompressionStream||!(gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float')))return bao('thoi');
  gl.getExtension('OES_texture_float_linear');
  const tai=fetch(o.de).then(r=>{if(!r.ok)throw 0;return new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}).catch(()=>null);
  const ct=(v,f)=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}
    ['p','n','b','w','a','l','q','c','k','u'].forEach((n,i)=>gl.bindAttribLocation(p,i,n));gl.linkProgram(p);return p};
  const CT=Object.fromEntries(Object.entries({troi:[V_NEN,F_TROI],nuong:[V_NEN,F_NUONG],da:[V_DA,F_DA],chop:[V_CHOP,F_DA],danen:[V_NEN,F_DANEN],bong:[V_BONG,F_BONG],de:[V_DE,F_DE],long:[V_LONG,F_LONG],khan:[V_KHAN,F_KHAN],hat:[V_HAT,F_HAT],sang:[V_NEN,F_SANG],mo:[V_NEN,F_MO],xoa:[V_NEN,F_XOA],tia:[V_NEN,F_TIA],cuoi:[V_NEN,F_CUOI]}).map(([k,[v,f]])=>[k,{p:ct(v,f),u:{}}]));
  tinhTruoc();
  const du=await tai;if(!du)return bao('thoi');
  const ss=gl.getExtension('KHR_parallel_shader_compile');if(ss)while(Object.values(CT).some(c=>!gl.getProgramParameter(c.p,ss.COMPLETION_STATUS_KHR)))await new Promise(k=>setTimeout(k,12));
  for(const k in CT){const c=CT[k];if(!gl.getProgramParameter(c.p,gl.LINK_STATUS)){console.warn('phim',k,gl.getProgramInfoLog(c.p),...gl.getAttachedShaders(c.p).map(s=>gl.getShaderInfoLog(s)));return bao('thoi')}
    for(let i=gl.getProgramParameter(c.p,gl.ACTIVE_UNIFORMS);i--;){const n=gl.getActiveUniform(c.p,i).name.replace('[0]','');c.u[n]=gl.getUniformLocation(c.p,n)}}
  let ch;const dung=k=>{ch=CT[k];gl.useProgram(ch.p)},U1=(n,x)=>ch.u[n]&&gl.uniform1f(ch.u[n],x),U2=(n,x,y)=>ch.u[n]&&gl.uniform2f(ch.u[n],x,y),U3=(n,v)=>ch.u[n]&&gl.uniform3fv(ch.u[n],v),UM=(n,m)=>ch.u[n]&&gl.uniformMatrix4fv(ch.u[n],false,m);
  const UT=(n,i,t)=>{if(!ch.u[n])return;gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,t);gl.uniform1i(ch.u[n],i)};
  const dem=(d,k=gl.ARRAY_BUFFER,c=gl.STATIC_DRAW)=>{const b=gl.createBuffer();gl.bindBuffer(k,b);gl.bufferData(k,d,c);return b};
  const tt=(i,n,k,ch_,buoc,lech,chia)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,n,k,ch_,buoc,lech);if(chia)gl.vertexAttribDivisor(i,chia)};
  const vao=f=>{const v=gl.createVertexArray();gl.bindVertexArray(v);f();gl.bindVertexArray(null);return v};
  const [nv,ni]=new Uint32Array(du,0,2),bv=new Uint8Array(du,8,nv*20),bi=new Uint16Array(du.slice(8+nv*20));
  // màu lông theo đỉnh, cùng công thức với màu da ở F_DE, lưu căn bậc hai
  const mauLong=(x,y,z,ao,cv)=>{const t=tron,g=(a,b,x)=>1-tron(b,a,x),az=abs(z),X=kep(on(x*4.8,y*4.8)*.6+.2);let b=[.165,.1,.064];const m=(c,k)=>{b=b.map((v,i)=>pha(v,c[i],k))};m([.32,.205,.128],t(.3,.7,X));
    m([.52,.40,.28],g(1.22,1.02,y)*g(.45,.1,x)*(x>-.45)*g(.22,.12,az)*.7);m([.11,.065,.045],t(1.45,1.72,y)*(x<=.55)*.6);
    m([.10,.055,.04],max(g(.13,.02,abs(x-.60-(1.45-y)*.35+(X-.5)*.15))*g(1.75,1.55,y)*t(.95,1.15,y)*.8,t(.70,.92,x)*g(1.45,1.2,y)*.75));m([.60,.50,.39],t(1.62,1.95,y)*g(1.5,1.2,x)*.5);
    m([.74,.65,.53],(x>=1.24)*(y<=1.84)*(y>=1.3)*.8);m([.20,.105,.065],g(.95,.35,y)*.88);m([.17,.085,.06],t(1.42,1.66,x)*(y>=1.7)*.85);m([.40,.22,.12],g(.055,0,az)*t(1.5,1.62,y)*(x<=1)*.7);
    const k=pha(.22,1.1,t(.15,.95,ao))*pha(.34,1.36,t(.34,.68,cv));return b.map(v=>255*sqrt(kep(v*k)))};
  const bc=new Uint8Array(nv*4);{const P=new Int16Array(du.slice(8,8+nv*20)),k=4.0958/32767;for(let i=0;i<nv;i++)bc.set(mauLong(P[i*10]*k,P[i*10+1]*k,P[i*10+2]*k,bv[i*20+6]/255,bv[i*20+7]/255),i*4)}
  const bl=[];for(let i=0;i<ni;i+=3)if([0,1,2].some(k=>bv[bi[i+k]*20+11]>=7))bl.push(bi[i],bi[i+1],bi[i+2]);
  const [vDe,vLong]=[bi,new Uint16Array(bl)].map(ix=>vao(()=>{dem(bv);tt(0,3,gl.SHORT,true,20,0);tt(4,2,gl.UNSIGNED_BYTE,true,20,6);tt(1,3,gl.BYTE,true,20,8);tt(5,1,gl.UNSIGNED_BYTE,true,20,11);tt(2,4,gl.UNSIGNED_BYTE,false,20,12);tt(3,4,gl.UNSIGNED_BYTE,true,20,16);dem(bc);tt(9,3,gl.UNSIGNED_BYTE,true,4,0);dem(ix,gl.ELEMENT_ARRAY_BUFFER)}));
  // lưới từ hàm đặt điểm, pháp tuyến tính từ các điểm kề
  const luoi=(NX,NZ,diem)=>{const v=new Float32Array(NX*NZ*6),ix=new Uint16Array((NX-1)*(NZ-1)*6);let k=0;for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++)v.set(diem(i/(NX-1),j/(NZ-1)),(i*NZ+j)*6);
    const L=(i,j)=>{const a=(kep(i,0,NX-1)*NZ+kep(j,0,NZ-1))*6;return[v[a],v[a+1],v[a+2]]};
    for(let i=0;i<NX;i++)for(let j=0;j<NZ;j++){const n=chuan(cheo(cong(L(i,j+1),L(i,j-1),-1),cong(L(i+1,j),L(i-1,j),-1)));v.set(n,(i*NZ+j)*6+3)}
    for(let i=0;i<NX-1;i++)for(let j=0;j<NZ-1;j++){const a=i*NZ+j,b=a+NZ;ix.set([a,a+1,b,b,a+1,b+1],k);k+=6}return[v,ix]};
  const gl2=([v,ix],them)=>[vao(()=>{dem(v);tt(0,3,gl.FLOAT,false,24,0);tt(1,3,gl.FLOAT,false,24,12);dem(ix,gl.ELEMENT_ARRAY_BUFFER);them?.()}),ix.length];
  const[vDa,nDa]=gl2(luoi(400,72,(u,w)=>{const x=-31+43*u,s=w*2-1,z=s*(1.5+13*s*s);return[x,cao(x,z),z]}));
  // các ngọn núi khác: một khối đá nhọn, đặt nhiều nơi với cỡ khác nhau, tạo lớp xa gần
  const CHOP=[[-4,-7,-15,5.5,8.5,.4],[7,-8,-20,7,12.5,1.7],[-13,-8,-24,8,10.5,2.6],[-24,-9,-19,7,10,3.7],[15,-9,-34,11,18,.9],[-2,-10,-46,14,19,4.4],[-26,-10,-48,15,22,5.2],[30,-10,-26,10,17,2.2],[34,-11,-60,20,30,3.1],[-50,-11,-66,22,28,1.1],[8,-11,-82,24,34,.2],[24,-8,-8,6,11,4.9],[46,-10,-14,12,20,5.6],[62,-11,-40,20,30,.6],
    [-13.6,-6.6,4.6,2.1,4.6,1.2],[-7.2,-7.4,4.1,1.7,4.7,2.9],[4.6,-7,3.0,2.4,5.0,.8]];
  const[vChop,nChop]=gl2(luoi(32,54,(u,w)=>{const g=w*2*PI,h=1-u,cx=cos(g),cz=sin(g),n=go(cx*1.3+5,cz*1.3+h*2.2),m=go(cx*3+9,cz*3+h*5),r=(.05+u**.72*(.62+.38*u))*(.62+.75*(n-.35)+.28*(m-.5));return[cx*r,h*(1-.12*(m-.5)),cz*r]}),()=>{dem(new Float32Array(CHOP.flatMap(c=>[...c.slice(0,4),c[5],c[4],0,0])));tt(6,4,gl.FLOAT,false,32,0,1);tt(7,4,gl.FLOAT,false,32,16,1)});
  const vNen=vao(()=>{dem(new Float32Array([-1,-1,3,-1,-1,3]));tt(0,2,gl.FLOAT,false,8,0)});
  const DK=16,kb=new Float32Array(2*DK*2*8),ki=[];for(let r=0;r<2;r++)for(let i=0;i<DK-1;i++){const a=(r*DK+i)*2;ki.push(a,a+1,a+2,a+2,a+1,a+3)}
  let bK;const vKhan=vao(()=>{bK=dem(kb,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);tt(0,3,gl.FLOAT,false,32,0);tt(1,3,gl.FLOAT,false,32,12);tt(9,2,gl.FLOAT,false,32,24);dem(new Uint16Array(ki),gl.ELEMENT_ARRAY_BUFFER)});
  const MAXH=460,hb=new Float32Array(MAXH*12);let bH;const vHat=vao(()=>{dem(new Float32Array([-1,-1,1,-1,-1,1,1,1]));tt(6,2,gl.FLOAT,false,8,0);bH=dem(hb,gl.ARRAY_BUFFER,gl.DYNAMIC_DRAW);tt(0,4,gl.FLOAT,false,48,0,1);tt(7,4,gl.FLOAT,false,48,16,1);tt(8,4,gl.FLOAT,false,48,32,1)});
  // hoạ tiết nhiễu lặp được: r mây, g đá, b sợi lông
  const NN=256,nd=new Uint8Array(NN*NN*4);{const lop=f=>{const g=new Float32Array(f*f).map(()=>random());return(x,y)=>{const a=x*f/NN,b=y*f/NN,i=a|0,j=b|0,u=a-i,v=b-j,U=u*u*(3-2*u),V=v*v*(3-2*v),q=(m,n)=>g[(n%f)*f+m%f];return pha(pha(q(i,j),q(i+1,j),U),pha(q(i,j+1),q(i+1,j+1),U),V)}};
    const L=[4,8,16,32,64].map(lop),R=[6,12,24,48,96].map(lop);
    for(let y=0;y<NN;y++)for(let x=0;x<NN;x++){let a=0,b=0,k=.52;for(let i=0;i<5;i++){a+=L[i](x,y)*k;b+=(1-abs(2*R[i](x,y)-1))*k;k*=.5}const o=(y*NN+x)*4;nd[o]=a*255;nd[o+1]=b*235;nd[o+2]=random()*255;}
    for(let y=0;y<NN;y++)for(let x=0;x<NN;x++){const q=(k,l)=>nd[(((y*k+l)%NN)*NN+(x*k+l)%NN)*4];nd[(y*NN+x)*4+3]=q(1,0)*.6+q(3,77)*.28+q(6,179)*.12}}
  const tN=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tN);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,NN,NN,0,gl.RGBA,gl.UNSIGNED_BYTE,nd);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  const BD=1024,tB=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tB);gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,BD,BD);
  for(const[k,v]of[[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL],[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
  const fB=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fB);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,tB,0);gl.drawBuffers([gl.NONE]);
  let W,H,ty,muc=o.muc??0,F,bo=[],vw=o.w,vh=o.h;
  const lop=(w,h)=>{w=max(2,w|0);h=max(2,h|0);const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA16F,w,h,0,gl.RGBA,gl.HALF_FLOAT,null);
    for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,k,v);
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);return{f,t,w,h}};
  // mỗi mức nét có bộ khung vẽ riêng, giữ lại để đổi mức giữa phim không phải cấp phát
  const lapBo=k=>{const M=MUC[k],s=min(o.dpr||1,sqrt(M.mp/(vw*vh))),W=max(2,vw*s|0),H=max(2,vh*s|0),F={W,H,anh:lop(W,H)};
    const f=gl.createFramebuffer(),r=[gl.createRenderbuffer(),gl.createRenderbuffer()],mau=min(M.mau,gl.getParameter(gl.MAX_SAMPLES));gl.bindFramebuffer(gl.FRAMEBUFFER,f);
    [[gl.RGBA16F,gl.COLOR_ATTACHMENT0],[gl.DEPTH_COMPONENT24,gl.DEPTH_ATTACHMENT]].forEach(([k,a],i)=>{gl.bindRenderbuffer(gl.RENDERBUFFER,r[i]);gl.renderbufferStorageMultisample(gl.RENDERBUFFER,mau,k,W,H);gl.framebufferRenderbuffer(gl.FRAMEBUFFER,a,gl.RENDERBUFFER,r[i])});F.ve={f,r};
    F.a=lop(W/4,H/4);F.b=lop(W/4,H/4);F.c=lop(W/10,H/10);F.d=lop(W/10,H/10);F.e=lop(W/4,H/4);F.x=lop(W/2,H/2);return F};
  const doi=k=>{muc=k;F=bo[k]||=lapBo(k);W=F.W;H=F.H;ty=W/H};
  const vua=()=>{cv.width=W;cv.height=H};
  const co=()=>{for(const F of bo)for(const k in F||{}){const x=F[k];if(!x.f)continue;gl.deleteFramebuffer(x.f);x.t&&gl.deleteTexture(x.t);x.r?.forEach(r=>gl.deleteRenderbuffer(r))}bo=[];doi(muc);vua()};
  co();gl.bindFramebuffer(gl.FRAMEBUFFER,F.ve.f);if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)return bao('thoi');

  const S=chuan([-.34,.13,-1]),K=chuan([.42,.66,.62]);
  const ve3=()=>{gl.bindVertexArray(vNen);gl.drawArrays(gl.TRIANGLES,0,3)};
  const vaoLop=(l,k,f)=>{gl.bindFramebuffer(gl.FRAMEBUFFER,l.f);gl.viewport(0,0,l.w,l.h);dung(k);f();ve3()};
  gl.disable(gl.DEPTH_TEST);const troi=lop(2048,1024);vaoLop(troi,'nuong',()=>{UT('N',0,tN);U3('S',S);U1('T',0)});gl.bindTexture(gl.TEXTURE_2D,troi.t);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
  const daN=lop(1024,1024);vaoLop(daN,'danen',()=>UT('N',0,tN));gl.bindTexture(gl.TEXTURE_2D,daN.t);gl.generateMipmap(gl.TEXTURE_2D);for(const[k,v]of[[gl.TEXTURE_WRAP_S,gl.REPEAT],[gl.TEXTURE_WRAP_T,gl.REPEAT],[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR]])gl.texParameteri(gl.TEXTURE_2D,k,v);

  const R=(a,b)=>a+(b-a)*random();
  let t,cu,dau0,pT,truocP,day,hat,VTr,chay=false,xong=false;
  const them=(loai,x,v,r,D,c,a=1)=>{if(hat.length<MAXH)hat.push({k:loai,x,v,r,d:0,D,c,a,g:random()*6.3,q:(random()-.5)*8,s:random()})};
  const MAYS=[];for(let i=0;i<20;i++){const z=-9-3.6*i-R(0,3),x=((i*7.7)%1.9-.95)*(14+i*3.4)-3;MAYS.push([x,-7.6+R(-.5,1.1)+i*.05,z,R(4.5,7)+i*.75])}
  const datLai=()=>{t=0;cu=0;dau0=0;pT=null;truocP=null;day=[null,null];hat=[];VTr=[0,0];for(const[x,y,z,r]of MAYS)hat.push({k:4,x:[x,y,z],v:[.25,0,0],r,d:0,D:1e6,c:[1,1,1],a:.8,g:R(-.3,.3),q:0,s:random()})};
  const bui=(p,n,m,v)=>{for(let i=0;i<n;i++)them(0,cong(p,[R(-.12,.12),R(-.05,.08),R(-.12,.12)]),[R(-1.7,.5)*m+v[0]*.12,R(.2,1.2)*m,R(-1,1.1)*m],R(.12,.28)*m,R(.45,.95),[.60,.36,.29],R(.20,.36));
    for(let i=0;i<n*.7;i++)them(3,cong(p,[R(-.1,.1),0,R(-.1,.1)]),[R(-3.2,1)*m+v[0]*.15,R(1.2,4.2)*m,R(-1.6,2)*m],R(.015,.05),R(.5,1),[.36,.22,.19])};
  const vong=p=>{for(let i=0;i<30;i++){const g=i/30*2*PI;them(0,cong(p,[cos(g)*.25,.05,sin(g)*.25]),[cos(g)*R(2.4,4),R(.1,.6),sin(g)*R(2.4,4)],R(.18,.34),R(.45,.9),[.80,.42,.27],R(.2,.32))}
    for(let i=0;i<70;i++){const g=R(0,6.3),v=R(1.2,5);them(1,cong(p,[0,.08,0]),[cos(g)*v*.7,R(1,5),sin(g)*v*.7],R(.014,.032),R(.5,1.1),[6,2.7,.7],1)}};
  const het=()=>{if(xong)return;xong=true;gl.getExtension('WEBGL_lose_context')?.loseContext();bao('het')};
  // vẽ một khung hình tại thời điểm t, dt là bước từ khung trước
  const veKhung=(t0,dt)=>{
    const{B,p}=dang(t),Bn=new Float32Array(22*16);B.forEach((m,i)=>Bn.set(m,i*16));
    const qua=x=>t0<x&&t>=x,vt=[(goc_(t+.01)[0]-p[0])/.01,0,0];
    TIEP.forEach((L,i)=>L.forEach(c=>{if(qua(c[0]))bui([c[2],c[3]-.15,c[4]],c[1]>9?9:t<.75?5:9,c[1]>9?.9:t<.75?.62:.85,vt);if(c[1]<9&&qua(c[1]-.03)&&i>1)bui([c[2]-.1,c[3]-.12,c[4]],t>.7?9:4,t>.7?.95:.7,[0,0,0])}));
    if(qua(T4+.01))vong([.55,.32,.05]);
    if(random()<dt*48)them(2,cong(p,[R(-3,5),R(0,5),R(-3,2.8)]),[R(-1.8,-.6),R(-.9,-.1),R(-.4,.4)],R(.03,.065),1.4,random()<.5?[1.4,.36,.44]:[1.5,.85,.2]);
    if(t>T4+.1&&random()<dt*50)them(1,cong(p,[R(-1.2,1.6),R(-.2,1.6),R(-.6,.8)]),[R(-.5,.2),R(.5,1.7),R(-.2,.2)],R(.010,.022),.9,[5,2.3,.6],.9);
    const m=may(t,ty),V=nhin(m.e,m.d,m.ng),f=m.f,P=[1/(f*ty),0,0,0,0,1/f,0,0,0,0,-1.0012,-1,0,0,-.24012,0],VP=nhan(P,V),FO=hypot(...cong(m.e,[p[0]+.2,p[1]+1.3,p[2]],-1));
    const chieu=(q,w=1,M=VP)=>{const o=[0,1,3].map(i=>M[i]*q[0]+M[4+i]*q[1]+M[8+i]*q[2]+M[12+i]*w);return[o[0]/o[2]*.5+.5,o[1]/o[2]*.5+.5,o[2]]};
    const ms=chieu(S,0);
    if(truocP&&dt>0){const xa=cong(m.e,chuan(cong(m.d,m.e,-1)),FO*3),a=chieu(xa),b=chieu(xa,1,truocP),g=.4*(.0167/max(dt,.004));VTr=[kep((a[0]-b[0])*g,-.018,.018),kep((a[1]-b[1])*g,-.018,.018)]}truocP=VP;
    if(pT){const d=cong(p,pT,-1);day.forEach(k=>k?.forEach(q=>{q.x=cong(q.x,d,.80);q.c=cong(q.c,d,.80)}))}pT=p;
    for(let r=0;r<2;r++){const g0=dat(B[2],[.70,1.97,r?.13:-.13]);let d=day[r];if(!d){d=day[r]=[];for(let i=0;i<DK;i++){const x=cong(g0,[-.115*i,.015*i*(r?1:.4),(r?.02:-.02)*i]);d.push({x,c:x})}}
      const n=max(1,Math.round(dt/.0055)),h=dt/n;for(let s=0;s<n&&dt>0;s++){const T=t-dt+h*s;for(let i=1;i<DK;i++){const q=d[i],u=i/DK,gio=[-26-8*sin(T*7+i*.5+r),2+13*sin(T*15-i*.75+r*1.7)*u,11*sin(T*12-i*.62+r*2.1)*u];const v=q.x.map((x,k)=>(x-q.c[k])*(1-h*5));q.c=q.x;q.x=q.x.map((x,k)=>x+v[k]+(gio[k]-(k===1?5:0))*h*h)}
        d[0].x=g0;for(let z=0;z<5;z++)for(let i=1;i<DK;i++){const a=d[i-1],b=d[i],e=cong(b.x,a.x,-1),l=hypot(...e)||1e-5,k=(l-.115)/l;if(i===1)b.x=cong(b.x,e,-k);else{a.x=cong(a.x,e,k*.5);b.x=cong(b.x,e,-k*.5)}}}
      let wt=null;for(let i=0;i<DK;i++){const a=d[max(0,i-1)].x,b=d[min(DK-1,i+1)].x,tg=chuan(cong(b,a,-1));let w=wt||[0,.72,.55];w=chuan(cong(w,tg,-cham(w,tg)));wt=w;const xo=.5*sin(t*9-i*.5+r*2)*i/DK,w2=chuan(cong(w,cheo(tg,w),xo)),rg=.035+.105*tron(0,6,i),n=cheo(tg,w2);
        for(let s=0;s<2;s++)kb.set([...cong(d[i].x,w2,s?rg:-rg),...n,i/(DK-1),s?1:-1],((r*DK+i)*2+s)*8)}}
    gl.bindBuffer(gl.ARRAY_BUFFER,bK);gl.bufferSubData(gl.ARRAY_BUFFER,0,kb);
    for(let i=hat.length;i--;){const h=hat[i];h.d+=dt;if(h.d>=h.D){hat[i]=hat[hat.length-1];hat.pop();continue}
      if(h.k===0){const c=exp(-dt*3.2);h.v=h.v.map(x=>x*c);h.v[1]+=dt*.5;h.r+=dt*(.8-h.d*.5)}else if(h.k===3){h.v[1]-=dt*11}else if(h.k===1)h.v[1]-=dt*(h.c[0]>5.5?5:.2);else if(h.k===2)h.v[0]+=sin(t*5+h.s*9)*dt*2;h.x=cong(h.x,h.v,dt);h.g+=h.q*dt*(h.k?1:.12)}
    for(const h of hat)h.z=V[2]*h.x[0]+V[6]*h.x[1]+V[10]*h.x[2];hat.sort((a,b)=>a.z-b.z);
    hat.forEach((h,i)=>{const u=h.d/h.D,a=h.a*(h.k===4?1:h.k===0?min(1,u*9)*(1-u)**1.4:h.k===1?(1-u)*(.6+.4*sin(h.d*40+h.s*9)):min(1,(1-u)*4));let g=h.g,dn=1;if(h.k===1){const vx=V[0]*h.v[0]+V[4]*h.v[1]+V[8]*h.v[2],vy=V[1]*h.v[0]+V[5]*h.v[1]+V[9]*h.v[2];g=atan2(vy,vx);dn=1+hypot(vx,vy)*.8}hb.set([...h.x,h.r,...h.c,a,g,h.k,dn,h.s],i*12)});
    gl.bindBuffer(gl.ARRAY_BUFFER,bH);gl.bufferSubData(gl.ARRAY_BUFFER,0,hb.subarray(0,hat.length*12));

    const JI=[tra('jx',t),tra('jy',t),0],tam=[p[0]+.15,p[1]+1.2,p[2]],Q=nhan([1/2.5,0,0,0,0,1/2.5,0,0,0,0,-1/9,0,0,0,0,1],nhin(cong(tam,K,6),tam,0));{const q=dat(Q,tam);Q[14]-=q[2]}
    gl.disable(gl.BLEND);gl.enable(gl.DEPTH_TEST);gl.depthFunc(gl.LESS);gl.depthMask(true);gl.bindFramebuffer(gl.FRAMEBUFFER,fB);gl.viewport(0,0,BD,BD);gl.clear(gl.DEPTH_BUFFER_BIT);dung('bong');UM('Q',Q);UM('B',Bn);gl.bindVertexArray(vDe);gl.drawElements(gl.TRIANGLES,ni,gl.UNSIGNED_SHORT,0);
    const G=t>T4?tron(T4,T4+.25,t)*(.45+.55*tron(T4+.1,T4+.6,t)):0;
    const chung=()=>{UT('N',0,tN);UT('D',1,tB);UT('C',2,daN.t);UM('VP',VP);UM('Q',Q);U3('E',m.e);U3('S',S);U3('K',K);U1('T',t);U1('G',G);U1('FO',FO)};
    gl.bindFramebuffer(gl.FRAMEBUFFER,F.ve.f);gl.viewport(0,0,W,H);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    const ll=MUC[muc].long;for(const k of['long','de']){dung(k);chung();UM('B',Bn);U1('GIO',t);U3('JI',JI);U1('SO',ll);if(k==='long'){U1('LD',Math.log2(max(1,2*FO*f/H*107))-.5);gl.bindVertexArray(vLong);gl.drawElementsInstanced(gl.TRIANGLES,bl.length,gl.UNSIGNED_SHORT,0,ll-1)}else{gl.bindVertexArray(vDe);gl.drawElements(gl.TRIANGLES,ni,gl.UNSIGNED_SHORT,0)}}
    dung('khan');chung();gl.bindVertexArray(vKhan);gl.drawElements(gl.TRIANGLES,ki.length,gl.UNSIGNED_SHORT,0);
    dung('da');chung();gl.bindVertexArray(vDa);gl.drawElements(gl.TRIANGLES,nDa,gl.UNSIGNED_SHORT,0);
    dung('chop');chung();gl.bindVertexArray(vChop);gl.drawElementsInstanced(gl.TRIANGLES,nChop,gl.UNSIGNED_SHORT,0,CHOP.length);
    {const s=[V[0],V[4],V[8]],u=[V[1],V[5],V[9]],z=[V[2],V[6],V[10]],I=[s[0]*f*ty,s[1]*f*ty,s[2]*f*ty,0,u[0]*f,u[1]*f,u[2]*f,0,0,0,0,0,m.e[0]-z[0],m.e[1]-z[1],m.e[2]-z[2],1];
     gl.depthFunc(gl.LEQUAL);dung('troi');U3('E',m.e);UT('X',0,troi.t);UM('I',I);ve3()}
    gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.ONE,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);gl.depthMask(false);dung('hat');chung();UM('V',V);UM('P',P);gl.bindVertexArray(vHat);gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,hat.length);gl.depthMask(true);gl.disable(gl.BLEND);
    gl.bindFramebuffer(gl.READ_FRAMEBUFFER,F.ve.f);gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER,F.anh.f);gl.blitFramebuffer(0,0,W,H,0,0,W,H,gl.COLOR_BUFFER_BIT,gl.NEAREST);gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER,[gl.COLOR_ATTACHMENT0,gl.DEPTH_ATTACHMENT]);
    gl.disable(gl.DEPTH_TEST);const mo=(a,b,k)=>{vaoLop(b,'mo',()=>{UT('X',0,a.t);U2('R',k/a.w,0)});vaoLop(a,'mo',()=>{UT('X',0,b.t);U2('R',0,k/a.h)})};
    vaoLop(F.x,'xoa',()=>{UT('X',0,F.anh.t);U2('R',.0085/ty*min(1,ty*2),.0085*min(1,ty*2))});
    vaoLop(F.a,'sang',()=>UT('X',0,F.anh.t));
    const ng=ms[2]>0?tron(1.1,.2,hypot(ms[0]-.5,ms[1]-.5)):0;if(ng>0)vaoLop(F.e,'tia',()=>{UT('X',0,F.a.t);U2('M',ms[0],ms[1])});
    mo(F.a,F.b,1);vaoLop(F.c,'mo',()=>{UT('X',0,F.a.t);U2('R',0,0)});mo(F.c,F.d,1);mo(F.c,F.d,1.6);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,cv.width,cv.height);dung('cuoi');UT('X',0,F.anh.t);UT('Y',1,F.a.t);UT('Z',2,F.c.t);UT('R',3,F.e.t);UT('N',4,tN);UT('O',5,F.x.t);U2('M',ms[0],ms[1]);U2('VT',...VTr);
    const va=t>T4?chieu([.55,.35,0]):[0,0];gl.uniform4f(ch.u.SO,va[0],va[1],max(0,t-T4)*1.6,t>T4?exp(-(t-T4)*6)*.7:0);
    U1('T',t);U1('TY',ty);U1('NG',ng);U1('LO',t>T4?.07*exp(-(t-T4)*9)*tron(T4,T4+.04,t):0);U1('AL',t<.22?tron(0,.22,t):t>DAI-.32?(DAI-t)/.32:1);ve3()};
  // chạy nháp vài khung chưa chiếu: nạp sẵn mọi thứ vào chip đồ hoạ và chọn mức nét còn dư sức cho 90 khung hình/giây
  let per=kep(o.per||11.1,4,17);
  if(o.muc==null){const px=new Uint8Array(4),nhap=x=>{t=x;const a=performance.now();veKhung(x-.011,.011);gl.readPixels(0,0,1,1,gl.RGBA,gl.UNSIGNED_BYTE,px);return performance.now()-a};
    datLai();const dau=nhap(.4);if(dau>400)doi(CUOI);
    else for(const han=min(per,11.1)*.62;;){vua();nhap(1.2);const x=max(min(nhap(1.3),nhap(1.31)),min(nhap(2.3),nhap(2.31)));if(x<han||muc===CUOI)break;doi(min(CUOI,muc+(x>han*2?2:1)))}
    vua();const m=muc;if(m<CUOI){doi(m+1);nhap(1.2);doi(m)}}
  datLai();gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);
  let cs=0,cn=0,cho=4,goc0=null,khoa=o.muc!=null,sk=0,sc=0,st=0;
  const khung=now=>{if(xong)return;if(gl.isContextLost())return het();
    // làm tròn bước thời gian theo nhịp màn hình để chuyển động đều, không rung
    if(!cu)per=kep(o.per||per,4,17);
    let ms=cu?now-cu:0;if(cu){sk++;st+=ms;if(ms>per*1.5)sc++}
    const that=ms,n=Math.round(ms/per);if(n>0&&abs(ms-n*per)<per*.3)ms=n*per;
    const dt=min(.05,ms/1000);cu=now;dau0||=now;const t0=t;t+=dt;if(now-dau0>4500)t=max(t,DAI-.3);
    if(t>=DAI){bao({khung:sk,ms:st,cham:sc,muc,per});return het()}
    // không kịp nhịp màn hình thì hạ dần mức nét; xuống tới đáy vẫn không nhanh hơn là do máy tự giới hạn nhịp, trả lại mức cũ
    if(!khoa&&cho--<=0&&t<2.6){cs+=that;if(++cn===8){const tb=cs/8;cs=cn=0;
      if(tb<=per*1.14)goc0=null;else if(muc<CUOI){goc0||={tb,muc};doi(min(CUOI,muc+(tb>per*1.6?2:1)));cho=2}
      else{khoa=true;if(goc0&&tb>goc0.tb*.93){doi(goc0.muc);per=tb}}}}
    veKhung(t0,dt);self.requestAnimationFrame(khung)};
  bao('san');
  return{muc:()=>muc,chay(){if(!chay){chay=true;self.requestAnimationFrame(khung)}},bo(){t=max(t,DAI-.32)},co(w,h){vw=w;vh=h;co()},dung:het}};

// trong Web Worker: nhận lệnh từ trang
if(typeof document==='undefined'){let m,o,cho=[];const lam=d=>d.k==='chay'?m.chay():d.k==='bo'?m.bo():d.k==='co'?m.co(d.w,d.h):m.dung();
  onmessage=async({data:d})=>{if(d.k==='per'){if(o)o.per=d.per}else if(d.k==='mo'){o=d.o;try{const s=[];m=await self.chieuPhim(d.cv,d.o,x=>x==='san'?s.push(x):postMessage(x));if(m){cho.forEach(lam);cho=[];if(s.length)postMessage('san')}}catch(e){console.warn('phim',e);postMessage('thoi')}}else if(m)lam(d);else cho.push(d)}}
})();
