// Ghi âm thành chữ tiếng Việt, dùng bộ nhận giọng nói có sẵn của trình duyệt (Chrome gửi tiếng nói tới Google để đổi thành chữ).
// Trang không lưu âm thanh. Sau khi có chữ thì sửa theo cách nói của xưởng: size, #, RS, EVA, tên mã.
{
const SR=window.SpeechRecognition||window.webkitSpeechRecognition,android=/Android/i.test(navigator.userAgent);
const bare=x=>x.normalize('NFD').replace(/\p{M}/gu,'').replace(/đ/gi,'d').toLowerCase(),tight=x=>bare(x).replace(/[^a-z0-9]/g,'');
const far=(a,b)=>{let p=Array.from({length:b.length+1},(_,i)=>i);for(let i=1;i<=a.length;i++){const q=[i];for(let j=1;j<=b.length;j++)q[j]=Math.min(p[j]+1,q[j-1]+1,p[j-1]+(a[i-1]!==b[j-1]));p=q}return p[b.length]};
// ----- Số đọc bằng chữ: "một trăm lẻ năm" 105, "một không năm" 105, "không mười" 010 -----
const N={không:0,một:1,mốt:1,hai:2,ba:3,bốn:4,tư:4,năm:5,lăm:5,sáu:6,bảy:7,bẩy:7,tám:8,chín:9},NW=[...Object.keys(N),'mười','mươi','trăm','lẻ','linh'].join('|');
function num(t){
  const w=t.toLowerCase().split(/\s+/);if(w.every(x=>x in N))return w.length>1||N[w[0]]>0?w.map(x=>N[x]).join(''):null;
  let zero='',n=0,cur=null;if(w[0]==='không'&&w.length>1&&w[1]!=='trăm'){zero='0';w.shift()}
  for(const x of w){if(x==='trăm'){if(cur==null)return null;n+=cur*100;cur=null}else if(x==='mười'){if(cur!=null)return null;n+=10}else if(x==='mươi'){if(cur==null)return null;n+=cur*10;cur=null}else if(x==='lẻ'||x==='linh'){if(cur!=null)return null}else{if(cur!=null)return null;cur=N[x]}}
  return zero+(n+(cur||0));
}
const E='(?![\\p{L}\\p{N}])',S='(?<![\\p{L}\\p{N}])',re=(x,f='giu')=>new RegExp(x,f);
// Từ trong tên các mã đang có trên trang: mã có số (SKM-498A) và tên viết hoa không dấu (ANYLANDER)
function vocab(titles){
  const code=new Map,name=new Map;
  for(const t of titles)for(const w of t.split(/[\s()_+,]+/)){const k=tight(w);
    if(/\d/.test(k)&&/[a-z]/.test(k)&&k.length>=4)code.set(k,w);else if(/^[A-Z-]+$/.test(w)&&k.length>=4)name.set(k,w)}
  return{code,name};
}
function fix(text,titles=[]){
  let t=text.normalize('NFC').replace(/\s+/g,' ').trim();
  t=t.replace(re(`${S}(?:xai|saiz|sai zơ|sai dơ|sêz)(?=\\s+(?:\\d|${NW}))`),'size');
  t=t.replace(re(`${S}(size|số size)\\s+((?:(?:${NW})(?:\\s+|${E}))+)`),(m,a,b)=>{const n=num(b.trim());return n==null?m:a+' '+n+(/\s$/.test(b)?' ':'')});
  t=t.replace(re(`${S}((?:(?:${NW})\\s+)+)thăng${E}`),(m,b)=>{const n=num(b.trim());return n==null?m:n+' thăng'});
  t=t.replace(re(`(\\d{2,3})\\s*(?:dấu thăng|thăng|#)(?:\\s*([a-d])${E})?`),(m,n,c)=>n+'#'+(c||'').toUpperCase());
  t=t.replace(re(`${S}(?:3|ba)\\s*(?:d|đ|đê|dê)${E}`),'3D').replace(re(`${S}3\\s*d\\s*m${E}`),'3dm');
  t=t.replace(re(`${S}e\\s?v\\s?a${E}`),'EVA').replace(re(`${S}(?:r\\s?s|rờ sờ|e rờ ét)${E}`),'RS').replace(re(`${S}m\\s?c\\s?p${E}`),'MCP').replace(re(`${S}i\\s?p${E}`),'IP').replace(re(`${S}truyền in${E}`),m=>m[0]+'ruyền In');
  // tên mã: ghép 1 đến 5 từ liền nhau rồi so với tên mã; tên tiếng Anh dài thì cho phép nghe sai một hai chữ cái
  const V=vocab(titles),w=t.split(' ');
  for(let i=0;i<w.length;i++)for(let n=Math.min(5,w.length-i);n>0;n--){const g=w.slice(i,i+n),end=/[.,;:!?]*$/.exec(g.at(-1))[0],k=tight(g.join(''));let hit=V.code.get(k);
    if(!hit&&n<4&&k.length>=4&&/^[a-z]+$/.test(k)&&!g.some(x=>/[^\x00-\x7f]/.test(x)))for(const[a,b]of V.name)if(a[0]===k[0]&&far(a,k)<=(a.length>=8?2:a.length>=6?1:0)){hit=b;break}
    if(hit){w.splice(i,n,hit+end);break}}
  t=w.join(' ');
  t=t.replace(re(`\\s*[,.]?\\s*${S}(?:xuống dòng|xuống hàng)${E}[,.]?\\s*`),'\n').replace(re(`\\s*${S}dấu phẩy${E}`),',').replace(re(`\\s*${S}dấu chấm${E}`),'.').replace(re(`\\s*${S}(?:dấu )?hai chấm${E}`),':');
  return t.replace(/([.!?]\s+|\n)(\p{Ll})/gu,(m,a,b)=>a+b.toUpperCase());
}
// Trong các phương án của bộ nhận giọng nói, chọn phương án có nhiều từ của xưởng hơn, nếu độ chắc chắn không kém hẳn
const TERMS=/size|\d{2,3}#|EVA|(?<!\p{L})RS(?!\p{L})|MCP|3D|chỉnh lý|dán hoa|truyền In|khuôn|toàn lô|ưu tiên|mẫu|logo/giu;
function best(r,titles){
  const known=vocab(titles),pts=t=>(t.match(TERMS)||[]).length+t.split(' ').filter(w=>known.code.has(tight(w))||known.name.has(tight(w))).length;let top=null;
  for(let i=0;i<r.length;i++){const c=r[i].confidence||0,t=fix(r[i].transcript,titles),p=pts(t);if(i&&r[0].confidence&&c&&c<r[0].confidence-.15)continue;if(!top||p>top.p)top={t,p}}
  return top?.t||'';
}
let on=null; // lần ghi đang chạy
const WHY={'not-allowed':'Chưa được dùng micro. Bấm biểu tượng cạnh địa chỉ trang, chọn Quyền, bật Micro rồi thử lại.','service-not-allowed':'Trình duyệt này không cho nhận giọng nói. Hãy mở trang bằng Chrome.','audio-capture':'Không tìm thấy micro, hoặc ứng dụng khác đang dùng micro.','network':'Mạng yếu nên chưa đổi được tiếng nói thành chữ. Kiểm tra mạng rồi thử lại.','language-not-supported':'Trình duyệt này chưa nhận được tiếng Việt. Hãy mở trang bằng Chrome.'};
// o: {titles, text(chữ của một câu), live(chữ tạm), end(lý do dừng)}
function start(o){
  if(on)return;const me=on={o,want:true,quiet:0,done:[]};
  const run=()=>{
    const r=me.rec=new SR;let parts=[],heard=false,err='';
    r.lang='vi-VN';r.interimResults=true;r.maxAlternatives=5;r.continuous=!android; // Android lặp chữ khi ghi liên tục, nên ghi từng câu rồi tự nghe tiếp
    r.onresult=e=>{if(on!==me)return;
      // Có máy trả về nhiều bản dài dần của cùng một câu: bản sau bắt đầu giống bản trước thì chỉ giữ bản sau
      const a=[];for(const x of e.results){const raw=x[0].transcript.trim(),k=bare(raw);if(!k)continue;const p=a.at(-1);const again=p&&(k.startsWith(p.k)||p.k.startsWith(k)||(android&&k.split(' ').slice(0,2).join(' ')===p.k.split(' ').slice(0,2).join(' ')));if(again&&(android||!p.x.isFinal)){if(k.length>=p.k.length||!p.k.startsWith(k))a[a.length-1]={k,x}}else a.push({k,x})}
      parts=a.map(p=>p.x);heard=heard||a.length>0;o.live(parts.map(x=>x[0].transcript.trim()).join(' '));
    };
    r.onerror=e=>err=e.error;
    r.onend=()=>{if(on!==me||me.rec!==r)return;clearTimeout(me.t);
      const t=parts.map(x=>best(x,o.titles)).filter(Boolean).join(', ');parts=[];if(t)o.text(t);o.live('');
      me.quiet=heard?0:me.quiet+1;
      if(WHY[err])return finish(WHY[err]);if(!me.want)return finish('');
      if(me.quiet>=2)return finish('Không nghe thấy tiếng nói nên đã dừng ghi.');
      me.t=setTimeout(()=>{if(on===me)try{run()}catch{finish('Chưa ghi âm được, hãy thử lại.')}},heard?0:250)};
    r.start();
  };
  const finish=m=>{if(on!==me)return;on=null;clearTimeout(me.t);o.end(m);me.done.forEach(f=>f())};me.finish=finish;
  try{run()}catch(e){console.error(e);finish('Chưa ghi âm được, hãy thử lại.')}
}
// Dừng ghi; chờ câu cuối đổi thành chữ xong, tối đa 3 giây
const stop=()=>{const me=on;if(!me)return Promise.resolve();
  return new Promise(ok=>{me.done.push(ok);if(!me.want)return;me.want=false;clearTimeout(me.t);try{me.rec.stop()}catch{}me.t=setTimeout(()=>{if(on!==me)return;const r=me.rec;r.onend?.();if(on===me)me.finish('');try{r.abort()}catch{}},3000)})};
// Bỏ ngay, không lấy chữ nữa
const drop=()=>{const me=on;if(!me)return;on=null;clearTimeout(me.t);try{me.rec.abort()}catch{}me.o.end('');me.done.forEach(f=>f())};
window.GhiAm={ok:!!SR,start,stop,drop,fix,get on(){return!!on}};
}
