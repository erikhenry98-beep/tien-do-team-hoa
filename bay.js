// Hoạt ảnh 3D bay 3 giây khi vào trang: ông già Noel cưỡi tuần lộc, hoặc dê (linh vật năm Đinh Mùi 2027).
// Tự vẽ bằng WebGL, không cần thư viện. mua.js gọi window.bay('noel' | 'tet').
(()=>{
const DAI=3,FOV=.42; // số giây, tan của nửa góc nhìn dọc
const {sin,cos,PI,hypot,min,max,random}=Math;

// ----- ma trận 4x4, xếp theo cột -----
const nhan=(a,b)=>{const o=new Float32Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++){let s=0;for(let k=0;k<4;k++)s+=a[k*4+r]*b[c*4+k];o[c*4+r]=s}return o};
const doi=(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1];
const xoayZ=a=>[cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1,0,0,0,0,1];
const xoayX=a=>[1,0,0,0,0,cos(a),sin(a),0,0,-sin(a),cos(a),0,0,0,0,1];
const chuan=v=>{const l=hypot(...v)||1;return v.map(x=>x/l)};
const cheo=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

// ----- khối cơ bản, gộp vào một lưới -----
const mau=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255);
class Luoi{
  constructor(){this.v=[];this.i=[]}
  mat(m,n,f){const o=this.v.length/9;for(let a=0;a<=m;a++)for(let b=0;b<=n;b++)this.v.push(...f(a/m,b/n));
    for(let a=0;a<m;a++)for(let b=0;b<n;b++){const p=o+a*(n+1)+b,q=p+n+1;this.i.push(p,q,p+1,p+1,q,q+1)}return this}
  // khối bầu dục: tâm, bán kính, màu, nghiêng quanh trục z
  cau(x,y,z,a,b,c,m,ng=0){const k=mau(m),C=cos(ng),S=sin(ng),nho=max(a,b,c)<.12;
    return this.mat(nho?8:16,nho?12:24,(u,w)=>{const t=u*PI,p=w*2*PI,nx=sin(t)*cos(p),ny=cos(t),nz=sin(t)*sin(p);
      const X=nx*a,Y=ny*b,n=chuan([nx/a,ny/b,nz/c]);
      return[x+X*C-Y*S,y+X*S+Y*C,z+nz*c,n[0]*C-n[1]*S,n[0]*S+n[1]*C,n[2],...k]})}
  // ống thuôn từ điểm a đến b, hai đầu bo tròn
  ong(a,b,ra,rb,m){const k=mau(m),d=chuan([b[0]-a[0],b[1]-a[1],b[2]-a[2]]),e=chuan(cheo(d,Math.abs(d[2])<.9?[0,0,1]:[1,0,0])),f=cheo(d,e);
    this.mat(1,14,(u,w)=>{const p=w*2*PI,n=[0,1,2].map(i=>e[i]*cos(p)+f[i]*sin(p)),r=ra+(rb-ra)*u;return[0,1,2].map(i=>a[i]+(b[i]-a[i])*u+n[i]*r).concat(n,k)});
    this.cau(...a,ra,ra,ra,m);return this.cau(...b,rb,rb,rb,m)}
  day(ds,r0,r1,m){for(let i=1;i<ds.length;i++){const n=ds.length-1;this.ong(ds[i-1],ds[i],r0+(r1-r0)*(i-1)/n,r0+(r1-r0)*i/n,m)}return this}
  // vòng quanh trục x của vật, nghiêng ng quanh trục z
  vong(x,y,z,ry,rz,r,m,ng=0){const k=mau(m),C=cos(ng),S=sin(ng);return this.mat(32,10,(u,w)=>{const p=u*2*PI,q=w*2*PI,ny=cos(p)*cos(q),nz=sin(p)*cos(q),nx=sin(q),X=nx*r,Y=cos(p)*ry+ny*r;
    return[x+X*C-Y*S,y+X*S+Y*C,z+sin(p)*rz+nz*r,nx*C-ny*S,nx*S+ny*C,nz,...k]})}
  // tấm phủ ôm lưng, là một phần mặt trụ bầu dục
  phu(x,y,dx,ry,rz,goc,m,day=0){const k=mau(m);return this.mat(6,24,(u,w)=>{const p=(w-.5)*2*goc,n=chuan([0,cos(p)/ry,sin(p)/rz]);return[x+(u-.5)*dx,y+cos(p)*(ry+day),sin(p)*(rz+day),...n,...k]})}
}
const L=()=>new Luoi;

