// ĐỐI CHIẾU ẢNH XÁC NHẬN: ảnh mới có tiếp nối ảnh cũ không, tức là cùng thư mục, còn đủ và không đổi các file cũ?
// So thẳng bằng hình, không đọc chữ (chữ nhỏ chụp từ màn hình hay đọc sai): tìm bảng file trong từng ảnh, kéo mỗi dòng
// thành một dải thẳng, khớp thanh đường dẫn, rồi tìm từng dòng file của ảnh cũ trong ảnh mới. Không chắc thì giữ cả hai ảnh.
(()=>{'use strict';
const RH=24,PAD=6,HH=RH+2*PAD,W0=1000; // mỗi dòng đưa về cao 24 điểm, thêm 6 điểm trên và dưới; dò bảng trên ảnh rộng 1000
const kẹp=(v,a,b)=>v<a?a:v>b?b:v,vị=(a,f)=>a.length?[...a].sort((x,y)=>x-y)[Math.min(a.length-1,Math.floor(a.length*f))]:0;
// Thu ảnh xám G về bề rộng w, mỗi điểm là trung bình 2x2 mẫu (tách ngang rồi dọc cho nhanh)
function thu(G,W,H,w){const z=W/w,h=Math.round(H/z),g=new Uint8Array(w*h),mau=(n,m)=>{const i=new Int32Array(n*2),f=new Float32Array(n*2);for(let x=0;x<n;x++)for(let a=0;a<2;a++){const u=kẹp((x+.25+a*.5)*z-.5,0,m-1.001);i[2*x+a]=u|0;f[2*x+a]=u-(u|0)}return[i,f]};
  const[xi,xf]=mau(w,W),[yi,yf]=mau(h,H),t=new Float32Array(w*H);
  for(let y=0,o=0;y<H;y++){const r=y*W;for(let x=0;x<w;x++,o++){const a=r+xi[2*x],b=r+xi[2*x+1],p=xf[2*x],q=xf[2*x+1];t[o]=G[a]*(1-p)+G[a+1]*p+G[b]*(1-q)+G[b+1]*q}}
  for(let y=0,o=0;y<h;y++){const a=yi[2*y]*w,b=yi[2*y+1]*w,p=yf[2*y],q=yf[2*y+1];for(let x=0;x<w;x++,o++)g[o]=(t[a+x]*(1-p)+t[a+w+x]*p+t[b+x]*(1-q)+t[b+w+x]*q)/4+.5}
  return{g,w,h}}
// Tìm bảng file: thanh đường dẫn, tiêu đề cột, rồi các dòng file cách đều
function bang(g,w,h){
  const X0=Math.round(w*.36),X1=Math.round(w*.97),xm=(X0+X1)/2,df=(x,y)=>Math.abs(g[y*w+x+1]-g[y*w+x-1]),hs=new Uint32Array(256);let N=0,T=255,c=0;
  for(let y=0;y<h;y+=2)for(let x=X0;x<X1;x+=2){hs[df(x,y)]++;N++}
  const m4=Array.from({length:4000},(_,i)=>g[(i*7919)%g.length]).sort((a,b)=>a-b),san=kẹp((m4[3800]-m4[200])*.06,5,12); // ảnh tối, nhạt thì hạ mức sàn
  while(T>san&&(c+=hs[T])<N*.01)T--;T=Math.max(san,T*.45); // nét chữ đậm hơn hẳn vân màn hình
  // Bản đồ nét, xếp theo cột cho nhanh
  const E=new Uint8Array((X1-X0)*h);for(let y=0;y<h;y++)for(let x=X0,o=y*w+X0;x<X1;x++,o++){const d=g[o+1]-g[o-1];if(d>T||-d>T)E[(x-X0)*h+y]=1}
  // Hàng chữ ở độ cao i nghiêng k+q*(i/h-.5): chụp chéo thì hàng trên và hàng dưới nghiêng khác nhau
  const prof=(k,q,d)=>{const e=new Float32Array(h),n=new Uint16Array(h);for(let x=X0;x<X1;x+=d){const u=x-xm,al=1+q*u/h,be=(k-q/2)*u+.5,o=(x-X0)*h;let a=Math.max(0,Math.ceil(-be/al)),b=Math.min(h-1,Math.floor((h-1e-6-be)/al));for(let i=a,y=al*a+be;i<=b;i++,y+=al){e[i]+=E[o+(y|0)];n[i]++}}
    const m=(X1-X0)/d*.5;for(let i=0;i<h;i++)e[i]=n[i]>m?e[i]/n[i]:0;return e};
  const ro=(k,q)=>{const e=prof(k,q,5);let v=0;for(let i=2;i<h-2;i++)v+=(e[i+2]-e[i-2])**2;return{v,k,q}},hon=(p,q)=>q.v-p.v;
  const ks=[];for(let s=-25;s<=25;s++)ks.push(ro(s*.004,0));ks.sort(hon);
  const dau=[];for(let b of ks.slice(0,3)){for(const d of[.03,.015])for(let n=0;n<2;n++){b=[b,...[-2,-1,1,2].map(i=>ro(b.k,b.q+i*d))].sort(hon)[0];b=[b,...[-1,1].map(i=>ro(b.k+i*d*.13,b.q))].sort(hon)[0]}if(!dau.some(q=>Math.abs(q.k-b.k)<.003&&Math.abs(q.q-b.q)<.01))dau.push(b)}
  // giữa hai dòng liền nhau mà còn một hàng chữ nữa thì đang nhảy cách dòng
  const xen=(e,L,S)=>{const r=[];for(let i=1;i<L.length;i++){const a=L[i-1].y,b=L[i].y,k=b-a;let lo=9,g=0;for(let y=Math.round(a+k*.15);y<=b-k*.15;y++)lo=Math.min(lo,e[y]);for(let y=Math.round(a+k*.35);y<=b-k*.35;y++)g=Math.max(g,e[y]);r.push((g-lo)/Math.max(.01,Math.min(e[a],e[b])-lo))}return r.length>2&&vị(r,.5)>.85};
  // dưới danh sách thường không còn chữ; còn các hàng cách đều nhau thì vẫn là file (giữa chừng có dòng nhạt), chữ khác thì chắc đang nhìn nhầm chỗ
  const duoi=(rows,y,S)=>{const d=rows.filter(l=>l.p>.2&&l.y>y+S*1.6&&l.y<y+S*12);return d.length&&!d.some((l,i)=>i&&l.y-d[i-1].y>S*.75&&l.y-d[i-1].y<S*1.35)?.35:0};
  let best=null;for(const{k,q:kq}of dau){const e=prof(k,kq,2).map((v,i,a)=>((a[i-1]??v)+v+(a[i+1]??v))/3);
    for(const H of[14,17,20,24,29,35,42]){const rows=[];
      for(let i=3;i<h-3;i++){let lo=e[i],hi=e[i],ok=true;for(let d=1;d<=H*.8;d++){const u=e[i-d]??0,v=e[i+d]??0;lo=Math.min(lo,u);hi=Math.min(hi,v);if(d<=H*.35&&(u>e[i]||v>=e[i]))ok=false}const p=e[i]-Math.max(lo,hi);if(ok&&p>.05)rows.push({y:i,p})}
      for(let i=0;i+2<rows.length;i++){const r=rows[i];if(r.p<.12)continue;
        for(let m=i+1;m<Math.min(rows.length,i+4);m++){const a=rows[m],d=a.y-r.y;if(d<H*.85||d>H*3||a.p>=r.p)continue;
          for(let n=m+1;n<Math.min(rows.length,m+4);n++){const z=rows[n],q=z.y-a.y;if(q<H*.75||q>H*2.6||z.p<.12)continue;
            const L=[z];let s=0;for(;L.length<40;){const y=L.at(-1).y,t=s||H,f=rows.filter(v=>v.p>=.1&&v.y>y+t*(s?.72:.7)&&v.y<y+t*(L.length>2?1.3:1.42)).sort((p,q)=>Math.abs(p.y-y-t)-Math.abs(q.y-y-t))[0];if(!f)break;L.push(f);s=(f.y-z.y)/(L.length-1)}
            const S=s||d/1.5;if(d<S*1.2||d>S*2.5||q<S||q>S*2.1||S<H*.7||S>H*1.45||xen(e,L,S))continue;
            const v=r.p*2+L.slice(0,6).reduce((t,l)=>t+l.p,0)+L.length*.05-Math.abs(d/S-1.5)*.3-Math.abs(q/S-1.45)*.3-rows.reduce((t,l,j)=>j>i&&j<n&&j!==m?t+.15+l.p*2:t,0)-duoi(rows,L.at(-1).y,S);if(!best||v>best.v+.001)best={v,k,q:kq,H,s:S,bar:r,head:a,list:L,rows}}}}}}
  if(!best)return null;
  // Dòng đang chọn có thể nhạt nên không nổi thành hàng chữ: nếu phía dưới còn các hàng đúng nhịp thì đi tiếp, dòng nhạt lấy vị trí nội suy
  for(const L=best.list;L.length<40;){const a=L.at(-1).y,n=Math.min(6,L.length-1),t=n>0?(a-L.at(-1-n).y)/n:best.s;let co=null;
    for(let m=2;m<=9&&!co;m++){const dung=(y,d)=>best.rows.filter(v=>v.p>=.1&&Math.abs(v.y-y)<d).sort((p,q)=>q.p-p.p)[0],f=dung(a+m*t,t*.3);if(f&&(m===2&&f.p>.2||dung(f.y+(f.y-a)/m,t*.25)))co=[f,m]}
    if(!co)break;const[f,m]=co;for(let i=1;i<m;i++)L.push({y:Math.round(a+(f.y-a)*i/m),p:0});L.push(f);
    for(let y=f.y,u=(f.y-a)/m;L.length<40;){const g=best.rows.filter(v=>v.p>=.1&&Math.abs(v.y-y-u)<u*.28).sort((p,q)=>Math.abs(p.y-y-u)-Math.abs(q.y-y-u))[0];if(!g)break;L.push(g);y=g.y}}
  return{...best,rows:null,xm,X0,X1};
}
// Đọc một ảnh xám cỡ thật: các dải của thanh đường dẫn (đứng đầu) và từng dòng file
function doc(G,W,H){
  if(W<300||H<120)return null;const{g,w,h}=thu(G,W,H,W0),B=bang(g,w,h);if(!B)return null;const{X0,X1,xm,s}=B,z=W/w;
  const at=(y0,k)=>{const e=[];for(let d=-Math.round(s*.6);d<=s*.6;d++){let n=0,t=0;for(let x=X0;x<X1;x+=2){const y=Math.round(y0+d+k*(x-xm));if(y<0||y>=h)continue;t+=Math.min(60,Math.abs(g[y*w+x+1]-g[y*w+x-1]));n++}e.push(n?t/n:0)}return e};
  // Độ nghiêng thay đổi đều theo chiều dọc: lấy theo số đông các dòng, dòng ít chữ không tự lệch riêng
  const L=[B.bar,...B.list],ks=L.map(r=>{let b=null;for(let a=-10;a<=10;a++){const k=B.k+B.q*(r.y/h-.5)+a*.002,e=at(r.y,k);let v=0;for(let j=2;j<e.length;j++)v+=(e[j]-e[j-2])**2;if(!b||v>b.v)b={v,k}}return b.k});
  const sl=[];for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)sl.push((ks[j]-ks[i])/(L[j].y-L[i].y));
  const m=L.length>3?vị(sl,.5):L.length>1?(vị(ks.slice(1),.5)-ks[0])/(vị(L.slice(1).map(r=>r.y),.5)-L[0].y):0,k0=vị(ks.map((k,i)=>k-m*L[i].y),.5);
  const S=L.map(r=>{const k=k0+m*r.y,e=at(r.y,k),lo=Math.min(...e),hi=Math.max(...e),c=e.length>>1;let a=0,b=0;e.forEach((v,j)=>{const u=v-lo-(hi-lo)*.35;if(u>0&&Math.abs(j-c)<s*.5){a+=u*(j-c);b+=u}});
    const y=r.y+(b?a/b:0);return{v:dai(G,W,H,(y-k*xm)*z,k,s*z),y,k}}); // tâm dòng: trọng tâm phần nét
  return muc({S,W:S[0].v.length/HH,s,xm,w,h})}
// Một dòng nghiêng k, mép trái ở độ cao y, cao s: xoay thẳng, đưa về cao 24, trừ nền quanh đó (dòng đang chọn có nền xanh) rồi làm mờ nhẹ cho bớt vân màn hình
function dai(G,W,H,y,k,s){
  const f=s/RH,t=Math.atan(k),ct=Math.cos(t)*f,st=Math.sin(t)*f,n=Math.round(W/f),v=new Float32Array(n*HH),a=new Float32Array(n*HH);
  for(let Y=0;Y<HH;Y++)for(let X=0;X<n;X++){let q=0;for(const b of[.25,.75])for(const c of[.25,.75]){const u=X+c,r=Y+b-HH/2,sx=kẹp(u*ct-r*st-.5,0,W-1.001),sy=kẹp(u*st+r*ct+y-.5,0,H-1.001),i=sx|0,j=sy|0,p=sx-i,e=sy-j,o=j*W+i;q+=(G[o]*(1-p)+G[o+1]*p)*(1-e)+(G[o+W]*(1-p)+G[o+W+1]*p)*e}v[Y*n+X]=q/4}
  // Nền lấy ở hai vệt không có chữ, ngay trên và ngay dưới hàng chữ: hàng đang chọn hay vệt sáng tối của màn hình đều được trừ đi
  const T=new Float64Array(n+1);for(let X=0;X<n;X++){let q=0;for(let Y=0;Y<4;Y++)q+=v[(Y+PAD+1)*n+X]+v[(Y+HH-PAD-4)*n+X];T[X+1]=T[X]+q/8}
  for(let X=0;X<n;X++){const l=Math.max(0,X-3),r=Math.min(n,X+4),m=(T[r]-T[l])/(r-l);for(let Y=0;Y<HH;Y++)v[Y*n+X]-=m}
  const[g1,g0]=[.2369,.4970],g2=.0146; // làm mờ 0,7 điểm
  for(let Y=0;Y<HH;Y++)for(let X=2;X<n-2;X++){const o=Y*n+X;a[o]=g0*v[o]+g1*(v[o-1]+v[o+1])+g2*(v[o-2]+v[o+2])}
  v.fill(0);for(let Y=2;Y<HH-2;Y++)for(let X=0;X<n;X++){const o=Y*n+X;v[o]=g0*a[o]+g1*(a[o-n]+a[o+n])+g2*(a[o-2*n]+a[o+2*n])}
  return v}
const M=12,ST=6,YA=PAD+4,YB=PAD+RH-4; // chấm từng ô rộng 12, cách nhau 6, chỉ phần giữa dòng nơi có chữ
function net(v,W,x,y0,y1){let s=0,q=0,c=0;for(let y=y0;y<y1;y++)for(let i=0;i<M;i++){const p=v[y*W+x+i];s+=p;q+=p*p;c++}return Math.sqrt(Math.max(0,q/c-(s/c)**2))}
// Ô có chữ: nét đậm hơn hẳn khe trên và khe dưới (vân màn hình thì chạy qua cả khe) và không quá nhạt so với chữ trong cùng ảnh
function muc(D){const a=[];for(const s of D.S){s.o=[];for(let x=0;x+M<=D.W;x+=ST){const k=net(s.v,D.W,x,YA,YB),r=(net(s.v,D.W,x,3,9)+net(s.v,D.W,x,HH-9,HH-3))/2;if(k>=1.55*r){s.o.push([x,k]);if(x%M===0)a.push(k)}}}
  const K=vị(a,.6);for(const s of D.S){let l=0,r=D.W;for(const[x,k]of s.o)if(k>K*2.1){if(x<D.W*.25)l=x+M+18;else if(x>D.W*.72)r=Math.min(r,x-18)}s.r=r;s.o=s.o.filter(([x,k])=>k>=K*.5&&x>=l&&x+M<=r).map(o=>[o[0],o[1]/K])}return D}
const nua=(v,W)=>{const w=W>>1,o=new Float32Array(w*HH/2);for(let y=0;y<HH/2;y++)for(let x=0;x<w;x++){const p=2*y*W+2*x;o[y*w+x]=(v[p]+v[p+1]+v[p+W]+v[p+W+1])/4}return o};
// Các khung chữ rộng 24 (ở nửa cỡ) của một dải, đã trừ trung bình
const N=24,RA=PAD/2,RB=RA+RH/2;
function khung(s,W){return s.kh||=(()=>{const h=nua(s.v,W),w=W>>1,a=[];for(let x=0;x+N<=w;x+=N/2){let m=0,q=0;const p=new Float32Array(N*(RB-RA));let i=0;for(let y=RA;y<RB;y++)for(let c=0;c<N;c++){const t=h[y*w+x+c];p[i++]=t;m+=t;q+=t*t}m/=i;q=q-m*m*i;for(let j=0;j<i;j++)p[j]-=m;a.push({x,p,q,k:Math.sqrt(Math.max(0,q/i))})}return a})()}
// Bảng cộng dồn để tính nhanh trung bình và độ biến thiên của mọi khung trong dải B
function don(h,w){const t=[-1,0,1].map(d=>{const a=new Float64Array(w+1),b=new Float64Array(w+1);for(let x=0;x<w;x++){let s=0,q=0;for(let y=RA+d;y<RB+d;y++){const p=h[y*w+x];s+=p;q+=p*p}a[x+1]=a[x]+s;b[x+1]=b[x]+q}return[a,b]});return{h,w,t}}
// Khung k của A khớp nhất ở đâu trong B, tìm u từ f đến t
function tim(k,B,f,t,D=1){const{h,w}=B,n=N*(RB-RA);let bv=-2,bu=0;f=Math.max(0,f);t=Math.min(w-N,t);if(k.q<1)return[-2,0];
  for(let d=-D;d<=D;d++){const[a,b]=B.t[d+1];for(let u=f;u<=t;u++){const s=a[u+N]-a[u],q=b[u+N]-b[u]-s*s/n;if(q<1)continue;let c=0,i=0;for(let y=RA+d;y<RB+d;y++){const o=y*w+u;for(let x=0;x<N;x++)c+=k.p[i++]*h[o+x]}c/=Math.sqrt(k.q*q);if(c>bv){bv=c;bu=u}}}
  return[bv,bu]}
// Giải bình phương nhỏ nhất (tối đa 3 ẩn)
function giai(M_){const n=M_.length;for(let i=0;i<n;i++){let p=i;for(let j=i+1;j<n;j++)if(Math.abs(M_[j][i])>Math.abs(M_[p][i]))p=j;[M_[i],M_[p]]=[M_[p],M_[i]];if(Math.abs(M_[i][i])<1e-9)return null;for(let j=0;j<n;j++)if(j!==i){const m=M_[j][i]/M_[i][i];for(let k=i;k<=n;k++)M_[j][k]-=m*M_[i][k]}}return M_.map((r,i)=>r[n]/r[i])}
const xe=(F,x)=>(F.a+F.b*x)/(1+F.c*x),xi=(F,y)=>(y-F.a)/(F.b-F.c*y); // từ ảnh cũ sang ảnh mới và ngược lại (phối cảnh)
// Khớp hai thanh đường dẫn khi chưa biết gì: thử vài độ dãn, mọi vị trí
function khopThanh(A,WA,B,WB){
  const ks=khung(A,WA),th=vị(ks.map(k=>k.k),.8)*.35,big=ks.filter(k=>k.k>=th),P=[];
  const Bz=[.88,.94,1,1.06,1.12].map(z=>{const w=Math.floor(WB/z),v=new Float32Array(w*HH);for(let x=0;x<w;x++){const u=Math.min(WB-1.001,(x+.5)*z-.5),i=Math.max(0,u)|0,f=Math.max(0,u)-i;for(let y=0;y<HH;y++)v[y*w+x]=B.v[y*WB+i]*(1-f)+B.v[y*WB+i+1]*f}return{z,...don(nua(v,w),w>>1)}});
  for(const k of big){let t=[-2];for(const b of Bz){let r=tim(k,b,0,b.w,0);if(r[0]>.2)r=tim(k,b,r[1]-2,r[1]+2);if(r[0]>t[0])t=[r[0],r[1],b.z]}if(t[0]>.35)P.push([k.x*2+N,(t[1]*2+N)*t[2],t[0]])}
  if(P.length<3)return null;let F=null;
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const s=P[i],t=P[j];if(t[0]-s[0]<90)continue;const m=(t[1]-s[1])/(t[0]-s[0]);if(m<.8||m>1.25)continue;const c=s[1]-m*s[0];let v=0;for(const r of P){const e=Math.abs(c+m*r[0]-r[1]);if(e<9)v+=r[2]*(1-e/10)}if(!F||v>F.v)F={a:c,b:m,c:0,v}}
  if(!F)return null;
  for(const tol of[14,9,6,4]){const I=P.filter(r=>Math.abs(xe(F,r[0])-r[1])<tol);if(I.length<3)return null;const n=I.length<6?2:3,c0=n===2?F.c:0,Q=Array.from({length:n},()=>new Float64Array(n+1));
    for(const r of I){const x=r[0]/100,y=r[1]/100,w=r[2],v=n===3?[1,x,-x*y]:[1,x],t=n===3?y:y*(1+c0*r[0]);for(let i=0;i<n;i++){for(let j=0;j<n;j++)Q[i][j]+=w*v[i]*v[j];Q[i][n]+=w*v[i]*t}}
    if(n===3)Q[2][2]+=I.length*.02;const g=giai(Q);if(!g)return null;const G={a:g[0]*100,b:g[1],c:n===3?g[2]/100:c0},d=x=>(G.b-G.a*G.c)/(1+G.c*x)**2;if(d(WA/2)<.7||d(WA/2)>1.4||Math.abs(G.c)*WA>.35)break;F=G}
  const I=P.filter(r=>Math.abs(xe(F,r[0])-r[1])<4);return{a:F.a,b:F.b,c:F.c,v:I.reduce((s,r)=>s+r[2],0)/big.length}}
