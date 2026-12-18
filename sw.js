// 3B Teklif - çevrimdışı önbellek. index.html'i güncellediğinizde SURUM değerini artırın.
const SURUM = 'teklif-v21';
const DOSYALAR = [
  './', './index.html', './yonetim.html', './operasyon.html', './config.js', './manifest.webmanifest', './operasyon.webmanifest', './yonetim.webmanifest',
  './icon-192.png', './icon-512.png', './icon-operasyon-192.png', './icon-operasyon-512.png', './icon-yonetim-192.png', './icon-yonetim-512.png',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js'
];
self.addEventListener('install', e => {
  e.waitUntil(caches.open(SURUM).then(c => c.addAll(DOSYALAR)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== SURUM).map(x => caches.delete(x)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.hostname.endsWith('google.com') || u.hostname.endsWith('googleusercontent.com')) return;
  // Sayfa: önce ağ (güncel sürüm), yoksa önbellek. Kütüphaneler: önce önbellek.
  // Sayfalar ve config.js: önce ağ (her zaman güncel), çevrimdışıysa önbellek.
  if (e.request.mode === 'navigate' || u.pathname.endsWith('config.js')) {
    e.respondWith(fetch(e.request).then(r => { const k = r.clone(); caches.open(SURUM).then(c => c.put(e.request, k)); return r; })
      .catch(() => caches.match(e.request, { ignoreSearch: true }).then(r => r || caches.match(/operasyon/.test(u.pathname) ? './operasyon.html' : /yonetim/.test(u.pathname) ? './yonetim.html' : './index.html'))));
  } else {
    e.respondWith(caches.match(e.request).then(r => r || fetch(e.request)));
  }
});
