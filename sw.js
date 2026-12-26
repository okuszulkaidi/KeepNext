const CACHE_NAME = 'keepnext-v31';

const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './app.js',
  './ai-panel.js',
  './receipt.js',
  './style.css',
  './tailwind-config.js',
  './manifest.json',
  './favicon-32.png',
  './favicon-48.png',
  './apple-touch-icon.png',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  // CDN UI
  'https://cdn.tailwindcss.com/3.4.17',
  'https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js',
  // Modul Firebase SDK
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js'
];

self.addEventListener('install', (event) => {
  self.skipWaiting();
  event.waitUntil(
    caches.open(CACHE_NAME).then(async (cache) => {
      // Pastikan halaman utama tersimpan baik sebagai './' maupun './index.html'
      try {
        const res = await fetch('./index.html', { cache: 'reload' });
        if (res && res.ok) {
          const text = await res.clone().text();
          const headers = new Headers(res.headers);
          headers.set('Content-Type', 'text/html; charset=utf-8');
          const cleanRes = () => new Response(text, { status: 200, headers });
          await cache.put('./index.html', cleanRes());
          await cache.put('./', cleanRes());
        }
      } catch (e) {
        console.warn('[SW] Gagal pre-cache index.html:', e);
      }

      // Simpan aset lainnya
      return Promise.allSettled(
        ASSETS_TO_CACHE
          .filter((url) => url !== './' && url !== './index.html')
          .map((url) =>
            cache.add(url.startsWith('./') ? new Request(url, { cache: 'reload' }) : url).catch((err) => {
              console.warn('[SW] Gagal cache:', url, err);
            })
          )
      );
    })
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) => {
      return Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // Jangan intercept koneksi data Firebase
  if (
    url.hostname.includes('firebaseio.com') ||
    url.hostname.includes('firebasedatabase.app') ||
    url.hostname.includes('firebasestorage.app') ||
    url.hostname.includes('googleapis.com')
  ) {
    return;
  }

  // 1. Cache-first untuk CDN eksternal & Firebase SDK
  const isCdnOrSdk =
    url.hostname === 'cdn.tailwindcss.com' ||
    url.hostname === 'unpkg.com' ||
    url.hostname === 'cdnjs.cloudflare.com' ||
    url.hostname === 'www.gstatic.com';

  if (isCdnOrSdk) {
    event.respondWith(
      caches.match(req, { ignoreSearch: true }).then((cached) => {
        if (cached) return cached;
        return fetch(req).then((res) => {
          if (res && (res.ok || res.type === 'opaque')) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(req, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // 2. File aplikasi: tampilkan dari simpanan dulu (cepat). Versi baru masuk saat CACHE_NAME dinaikkan.
  const isPage = req.mode === 'navigate';
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(isPage ? './index.html' : req, { ignoreSearch: true });
      if (cached) return cached;
      const res = await fetch(req);
      if (res && res.ok && url.origin === self.location.origin) cache.put(isPage ? './index.html' : req, res.clone());
      return res;
    })
  );
});
