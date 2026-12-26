// Thông báo đẩy, dùng chung cho trang (index.html) và phần chạy nền (sw.js).
// Máy gửi nằm trong thư mục may-gui, chạy trên Cloudflare; địa chỉ của nó ở tiendo/maygui.
// Chỉ mã số của việc đi qua máy gửi; điện thoại nhận tự đọc tên việc từ cơ sở dữ liệu.
{
const DB='https://bao-com-470f1-default-rtdb.asia-southeast1.firebasedatabase.app',NS='';
const OK=/^https:\/\/[a-z0-9-]+\.[a-z0-9-]+\.workers\.dev$/;
let at='';
const get=async p=>{const r=await fetch(DB+'/tiendo/'+p+'.json'+NS);if(!r.ok)throw Error('db '+r.status);return r.json()};
// địa chỉ máy gửi, hoặc '' nếu chưa có
const base=async()=>{if(!at){const u=await get('maygui');if(typeof u==='string'&&OK.test(u))at=u}return at};
const call=async(path,body)=>{const u=await base();if(!u)throw Error('may 0');const r=await fetch(u+path,body?{method:'POST',body:JSON.stringify(body)}:{});if(!r.ok)throw Error('may '+r.status);return r.json()};
const dev=s=>s.endpoint.replace(/[^A-Za-z0-9]/g,'').slice(-12); // mã riêng của một máy
self.Bao={
  get,base,dev,
  key:async()=>(await call('/key')).key,
  update:(id,from)=>call('/update',{id,b:from||''}), // báo cho mọi máy: việc id vừa có cập nhật
  join:s=>call('/on',s.toJSON()),
  leave:s=>call('/off',{endpoint:s.endpoint}),
  test:s=>call('/test',s.toJSON())
};
}
