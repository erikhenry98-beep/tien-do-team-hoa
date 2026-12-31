// Giao diện theo mùa, tự đổi theo ngày giờ Việt Nam. Chỉ trang trí, không đụng tới dữ liệu.
// Noel đến hết 27/12/2026, Tết đến hết 19/02/2027, từ 20/02/2027 trở lại bình thường.
// Xem trước: thêm ?mua=noel, ?mua=tet hoặc ?mua=thuong vào sau địa chỉ trang.
(()=>{
const HET_NOEL=Date.parse('2026-12-28T00:00:00+07:00'),HET_TET=Date.parse('2027-02-20T00:00:00+07:00');
const root=document.documentElement,xem=new URLSearchParams(location.search).get('mua');
const nay=()=>['noel','tet','thuong'].includes(xem)?xem:Date.now()<HET_NOEL?'noel':Date.now()<HET_TET?'tet':'thuong';
const svg=(w,h,s)=>`url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='${w}' height='${h}' viewBox='0 0 ${w} ${h}'>${s}</svg>`)}")`;

const den=['#ff5a5f','#ffd34d','#5ab8ff','#ff9a3d'].map((c,i)=>{const x=16+i*32,y=i%2?6:8;return`<path d='M${x-2} ${y-3}h4v3h-4z' fill='#7a8a80'/><ellipse cx='${x}' cy='${y+4}' rx='3.2' ry='4.6' fill='${c}'/>`}).join('');
const DAY_DEN=svg(128,18,`<path d='M0 1Q16 9 32 3T64 3T96 3T128 1' fill='none' stroke='#6f8578' stroke-width='1.3'/>${den}`);
const TUYET=svg(240,16,`<path d='M0 16V9Q30 0 62 8T124 7T182 9T240 9V16Z' fill='#fff'/>`);
const CHAU=svg(84,58,`<g stroke='#9a9a9a'><path d='M16 0V22M44 0V34M70 0V16'/></g><circle cx='16' cy='31' r='9' fill='#d8343c'/><path d='M7.500 29q8.500 5 17 0' stroke='#ffd34d' stroke-width='2' fill='none'/><path d='M44 32l3.500 7.600 8.300 1-6.100 5.700 1.600 8.200-7.300-4.100-7.300 4.100 1.600-8.200-6.100-5.700 8.300-1z' fill='#ffd34d'/><circle cx='70' cy='24' r='8' fill='#2f9e5b'/><path d='M62.500 22q7.500 5 15 0' stroke='#fff' stroke-width='2' fill='none'/><g fill='#d9b25a'><path d='M13.500 20h5v3h-5zM67.500 14h5v3h-5z'/></g>`);

const long=(x,y,k)=>`<g transform='translate(${x} ${y}) scale(${k})'><path d='M0 -40V0' stroke='#d9a62e' stroke-width='1.200'/><rect x='-6' y='0' width='12' height='3.500' rx='1' fill='#f2c14e'/><ellipse cx='0' cy='13' rx='14' ry='10.500' fill='#d9202c'/><path d='M-6 3.500q-4 9.500 0 19M0 3v20M6 3.500q4 9.500 0 19' stroke='#ff7a5c' fill='none'/><rect x='-6' y='22.500' width='12' height='3.500' rx='1' fill='#f2c14e'/><path d='M-3 26v9M0 26v11M3 26v9' stroke='#f2c14e' stroke-width='1.400'/></g>`;
const LONG_DEN=svg(84,58,long(20,20,1)+long(60,9,.9));
const hoa=(x,y,r,c,n)=>`<g transform='translate(${x} ${y})'>${[0,72,144,216,288].map(a=>`<ellipse cx='0' cy='${-r*.62}' rx='${r*.46}' ry='${r*.56}' fill='${c}' transform='rotate(${a})'/>`).join('')}<circle r='${r*.24}' fill='${n}'/></g>`;
const CANH=svg(210,120,`<g fill='none' stroke='#8a5a3c' stroke-linecap='round'><path d='M0 112Q50 96 88 62T190 22' stroke-width='4'/><path d='M62 86Q92 92 128 84M106 50Q112 28 134 12M30 104Q38 78 34 58' stroke-width='2.500'/></g>`+hoa(190,22,13,'#ffd23f','#c4471b')+hoa(134,13,11,'#ff9db5','#c2185b')+hoa(128,84,12,'#ffd23f','#c4471b')+hoa(88,62,14,'#ff9db5','#c2185b')+hoa(34,57,12,'#ffd23f','#c4471b')+hoa(158,37,9,'#ff9db5','#c2185b')+hoa(50,94,10,'#ff9db5','#c2185b'));
const VIEN=svg(48,10,`<path d='M0 1h48' stroke='#f2c14e' stroke-width='2'/><path d='M4 2q8 12 16 0M28 2q8 12 16 0' fill='none' stroke='#f2c14e' stroke-width='1.500'/><circle cx='24' cy='5' r='1.700' fill='#f2c14e'/>`);