// ----- chân: đùi và cẳng, phi nước đại -----
const chan=(ds,mDui,mCang,mGuoc)=>{for(const[x,z,truoc]of[[.62,.2,1],[.62,-.2,1],[-.62,.22,0],[-.62,-.22,0]]){
  const dui=L().ong([0,0,0],[truoc?.02:-.06,-.46,0],truoc?.15:.2,.085,mDui),goi=[truoc?.02:-.06,-.46,0];
  const cang=L().ong([0,0,0],[0,-.46,0],.075,.05,mCang).ong([0,-.47,0],[.03,-.58,0],.066,.085,mGuoc);
  const pha=(truoc?0:2.3)+(z>0?.45:0);
  const xoay=t=>nhan(doi(x,-.2,z),xoayZ((truoc?.3:-.15)+.72*sin(t+pha)));
  ds.push({l:dui,m:xoay},{l:cang,m:t=>nhan(xoay(t),nhan(doi(...goi),xoayZ((truoc?-1:-.75)*(.55+.55*cos(t+pha)))))})}};

function noel(){const ds=[],N='#9a6036',S='#c9966a',D='#5b3720',R='#d81e2c',W='#fff8ef',G='#f5c542',K='#2a2226',SK='#f7c49c';
  const th=L().cau(0,0,0,.92,.45,.4,N).cau(.55,.03,0,.42,.46,.37,N).cau(-.6,.04,0,.42,.44,.39,N).cau(.05,-.16,0,.72,.32,.32,S).cau(-1.02,.26,0,.17,.1,.09,S,-.7).cau(-1.05,.2,0,.12,.07,.1,W,-.7)
    .phu(-.08,0,.74,.47,.42,1.35,R).phu(-.45,0,.07,.47,.42,1.36,G,.012).phu(.29,0,.07,.47,.42,1.36,G,.012)
    .vong(.74,.2,0,.4,.36,.05,R,.75);
  for(let i=-2;i<3;i++)th.cau(.98+(-Math.abs(i))*.05,-.03+Math.abs(i)*.09,i*.15,.065,.065,.065,G);
  // túi quà
  th.cau(-.62,.78,0,.42,.44,.42,'#8a2f1c').cau(-.52,1.2,0,.17,.13,.17,'#8a2f1c').vong(-.55,1.1,0,.13,.13,.035,G,1.57)
    .cau(-.42,1.27,.1,.1,.1,.1,'#2f9e5b').cau(-.6,1.29,-.08,.1,.11,.1,'#3d8bd9');
  // ông già Noel
  th.cau(.02,.86,0,.36,.44,.38,R).cau(.12,.72,0,.34,.34,.37,R).vong(.04,.66,0,.37,.4,.05,K,1.57).cau(.45,.66,0,.05,.075,.08,G).day([[.3,1.1,0],[.38,.9,0],[.43,.72,0]],.05,.05,W);
  for(const s of[1,-1])th.ong([.05,.55,.24*s],[.42,.32,.46*s],.17,.13,R).ong([.42,.32,.46*s],[.4,-.02,.5*s],.12,.11,R).vong(.4,.0,.5*s,.12,.12,.045,W,1.57).ong([.4,-.06,.5*s],[.4,-.22,.5*s],.1,.1,K).cau(.48,-.25,.5*s,.17,.09,.1,K);
  th.ong([.1,1.1,-.32],[.5,.86,-.36],.13,.1,R).cau(.56,.83,-.34,.1,.1,.1,W).cau(.63,.8,-.33,.09,.09,.08,K).day([[.63,.8,-.33],[.9,.7,-.2],[1.12,.75,-.1]],.02,.02,K);
  ds.push({l:th,m:()=>doi(0,0,0)});
  const dau=L().cau(0,.1,0,.25,.27,.25,SK).cau(.14,-.08,0,.22,.27,.25,W).cau(.2,-.26,0,.15,.2,.16,W).cau(-.02,.0,0,.25,.24,.29,W).cau(.05,.14,0,.235,.2,.24,SK).cau(.29,.08,0,.065,.06,.065,'#ee8f78').cau(.25,-.01,.08,.09,.045,.1,W,-.2).cau(.25,-.01,-.08,.09,.045,.1,W,-.2)
    .cau(.255,.16,.09,.03,.04,.03,K).cau(.255,.16,-.09,.03,.04,.03,K).vong(-.02,.27,0,.23,.24,.07,W,1.45).day([[-.03,.3,0],[-.1,.5,0],[-.26,.62,0],[-.46,.6,0]],.24,.06,R).cau(-.52,.57,0,.1,.1,.1,W);
  ds.push({l:dau,m:t=>nhan(doi(.08,1.4,0),xoayZ(.06*sin(t)))});
  const tay=L().ong([0,0,0],[.06,.3,.16],.13,.11,R).ong([.06,.3,.16],[.12,.58,.12],.11,.09,R).cau(.13,.62,.12,.11,.08,.11,W).cau(.14,.74,.12,.09,.11,.08,K);
  ds.push({l:tay,m:t=>nhan(doi(0,1.08,.3),xoayX(.18+.32*sin(t*.9)))});
  // đầu tuần lộc
  const c=L().ong([0,0,0],[.42,.55,0],.27,.17,N).ong([.08,-.1,0],[.46,.42,0],.2,.12,S).cau(.55,.68,0,.27,.2,.18,N,-.25).cau(.8,.6,0,.18,.12,.125,S,-.25).cau(.97,.59,0,.085,.08,.085,'#ff2a2a');
  for(const s of[1,-1]){c.cau(.66,.76,.145*s,.045,.055,.035,K).cau(.68,.78,.17*s,.014,.016,.014,W).cau(.36,.82,.25*s,.07,.055,.16,N,.4)
    .day([[.45,.84,.09*s],[.36,1.08,.2*s],[.3,1.32,.34*s],[.4,1.56,.42*s]],.05,.025,'#e2c193').day([[.36,1.08,.2*s],[.56,1.24,.26*s]],.038,.022,'#e2c193').day([[.3,1.32,.34*s],[.12,1.5,.38*s]],.034,.02,'#e2c193').day([[.33,1.4,.37*s],[.52,1.48,.46*s]],.03,.02,'#e2c193')}
  ds.push({l:c,m:t=>nhan(doi(.72,.18,0),xoayZ(.09*sin(t+.8)))});
  chan(ds,N,D,'#241711');return ds}

