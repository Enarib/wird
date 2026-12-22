// Rouvrir Wird sans réseau. Les comptages ne passent jamais par ici :
// ils vivent dans localStorage et partent vers Firebase (lib/synchro.ts).
const CACHE = "wird-1";
const FICHIERS_MAX = 120;

self.addEventListener("install", (e) => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(["/", "/hors-ligne.html"])));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches
      .keys()
      .then((noms) => Promise.all(noms.filter((n) => n !== CACHE).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("message", (e) => {
  const { page, fichiers = [] } = e.data ?? {};
  e.waitUntil(
    caches.open(CACHE).then(async (c) => {
      for (const u of new Set(fichiers)) if (!(await c.match(u))) await c.add(u).catch(() => {});
      if (page) await c.add(page).catch(() => {});
      // Les anciennes versions s'accumulent : on retire les plus vieux fichiers.
      const statiques = (await c.keys()).filter((r) => r.url.includes("/_next/static/"));
      await Promise.all(statiques.slice(0, -FICHIERS_MAX).map((r) => c.delete(r)));
    }),
  );
});

self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;

  if (url.pathname.startsWith("/_next/static/")) {
    e.respondWith(caches.match(e.request).then((r) => r ?? fetch(e.request)));
  } else if (e.request.mode === "navigate") {
    e.respondWith(
      fetch(e.request).catch(
        async () =>
          (await caches.match(url.pathname, { ignoreVary: true })) ?? (await caches.match("/hors-ligne.html")),
      ),
    );
  }
});
