// Máy gửi thông báo đẩy: giữ danh sách máy đã bật, gửi tin khi có cập nhật và nhắc theo giờ.
// Tin chỉ chứa mã số của việc; điện thoại tự đọc tên việc từ cơ sở dữ liệu.
import { DurableObject } from 'cloudflare:workers';

const MAX = 45; // gói miễn phí cho tối đa 50 yêu cầu ra ngoài mỗi lần chạy
const HOSTS = /^(fcm\.googleapis\.com|jmt17\.google\.com|updates\.push\.services\.mozilla\.com|web\.push\.apple\.com|[a-z0-9-]+\.notify\.windows\.com)$/;
const te = new TextEncoder();
const b64 = b => btoa(String.fromCharCode(...new Uint8Array(b))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const un = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const cat = (...a) => { const o = new Uint8Array(a.reduce((n, x) => n + x.length, 0)); let i = 0; for (const x of a) { o.set(x, i); i += x.length } return o };
const hkdf = async (salt, ikm, info, n) => new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']), n * 8));

// Mã hóa nội dung theo RFC 8291 (aes128gcm)
async function seal(sub, text) {
  const ua = un(sub.p), eph = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const pub = new Uint8Array(await crypto.subtle.exportKey('raw', eph.publicKey)), salt = crypto.getRandomValues(new Uint8Array(16));
  const peer = await crypto.subtle.importKey('raw', ua, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const ecdh = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: peer }, eph.privateKey, 256));
  const ikm = await hkdf(un(sub.a), ecdh, cat(te.encode('WebPush: info\0'), ua, pub), 32);
  const key = await crypto.subtle.importKey('raw', await hkdf(salt, ikm, te.encode('Content-Encoding: aes128gcm\0'), 16), 'AES-GCM', false, ['encrypt']);
  const iv = await hkdf(salt, ikm, te.encode('Content-Encoding: nonce\0'), 12);
  const body = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, key, cat(te.encode(text), Uint8Array.of(2))));
  return cat(salt, Uint8Array.of(0, 0, 16, 0, pub.length), pub, body);
}

export class May extends DurableObject {
  constructor(ctx, env) {
    super(ctx, env);
    this.sql = ctx.storage.sql; this.recent = [];
    this.sql.exec('CREATE TABLE IF NOT EXISTS may(e TEXT PRIMARY KEY,a TEXT,p TEXT,t INTEGER)');
    ctx.blockConcurrencyWhile(async () => {
      let k = await ctx.storage.get('khoa');
      if (!k) {
        const g = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
        k = { jwk: await crypto.subtle.exportKey('jwk', g.privateKey), pub: b64(await crypto.subtle.exportKey('raw', g.publicKey)) };
        await ctx.storage.put('khoa', k);
      }
      this.pub = k.pub;
      this.sign = await crypto.subtle.importKey('jwk', k.jwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']);
    });
  }
  key() { return this.pub }
  count() { return this.sql.exec('SELECT count(*) n FROM may').one().n }
  on(s) {
    if (!this.sql.exec('SELECT 1 FROM may WHERE e=?', s.e).toArray().length && this.count() >= MAX) return false;
    this.sql.exec('INSERT INTO may VALUES(?,?,?,?) ON CONFLICT(e) DO UPDATE SET a=excluded.a,p=excluded.p,t=excluded.t', s.e, s.a, s.p, Date.now());
    return true;
  }
  off(e) { this.sql.exec('DELETE FROM may WHERE e=?', e) }
  async push(s, m) {
    const u = new URL(s.e), now = Math.floor(Date.now() / 1000);
    const head = b64(te.encode('{"typ":"JWT","alg":"ES256"}')) + '.' + b64(te.encode(JSON.stringify({ aud: u.origin, exp: now + 43200, sub: this.env.SITE })));
    const sig = b64(await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, this.sign, te.encode(head)));
    const r = await fetch(s.e, { method: 'POST', headers: { Authorization: `vapid t=${head}.${sig}, k=${this.pub}`, 'Content-Encoding': 'aes128gcm', 'Content-Type': 'application/octet-stream', TTL: m.k === 'r' ? '3600' : '43200', Urgency: 'high' }, body: await seal(s, JSON.stringify(m)) });
    if (r.status === 404 || r.status === 410) this.off(s.e); // máy đã tắt thông báo hoặc gỡ trang
    if (!r.ok) console.warn('gửi lỗi', u.host, r.status, (await r.text()).slice(0, 200));
    return r.status;
  }
  async all(m) {
    if (m.k === 'u') { // chặn gửi dồn dập
      const now = Date.now(); this.recent = this.recent.filter(t => now - t < 60000);
      if (this.recent.length >= 30) return null; this.recent.push(now);
    }
    const a = this.sql.exec('SELECT e,a,p FROM may ORDER BY t DESC LIMIT ?', MAX).toArray();
    const r = await Promise.allSettled(a.map(s => this.push(s, m)));
    return { may: a.length, duoc: r.filter(x => x.value >= 200 && x.value < 300).length };
  }
}

