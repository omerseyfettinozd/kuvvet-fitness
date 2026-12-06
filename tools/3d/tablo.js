// Tüm 3B hareketlerin kontak tablosu: node tablo.js <çıktı> [id,id,...]  (her hareket: başlangıç, ara, tepe)
const { chromium } = require("playwright-core");
const fs = require("fs"), path = require("path");
const KOK = path.resolve(__dirname, "../..");
const out = process.argv[2] || ".";
const m = JSON.parse(fs.readFileSync(path.join(KOK, "assets/3d/hareketler.json"), "utf8"));
const list = Array.isArray(m) ? m : m.hareketler;
const want = process.argv[3] ? process.argv[3].split(",") : list.map((h) => h.id);
const lib = (() => { global.window = {}; require(path.join(KOK, "data.js")); return window.KUVVET.builder.lib; })();
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome-stable", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 900, height: 900 } });
  const logs = []; p.on("pageerror", (e) => logs.push(e.message)); p.on("console", (x) => x.type() === "error" && logs.push(x.text()));
  await p.goto("http://localhost:8765/?t=" + Date.now(), { waitUntil: "load" });
  await p.evaluate(async () => { window.__k3 = await import("/kas3d.js?v=" + Date.now()); });
  const rows = [];
  for (const id of want) {
    const h = list.find((x) => x.id === id), faz = h.faz || [];
    let tepe = 0; faz.forEach((v, i) => { if (v > faz[tepe]) tepe = i; });
    const tf = faz.length ? tepe / faz.length : 0.5;
    await p.evaluate(async (id) => { await window.__k3.open(id, { name: id }); }, id);
    await p.waitForFunction(() => document.querySelector(".k3d-load")?.hidden, null, { timeout: 90000 }).catch(() => logs.push(id + ": yüklenmedi"));
    if ((await p.textContent(".k3d-play")) !== "▶") await p.click(".k3d-play");
    const shots = [];
    for (const f of [0, tf / 2 + (tf < 0.2 ? 0.1 : 0), tf]) {
      await p.$eval(".k3d-scrub", (s, v) => { s.value = v; s.dispatchEvent(new Event("input", { bubbles: true })); }, Math.round(f * 1000));
      await p.waitForTimeout(250);
      shots.push((await (await p.$(".k3d-stage canvas")).screenshot({ type: "jpeg", quality: 85 })).toString("base64"));
    }
    rows.push({ id, ad: (lib.find((x) => x.id === id) || {}).name || h.ad, shots });
    await p.evaluate(() => window.__k3.close());
    process.stdout.write(id + " ");
  }
  const q = await b.newPage({ viewport: { width: 1500, height: 800 } });
  const SAYFA = 6;
  for (let i = 0; i * SAYFA < rows.length; i++) {
    await q.setContent(`<body style="margin:0;background:#F4F1EA;font:600 20px sans-serif;color:#171615">` + rows.slice(i * SAYFA, (i + 1) * SAYFA).map((r) =>
      `<div style="padding:6px 8px 0">${r.ad} <span style="color:#888;font-weight:400">(${r.id})</span></div><div style="display:flex;gap:4px;padding:2px 8px">${r.shots.map((s) => `<img src="data:image/jpeg;base64,${s}" style="width:492px">`).join("")}</div>`).join("") + "</body>");
    await q.screenshot({ path: `${out}/tablo-${i + 1}.jpg`, fullPage: true, type: "jpeg", quality: 82 });
  }
  console.log("\n" + (logs.slice(0, 10).join("\n") || "konsol temiz"));
  await b.close();
})().catch((e) => { console.error("HATA", e.message); process.exit(1); });
