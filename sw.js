// Phần chạy nền: nhận thông báo đẩy khi trang đang đóng. Không lưu đệm trang.
importScripts('bao.js?v=2');
const ST={todo:'Chưa làm',doing:'Đang làm',blocked:'Đang vướng',done:'Xong'};
const str=x=>typeof x==='string'?x:'';
const wait=(p,ms)=>Promise.race([p,new Promise((_,no)=>setTimeout(no,ms,Error('slow')))]);
addEventListener('install',()=>skipWaiting());
addEventListener('activate',e=>e.waitUntil(clients.claim()));

async function updated(id){
  let t=null;try{t=/^[\w-]{1,40}$/.test(id)?await wait(Bao.get('tasks/'+id),8000):null}catch{}
  if(!t)return['Tiến độ Team Hoa','Vừa có cập nhật mới. Chạm để xem.'];
  const logs=Object.values(t.log||{}).filter(l=>l&&+l.t).sort((a,b)=>b.t-a.t),l=logs[0]||{};
  const what=[(ST[l.s||t.status]||'')+(l.k?' ('+str(l.k)+')':'')+(l.x?', đã truyền In':''),(+l.p||0)+'%',str(l.z)].filter(Boolean).join(', ');
  return[(logs.length<2?'Việc mới: ':'')+(str(t.title)||'Không tên'),(str(l.by)?str(l.by)+': ':'')+what+(str(l.n)?'\nGhi chú: '+str(l.n):'')];
}
async function remind(){
  let body='Mở trang để cập nhật phần việc của bạn.';
  try{const a=Object.values(await wait(Bao.get('tasks'),8000)||{}).filter(t=>t&&t.status!=='done');
    body=a.length?`Còn ${a.length} việc chưa xong: ${a.slice(0,3).map(t=>str(t.title)||'Không tên').join(', ')}${a.length>3?'…':''}. Chạm để cập nhật.`:'Mọi việc đều đã xong. Có việc mới thì thêm vào nhé.'}catch{}
  return['Đến giờ cập nhật tiến độ',body];
}
async function onPush(data){
  const show=(title,body,tag,id)=>registration.showNotification(title,{body,tag,renotify:true,icon:'icon-192.png',badge:'badge.png',lang:'vi',data:{id:id||''}});
  let m={};try{m=JSON.parse(data.message.message)||{}}catch{}
  const s=await registration.pushManager.getSubscription().catch(()=>null);
  if(m.k==='u'){
    // người vừa cập nhật đang mở trang thì không cần báo lại cho chính họ
    if(s&&m.b&&m.b===Bao.dev(s)&&(await clients.matchAll({type:'window'})).some(c=>c.visibilityState==='visible'))return;
    const id=str(m.id);await show(...await updated(id),'viec-'+id,id);
  }else if(m.k==='r')await show(...await remind(),'nhac');
  else if(m.k==='t')await show('Thông báo đã hoạt động','Máy này sẽ nhận tin khi có cập nhật và lời nhắc mỗi 2 giờ.','thu');
  else await show('Tiến độ Team Hoa','Mở trang để xem cập nhật mới.','khac');
  // nhân lúc thức: gia hạn đăng ký và hẹn tiếp các lần nhắc sau
  if(s&&m.k!=='u'&&m.k!=='t')await Promise.allSettled([Bao.join(s),Bao.plan()]);
}
addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}e.waitUntil(onPush(d))});
addEventListener('notificationclick',e=>{
  e.notification.close();const id=e.notification.data?.id||'';
  e.waitUntil((async()=>{
    const c=(await clients.matchAll({type:'window'}))[0];
    if(c){c.postMessage({viec:id});return c.focus()}
    return clients.openWindow('./'+(id?'?viec='+encodeURIComponent(id):''));
  })());
});
