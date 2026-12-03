/* يعمل التطبيق بدون إنترنت بعد أول فتح */
const CACHE = 'tahadi30-v16';
const FILES = ['./', 'index.html', 'app.css', 'app.js', 'content.js', 'praytime.js', 'icons.js', 'quran.js', 'adhkar.js', 'fonts/amiri-quran.woff2', 'fonts/thmanyah-regular.otf', 'fonts/thmanyah-bold.otf', 'icon-180.png', 'icon-512.png', 'manifest.webmanifest'];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES))); self.skipWaiting(); });
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))));
  self.clients.claim();
});
/* الشبكة أولًا (لتصل التحديثات)، ثم النسخة المحفوظة عند انقطاع الإنترنت */
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || /\/(thabat|mizan|ejada|tartan|shawari|hara|monasiq|wamda|toti|qaada)\//.test(new URL(e.request.url).pathname)) return;
  e.respondWith(
    fetch(e.request).then(r => {
      const copy = r.clone();
      caches.open(CACHE).then(c => c.put(e.request, copy)).catch(() => {});
      return r;
    }).catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match('index.html')))
  );
});
