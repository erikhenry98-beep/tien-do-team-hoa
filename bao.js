// Thông báo đẩy, dùng chung cho trang (index.html) và phần chạy nền (sw.js).
// Trang không có máy chủ nên nhờ dịch vụ miễn phí ntfy.sh chuyển thông báo. Chỉ mã số của việc được gửi qua ntfy;
// tên việc và ghi chú do điện thoại nhận tự đọc từ cơ sở dữ liệu.
{
const DB='https://bao-com-470f1-default-rtdb.asia-southeast1.firebasedatabase.app',NS='';
const NTFY='https://ntfy.sh',TOPIC='tdth-9f4c71be02d8a6e35b';
const KEY='BEMjM0sNxh41x0a6Lz3YaqkJ7AUhZefxsOQgw-at69i0fM1CybVBcj7-QQXf4N_tPCgFnOXdRbQ5jrSrr9Yg9Lc';
const HOURS=[8,10,12,14,16,18],AHEAD=48*36e5,VN=7*36e5; // giờ nhắc (giờ Việt Nam), hẹn trước tối đa 48 giờ
const url=p=>DB+'/tiendo/'+p+'.json'+NS;
const get=async p=>{const r=await fetch(url(p));if(!r.ok)throw Error('db '+r.status);return r.json()};
const dev=s=>s.endpoint.replace(/[^A-Za-z0-9]/g,'').slice(-12); // mã riêng của một máy
const post=async(topic,m,at)=>{const r=await fetch(NTFY+'/',{method:'POST',body:JSON.stringify({topic,message:JSON.stringify(m),...(at?{delay:String(Math.round(at/1000))}:{})})});if(!r.ok)throw Error('ntfy '+r.status)};
const slots=now=>{const out=[],d=new Date(now+VN);d.setUTCHours(0,0,0,0);
  for(let i=0;i<4;i++)for(const h of HOURS){const t=d.getTime()+i*864e5+h*36e5-VN;if(t>now+12e4&&t<now+AHEAD)out.push([new Date(t+VN).toISOString().slice(0,13).replace(/\D/g,''),t])}
  return out};
self.Bao={
  HOURS,get,dev,slots,
  // báo cho mọi máy: việc id vừa có cập nhật
  update:(id,from)=>post(TOPIC,{k:'u',id,b:from||''}),
  test:s=>post(TOPIC+'-'+dev(s),{k:'t'}),
  // khóa công khai của ntfy; không đọc được thì dùng khóa đã biết, lần mở sau sẽ tự đổi nếu khóa khác
  async key(){try{const r=await fetch(NTFY+'/v1/config');if(r.ok)return(await r.json()).web_push_public_key||KEY}catch{}return KEY},
  // đăng ký, hoặc gia hạn (ntfy xóa máy nào 60 ngày không gia hạn)
  async join(s){const j=s.toJSON(),r=await fetch(NTFY+'/v1/webpush',{method:'POST',body:JSON.stringify({endpoint:j.endpoint,auth:j.keys.auth,p256dh:j.keys.p256dh,topics:[TOPIC,TOPIC+'-'+dev(s)]})});if(!r.ok)throw Error('ntfy '+r.status)},
  leave(s){const j=s.toJSON();return fetch(NTFY+'/v1/webpush',{method:'DELETE',body:JSON.stringify({endpoint:j.endpoint,auth:j.keys.auth})})},
  // Hẹn sẵn các lần nhắc sắp tới. Máy nào giữ được chỗ trong tiendo/nhac/<giờ> thì máy đó hẹn, nên mỗi giờ chỉ có một lần nhắc.
  async plan(now=Date.now()){
    const have=await get('nhac')||{},old=slotKey(now-864e5);let n=0;
    for(const[k,t]of slots(now)){if(have[k])continue;
      const r=await fetch(url('nhac/'+k),{method:'PUT',headers:{'if-match':'null_etag'},body:JSON.stringify(now)});if(!r.ok){if(r.status===412)continue;throw Error('db '+r.status)}
      try{await post(TOPIC,{k:'r'},t);n++}catch(e){await fetch(url('nhac/'+k),{method:'DELETE'});throw e}}
    for(const k in have)if(k<old)await fetch(url('nhac/'+k),{method:'DELETE'});
    return n;
  }};
const slotKey=t=>new Date(t+VN).toISOString().slice(0,13).replace(/\D/g,'');
}