// Kéo dải của ảnh mới về đúng tọa độ ngang của ảnh cũ, phóng gấp đôi hai chiều (điểm chẵn trùng điểm của ảnh cũ). l, r: phần nằm trong ảnh mới
function keo(s,W,F,WA){const w=WA*2,q=new Float32Array(w*HH),v=new Float32Array(w*HH*2);let l=w,r=0;
  for(let x=0;x<w;x++){const u=xe(F,(x+1)/2)-.5;if(u<1||u>W-2.001)continue;l=Math.min(l,x);r=x;const i=u|0,f=u-i,f2=f*f,f3=f2*f,a=(-f3+2*f2-f)/2,b=(3*f3-5*f2+2)/2,c=(-3*f3+4*f2+f)/2,d=(f3-f2)/2;for(let y=0,o=i;y<HH;y++,o+=W)q[y*w+x]=a*s.v[o-1]+b*s.v[o]+c*s.v[o+1]+d*s.v[o+2]}
  for(let y=0;y<HH;y++){const o=y*w,e=2*o;for(let x=0;x<w;x++)v[e+x]=q[o+x];if(y>0&&y<HH-2)for(let x=0;x<w;x++)v[e+w+x]=(9*(q[o+x]+q[o+w+x])-q[o-w+x]-q[o+2*w+x])/16}
  const g=new Float32Array(WA*HH);for(let y=0;y<HH;y++)for(let x=0;x<WA;x++)g[y*WA+x]=q[y*w+2*x];return{v,w,l,r,b:don(nua(g,WA),WA>>1)}}
