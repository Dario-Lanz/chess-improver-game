// Macht die Webseite zur App ohne Internet. Hält genau eine Fassung bereit; eine neue wird im Hintergrund geholt und gilt ab dem nächsten Start.
const VOR = "schachspiel-", NAME = VOR + "5a3f65005e62", DATEIEN = ["./", "manifest.webmanifest", "symbole/192.png", "symbole/512.png", "symbole/maske512.png", "symbole/apfel180.png"];
addEventListener("install", e => e.waitUntil((async () => {
  const c = await caches.open(NAME);
  await c.addAll(DATEIEN.map(u => new Request(u, { cache: "no-cache" })));
  // Passt die Seite nicht zu dieser Fassung (Veröffentlichung läuft noch), später erneut versuchen
  if (!(await (await c.match("./")).text()).includes('name="fassung" content="5a3f65005e62"')) { await caches.delete(NAME); throw new Error("Fassung passt nicht"); }
  await skipWaiting();
})()));
addEventListener("activate", e => e.waitUntil((async () => {
  for (const n of await caches.keys()) if (n.startsWith(VOR) && n !== NAME) await caches.delete(n);
  await clients.claim();
})()));
addEventListener("fetch", e => {
  const u = new URL(e.request.url), w = new URL("./", location.href);
  if (e.request.method !== "GET" || u.origin !== w.origin) return;
  const seite = e.request.mode === "navigate" && (u.pathname === w.pathname || u.pathname === w.pathname + "index.html");
  e.respondWith((async () => await (await caches.open(NAME)).match(seite ? w.href : e.request) || fetch(e.request))());
});