// Nhắc cập nhật tạm nghỉ từ 17 giờ thứ bảy tới hết chủ nhật, giờ Việt Nam. Tin báo có cập nhật mới vẫn gửi bình thường.
const nghi = t => { const d = new Date(t + 7 * 36e5), n = d.getUTCDay(); return n === 0 || n === 6 && d.getUTCHours() >= 17 };
const may = env => env.MAY.get(env.MAY.idFromName('chinh'));
function readSub(b, env) {
  const e = b?.endpoint, a = b?.keys?.auth, p = b?.keys?.p256dh;
  if (![e, a, p].every(x => typeof x === 'string' && x.length < 1000)) return null;
  let u; try { u = new URL(e); if (un(a).length !== 16 || un(p).length !== 65) return null } catch { return null }
  return env.THU || (u.protocol === 'https:' && HOSTS.test(u.hostname)) ? { e, a, p } : null;
}

export default {
  async fetch(req, env) {
    const u = new URL(req.url), cors = { 'Access-Control-Allow-Origin': env.SITE, 'Access-Control-Allow-Methods': 'GET,POST', 'Access-Control-Max-Age': '86400', Vary: 'Origin' };
    const out = (d, status = 200) => Response.json(d, { status, headers: cors });
    if (req.method === 'OPTIONS') return new Response(null, { status: 204, headers: cors });
    if (req.method === 'GET' && u.pathname === '/key') return out({ key: await may(env).key() });
    if (req.method === 'GET' && u.pathname === '/') {
      // Lần mở đầu tiên: ghi địa chỉ của máy gửi để trang tiến độ tự tìm thấy
      await may(env).key();
      const at = env.DB + '/maygui.json', old = await (await fetch(at)).json();
      if (!old) await fetch(at, { method: 'PUT', body: JSON.stringify(u.origin) });
      const ok = !old || old === u.origin;
      return new Response(`<!doctype html><html lang="vi"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Máy gửi thông báo</title><body style="font:18px/1.5 system-ui;padding:24px;max-width:34em"><h1 style="font-size:24px">${ok ? 'Máy gửi thông báo đã chạy' : 'Đã có một máy gửi khác'}</h1><p>${ok ? `Số máy đang bật thông báo: ${await may(env).count()}. Giờ bạn mở lại trang tiến độ và bấm Bật thông báo.` : 'Trang tiến độ đang dùng máy gửi khác, nên máy này chưa được dùng.'}</p><p><a href="${env.SITE}/tien-do-team-hoa/">Mở trang tiến độ</a></p>`, { headers: { 'Content-Type': 'text/html;charset=utf-8' } });
    }
    if (req.method !== 'POST' || (req.headers.get('Origin') || env.SITE) !== env.SITE) return out({ loi: 'không có' }, 404);
    const t = await req.text(); let b; try { b = t.length < 4000 && JSON.parse(t) } catch {}
    if (!b) return out({ loi: 'sai dữ liệu' }, 400);
    if (u.pathname === '/update') {
      if (typeof b.id !== 'string' || !/^[\w-]{1,40}$/.test(b.id)) return out({ loi: 'sai mã việc' }, 400);
      const r = await may(env).all({ k: 'u', id: b.id, b: String(b.b || '').slice(0, 20) });
      return r ? out(r) : out({ loi: 'gửi quá nhanh' }, 429);
    }
    if (u.pathname === '/off') { await may(env).off(String(b.endpoint)); return out({ ok: true }) }
    const s = readSub(b, env); if (!s) return out({ loi: 'máy không hợp lệ' }, 400);
    if (u.pathname === '/on') return await may(env).on(s) ? out({ ok: true }) : out({ loi: 'đủ máy' }, 409);
    if (u.pathname === '/test') { const c = await may(env).push(s, { k: 't' }); return out({ ma: c }, c >= 200 && c < 300 ? 200 : 502) }
    return out({ loi: 'không có' }, 404);
  },
  async scheduled(c, env) { if (nghi(c.scheduledTime)) return console.log('nghỉ cuối tuần, không nhắc'); console.log('nhắc', JSON.stringify(await may(env).all({ k: 'r' }))) },
};