const lech=(d,x)=>d[0]+d[1]*x+d[2]*x*x; // phần lệch còn lại, x tính theo nghìn điểm
// Khớp thô một dòng cũ với một dòng mới: độ lệch d(x) quanh dự đoán p, và điểm giống nhau v
function tho(A,WA,T,lo,hi,p,r=18){
  const ks=khung(A,WA).filter(k=>k.x*2>=lo&&(k.x+N)*2<=hi),th=vị(ks.map(k=>k.k),.8)*.35,big=ks.filter(k=>k.k>=th),P=[];if(big.length<3)return null;
  for(const k of big){const c=k.x+Math.round(lech(p,(k.x*2+N)/1000)/2),t=tim(k,T.b,c-r,c+r);if(t[0]>.35)P.push([(k.x*2+N)/1000,(t[1]-k.x)*2,t[0]])}
  if(P.length<3)return null;let F=null;
  for(let i=0;i<P.length;i++)for(let j=i+1;j<P.length;j++){const s=P[i],t=P[j];if(t[0]-s[0]<.09)continue;const m=(t[1]-s[1])/(t[0]-s[0]);if(Math.abs(m-p[1])>80)continue;const c=s[1]-m*s[0];let v=0;for(const q of P){const e=Math.abs(c+m*q[0]-q[1]);if(e<9)v+=q[2]*(1-e/10)}if(!F||v>F.v)F={v,d:[c,m,0]}}
  if(!F)return null;let d=F.d;
  for(const tol of[8,5,4]){const I=P.filter(q=>Math.abs(lech(d,q[0])-q[1])<tol);if(I.length<3)return null;const n=I.length<9||I.at(-1)[0]-I[0][0]<.35?2:3,Q=Array.from({length:n},()=>new Float64Array(n+1));
    for(const q of I){const v=[1,q[0],q[0]*q[0]];for(let i=0;i<n;i++){for(let j=0;j<n;j++)Q[i][j]+=q[2]*v[i]*v[j];Q[i][n]+=q[2]*v[i]*q[1]}}if(n===3)Q[2][2]+=I.length*2e-4;const g=giai(Q);if(!g)return null;d=[g[0],g[1],n===3?g[2]:0]}
  const I=P.filter(q=>Math.abs(lech(d,q[0])-q[1])<4);return{d,v:I.reduce((s,q)=>s+q[2],0)/big.length,n:I.length}}
