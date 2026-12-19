// Mis Finanzas · service worker: permite instalar la app y abrirla sin conexión.
// Siempre intenta traer la versión más nueva; si no hay internet, usa la guardada.
// Solo guarda los archivos de la app (nunca tus datos: esos van cifrados a Supabase).
const CACHE = 'mis-finanzas-v1';
const ARCHIVOS = ['./', 'supabase.js', 'manifest.webmanifest', 'icono-192.png', 'icono-512.png', 'apple-touch-icon.png', 'favicon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(ARCHIVOS)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(caches.keys()
    .then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});

self.addEventListener('fetch', e => {
  const req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // Supabase y demás: directo a internet
  const clave = req.mode === 'navigate' ? './' : req;
  e.respondWith(
    fetch(req, { cache: 'no-cache' }).then(res => {
      if (res.ok) { const copia = res.clone(); caches.open(CACHE).then(c => c.put(clave, copia)); }
      return res;
    }).catch(() => caches.match(clave).then(r => r || caches.match('./')))
  );
});
