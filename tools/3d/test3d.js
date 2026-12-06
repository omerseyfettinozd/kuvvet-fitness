// 3B görüntüleyici görsel testi: node tools/3d/test3d.js <id> <çıktı_klasörü>
const { chromium } = require("playwright-core");
const [id = "squat", out = "."] = process.argv.slice(2);
(async () => {
  const b = await chromium.launch({ executablePath: "/usr/bin/google-chrome-stable", args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1100, height: 900 }, deviceScaleFactor: 1 });
  const logs = []; p.on("console", (m) => { if (["error", "warning"].includes(m.type())) logs.push(m.type() + ": " + m.text()); }); p.on("pageerror", (e) => logs.push("pageerror: " + e.message));
  await p.goto("http://localhost:8765/?t=" + Date.now(), { waitUntil: "load" });
  await p.evaluate(async (id) => { const m = await import("/kas3d.js?v=" + Date.now()); window.__k3 = m; await m.open(id, { name: id, tech: ["test"] }); }, id);
  await p.waitForFunction(() => document.querySelector(".k3d-load")?.hidden || /desteklemiyor|yüklenemedi/.test(document.querySelector(".k3d-load")?.textContent || ""), null, { timeout: 60000 });
  const info = await p.evaluate(() => ({ load: document.querySelector(".k3d-load").textContent, hidden: document.querySelector(".k3d-load").hidden, mus: document.querySelector(".k3d-mus").textContent }));
  console.log(JSON.stringify(info));
  // oynatmayı durdur, sürgüyle kareleri seç
  await p.click(".k3d-play");
  const stage = await p.$(".k3d-box");
  for (const [n, frac, view] of [["a", 0.0, null], ["b", 0.3, null], ["c", 0.5, null], ["d", 0.5, "yan"], ["e", 0.5, "arka"], ["f", 0.5, "on"]]) {
    if (view) { await p.click(`[data-view="${view}"]`); await p.waitForTimeout(900); }
    await p.$eval(".k3d-scrub", (s, v) => { s.value = v; s.dispatchEvent(new Event("input", { bubbles: true })); }, Math.round(frac * 1000));
    await p.waitForTimeout(500);
    await stage.screenshot({ path: `${out}/${id}-${n}.png` });
  }
  console.log(logs.slice(0, 15).join("\n") || "konsol temiz");
  await b.close();
})().catch((e) => { console.error("TEST HATASI", e.message); process.exit(1); });