// Chấm kỹ: từng ô nhỏ của dòng cũ giống chỗ tương ứng của dòng mới đến đâu (-1..1)
function ky(A,WA,T,lo,hi,d){
  const o=A.o.filter(([x])=>x>=lo&&x+M<=hi),n=M*(YB-YA),{v,w}=T;if(o.length<6)return null;
  const P=o.map(([x,e])=>{const p=new Float32Array(n);let m=0,q=0,i=0;for(let y=YA;y<YB;y++)for(let c=0;c<M;c++){const t=A.v[y*WA+x+c];p[i++]=t;m+=t;q+=t*t}m/=n;for(i=0;i<n;i++)p[i]-=m;return{x,p,e,q:q-m*m*n}});
  const cham=(k,u,dy)=>{if(u<T.l||u+2*M>T.r)return-2;let s=0,q=0,c=0,i=0;for(let y=2*YA+dy;y<2*YB+dy;y+=2){let e=y*w+u;for(let x=0;x<M;x++,e+=2){const b=v[e];s+=b;q+=b*b;c+=k.p[i++]*b}}q-=s*s/n;return q<1||k.q<1?0:c/Math.sqrt(k.q*q)};
  // lệch chung của cả dòng, rồi mỗi ô được xê dịch thêm chút ít
  let g=[-9,0,0];const it=P.filter((_,i)=>i%4===0),at=k=>Math.round(2*(k.x+lech(d,(k.x+M/2)/1000)));for(let dy=-6;dy<=6;dy+=2)for(let dx=-8;dx<=8;dx+=2){let s=0,c=0;for(const k of it){const t=cham(k,at(k)+dx,dy);if(t>-2){s+=t;c++}}if(c&&s/c>g[0])g=[s/c,dx,dy]}
  const r=[];for(const k of P){const c=at(k)+g[1];let t=-2,bx=0,by=0;const thu_=(dx,dy)=>{const e=cham(k,c+dx,g[2]+dy);if(e>t){t=e;bx=dx;by=dy}};for(const dy of[-2,0,2])for(const dx of[-4,-2,0,2,4])thu_(dx,dy);const cx=bx,cy=by;for(const dy of[-1,0,1])for(const dx of[-1,0,1])if(dx||dy)thu_(cx+dx,cy+dy);if(t>-2)r.push([k.x,t,k.e])}
  return{r,of:P.length,tb:r.length?r.reduce((s,q)=>s+q[1],0)/r.length:0}}
