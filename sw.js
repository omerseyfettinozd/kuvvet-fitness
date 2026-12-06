// KUVVET çevrimdışı önbellek. Dosyalar değişince SURUM'ü artır.
const SURUM = "kuvvet-2026-12-06c";
const TEMEL = ["./", "index.html", "styles.css", "data.js", "kaynaklar.js", "kas3d-liste.js", "app.js", "manifest.webmanifest", "assets/icon.svg", "assets/icon-192.png", "assets/images/hero_barbell.webp", "assets/images/training_biomechanics.webp", "assets/images/nutrition_prep.webp", "assets/images/recovery_cardio.webp", "assets/images/kas-on-gri.webp", "assets/images/kas-on-kirmizi.webp", "assets/images/kas-on-kimlik.png", "assets/images/kas-arka-gri.webp", "assets/images/kas-arka-kirmizi.webp", "assets/images/kas-arka-kimlik.png", "assets/images/kaslar.json"];
self.addEventListener("install", (e) => { e.waitUntil(caches.open(SURUM).then((c) => c.addAll(TEMEL)).then(() => self.skipWaiting())); });
self.addEventListener("activate", (e) => { e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== SURUM).map((k) => caches.delete(k)))).then(() => self.clients.claim())); });
// Önce ağ (güncel kalır), ağ yoksa önbellek. Google Fonts da önbelleğe alınır.
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || !(u.origin === location.origin || /fonts\.(googleapis|gstatic)\.com$/.test(u.hostname))) return;
  e.respondWith(fetch(e.request).then((r) => { if (r.ok || r.type === "opaque") { const k = r.clone(); caches.open(SURUM).then((c) => c.put(e.request, k)); } return r; })
    .catch(() => caches.match(e.request, { ignoreSearch: true }).then((r) => r || (e.request.mode === "navigate" ? caches.match("index.html") : Response.error()))));
});
