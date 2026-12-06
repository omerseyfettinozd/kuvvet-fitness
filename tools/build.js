// kaynaklar.src.js + claims.json + sel.tsv -> kaynaklar.js
const fs = require("fs"), [src, claimsF, selF, out] = process.argv.slice(2);
global.window = {}; eval(fs.readFileSync(src, "utf8"));
const K = window.KUVVET_KAYNAK, claims = JSON.parse(fs.readFileSync(claimsF, "utf8")).filter((c) => c.ok !== false);
const title = Object.fromEntries(fs.readFileSync(selF, "utf8").trim().split("\n").map((l) => l.split("\t")).map((a) => [a[0], a[3].trim()]));
const used = new Set(), bad = [];
const walk = (o) => { if (Array.isArray(o)) return o.forEach(walk); if (o && typeof o === "object") { (o.vid || []).forEach(([v, t]) => { used.add(v); if (!claims.some((c) => c.video === v && Math.abs(c.t - t) <= 30)) bad.push(v + "@" + t); }); (o.ref || []).forEach((r) => { if (!K.refs[r]) bad.push("ref:" + r); }); Object.values(o).forEach(walk); } };
walk([K.rules, K.muscles, K.supps, K.audit, K.guides, K.claims]);
const analysed = [...new Set(claims.map((c) => c.video))];
K.videos = Object.fromEntries(analysed.filter((v) => title[v]).sort((a, b) => (used.has(b) - used.has(a)) || title[a].localeCompare(title[b], "tr")).map((v) => [v, title[v]]));
K.lead = K.lead.replace("__N__", analysed.length).replace("__C__", claims.length.toLocaleString("tr-TR"));
fs.writeFileSync(out, "// Üretildi: kaynaklar.src.js + Ağırsağlam altyazı analizi. Elle düzenleme için kaynaklar.src.js'i değiştirip build.js'i çalıştır.\nwindow.KUVVET_KAYNAK = " + JSON.stringify(K, null, 1) + ";\n");
console.log("video", analysed.length, "iddia", claims.length, "kullanılan video", used.size, "sorun", bad);
