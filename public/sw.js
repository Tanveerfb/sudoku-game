// Offline play for Sudoku.
//
// Pages: network first, so a returning player gets the new build as soon as there is one;
// the cached copy is the fallback when offline. Build assets (/_next/static/) have hashed
// names and never change, so they are cache first. Bump CACHE to drop everything cached by an
// older worker.
const CACHE = 'sudoku-v2';
const PAGES = ['/', '/leaderboard'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(PAGES)));
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
  );
  self.clients.claim();
});

function putInCache(request, response) {
  if (response.ok) {
    const copy = response.clone();
    caches.open(CACHE).then((c) => c.put(request, copy));
  }
  return response;
}

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return;
  const url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.startsWith('/_next/static/')) {
    e.respondWith(
      caches.match(e.request).then((cached) => cached ?? fetch(e.request).then((res) => putInCache(e.request, res)))
    );
    return;
  }

  e.respondWith(
    fetch(e.request)
      .then((res) => putInCache(e.request, res))
      .catch(() =>
        caches
          .match(e.request)
          .then((cached) => cached ?? (e.request.mode === 'navigate' ? caches.match('/') : undefined))
          .then((res) => res ?? Response.error())
      )
  );
});