// Thanh đường dẫn phải soi kỹ hơn: hai thư mục có thể chỉ khác nhau một chữ số của ngày. Dóng thanh mới trùng khít lên thanh cũ,
// rồi đo phần còn lệch nhau trong từng cửa sổ rộng 9 điểm (cỡ một chữ số), so với độ đậm của chữ quanh đó. Trả về chỗ lệch nhiều nhất.
function soi(A,WA,T,lo,hi){
  const n=30,{v,w}=T,P=[];lo=Math.max(0,Math.ceil(lo));hi=Math.min(WA,hi);
  for(let x=lo;x+n<=hi;x+=6){let m=0,q=0,c=0;for(let y=YA;y<YB;y++)for(let i=0;i<n;i++){const p=A.v[y*WA+x+i];m+=p;q+=p*p;c++}m/=c;q-=m*m*c;if(q<c*4)continue;
    const thu_=(dx,dy)=>{const u=2*x+dx;if(u<T.l||u+2*n>T.r)return-2;let s=0,ss=0,k=0;for(let y=YA;y<YB;y++){let e=(2*y+dy)*w+u,o=y*WA+x;for(let i=0;i<n;i++,e+=2){const t=v[e];s+=t;ss+=t*t;k+=(A.v[o+i]-m)*t}}ss-=s*s/c;return ss<1?0:k/Math.sqrt(q*ss)};
    let b=[-2,0,0];for(let dy=-6;dy<=6;dy+=2)for(let dx=-8;dx<=8;dx+=2){const t=thu_(dx,dy);if(t>b[0])b=[t,dx,dy]}const[,cx,cy]=b;for(let dy=-1;dy<=1;dy++)for(let dx=-1;dx<=1;dx++)if(dx||dy){const t=thu_(cx+dx,cy+dy);if(t>b[0])b=[t,cx+dx,cy+dy]}
    if(b[0]>.5)P.push([x+n/2,b[1],b[2]])}
  if(P.length<4)return null;
  const Q=P.map(([x])=>{const g=P.filter(q=>Math.abs(q[0]-x)<=24),f=i=>{const a=g.map(q=>q[i]),t=a.reduce((s,q)=>s+q,0)/a.length,m=vị(a,.5);return Math.abs(t-m)>1.5?m:t};return[x,f(1),f(2)]}); // độ lệch mượt theo chiều ngang
  const h=YB-YA,b=new Float32Array(WA*h),ok=new Uint8Array(WA);let k=0;
  for(let x=lo;x<hi;x++){while(k+2<Q.length&&Q[k+1][0]<x)k++;const p=Q[k],q=Q[k+1],f=kẹp((x-p[0])/(q[0]-p[0]),0,1),u=2*x+p[1]*(1-f)+q[1]*f,dy=p[2]*(1-f)+q[2]*f,i=Math.floor(u),g=u-i;if(i<T.l||i+1>T.r)continue;ok[x]=1;
    for(let y=0;y<h;y++){const yy=2*(y+YA)+dy,j=Math.floor(yy),e=yy-j,o=j*w+i;b[y*WA+x]=(v[o]*(1-g)+v[o+1]*g)*(1-e)+(v[o+w]*(1-g)+v[o+w+1]*g)*e}}
  const cot=f=>{const c=new Float64Array(WA+1);for(let x=0;x<WA;x++){let t=0;for(let y=0;y<h;y++)t+=f((y+YA)*WA+x,y*WA+x);c[x+1]=c[x]+t}return c};
  const a=A.v,sa=cot(i=>a[i]),qa=cot(i=>a[i]*a[i]),sb=cot((_,j)=>b[j]),qb=cot((_,j)=>b[j]*b[j]),ab=cot((i,j)=>a[i]*b[j]),co=new Float64Array(WA+1);for(let x=0;x<WA;x++)co[x+1]=co[x]+ok[x];
  const K=[];for(let x=lo;x+M<=hi;x+=M){const m=sa[x+M]-sa[x];K.push((qa[x+M]-qa[x]-m*m/(M*h))/(M*h))}const nen=vị(K,.8)*.25,z=9,V=30,N_=V*h;let r=[0,0];const tat=[];
  for(let x=lo;x+V<=hi;x+=2){const e=x+V;if(co[e]-co[x]<V)continue;const ma=sa[e]-sa[x],mb=sb[e]-sb[x],va=qa[e]-qa[x]-ma*ma/N_,vb=qb[e]-qb[x]-mb*mb/N_;if(va/N_<nen||vb<1)continue;
    const g=(ab[e]-ab[x]-ma*mb/N_)/va,c=(mb-g*ma)/N_,l=x+(V-z>>1)+1,t=l+z; // thanh mới ≈ g·thanh cũ + c
    const d=qb[t]-qb[l]+g*g*(qa[t]-qa[l])+c*c*z*h-2*g*(ab[t]-ab[l])-2*c*(sb[t]-sb[l])+2*g*c*(sa[t]-sa[l]),u=d/(z*h)/(vb/N_);tat.push(u);if(u>r[0])r=[u,l+z/2]}
  return[...r,vị(tat,.5),vị(tat,.8),vị(tat,.9)]}
