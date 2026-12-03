const version = '1.0.0';
const scope = self.registration.scope;
const prefix = 'thesis-mastery:' + scope + ':';
const cacheName = prefix + version;
const paths = [
  'index.html', 'manifest.json', 'assets/css/main.css',
  ...['academic','app','lab','practice','pwa','quick-cards','statistics','storage','training-storage','training','ui'].map(name => 'assets/js/' + name + '.js'),
  ...['icon.svg','icon-192.png','icon-512.png','icon-maskable.png'].map(name => 'assets/icons/' + name),
  ...['inventario','interface','fichas-visuales','fichas-ampliadas','defensa-academica','entrenamiento','glosario','guion', ...Array.from({length: 8}, (_,i) => 'modulo-0' + (i+1))].map(name => 'data/' + name + '.json')
];
const index = new URL('index.html', scope).href;
const resources = new Set(paths.map(path => new URL(path, scope).href));

self.addEventListener('install', event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll([...resources].map(url => new Request(url, {cache: 'reload'})))
  ));
});
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(key => key.startsWith(prefix) && key !== cacheName).map(key => caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener('message', event => {
  if (event.data === 'ACTIVATE_UPDATE') event.waitUntil(self.skipWaiting());
  if (event.data === 'GET_STATUS') event.ports[0]?.postMessage({version});
});
self.addEventListener('fetch', event => {
  const {request} = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  const entry = request.mode === 'navigate' && (url.origin + url.pathname === scope || url.origin + url.pathname === index);
  const target = entry ? index : url.href;
  if (!resources.has(target)) return;
  event.respondWith(caches.open(cacheName).then(async cache =>
    await cache.match(target) || fetch(request)
  ));
});
