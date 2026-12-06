// kaynaklar.src.js -> kaynaklar.js, video listesini mevcut kaynaklar.js'ten koruyarak.
// Altyazı verisi (yt/) olmadan içerik düzenlemesi sonrası kullanılır: node tools/regen.js
const fs = require("fs"), path = require("path"), dir = path.join(__dirname, "..");
const load = (f) => { global.window = {}; eval(fs.readFileSync(path.join(dir, f), "utf8")); return window.KUVVET_KAYNAK; };
const old = load("kaynaklar.js"), K = load("kaynaklar.src.js");
K.videos = old.videos; if (K.lead.includes("__")) K.lead = old.lead;
const bad = [];
const walk = (o) => { if (Array.isArray(o)) return o.forEach(walk); if (o && typeof o === "object") { (o.ref || []).forEach((r) => { if (!K.refs[r]) bad.push(r); }); Object.values(o).forEach(walk); } };
walk([K.rules, K.muscles, K.supps, K.audit, K.guides, K.claims]);
if (bad.length) { console.error("tanımsız ref:", bad); process.exit(1); }
const out = "// Üretildi: kaynaklar.src.js + Ağırsağlam altyazı analizi. Elle düzenleme için kaynaklar.src.js'i değiştirip build.js'i çalıştır.\nwindow.KUVVET_KAYNAK = " + JSON.stringify(K, null, 1) + ";\n";
if (process.argv[2] === "--check") { console.log(out === fs.readFileSync(path.join(dir, "kaynaklar.js"), "utf8") ? "AYNI" : "FARKLI"); }
else { fs.writeFileSync(path.join(dir, "kaynaklar.js"), out); console.log("yazıldı, ref", Object.keys(K.refs).length); }
