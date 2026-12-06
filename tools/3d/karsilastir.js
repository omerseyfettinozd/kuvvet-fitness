// Detay haritaları önce/sonra: node karsilastir.js <cikti_klasoru> [id=squat] [kare=0]
const { chromium } = require("playwright-core");
const [out = ".", id = "squat", frac = "0"] = process.argv.slice(2);
const SHOTS = [ // [ad, hedef xyz, kamera xyz]
  ["tam", [0, 0.95, 0], [1.6, 1.3, 3.2]],
  ["omuz", [0.2, 1.38, 0.02], [0.55, 1.5, 0.75]],
  ["el", [0.62, 0.95, 0.05], [0.95, 1.05, 0.5]],
  ["govde", [0, 1.15, 0.08], [0.25, 1.2, 0.95]],
];
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome-stable", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  for (const det of ["0", "1"]) {
    const p = await b.newPage({ viewport: { width: 900, height: 900 } });
    await p.goto(`http://localhost:8765/?k3d_detay=${det}&t=${Date.now()}`, { waitUntil: "load" });
    await p.evaluate(async (id) => { const m = await import("/kas3d.js?v=" + Date.now()); window.__k3 = m; await m.open(id, { name: id }); }, id);
    await p.waitForFunction(() => document.querySelector(".k3d-load")?.hidden, null, { timeout: 60000 });
    await p.click(".k3d-play");
    await p.$eval(".k3d-scrub", (s, v) => { s.value = v; s.dispatchEvent(new Event("input", { bubbles: true })); }, Math.round(+frac * 1000));
    await p.evaluate(() => { document.querySelector(".k3d-kas").click(); });   // kas vurgusunu kapat: yalnız yüzey
    for (const [ad, t, c] of SHOTS) {
      await p.evaluate(([t, c]) => { const R = window.__k3._sahne(); R.controls.target.set(...t); R.camera.position.set(...c); R.controls.minDistance = 0.1; R.controls.update(); }, [t, c]);
      await p.waitForTimeout(400);
      await (await p.$(".k3d-stage canvas")).screenshot({ path: `${out}/${ad}-${det}.png` });
    }
    await p.close();
  }
  await b.close();
})().catch((e) => { console.error("HATA", e.message); process.exit(1); });
