// gemini-anim/web -> assets/3d ve kas3d-liste.js. Kullanım: node tools/3d/aktar.js
const fs = require("fs"), path = require("path");
const KOK = path.resolve(__dirname, "../.."), SRC = path.resolve(KOK, "../gemini-anim/web"), DST = path.join(KOK, "assets/3d");
const cp = (a, b) => { fs.mkdirSync(path.dirname(b), { recursive: true }); fs.copyFileSync(a, b); };
const m = JSON.parse(fs.readFileSync(path.join(SRC, "hareketler.json"), "utf8"));
const list = Array.isArray(m) ? m : m.hareketler;
cp(path.join(SRC, "karakter.glb"), path.join(DST, "karakter.glb"));
const ok = [];
for (const h of list) {
  const g = path.join(SRC, "hareket", h.id + ".glb"), k = path.join(SRC, "kas", h.id + ".png");
  if (!fs.existsSync(g)) { console.warn("eksik GLB:", h.id); continue; }
  cp(g, path.join(DST, "hareket", h.id + ".glb")); if (fs.existsSync(k)) cp(k, path.join(DST, "kas", h.id + ".png"));
  ok.push(h.id);
}
fs.writeFileSync(path.join(DST, "hareketler.json"), JSON.stringify(m));
fs.writeFileSync(path.join(KOK, "kas3d-liste.js"), "// 3B animasyonu olan hareketler (tools/3d/aktar.js üretir).\nwindow.KUVVET_3D = " + JSON.stringify(ok) + ";\n");
console.log(ok.length, "hareket aktarıldı:", ok.join(", "));
