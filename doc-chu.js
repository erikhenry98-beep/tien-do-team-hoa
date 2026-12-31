// Đọc chữ trong ảnh ngay trên máy người dùng (Tesseract, tiếng Việt). Ảnh không được gửi đi đâu.
// Ưu tiên dòng đang được tô sáng trên màn hình máy tính, và chỉ lấy tên file, bỏ ngày giờ.
{
const DIR=new URL('lib/ocr/',document.currentScript.src).href;
let worker=null,progress=()=>{},queue=Promise.resolve();
const load=()=>worker||=(async()=>{
  if(!window.Tesseract)await new Promise((ok,no)=>{const e=document.createElement('script');e.src=DIR+'tesseract.min.js';e.onload=ok;e.onerror=()=>{e.remove();no(Error('load'))};document.head.append(e)});
  return Tesseract.createWorker('vie',1,{workerPath:DIR+'worker.min.js',corePath:DIR.slice(0,-1),langPath:DIR.slice(0,-1),workerBlobURL:false,
    logger:m=>{if(m.status==='recognizing text')progress(m.progress)},errorHandler:e=>console.warn(e)});
})().catch(e=>{worker=null;throw e});

// Tìm các dải ngang được tô sáng (dòng đang chọn). g: ảnh xám w*h. Trả về dải {x0,x1,y,k,h}: tâm dải tại x là y+k*x.
function findBands(g,w,h,tall=.055){ // tall: dải cao nhất được xét, theo chiều cao ảnh
  const S=40,sw=w/S,med=[],hist=new Uint16Array(256);
  for(let s=0;s<S;s++){const a=Math.floor(s*sw),b=Math.floor((s+1)*sw),n=b-a,m=new Float32Array(h);
    for(let y=0;y<h;y++){hist.fill(0);const o=y*w;for(let x=a;x<b;x++)hist[g[o+x]]++;let c=0,v=0;while((c+=hist[v])<=n/2)v++;m[y]=v}
    // làm mượt dọc 3 điểm để bớt vân màn hình
    const q=new Float32Array(h);for(let y=1;y<h-1;y++)q[y]=(m[y-1]+m[y]+m[y+1])/3;q[0]=m[0];q[h-1]=m[h-1];med.push(q)}
  const lo=Math.max(8,Math.round(h*.006)),hi=Math.round(h*tall),segs=[];
  for(let s=0;s<S;s++){const m=med[s],d=new Float32Array(h);
    for(let y=4;y<h-4;y++)d[y]=(m[y+1]+m[y+2]+m[y+3]-m[y-1]-m[y-2]-m[y-3])/3;
    const pk=[];for(let y=5;y<h-5;y++){const a=Math.abs(d[y]);if(a>7&&a>=Math.abs(d[y-1])&&a>Math.abs(d[y+1])&&a>=Math.abs(d[y-2])&&a>Math.abs(d[y+2]))pk.push(y)}
    for(let i=0;i<pk.length;i++)for(let j=i+1;j<pk.length&&pk[j]-pk[i]<=hi;j++){const a=pk[i],b=pk[j],H=b-a;if(H<lo||d[a]*d[b]>=0)continue;
      const up=m[a-4],dn=m[Math.min(h-1,b+4)],r=Array.from(m.subarray(a+2,b-1)).sort((x,y)=>x-y),c=r[r.length>>1],sg=Math.sign(d[a]);
      const k=Math.min(sg*(c-up),sg*(c-dn));if(k<9||Math.abs(up-dn)>k*1.6)continue;
      segs.push({s,a,b,k,sg})}}
  // nối các đoạn cạnh nhau thành dải dài
  segs.sort((p,q)=>p.s-q.s);const out=[];
  for(const z of segs){z.n=1;z.p=null;z.t=z.k;for(const q of segs){if(q.s>=z.s)break;if(z.s-q.s>3||q.sg!==z.sg)continue;const g_=z.s-q.s,H=q.b-q.a,H2=z.b-z.a;
    if(Math.abs((z.a+z.b)-(q.a+q.b))/2<=2+g_*sw*.09&&Math.abs(H-H2)<=Math.max(3,H*.3)){const t=q.t+z.k;if(t>z.t){z.t=t;z.p=q;z.n=q.n+1}}}}
  const used=new Set;
  for(const z of [...segs].sort((p,q)=>q.t-p.t)){if(used.has(z))continue;const c=[];let bad=false;for(let q=z;q;q=q.p){if(used.has(q)){bad=true;break}c.push(q)}c.forEach(q=>used.add(q));if(bad||c.length<6)continue;
    const X=c.map(q=>(q.s+.5)*sw),Y=c.map(q=>(q.a+q.b)/2),mx=X.reduce((a,b)=>a+b)/X.length,my=Y.reduce((a,b)=>a+b)/Y.length;
    const k=X.reduce((a,x,i)=>a+(x-mx)*(Y[i]-my),0)/X.reduce((a,x)=>a+(x-mx)**2,0),hs=c.map(q=>q.b-q.a).sort((a,b)=>a-b),H=hs[hs.length>>1];
    const x0=Math.max(0,Math.min(...c.map(q=>q.s))*sw-sw),x1=Math.min(w,Math.max(...c.map(q=>q.s))*sw+2*sw),y=my-k*mx;
    // tỉ lệ điểm khác nền trong dải: dải có chữ thì khoảng 4% đến 50%
    let t=0,n=0;for(const q of c){const a=Math.floor(q.s*sw),b=Math.floor((q.s+1)*sw);for(let yy=q.a+3;yy<q.b-2;yy++){const v=med[q.s][yy];for(let x=a;x<b;x++){n++;if(Math.abs(g[yy*w+x]-v)>26)t++}}}
    out.push({x0,x1,y,k,h:H,score:z.t,n:c.length,ink:t/n,sg:z.sg})}
  return out;
}

const canvas=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingQuality='high';return[c,x]};
const W0=1000; // dò dải trên ảnh thu về rộng 1000px
function gray(img,w){
  const h=Math.round(img.height*w/img.width);let src=img;
  while(src.width>w*2){const[c,x]=canvas(src.width/2,src.height/2);x.drawImage(src,0,0,c.width,c.height);src=c}
  const[c,x]=canvas(w,h);x.drawImage(src,0,0,w,h);const d=x.getImageData(0,0,w,h).data,g=new Uint8Array(w*h);
  for(let i=0;i<g.length;i++)g[i]=(d[i*4]*299+d[i*4+1]*587+d[i*4+2]*114)/1000;return{g,w,h};
}
// Cắt một dải nghiêng, xoay thẳng, đưa về chữ đen trên nền sáng, cao t điểm ảnh.
function strip(img,b,t){
  const z=img.width/W0,a=Math.atan(b.k),pad=.12,H=b.h*z*(1+2*pad),L=(b.x1-b.x0)*z/Math.cos(a),xm=(b.x0+b.x1)/2,cx=xm*z,cy=(b.y+b.k*xm)*z;
  const s2=t*2/H,[c2,x2]=canvas(L*s2,t*2);x2.translate(c2.width/2,t);x2.scale(s2,s2);x2.rotate(-a);x2.drawImage(img,-cx,-cy);
  const[c1,x1]=canvas(c2.width/2,t);x1.drawImage(c2,0,0,c1.width,t);
  const d=x1.getImageData(0,0,c1.width,t),p=d.data,n=c1.width*t,h=new Uint32Array(256),v=new Uint8Array(n);
  // chỉ đếm phần giữa dải, để dòng bên cạnh và mép màn hình không làm lệch màu nền
  const W=c1.width,ya=t*.22*W,yb=t*.78*W;let m=0;
  for(let i=0;i<n;i++){v[i]=(p[i*4]*299+p[i*4+1]*587+p[i*4+2]*114)/1000;if(i>=ya&&i<yb){h[v[i]]++;m++}}
  const at=q=>{let c=0,k=0;while((c+=h[k])<m*q&&k<255)k++;return k},lo=at(.01),hi=at(.99),md=at(.5),inv=b.inv??at(.96)-md>md-at(.04),sp=Math.max(12,inv?hi-md:md-lo);
  for(let i=0;i<n;i++){const g=Math.max(0,Math.min(255,250-(inv?v[i]-md:md-v[i])*250/sp));p[i*4]=p[i*4+1]=p[i*4+2]=g}
  x1.putImageData(d,0,0);const bg=250;
  const[c,x]=canvas(c1.width+24,t+24);x.fillStyle=`rgb(${bg},${bg},${bg})`;x.fillRect(0,0,c.width,c.height);x.drawImage(c1,12,12);c.inv=inv;return c;
}
const DATE=/^\W?\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}/,letters=t=>(t.match(/[\p{L}\p{N}]/gu)||[]).length;
const UI=/^\W*(name|date( modified)?|modified|type|size|organi[sz]e|open|new|select( all| none)?|invert selection|file folder|folder|copy to|move to|delete|rename|properties|history|edit|easy access|new item|new folder|search.*|tên|ngày sửa đổi|loại|kích thước)\W*$/i;
// Chia một dòng thành các cột theo khoảng trống lớn, bỏ ngày giờ, tiêu đề cột và ký hiệu đọc nhầm từ biểu tượng.
function clean(words,H){
  const cols=[[]];words.forEach((w,i)=>{const q=words[i-1];if(q&&w.bbox.x0-q.bbox.x1>H*1.3)cols.push([]);cols.at(-1).push(w)});
  const out=[];
  for(let c of cols){
    const d=c.findIndex(w=>DATE.test(w.text));const cut=d>0||(d===0&&c.length>1);if(d>=0&&(d>0||cols.length>1||/^\d{1,2}:\d\d/.test(c[1]?.text||'')))c=c.slice(0,d);
    while(c.length>1&&(!letters(c[0].text)||(c[0].text.length<=3&&c[0].confidence<70)))c=c.slice(1);
    while(c.length>1&&!letters(c.at(-1).text))c=c.slice(0,-1);
    const raw=c.map(w=>w.text).join(' '),text=(EXT.test(raw)?c.map((w,i)=>(i?w.und?'_':' ':'')+w.text).join(''):raw).replace(/^[^\p{L}\p{N}(\[]+|[\s|_~.,;:'"-]+$/gu,'').replace(/\s+/g,' ').trim();
    if(letters(text)<2||UI.test(text)||/^(\d{1,2}:\d\d|file fol)/i.test(text))continue;
    const n=c.reduce((a,w)=>a+w.text.length,0);out.push({text,words:c,c:c.reduce((a,w)=>a+w.confidence*w.text.length,0)/n,h:H,cut});
  }
  return out;
}
const linesOf=d=>(d.blocks||[]).flatMap(b=>b.paragraphs.flatMap(q=>q.lines));
async function ocr(c,psm){const w=await load();await w.setParameters({tessedit_pageseg_mode:psm});return linesOf((await w.recognize(c,psm==='3'?{rotateAuto:true}:{},{blocks:true})).data)}
// "28/12/2026 11:51 SA" trong một dòng chữ; ngày hoặc giờ vô lý thì bỏ, thà thiếu còn hơn sai.
// Dấu hai chấm nhỏ nên hay mất ("108CH") hoặc thành ký tự khác ("1/08CH"). Bốn số liền ("1116") có thể là 11:16 hay 1:16 nên không nhận.
function whenOf(t){
  const m=/(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})(.*)/.exec(t);if(!m)return'';
  const[,d,mo,y,rest]=m;if(+d<1||+mo<1||+d>31||+mo>31||(+d>12&&+mo>12)||y<2000||y>2099)return'';
  const q=/^[^\d]{0,3}(?:(\d{1,2})\s?[:.;\/]\s?|(\d)(?=\d\d(?!\d)))(\d{2})(?!\d)[\s.,:]*(SA\b|CH\b|AM\b|PM\b|C[\p{L}|!1]?(?![\p{L}\d]))?/iu.exec(rest),h=q&&(q[1]||q[2]);
  return`${d}/${mo}/${y}`+(q&&+h<24&&+q[3]<60?` ${h}:${q[3]}${q[4]?' '+(/^(SA|AM|PM)/i.test(q[4])?q[4].toUpperCase():'CH'):''}`:'');
}
// Đọc một dòng ở ba cỡ chữ rồi so các lần đọc với nhau, vì vân màn hình làm mỗi cỡ sai một kiểu.
async function row(img,b){
  const all=[];
  for(const t of[48,42,58]){
    const pic=strip(img,b,t),W=pic.width-24;
    all.push({pic,t,words:(await ocr(pic,'7')).flatMap(l=>l.words).map(w=>({text:w.text,confidence:w.confidence,bbox:w.bbox,a:(w.bbox.x0-12)/W,b:(w.bbox.x1-12)/W}))});
  }
  // biểu tượng ở đầu dòng hay bị đọc thành một hai chữ cái, mỗi lần một khác: bỏ
  // dấu gạch dưới hay bị đọc thành khoảng trắng: nhìn lại khe giữa hai từ xem có nét ngang ở chân chữ không
  for(const r of all){const W=r.pic.width,H=r.pic.height,px=r.pic.getContext('2d').getImageData(0,0,W,H).data,dark=(x,y,v)=>px[(y*W+x)*4]<v;
    const ys=[];for(let y=Math.round(H*.62);y<H-13;y++){let c=0;for(let x=12;x<W-12;x++)if(dark(x,y,190))c++;if(c<W*.45)ys.push(y)} // bỏ đường kẻ chạy suốt dòng
    for(let i=1;i<r.words.length;i++){const p=r.words[i-1],q=r.words[i];if(q.bbox.x0-p.bbox.x1>r.t*.6||/_$/.test(p.text)||/^_/.test(q.text))continue;
      const a=Math.max(0,Math.round(p.bbox.x1-r.t*.35)),z=Math.min(W,q.bbox.x0+3);let best=0,at=0;
      for(const y of ys){let n=0;for(let x=a;x<z;x++){if(dark(x,y,210)){if(++n>best){best=n;at=x}}else n=0}}
      if(best<r.t*.27)continue;let up=0,n=0;for(let x=at-best+3;x<at-2;x++)for(let y=Math.round(H*.32);y<H*.55;y++){n++;if(dark(x,y,150))up++}
      if(up/n<.15)q.und=1}}
  const near=(p,q)=>Math.abs(p.a-q.a)<.012&&Math.abs(p.b-q.b)<.012;
  const firm=w=>all.every(r=>r.words.some(q=>near(q,w)&&q.text===w.text));
  const keep=all.map(r=>{let i=0;while(i<r.words.length-1&&r.words[i].text.length<=3&&!firm(r.words[i]))i++;return r.words.slice(i)});
  all.forEach((r,i)=>r.words=keep[i]);
  // hoặc lần nào cũng đọc ra như nhau nhưng là một khối đặc chứ không phải nét chữ: cũng bỏ
  for(const r of all){const w=r.words[0];if(r.words.length<2||w.text.length>3)continue;
    const{x0,y0,x1,y1}=w.bbox,d=r.pic.getContext('2d').getImageData(x0,y0,Math.max(1,x1-x0),Math.max(1,y1-y0)).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]<170)n++;
    if(n*4/d.length>.62)r.words.shift()}
  // cùng một chỗ trên dòng mà chữ khác nhau: lấy chữ được đọc ra nhiều lần nhất, bằng nhau thì lấy chữ chắc chắn hơn
  const vote=w=>{const v={};
    for(const r of all)for(const q of r.words)if(near(q,w)){const z=v[q.text]||={n:0,c:0};z.n++;z.c+=q.confidence}
    return Object.entries(v).sort((a,b)=>b[1].n-a[1].n||b[1].c-a[1].c)[0][0]};
  // ngày giờ ở cột bên cạnh: lấy bản được đọc ra nhiều lần nhất, ưu tiên bản có cả giờ
  const days=all.map(r=>whenOf(r.words.map(vote).join(' '))).concat(all.map(r=>whenOf(r.words.map(w=>w.text).join(' ')))).filter(Boolean),many=d=>days.filter(q=>q===d).length;
  const when=days.sort((a,b)=>(b.includes(':')-a.includes(':'))||many(b)-many(a)||b.length-a.length)[0]||'';
  const got=all.map(r=>({when,pic:r.pic,...clean(r.words.map(w=>({...w,text:vote(w)})),r.t*.72)[0]})).filter(r=>r.text);
  if(!got.length)return null;
  // cả dòng: chọn bản có nhiều lần đọc trùng nhau, trong đó lấy bản tách từ rõ nhất
  const key=r=>r.text.replace(/[^\p{L}\p{N}]/gu,''),n=r=>got.filter(q=>key(q)===key(r)).length,gaps=r=>r.text.split(' ').length;
  const top=got.sort((a,b)=>n(b)-n(a)||(key(a)===key(b)?gaps(b)-gaps(a):0)||b.c-a.c)[0];top.same=n(top);return top; // same: số lần đọc ra giống nhau
}
async function page(img,psm){
  const z=Math.min(psm==='3'?1:3,1800/Math.max(img.width,img.height)),[c,x]=canvas(img.width*z,img.height*z);x.drawImage(img,0,0,c.width,c.height);
  return(await ocr(c,psm)).flatMap(l=>clean(l.words.filter(w=>w.confidence>20),l.bbox.y1-l.bbox.y0)).filter(l=>l.c>=60&&letters(l.text)>=l.text.length*.5).slice(0,12);
}
// Nhiều dòng được chọn liền nhau tạo thành một khối sáng: chia khối thành từng dòng cao bằng nhau.
function rowsOf(g,w,h,b){
  const x0=Math.round(b.x0),x1=Math.round(b.x1),H=Math.round(b.h);let top=null;
  for(let s=-4;s<=4;s++){ // chỉnh thêm độ nghiêng cho khớp với dòng chữ
    const k=b.k+s*.004,xm=(x0+x1)/2,y0=b.y+b.k*xm-k*xm-H/2,e=new Float32Array(H);
    for(let i=0;i<H;i++){let n=0,t=0;for(let x=x0+2;x<x1;x+=1){const y=Math.round(y0+k*x+i);if(y<0||y>=h)continue;t+=Math.abs(g[y*w+x]-g[y*w+x-2]);n++}e[i]=n?t/n:0}
    const at=(a,z)=>{a=Math.max(0,Math.round(a));z=Math.min(H,Math.max(a+1,Math.round(z)));let t=0;for(let i=a;i<z;i++)t+=e[i];return t/(z-a)};
    for(let N=2;N<=Math.min(30,Math.floor(H/11));N++){const q=H/N;let c=0,m=0;for(let i=0;i<N;i++)c+=at((i+.3)*q,(i+.7)*q)/N;for(let i=1;i<N;i++)m+=at((i-.1)*q,(i+.1)*q)/(N-1);
      const v=(c-m)/(c+m+1);if(!top||v>top.v)top={v,N,k,y0}}}
  if(!top||top.v<.12)return[b];const q=H/top.N;
  return Array.from({length:top.N},(_,i)=>({...b,k:top.k,y:top.y0+(i+.5)*q,h:q}));
}
// Vùng người dùng khoanh không có dòng tô sáng: tìm độ nghiêng làm các dòng chữ tách rõ nhất rồi cắt theo từng dòng.
function framed(g,w,h,m){
  const x0=Math.round(m.x0*w),x1=Math.round(m.x1*w),y0=Math.round(m.y0*h),H=Math.round((m.y1-m.y0)*h),xm=(x0+x1)/2;if(H<12||x1-x0<60)return null;let top=null;
  for(let k=-.07;k<=.0701;k+=.005){const e=new Float32Array(H);
    for(let i=0;i<H;i++){let n=0,t=0;for(let x=x0+2;x<x1;x++){const y=Math.round(y0+i+k*(x-xm));if(y<0||y>=h)continue;t+=Math.abs(g[y*w+x]-g[y*w+x-2]);n++}e[i]=n?t/n:0}
    const a=e.reduce((p,q)=>p+q,0)/H,v=e.reduce((p,q)=>p+(q-a)**2,0);if(!top||v>top.v)top={v,k,e}}
  const o=[...top.e].sort((a,b)=>a-b),cut=o[Math.floor(H*.1)]*.6+o[Math.floor(H*.92)]*.4,runs=[];
  top.e.forEach((v,i)=>{if(v<cut)return;const q=runs.at(-1);if(q&&i-q[1]<=1)q[1]=i;else runs.push([i,i])});
  const ok=runs.filter(q=>q[1]-q[0]>=5);if(!ok.length||ok.length>25)return null;
  const hs=ok.map(q=>q[1]-q[0]+1).sort((a,b)=>a-b),t=hs[hs.length>>1]*1.5,rows=ok.map(q=>({x0,x1,k:top.k,y:y0+(q[0]+q[1])/2-top.k*xm,h:t}));rows.loose=1;
  return[{x0,x1,k:top.k,y:y0+H/2-top.k*xm,h:H},rows];
}
const EXT=/[.\s#](3dm|stl|obj|stp|step|igs|iges|dwg|dxf|zpr|ztl|zip|rar|7z|pdf|jpe?g|png|ai|psd|xlsx?|docx?|3mf|gcode|cli|slc)$/i;
// Các dòng đang được chọn trong danh sách file. Chỉ nhận khi có đuôi file hoặc cột ngày giờ, để không nhầm với thanh công cụ hay khung chat.
async function picked(img,m,multi){
  const{g,w,h}=gray(img,W0),big=Math.max(h,1400)*.055,mid=b=>b.y+b.k*(b.x0+b.x1)/2,ok=b=>b.n>=11&&b.ink>.04&&b.ink<.6&&(!m||(b.x1>m.x0*w&&b.x0<m.x1*w&&mid(b)+b.h/2>m.y0*h&&mid(b)-b.h/2<m.y1*h));
  const seen=[];
  const best=a=>a.filter(ok).sort((a,b)=>b.score-a.score);
  // xét khối nhiều dòng trước, rồi mới đến một dòng đơn
  for(const[b,all]of[...best(findBands(g,w,h,Math.max(.4,Math.min(.8,350/h)))).slice(0,6).map(b=>[b,rowsOf(g,w,h,b)]).filter(q=>q[1].length>1&&q[1][0].h>=h*.009),...multi?[]:best(findBands(g,w,h,big/h)).slice(0,3).map(b=>[b,[b]]),...m||(h<w*.5&&!multi)?[framed(g,w,h,m||{x0:0,y0:0,x1:1,y1:1})].filter(Boolean):[]]){
    const one=all.length<2&&!all.loose;if(!one&&seen.some(q=>Math.abs(mid(q)-mid(b))<Math.min(q.h,b.h)*.3&&Math.abs(q.h-b.h)<b.h*.3))continue;if(!one)seen.push(b);
    const cut=rows=>m?rows.filter(r=>{const y=mid(r);return y>m.y0*h-r.h*.2&&y<m.y1*h+r.h*.2}).map(r=>({...r,x0:Math.max(r.x0,m.x0*w)})):rows;
    {
      const rows=cut(all),many=!one;if(!rows.length||rows[0].h>big)continue;
      // các dòng cùng khối có cùng màu chữ và màu nền: theo số đông
      const inv=rows.filter(r=>strip(img,r,48).inv).length*2>=rows.length,got=[];
      for(const r of rows){let t=null;
        for(const d of many?[0]:[0,.13,-.13]){const n=await row(img,many?{...r,inv}:{...r,y:r.y+d*r.h});if(n&&(!t||n.c>t.c))t=n;if(!n||t.c>=88)break}
        if(t&&(t.c>=(many?50:62)||many&&(t.same>1||EXT.test(t.text)))&&letters(t.text)>=3)got.push(t);else if(!got.length&&!all.loose)break}
      if(!got.length||(!all.loose&&got.length<rows.length*.6)||got.filter(t=>t.cut||EXT.test(t.text)).length<got.length*.5)continue;
      got.forEach(t=>{const q=/^\S{1,2}\s+(.{4,})$/.exec(t.text)?.[1];if(q&&got.some(o=>o!==t&&o.text.slice(0,4)===q.slice(0,4)))t.text=q}); // biểu tượng file đọc nhầm thành chữ
      got.forEach(t=>t.text=t.text.replace(/ ?_ ?/g,'_').replace(/#\s?(3dm|stl|obj|stp|igs)$/i,'#.$1'));
      // các tên file cùng một kiểu thì dấu nối giống nhau: dòng nào nhìn ra dấu gạch dưới thì dùng cho cả nhóm
      const kind=t=>t.text.replace(/\d/g,'0').replace(/[ _.]/g,' ');got.forEach(t=>{const same=got.filter(o=>kind(o)===kind(t));t.fix=[...t.text].map((ch,i)=>/[ .]/.test(ch)&&same.some(o=>o.text[i]==='_')?'_':ch).join('')});got.forEach(t=>{t.text=t.fix;if(EXT.test(t.text)&&/^[^ ]*_[^ ]*\) \d+[A-Z]?#[^ ]*$/.test(t.text))t.text=t.text.replace(' ','_')});
      got.forEach(t=>t.file=1);return{mark:m||frame(img,b),lines:got,sure:1,pic:got.length===1?got[0].pic:null};
    }
  }
  return null;
}
// {mark: khung trong ảnh theo tỉ lệ 0..1, lines, pic}
const frame=(img,b)=>{const h=img.height*W0/img.width,ys=[b.y+b.k*b.x0,b.y+b.k*b.x1];return{x0:b.x0/W0,x1:b.x1/W0,y0:(Math.min(...ys)-b.h/2)/h,y1:(Math.max(...ys)+b.h/2)/h}};
const serial=f=>(...a)=>{const r=queue.then(()=>f(...a));queue=r.catch(()=>{});return r};
// ----- Đọc cả đoạn chữ (cho ghi chú): giữ dấu câu, ngày giờ, xuống dòng -----
// Đưa mọi vùng về chữ đen trên nền trắng: lấy độ lệch so với nền quanh đó, nên bóng tối trên giấy và khung chat nền tối đều đọc được.
function even(img,m,side=2400){
  const X=m?m.x0*img.width:0,Y=m?m.y0*img.height:0,W=m?(m.x1-m.x0)*img.width:img.width,H=m?(m.y1-m.y0)*img.height:img.height;
  const z=Math.min(W<1100?2:1,side/Math.max(W,H)),[c,x]=canvas(W*z,H*z);
  if(z<.7){const[c2,x2]=canvas(W*z*2,H*z*2);x2.drawImage(img,-X*z*2,-Y*z*2,img.width*z*2,img.height*z*2);x.drawImage(c2,0,0,c.width,c.height)} // thu nhỏ hai bước để bớt vân màn hình
  else x.drawImage(img,-X*z,-Y*z,img.width*z,img.height*z);
  const w=c.width,h=c.height,d=x.getImageData(0,0,w,h),p=d.data,v=new Uint8Array(w*h);for(let i=0;i<v.length;i++)v[i]=(p[i*4]*299+p[i*4+1]*587+p[i*4+2]*114)/1000;
  // nền: trung vị trong cửa sổ khoảng 3 dòng chữ, tính trên lưới thưa rồi nội suy
  const G=Math.max(8,Math.round(Math.max(w,h)/150)),R=G*3,gw=Math.ceil(w/G)+1,gh=Math.ceil(h/G)+1,bg=new Float32Array(gw*gh),hist=new Uint16Array(256);
  for(let j=0;j<gh;j++)for(let i=0;i<gw;i++){hist.fill(0);let n=0;const cx=Math.min(w-1,i*G),cy=Math.min(h-1,j*G);
    for(let y=Math.max(0,cy-R);y<Math.min(h,cy+R);y+=3)for(let q=Math.max(0,cx-R);q<Math.min(w,cx+R);q+=3){hist[v[y*w+q]]++;n++}
    let k=0,s=0;while((s+=hist[k])<=n/2)k++;bg[j*gw+i]=k}
  const dif=new Uint8Array(w*h),hh=new Uint32Array(256);
  for(let y=0;y<h;y++){const fy=y/G,j=fy|0,b=fy-j;for(let q=0;q<w;q++){const fx=q/G,i=fx|0,a=fx-i,o=j*gw+i,k=(bg[o]*(1-a)+bg[o+1]*a)*(1-b)+(bg[o+gw]*(1-a)+bg[o+gw+1]*a)*b,e=Math.min(255,Math.abs(v[y*w+q]-k));dif[y*w+q]=e;hh[e]++}}
  let k=255,s=0;while(k>24&&(s+=hh[k])<w*h*.015)k--; // độ đậm của nét chữ
  for(let i=0;i<dif.length;i++){const e=Math.max(0,250-Math.max(0,dif[i]-k*.12)*290/k);p[i*4]=p[i*4+1]=p[i*4+2]=e;p[i*4+3]=255}
  x.putImageData(d,0,0);return c;
}
// Ghép các dòng bị ngắt vì hết chiều ngang thành một câu; gạch đầu dòng và dòng ngắn thì giữ riêng.
function paras(blocks){
  const all=(blocks||[]).flatMap(b=>b.paragraphs.map(g=>g.lines.map(l=>({ws:l.words.filter(w=>w.confidence>=35&&(letters(w.text)||/^[-+&\/=:%()—–•*>→]+$/.test(w.text.trim()))),x0:l.bbox.x0,x1:l.bbox.x1,h:l.bbox.y1-l.bbox.y0})).filter(l=>letters(l.ws.map(w=>w.text).join(''))>1))).filter(g=>g.length);
  // mép phải của cột chữ: tính cả các đoạn khác có cùng mép trái
  const edge=g=>{const x0=Math.min(...g.map(l=>l.x0)),h=g[0].h;return Math.max(...all.filter(q=>Math.abs(Math.min(...q.map(l=>l.x0))-x0)<h*1.5).flat().map(l=>l.x1))},out=[];
  for(const g of all){let cur=null,last=null;const R=edge(g);
    for(const l of g){const text=l.ws.map(w=>w.text).join(' ').replace(/^[|_~\\]+\s*|\s*[|_~\\]+$/g,'').replace(/^[—–•*¢»]\s*/,'- ').trim(),n=text.length,c=l.ws.reduce((a,w)=>a+w.confidence*w.text.length,0)/l.ws.reduce((a,w)=>a+w.text.length,0);
      if(c<62||letters(text)<n*.45)continue;
      const b=l.ws[0].bbox,wrap=last&&last.x1+(b.x1-b.x0)+l.h*.2>R; // từ đầu dòng này không còn chỗ ở cuối dòng trên
      if(cur&&wrap&&!/^(-|\+|\d+[.)]\s)/.test(text)&&(!/^\p{Lu}/u.test(text)||/,$/.test(cur.text))){ // chữ hoa đầu dòng: coi là câu hoặc tên file khác
        cur.c=(cur.c*cur.text.length+c*n)/(cur.text.length+n);cur.text+=' '+text}
      else out.push(cur={text,c,h:l.h});last=l}}
  return out;
}
async function prose(img,m){
  const run=async pic=>{const w=await load();await w.setParameters({tessedit_pageseg_mode:m?'6':'3'});return paras((await w.recognize(pic,{rotateAuto:true},{blocks:true})).data.blocks)};
  // đọc thử lần lượt vài cách xử lý ảnh, dừng khi đã đủ rõ
  const len=a=>a.reduce((n,l)=>n+l.text.length,0),avg=a=>len(a)?a.reduce((n,l)=>n+l.c*l.text.length,0)/len(a):0,sum=a=>len(a)*Math.max(0,avg(a)-50)**2;
  const raw=()=>{const q=m||{x0:0,y0:0,x1:1,y1:1},W=(q.x1-q.x0)*img.width,H=(q.y1-q.y0)*img.height,z=Math.min(m?3:1,2400/Math.max(W,H)),[c,x]=canvas(W*z,H*z);x.drawImage(img,-q.x0*img.width*z,-q.y0*img.height*z,img.width*z,img.height*z);return c};
  let best=[];for(const f of[()=>even(img,m),()=>even(img,m,1300),raw]){const a=await run(f());if(sum(a)>sum(best))best=a;if(avg(best)>=88)break}
  return best;
}
// ----- Ảnh xác nhận đã truyền In: thư mục đang mở phải nằm trong ổ 3D-PRINTER -----
// Danh sách ổ đĩa bên trái lúc nào cũng có chữ 3D-PRINTER, nên chỉ thấy chữ thì chưa đủ. Nhận một trong hai dấu hiệu:
// thanh đường dẫn "3D-PRINTER (X:) › thư mục › …", hoặc dòng 3D-PRINTER đang được tô sáng ở danh sách bên trái.
const PRN='PRINTER',far=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
// Phần chữ đứng sau "3D-PRINTER" trong một dòng, hoặc null nếu dòng không có. Cho phép đọc sai một chữ cái.
function afterPrinter(t){
  const u=t.toUpperCase();
  for(let i=0;i<u.length;i++)if(/[A-Z0-9]/.test(u[i]))for(const n of[7,6,8]){
    const w=u.slice(i,i+n);if(w.length<n||/[^A-Z0-9|!]/.test(w)||far(w,PRN)>1||!/[38S][\sDO0BĐ]{0,3}[-–—_.~ ]{0,3}$/.test(u.slice(Math.max(0,i-6),i)))continue;
    return t.slice(i+n)}
  return null;
}
const DAY=/\d{1,2}\/\d{1,2}\/\d{2,4}/;
function inPath(rest){ // còn thư mục con ở sau tên ổ, và không phải một dòng của danh sách file
  if(DAY.test(rest)||/\\\\.*\\\\/.test(rest))return false;
  const q=rest.match(/[›>»]/g)?.length||0,tail=rest.replace(/^[^\s]*\s*/,'').replace(/^[\W_]*\S*[)}\]]\S*\s*/,'');
  return q>=2||letters(tail)>=6;
}
// Dòng 3D-PRINTER ở cột trái: dòng ngắn nên chấp nhận mất hoặc đọc sai số 3, và mất cả "3D" khi mép ảnh cắt ngang chữ (edge).
function isPrinterRow(q,edge){
  if(q.when||q.cut||DAY.test(q.text))return false;const u=q.text.toUpperCase();
  for(let i=0;i<=Math.min(8,u.length-6);i++)for(const n of[7,6,8]){const w=u.slice(i,i+n);if(w.length<n||/[^A-Z0-9|!]/.test(w)||far(w,PRN)>1)continue;
    const pre=u.slice(0,i);if(/[DO0BĐ][-–—_.~ ]{0,3}$/.test(pre)||(edge&&!letters(pre)))return true}
  return false;
}
// Dải có thật sự được tô nền khác với dòng ngay trên và ngay dưới không, hay chỉ là một dòng chữ bình thường.
function lit(g,w,h,b){
  const S=8,x0=Math.round(b.x0),n=(b.x1-b.x0)/S,dif=[[],[]];
  // màu nền của một ô: phía đối diện với màu chữ
  const cell=(s,c)=>{const v=[];for(let x=Math.round(x0+s*n);x<x0+(s+1)*n&&x<w;x++){const m=b.y+b.k*x+c*b.h;for(let y=Math.round(m-b.h*.3);y<=m+b.h*.3;y++)if(y>=0&&y<h)v.push(g[y*w+x])}
    return v.length?v.sort((p,q)=>p-q):null},at=(v,q)=>v[Math.min(v.length-1,Math.floor(v.length*q))];
  for(let s=0;s<S;s++){const v=cell(s,0),u=cell(s,-1.12),d=cell(s,1.12);if(!v||!u||!d)continue;
    const all=[...v,...u,...d].sort((p,q)=>p-q),q=at(all,.95)-at(all,.5)>at(all,.5)-at(all,.05)?.25:.75;dif[0].push(at(v,q)-at(u,q));dif[1].push(at(v,q)-at(d,q))}
  const[u,d]=dif.map(a=>a.sort((p,q)=>p-q)[a.length>>1]||0);return u*d>0?Math.min(Math.abs(u),Math.abs(d)):0;
}
// Mép trái danh sách file (0..1), ngay sau dòng ổ đĩa đang sáng ở cột trái; tìm bằng nền sáng, không đọc chữ. Không thấy thì 0.
function side(img){
  const{g,w,h}=gray(img,W0),big=Math.max(h,1400)*.055;let top=null;
  for(const b of findBands(g,w,h,big/h))if(b.n>=6&&b.n<=24&&b.h>=8&&b.h<=big*.5&&b.ink>.04&&b.ink<.6&&b.x0<w*.2&&b.x1<w*.45){const v=lit(g,w,h,b);if(v>=6&&(!top||v>top.v))top={v,b}}
  return top?(top.b.x1+12)/w:0}
// Phần cần giữ của ảnh xác nhận: từ thanh đường dẫn đến hết danh sách file và dòng 3D-PRINTER (dải b), để ảnh gọn và nhẹ.
// Chỉ cắt khi nhận ra đúng cấu trúc cửa sổ: thanh đường dẫn, tiêu đề cột, rồi các dòng file cách đều. Không chắc thì null, giữ cả ảnh.
function essence(g,w,h,b){
  const X0=Math.round(b.x1+12),X1=w-6,xm=(X0+X1)/2;if(X1-X0<w*.35)return null;
  const hs=new Uint32Array(256),df=(x,y)=>Math.abs(g[y*w+x+1]-g[y*w+x-1]);let N=0,T=255,c=0;
  for(let y=0;y<h;y+=2)for(let x=X0;x<X1;x+=2){hs[df(x,y)]++;N++}
  while(T>12&&(c+=hs[T])<N*.01)T--;T=Math.max(12,T*.45); // nét chữ đậm hơn hẳn vân màn hình
  const prof=(k,q)=>{const e=new Float32Array(h);for(let i=0;i<h;i++){let n=0,t=0;for(let x=X0;x<X1;x+=q){const y=Math.round(i+k*(x-xm));if(y<0||y>=h)continue;if(df(x,y)>T)t++;n++}e[i]=n?t/n:0}return e};
  let top=null;for(let s=-15;s<=15;s++){const k=b.k+s*.004,e=prof(k,5);let v=0;for(let i=2;i<h-2;i++)v+=(e[i+2]-e[i-2])**2;if(!top||v>top.v)top={v,k}} // độ nghiêng làm các dòng chữ tách rõ nhất
  const e=prof(top.k,2).map((v,i,a)=>((a[i-1]??v)+v+(a[i+1]??v))/3),H=b.h,rows=[]; // mỗi dòng chữ là một đỉnh: y, p là độ nổi so với khe trên và khe dưới
  for(let i=3;i<h-3;i++){let lo=e[i],hi=e[i],ok=true;for(let d=1;d<=H*.8;d++){const u=e[i-d]??0,v=e[i+d]??0;lo=Math.min(lo,u);hi=Math.min(hi,v);if(d<=H*.35&&(u>e[i]||v>=e[i]))ok=false}
    const p=e[i]-Math.max(lo,hi);if(ok&&p>.05)rows.push({y:i,p})}
  // khoảng cách dòng: các dòng file đứng liền nhau và cách đều
  const big=rows.filter(r=>r.p>=.15),gaps=big.slice(1).map((r,i)=>r.y-big[i].y).filter(d=>d>H*.65&&d<H*1.4).sort((p,q)=>p-q),s=gaps[gaps.length>>1]||H*.92;
  // thanh đường dẫn: dòng đậm, dưới nó là tiêu đề cột (nhạt hơn) rồi đến dòng file đầu tiên. Xét từ trên xuống, nhầm lên trên thì chỉ cắt ít đi.
  const i=rows.findIndex((r,i)=>{const a=rows[i+1],z=rows[i+2];if(r.p<.24||!z)return false;const d=a.y-r.y,q=z.y-a.y;return d>s*1.2&&d<s*2.5&&q>s*1.1&&q<s*2.1&&z.p>=.12&&a.p<r.p&&a.p<z.p}),bar=rows[i];
  if(!bar)return null;
  let up=0,y=bar.y;for(let n=i-1;n>=0&&rows[n].p>=.15&&y-rows[n].y<s*(up?1.3:2.6);n--){up++;y=rows[n].y}if(up>2)return null; // phía trên còn các dòng cách đều: đang ở giữa danh sách file
  let end=bar;for(const r of rows)if(r.y>bar.y&&r.y-end.y<=s*3.5)end=r;
  const at=(r,x)=>r.y+top.k*(x-xm),y0=Math.min(at(bar,0),at(bar,w))-s*1.5,y1=Math.max(at(end,X0),at(end,w),b.y+b.k*b.x0,b.y+b.k*b.x1)+s*1.4,pr=b.y+b.k*(b.x0+b.x1)/2;
  if(pr<y0+s||y1-y0<s*6)return null;
  const r={y0:Math.max(0,y0/h),y1:Math.min(1,y1/h)};return r.y1-r.y0<.9?r:null;
}
async function sentPath(img){
  const w=await load();let side=false,other='';
  const{g,w:W,h}=gray(img,W0),big=Math.max(h,1400)*.055,bands=findBands(g,W,h,big/h).sort((a,b)=>b.score-a.score);
  // cột trái trước: dòng ổ đĩa đang được tô sáng
  for(const b of bands.filter(b=>b.n>=6&&b.n<=24&&b.h>=8&&b.h<=big*.5&&b.ink>.04&&b.ink<.6&&lit(g,W,h,b)>=6).slice(0,12)){
    const q=await row(img,b);if(q&&isPrinterRow(q,b.x0<=30))return{ok:1,by:'side',text:q.text,keep:essence(g,W,h,b),x0:(b.x1+12)/W}}
  // rồi đến thanh đường dẫn; ảnh chụp nghiêng thì xoay thẳng theo các dải vừa tìm được
  const ks=bands.filter(b=>b.n>=11).slice(0,5).map(b=>b.k).sort((a,b)=>a-b),k=ks[ks.length>>1]||0;let pic=img;
  if(Math.abs(k)>.012){const[c,x]=canvas(img.width,img.height);x.translate(c.width/2,c.height/2);x.rotate(-Math.atan(k));x.drawImage(img,-c.width/2,-c.height/2);pic=c}
  const look=async(im,z)=>{await w.setParameters({tessedit_pageseg_mode:'11'});
    for(const l of linesOf((await w.recognize(even(im,null,z),{},{blocks:true})).data)){const t=l.words.map(q=>q.text).join(' '),a=afterPrinter(t);
      if(a!==null){if(inPath(a))return t;side=true}else if((t.match(/[›>»]/g)||[]).length>=2&&letters(t)>=8&&l.confidence>45)other||=t}
    return''};
  for(const[im,z]of[[pic,1600],[pic,2400],...pic!==img?[[img,1600]]:[]]){const t=await look(im,z);if(t)return{ok:1,by:'path',text:t}}
  return{ok:0,why:side?'side':other?'other':'none',text:other};
}
window.DocChu={sent:serial(async img=>{await load();return sentPath(img)}),picked:serial(picked),
  text:serial(async(img,m)=>{await load();const f=await picked(img,m);if(f){f.lines.forEach(l=>{if(l.when)l.text+=' - '+l.when});return f}
    const lines=await prose(img,m),screen=!m&&lines.some(l=>UI.test(l.text));return{screen,mark:m||null,lines:lines.filter(l=>!UI.test(l.text)).slice(0,40)}}),
  load,find:findBands,side,onprogress(f){progress=f},
  read:serial(async img=>{
    await load();const many=await picked(img,null,true);if(many)return many;const{g,w,h}=gray(img,W0);
    let bs=findBands(g,w,h).filter(b=>b.n>=11&&b.ink>.04&&b.ink<.55).sort((a,b)=>b.score-a.score).slice(0,3);
    // vài cách ôm khác nhau quanh cùng một dòng: đọc thử từng cách, lấy cách rõ nhất
    if(bs[0])bs=[bs[0],...[.13,-.13].map(d=>({...bs[0],y:bs[0].y+d*bs[0].h})),...bs.slice(1)];
    let top=null;
    for(const b of bs){if(top&&Math.abs(b.y+b.k*W0/2-top.y)>Math.max(b.h,top.h))continue;
      const r=await row(img,b);if(r&&r.c>=62&&letters(r.text)>=3&&(!top||r.c>top.r.c))top={r,b,y:b.y+b.k*W0/2,h:b.h};if(top?.r.c>=88)break}
    if(top)return{mark:frame(img,top.b),lines:[top.r],pic:top.r.pic};
    let lines=await page(img,'3');if(!lines.length)lines=await page(img,'6');return{mark:null,lines};
  }),
  // Vùng do người dùng khoanh: nếu là một dòng thì ôm sát dòng chữ gần giữa khung nhất rồi đọc như dòng tô sáng.
  region:serial(async(img,m)=>{
    await load();const{g,h}=gray(img,W0),x0=Math.round(m.x0*W0),x1=Math.round(m.x1*W0),y0=Math.max(0,Math.round(m.y0*h)),y1=Math.min(h,Math.round(m.y1*h));
    if(y1-y0<(x1-x0)*.6){
      const mid=(y0+y1)/2,band=findBands(g,W0,h).filter(b=>b.n>=11&&b.ink>.04&&b.ink<.55&&Math.abs(b.y+b.k*(x0+x1)/2-mid)<b.h*.45).sort((a,b)=>b.score-a.score)[0];
      const tries=band?[{...band,x0,x1}]:[],e=[];
      for(let y=y0;y<y1;y++){let a=0,b=0;for(let x=x0;x<x1;x++){const v=g[y*W0+x];a+=v;b+=v*v}const n=x1-x0;e.push(Math.sqrt(Math.max(0,b/n-(a/n)**2)))}
      const o=[...e].sort((a,b)=>a-b),cut=(o[Math.floor(o.length*.1)]+o.at(-1))/2,runs=[];
      e.forEach((v,i)=>{if(v<cut)return;const q=runs.at(-1);if(q&&i-q[1]<=2)q[1]=i;else runs.push([i,i])});
      const best=runs.filter(q=>q[1]-q[0]>=4).sort((a,b)=>Math.abs((a[0]+a[1])/2+y0-mid)-Math.abs((b[0]+b[1])/2+y0-mid))[0];
      if(best)tries.push({x0,x1,k:0,y:(best[0]+best[1])/2+y0,h:(best[1]-best[0]+1)*1.55});
      tries.push({x0,x1,k:0,y:mid,h:(y1-y0)/1.24});
      let top=null;for(const b of tries){const r=await row(img,b);if(r&&letters(r.text)>=2&&(!top||r.c>top.c))top=r;if(top?.c>=75)break}
      if(top)top.text=top.text.replace(/\s*\.+\s+\d{1,2}$/,''); // khung lấn sang đầu cột ngày
      if(top?.c>=50)return{mark:m,lines:[top],pic:top.pic};
    }
    const[c,x]=canvas((m.x1-m.x0)*img.width,(m.y1-m.y0)*img.height);x.drawImage(img,-m.x0*img.width,-m.y0*img.height);return{mark:m,lines:(await page(c,'6')).filter(l=>letters(l.text)>=3||l.c>=85)};
  })};
}
