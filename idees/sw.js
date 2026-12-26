/* Copie hors ligne : le réseau d'abord, la copie gardée sinon. */
const APP = "idees-app-1";
const BASE = ["./", "nouveautes.json", "manifest.webmanifest", "icone-180.png", "icone-192.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(APP).then((c) => Promise.all(BASE.map((u) => c.add(new Request(u, { cache: "reload" }))))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith("idees-") && n !== APP).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(caches.open(APP).then(async (c) => {
    const cle = e.request.mode === "navigate" ? "./" : e.request;
    try { const r = await fetch(e.request, { cache: "no-cache" }); if (r.ok) e.waitUntil(c.put(cle, r.clone())); return r; }
    catch (x) { return (await c.match(cle)) || Response.error(); }
  }));
});