function de(){const ds=[],N='#fff3df',S='#ecd3ad',R='#d3121f',G='#ffc93c',K='#3a2620',H='#a8743f';
  const th=L().cau(0,0,0,.92,.47,.42,N).cau(.55,.05,0,.43,.47,.38,N).cau(-.6,.05,0,.42,.45,.4,N).cau(.05,-.2,0,.7,.32,.32,S).day([[-.95,.25,0],[-1.12,.42,0],[-1.14,.6,0]],.11,.05,N);
  for(let i=0;i<5;i++)th.cau(-.62+i*.3,-.4,.0,.12,.17,.12,S);
  // yên gấm đỏ viền vàng
  th.phu(-.05,0,.8,.49,.44,1.75,R,.01).phu(-.45,0,.08,.49,.44,1.77,G,.024).phu(.35,0,.08,.49,.44,1.77,G,.024).phu(-.05,0,.12,.49,.44,1.76,G,.02);
  for(const s of[1,-1]){for(const x of[-.27,.17])th.cau(x,.16,.425*s,.09,.09,.03,G).cau(x,.16,.45*s,.04,.04,.02,R);
    for(let i=0;i<6;i++)th.ong([-.4+i*.14,-.1,.46*s],[-.41+i*.14,-.24,.47*s],.018,.024,G)}
  // túi vàng và thỏi vàng trên lưng
  th.cau(-.05,.62,0,.27,.2,.24,R).cau(-.05,.8,0,.09,.07,.09,R).vong(-.05,.76,0,.085,.085,.028,G,1.57);
  for(const[x,z]of[[.27,0],[-.36,.05]])th.cau(x,.56,z,.15,.07,.1,G).cau(x,.62,z,.08,.07,.075,'#ffe07a');
  th.vong(.76,.24,0,.4,.36,.06,R,.75).cau(1.05,-.02,0,.1,.11,.1,G).cau(1.07,-.12,0,.035,.035,.035,K);
  ds.push({l:th,m:()=>doi(0,0,0)});
  const c=L().ong([0,0,0],[.4,.5,0],.29,.19,N).cau(.52,.64,0,.27,.215,.195,N,-.35).cau(.76,.52,0,.2,.135,.14,N,-.35).cau(.9,.46,0,.075,.075,.09,'#f2a79a').day([[.72,.4,0],[.74,.26,0],[.68,.08,0]],.085,.02,N);
  for(const s of[1,-1]){c.cau(.64,.7,.165*s,.045,.06,.035,K).cau(.665,.725,.19*s,.016,.018,.014,'#ffffff').cau(.34,.68,.3*s,.08,.06,.19,S,-.3).cau(.72,.56,.13*s,.05,.035,.03,'#ffb9a8')
    .day([[.46,.8,.09*s],[.42,1.04,.13*s],[.26,1.2,.18*s],[.05,1.2,.24*s],[-.06,1.06,.3*s]],.085,.028,H).vong(.44,.92,.11*s,.08,.08,.02,G,1.7)}
  // hoa mai cài trán
  for(let i=0;i<5;i++)c.cau(.63,.86+.06*cos(i*1.257),.06*sin(i*1.257),.03,.045,.045,'#ffd23f');c.cau(.665,.86,0,.025,.03,.03,R);
  ds.push({l:c,m:t=>nhan(doi(.72,.2,0),xoayZ(.09*sin(t+.8)))});
  // khăn lụa bay phía sau
  for(const s of[1,-1])for(let i=0;i<5;i++){const k=L().ong([0,0,0],[-.24,0,0],.075-i*.008,.067-i*.008,i%2?G:R);ds.push({l:k,m:t=>{let m=doi(.45,.42,.2*s);for(let j=0;j<=i;j++){m=nhan(m,xoayZ((j?.0:-.35)+.28*sin(t*1.2-j*.9+s)));if(j<i)m=nhan(m,doi(-.24,0,0))}return m}})}
  chan(ds,N,S,K);return ds}