// Đoạn chữ của đường dẫn trong thanh. Bên phải: các chữ cách nhau dưới 60 điểm, nút làm mới và ô tìm kiếm ở xa hơn thì bỏ qua. Bên trái: bắt đầu từ
// cụm chữ dài đầu tiên, bỏ các nút mũi tên (nút mờ hay hiện khác nhau giữa hai ảnh).
// het: thấy được chỗ đường dẫn kết thúc (sau nó còn khoảng trống), không bị mép ảnh cắt ngang
function duongDan(s,W){const nhom=(a,d)=>a.reduce((g,x)=>{const q=g.at(-1);q&&x-q.at(-1)<=d?q.push(x):g.push([x]);return g},[]),b=nhom(s.o.map(c=>c[0]),60+M).sort((p,q)=>q.length-p.length)[0];if(!b)return null;
  const l=nhom(b,18).find(q=>q.at(-1)-q[0]>=48),r=b.at(-1)+M;return l?{l:l[0],r,het:r+14<=(s.r??W)}:null}
// Chỗ kém hơn mức ref mà các dòng khác đạt được ở cùng vị trí, chia theo độ nhiễu n = 1 - ref: ảnh nét thì lệch một ít đã là khác,
// ảnh nhiều vân thì phải lệch nhiều. Nét mảnh như dấu gạch ngang được tính nhẹ vì hay mất khi chụp.
const kem=(r,ref,c)=>r.map(([x,t,e])=>{const m=kẹp(ref(x),.6,.985),n=1.02-m;return[x,Math.min(1,e*e)*Math.min(1.2,Math.max(0,m-c*n-t)/Math.sqrt(n))]});
const tong=(r,ref)=>kem(r,ref,.8).reduce((s,q)=>s+q[1],0);
// File bị ghi đè hay bị thay thì chỗ khác nằm gọn ở cột giờ, cột dung lượng hoặc phần size: cộng hai cửa sổ rộng 48 điểm kém nhất của dòng
function khac(r,ref){const d=kem(r,ref,.7);let v=d.map(([x])=>[x,d.reduce((s,[y,z])=>y>=x&&y<x+48?s+z:s,0)]),s=0;for(let i=0;i<2&&v.length;i++){const b=v.reduce((p,q)=>q[1]>p[1]?q:p);s+=b[1];v=v.filter(q=>Math.abs(q[0]-b[0])>=48)}return s}
const NG=.87,NT=2.4,NS=.72; // mức chấp nhận cho mỗi dòng file, cho cả thanh đường dẫn, và cho chỗ lệch nhất của thanh
// So ảnh cũ A với ảnh mới B. x0: mép trái danh sách file trong ảnh mới, tính theo phần bề rộng ảnh (0..1).
// Trả về kq: 'thay' (cùng thư mục, còn nguyên mọi file cũ), 'thumuc' (khác thư mục), 'thieu' (có dòng cũ không thấy hoặc đã đổi, nằm trong mat), 'mo' (không so được)
function so(A,B,x0){
  if(!A||!B)return{kq:'mo'};const F=khopThanh(A.S[0],A.W,B.S[0],B.W);if(!F||F.v<.25)return{kq:'thumuc',F};
  const pa=duongDan(A.S[0],A.W),pb=duongDan(B.S[0],B.W);if(!pa||!pb)return{kq:'mo',F};
  const T0=keo(B.S[0],B.W,F,A.W),G={a:-F.a/F.b,b:1/F.b,c:-F.c/F.b},O=[0,0,0],xuoi=ky(A.S[0],A.W,T0,pa.l,pa.r,O),nguoc=ky(B.S[0],B.W,keo(A.S[0],A.W,G,B.W),pb.l,pb.r,O);if(!xuoi||!nguoc)return{kq:'mo',F};
  const muc_=vị([...xuoi.r,...nguoc.r].map(q=>q[1]),.3),thanh=[xuoi,nguoc].map(k=>tong(k.r,()=>muc_)),du=[xuoi,nguoc].map(k=>k.r.length/k.of),ld=soi(A.S[0],A.W,T0,pa.l-12,pa.r+12),R={F,thanh,du,muc:muc_,ld,het:[pa.het,pb.het]};
  if(Math.max(...thanh)>NT||muc_<.6||!ld||ld[0]>NS||(ld[0]>.25&&ld[0]>ld[3]*4.2))return{kq:'thumuc',...R};
  // cuối đường dẫn phải nhìn thấy được ở cả hai ảnh, và mọi chữ đều phải có trong khung của ảnh kia (riêng đầu bên trái được phép bị cắt)
  if(!pa.het||!pb.het||Math.min(...du)<.7||xe(F,pa.r)>B.W-20||xi(F,pb.r)>A.W-20)return{kq:'mo',...R};
  const lo=Math.max(0,xi(F,x0*B.W)),T=B.S.map((s,j)=>j?keo(s,B.W,F,A.W):T0),nA=A.S.length-1,nB=B.S.length-1,K=[],ky_=new Set();let p=null,pj=0,doc_=0,j0=0;
  // Xét dòng cũ i với các dòng mới js. gan: chỉ dò quanh chỗ dự đoán; ky6: chấm kỹ tối đa mấy dòng gần giống nhất
  const xet=(i,js,gan,ky6=6)=>{let c=[];for(const[r,g]of gan&&p?[[10,p]]:p?[[10,p],[32,p],[60,O]]:[[32,O],[60,O]]){c=js.flatMap(j=>{const t=tho(A.S[i],A.W,T[j],lo,A.W,g===O?O:[g[0]+doc_*(j-pj),g[1],g[2]],r);return t?[{i,j,...t}]:[]}).sort((x,y)=>y.v-x.v);if(c[0]?.v>=.55)break}
    // Chụp chéo thì các dòng lệch ngang dần theo thứ tự: đo độ lệch mỗi dòng một lần để đoán đúng chỗ cho mọi dòng
    const g=c.filter(q=>q.v>=.6);if(!doc_&&g.length>2){const s=[];for(const a of g)for(const b of g)if(b.j>a.j)s.push((lech(b.d,.5)-lech(a.d,.5))/(b.j-a.j));doc_=vị(s,.5)}
    let b=null;
    for(const q of c.filter((q,n)=>n<2||n<ky6&&q.v>c[0].v-(ky6>6?.2:.05)||q.j===j0+1)){const k=ky(A.S[i],A.W,T[q.j],lo,A.W,q.d);if(k){const e={...q,...k};K.push(e);if(!b||e.tb>b.tb)b=e}}if(b&&b.v>=.55){p=b.d;pj=b.j}return b},het=Array.from({length:nB},(_,j)=>j+1);
  const xetHet=i=>{ky_.add(i);return xet(i,het)};
  // Thường thì các dòng giữ nguyên thứ tự: thử hai dòng kế tiếp trước, khớp rõ thì khỏi xét các dòng khác
  const co=[];for(let i=1;i<=nA;i++){const g=[j0+1,j0+2].filter(j=>j<=nB),m=co.length?vị(co,.3):muc_;let b=g.length?xet(i,g,true):null;if(!b||khac(b.r,()=>m)>NG*.7||b.r.length<b.of*.9)b=xetHet(i)||b;if(b){j0=b.j;co.push(...b.r.map(q=>q[1]))}}
  // Mỗi dòng mới chỉ nhận một dòng cũ, cặp giống nhất được chọn trước
  const chot=()=>{K.sort((x,y)=>y.tb-x.tb);const cu={},moi={};for(const q of K)if(!cu[q.i]&&!moi[q.j])cu[q.i]=moi[q.j]=q;
    const ref=i=>{const m={};for(const k in cu)if(+k!==i)for(const[x,t,e]of cu[k].r)if(e>.7)(m[Math.round(x/12)]||=[]).push(t);return x=>{const g=Math.round(x/12),a=[...(m[g-1]||[]),...(m[g]||[]),...(m[g+1]||[])];return a.length>=5?vị(a,.3):muc_}};
    return Array.from({length:nA},(_,n)=>{const q=cu[n+1];return q?{j:q.j,k:khac(q.r,ref(n+1)),tb:q.tb,du:q.r.length/q.of}:{j:0,k:9,tb:0,du:0}})},hong=q=>q.k>NG||q.du<.7;
  let D=chot();const lai=D.flatMap((q,i)=>hong(q)&&!ky_.has(i+1)?[i+1]:[]);if(lai.length){for(const i of lai){j0=D[i-1].j-1;xetHet(i)}D=chot()}
  // Còn dòng chưa ổn (thường do danh sách bị sắp xếp lại, nhiều tên na ná nhau): chấm kỹ với mọi dòng mới rồi xếp cặp lại
  if(nB>6&&D.some(hong)){D.forEach((q,i)=>{if(hong(q))xet(i+1,het,false,40)});D=chot()}
  const mat=D.flatMap((q,i)=>hong(q)?[i+1]:[]);return{kq:mat.length?'thieu':'thay',mat,D,...R}}
