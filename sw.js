/* 卡羅＠寫作系統：離線使用。同站的 GET 請求先試網絡（拿到最新版並存一份），沒有網絡時用存下的那份。
   模組不經這裏：安裝後已保存在 IndexedDB。 */
const CACHE = 'kv-site-3';
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(['./']).catch(() => {}))); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET' || u.origin !== location.origin || u.searchParams.has('bc')) return; /* ?bc＝查有沒有新版，直接走網絡，不經快取 */
  const home = u.pathname.endsWith('/') || u.pathname.endsWith('/index.html');
  /* 每次都向網站確認有沒有新版（瀏覽器快取可能留着舊檔十分鐘） */
  /* 伺服器轉址（例：/room.html → /room）時，頁面導覽不能收「跟隨過轉址的回應」（瀏覽器會顯示網頁離線），改回一個轉址讓瀏覽器自己去新網址（#… 會保留） */
  e.respondWith(fetch(r.url, { cache: 'no-cache', credentials: 'same-origin' }).then(res => { if (res.redirected && r.mode === 'navigate') return Response.redirect(res.url, 307); if (res.ok && res.type === 'basic') { const c = res.clone(); caches.open(CACHE).then(ca => ca.put(home ? './' : r, c)); } return res; })
    .catch(() => caches.match(home ? './' : r, { ignoreSearch: true }).then(m => m || Response.error())));
});
