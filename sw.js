// DigiCheck (digicheck.app): la app abre aunque no haya internet. Siempre pide lo nuevo primero.
const CACHE = 'digicheck-app-v1';
const BASE = ['/app/', '/app/index.html', '/manifest.webmanifest', '/img/icono.svg', '/img/icono_192.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(CACHE).then(c => c.addAll(BASE)).catch(() => {})); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;   // nada de otros sitios pasa por aquí
  e.respondWith(fetch(e.request).then(r => {
    if (r.ok && (u.pathname.startsWith('/app/') || u.pathname.startsWith('/img/') || u.pathname.startsWith('/fonts/'))) { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); }
    return r;
  }).catch(() => caches.match(e.request, { ignoreSearch: u.pathname.startsWith('/app/') }).then(r => r || (u.pathname.startsWith('/app/') ? caches.match('/app/') : undefined))));
});
