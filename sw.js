const CACHE = 'catchvolley-v0210';
const FILES = ['./index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png'];

self.addEventListener('install', event => {
  const requests = FILES.map(path => new Request(new URL(path, self.registration.scope), {cache:'reload'}));
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE);
    await cache.addAll(requests);
    const page = await cache.match(requests[0]);
    if (!(await page.text()).includes('<meta name="catchvolley-version" content="0.2.10">')) {
      await caches.delete(CACHE);
      throw new Error('Ver.0.2.10 の index.html が配信されていません');
    }
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', event => {
  event.waitUntil(Promise.all(['catchvolley-v012', 'catchvolley-v020', 'catchvolley-v021', 'catchvolley-v022', 'catchvolley-v023', 'catchvolley-v024', 'catchvolley-v025', 'catchvolley-v026', 'catchvolley-v027', 'catchvolley-v028', 'catchvolley-v029'].map(key => caches.delete(key))).then(() => self.clients.claim()));
});

self.addEventListener('fetch', event => {
  const request = event.request;
  const url = new URL(request.url);
  const scope = self.registration.scope;
  if (request.method !== 'GET' || !url.href.startsWith(scope)) return;
  const home = request.mode === 'navigate' && [scope, new URL('index.html', scope).href].includes(url.origin + url.pathname);
  const asset = FILES.find(path => new URL(path, scope).href === url.origin + url.pathname);
  if (!home && !asset) return;
  // Use the installed files together so an incomplete deployment cannot replace the offline copy.
  event.respondWith(caches.open(CACHE).then(cache =>
    cache.match(new URL(home ? 'index.html' : asset, scope)).then(response => response || fetch(request))));
});











