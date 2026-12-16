/* enp travel · service worker */
const CACHE = 'enp-travel-v2';
const ASSETS = [
  './',
  './index.html',
  './css/style.css?v=2',
  './js/app.js?v=2',
  './manifest.webmanifest?v=2',
  './icons/world-dots.svg',
  './fonts/EBGaramond-latin.woff2',
  './fonts/EBGaramond-italic-latin.woff2',
  './icons/icon-192.png?v=2',
  './icons/icon-512.png?v=2'
];

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE).then(cache =>
      Promise.all(ASSETS.map(url => cache.add(url).catch(() => null)))
    ).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  /* 국기 이미지(flagcdn) 등 외부 요청은 브라우저에 맡긴다 */
  if (url.origin !== location.origin) return;
  /* 동기화 파일과 데이터는 항상 네트워크 */
  if (url.pathname.indexOf('/data/') > -1) return;

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(res => {
        const copy = res.clone();
        caches.open(CACHE).then(c => c.put('./index.html', copy)).catch(() => {});
        return res;
      }).catch(() => caches.match('./index.html').then(hit => hit || caches.match('./')))
    );
    return;
  }

  event.respondWith(
    caches.match(req, { ignoreSearch: false }).then(hit => {
      if (hit) return hit;
      return fetch(req).then(res => {
        if (res && res.ok && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE).then(c => c.put(req, copy)).catch(() => {});
        }
        return res;
      }).catch(() => hit);
    })
  );
});
