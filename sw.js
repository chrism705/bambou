/* Copie hors ligne. Tout ce qui est gardé ici reste chiffré. */
const APP = "bambou-app-3", SON = "bambou-son-2";
const BASE = ["./", "app.bin", "cle.json", "manifest.webmanifest", "icone-180.png", "icone-192.png"];
self.addEventListener("install", (e) => e.waitUntil(caches.open(APP).then((c) => Promise.all(BASE.map((u) => c.add(new Request(u, { cache: "reload" }))))).then(() => self.skipWaiting())));
self.addEventListener("activate", (e) => e.waitUntil(caches.keys().then((k) => Promise.all(k.filter((n) => n.startsWith("bambou-") && n !== APP && n !== SON).map((n) => caches.delete(n)))).then(() => self.clients.claim())));
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin || /\/(prepo|sport|equilibre)\//.test(u.pathname)) return;
  if (u.pathname.includes("/a/")) {
    e.respondWith(caches.open(SON).then(async (c) => {
      const r = await c.match(u.href); if (r) return r;
      const n = await fetch(e.request); if (n.status === 200) e.waitUntil(c.put(u.href, n.clone()).catch(() => {}));
      return n;
    }));
    return;
  }
  e.respondWith(caches.open(APP).then(async (c) => {
    try { const r = await fetch(e.request, { cache: "no-cache" }); if (r.ok) e.waitUntil(c.put(e.request.mode === "navigate" ? "./" : e.request, r.clone())); return r; }
    catch (x) { return (await c.match(e.request.mode === "navigate" ? "./" : e.request)) || Response.error(); }
  }));
});