// ----- đường bay: [ngang, dọc] theo màn hình (-1..1) và độ lớn so với bề ngang -----
const DUONG=[[-2.1,.0,.24],[-1.5,.28,.27],[-.4,.62,.32],[.55,.5,.4],[.5,-.05,.54],[-.12,-.42,.66],[-.42,-.02,.64],[.0,.42,.6],[1.25,.7,.62],[2.6,.95,.6]];
const cat=(p,t)=>{const n=p.length-3,s=min(n-1e-6,max(0,t)*n),i=s|0,u=s-i,[a,b,c,d]=p.slice(i,i+4);return a.map((_,k)=>.5*(2*b[k]+(c[k]-a[k])*u+(2*a[k]-5*b[k]+4*c[k]-d[k])*u*u+(3*b[k]-a[k]-3*c[k]+d[k])*u*u*u))};

const VS=`attribute vec3 p,n,c;uniform mat4 M,P;varying vec3 N,C,V;void main(){vec4 q=M*vec4(p,1.);N=mat3(M)*n;C=c;V=q.xyz;gl_Position=P*q;}`;
const FS=`precision mediump float;varying vec3 N,C,V;uniform float A;void main(){vec3 n=normalize(N),v=normalize(-V),l=normalize(vec3(-.45,.8,.65));
float d=max(0.,dot(n,l)*.62+.38),s=pow(max(0.,dot(n,normalize(l+v))),38.)*.28,r=pow(1.-max(0.,dot(n,v)),2.6)*.38;
vec3 k=C*(d*vec3(1.02,.98,.9)+(.5+.5*n.y)*.16*vec3(.8,.9,1.2)+.1)+s+r*(.35+.65*C);gl_FragColor=vec4(k,1.)*A;}`;
const VT=`attribute vec4 p;attribute vec4 c;uniform mat4 P;varying vec4 C;void main(){gl_Position=P*vec4(p.xyz,1.);gl_PointSize=p.w/gl_Position.w;C=c;}`;
const FT=`precision mediump float;varying vec4 C;void main(){float d=length(gl_PointCoord-.5)*2.;float a=(smoothstep(1.,.0,d)*.55+smoothstep(.38,.2,d))*C.a;gl_FragColor=vec4(C.rgb*a,a*.55);}`;