const DC={so,soi,duongDan,khac,kem,tong,muc,thu,bang,doc,dai,khopThanh,keo,tho,ky,xe,xi,lech,khung,RH,PAD,HH,M,ST};
if(typeof module!=='undefined'){module.exports=DC;return}
// Phần tính nặng chạy trong luồng riêng để trang không khựng. kho: các ảnh đã đọc, theo mã ảnh.
const lam=(kho,viec,a)=>{if(viec==='doc'){const d=kho[a[0]]=doc(a[1],a[2],a[3]);return d&&{dong:d.S.length-1}}const r=so(kho[a[0]],kho[a[1]],a[2]);return{kq:r.kq,mat:r.mat||[],v:r.F?.v||0}};
if(typeof window==='undefined'){const kho={};onmessage=({data:{n,viec,a}})=>{let r=null;try{r=lam(kho,viec,a)}catch(e){console.error(e)}postMessage({n,r})};return}
const NGUON=document.currentScript.src;let w=null,hong=false,n=0,luot=0,cho=new Map,anh={},kq={},kho={},goc={};
const bo=()=>{luot++;w?.terminate();w=null;for(const f of cho.values())f();cho.clear();anh={};kq={};kho={}},nghi=()=>{bo();goc={}}; // việc đang dở trả về undefined
const goi=(viec,a,tr)=>{ // luồng riêng hỏng thì tính ngay trong trang
  if(!hong&&!w)try{w=new Worker(NGUON);w.onmessage=({data:q})=>{const f=cho.get(q.n);cho.delete(q.n);f?.(q.r)};w.onerror=e=>{console.warn('đối chiếu',e.message);hong=true;bo()}}catch(e){console.warn('đối chiếu',e.message);hong=true}
  if(hong)return new Promise(ok=>setTimeout(()=>{let r=null;try{r=lam(kho,viec,a)}catch(e){console.error(e)}ok(r)},30));
  return new Promise(ok=>{cho.set(++n,ok);w.postMessage({n,viec,a},tr)})};
