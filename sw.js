/* Hilo Rojo · service worker: guarda el juego en el celular para jugar sin internet (app instalada o no).
   Se registra como sw.js?v=N (el mismo ?v= del juego): al subir el número se instala una copia nueva y se borra la vieja.
   - Al instalarse, lee index.html y propuesta.html y guarda todo lo que enlazan, más las grabaciones que nombra sonido.js.
   - Las páginas (HTML) van primero a la red, para que siempre llegue la versión nueva; sin red, salen de la copia.
   - Lo demás (CSS, JS con ?v=, audio, íconos) sale de la copia y, si no está, se baja y se guarda. */
const VERSION = new URL(self.location).searchParams.get('v') || '0';
const CACHE = 'hilorojo-' + VERSION, VOCES = 'hilorojo-voces';
const BASE = ['./', 'index.html', 'propuesta.html', 'manifest.webmanifest', 'icono.svg', 'icono-180.png', 'icono-192.png', 'icono-512.png'];

async function enlazados(pagina) {
  try {
    const html = await (await fetch(pagina, { cache: 'no-cache' })).text();
    return [...html.matchAll(/(?:src|href)="([^"#]+)"/g)].map(m => m[1]).filter(u => !/^(?:[a-z]+:|\/\/)/i.test(u));
  } catch (e) { return []; }
}
async function grabaciones() {
  try {
    const js = await (await fetch('js/sonido.js?v=' + VERSION, { cache: 'no-cache' })).text();
    return [...new Set([...js.matchAll(/'([\w-]+\.(?:mp3|wav))'/g)].map(m => 'audio/' + m[1]))];
  } catch (e) { return []; }
}

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const lista = new Set([...BASE, ...await enlazados('index.html'), ...await enlazados('propuesta.html'), ...await grabaciones()]);
    const c = await caches.open(CACHE);
    // de una en una: si alguna falla, las demás sí se guardan
    await Promise.all([...lista].map(u => c.add(new Request(u, { cache: 'no-cache' })).catch(() => null)));
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    for (const k of await caches.keys()) if (k.startsWith('hilorojo-') && k !== CACHE && k !== VOCES) await caches.delete(k);
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  const pagina = req.mode === 'navigate' || req.destination === 'document';
  if (pagina) {
    e.respondWith((async () => {
      try {
        const r = await fetch(req);
        if (r.ok) (await caches.open(CACHE)).put(new URL(req.url).pathname.endsWith('/') ? './' : req.url.split('?')[0], r.clone());
        return r;
      } catch (err) {
        // sin red: la página guardada, aunque traiga ?extra=… o ?demo=…
        return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('index.html')) || Response.error();
      }
    })());
    return;
  }
  /* Las voces actuadas no se bajan al instalar (pesan): se guardan cuando se oyen por primera vez, en una copia aparte
     que no se borra al cambiar de versión (su nombre sale del texto: si la línea cambia, el archivo es otro). */
  if (/\/voces\/[\w]+\.mp3$/.test(new URL(req.url).pathname)) {
    e.respondWith((async () => {
      const c = await caches.open(VOCES), guardada = await c.match(req);
      if (guardada) return guardada;
      const r = await fetch(req);
      if (r.ok) c.put(req, r.clone());
      return r;
    })());
    return;
  }
  e.respondWith((async () => {
    const guardada = await caches.match(req) || (req.url.includes('/audio/') ? await caches.match(req, { ignoreSearch: true }) : null);
    if (guardada) return guardada;
    const r = await fetch(req);
    if (r.ok && r.type === 'basic') (await caches.open(CACHE)).put(req, r.clone());
    return r;
  })());
});