let dang=false;
window.bay=kieu=>{
  if(dang)return false;
  const cv=document.createElement('canvas');cv.id='bay';cv.setAttribute('aria-hidden','true');
  cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:30;pointer-events:none';
  const gl=cv.getContext('webgl',{alpha:true,antialias:true,premultipliedAlpha:true,powerPreference:'high-performance'});
  if(!gl)return false;
  const ct=(v,f)=>{const p=gl.createProgram();for(const[k,s]of[[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const o=gl.createShader(k);gl.shaderSource(o,s);gl.compileShader(o);gl.attachShader(p,o)}gl.linkProgram(p);return gl.getProgramParameter(p,gl.LINK_STATUS)?p:null};
  const p1=ct(VS,FS),p2=ct(VT,FT);if(!p1||!p2)return false;
  dang=true;
  const u=(p,n)=>gl.getUniformLocation(p,n),at=(p,n)=>gl.getAttribLocation(p,n);
  const U={M:u(p1,'M'),P:u(p1,'P'),A:u(p1,'A'),P2:u(p2,'P')},A=['p','n','c'].map(n=>at(p1,n)),B=['p','c'].map(n=>at(p2,n));
  const ds=(kieu==='tet'?de:noel)().map(({l,m})=>{const v=gl.createBuffer(),i=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(l.v),gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(l.i),gl.STATIC_DRAW);return{v,i,n:l.i.length,m}});
  const bt=gl.createBuffer();
  let W,H,P,ty,s;
  const co=()=>{s=min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*s;cv.height=H*s;gl.viewport(0,0,cv.width,cv.height);ty=W/H;
    P=new Float32Array([1/(FOV*ty),0,0,0,0,1/FOV,0,0,0,0,-1.002,-1,0,0,-.2002,0])};
  co();addEventListener('resize',co);
  const DAI_VAT=3,be=()=>min(1,H*.8/W);
  const cho=(t)=>{const[x,y,k]=cat(DUONG,t),d=DAI_VAT/(k*be()*2*FOV*ty);return[x*d*FOV*ty,y*d*FOV,-d]};
  // chia đều quãng đường trên màn hình để tốc độ không giật
  const moc=[0];{let a=cat(DUONG,0);for(let i=1;i<=240;i++){const b=cat(DUONG,i/240);moc.push(moc[i-1]+hypot(b[0]-a[0],(b[1]-a[1])*1.2,(b[2]-a[2])*1.5));a=b}}
  const deu=q=>{const m=q*moc[240];let i=1;while(i<240&&moc[i]<m)i++;return(i-1+(m-moc[i-1])/(moc[i]-moc[i-1]||1))/240};
  const hat=[],MAU=kieu==='tet'?[[1,.8,.25],[1,.6,.7],[1,.3,.25]]:[[1,.85,.4],[1,1,1],[.65,.85,1]];
  let t=0,cu=0,nghieng=0,huong=null;
  const dung=()=>{removeEventListener('resize',co);cv.remove();gl.getExtension('WEBGL_lose_context')?.loseContext();dang=false};
  const khung=now=>{
    const dt=cu?min(.05,(now-cu)/1000):0;cu=now;t+=dt;if(t>=DAI||gl.isContextLost())return dung();
    const q=deu(t/DAI),e=.04,p=cho(q),a=cho(max(0,q-e)),b=cho(min(1,q+e)),g=chuan([b[0]-a[0],(b[1]-a[1])*.7,(b[2]-a[2])*.8]);
    // quay đầu từ từ, không giật
    huong=huong?chuan(huong.map((x,i)=>x+(g[i]-x)*min(1,dt*9))):g;const f=huong;
    // giữ thân hơi nghiêng về người xem để luôn thấy rõ hình khối
    const a2=cho(max(0,q-.05)),b2=cho(min(1,q+.05)),v1=chuan([p[0]-a2[0],0,p[2]-a2[2]]),v2=chuan([b2[0]-p[0],0,b2[2]-p[2]]);
    const re=max(-.55,min(.55,cheo(v1,v2)[1]*.9));nghieng+=(re-nghieng)*min(1,dt*8);
    let z=chuan(cheo(f,[0,1,0]));const y=cheo(z,f);
    const nhip=t*13,go=[f[0],f[1],f[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1];
    const than=nhan(nhan(go,xoayX(-nghieng)),nhan(doi(0,.07*sin(nhip)-.3,0),xoayZ(.07*sin(nhip+1.2))));
    gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    gl.enable(gl.DEPTH_TEST);gl.disable(gl.BLEND);gl.useProgram(p1);gl.uniformMatrix4fv(U.P,false,P);gl.uniform1f(U.A,1);A.forEach(i=>gl.enableVertexAttribArray(i));
    for(const o of ds){gl.bindBuffer(gl.ARRAY_BUFFER,o.v);A.forEach((i,k)=>gl.vertexAttribPointer(i,3,gl.FLOAT,false,36,k*12));gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,o.i);
      gl.uniformMatrix4fv(U.M,false,new Float32Array(nhan(than,o.m(nhip))));gl.drawElements(gl.TRIANGLES,o.n,gl.UNSIGNED_SHORT,0)}
    A.forEach(i=>gl.disableVertexAttribArray(i));
    // vệt bụi sáng
    for(let i=0;i<(dt*150|0)+1&&hat.length<220;i++){const l=-1.1-random()*.5;hat.push({x:p[0]+f[0]*l+(random()-.5)*.7,y:p[1]+f[1]*l+(random()-.6)*.8,z:p[2]+f[2]*l+(random()-.5)*.6,vx:(random()-.5)*.5,vy:-.2-random()*.6,s:random(),d:.5+random()*.6,c:MAU[random()*3|0]})}
    const m=[];for(let i=hat.length;i--;){const h=hat[i];h.d-=dt;if(h.d<=0){hat.splice(i,1);continue}h.x+=h.vx*dt;h.y+=h.vy*dt;m.push(h.x,h.y,h.z,(.12+h.s*.24)*H*s/(2*FOV)*(.6+.4*sin(h.d*25)),...h.c,min(1,h.d*2.2))}
    if(m.length){gl.useProgram(p2);gl.uniformMatrix4fv(U.P2,false,P);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);gl.depthMask(false);gl.bindBuffer(gl.ARRAY_BUFFER,bt);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m),gl.DYNAMIC_DRAW);
      B.forEach((i,k)=>{gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,32,k*16)});gl.drawArrays(gl.POINTS,0,m.length/8);B.forEach(i=>gl.disableVertexAttribArray(i));gl.depthMask(true)}
    requestAnimationFrame(khung)};
  document.body.append(cv);requestAnimationFrame(khung);return true};
})();
