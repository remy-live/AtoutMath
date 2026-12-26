// LE BANC SANS INTERNET. Le réseau d'abord, la copie ensuite : une version neuve se voit donc tout de suite, sans numéro à monter ici.
const NOM = 'banc-hors-ligne';
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', (e) => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', (e) => {
    if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
    e.respondWith((async () => { const c = await caches.open(NOM); try { const r = await fetch(e.request); if (r.ok) c.put(e.request, r.clone()); return r; } catch (x) { return (await c.match(e.request, { ignoreSearch: true })) || Response.error(); } })());
});