async function xam(src){const m=new Image;m.src=src;await m.decode();const W=m.naturalWidth,H=m.naturalHeight,c=document.createElement('canvas');c.width=W;c.height=H;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(m,0,0);
  const d=x.getImageData(0,0,W,H).data,g=new Uint8Array(W*H);for(let i=0,j=0;i<g.length;i++,j+=4)g[i]=(d[j]*299+d[j+1]*587+d[j+2]*114)/1000;c.width=c.height=0;return[g,W,H]}
// xem: đọc trước một ảnh (mã ảnh, data URL). so: ảnh cũ có được ảnh mới thay không, x0 là mép trái danh sách file trong ảnh mới (0..1).
// Kết quả {kq, mat, loi}: kq là 'thay', 'thieu' (mat: các dòng của ảnh cũ không thấy hoặc đã đổi), 'thumuc' hoặc 'mo' (không so được). loi: bị dừng giữa chừng.
const xem=(ma,src)=>{const l=luot;goc[ma]||=src;return anh[ma]||=!goc[ma]?Promise.resolve():xam(goc[ma]).then(([g,W,H])=>l===luot?goi('doc',[ma,g,W,H],[g.buffer]):undefined).catch(e=>{console.error(e);return null})};
const cap=async(cu,moi,x0)=>{const[a,b]=await Promise.all([xem(cu),xem(moi)]);return a&&b?goi('so',[cu,moi,x0]):a===undefined||b===undefined?undefined:null};
const so_=async(cu,moi,x0)=>{let r=await cap(cu,moi,x0);if(r===undefined&&hong)r=await cap(cu,moi,x0);return r||{kq:'mo',mat:[],loi:r===undefined}};
window.DoiChieu={xem,nghi,so:(cu,moi,x0)=>kq[cu+'>'+moi]||=so_(cu,moi,x0)};
})();
