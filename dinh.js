// Phim ngắn 3 giây mùa Tết: dê (linh vật năm Đinh Mùi 2027) chinh phục đỉnh núi. mua.js gọi window.phim().
// Phần dựng phim ở dinh-may.js, chạy trong Web Worker nếu trình duyệt hỗ trợ.
(()=>{
const MAY='dinh-may.js?v=1',DE='de.bin.gz?v=2';
let dang=false;
window.phim=()=>{
  if(dang)return;dang=true;
  const luc=performance.now(),cv=document.createElement('canvas');let may,tho;
  const o={w:innerWidth,h:innerHeight,dpr:devicePixelRatio||1,de:new URL(DE,location.href).href,muc:window.PHIM_MUC};
  const gui=(k,x)=>tho?tho.postMessage({k,...x}):may?.[k]?.(x?.w,x?.h);
  const co=()=>gui('co',{w:innerWidth,h:innerHeight});
  const dong=()=>{removeEventListener('resize',co);cv.remove();tho?.terminate();window.dangPhim=dang=false};
  const bao=x=>{if(x!=='san')return dong();
    // mạng hoặc máy chậm thì thôi, không chen ngang lúc đang làm
    if((performance.now()-luc>4000&&o.muc==null)||document.hidden){gui('dung');return dong()}
    cv.id='phim';cv.setAttribute('aria-hidden','true');cv.style.cssText='position:fixed;inset:0;width:100%;height:100%;z-index:30;touch-action:none;will-change:transform';
    cv.addEventListener('pointerdown',()=>gui('bo'));addEventListener('resize',co);document.body.append(cv);window.dangPhim=true;gui('chay')};
  if(window.Worker&&cv.transferControlToOffscreen&&!window.PHIM_TRANG){
    tho=new Worker(MAY);tho.onmessage=e=>bao(e.data);tho.onerror=()=>dong();const cv2=cv.transferControlToOffscreen();tho.postMessage({k:'mo',cv:cv2,o},[cv2]);return}
  const chieu=async()=>{let s=false;may=await window.chieuPhim(cv,o,x=>x==='san'?s=true:bao(x)).catch(()=>null);if(!may)dong();else if(s)bao('san')};
  if(window.chieuPhim)return void chieu();
  const s=document.createElement('script');s.src=MAY;s.onload=chieu;s.onerror=dong;document.head.append(s)};
})();
