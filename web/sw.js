'use strict';

const CACHE = 'pdm-v0.9.0';
const PRECACHE = ['./', 'icon.svg', 'manifest.webmanifest'];
const ASSET_RE = /\.(?:js|css|woff2?|svg|mp3|png|webmanifest)$/i;

self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE)
      .then(cache => Promise.all(PRECACHE.map(url => cache.add(url).catch(() => {}))))
      .catch(() => {})
      .then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter(key => key.startsWith('pdm-') && key !== CACHE)
        .map(key => caches.delete(key))
    );
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }
  if ((url.protocol !== 'http:' && url.protocol !== 'https:') || url.origin !== self.location.origin) {
    return;
  }

  const isHtml = request.mode === 'navigate' || url.pathname.endsWith('.html') || url.pathname.endsWith('/');
  if (isHtml) {
    event.respondWith((async () => {
      const cache = await caches.open(CACHE);
      try {
        const response = await fetch(request);
        if (response && response.ok && response.status !== 206) {
          await cache.put(request, response.clone()).catch(() => {});
        }
        return response;
      } catch {
        const fallback = (await cache.match(request))
          || (await caches.match(request, { ignoreSearch: true }))
          || (await caches.match('./'))
          || (await caches.match('index.html'));
        return fallback || Response.error();
      }
    })());
    return;
  }

  if (ASSET_RE.test(url.pathname)) {
    const hasVersion = url.searchParams.has('v');
    let revalidate = Promise.resolve();
    const responsePromise = (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request);
      const fetchAndStore = () => fetch(request).then(response => {
        if (response && response.ok && response.status !== 206) {
          return cache.put(request, response.clone()).catch(() => {}).then(() => response);
        }
        return response;
      });
      if (cached) {
        if (!hasVersion) revalidate = fetchAndStore().catch(() => {});
        return cached;
      }
      try {
        return await fetchAndStore();
      } catch {
        return Response.error();
      }
    })();
    event.respondWith(responsePromise);
    event.waitUntil(responsePromise.then(() => revalidate));
  }
});
