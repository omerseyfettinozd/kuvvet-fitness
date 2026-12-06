// Belirli açı ve karelerden denetim: node bak.js <çıktı.jpg> id:yatay°:dikey°:kare,kare ...
const { chromium } = require("playwright-core");
const [out, ...specs] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome-stable", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 900, height: 900 } });
  await p.goto("http://localhost:8765/?t=" + Date.now());
  await p.evaluate(async () => { window.__k3 = await import("/kas3d.js?v=" + Date.now()); });
  const rows = [];
  for (const s of specs) {
    const [id, az, el, fr] = s.split(":");
    await p.evaluate(async (id) => { await window.__k3.open(id, {}); }, id);
    await p.waitForFunction(() => document.querySelector(".k3d-load")?.hidden, null, { timeout: 90000 });
    if ((await p.textContent(".k3d-play")) !== "▶") await p.click(".k3d-play");
    await p.evaluate(([az, el]) => { const R = window.__k3._sahne(), t = R.controls.target, d = R.camera.position.distanceTo(t), a = az * Math.PI / 180, e = el * Math.PI / 180; R.camera.position.set(t.x + d * Math.cos(e) * Math.sin(a), t.y + d * Math.sin(e), t.z + d * Math.cos(e) * Math.cos(a)); R.controls.update(); }, [+az, +el]);
    const shots = [];
    for (const f of fr.split(",")) {
      await p.$eval(".k3d-scrub", (x, v) => { x.value = v; x.dispatchEvent(new Event("input", { bubbles: true })); }, Math.round(+f * 1000));
      await p.waitForTimeout(900);
      shots.push((await (await p.$(".k3d-stage canvas")).screenshot({ type: "jpeg", quality: 85 })).toString("base64"));
    }
    rows.push([s, shots]); await p.evaluate(() => window.__k3.close());
  }
  const q = await b.newPage({ viewport: { width: 1500, height: 600 } });
  await q.setContent('<body style="margin:0;background:#F4F1EA;font:16px sans-serif">' + rows.map(([s, sh]) => `<div style="padding:4px 8px">${s}</div><div style="display:flex;gap:4px">${sh.map((x) => `<img src="data:image/jpeg;base64,${x}" style="width:${Math.floor(1480 / sh.length)}px">`).join("")}</div>`).join("") + "</body>");
  await q.screenshot({ path: out, fullPage: true, type: "jpeg", quality: 82 });
  await b.close();
})().catch((e) => { console.error("HATA", e.message); process.exit(1); });