const css=document.createElement('style');
css.textContent=`
#tuyet{position:fixed;inset:0;width:100%;height:100%;z-index:4;pointer-events:none}
#tuyet.yen{z-index:-1}
[data-mua=tet]:root{--field:light-dark(#b3121d,#4d0a11);--fink:light-dark(#ffe9a8,#ffd76a);--bar:light-dark(#b3121d,#ffd76a);--btn:light-dark(#b3121d,#ffd76a);--btnink:light-dark(#fff3cf,#3a0509)}
:is([data-mua=noel],[data-mua=tet]) :is(#hero,#big,#side){position:relative}
:is([data-mua=noel],[data-mua=tet]) :is(#hero,#big,#side)::before,:is([data-mua=noel],[data-mua=tet]) :is(#big,#side)::after{pointer-events:none}
[data-mua=noel] #hero::before{content:"";position:absolute;z-index:1;inset:0 0 auto;height:18px;background:${DAY_DEN} repeat-x}
[data-mua=noel] #big::after{content:"";position:absolute;inset:auto 0 0;height:14px;background:${TUYET} 0 100% repeat-x;opacity:.92}
[data-mua=tet] #hero::before{content:"";position:absolute;z-index:1;inset:0 0 auto;height:10px;background:${VIEN} repeat-x}
[data-mua=tet] #big{isolation:isolate}
[data-mua=tet] #big::after{content:"";position:absolute;z-index:-1;left:0;bottom:0;width:min(100%,420px);height:100%;background:${CANH} 0 100%/contain no-repeat;opacity:.2}
:is([data-mua=noel],[data-mua=tet]) #side::after{content:"";position:absolute;top:0;right:max(12px,2.6vw);width:84px;height:58px;transform-origin:50% 0;animation:dua 5s ease-in-out infinite alternate}
[data-mua=noel] #side::after{background:${CHAU} no-repeat}
[data-mua=tet] #side::after{background:${LONG_DEN} no-repeat}
@keyframes dua{from{transform:rotate(-2.5deg)}to{transform:rotate(2.5deg)}}
@media(min-width:761px){:is([data-mua=noel],[data-mua=tet]) #side::after{top:18px}}
@media(prefers-reduced-motion:reduce){#side::after{animation:none!important}}
@media print{#tuyet{display:none}}`;
document.head.append(css);

let mua='',cv,g,W=0,H=0,ds=[],truoc=0,cho=0;
const it=matchMedia('(prefers-reduced-motion:reduce)'),toi=matchMedia('(prefers-color-scheme:dark)');
const R=(a,b)=>a+Math.random()*(b-a);
const tao=dau=>{const tet=mua==='tet',r=tet?R(4,6.5):Math.random()<.18?R(2.6,3.8):R(1,2.3);
  return{x:R(0,W),y:dau?R(0,H):-12,r,v:tet?R(20,38):10+r*13,l:R(8,22),p:R(0,6.3),w:R(.4,1),a:R(0,6.3),q:R(-1,1),k:Math.random()<.5?'#ff9db5':'#ffcf33',ca:Math.random()<.35}};
