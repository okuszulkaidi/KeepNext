// KeepNext Service Worker v19
// - File aplikasi (same-origin): stale-while-revalidate + pemberitahuan ke halaman bila isinya berubah
// - Library CDN (versi tetap) & font: cache-first, disimpan sebagai respons CORS (bukan opaque)
// - Firebase Realtime DB / Auth / Storage API: tidak disentuh (langsung ke jaringan)
const VERSION = 'v19';
const CORE_CACHE = `keepnext-core-${VERSION}`;
const CDN_CACHE = `keepnext-cdn-${VERSION}`;

const CORE_ASSETS = [
  './',
  './index.html',
  './style.css',
  './tailwind-config.js',
  './app.js',
  './splash.js',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png',
  './favicon-32.png',
  './favicon-48.png'
];

// Dicoba saat install; kegagalan satu URL tidak membatalkan instalasi
const CDN_ASSETS = [
  'https://cdn.tailwindcss.com/3.4.17',
  'https://unpkg.com/lucide@0.460.0/dist/umd/lucide.min.js',
  'https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-app.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-auth.js',
  'https://www.gstatic.com/firebasejs/10.14.1/firebase-storage.js',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&family=Syne:wght@800&display=swap'
];

function isCdn(url) {
  const h = url.hostname;
  if (h === 'www.gstatic.com') return url.pathname.startsWith('/firebasejs/');
  return ['cdn.tailwindcss.com', 'unpkg.com', 'cdnjs.cloudflare.com', 'cdn.jsdelivr.net',
          'fonts.googleapis.com', 'fonts.gstatic.com'].includes(h);
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const core = await caches.open(CORE_CACHE);
    await core.addAll(CORE_ASSETS);
    const cdn = await caches.open(CDN_CACHE);
    await Promise.allSettled(CDN_ASSETS.map(async (u) => {
      const res = await fetch(new Request(u, { mode: 'cors', credentials: 'omit' }));
      if (res.ok) await cdn.put(u, res);
    }));
  })());
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys
      .filter((k) => k.startsWith('keepnext-') && k !== CORE_CACHE && k !== CDN_CACHE)
      .map((k) => caches.delete(k)));
    await self.clients.claim();
  })());
});

async function notifyClients() {
  const clients = await self.clients.matchAll({ type: 'window' });
  clients.forEach((c) => c.postMessage({ type: 'CONTENT_UPDATED' }));
}

async function sameBody(a, b) {
  try { return (await a.clone().text()) === (await b.clone().text()); } catch { return true; }
}

// Respons hasil redirect tidak boleh dipakai untuk navigasi; bungkus ulang bila perlu
async function cleanResponse(res) {
  if (!res || !res.redirected) return res;
  return new Response(await res.blob(), { status: res.status, statusText: res.statusText, headers: res.headers });
}

async function staleWhileRevalidate(event) {
  const req = event.request;
  const cache = await caches.open(CORE_CACHE);
  const isNav = req.mode === 'navigate';
  const cached = await cache.match(req, { ignoreSearch: isNav });

  const network = fetch(req).then(async (res) => {
    if (res && res.ok) {
      const changed = cached ? !(await sameBody(cached, res)) : false;
      await cache.put(req, res.clone());
      if (changed) notifyClients();
    }
    return res;
  }).catch(() => null);

  event.waitUntil(network);
  if (cached) return isNav ? cleanResponse(cached) : cached;
  const res = await network;
  if (res) return res;
  if (isNav) {
    const fallback = await cache.match('./index.html');
    if (fallback) return cleanResponse(fallback);
  }
  return new Response('Offline', { status: 503, statusText: 'Offline' });
}

async function cacheFirstCdn(event) {
  const req = event.request;
  const cache = await caches.open(CDN_CACHE);
  const hit = await cache.match(req.url);
  if (hit) return hit;
  try {
    // ambil ulang sebagai CORS supaya bisa di-cache tanpa kuota "opaque"
    const res = await fetch(new Request(req.url, { mode: 'cors', credentials: 'omit' }));
    if (res.ok) cache.put(req.url, res.clone());
    return res;
  } catch (_) {
    try { return await fetch(req); } catch (e) { return new Response('', { status: 504 }); }
  }
}

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  if (url.origin === self.location.origin) {
    event.respondWith(staleWhileRevalidate(event));
  } else if (isCdn(url)) {
    event.respondWith(cacheFirstCdn(event));
  }
  // selain itu (Firebase DB/Auth/Storage, dll.) langsung ke jaringan
});