function do_(){const s=Math.min(devicePixelRatio||1,2);W=innerWidth;H=innerHeight;cv.width=W*s;cv.height=H*s;g.setTransform(s,0,0,s,0,0);
  const n=Math.round(Math.min(mua==='tet'?34:110,(mua==='tet'?16:46)*Math.max(1,W*H/300000)));
  while(ds.length<n)ds.push(tao(true));ds.length=n}
function ve(dt){g.clearRect(0,0,W,H);const tet=mua==='tet',den=toi.matches;
  ds.forEach((d,i)=>{d.y+=d.v*dt;d.p+=d.w*dt;d.a+=d.q*dt;if(d.y>H+12)ds[i]=d=tao(false);
    if(d.x>W+24)d.x-=W+24;const x=d.x+Math.sin(d.p)*d.l;
    if(!tet){g.globalAlpha=d.r>2.5?.7:.85;g.fillStyle=den?'#fff':'#8fb4d6';g.beginPath();g.arc(x,d.y,d.r,0,6.3);g.fill();return}
    g.globalAlpha=.88;g.save();g.translate(x,d.y);g.rotate(d.a);g.fillStyle=d.k;
    if(d.ca){for(let j=0;j<5;j++){g.rotate(1.2566);g.beginPath();g.ellipse(0,-d.r*.75,d.r*.52,d.r*.68,0,0,6.3);g.fill()}g.fillStyle='#c4471b';g.beginPath();g.arc(0,0,d.r*.28,0,6.3);g.fill()}
    else{g.scale(1,.55+.4*Math.abs(Math.cos(d.p)));g.beginPath();g.ellipse(0,0,d.r*.62,d.r,0,0,6.3);g.fill()}
    g.restore()});g.globalAlpha=1;
  // hoa và tuyết bay phía sau khung số liệu, không che chữ
  const k=document.getElementById('facts')?.getBoundingClientRect();
  if(k&&k.bottom>0&&k.top<H){g.globalCompositeOperation='destination-out';g.beginPath();g.roundRect?g.roundRect(k.left,k.top,k.width,k.height,26):g.rect(k.left,k.top,k.width,k.height);g.fill();g.globalCompositeOperation='source-over'}}
function chay(t){cho=0;if(mua==='thuong'||document.hidden)return;
  if(it.matches){ve(0);return}
  if(!window.dangPhim&&!window.dangBang&&t-truoc>10){ve(Math.min(.05,(t-truoc)/1000));truoc=t}
  cho=requestAnimationFrame(chay)}
const lai=()=>{if(!cho)cho=requestAnimationFrame(chay)};
function doi(){const m=nay();if(m!==mua){mua=m;ds=[];root.dataset.mua=m;
    let c=document.querySelector('meta[name=theme-color]');
    if(m==='tet'){if(!c){c=document.createElement('meta');c.name='theme-color';document.head.append(c)}c.content='#4d0a11'}else c?.remove()}
  if(!document.body)return;
  if(m==='thuong'){cv?.remove();cv=null;return}
  if(!cv){cv=document.createElement('canvas');cv.id='tuyet';cv.setAttribute('aria-hidden','true');g=cv.getContext('2d');document.body.append(cv)}
  cv.classList.toggle('yen',it.matches);do_();lai()}
// phim ngắn 3 giây khi mở trang, và khi quay lại sau hơn 5 phút: Noel dùng bay.js, Tết dùng dinh.js
const chao=()=>{if(mua==='thuong'||it.matches||!document.body||document.hidden)return;const tet=mua==='tet',goi=()=>tet?window.phim?.():window.bay?.();
  if(tet?window.phim:window.bay)return void goi();
  const s=document.createElement('script');s.src=tet?'dinh.js?v=4':'bay.js?v=3';s.onload=goi;document.head.append(s)};
let di=0;
doi();
document.addEventListener('DOMContentLoaded',()=>{doi();chao()});
addEventListener('resize',()=>{if(cv){do_();lai()}});
document.addEventListener('visibilitychange',()=>{if(document.hidden){di=Date.now();return}doi();if(di&&Date.now()-di>3e5)chao()});
it.addEventListener('change',doi);toi.addEventListener('change',lai);
setInterval(()=>{if(nay()!==mua)doi()},20000);
})();
