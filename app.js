(function () {
  "use strict";
  const K = window.KUVVET, S = window.KUVVET_KAYNAK;
  if (!K || !S) return;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const tr = (n, d = 1) => Number(n).toLocaleString("tr-TR", { maximumFractionDigits: d });
  const store = {
    get(k, f) { try { const v = JSON.parse(localStorage.getItem(k)); return v == null ? f : v; } catch { return f; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* gizli pencere */ } }
  };
  const activate = (box, sel, val, attr) => $$(sel, box).forEach((b) => { const on = b.dataset[attr] === String(val); b.classList.toggle("active", on); b.setAttribute("aria-pressed", String(on)); });
  // Kanıt düzeyi yalnızca iki yerde, bağlama uygun sözcükle gösterilir: takviyede "işe yarar mı", iddiada "doğru mu".
  const SUPP = { guclu: "İşe yarar", karisik: "Duruma bağlı", zayif: "Gereksiz" };
  const CLAIM = { guclu: "Doğru", karisik: "Kısmen doğru", zayif: "Desteklenmiyor" };
  const ev = (k, L) => L[k] ? `<span class="ev ${k}"><i></i><i></i><i></i>${L[k]}</span>` : "";
  const refLink = (id) => { const r = S.refs[id]; return r ? `<a href="${r.url}" target="_blank" rel="noopener" data-ref="${id}">${esc(r.short)}</a>` : ""; };
  // Sitede yalnızca hakemli yayınlar kaynak olarak gösterilir.
  const refs = (o) => { const a = (o.ref || []).map(refLink).filter(Boolean); return a.length ? `<div class="refs"><span class="refs-k">Kaynak</span>${a.join("")}</div>` : `<div class="refs refs--none"><span class="refs-k">Uygulama önerisi</span><span>Doğrudan bir çalışmaya dayanmıyor.</span></div>`; };

  // ---------- arayüz çekirdeği: bildirim, pencere, tema, kaynak önizleme ----------
  // Kısa bildirim; isteğe bağlı "Geri al".
  let toastT = 0;
  function toast(msg, undo) {
    let t = $("#toast"); if (!t) { t = document.createElement("div"); t.id = "toast"; t.className = "toast"; t.setAttribute("role", "status"); t.setAttribute("aria-live", "polite"); document.body.append(t); }
    t.innerHTML = `<span>${esc(msg)}</span>${undo ? `<button type="button">Geri al</button>` : ""}`;
    t.classList.add("show"); clearTimeout(toastT);
    if (undo) $("button", t).addEventListener("click", () => { undo(); t.classList.remove("show"); }, { once: true });
    toastT = setTimeout(() => t.classList.remove("show"), undo ? 6000 : 2600);
  }
  // Tarayıcı pencereleri yerine site içi pencere. input verilirse metin döner, yoksa true/false.
  // ---------- 3B hareket görüntüleyici (kas3d.js yalnız açılınca yüklenir) ----------
  const SHOW_3D = false;
  const K3D = new Set(window.KUVVET_3D || []);
  const btn3d = (id) => (SHOW_3D && K3D.has(id) ? `<button type="button" class="btn-3d" data-3d="${id}" aria-label="Hareketi 3B izle"><span aria-hidden="true">◈</span> 3B izle</button>` : "");
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-3d]"); if (!b) return;
    e.preventDefault();
    const id = b.dataset["3d"], L = window.KUVVET.builder, x = L.lib.find((o) => o.id === id) || {};
    import("./kas3d.js").then((m) => m.open(id, { name: x.name, tech: L.tech[id] || (x.note ? [x.note] : []) })).catch(() => toast("3B görüntüleyici yüklenemedi"));
  });
  if (SHOW_3D) document.addEventListener("pointerover", (e) => { const b = e.target.closest && e.target.closest("[data-3d]"); if (b && !b.dataset.warm) { b.dataset.warm = 1; import("./kas3d.js").then((m) => m.preload(b.dataset["3d"])).catch(() => {}); } }, { passive: true });

  function dialog({ title, text = "", input, ok = "Tamam", cancel = "Vazgeç", danger = false }) {
    return new Promise((res) => {
      const d = document.createElement("dialog"); d.className = "kdialog";
      d.innerHTML = `<form method="dialog"><h3>${esc(title)}</h3>${text ? `<p>${esc(text)}</p>` : ""}${input !== undefined ? `<input name="v" value="${esc(input)}" maxlength="40" autocomplete="off">` : ""}<div class="kdialog-btns">${cancel ? `<button value="no" class="btn btn-outline" type="submit">${esc(cancel)}</button>` : ""}<button value="ok" class="btn ${danger ? "btn-danger" : "btn-primary"}" type="submit">${esc(ok)}</button></div></form>`;
      document.body.append(d);
      d.addEventListener("close", () => { const v = d.returnValue === "ok"; const val = input !== undefined ? (v ? $("input", d).value.trim() : null) : v; d.remove(); res(val); });
      d.showModal(); const f = $("input", d) || $('button[value="ok"]', d); f.focus(); if (f.select) f.select();
    });
  }
  const alertBox = (title, text) => dialog({ title, text, cancel: "" });

  // Tema: açık varsayılan; seçim saklanır.
  const themeBtn = $("#themeToggle");
  const applyTheme = (t) => { document.documentElement.dataset.theme = t; themeBtn && themeBtn.setAttribute("aria-label", t === "dark" ? "Açık temaya geç" : "Koyu temaya geç"); const m = $('meta[name="theme-color"]'); if (m) m.content = t === "dark" ? "#0E0E0D" : "#141413"; };
  applyTheme(store.get("kuvvet_theme", "light")); // Sitenin kimliği açık tema; koyu tema isteğe bağlı.
  themeBtn && themeBtn.addEventListener("click", () => { const t = document.documentElement.dataset.theme === "dark" ? "light" : "dark"; store.set("kuvvet_theme", t); applyTheme(t); });

  // Kaynak önizleme: üzerine gelince ya da dokununca künye görünür; dokunmatikte ilk dokunuş önizler.
  const refTip = document.createElement("div"); refTip.className = "ref-tip"; refTip.setAttribute("role", "tooltip"); document.body.append(refTip);
  let tipFor = null;
  function showTip(a) {
    const r = S.refs[a.dataset.ref]; if (!r) return;
    refTip.innerHTML = `<strong>${esc(r.short)}</strong><span>${esc(r.full)}</span><a href="${r.url}" target="_blank" rel="noopener">Yayını aç →</a>`;
    refTip.classList.add("show"); tipFor = a;
    const b = a.getBoundingClientRect(), w = Math.min(340, innerWidth - 24);
    refTip.style.width = w + "px"; refTip.style.left = Math.max(12, Math.min(innerWidth - w - 12, b.left)) + "px";
    const below = b.bottom + 8 + refTip.offsetHeight < innerHeight; refTip.style.top = (below ? b.bottom + 8 : b.top - refTip.offsetHeight - 8) + "px";
  }
  const hideTip = () => { refTip.classList.remove("show"); tipFor = null; };
  const touch = matchMedia("(hover: none)").matches;
  document.addEventListener("mouseover", (e) => { const a = e.target.closest("a[data-ref]"); if (a && !touch) showTip(a); else if (!e.target.closest(".ref-tip") && tipFor && !touch) hideTip(); });
  document.addEventListener("focusin", (e) => { const a = e.target.closest("a[data-ref]"); a ? showTip(a) : !e.target.closest(".ref-tip") && hideTip(); });
  document.addEventListener("click", (e) => { const a = e.target.closest("a[data-ref]"); if (a && touch && tipFor !== a) { e.preventDefault(); showTip(a); } else if (!e.target.closest(".ref-tip") && !a) hideTip(); });
  addEventListener("scroll", () => tipFor && hideTip(), { passive: true });

  // ---------- antrenman merkezi sekmeleri: günlük, oluşturucu, sayaç ----------
  const PANELS = ["sayac", "gunluk", "olustur"];
  function goPanel(id, scroll = true) {
    if (!PANELS.includes(id)) return;
    PANELS.forEach((p) => { const on = p === id; const el = document.getElementById(p); if (el) el.hidden = !on; const t = document.getElementById("mt-" + p); if (t) { t.setAttribute("aria-selected", String(on)); t.tabIndex = on ? 0 : -1; } });
    store.set("kuvvet_panel", id);
    if (scroll) document.getElementById("merkez")?.scrollIntoView({ block: "start" });
  }
  document.addEventListener("click", (e) => {
    const t = e.target.closest(".m-tabs [data-panel]"); if (t) return goPanel(t.dataset.panel, false);
    const a = e.target.closest('a[href="#gunluk"], a[href="#olustur"], a[href="#sayac"]'); if (!a) return;
    e.preventDefault(); goPanel(a.getAttribute("href").slice(1)); history.replaceState(null, "", a.getAttribute("href"));
  });
  document.querySelector(".m-tabs")?.addEventListener("keydown", (e) => {
    if (!["ArrowLeft", "ArrowRight"].includes(e.key)) return;
    const cur = PANELS.findIndex((p) => !document.getElementById(p).hidden), nx = PANELS[(cur + (e.key === "ArrowRight" ? 1 : PANELS.length - 1)) % PANELS.length];
    goPanel(nx, false); document.getElementById("mt-" + nx).focus();
  });
  goPanel(PANELS.includes(location.hash.slice(1)) ? location.hash.slice(1) : store.get("kuvvet_panel", "gunluk"), PANELS.includes(location.hash.slice(1)));

  // ---------- menü ----------
  const navToggle = $("#navToggle"), navLinks = $("#navLinks");
  navToggle.addEventListener("click", () => { const o = navLinks.classList.toggle("open"); navToggle.setAttribute("aria-expanded", String(o)); });
  $$("a", navLinks).forEach((a) => a.addEventListener("click", () => { navLinks.classList.remove("open"); navToggle.setAttribute("aria-expanded", "false"); }));

  // ---------- 01 kurallar ----------
  $("#rules").innerHTML = S.rules.map((r, i) => `<article class="pillar-card"><span class="pillar-num">${String(i + 1).padStart(2, "0")} / ${r.tag}</span><h3>${r.title}</h3><p>${r.text}</p>${refs(r)}<div class="pillar-stat">${r.do}</div></article>`).join("");
  $("#metricRefs").textContent = Object.keys(S.refs).length;

  // ---------- hacim ----------
  function volume(days) {
    const v = {};
    days.forEach((d) => d.ex.forEach((x) => Object.entries(K.P[x.p]).forEach(([m, w]) => { v[m] = (v[m] || 0) + w * x.sets * d.x; })));
    return v;
  }
  function volHtml(days, beginner) {
    const v = volume(days), max = 20, k = beginner ? 0.5 : 1;
    return `<div class="vol-block"><h4>Kas başına haftalık set (ana kas 1, yardımcı kas 0,5)</h4><div class="vol">` + S.muscles.map((m) => {
      const n = v[m.id] || 0, lo = m.sets[0] * k, hi = m.sets[1], c = n < lo - 0.01 ? "low" : n > hi + 0.01 ? "high" : "ok";
      return `<div class="vrow ${c}"><span>${m.name}</span><div class="track"><div class="range" style="left:${(lo / max) * 100}%;width:${((hi - lo) / max) * 100}%"></div><div class="val" style="width:${Math.min(100, (n / max) * 100)}%"></div></div><span class="st">${tr(n)} set<span class="tgt">, ${c === "low" ? "hedef altı" : c === "high" ? "hedef üstü" : "hedefte"}</span></span></div>`;
    }).join("") + `</div><p class="vol-note">Taralı alan hedef aralık; yeşil aralıkta, sarı altında, kırmızı üstünde. ${beginner ? "Yeni başlayan veya kas koruma (definasyon) için alt sınır yarıya indirildi. " : ""}Kas başına aralıklar uygulama önerisidir: hacim arttıkça kazanç azalarak sürer (${refLink("pelland")}), ama her kas için ayrı ölçülmüş bir aralık yok.</p></div>`;
  }

  // ---------- program kartı ----------
  const cutSets = (n, on) => (on ? Math.max(1, Math.min(2, n - 1)) : n);
  const withCut = (days, on) => days.map((d) => ({ ...d, ex: d.ex.map((x) => ({ ...x, sets: cutSets(x.sets, on) })) }));
  const btnVideo = (url, name) => (url ? `<a class="btn-video" href="${esc(url)}" target="_blank" rel="noopener noreferrer" aria-label="${esc(name)} gerçek insan videosu"><span aria-hidden="true">▶</span> Gerçek video</a>` : "");
  const videoFor = (x) => {
    if (!x) return "";
    if (x.video) return x.video;
    const B = K.builder, vids = B.videos || {};
    if (x.id && x.id !== CUSTOM && vids[x.id]) return vids[x.id];
    const nm = String(x.name || x.n || "").toLocaleLowerCase("tr");
    const cat = x.cat || P2C[x.p] || "";
    const hit = B.lib.filter((o) => (!cat || o.cat === cat) && nm.includes(o.name.toLocaleLowerCase("tr"))).sort((p, q) => q.name.length - p.name.length)[0]
      || B.lib.filter((o) => nm.includes(o.name.toLocaleLowerCase("tr"))).sort((p, q) => q.name.length - p.name.length)[0];
    return hit && vids[hit.id] ? vids[hit.id] : "";
  };
  const isBwEx = (e) => {
    const B = K.builder, lib = e.id && B.lib.find((o) => o.id === e.id);
    return (lib && lib.eq === "vucut") || /şınav|barfiks|chin-up|nordic|crunch|havlu|su şişesi|çanta|vücut ağırlığı|calf raise|split squat|glute bridge|dips|sissy/i.test(e.n || e.name || "");
  };
  const exActions = (x) => {
    const v = videoFor(x), a = (x.id ? btn3d(x.id) : "") + btnVideo(v, x.name);
    return a ? `<div class="ex-actions">${a}</div>` : "";
  };
  const daysHtml = (days, head) => `<div class="days-grid">` + days.map((d) => `<div class="day-card"><div class="day-card-head"><h4>${d.title}</h4><span class="mono" style="font-size: 0.72rem; color: var(--ink-secondary);">${d.focus || ""}${d.x !== 1 ? `${d.focus ? " · " : ""}haftada ort. ${tr(d.x)} kez` : ""}</span></div><table class="day-table"><thead><tr><th>${head}</th><th>Set × Tekrar</th></tr></thead><tbody>` +
    d.ex.map((x) => `<tr><td><strong>${x.name}</strong>${x.note ? `<span class="ex-note">${x.note}</span>` : ""}${exActions(x)}</td><td class="mono" style="white-space: nowrap;">${x.sets} × ${x.reps}</td></tr>`).join("") + `</tbody></table></div>`).join("") + `</div>`;
  const planText = (name, info, days) => [`KUVVET | ${name}`, ...info, "", ...days.flatMap((d) => [`=== ${d.title}${d.focus ? ` (${d.focus})` : ""} ===`, ...d.ex.map((x) => `- ${x.name}: ${x.sets}x${x.reps}${x.note ? ` (${x.note})` : ""}`), ""])].join("\n");
  async function copy(btn, text) {
    const old = btn.textContent; let ok = false;
    try { await navigator.clipboard.writeText(text); ok = true; } catch {
      const t = document.createElement("textarea"); t.value = text; t.style.cssText = "position:fixed;opacity:0"; document.body.append(t); t.select();
      try { ok = document.execCommand("copy"); } catch { /* desteklenmiyor */ } t.remove();
    }
    btn.textContent = ok ? "Panoya Kopyalandı" : "Kopyalanamadı"; toast(ok ? "Panoya kopyalandı" : "Kopyalanamadı; metni elle seç"); setTimeout(() => { btn.textContent = old; }, 2000);
  }

  // ---------- 02 programlar ----------
  let cut = store.get("kuvvet_cut", false), prog = store.get("kuvvet_prog", "upper-lower-4"), dayF = "all", lvlF = "all";
  if (!K.programs.some((p) => p.id === prog)) prog = "upper-lower-4";
  const cutBox = $("#cutModeToggle"), cutLbl = $("#cutToggleLabel");
  function renderProgs() {
    activate($("#dayFilters"), ".pill-btn", dayF, "days"); activate($("#lvlFilters"), ".pill-btn", lvlF, "lvl");
    const LV = { "Yeni başlayan": 0, Orta: 1, "İleri": 2 };
    const list = K.programs.filter((p) => (dayF === "all" || String(p.days) === dayF) && (lvlF === "all" || p.level === lvlF)).sort((p, q) => p.days - q.days || (LV[p.level] ?? 9) - (LV[q.level] ?? 9));
    if (!list.length) { $("#programTabs").innerHTML = ""; $("#programDetail").innerHTML = `<p style="color: var(--ink-secondary);">Bu gün sayısı ve seviyede hazır program yok. Filtreyi değiştir ya da <a href="#olustur" style="color: var(--accent-terracotta);">program oluşturucuyu</a> kullan.</p>`; return; }
    if (!list.some((p) => p.id === prog)) prog = list[0].id;
    $("#programTabs").innerHTML = list.map((p) => `<button class="prog-card-btn ${p.id === prog ? "active" : ""}" data-id="${p.id}" aria-pressed="${p.id === prog}"><span class="prog-card-meta">${p.days} GÜN / HAFTA · ${p.level}</span><span class="prog-card-title">${p.name}</span></button>`).join("");
    $$("#programTabs button").forEach((b) => b.addEventListener("click", () => { prog = b.dataset.id; store.set("kuvvet_prog", prog); renderProgs(); }));
    const p = K.programs.find((x) => x.id === prog), days = withCut(p.plan, cut);
    cutBox.checked = cut; cutLbl.classList.toggle("is-on", cut);
    $("#programDetail").innerHTML = `<div class="program-detail-head"><div><span class="eyebrow">${p.days} gün / hafta · ${p.forWho}</span><h3 style="font-size: 1.55rem; margin-bottom: 8px;">${p.name}</h3><p style="color: var(--ink-secondary); max-width: 680px; font-size: 0.94rem;">${p.summary}</p><div class="program-tags"><span class="tag">${p.schedule}</span><span class="tag tag--olive">Dinlenme: ${p.rest}</span><span class="tag tag--accent">Efor: ${p.effort}</span></div></div><div class="b-export"><button class="btn btn-primary" id="pdfProgramBtn" style="white-space: nowrap;">PDF indir</button><button class="btn btn-outline" id="copyProgramBtn" style="white-space: nowrap;">Programı Kopyala</button><button class="btn btn-outline" id="editProgramBtn" style="white-space: nowrap;">Oluşturucuda düzenle →</button></div></div>` +
      (p.caution ? `<div class="program-caution">${p.caution}</div>` : "") +
      (cut ? `<div class="cut-banner"><strong>Definasyon / Koruma Modu Aktif:</strong> Tüm hareketler <strong>1-2 kaliteli sete</strong> düşürüldü. Ağırlıkları, RIR 1-2 şiddetini ve haftada iki frekansı koru. Gençlerde haftalık hacmin üçte biri, kazanılan kası aylarca korudu (${refLink("bickel")}, ${refLink("spiering")}).</div>` : "") +
      daysHtml(days, "Egzersiz &amp; Teknik Not") + volHtml(days, p.level === "Yeni başlayan" || cut);
    $("#pdfProgramBtn").addEventListener("click", (e) => exportAs("pdf", e.currentTarget, { name: p.name + (cut ? " (Definasyon)" : ""), eqText: `${p.schedule} · ${p.rest}`, days, novice: p.level === "Yeni başlayan" || cut }));
    $("#editProgramBtn").addEventListener("click", () => importProgram(p));
    $("#copyProgramBtn").addEventListener("click", (e) => copy(e.currentTarget, planText(p.name + (cut ? " (Definasyon modu)" : ""), [`Takvim: ${p.schedule}`, `Dinlenme: ${p.rest} | Efor: ${p.effort}`], days)));
  }
  $$("#dayFilters .pill-btn").forEach((b) => b.addEventListener("click", () => { dayF = b.dataset.days; renderProgs(); }));
  $$("#lvlFilters .pill-btn").forEach((b) => b.addEventListener("click", () => { lvlF = b.dataset.lvl; renderProgs(); }));
  cutBox.addEventListener("change", () => { cut = cutBox.checked; store.set("kuvvet_cut", cut); renderProgs(); });

  // ---------- dinlenme sayacı ----------
  let base = store.get("kuvvet_rest", 180), leftMs = base * 1000, endAt = 0, tick = 0, audio = null;
  const tDisp = $("#timerDisplay"), tBtn = $("#timerToggleBtn");
  const fmt = (s) => `${String(Math.floor(s / 60)).padStart(2, "0")}:${String(s % 60).padStart(2, "0")}`;
  function paintTimer() {
    const ms = endAt ? Math.max(0, endAt - Date.now()) : leftMs;
    tDisp.textContent = fmt(Math.ceil(ms / 1000)); tBtn.textContent = endAt ? "Duraklat" : "Başlat";
    $$("#timer [data-sec]").forEach((b) => b.classList.toggle("active", Number(b.dataset.sec) === base));
    if (endAt && ms <= 0) { stopT(); leftMs = base * 1000; tDisp.textContent = "HAZIR"; alarm(); }
  }
  function stopT() { clearInterval(tick); if (endAt) leftMs = Math.max(0, endAt - Date.now()); endAt = 0; tBtn.textContent = "Başlat"; }
  function alarm() {
    try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch { /* yok */ }
    if (!audio) return;
    if (audio.state === "suspended") audio.resume().catch(() => {});
    [0, 0.28, 0.56].forEach((d) => { const o = audio.createOscillator(), g = audio.createGain(); o.frequency.value = 880; g.gain.setValueAtTime(0.25, audio.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, audio.currentTime + d + 0.22); o.connect(g).connect(audio.destination); o.start(audio.currentTime + d); o.stop(audio.currentTime + d + 0.24); });
  }
  tBtn.addEventListener("click", () => {
    if (endAt) stopT(); else { try { audio = audio || new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); } catch { audio = null; } if (leftMs <= 0) leftMs = base * 1000; endAt = Date.now() + leftMs; clearInterval(tick); tick = setInterval(paintTimer, 250); }
    paintTimer();
  });
  const resetT = () => { stopT(); leftMs = base * 1000; paintTimer(); };
  $("#timerResetBtn").addEventListener("click", resetT);
  $$("#timer [data-sec]").forEach((b) => b.addEventListener("click", () => { base = Number(b.dataset.sec); store.set("kuvvet_rest", base); resetT(); }));
  document.addEventListener("visibilitychange", () => { if (!document.hidden && endAt) paintTimer(); });

  // ---------- 02.B ev ----------
  let eq = new Set(store.get("kuvvet_home_eq_v1", ["dumbbell"])), split = String(store.get("kuvvet_split", 3)), hcut = store.get("kuvvet_hcut", false);
  if (!K.home.splits[split]) split = "3";
  $("#homeEquipGrid").innerHTML = `<label class="equip-chip selected"><input type="checkbox" checked disabled><span>Vücut Ağırlığı (Temel)</span></label>` +
    K.home.equip.map(([k, n]) => `<label class="equip-chip" data-k="${k}"><input type="checkbox" value="${k}"><span>${n}</span></label>`).join("");
  $$("#homeEquipGrid input[value]").forEach((i) => i.addEventListener("change", () => { i.checked ? eq.add(i.value) : eq.delete(i.value); store.set("kuvvet_home_eq_v1", [...eq]); renderHome(); }));
  function homePlanData() {
    const sp = K.home.splits[split];
    const days = withCut(sp.plan.map((d) => ({ title: d.title, x: d.x, ex: d.s.map((k) => { const s = K.home.slots[k], o = s.opts.find((q) => q.need.every((n) => eq.has(n))); return { name: o.name, sets: s.sets, reps: o.reps, note: o.note, p: s.p, id: o.id, video: o.video }; }) })), hcut);
    const names = ["Vücut ağırlığı", ...K.home.equip.filter(([k]) => eq.has(k)).map(([, n]) => n)];
    const eqList = ["vucut", ...(eq.has("dumbbell") ? ["dambil"] : []), ...(eq.has("pullup") ? ["ara"] : [])];
    return { sp, days, names, eqList, prog: { name: `Ev Programı (${sp.title})`, days: Number(split), level: split === "3" || hcut ? "Yeni başlayan" : "Orta", plan: days } };
  }
  function renderHome() {
    $$("#homeEquipGrid input[value]").forEach((i) => { i.checked = eq.has(i.value); i.closest(".equip-chip").classList.toggle("selected", i.checked); });
    activate($("#homeSplitFilters"), ".pill-btn", split, "split");
    $("#homeCutToggle").checked = hcut; $("#homeCutLabel").classList.toggle("is-on", hcut);
    const { sp, days, names, eqList, prog: homeProg } = homePlanData();
    const miss = [];
    if (!eq.has("pullup") && !eq.has("band")) miss.push("dikey sırt çekişi için barfiks barı veya direnç bandı");
    if (!eq.has("dumbbell") && !eq.has("band")) miss.push("yan omuz ve kollar için dambıl veya bant");
    if (eq.has("dumbbell") && !eq.has("bench")) miss.push("eğimli press ve göğüs destekli row için ayarlanabilir bench");
    if (!eq.has("dumbbell")) miss.push("bacakta ağırlığı artırabilmek için ayarlanabilir dambıl");
    const tip = miss.length ? `Ekipman önerisi: Programı en çok geliştirecek ek ${miss.slice(0, 2).join("; ")}.` : "Ekipman kurulumu güçlü: tüm kas grupları için yük artırılabilir hareketler var.";
    $("#homeProgramOutput").innerHTML = `<div class="program-detail-head"><div><span class="eyebrow">Aktif ekipman: ${names.join(" + ")}</span><h3 style="font-size: 1.5rem; margin-bottom: 8px;">Kişisel Ev Programın (${sp.title})</h3><div class="program-tags"><span class="tag">${sp.schedule}</span><span class="tag tag--olive">Dinlenme: 1,5-3 dk</span><span class="tag tag--accent">Hedef: RIR 0-2 · Tam ROM</span></div></div><div class="b-export"><button class="btn btn-primary" id="pdfHomeBtn" style="white-space: nowrap;">PDF indir</button><button class="btn btn-outline" id="copyHomeBtn" style="white-space: nowrap;">Ev Programını Kopyala</button><button class="btn btn-outline" id="logHomeBtn" style="white-space: nowrap;">Günlükte başlat →</button></div></div>` +
      `<div class="home-tip-bar">${tip} Masa, sandalye ya da sehpa gibi devrilebilecek eşyalara dayanma; zeminin kaymadığından emin ol.</div>` +
      (hcut ? `<div class="cut-banner"><strong>Ev Definasyon Modu Aktif:</strong> Tüm hareketler 1-2 sert sete çekildi. Tekrar kalitesini ve RIR 0-1 şiddetini koru. Gençlerde haftalık hacmin üçte biri, kazanılan kası aylarca korudu (${refLink("bickel")}).</div>` : "") +
      daysHtml(days, "Egzersiz &amp; Evde Uygulama Notu") + volHtml(days, split === "3" || hcut);
    $("#pdfHomeBtn").addEventListener("click", (e) => exportAs("pdf", e.currentTarget, { name: homeProg.name + (hcut ? " · Definasyon" : ""), eqText: names.join(", "), days, novice: split === "3" || hcut }));
    $("#copyHomeBtn").addEventListener("click", (e) => copy(e.currentTarget, planText("Ev Programı, " + sp.title, [`Ekipman: ${names.join(" + ")}`, `Takvim: ${sp.schedule}`], days)));
    $("#logHomeBtn").addEventListener("click", () => importProgram(homeProg, "gunluk", true, eqList));
  }
  $$("#homeSplitFilters .pill-btn").forEach((b) => b.addEventListener("click", () => { split = b.dataset.split; store.set("kuvvet_split", split); renderHome(); }));
  $("#homeCutToggle").addEventListener("change", (e) => { hcut = e.target.checked; store.set("kuvvet_hcut", hcut); renderHome(); });

  // ---------- 02.C program oluşturucu ----------
  const BD = K.builder, LIB = Object.fromEntries(BD.lib.map((x) => [x.id, x]));
  const CUSTOM = "custom";
  let bst = store.get("kuvvet_builder_v1", null);
  const firstVisit = !bst;
  const bEq = () => new Set(bst.eq);
  const avail = (cat) => BD.lib.filter((x) => x.cat === cat && bEq().has(x.eq));
  const pick = (cat, pref) => { const a = avail(cat); return (pref && a.find((x) => x.id === pref)) || a[0] || BD.lib.find((x) => x.cat === cat); };
  const newEx = (cat, sets, pref, reps) => { const n = pick(cat, pref); return { cat, id: n.id, sets, reps: reps || n.reps, rir: "", rest: 0, note: "" }; };
  const bFromTpl = (t) => t.plan.map((d) => ({ title: d.title, ex: d.ex.map((sl) => newEx(sl.cat, sl.sets, sl.pref, sl.reps)) }));
  const tplOf = () => BD.templates.find((q) => q.id === bst.tpl) || BD.templates[0];
  function bInit(id, eq) {
    const t = BD.templates.find((q) => q.id === id) || BD.templates[0];
    // Önce durumu kur: bFromTpl ekipmanı bst üzerinden okur.
    bst = { tpl: t.id, name: t.id === "bos" ? "Kendi programım" : t.name, eq: eq || (bst && bst.eq) || BD.equip.map(([k]) => k), novice: t.level === "Yeni başlayan", days: [] };
    bst.days = bFromTpl(t);
    bSave();
  }
  const bSave = () => store.set("kuvvet_builder_v1", bst);
  // Eski kayıtları yeni alanlarla tamamla; bozuk satırları at.
  function bFix(o) {
    if (!o || !Array.isArray(o.days) || !BD.templates.some((t) => t.id === o.tpl)) return null;
    o.name = o.name || (BD.templates.find((t) => t.id === o.tpl) || {}).name || "Programım";
    o.eq = Array.isArray(o.eq) && o.eq.length ? o.eq : BD.equip.map(([k]) => k);
    o.days.forEach((d) => { d.ex = (d.ex || []).filter((x) => BD.cats[x.cat] && (x.id === CUSTOM ? x.name : LIB[x.id])).map((x) => ({ rir: "", rest: 0, note: "", ...x })); });
    return o;
  }
  bst = bFix(bst); if (!bst) bInit("ul4");
  let saved = (store.get("kuvvet_builder_saved", []) || []).filter((p) => p && p.data && bFix(p.data));
  const openRows = new Set(); // detayı açık satırlar "gün-sıra"

  const WD = ["Pzt", "Sal", "Çar", "Per", "Cum", "Cmt", "Paz"];
  const dayLabel = (d) => (d.wd !== undefined && d.wd !== "" ? `${WD[d.wd]} · ${d.title}` : d.title);
  const injOf = (x) => (x.id === CUSTOM ? [] : Object.entries(BD.injury).filter(([k, v]) => (bst.inj || []).includes(k) && v.ids.includes(x.id)).map(([, v]) => v.name));
  const xSets = (x) => (bst.cut ? cutSets(x.sets, true) : x.sets);
  const xName = (x) => (x.id === CUSTOM ? x.name : LIB[x.id].name);
  const xP = (x) => (x.id === CUSTOM ? (x.p && K.P[x.p] ? x.p : BD.cats[x.cat].p) : LIB[x.id].p);
  const xOk = (x, eq) => x.id === CUSTOM || eq.has(LIB[x.id].eq);
  const restOf = (x) => x.rest || (BD.cats[x.cat].c ? 150 : 90);
  const restLabel = (s) => (s < 60 ? `${s} sn` : s % 60 ? `${Math.floor(s / 60)},5 dk` : `${s / 60} dk`);
  const xMeta = (x) => [x.ss ? "Sonrakiyle süperset" : "", x.rir !== "" ? `RIR ${x.rir}` : "", x.rest ? `${restLabel(x.rest)} dinlenme` : "", x.note].filter(Boolean);
  const dayMin = (d) => Math.round(d.ex.reduce((s, x) => s + xSets(x) * (restOf(x) + 45), 0) / 60) + (d.ex.length ? 10 : 0);
  const bDays = () => bst.days.map((d) => ({ title: dayLabel(d), x: 1, ex: d.ex.map((x) => ({ ...x, sets: xSets(x), name: xName(x), note: xMeta(x).join(" · "), p: xP(x) })) }));
  const totalSets = () => bst.days.reduce((s, d) => s + d.ex.reduce((a, x) => a + xSets(x), 0), 0);
  const eqNames = () => BD.equip.filter(([k]) => bEq().has(k)).map(([, n]) => n);

  function bWarnings() {
    const w = [], eq = bEq(), mName = Object.fromEntries(S.muscles.map((m) => [m.id, m.name]));
    bst.days.forEach((d) => {
      if (!d.ex.length) { w.push(`${esc(d.title)} boş; hareket ekle veya günü sil.`); return; }
      const v = {}; d.ex.forEach((x) => Object.entries(K.P[xP(x)]).forEach(([m, k]) => { v[m] = (v[m] || 0) + k * x.sets; }));
      Object.entries(v).filter(([, n]) => n > 10.5).forEach(([m, n]) => w.push(`${esc(d.title)}: ${mName[m] || m} için tek seansta ${tr(n)} set. Yaklaşık 10 setten sonrası çoğunlukla yorgunluk ekler; fazlasını başka güne taşı.`));
      const mn = dayMin(d); if (mn > 90) w.push(`${esc(d.title)} yaklaşık ${mn} dakika sürer. Set veya hareket azaltmayı düşün.`);
      d.ex.forEach((x) => { if (!xOk(x, eq)) w.push(`${esc(d.title)}: "${esc(xName(x))}" seçili ekipmanla yapılamıyor.`); });
    });
    const vol = volume(bDays()), zero = S.muscles.filter((m) => !(vol[m.id] > 0)).map((m) => m.name);
    if (zero.length) w.push(`Hiç çalışmayan kas grubu: ${zero.join(", ")}.`);
    const inj = bst.days.flatMap((d) => d.ex.filter((x) => injOf(x).length).map((x) => xName(x)));
    if (inj.length) w.push(`Seçtiğin ağrılı bölge için dikkat: ${[...new Set(inj)].map(esc).join(", ")}. Satırdaki "alternatif öner" ile değiştirebilirsin.`);
    return w;
  }

  const RIRS = [["", "RIR —"], ["0", "RIR 0"], ["1", "RIR 1"], ["2", "RIR 2"], ["3", "RIR 3"], ["4", "RIR 4"]];
  const RESTS = [0, 45, 60, 90, 120, 150, 180, 240, 300];
  const sel = (attrs, opts, cur) => `<select ${attrs}>${opts.map(([v, t]) => `<option value="${v}"${String(v) === String(cur) ? " selected" : ""}>${t}</option>`).join("")}</select>`;

  function rowHtml(x, di, i, n, eq) {
    const k = `${di}-${i}`, isC = x.id === CUSTOM, L = isC ? null : LIB[x.id];
    const A = (a) => `data-d="${di}" data-i="${i}" data-a="${a}"`;
    const tip = isC ? "" : L.note, eqName = isC ? "kendi hareketin" : (BD.equip.find(([q]) => q === L.eq) || [, ""])[1];
    return `<div class="b-row${xOk(x, eq) ? "" : " b-bad"}" data-row="${k}"><div class="b-main"><span class="b-cat"><button class="b-drag" ${A("drag")} aria-label="${esc(xName(x))} taşı: sürükle ya da ok tuşları" title="Sürükle ya da ok tuşlarıyla taşı">⠿</button>${String(i + 1).padStart(2, "0")} · ${BD.cats[x.cat].name}</span>` +
      (isC ? `<input class="b-cname" ${A("cname")} value="${esc(x.name)}" placeholder="Hareketin adı" aria-label="Kendi hareketinin adı" maxlength="48"><button class="b-link b-pick-alt" ${A("pick")}>listeden seç</button>`
        : `<button class="b-pick" ${A("pick")} aria-label="${esc(L.name)}, hareketi değiştir"><strong>${esc(L.name)}</strong><span>${esc(eqName)} · değiştir ▾</span></button>${tip ? `<span class="ex-note">${tip}</span>` : ""}`) +
      (x.note && !openRows.has(k) ? `<span class="b-usernote">${esc(x.note)}</span>` : "") + (x.ss ? `<span class="b-ss">Süperset: sonraki hareketle ↓</span>` : "") +
      (injOf(x).length ? `<span class="b-injnote">${injOf(x).join(", ")} ağrısında sorun çıkarabilir · <button class="b-link" ${A("alt")}>alternatif öner</button></span>` : "") + `</div>` +
      `<div class="b-ctl"><div class="b-step"><button ${A("minus")} aria-label="Set azalt">−</button><span class="mono">${x.sets}${bst.cut ? `<small>→${xSets(x)}</small>` : ""}</span><button ${A("plus")} aria-label="Set artır">+</button></div><span class="b-x mono">×</span><input class="mono" ${A("reps")} value="${esc(x.reps)}" aria-label="Tekrar aralığı" maxlength="9">` +
      `<div class="b-move"><button ${A("more")} aria-label="Not, RIR, dinlenme ve teknik" aria-expanded="${openRows.has(k)}" class="${openRows.has(k) || x.note || x.rir !== "" || x.rest ? "on" : ""}">⋯</button><button ${A("del")} aria-label="${esc(xName(x))} sil">×</button></div></div>` +
      (openRows.has(k) ? `<div class="b-more">${sel(`${A("rir")} aria-label="Cepte kalan tekrar"`, RIRS, x.rir)}${sel(`${A("rest")} aria-label="Dinlenme"`, RESTS.map((s) => [s, s ? `Dinlenme ${restLabel(s)}` : `Dinlenme otomatik (${restLabel(BD.cats[x.cat].c ? 150 : 90)})`]), x.rest)}<input ${A("note")} value="${esc(x.note)}" placeholder="Not: tempo, tutuş, ağırlık…" aria-label="Hareket notu" maxlength="80"><label class="b-sscheck"><input type="checkbox" ${A("ss")} ${x.ss ? "checked" : ""}> Sonraki hareketle süperset</label>${!isC && BD.tech[x.id] ? `<ul class="b-tech"><li class="b-tech-k">Teknik</li>${BD.tech[x.id].map((t) => `<li>${t}</li>`).join("")}</ul>` : ""}<div class="ex-actions">${!isC ? btn3d(x.id) : ""}${btnVideo(videoFor(x), xName(x))}</div></div>` : "") + `</div>`;
  }

  // Adımlar: şablon ve ekipman seçildikten sonra tek satıra kapanır.
  const bStepOpen = { tpl: firstVisit, eq: firstVisit };
  const PRESETS = [["Tam salon", ["bar", "dambil", "makine", "kablo", "ara", "vucut"]], ["Ev: dambıl", ["dambil", "vucut"]], ["Ev: barfiks barı", ["ara", "vucut"]], ["Hiç ekipman yok", ["vucut"]]];
  function sideHtml() {
    const v = volume(bDays()), k = bst.novice || bst.cut ? 0.5 : 1;
    const rows = S.muscles.map((m) => { const n = v[m.id] || 0, lo = m.sets[0] * k, st = n < lo - 0.01 ? "low" : n > m.sets[1] + 0.01 ? "high" : "ok"; return { m, n, st }; });
    const ok = rows.filter((r) => r.st === "ok").length, off = rows.filter((r) => r.st !== "ok");
    return { full: `<span class="b-export-k">Haftalık set · ${ok}/12 hedefte</span><ul class="b-sidelist">${rows.map((r) => `<li class="${r.st}"><span>${r.m.name}</span><span class="mono">${tr(r.n)}</span></li>`).join("")}</ul><a class="b-link" href="#bVol">Ayrıntılı grafik ↓</a>`,
      mini: `<a class="b-mini" href="#bVol"><strong>${ok}/12</strong> kas hedefte${off.length ? ` · ${off.slice(0, 2).map((r) => `${r.st === "low" ? "↓" : "↑"} ${r.m.name}`).join(", ")}${off.length > 2 ? "…" : ""}` : ""}</a>` };
  }

  function renderBuilder() {
    const t = tplOf(), eq = bEq(), N = bst.days.length, side = sideHtml();
    const head = (n, title, sum, key) => `<span class="b-num">${n}</span><strong>${title}</strong>${sum ? `<span class="b-sum">${sum}</span>` : ""}${key ? `<button class="b-link" type="button" data-bstep="${key}" aria-expanded="${bStepOpen[key]}">${bStepOpen[key] ? "kapat" : "değiştir"}</button>` : ""}`;
    $("#bH1").innerHTML = head(1, "Şablon", bStepOpen.tpl ? "" : esc(t.name), "tpl");
    $("#bTpls").hidden = !bStepOpen.tpl;
    $("#bTpls").innerHTML = BD.templates.slice().sort((p, q) => (p.days || 99) - (q.days || 99) || (p.level === "Yeni başlayan" ? 0 : 1) - (q.level === "Yeni başlayan" ? 0 : 1)).map((q) => `<button class="prog-card-btn ${q.id === bst.tpl ? "active" : ""}" data-id="${q.id}" aria-pressed="${q.id === bst.tpl}"><span class="prog-card-meta">${q.days ? `${q.days} GÜN / HAFTA` : "SERBEST"} · ${q.level}</span><span class="prog-card-title">${q.name}</span></button>`).join("");
    const injNames = Object.entries(BD.injury).filter(([k]) => (bst.inj || []).includes(k)).map(([, v]) => v.name);
    $("#bH2").innerHTML = head(2, "Ekipman ve ağrıyan bölge", bStepOpen.eq ? "" : esc(eqNames().join(", ") + (injNames.length ? ` · ağrı: ${injNames.join(", ")}` : "")), "eq");
    $("#bEqWrap").hidden = !bStepOpen.eq;
    $("#bPresets").innerHTML = `<span class="b-export-k">Hızlı seçim</span>` + PRESETS.map(([n, l], i) => `<button type="button" class="pill-btn${l.length === eq.size && l.every((q) => eq.has(q)) ? " active" : ""}" data-preset="${i}">${n}</button>`).join("");
    $("#bEquip").innerHTML = BD.equip.map(([k, n]) => `<label class="eq-chip ${eq.has(k) ? "on" : ""}"><input type="checkbox" value="${k}" ${eq.has(k) ? "checked" : ""}><span>${n}</span></label>`).join("");
    $("#bInjBox").innerHTML = `<span class="b-export-k">Ağrıyan bölge</span>${Object.entries(BD.injury).map(([k, v]) => `<label class="b-chip b-chip--check ${(bst.inj || []).includes(k) ? "on" : ""}"><input type="checkbox" data-inj value="${k}" ${(bst.inj || []).includes(k) ? "checked" : ""}>${v.name}</label>`).join("")}<span class="b-injhelp">Seçince o bölgeyi sık zorlayan hareketler işaretlenir ve alternatif önerilir. Ağrın sürüyorsa hekime veya fizyoterapiste danış.</span>`;
    $("#bH3").innerHTML = head(3, "Programı düzenle", `${N} gün · ${totalSets()} set / hafta`);
    $("#bSide").innerHTML = side.full;
    const catOpts = Object.entries(BD.cats).map(([k, c]) => `<option value="${k}">${c.name}</option>`).join("");
    const warns = bWarnings();
    $("#bOut").innerHTML = `<div class="program-detail-head"><div style="flex: 1 1 320px; min-width: 0;">` +
      `<input class="b-pname" data-a="pname" value="${esc(bst.name)}" aria-label="Program adı" maxlength="40"><p style="color: var(--ink-secondary); max-width: 680px; font-size: 0.94rem;">${t.desc}</p>` +
      `<div class="program-tags"><span class="tag">${t.schedule}</span><span class="tag tag--olive">Dinlenme: bileşik 2-3 dk, izole 1,5-2 dk</span><span class="tag tag--accent">Efor: RIR 1-2, izolede RIR 0-1</span></div></div></div>` +
      `<div class="b-toolbar"><button class="btn btn-primary" data-a="pdf">PDF indir</button><button class="btn btn-outline" data-a="addday" ${N >= 7 ? "disabled" : ""}>+ Gün ekle</button><button class="btn btn-outline" data-a="reset">Şablona dön</button>` +
      `<label class="cut-toggle ${bst.novice ? "is-on" : ""}"><input type="checkbox" data-a="novice" ${bst.novice ? "checked" : ""}><span>Yeni başlıyorum</span></label>` +
      `<label class="cut-toggle ${bst.cut ? "is-on" : ""}"><input type="checkbox" data-a="cut" ${bst.cut ? "checked" : ""}><span>Definasyon (1-2 set)</span></label></div>` +
      (bst.cut ? `<div class="cut-banner"><strong>Definasyon modu:</strong> Yazdığın set sayıları korunur; çıktıda, günlükte ve hacim grafiğinde 1-2 sete indirilmiş hali kullanılır. Ağırlıkları koru (${refLink("bickel")}).</div>` : "") +
      (saved.length ? `<div class="b-saved"><span class="b-export-k">Kayıtlı programların</span>${saved.map((p, i) => `<span class="b-chip"><button data-a="load" data-i="${i}" title="Yükle">${esc(p.name)}</button><button data-a="unsave" data-i="${i}" aria-label="${esc(p.name)} kaydını sil">×</button></span>`).join("")}</div>` : "") +
      (warns.length ? `<div class="program-caution"><strong>Kontrol et:</strong><ul class="b-warn">${warns.map((x) => `<li>${x}</li>`).join("")}</ul></div>` : `<div class="cut-banner info">Program dengeli görünüyor: her kas çalışıyor, hiçbir seansta tek kasa 10 setten fazlası yok.</div>`) +
      `<div class="days-grid">` + bst.days.map((d, di) => `<div class="day-card b-day" data-day="${di}"><div class="day-card-head"><input class="b-title" data-d="${di}" data-a="title" value="${esc(d.title)}" aria-label="Gün adı" maxlength="30">` +
        `<select class="b-wd" data-d="${di}" data-a="wd" aria-label="Haftanın günü"><option value="">Gün</option>${WD.map((w, i) => `<option value="${i}"${String(d.wd) === String(i) ? " selected" : ""}>${w}</option>`).join("")}</select>` +
        `<span class="b-dayctl mono">~${dayMin(d)} dk</span><details class="b-daymenu"><summary aria-label="${esc(d.title)} seçenekleri">⋯</summary><div>` +
        `<button data-d="${di}" data-a="dleft" ${di ? "" : "disabled"}>← Öne al</button><button data-d="${di}" data-a="dright" ${di < N - 1 ? "" : "disabled"}>Sona al →</button><button data-d="${di}" data-a="dupday" ${N >= 7 ? "disabled" : ""}>Çoğalt</button>${N > 1 ? `<button data-d="${di}" data-a="delday" class="danger">Günü sil</button>` : ""}</div></details></div><div class="b-list">` +
        (d.ex.length ? d.ex.map((x, i) => rowHtml(x, di, i, d.ex.length, eq)).join("") : `<p class="b-empty">Bu gün boş. Aşağıdan bir hareket kategorisi seçerek başla ya da dinlenme günü olarak bırak.</p>`) +
        `</div><div class="b-add"><select data-d="${di}" data-a="add" aria-label="Hareket kategorisi ekle"><option value="">+ Hareket ekle (kategori seç)</option>${catOpts}</select></div></div>`).join("") + `</div>` +
      `<div id="bVol">${volHtml(bDays(), bst.novice || bst.cut)}</div>` +
      `<p class="vol-note">Seans süresi set başına ~45 sn iş ve dinlenmeyle tahmin edilir; ısınma için 10 dk eklenir. Kendi yazdığın hareket, seçtiğin kategorinin kaslarına sayılır.</p>` +
      `<div class="b-bar" role="region" aria-label="İndir ve paylaş"><div class="b-bar-l"><span class="b-num">4</span>${side.mini}</div><div class="b-bar-r"><button class="btn btn-primary" data-a="pdf">PDF indir</button><button class="btn btn-outline" data-a="png">Resim</button><button class="btn btn-outline" data-a="save">Kaydet</button><details class="b-daymenu b-moremenu"><summary class="btn btn-outline" aria-label="Diğer paylaşım seçenekleri">Paylaş ▾</summary><div><button data-a="link">Bağlantıyı kopyala</button><button data-a="copy">Metin olarak kopyala</button><button data-a="file">Dosya olarak indir (.json)</button><button data-a="open">Dosyadan aç</button></div></details></div></div>`;
    if (!draft) renderW();
  }

  // Hareket seçici: kategori içindeki hareketler ekipman ve ilk teknik ipucuyla.
  function pickExercise(di, i) {
    const x = bst.days[di].ex[i], eq = bEq(), all = BD.lib.filter((o) => o.cat === x.cat);
    const bad = new Set(Object.entries(BD.injury).filter(([k]) => (bst.inj || []).includes(k)).flatMap(([, v]) => v.ids));
    const d = document.createElement("dialog"); d.className = "kdialog pick-dlg";
    d.innerHTML = `<h3>${BD.cats[x.cat].name}</h3><p>Ekipmanına uygun olanlar üstte. Ağrılı bölge seçtiysen o bölgeyi zorlayanlar işaretli.</p><ul class="pick-list">` +
      [...all.filter((o) => eq.has(o.eq)), ...all.filter((o) => !eq.has(o.eq))].map((o) => { const en = (BD.equip.find(([q]) => q === o.eq) || [, ""])[1]; return `<li><button type="button" data-pk="${o.id}" class="${o.id === x.id ? "on" : ""}${eq.has(o.eq) ? "" : " off"}"><strong>${esc(o.name)}</strong><span>${esc(en)}${eq.has(o.eq) ? "" : " · seçili ekipmanında yok"}${bad.has(o.id) ? " · ağrılı bölgeyi zorlayabilir" : ""}</span><span class="pick-tip">${esc((BD.tech[o.id] || [o.note])[0] || "")}</span></button></li>`; }).join("") +
      `<li><button type="button" data-pk="${CUSTOM}"><strong>Listede yok, kendim yazacağım</strong><span>Seçtiğin kategorinin kaslarına sayılır</span></button></li></ul><div class="kdialog-btns"><button type="button" class="btn btn-outline" data-pk="">Vazgeç</button></div>`;
    document.body.append(d); d.showModal(); ($("button.on", d) || $("button", d)).focus();
    d.addEventListener("click", (e) => {
      const b = e.target.closest("[data-pk]"); if (e.target === d) return d.close(); if (!b) return; const v = b.dataset.pk; d.close(); if (!v) return;
      if (v === CUSTOM) { x.id = CUSTOM; x.name = x.name || ""; x.reps = x.reps || "8-12"; } else { const n = LIB[v]; x.id = n.id; x.reps = n.reps; delete x.name; }
      bSave(); renderBuilder(); const f = $(`#bOut [data-a="${v === CUSTOM ? "cname" : "pick"}"][data-d="${di}"][data-i="${i}"]`); f && f.focus();
    });
    d.addEventListener("close", () => d.remove());
  }

  // Sürükle-bırak (fare ve dokunma) ve klavyeyle taşıma: tutamaktan tut, satırın ya da günün üstüne bırak.
  function moveEx(from, to) {
    const [fd, fi] = from, [td, ti] = to; if (fd === td && fi === ti) return;
    const [x] = bst.days[fd].ex.splice(fi, 1); bst.days[td].ex.splice(Math.min(ti, bst.days[td].ex.length), 0, x);
    openRows.clear(); bSave(); renderBuilder();
  }
  let drag = null;
  $("#bOut").addEventListener("pointerdown", (e) => {
    const h = e.target.closest('[data-a="drag"]'); if (!h || e.button > 0) return;
    e.preventDefault(); const row = h.closest(".b-row"); drag = { from: [Number(h.dataset.d), Number(h.dataset.i)], row, to: null };
    row.classList.add("dragging"); try { h.setPointerCapture(e.pointerId); } catch { /* yapay olay */ }
  });
  $("#bOut").addEventListener("pointermove", (e) => {
    if (!drag) return; $$(".b-row.drop-above, .b-row.drop-below, .b-day.drop-end").forEach((n) => n.classList.remove("drop-above", "drop-below", "drop-end"));
    const el = document.elementFromPoint(e.clientX, e.clientY), r = el && el.closest(".b-row"), day = el && el.closest(".b-day");
    if (r && r !== drag.row) { const b = r.getBoundingClientRect(), below = e.clientY > b.top + b.height / 2, [d, i] = r.dataset.row.split("-").map(Number); r.classList.add(below ? "drop-below" : "drop-above"); let ti = i + (below ? 1 : 0); if (d === drag.from[0] && ti > drag.from[1]) ti--; drag.to = [d, ti]; }
    else if (day && !r) { const d = Number(day.dataset.day); day.classList.add("drop-end"); drag.to = [d, bst.days[d].ex.length - (d === drag.from[0] ? 1 : 0)]; }
    if (e.clientY < 80) scrollBy(0, -12); else if (e.clientY > innerHeight - 120) scrollBy(0, 12);
  });
  const endDrag = () => { if (!drag) return; const { from, to, row } = drag; drag = null; row.classList.remove("dragging"); $$(".drop-above, .drop-below, .drop-end").forEach((n) => n.classList.remove("drop-above", "drop-below", "drop-end")); if (to) { moveEx(from, to); toast("Hareket taşındı"); } };
  $("#bOut").addEventListener("pointerup", endDrag); $("#bOut").addEventListener("pointercancel", endDrag);
  $("#bOut").addEventListener("keydown", (e) => {
    const h = e.target.closest('[data-a="drag"]'); if (!h || !["ArrowUp", "ArrowDown"].includes(e.key)) return;
    e.preventDefault(); const di = Number(h.dataset.d), i = Number(h.dataset.i), j = e.key === "ArrowUp" ? i - 1 : i + 1;
    if (j < 0 || j >= bst.days[di].ex.length) return; moveEx([di, i], [di, j]);
    const f = $(`#bOut [data-a="drag"][data-d="${di}"][data-i="${j}"]`); f && f.focus();
  });

  // Adım başlıkları, hazır ekipman setleri, ağrılı bölge (adım 2).
  $("#olustur").addEventListener("click", (e) => {
    const s = e.target.closest("[data-bstep]"); if (s) { bStepOpen[s.dataset.bstep] = !bStepOpen[s.dataset.bstep]; return renderBuilder(); }
    const p = e.target.closest("[data-preset]"); if (p) { const prev = JSON.stringify(bst); bst.eq = [...PRESETS[p.dataset.preset][1]]; const n = applyEq(); toast(`Ekipman: ${PRESETS[p.dataset.preset][0]}${n ? ` · ${n} hareket değişti` : ""}`, () => { bst = JSON.parse(prev); bSave(); renderBuilder(); }); }
  });
  $("#bInjBox").addEventListener("change", (e) => { const el = e.target; if (!el.matches("[data-inj]")) return; const s = new Set(bst.inj || []); el.checked ? s.add(el.value) : s.delete(el.value); bst.inj = [...s]; bSave(); renderBuilder(); });
  // Hazır programdan aktarılan hareket adları: kendi yazılmış sayılmaz, ekipmana göre değişebilir.
  const PROG_NAMES = new Set(K.programs.flatMap((p) => p.plan.flatMap((d) => d.ex.map((e) => e.name))));
  const imported = (x) => x.id === CUSTOM && (x.imp || PROG_NAMES.has(x.name));
  function applyEq() {
    const s = bEq(); let changed = 0;
    bst.days.forEach((d) => d.ex.forEach((x) => {
      if (xOk(x, s) && !imported(x)) return;
      const n = matchLib(x.cat, x.name || "", s) || pick(x.cat);
      if (n && s.has(n.eq)) { x.id = n.id; x.reps = x.reps || n.reps; delete x.name; delete x.p; delete x.imp; changed++; }
    }));
    bSave(); renderBuilder();
    return changed;
  }
  // Program adını kütüphanedeki harekete eşle ("Hack squat veya squat" -> Hack squat). Ekipman uymuyorsa null.
  function matchLib(cat, name, eq) {
    const n = name.toLocaleLowerCase("tr");
    const hit = BD.lib.filter((o) => o.cat === cat && n.includes(o.name.toLocaleLowerCase("tr"))).sort((p, q) => q.name.length - p.name.length);
    return hit.find((o) => !eq || eq.has(o.eq)) || null;
  }

  const P2C = { press: "yatay", fly: "fly", ohp: "dikeyit", lateral: "yan", rear: "arka", vpull: "dikeycek", row: "yataycek", wrow: "yataycek", pullover: "latiz", shrug: "trap", curl: "biceps", hammer: "biceps", tri: "triceps", cgbp: "triceps", squat: "diz", ext: "quad", legcurl: "legcurl", hinge: "mentese", back: "kalca", glute: "kalca", calf: "kalf", abs: "karin", fore: "onkol" };
  async function importProgram(p, goTo = "olustur", ask = true, eqList = null) {
    if (ask && !await dialog({ title: `"${p.name}" ${goTo === "gunluk" ? "günlüğe" : "oluşturucuya"} aktarılsın mı?`, text: "Oluşturucudaki mevcut program değişir; istersen önce kaydet.", ok: "Aktar" })) return false;
    const t = BD.templates.find((q) => q.days === p.days && q.id !== "bos") || BD.templates.find((q) => q.id === "bos");
    const eqUse = eqList || bst.eq;
    const eqSet = new Set(eqUse);
    bst = { tpl: t.id, name: p.name, eq: eqUse, novice: p.level === "Yeni başlayan", days: p.plan.map((d) => ({ title: d.title, ex: d.ex.map((e) => { const cat = P2C[e.p] || "karin", m = matchLib(cat, e.name, eqSet); return m ? { cat, id: m.id, sets: e.sets, reps: e.reps, rir: "", rest: 0, note: e.note || "" } : { cat, id: CUSTOM, name: e.name, p: e.p, imp: true, sets: e.sets, reps: e.reps, rir: "", rest: 0, note: e.note || "" }; }) })) };
    openRows.clear(); bSave(); renderBuilder();
    if (goTo) goPanel(goTo);
    return true;
  }

  // ---------- paylaşım: dosya, bağlantı, yedek ----------
  const b64u = (bytes) => btoa(String.fromCharCode(...bytes)).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const unb64u = (s) => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), (c) => c.charCodeAt(0));
  async function packLink(obj) {
    let bytes = new TextEncoder().encode(JSON.stringify(obj)), tag = "j";
    if (window.CompressionStream) { bytes = new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new CompressionStream("deflate-raw"))).arrayBuffer()); tag = "z"; }
    return `${location.origin}${location.pathname}#p=${tag}${b64u(bytes)}`;
  }
  async function unpackLink(s) {
    const tag = s[0], bytes = unb64u(s.slice(1));
    const raw = tag === "z" ? new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw"))).arrayBuffer()) : bytes;
    return JSON.parse(new TextDecoder().decode(raw));
  }
  async function loadProgram(o, from) {
    const p = bFix(o && o.program ? o.program : o);
    if (!p) { alertBox("Program okunamadı", "Bu dosya ya da bağlantı geçerli bir KUVVET programı içermiyor."); return false; }
    if (!await dialog({ title: `"${p.name}" yüklensin mi?`, text: `Program ${from} geliyor. Oluşturucudaki mevcut program değişir.`, ok: "Yükle" })) return false;
    const prev = JSON.stringify(bst); bst = p; openRows.clear(); bSave(); renderBuilder(); toast(`"${p.name}" yüklendi`, () => { bst = JSON.parse(prev); bSave(); renderBuilder(); }); return true;
  }
  function pickFile(cb) {
    const i = document.createElement("input"); i.type = "file"; i.accept = "application/json,.json";
    i.addEventListener("change", () => { const f = i.files[0]; if (!f) return; f.text().then((t) => { let o; try { o = JSON.parse(t); } catch { return alertBox("Dosya okunamadı", "Seçtiğin dosya JSON biçiminde değil."); } cb(o); }); });
    i.click();
  }
  const jsonBlob = (o) => new Blob([JSON.stringify(o, null, 1)], { type: "application/json" });
  (async () => {
    if (!location.hash.startsWith("#p=")) return;
    try { const o = await unpackLink(location.hash.slice(3)); history.replaceState(null, "", location.pathname + "#olustur"); if (await loadProgram(o, "paylaşılan bağlantıdan")) goPanel("olustur"); }
    catch (err) { console.error(err); alertBox("Bağlantı açılamadı", "Paylaşılan bağlantı eksik kopyalanmış olabilir."); }
  })();

  // ---------- çıktı: canvas sayfa düzeni, PNG ve PDF ----------
  const PW = 1240, PH = 1754, PM = 64, GAP = 28, CW = (PW - 2 * PM - GAP) / 2;
  const FD = "'Space Grotesk', Inter, sans-serif", FB = "Inter, sans-serif", FM = "'JetBrains Mono', monospace";
  const C = { paper: "#F4F1EA", card: "#FAF8F3", ink: "#171615", ink2: "#545049", ink3: "#7A746A", line: "#D8D1C4", dark: "#141413", acc: "#B33E1A", ok: "#344D3B", low: "#b0841e" };
  function wrap(ctx, text, w) {
    const out = []; let line = "";
    String(text).split(/\s+/).forEach((word) => { const t = line ? line + " " + word : word; if (ctx.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; });
    if (line) out.push(line); return out.length ? out : [""];
  }
  // Her blok: { h, w, draw(ctx, x, y) }. Ölçüm için bir yardımcı canvas kullanılır.
  function dayBlock(m, d, isRaw) {
    const setsOf = (x) => (isRaw ? x.sets : xSets(x));
    const nameOf = (x) => (isRaw ? x.name : xName(x));
    const metaOf = (x) => (isRaw ? (x.note ? [x.note] : []) : xMeta(x));
    const minsOf = () => (isRaw ? Math.round(d.ex.reduce((s, x) => s + x.sets * 165, 0) / 60) + (d.ex.length ? 10 : 0) : dayMin(d));
    const rows = d.ex.map((x) => {
      m.font = `700 22px ${FM}`; const sw = m.measureText(`${setsOf(x)} × ${x.reps}`).width;
      m.font = `600 21px ${FB}`; const nl = wrap(m, nameOf(x), CW - 60 - 22 - sw - 24);
      m.font = `400 16px ${FB}`; const meta = metaOf(x).join("  ·  "), ml = wrap(m, meta, CW - 60);
      return { x, nl, ml: meta ? ml : [], h: 18 + nl.length * 27 + (meta ? ml.length * 22 + 4 : -6) + 14 };
    });
    const h = 64 + (rows.length ? rows.reduce((s, r) => s + r.h, 0) : 56);
    return { h, draw(c, X, Y) {
      c.fillStyle = C.card; c.strokeStyle = C.line; c.lineWidth = 2; c.fillRect(X, Y, CW, h); c.strokeRect(X + 1, Y + 1, CW - 2, h - 2);
      c.fillStyle = "#EAE5DA"; c.fillRect(X + 2, Y + 2, CW - 4, 58);
      c.fillStyle = C.ink; c.font = `700 25px ${FD}`; c.textBaseline = "middle"; c.fillText(dayLabel(d), X + 22, Y + 32, CW - 180);
      c.fillStyle = C.ink3; c.font = `500 16px ${FM}`; c.textAlign = "right"; c.fillText(`${d.ex.reduce((s, x) => s + setsOf(x), 0)} SET · ~${minsOf()} DK`, X + CW - 22, Y + 32); c.textAlign = "left";
      let y = Y + 64; c.textBaseline = "alphabetic";
      if (!rows.length) { c.fillStyle = C.ink3; c.font = `400 18px ${FB}`; c.fillText("Dinlenme günü", X + 22, y + 34); }
      rows.forEach((r, i) => {
        if (i) { c.fillStyle = C.line; c.fillRect(X + 22, y, CW - 44, 1); }
        let yy = y + 18 + 21;
        c.fillStyle = C.acc; c.font = `600 15px ${FM}`; c.fillText(String(i + 1).padStart(2, "0"), X + 22, yy - 1);
        c.fillStyle = C.ink; c.font = `600 21px ${FB}`; r.nl.forEach((l, j) => c.fillText(l, X + 60, yy + j * 27));
        c.font = `700 22px ${FM}`; c.textAlign = "right"; c.fillText(`${setsOf(r.x)} × ${r.x.reps}`, X + CW - 22, yy); c.textAlign = "left";
        yy += (r.nl.length - 1) * 27 + 25;
        c.fillStyle = C.ink2; c.font = `400 16px ${FB}`; r.ml.forEach((l, j) => c.fillText(l, X + 60, yy + j * 22));
        y += r.h;
      });
    } };
  }
  function volBlock(daysArg, noviceArg) {
    const v = volume(daysArg || bDays()), k = (noviceArg !== undefined ? noviceArg : bst.novice) ? 0.5 : 1, rows = S.muscles.map((mm) => ({ m: mm, n: v[mm.id] || 0 })), W = PW - 2 * PM, rh = 34, h = 70 + Math.ceil(rows.length / 2) * rh + 40;
    return { h, full: true, draw(c, X, Y) {
      c.fillStyle = C.ink3; c.font = `600 15px ${FM}`; c.fillText("KAS BAŞINA HAFTALIK SET (ANA KAS 1, YARDIMCI 0,5)", X, Y + 24);
      const half = Math.ceil(rows.length / 2), colW = (W - 40) / 2, max = 20;
      rows.forEach((r, i) => {
        const cx = X + (i < half ? 0 : colW + 40), cy = Y + 58 + (i % half) * rh, lo = r.m.sets[0] * k, hi = r.m.sets[1];
        const st = r.n < lo - 0.01 ? "low" : r.n > hi + 0.01 ? "high" : "ok", col = st === "low" ? C.low : st === "high" ? C.acc : C.ok;
        c.fillStyle = C.ink; c.font = `500 17px ${FB}`; c.fillText(r.m.name, cx, cy + 6, 170);
        const bx = cx + 180, bw = colW - 180 - 120;
        c.fillStyle = "#EAE5DA"; c.fillRect(bx, cy - 6, bw, 14);
        c.fillStyle = "rgba(84,80,73,.22)"; c.fillRect(bx + (lo / max) * bw, cy - 6, ((hi - lo) / max) * bw, 14);
        c.fillStyle = col; c.fillRect(bx, cy - 3, Math.min(1, r.n / max) * bw, 8);
        c.fillStyle = col; c.font = `600 16px ${FM}`; c.textAlign = "right"; c.fillText(`${tr(r.n)} / ${tr(lo)}-${hi}`, cx + colW, cy + 6); c.textAlign = "left";
      });
      c.fillStyle = C.ink3; c.font = `400 15px ${FB}`; c.fillText("Gri alan hedef aralık. Yeşil hedefte, sarı altında, kırmızı üstünde. Hedefler yaklaşık değerdir.", X, Y + h - 8);
    } };
  }
  function header(c, first, page, pages, plan) {
    const pName = plan ? plan.name : bst.name;
    const pDays = plan ? plan.days : bst.days;
    const pSets = plan ? plan.days.reduce((s, d) => s + d.ex.reduce((a, e) => a + e.sets, 0), 0) : totalSets();
    const pEq = plan ? plan.eqText : `Ekipman: ${eqNames().join(", ")}`;
    c.fillStyle = C.paper; c.fillRect(0, 0, c.canvas.width, c.canvas.height);
    const date = new Date().toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" });
    if (first) {
      c.fillStyle = C.dark; c.fillRect(0, 0, PW, 236);
      c.fillStyle = "#E87D5A"; c.font = `600 17px ${FM}`; c.fillText("KUVVET · ANTRENMAN PROGRAMI", PM, 70);
      c.fillStyle = C.paper; c.font = `700 52px ${FD}`; c.fillText(pName, PM, 134, PW - 2 * PM);
      c.fillStyle = "#B0AAA0"; c.font = `500 18px ${FM}`;
      c.fillText(`${pDays.length} GÜN / HAFTA  ·  ${pSets} SET / HAFTA  ·  ${date.toUpperCase()}`, PM, 180, PW - 2 * PM);
      c.font = `400 17px ${FB}`; c.fillText(pEq, PM, 210, PW - 2 * PM);
      return 280;
    }
    c.fillStyle = C.ink3; c.font = `600 16px ${FM}`; c.fillText(`KUVVET · ${pName.toUpperCase()}`, PM, 60, PW - 2 * PM - 120);
    c.fillStyle = C.line; c.fillRect(PM, 80, PW - 2 * PM, 2);
    return 112;
  }
  const FOOT = 70;
  function footer(c, H, page, pages) {
    c.fillStyle = C.line; c.fillRect(PM, H - FOOT + 6, PW - 2 * PM, 1);
    c.fillStyle = C.ink3; c.font = `400 15px ${FB}`;
    c.fillText("Belirtilmediyse: bileşik 2-3 dk, izole 1,5-2 dk dinlenme; bileşik RIR 1-2, izole RIR 0-1. Aynı hareketle ağırlık veya tekrar artır.", PM, H - 28, PW - 2 * PM - 110);
    if (pages > 1) { c.textAlign = "right"; c.font = `600 15px ${FM}`; c.fillText(`${page} / ${pages}`, PW - PM, H - 28); c.textAlign = "left"; }
  }
  // pageH sonsuz ise tek uzun sayfa (PNG), değilse A4 sayfalar (PDF).
  function layout(pageH, plan) {
    const m = document.createElement("canvas").getContext("2d"), blocks = (plan ? plan.days : bst.days).map((d) => dayBlock(m, d, Boolean(plan)));
    const pages = [[]], top1 = 280, topN = 112; let col = [top1, top1], p = 0;
    const limit = () => pageH - FOOT - 10;
    blocks.forEach((b) => {
      let ci = col[0] <= col[1] ? 0 : 1;
      if (col[ci] + b.h > limit()) { ci = 1 - ci; if (col[ci] + b.h > limit()) { pages.push([]); p++; col = [topN, topN]; ci = 0; } }
      pages[p].push({ b, x: PM + ci * (CW + GAP), y: col[ci] }); col[ci] += b.h + GAP;
    });
    const vb = plan ? volBlock(plan.days, plan.novice) : volBlock(); let y = Math.max(...col) + 12;
    if (y + vb.h > limit()) { pages.push([]); p++; y = topN; }
    pages[p].push({ b: vb, x: PM, y }); y += vb.h;
    return { pages, height: pageH === Infinity ? y + FOOT + 20 : pageH };
  }
  async function renderPages(pageH, plan) {
    try { await document.fonts.ready; } catch { /* yok */ }
    const L = layout(pageH, plan);
    return L.pages.map((items, i) => {
      const cv = document.createElement("canvas"); cv.width = PW; cv.height = L.height; const c = cv.getContext("2d");
      header(c, i === 0, i + 1, L.pages.length, plan);
      items.forEach((it) => it.b.draw(c, it.x, it.y));
      footer(c, L.height, i + 1, L.pages.length);
      return cv;
    });
  }
  const slug = (s) => (String(s).toLowerCase().replace(/[çğıöşü]/g, (ch) => ({ ç: "c", ğ: "g", ı: "i", ö: "o", ş: "s", ü: "u" }[ch])).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "program");
  function download(blob, name) {
    const a = document.createElement("a"); a.href = URL.createObjectURL(blob); a.download = name; document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  }
  const toBlob = (cv, type, q) => new Promise((res) => cv.toBlob(res, type, q));
  // Yalın PDF yazıcı: her sayfa A4 boyutunda tek JPEG görüntü.
  async function pdfBlob(canvases) {
    const enc = new TextEncoder(), parts = [], offs = []; let len = 0;
    const push = (x) => { const b = typeof x === "string" ? enc.encode(x) : x; parts.push(b); len += b.length; };
    const obj = (n, body) => { offs[n] = len; push(`${n} 0 obj\n`); body(); push("\nendobj\n"); };
    const n = canvases.length, W = 595.28, H = 841.89, kids = canvases.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
    push("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
    obj(1, () => push("<< /Type /Catalog /Pages 2 0 R >>"));
    obj(2, () => push(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
    for (let i = 0; i < n; i++) {
      const cv = canvases[i], jpg = new Uint8Array(await (await toBlob(cv, "image/jpeg", 0.92)).arrayBuffer()), p = 3 + i * 3;
      const draw = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
      obj(p, () => push(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`));
      obj(p + 1, () => push(`<< /Length ${draw.length} >>\nstream\n${draw}\nendstream`));
      obj(p + 2, () => { push(`<< /Type /XObject /Subtype /Image /Width ${cv.width} /Height ${cv.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpg.length} >>\nstream\n`); push(jpg); push("\nendstream"); });
    }
    const total = 3 + n * 3, xref = len;
    push(`xref\n0 ${total}\n0000000000 65535 f \n` + offs.slice(1).map((o) => `${String(o).padStart(10, "0")} 00000 n \n`).join("") + `trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF`);
    return new Blob(parts, { type: "application/pdf" });
  }
  async function exportAs(kind, btn, plan) {
    const old = btn.textContent; btn.disabled = true; btn.textContent = "Hazırlanıyor…";
    const fname = slug(plan ? plan.name : bst.name);
    try {
      if (kind === "png") { const [cv] = await renderPages(Infinity, plan); download(await toBlob(cv, "image/png"), `${fname}.png`); }
      else download(await pdfBlob(await renderPages(PH, plan)), `${fname}.pdf`);
      btn.textContent = "İndirildi";
    } catch (err) { console.error(err); btn.textContent = "Olmadı, tekrar dene"; }
    setTimeout(() => { btn.textContent = old; btn.disabled = false; }, 1800);
  }
  window.KUVVET_EXPORT = { renderPages, pdfBlob, layout }; // test ve hata ayıklama için

  // ---------- olaylar ----------
  $("#bTpls").addEventListener("click", (e) => { const b = e.target.closest("button[data-id]"); if (!b) return; const prev = JSON.stringify(bst); openRows.clear(); bInit(b.dataset.id, bst.eq); bStepOpen.tpl = false; renderBuilder(); toast(`Şablon: ${tplOf().name}`, () => { bst = JSON.parse(prev); bSave(); renderBuilder(); }); $("#bH3").scrollIntoView({ block: "start" }); });
  $("#bEquip").addEventListener("change", (e) => {
    const i = e.target; const s = bEq(); i.checked ? s.add(i.value) : s.delete(i.value); if (!s.size) { i.checked = true; return; }
    const prev = JSON.stringify(bst); bst.eq = [...s];
    const n = applyEq(); if (n) toast(`${n} hareket ekipmanına göre değişti`, () => { bst = JSON.parse(prev); bSave(); renderBuilder(); });
  });
  const bOut = $("#bOut");
  bOut.addEventListener("click", async (e) => {
    const b = e.target.closest("button[data-a]"); if (!b || b.disabled) return;
    const a = b.dataset.a, di = Number(b.dataset.d), d = bst.days[di], i = Number(b.dataset.i);
    if (a === "drag") return;
    if (a === "pick") return pickExercise(di, i);
    if (a === "png" || a === "pdf") return exportAs(a, b);
    if (a === "link") { packLink({ kuvvet: 1, program: bst }).then((u) => copy(b, u)); return; }
    if (a === "file") { download(jsonBlob({ kuvvet: 1, program: bst }), `${slug(bst.name)}.json`); toast("Dosya indirildi"); return; }
    if (a === "open") return pickFile((o) => loadProgram(o, "dosyadan"));
    if (a === "copy") return copy(b, planText(bst.name, [`Ekipman: ${eqNames().join(", ")}`, "Belirtilmediyse: bileşik 2-3 dk, izole 1,5-2 dk dinlenme | bileşik RIR 1-2, izole RIR 0-1"], bDays()));
    if (a === "more") { const k = `${di}-${i}`; openRows.has(k) ? openRows.delete(k) : openRows.add(k); renderBuilder(); const f = $(`#bOut [data-a="${openRows.has(k) ? "rir" : "more"}"][data-d="${di}"][data-i="${i}"]`); return f && f.focus(); }
    const snap = JSON.stringify(bst), undo = (msg) => toast(msg, () => { bst = JSON.parse(snap); openRows.clear(); bSave(); renderBuilder(); });
    if (a === "reset") { openRows.clear(); bInit(bst.tpl, bst.eq); undo("Şablon yeniden yüklendi"); }
    else if (a === "save") {
      const name = await dialog({ title: "Programı kaydet", text: "Kayıtlı programlar bu cihazda saklanır; aynı adla kaydedersen üzerine yazılır.", input: bst.name, ok: "Kaydet" }); if (!name) return;
      bst.name = name; const data = JSON.parse(JSON.stringify(bst)), at = saved.findIndex((p) => p.name === name);
      if (at >= 0) saved[at] = { name, data }; else saved.unshift({ name, data });
      saved = saved.slice(0, 12); store.set("kuvvet_builder_saved", saved); toast(`"${name}" kaydedildi`);
    }
    else if (a === "load") { const loaded = bFix(JSON.parse(JSON.stringify(saved[i].data))); if (!loaded) return toast("Program okunamadı"); openRows.clear(); bst = loaded; undo(`"${saved[i].name}" yüklendi`); }
    else if (a === "unsave") { const [gone] = saved.splice(i, 1); store.set("kuvvet_builder_saved", saved); toast(`"${gone.name}" kaydı silindi`, () => { saved.splice(i, 0, gone); store.set("kuvvet_builder_saved", saved); renderBuilder(); }); }
    else if (a === "addday") bst.days.push({ title: `${N_DAY()}. gün`, ex: [] });
    else if (a === "dupday") { bst.days.splice(di + 1, 0, { title: `${d.title} (kopya)`.slice(0, 30), ex: JSON.parse(JSON.stringify(d.ex)) }); openRows.clear(); }
    else if (a === "dleft" || a === "dright") { const j = a === "dleft" ? di - 1 : di + 1; [bst.days[di], bst.days[j]] = [bst.days[j], bst.days[di]]; openRows.clear(); }
    else if (a === "delday") { bst.days.splice(di, 1); openRows.clear(); undo(`"${d.title}" silindi`); }
    else if (a === "alt") {
      const x = d.ex[i], bad = new Set(Object.entries(BD.injury).filter(([k]) => (bst.inj || []).includes(k)).flatMap(([, v]) => v.ids));
      const n = avail(x.cat).find((o) => !bad.has(o.id));
      if (!n) { alertBox("Uygun alternatif yok", "Bu kategoride seçili ekipmanla ağrılı bölgeyi zorlamayan bir hareket yok. Kategoriyi değiştirmeyi ya da hareketi çıkarmayı düşün."); return; }
      undo(`${xName(x)} yerine ${n.name}`);
      x.id = n.id; x.reps = n.reps; delete x.name; delete x.p; delete x.imp;
    }
    else if (a === "plus") d.ex[i].sets = Math.min(10, d.ex[i].sets + 1);
    else if (a === "minus") d.ex[i].sets = Math.max(1, d.ex[i].sets - 1);
    else if (a === "del") { const nm = xName(d.ex[i]); d.ex.splice(i, 1); openRows.clear(); undo(`${nm} silindi`); }
    else if (a === "up" || a === "down") { const j = a === "up" ? i - 1 : i + 1; [d.ex[i], d.ex[j]] = [d.ex[j], d.ex[i]]; const k1 = `${di}-${i}`, k2 = `${di}-${j}`, o1 = openRows.has(k1), o2 = openRows.has(k2); openRows.delete(k1); openRows.delete(k2); if (o1) openRows.add(k2); if (o2) openRows.add(k1); }
    bSave(); renderBuilder();
    const tgt = a === "up" ? i - 1 : a === "down" ? i + 1 : i, f = $(`#bOut [data-a="${a}"][data-d="${a === "dleft" ? di - 1 : a === "dright" ? di + 1 : di}"]${Number.isNaN(i) ? "" : `[data-i="${tgt}"]`}`); if (f && !f.disabled) f.focus();
  });
  const N_DAY = () => bst.days.length + 1;
  bOut.addEventListener("change", (e) => {
    const el = e.target, a = el.dataset.a, di = Number(el.dataset.d), d = bst.days[di], i = Number(el.dataset.i), x = d && d.ex[i];
    // Metin alanları yeniden çizmeden kaydedilir; yoksa hemen ardından gelen tıklama kaybolur.
    const keep = { reps: () => { x.reps = el.value.trim() || (x.id === CUSTOM ? "8-12" : LIB[x.id].reps); el.value = x.reps; }, title: () => { d.title = el.value.trim() || `${di + 1}. gün`; el.value = d.title; }, pname: () => { bst.name = el.value.trim() || "Programım"; el.value = bst.name; }, note: () => { x.note = el.value.trim(); }, cname: () => { x.name = el.value.trim() || "Kendi hareketim"; el.value = x.name; } };
    if (keep[a]) { keep[a](); return bSave(); }
    if (a === "novice") bst.novice = el.checked;
    else if (a === "cut") bst.cut = el.checked;
    else if (a === "inj") { const s = new Set(bst.inj || []); el.checked ? s.add(el.value) : s.delete(el.value); bst.inj = [...s]; }
    else if (a === "wd") d.wd = el.value === "" ? "" : Number(el.value);
    else if (a === "ss") x.ss = el.checked;
    else if (a === "ex") {
      if (el.value === CUSTOM) { x.id = CUSTOM; x.name = x.name || ""; x.reps = x.reps || "8-12"; }
      else { const n = LIB[el.value]; x.id = n.id; x.reps = n.reps; delete x.name; }
    }
    else if (a === "rir") x.rir = el.value;
    else if (a === "rest") x.rest = Number(el.value);
    else if (a === "add") { if (!el.value) return; d.ex.push(newEx(el.value, BD.cats[el.value].c ? 3 : 2)); }
    else return;
    bSave(); renderBuilder();
    if (a === "add") { const s = $$(`#bOut select[data-d="${di}"][data-a="ex"]`).pop(); s && s.focus(); }
    else if (a === "ex" && x.id === CUSTOM) { const f = $(`#bOut [data-a="cname"][data-d="${di}"][data-i="${i}"]`); f && f.focus(); }
    else { const f = $(`#bOut [data-a="${a}"][data-d="${di}"]${Number.isNaN(i) ? "" : `[data-i="${i}"]`}`); f && f.focus(); }
  });

  // ---------- 02.D antrenman günlüğü ----------
  // log: [{ id, date, prog, day, ex: [{ n, cat, reps, sets: [{ kg, reps }] }] }]   draft: devam eden antrenman
  const LOGK = "kuvvet_log_v1", DRAFTK = "kuvvet_draft_v1", DELK = "kuvvet_deload_v1";
  let wlog = (store.get(LOGK, []) || []).filter((s) => s && Array.isArray(s.ex)), draft = store.get(DRAFTK, null), deload = store.get(DELK, { last: null }) || { last: null };
  let wTab = "bugun", wChart = "", wMeas = "weight", restEnd = 0, restTick = 0;
  const MEASK = "kuvvet_meas_v1"; let meas = (store.get(MEASK, []) || []).filter((m) => m && m.date);
  const DAY = 864e5, today = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);
  const fmtDate = (iso) => new Date(iso).toLocaleDateString("tr-TR", { day: "numeric", month: "short" });
  const range = (r) => { const m = String(r).match(/(\d+)\s*[-–]\s*(\d+)/); if (m) return [Number(m[1]), Number(m[2])]; const n = parseInt(r, 10); return Number.isFinite(n) ? [n, n] : [8, 12]; };
  const r25 = (kg) => Math.round(kg / 2.5) * 2.5;
  const e1rm = (kg, reps) => (reps > 0 && kg > 0 ? kg * (1 + Math.min(reps, 12) / 30) : 0);
  const heavyCat = (cat) => ["diz", "mentese"].includes(cat);
  const incOf = (cat) => (heavyCat(cat) ? 5 : BD.cats[cat] && BD.cats[cat].c ? 2.5 : 1);
  const lastFor = (n) => { for (let i = wlog.length - 1; i >= 0; i--) { const e = wlog[i].ex.find((x) => x.n === n && x.sets.some((q) => q.kg > 0 || q.reps > 0)); if (e) return { date: wlog[i].date, ...e }; } return null; };
  // İlerletme kuralı: önceki seansta tüm setler aralığın üst ucuna ulaştıysa ağırlığı artır.
  function suggest(n, cat, reps) {
    const last = lastFor(n); if (!last) return null;
    const [lo, hi] = range(reps), done = last.sets.filter((q) => q.kg > 0 && q.reps > 0); if (!done.length) return null;
    const kg = Math.max(...done.map((q) => q.kg)), top = done.filter((q) => q.kg === kg);
    if (top.every((q) => q.reps >= hi)) { const inc = incOf(cat); return { kg: kg + inc, txt: `Geçen sefer tüm setlerde ${hi} tekrara ulaştın: ağırlığı ${inc === 1 ? "bir kademe (~1-2 kg)" : `${tr(inc)} kg`} artır.` }; }
    if (top.some((q) => q.reps < lo)) return { kg, txt: `Geçen sefer ${lo} tekrarın altına düştün: aynı ağırlıkta kal, gerekirse %5-10 azalt.` };
    return { kg, txt: `Aynı ağırlıkta kal, setlerde tekrar artırmaya çalış (hedef ${hi}).` };
  }
  const warmups = (kg, cat) => (BD.cats[cat] && BD.cats[cat].c && kg >= 30 ? [[0.4, 8], [0.6, 5], [0.8, 3]].map(([p, r]) => [Math.max(20, r25(kg * p)), r]).filter(([w], i, a) => w < kg && (i === 0 || w > a[i - 1][0])) : []);

  // Deload: son deload'dan (ya da ilk kayıttan) bu yana geçen hafta ve tıkanan hareketler.
  function deloadState() {
    const since = deload.last || (wlog[0] && wlog[0].date); if (!since) return null;
    const weeks = Math.floor((Date.now() - new Date(since)) / (7 * DAY)), inDeload = deload.last && Date.now() - new Date(deload.last) < 7 * DAY;
    const by = {}; wlog.filter((s) => !deload.last || s.date > deload.last).forEach((s) => s.ex.forEach((e) => { const b = Math.max(0, ...e.sets.map((q) => e1rm(q.kg, q.reps))); if (b) (by[e.n] = by[e.n] || []).push(b); }));
    const tracked = Object.entries(by).filter(([, a]) => a.length >= 4), stalled = tracked.filter(([, a]) => Math.max(...a.slice(-3)) <= Math.max(...a.slice(0, -3)) + 0.01).map(([n]) => n);
    return { weeks, inDeload, stalled, tracked: tracked.length, due: !inDeload && (weeks >= 6 || (tracked.length >= 3 && stalled.length / tracked.length >= 0.4)) };
  }

  function startDay(di) {
    const d = bst.days[di], ds = deloadState(), half = ds && ds.inDeload;
    draft = { started: Date.now(), prog: bst.name, day: dayLabel(d), ex: d.ex.map((x) => {
      const n = xName(x), sg = suggest(n, x.cat, x.reps), base = xSets(x), sets = half ? Math.max(1, Math.ceil(base / 2)) : base;
      return { n, id: x.id, ss: !!x.ss, cat: x.cat, reps: x.reps, rir: x.rir, rest: restOf(x), sets: Array.from({ length: sets }, () => ({ kg: sg ? String(sg.kg).replace(".", ",") : "", reps: "", done: false })) };
    }) };
    store.set(DRAFTK, draft); renderW(); goPanel("gunluk");
    if (matchMedia("(max-width: 760px)").matches) openSalon();
  }
  const numIn = (v) => { const n = Number(String(v).replace(",", ".")); return Number.isFinite(n) && n >= 0 ? n : 0; };
  async function finish() {
    const ex = draft.ex.map((e) => ({ n: e.n, cat: e.cat, reps: e.reps, sets: e.sets.filter((q) => q.done || (numIn(q.kg) && numIn(q.reps))).map((q) => ({ kg: numIn(q.kg), reps: numIn(q.reps) })) })).filter((e) => e.sets.length);
    if (!ex.length) { if (!await dialog({ title: "Hiç set işaretlenmedi", text: "Antrenman kaydedilmeden kapatılsın mı?", ok: "Kapat", danger: true })) return; }
    const mins = Math.round((Date.now() - draft.started) / 6e4), sess = ex.length ? { id: Date.now(), date: today(), prog: draft.prog, day: draft.day, ex } : null;
    if (sess) wlog.push(sess);
    store.set(LOGK, wlog); draft = null; store.set(DRAFTK, null); stopRest(); wTab = "gecmis"; renderW();
    if (sess) showSummary(sess, mins);
  }

  // Set arası dinlenme: set işaretlenince başlar.
  let restTotal = 0;
  function startRest(sec) { restEnd = Date.now() + sec * 1000; restTotal = sec * 1000; clearInterval(restTick); restTick = setInterval(paintRest, 250); paintRest(); }
  function stopRest() { restEnd = 0; clearInterval(restTick); paintRest(); }
  function paintRest() {
    const views = [["#wRest", "#wRestT"], ["#sRest", "#sRestT"]].map(([b, t]) => [$(b), $(t)]).filter(([b]) => b);
    if (!restEnd) { views.forEach(([b]) => { b.hidden = true; }); return; }
    const ms = Math.max(0, restEnd - Date.now()), left = Math.ceil(ms / 1000); restTotal = Math.max(restTotal, ms);
    views.forEach(([b, t]) => { b.hidden = false; t.textContent = left ? fmt(left) : "HAZIR"; });
    const ring = $("#sRing"); if (ring) { const C = 2 * Math.PI * 52; ring.style.strokeDasharray = C; ring.style.strokeDashoffset = C * (1 - (restTotal ? ms / restTotal : 0)); }
    if (!left) { clearInterval(restTick); restEnd = 0; try { navigator.vibrate && navigator.vibrate([250, 120, 250]); } catch { /* yok */ } beep(); setTimeout(() => { if (!restEnd) views.forEach(([b]) => { b.hidden = true; }); }, 4000); }
  }

  function chartSvg(points) {
    const W = 640, H = 220, P = 36, xs = points.map((_, i) => P + (points.length > 1 ? (i * (W - 2 * P)) / (points.length - 1) : (W - 2 * P) / 2));
    const vals = points.map((p) => p.v), lo = Math.min(...vals), hi = Math.max(...vals), pad = Math.max(2.5, (hi - lo) * 0.15), a = lo - pad, b = hi + pad;
    const y = (v) => H - P - ((v - a) / (b - a)) * (H - 2 * P);
    const path = points.map((p, i) => `${i ? "L" : "M"}${xs[i].toFixed(1)},${y(p.v).toFixed(1)}`).join("");
    const ticks = [a + pad, (a + b) / 2, b - pad], dec = hi - lo < 6 ? 1 : 0;
    return `<svg class="w-chart" viewBox="0 0 ${W} ${H}" role="img" aria-label="Tahmini 1RM gidişatı">` +
      ticks.map((t) => `<line x1="${P}" x2="${W - P}" y1="${y(t)}" y2="${y(t)}" class="g"/><text x="${P - 6}" y="${y(t) + 4}" text-anchor="end">${tr(t, dec)}</text>`).join("") +
      `<path d="${path}" class="l"/>` + points.map((p, i) => `<circle cx="${xs[i]}" cy="${y(p.v)}" r="4"><title>${p.tt || `${fmtDate(p.d)}: ${tr(p.v)} kg (en iyi set ${tr(p.kg)} × ${p.r})`}</title></circle>`).join("") +
      `<text x="${P}" y="${H - 8}">${fmtDate(points[0].d)}</text><text x="${W - P}" y="${H - 8}" text-anchor="end">${fmtDate(points[points.length - 1].d)}</text></svg>`;
  }

  function renderW() {
    const box = $("#wOut"), ds = deloadState();
    const tabs = `<div class="filter-group w-tabs">${[["bugun", draft ? "Devam eden antrenman" : "Antrenman başlat"], ["gecmis", `Geçmiş (${wlog.length})`], ["ilerleme", "İlerleme"], ["vucut", `Vücut (${meas.length})`]].map(([k, n]) => `<button class="pill-btn ${k === wTab ? "active" : ""}" data-w="tab" data-k="${k}">${n}</button>`).join("")}</div>`;
    const dl = ds && (ds.inDeload ? `<div class="cut-banner info"><strong>Deload haftası.</strong> Setler yarıya indirildi. Ağırlığı koru ya da %10 kadar azalt, setleri 3-4 tekrar cepte bırakarak bitir. Süre ve yapı bir uzman görüş birliğine dayanıyor (${refLink("bell23")}); deneysel kanıt sınırlı.</div>`
      : ds.due ? `<div class="program-caution"><strong>Deload zamanı olabilir.</strong> ${ds.weeks >= 6 ? `Son hafif haftadan bu yana ${ds.weeks} hafta geçti. ` : ""}${ds.stalled.length ? `Son 3 seansta ilerlemeyen hareketler: ${ds.stalled.map(esc).join(", ")}. ` : ""}Bir hafta setleri yarıya indirip hafif çalışmak yorgunluğu atmaya yardım edebilir (${refLink("bell23")}, uzman görüş birliği). <button class="b-link" data-w="deload">Bu hafta deload yapıyorum</button></div>` : "");
    let body = "";
    if (wTab === "bugun" && !draft) {
      const { prog: hp } = homePlanData();
      const progOpts = `<option value="cur" selected>Aktif: ${esc(bst.name)}</option>` +
        (saved.length ? `<optgroup label="Kayıtlı programların">${saved.map((p, i) => `<option value="saved:${i}">${esc(p.name)}</option>`).join("")}</optgroup>` : "") +
        `<optgroup label="Ev programı (aktif ekipman)"><option value="home">${esc(hp.name)}</option></optgroup>` +
        `<optgroup label="Hazır programlar">${K.programs.map((p) => `<option value="prog:${p.id}">${esc(p.name)} (${p.days} gün)</option>`).join("")}</optgroup>`;
      const picker = `<div class="w-progpick"><label>Program seç <select data-w="progpick" aria-label="Günlük için program seç">${progOpts}</select></label><button class="btn btn-outline" data-w="pdf" ${bst.days.some((d) => d.ex.length) ? "" : "disabled"}>PDF indir</button></div>`;
      body = picker + (bst.days.some((d) => d.ex.length) ? `<p class="w-lead">Program: <strong>${esc(bst.name)}</strong>. Hangi günü yapıyorsun?</p><div class="w-days">${bst.days.map((d, i) => `<button class="prog-card-btn${String(d.wd) === String((new Date().getDay() + 6) % 7) ? " active" : ""}" data-w="start" data-i="${i}" ${d.ex.length ? "" : "disabled"}><span class="prog-card-meta">${d.ex.length} HAREKET · ~${dayMin(d)} DK</span><span class="prog-card-title">${esc(dayLabel(d))}</span></button>`).join("")}</div>`
        : `<div class="w-empty"><p>Yukarıdan hazır ya da ev programlarından birini seç veya oluşturucudan kendi programını kur.</p><a class="btn btn-primary" href="#olustur">Programını kur →</a></div>`);
      body += `<div class="cut-banner info"><strong>Nasıl ilerlerim?</strong> Bir harekette tüm setlerde aralığın üst ucuna ulaşınca ağırlığı artır: squat ve deadlift türü hareketlerde ~5 kg, diğer bileşiklerde ~2,5 kg, izolede bir kademe. Tekrarın aralığın altına iner, haftalar içinde yeniden yukarı çıkarsın. Günlük bu öneriyi her harekette kendisi hesaplar. <em>Uygulama önerisi; yükü artırmanın gerekliliği güçlü, artış adımı ise kurala dayalı.</em></div>`;
    } else if (wTab === "bugun") {
      const doneN = draft.ex.reduce((s, e) => s + e.sets.filter((q) => q.done).length, 0), all = draft.ex.reduce((s, e) => s + e.sets.length, 0);
      body = `<div class="w-head"><div><span class="eyebrow">${esc(draft.prog)} · ${Math.round((Date.now() - draft.started) / 6e4)} dk</span><h3>${esc(draft.day)}</h3><span class="mono w-prog">${doneN} / ${all} set</span></div><div class="w-headbtn"><button class="btn btn-outline" data-w="salon">Salon modu</button><button class="btn btn-primary" data-w="finish">Antrenmanı bitir</button><button class="btn btn-outline" data-w="cancel">Vazgeç</button></div></div>` +
        `<div class="w-rest" id="wRest" hidden><span>Dinlenme</span><output id="wRestT">00:00</output><button class="timer-btn" data-w="rest30">+30 sn</button><button class="timer-btn" data-w="reststop">Geç</button></div>` +
        draft.ex.map((e, ei) => {
          const last = lastFor(e.n), sg = suggest(e.n, e.cat, e.reps), w0 = numIn((e.sets[0] || {}).kg), wu = warmups(w0, e.cat);
          return `<div class="w-ex"><div class="w-exhead"><h4>${esc(e.n)}</h4><span class="mono">${e.sets.length} × ${esc(e.reps)}${e.rir !== "" && e.rir != null ? ` · RIR ${esc(e.rir)}` : ""}</span></div>` +
            (last ? `<p class="w-meta">Geçen sefer (${fmtDate(last.date)}): ${last.sets.map((q) => `${tr(q.kg)}×${q.reps}`).join(", ")}</p>` : `<p class="w-meta">İlk kayıt: rahatça ${range(e.reps)[1]} tekrar yapabildiğin, 2-3 tekrar cepte kalan bir ağırlıkla başla.</p>`) +
            (sg ? `<p class="w-sug">${sg.txt}</p>` : "") + (e.ss && draft.ex[ei + 1] ? `<p class="w-meta"><strong>Süperset:</strong> setler arasında ${esc(draft.ex[ei + 1].n)} ile dönüşümlü yap.</p>` : "") +
            (BD.tech[e.id] ? `<details class="w-tech"><summary>Teknik</summary><ul>${BD.tech[e.id].map((t) => `<li>${t}</li>`).join("")}</ul><div class="ex-actions">${btn3d(e.id)}${btnVideo(videoFor(e), e.n)}</div></details>` : `<div class="ex-actions">${btn3d(e.id)}${btnVideo(videoFor(e), e.n)}</div>`) +
            (isBwEx(e) ? `<p class="w-meta"><strong>Kilo girişi:</strong> Kendi kilon + varsa üstüne eklediğin ağırlığı (çanta, dambıl, yelek) yaz.</p>` : "") +
            (wu.length ? `<p class="w-meta">Isınma: boş bar × 10 · ${wu.map(([w, r]) => `${tr(w)} × ${r}`).join(" · ")} <span class="w-un">(uygulama önerisi)</span></p>` : "") +
            `<div class="w-sets">${e.sets.map((q, si) => `<div class="w-set${q.done ? " done" : ""}"><span class="mono">${si + 1}</span><label><input inputmode="decimal" data-w="kg" data-e="${ei}" data-s="${si}" value="${esc(q.kg)}" placeholder="${isBwEx(e) ? "kendi kilon + ek" : ""}" aria-label="${si + 1}. set kilo"><span>kg</span></label><label><input inputmode="numeric" data-w="reps" data-e="${ei}" data-s="${si}" value="${esc(q.reps)}" placeholder="${esc(e.reps)}" aria-label="${si + 1}. set tekrar"><span>tekrar</span></label><button class="w-check" data-w="done" data-e="${ei}" data-s="${si}" aria-pressed="${q.done}" aria-label="${si + 1}. seti tamamla">${q.done ? "✓" : ""}</button></div>`).join("")}</div>` +
            `<div class="w-exfoot"><button class="b-link" data-w="addset" data-e="${ei}">+ set ekle</button>${e.sets.length > 1 ? `<button class="b-link" data-w="delset" data-e="${ei}">son seti sil</button>` : ""}</div></div>`;
        }).join("");
    } else if (wTab === "gecmis") {
      body = (wlog.length ? calendarHtml() : "") + `<div class="w-backup"><button class="btn btn-outline" data-w="backup">Yedek indir (.json)</button><button class="btn btn-outline" data-w="restore">Yedekten geri yükle</button><span class="w-meta">Yedek; günlüğü, kayıtlı programları ve oluşturucudaki programı içerir. Başka cihaza taşımak için kullan.</span></div>` + (wlog.length ? `<div class="w-hist">${[...wlog].reverse().slice(0, 30).map((s) => { const vol = s.ex.reduce((a, e) => a + e.sets.reduce((b, q) => b + q.kg * q.reps, 0), 0); return `<details class="w-hrow"><summary><span class="mono">${fmtDate(s.date)}</span><strong>${esc(s.day)}</strong><span class="mono">${s.ex.reduce((a, e) => a + e.sets.length, 0)} set · ${tr(vol / 1000, 1)} ton</span></summary><ul>${s.ex.map((e) => `<li><strong>${esc(e.n)}</strong>: ${e.sets.map((q) => `${tr(q.kg)}×${q.reps}`).join(", ")}</li>`).join("")}</ul><button class="b-link" data-w="delsess" data-id="${s.id}">bu kaydı sil</button></details>`; }).join("")}</div>` : `<div class="w-empty"><p>Henüz kayıtlı antrenman yok. Bitirdiğin her antrenman burada, takvimde ve ilerleme grafiğinde görünür.</p><button class="btn btn-primary" data-w="tab" data-k="bugun">İlk antrenmanını başlat →</button></div>`);
    } else if (wTab === "vucut") {
      const M = { weight: ["Kilo", "kg"], waist: ["Bel", "cm"], bf: ["Yağ oranı", "%"] }, pts = meas.filter((m) => m[wMeas] > 0).map((m) => ({ d: m.date, v: m[wMeas], tt: `${fmtDate(m.date)}: ${tr(m[wMeas])} ${M[wMeas][1]}` }));
      body = meas.length ? `<div class="filter-group" style="margin-bottom:12px">${Object.entries(M).map(([k, [n]]) => `<button class="pill-btn ${k === wMeas ? "active" : ""}" data-w="meas" data-k="${k}">${n}</button>`).join("")}</div>` + (pts.length > 1 ? chartSvg(pts) : "") +
        `<p class="w-meta">${pts.length > 1 ? `İlk ölçüme göre <strong>${pts[pts.length - 1].v >= pts[0].v ? "+" : ""}${tr(pts[pts.length - 1].v - pts[0].v)} ${M[wMeas][1]}</strong>. ` : ""}Haftada bir, aynı saatte ölç; tek ölçüme değil gidişata bak.</p>` +
        `<ul class="meas-list">${[...meas].reverse().slice(0, 12).map((m) => `<li><span class="mono">${fmtDate(m.date)}</span><span>${tr(m.weight)} kg · bel ${tr(m.waist)} cm · %${tr(m.bf)}</span><button class="b-link" data-w="delmeas" data-id="${m.date}">sil</button></li>`).join("")}</ul>`
        : `<p class="w-lead">Henüz ölçüm yok. <a href="#olcum">Ölçüm laboratuvarında</a> değerlerini gir ve "Bu ölçümü günlüğe kaydet"e bas.</p>`;
    } else {
      const names = [...new Set(wlog.flatMap((s) => s.ex.map((e) => e.n)))];
      if (!names.includes(wChart)) wChart = names[0] || "";
      const pts = wlog.map((s) => { const e = s.ex.find((x) => x.n === wChart); if (!e) return null; let best = null; e.sets.forEach((q) => { const v = e1rm(q.kg, q.reps); if (v && (!best || v > best.v)) best = { v, kg: q.kg, r: q.reps }; }); return best && { d: s.date, ...best }; }).filter(Boolean);
      body = names.length ? `<label class="w-pick">Hareket <select data-w="chart">${names.map((n) => `<option${n === wChart ? " selected" : ""}>${esc(n)}</option>`).join("")}</select></label>` +
        (pts.length ? (pts.length > 1 ? chartSvg(pts) : "") + `<p class="w-meta">Her nokta o günün en iyi setinden tahmin edilen 1RM (Epley). ${pts.length > 1 ? `İlk kayda göre <strong>${pts[pts.length - 1].v >= pts[0].v ? "+" : ""}${tr(pts[pts.length - 1].v - pts[0].v)} kg</strong>.` : "İkinci kayıttan sonra gidişat çizilir."}</p>` : "") + prTable()
        : `<div class="w-empty"><p>İlerleme grafiği ve kişisel rekorlar ilk antrenmanından sonra burada görünür.</p><button class="btn btn-primary" data-w="tab" data-k="bugun">Antrenman başlat →</button></div>`;
    }
    box.innerHTML = tabs + (dl || "") + body;
    paintRest(); renderStart();
  }
  const wBox = $("#wOut");
  wBox.addEventListener("click", async (ev) => {
    const b = ev.target.closest("[data-w]"); if (!b || b.tagName === "INPUT" || b.tagName === "SELECT") return;
    const w = b.dataset.w, e = draft && draft.ex[b.dataset.e];
    if (w === "tab") { wTab = b.dataset.k; return renderW(); }
    if (w === "meas") { wMeas = b.dataset.k; return renderW(); }
    if (w === "delmeas") { const prev = meas.slice(); meas = meas.filter((m) => m.date !== b.dataset.id); store.set(MEASK, meas); renderW(); return toast("Ölçüm silindi", () => { meas = prev; store.set(MEASK, meas); renderW(); }); }
    if (w === "start") return startDay(Number(b.dataset.i));
    if (w === "finish") return finish();
    if (w === "salon") return openSalon();
    if (w === "cancel") { if (!await dialog({ title: "Antrenmandan çık?", text: "Bu antrenmanda girdiğin setler kaydedilmeden silinir.", ok: "Sil ve çık", danger: true })) return; draft = null; store.set(DRAFTK, null); stopRest(); return renderW(); }
    if (w === "deload") { deload.last = today(); store.set(DELK, deload); return renderW(); }
    if (w === "backup") return download(jsonBlob({ kuvvet: 1, yedek: today(), log: wlog, deload, saved, program: bst, meas }), `kuvvet-yedek-${today()}.json`);
    if (w === "restore") return pickFile(async (o) => {
      if (!o || !Array.isArray(o.log)) return alertBox("Yedek okunamadı", "Bu dosya bir KUVVET yedeği değil.");
      if (!await dialog({ title: `Yedekte ${o.log.length} antrenman var`, text: "Bu cihazdaki günlükle birleştirilsin mi? Var olan kayıtlar silinmez.", ok: "Birleştir" })) return;
      const ids = new Set(wlog.map((s) => s.id)); wlog = [...wlog, ...o.log.filter((s) => s && Array.isArray(s.ex) && !ids.has(s.id))].sort((x, y) => (x.date < y.date ? -1 : x.date > y.date ? 1 : x.id - y.id));
      store.set(LOGK, wlog);
      if (o.deload && o.deload.last && (!deload.last || o.deload.last > deload.last)) { deload = o.deload; store.set(DELK, deload); }
      if (Array.isArray(o.meas)) { const ds = new Set(meas.map((m) => m.date)); meas = [...meas, ...o.meas.filter((m) => m && m.date && !ds.has(m.date))].sort((x, y) => (x.date < y.date ? -1 : 1)); store.set(MEASK, meas); }
      if (Array.isArray(o.saved)) { const names = new Set(saved.map((p) => p.name)); saved = [...saved, ...o.saved.filter((p) => p && p.data && !names.has(p.name) && bFix(p.data))].slice(0, 12); store.set("kuvvet_builder_saved", saved); }
      renderBuilder(); renderW(); toast("Yedek yüklendi");
    });
    if (w === "pdf") return exportAs("pdf", b);
    if (w === "rest30") { restEnd = (restEnd > Date.now() ? restEnd : Date.now()) + 30000; return paintRest(); }
    if (w === "reststop") return stopRest();
    if (w === "delsess") { const prev = wlog; wlog = wlog.filter((s) => String(s.id) !== b.dataset.id); store.set(LOGK, wlog); renderW(); return toast("Antrenman kaydı silindi", () => { wlog = prev; store.set(LOGK, wlog); renderW(); }); }
    if (w === "done") { const q = e.sets[b.dataset.s]; q.done = !q.done; if (q.done && !q.reps) q.reps = String(range(e.reps)[0]); store.set(DRAFTK, draft); renderW(); if (q.done) startRest(e.rest); return; }
    if (w === "addset") { const l = e.sets[e.sets.length - 1] || { kg: "" }; e.sets.push({ kg: l.kg, reps: "", done: false }); }
    if (w === "delset") e.sets.pop();
    store.set(DRAFTK, draft); renderW();
  });
  wBox.addEventListener("change", (ev) => {
    const el = ev.target, w = el.dataset.w;
    if (w === "chart") { wChart = el.value; return renderW(); }
    if (w === "progpick") {
      const v = el.value, prev = JSON.stringify(bst);
      if (v === "home") { const { prog: hp, eqList } = homePlanData(); importProgram(hp, "", false, eqList); toast(`"${hp.name}" günlüğe yüklendi`, () => { bst = JSON.parse(prev); bSave(); renderBuilder(); renderW(); }); }
      else if (v.startsWith("saved:")) { const sp = saved[Number(v.slice(6))]; const loaded = sp && bFix(JSON.parse(JSON.stringify(sp.data))); if (loaded) { bst = loaded; openRows.clear(); bSave(); renderBuilder(); renderW(); toast(`"${sp.name}" günlüğe yüklendi`, () => { bst = JSON.parse(prev); bSave(); renderBuilder(); renderW(); }); } }
      else if (v.startsWith("prog:")) { const pr = K.programs.find((p) => p.id === v.slice(5)); if (pr) { importProgram(pr, "", false); toast(`"${pr.name}" günlüğe yüklendi`, () => { bst = JSON.parse(prev); bSave(); renderBuilder(); renderW(); }); } }
      return;
    }
    if (!draft || (w !== "kg" && w !== "reps")) return;
    const e = draft.ex[el.dataset.e], si = Number(el.dataset.s); e.sets[si][w] = el.value.trim();
    // İlk setin ağırlığı değişince boş sonraki setlere de yaz.
    if (w === "kg" && si === 0) e.sets.forEach((q, i) => { if (i && !q.done) q.kg = el.value.trim(); });
    store.set(DRAFTK, draft);
    // Odak bir sonraki kutuya geçtikten sonra yeniden çiz ve odağı geri ver.
    setTimeout(() => {
      const a = document.activeElement, k = a && a.dataset && a.dataset.w ? `[data-w="${a.dataset.w}"][data-e="${a.dataset.e}"][data-s="${a.dataset.s}"]` : null;
      renderW(); const f = k && $(`#wOut ${k}`); if (f) { f.focus(); if (f.select) f.select(); }
    }, 0);
  });


  // ---------- salon modu: tam ekran, tek hareket, büyük düğmeler ----------
  let sIdx = 0, wake = null, beepCtx = null;
  const salonOpen = () => !!$("#salon");
  async function keepAwake(on) {
    try { if (on && "wakeLock" in navigator && !wake) { wake = await navigator.wakeLock.request("screen"); wake.addEventListener("release", () => { wake = null; }); } else if (!on && wake) { await wake.release(); wake = null; } } catch { wake = null; }
  }
  document.addEventListener("visibilitychange", () => { if (!document.hidden && salonOpen()) keepAwake(true); });
  function beep() {
    try {
      beepCtx = beepCtx || new (window.AudioContext || window.webkitAudioContext)(); beepCtx.resume();
      [0, 0.22, 0.44].forEach((d) => { const o = beepCtx.createOscillator(), g = beepCtx.createGain(); o.frequency.value = d > 0.4 ? 1175 : 880; g.gain.setValueAtTime(0.22, beepCtx.currentTime + d); g.gain.exponentialRampToValueAtTime(0.001, beepCtx.currentTime + d + 0.18); o.connect(g).connect(beepCtx.destination); o.start(beepCtx.currentTime + d); o.stop(beepCtx.currentTime + d + 0.2); });
    } catch { /* ses yok */ }
  }
  function openSalon() {
    if (!draft) return; let el = $("#salon");
    if (!el) { el = document.createElement("div"); el.id = "salon"; el.className = "salon"; el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", "Salon modu"); document.body.append(el); }
    document.documentElement.classList.add("salon-on");
    const first = draft.ex.findIndex((e) => e.sets.some((q) => !q.done)); sIdx = first < 0 ? draft.ex.length - 1 : first;
    try { beepCtx = beepCtx || new (window.AudioContext || window.webkitAudioContext)(); } catch { /* yok */ }
    keepAwake(true); renderSalon();
  }
  function closeSalon() { const el = $("#salon"); if (el) el.remove(); document.documentElement.classList.remove("salon-on"); keepAwake(false); renderW(); }
  const stepKg = (cat) => (heavyCat(cat) || (BD.cats[cat] && BD.cats[cat].c) ? 2.5 : 1);
  function renderSalon() {
    const el = $("#salon"); if (!el || !draft) return;
    const e = draft.ex[sIdx], N = draft.ex.length, done = draft.ex.reduce((s, x) => s + x.sets.filter((q) => q.done).length, 0), all = draft.ex.reduce((s, x) => s + x.sets.length, 0);
    const last = lastFor(e.n), sg = suggest(e.n, e.cat, e.reps), wu = warmups(numIn((e.sets[0] || {}).kg), e.cat);
    el.innerHTML = `<div class="salon-top"><button class="salon-x" data-s="close" aria-label="Salon modundan çık">×</button><div><strong>${esc(draft.day)}</strong><span class="mono">${done}/${all} set · ${Math.round((Date.now() - draft.started) / 6e4)} dk</span></div><button class="btn btn-primary" data-s="finish">Bitir</button></div>` +
      `<div class="salon-prog" aria-hidden="true"><i style="width:${all ? (done / all) * 100 : 0}%"></i></div>` +
      `<div class="salon-rest" id="sRest" hidden><svg viewBox="0 0 120 120" aria-hidden="true"><circle cx="60" cy="60" r="52" class="bg"/><circle cx="60" cy="60" r="52" class="fg" id="sRing"/></svg><output id="sRestT">00:00</output><div><button class="timer-btn" data-s="rest30">+30 sn</button><button class="timer-btn" data-s="reststop">Geç</button></div></div>` +
      `<div class="salon-body" id="sBody"><span class="eyebrow">${sIdx + 1} / ${N} · ${BD.cats[e.cat] ? BD.cats[e.cat].name : ""}</span><h2>${esc(e.n)}</h2><p class="salon-target mono">${e.sets.length} × ${esc(e.reps)}${e.rir !== "" && e.rir != null ? ` · RIR ${esc(e.rir)}` : ""}</p>` +
      (last ? `<p class="w-meta">Geçen sefer: ${last.sets.map((q) => `${tr(q.kg)}×${q.reps}`).join(", ")}</p>` : "") + (sg ? `<p class="w-sug">${sg.txt}</p>` : "") +
      (wu.length ? `<p class="w-meta">Isınma: boş bar × 10 · ${wu.map(([w, r]) => `${tr(w)} × ${r}`).join(" · ")}</p>` : "") +
      (e.ss && draft.ex[sIdx + 1] ? `<p class="w-meta"><strong>Süperset:</strong> ${esc(draft.ex[sIdx + 1].n)} ile dönüşümlü.</p>` : "") +
      (BD.tech[e.id] ? `<details class="w-tech"><summary>Teknik</summary><ul>${BD.tech[e.id].map((t) => `<li>${t}</li>`).join("")}</ul><div class="ex-actions">${btn3d(e.id)}${btnVideo(videoFor(e), e.n)}</div></details>` : `<div class="ex-actions">${btn3d(e.id)}${btnVideo(videoFor(e), e.n)}</div>`) +
      (isBwEx(e) ? `<p class="w-meta"><strong>Kilo girişi:</strong> Kendi kilon + varsa üstüne eklediğin ağırlığı (çanta, dambıl, yelek) yaz.</p>` : "") +
      `<div class="salon-sets">${e.sets.map((q, si) => `<div class="salon-set${q.done ? " done" : ""}"><span class="mono">${si + 1}</span>` +
        `<div class="salon-num"><button data-s="kg-" data-i="${si}" aria-label="Ağırlığı azalt">−</button><input inputmode="decimal" data-s="kg" data-i="${si}" value="${esc(q.kg)}" placeholder="${isBwEx(e) ? "kendi kilon + ek" : ""}" aria-label="${si + 1}. set kilo"><span>kg</span><button data-s="kg+" data-i="${si}" aria-label="Ağırlığı artır">+</button></div>` +
        `<div class="salon-num"><button data-s="r-" data-i="${si}" aria-label="Tekrarı azalt">−</button><input inputmode="numeric" data-s="reps" data-i="${si}" value="${esc(q.reps)}" placeholder="${esc(String(range(e.reps)[0]))}" aria-label="${si + 1}. set tekrar"><span>tkr</span><button data-s="r+" data-i="${si}" aria-label="Tekrarı artır">+</button></div>` +
        `<button class="salon-check" data-s="done" data-i="${si}" aria-pressed="${q.done}" aria-label="${si + 1}. seti tamamla">${q.done ? "✓" : "Bitti"}</button></div>`).join("")}</div>` +
      `<div class="w-exfoot"><button class="b-link" data-s="addset">+ set ekle</button>${e.sets.length > 1 ? `<button class="b-link" data-s="delset">son seti sil</button>` : ""}</div></div>` +
      `<div class="salon-nav"><button class="btn btn-outline" data-s="prev" ${sIdx ? "" : "disabled"}>← Önceki</button><span class="salon-dots">${draft.ex.map((x, i) => `<i class="${i === sIdx ? "cur" : ""}${x.sets.every((q) => q.done) ? " ok" : ""}"></i>`).join("")}</span><button class="btn ${sIdx < N - 1 ? "btn-outline" : "btn-primary"}" data-s="${sIdx < N - 1 ? "next" : "finish"}">${sIdx < N - 1 ? "Sonraki →" : "Bitir"}</button></div>`;
    paintRest();
  }
  document.addEventListener("click", (ev) => {
    const b = ev.target.closest("#salon [data-s]"); if (!b || b.tagName === "INPUT") return;
    const s = b.dataset.s, e = draft && draft.ex[sIdx], si = Number(b.dataset.i), q = e && e.sets[si];
    if (s === "close") return closeSalon();
    if (s === "finish") { return finish().then(() => { if (!draft) { const el = $("#salon"); if (el) el.remove(); document.documentElement.classList.remove("salon-on"); keepAwake(false); } }); }
    if (s === "prev") sIdx = Math.max(0, sIdx - 1);
    else if (s === "next") sIdx = Math.min(draft.ex.length - 1, sIdx + 1);
    else if (s === "rest30") { restEnd = (restEnd > Date.now() ? restEnd : Date.now()) + 30000; return paintRest(); }
    else if (s === "reststop") return stopRest();
    else if (s === "kg+" || s === "kg-") { const v = Math.max(0, numIn(q.kg) + (s === "kg+" ? 1 : -1) * stepKg(e.cat)); q.kg = String(v).replace(".", ","); if (si === 0) e.sets.forEach((o, i) => { if (i && !o.done) o.kg = q.kg; }); }
    else if (s === "r+" || s === "r-") { q.reps = String(Math.max(0, (numIn(q.reps) || (s === "r+" ? range(e.reps)[0] - 1 : 1)) + (s === "r+" ? 1 : -1))); }
    else if (s === "done") {
      q.done = !q.done; if (q.done && !q.reps) q.reps = String(range(e.reps)[0]);
      if (q.done) { startRest(e.rest); if (e.sets.every((o) => o.done) && sIdx < draft.ex.length - 1) setTimeout(() => { sIdx++; renderSalon(); }, 700); }
    }
    else if (s === "addset") { const l = e.sets[e.sets.length - 1] || { kg: "" }; e.sets.push({ kg: l.kg, reps: "", done: false }); }
    else if (s === "delset") e.sets.pop();
    store.set(DRAFTK, draft); renderSalon();
  });
  document.addEventListener("change", (ev) => {
    const el = ev.target; if (!el.closest("#salon") || !el.dataset.s) return;
    const e = draft.ex[sIdx], si = Number(el.dataset.i); e.sets[si][el.dataset.s] = el.value.trim();
    if (el.dataset.s === "kg" && si === 0) e.sets.forEach((o, i) => { if (i && !o.done) o.kg = el.value.trim(); });
    store.set(DRAFTK, draft);
  });
  document.addEventListener("keydown", (ev) => {
    if (salonOpen() && ev.key === "Escape") return closeSalon();
    // Enter: seti işaretle (salon ve günlük listesinde tekrar kutusunda)
    const el = ev.target; if (ev.key !== "Enter" || !(el.matches && el.matches('#salon input[data-s="reps"], #wOut input[data-w="reps"]'))) return;
    ev.preventDefault(); el.dispatchEvent(new Event("change", { bubbles: true }));
    const btn = el.closest("#salon") ? $(`#salon [data-s="done"][data-i="${el.dataset.i}"]`) : $(`#wOut [data-w="done"][data-e="${el.dataset.e}"][data-s="${el.dataset.s}"]`);
    setTimeout(() => btn && !(btn.getAttribute("aria-pressed") || "").includes("true") && btn.click(), 10);
  });
  // Kaydırarak hareket değiştir.
  let swX = null;
  document.addEventListener("touchstart", (e) => { if (e.target.closest("#sBody") && !e.target.closest("input,button")) swX = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  document.addEventListener("touchend", (e) => {
    if (!swX) return; const dx = e.changedTouches[0].clientX - swX[0], dy = e.changedTouches[0].clientY - swX[1]; swX = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) { sIdx = Math.max(0, Math.min(draft.ex.length - 1, sIdx + (dx < 0 ? 1 : -1))); renderSalon(); }
  }, { passive: true });

  // ---------- antrenman özeti, rekorlar, takvim ----------
  const bestE1 = (sets) => Math.max(0, ...sets.map((q) => e1rm(q.kg, q.reps)));
  function prsOf(session, before) {
    return session.ex.map((e) => { const prev = Math.max(0, ...before.flatMap((s) => s.ex.filter((x) => x.n === e.n)).map((x) => bestE1(x.sets))), now = bestE1(e.sets); return prev > 0 && now > prev + 0.01 ? { n: e.n, now, prev } : null; }).filter(Boolean);
  }
  function summaryCanvas(s, prs, mins) {
    const W = 1080, H = 1350, cv = document.createElement("canvas"); cv.width = W; cv.height = H; const c = cv.getContext("2d");
    const sets = s.ex.reduce((a, e) => a + e.sets.length, 0), ton = s.ex.reduce((a, e) => a + e.sets.reduce((b, q) => b + q.kg * q.reps, 0), 0) / 1000;
    c.fillStyle = "#141413"; c.fillRect(0, 0, W, H);
    c.fillStyle = "#E87D5A"; c.font = "600 30px 'JetBrains Mono', monospace"; c.fillText("KUVVET · ANTRENMAN", 80, 120);
    c.fillStyle = "#F4F1EA"; c.font = "700 84px 'Space Grotesk', sans-serif"; c.fillText(s.day.slice(0, 22), 80, 230);
    c.fillStyle = "#B0AAA0"; c.font = "500 32px 'JetBrains Mono', monospace"; c.fillText(new Date(s.date).toLocaleDateString("tr-TR", { day: "numeric", month: "long", year: "numeric" }).toUpperCase(), 80, 290);
    [[String(sets), "SET"], [tr(ton, 1), "TON"], [mins ? String(mins) : "-", "DAKİKA"]].forEach(([v, l], i) => { const x = 80 + i * 320; c.fillStyle = "#F4F1EA"; c.font = "700 96px 'Space Grotesk', sans-serif"; c.fillText(v, x, 470); c.fillStyle = "#B0AAA0"; c.font = "500 26px 'JetBrains Mono', monospace"; c.fillText(l, x, 515); });
    c.fillStyle = "#2D2C29"; c.fillRect(80, 580, W - 160, 2);
    let y = 660;
    if (prs.length) { c.fillStyle = "#E87D5A"; c.font = "600 28px 'JetBrains Mono', monospace"; c.fillText("YENİ REKOR", 80, y); y += 60; prs.slice(0, 4).forEach((p) => { c.fillStyle = "#F4F1EA"; c.font = "600 40px Inter, sans-serif"; c.fillText(p.n.slice(0, 30), 80, y); c.textAlign = "right"; c.fillStyle = "#8fbf9c"; c.font = "700 38px 'JetBrains Mono', monospace"; c.fillText(`+${tr(p.now - p.prev)} kg`, W - 80, y); c.textAlign = "left"; y += 66; }); y += 20; }
    c.fillStyle = "#B0AAA0"; c.font = "600 28px 'JetBrains Mono', monospace"; c.fillText("HAREKETLER", 80, y); y += 56;
    s.ex.slice(0, prs.length ? 5 : 9).forEach((e) => { const b = e.sets.reduce((m, q) => (q.kg > m.kg ? q : m), e.sets[0]); c.fillStyle = "#F4F1EA"; c.font = "500 36px Inter, sans-serif"; c.fillText(e.n.slice(0, 32), 80, y); c.textAlign = "right"; c.font = "600 34px 'JetBrains Mono', monospace"; c.fillText(`${e.sets.length} × ${tr(b.kg)} kg`, W - 80, y); c.textAlign = "left"; y += 58; });
    c.fillStyle = "#6f6a61"; c.font = "500 26px 'JetBrains Mono', monospace"; c.fillText("KUVVET · PROGRAM · GÜNLÜK · ÖLÇÜM", 80, H - 70);
    return cv;
  }
  async function showSummary(s, mins) {
    const prs = prsOf(s, wlog.filter((x) => x.id !== s.id && x.date <= s.date)), sets = s.ex.reduce((a, e) => a + e.sets.length, 0), ton = s.ex.reduce((a, e) => a + e.sets.reduce((b, q) => b + q.kg * q.reps, 0), 0);
    const d = document.createElement("dialog"); d.className = "kdialog sum-dlg";
    d.innerHTML = `<span class="eyebrow">Antrenman tamamlandı</span><h3>${esc(s.day)}</h3><div class="sum-stats"><div><strong>${sets}</strong><span>set</span></div><div><strong>${tr(ton / 1000, 1)}</strong><span>ton</span></div><div><strong>${mins || "<1"}</strong><span>dakika</span></div></div>` +
      (prs.length ? `<div class="sum-prs"><span class="b-export-k">Yeni rekor</span>${prs.map((p) => `<p><strong>${esc(p.n)}</strong> tahmini 1RM ${tr(p.now)} kg <span>(+${tr(p.now - p.prev)} kg)</span></p>`).join("")}</div>` : `<p>Bugünkü setler kaydedildi. Bir sonraki antrenmanda ağırlık önerileri buna göre gelecek.</p>`) +
      `<div class="kdialog-btns"><button class="btn btn-outline" data-x="share">Resim olarak paylaş</button><button class="btn btn-primary" data-x="close">Tamam</button></div>`;
    document.body.append(d); d.showModal();
    d.addEventListener("click", async (e) => {
      const b = e.target.closest("[data-x]"); if (!b) return;
      if (b.dataset.x === "close") return d.close();
      try { await document.fonts.ready; } catch { /* yok */ }
      const blob = await toBlob(summaryCanvas(s, prs, mins), "image/png"), file = new File([blob], `antrenman-${s.date}.png`, { type: "image/png" });
      if (navigator.canShare && navigator.canShare({ files: [file] })) { try { await navigator.share({ files: [file], title: "Antrenmanım" }); } catch { /* vazgeçildi */ } }
      else { download(blob, file.name); toast("Özet resmi indirildi"); }
    });
    d.addEventListener("close", () => d.remove());
  }
  function calendarHtml() {
    const days = new Set(wlog.map((s) => s.date)), now = new Date(today()), dow = (now.getDay() + 6) % 7, start = new Date(now - (dow + 7 * 11) * DAY);
    let cells = ""; for (let w = 0; w < 12; w++) for (let d = 0; d < 7; d++) { const t = new Date(+start + (w * 7 + d) * DAY), iso = t.toISOString().slice(0, 10), fut = t > now; cells += `<i class="${days.has(iso) ? "on" : ""}${fut ? " fut" : ""}" style="grid-column:${w + 1};grid-row:${d + 1}" title="${fmtDate(iso)}${days.has(iso) ? ": antrenman" : ""}"></i>`; }
    const wk = wlog.filter((s) => new Date(s.date) >= new Date(now - dow * DAY)).length;
    let streak = 0; for (let w = 0; ; w++) { const a = new Date(now - (dow + 7 * w) * DAY), b = new Date(+a + 7 * DAY); if (wlog.some((s) => new Date(s.date) >= a && new Date(s.date) < b)) streak++; else if (w === 0 && streak === 0) continue; else break; }
    return `<div class="cal"><div class="cal-grid" aria-label="Son 12 hafta">${cells}</div><div class="cal-txt"><strong>${wk}</strong> antrenman bu hafta<br><strong>${streak}</strong> hafta üst üste</div></div>`;
  }
  function prTable() {
    const by = {}; wlog.forEach((s) => s.ex.forEach((e) => e.sets.forEach((q) => { const v = e1rm(q.kg, q.reps); if (!v) return; const r = by[e.n]; if (!r || v > r.v) by[e.n] = { v, kg: q.kg, reps: q.reps, d: s.date }; })));
    const rows = Object.entries(by).sort((a, b) => b[1].v - a[1].v);
    return rows.length ? `<h4 class="w-h4">Kişisel rekorlar</h4><div style="overflow-x:auto"><table class="rm-table w-pr"><thead><tr><th>Hareket</th><th>En iyi set</th><th>Tahmini 1RM</th><th>Tarih</th></tr></thead><tbody>${rows.map(([n, r]) => `<tr><td>${esc(n)}</td><td class="mono">${tr(r.kg)} × ${r.reps}</td><td class="mono"><strong>${tr(r.v)} kg</strong></td><td class="mono">${fmtDate(r.d)}</td></tr>`).join("")}</tbody></table></div>` : "";
  }

  // ---------- 03 ölçüm ----------
  // Sonucu aralık üzerinde göster: bands [başlangıç, bitiş, etiket, sınıf]
  function rangeBar(v, bands, fmtV, note) {
    const lo = bands[0][0], hi = bands[bands.length - 1][1], pos = Math.max(0, Math.min(100, ((v - lo) / (hi - lo)) * 100));
    return `<div class="rbar"><div class="rbar-track">${bands.map(([f, t, , c]) => `<span class="${c}" style="width:${((t - f) / (hi - lo)) * 100}%"></span>`).join("")}<b style="left:${pos}%" aria-hidden="true"></b></div>` +
      `<div class="rbar-lab">${bands.map(([f, t, l]) => `<span style="width:${((t - f) / (hi - lo)) * 100}%">${l}</span>`).join("")}</div><p class="rbar-note">Sen buradasın: <strong>${fmtV(v)}</strong>${note ? ` · ${note}` : ""}</p></div>`;
  }
  let lastMeas = null;
  const PL = [[25, 450, 30, "#C8102E", "#fff"], [20, 450, 27, "#1F4E8C", "#fff"], [15, 400, 25, "#E0A800", "#171615"], [10, 325, 23, "#2F6B45", "#fff"], [5, 228, 20, "#F4F1EA", "#171615"], [2.5, 190, 16, "#2D2C29", "#fff"], [1.25, 160, 13, "#A8A296", "#171615"]];
  function load(total, bar) { let side = Math.max(0, (total - bar) / 2); const out = []; for (const p of PL) while (side >= p[0] - 1e-9) { out.push(p); side -= p[0]; } return { plates: out, left: side * 2 }; }
  function barSvg(total, bar) {
    const { plates } = load(total, bar); let s = "", x = 318;
    const rect = (px, p) => { const ht = p[1] * 0.4, y = 100 - ht / 2; return `<rect x="${px}" y="${y}" width="${p[2]}" height="${ht}" rx="3" fill="${p[3]}" stroke="#171615" stroke-opacity=".35"/>` + (p[0] >= 5 ? `<text x="${px + p[2] / 2}" y="105" fill="${p[4]}">${p[0]}</text>` : ""); };
    for (const p of plates) { x -= p[2]; s += rect(x, p) + rect(1200 - x - p[2], p); }
    return `<svg class="bar" viewBox="0 0 1200 200" role="img" aria-label="${tr(total, 2)} kg yüklü bar"><rect x="120" y="91" width="210" height="18" rx="3" fill="#C9C2B4"/><rect x="870" y="91" width="210" height="18" rx="3" fill="#C9C2B4"/><rect x="330" y="95" width="540" height="10" fill="#8A847A"/><rect x="318" y="82" width="14" height="36" rx="3" fill="#545049"/><rect x="868" y="82" width="14" height="36" rx="3" fill="#545049"/>${s}</svg>`;
  }
  const sideText = (total, bar) => { const { plates, left } = load(total, bar); if (!plates.length) return `Boş bar (${bar} kg)`; const m = new Map(); plates.forEach((p) => m.set(p[0], (m.get(p[0]) || 0) + 1)); return `Her yana <strong>${[...m].map(([k, n]) => (n > 1 ? `${n}×` : "") + tr(k, 2)).join(" + ")}</strong>, bar ${bar} kg` + (left > 0.01 ? `; ${tr(left, 2)} kg eksik kalır` : ""); };

  const old = store.get("kuvvet_comp_v1", {}) || {};
  const form = Object.assign({ sex: old.gender, height: old.height, weight: old.weight, waist: old.waist, neck: old.neck, hip: old.hip, act: old.act }, store.get("kuvvet_form_v2", {}));
  const SEX = { id: "sex", label: "Cinsiyet", opts: [["male", "Erkek"], ["female", "Kadın"]], def: "male" };
  const N = (id, label, def, min, max, full) => ({ id, label, def, min, max, full });
  const stat = (label, val, sub) => `<div class="result-stat"><span class="result-stat-label">${label}</span><span class="result-stat-val">${val}</span>${sub ? `<span style="font-size: 0.75rem; color: var(--ink-secondary);">${sub}</span>` : ""}</div>`;
  const table = (head, rows) => `<div style="overflow-x:auto"><table class="rm-table"><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.join("")}</tbody></table></div>`;
  const row = (cells, hl) => `<tr${hl ? ' class="hl"' : ""}>${cells.map((c) => `<td>${c}</td>`).join("")}</tr>`;
  let barKg = 0;
  const LABS = {
    vucut: { name: "01 · Kompozisyon, WHtR & Kalori", title: "Antropometrik Ölçümlerin", fields: [Object.assign({ full: true }, SEX), N("height", "Boy (cm)", 180, 140, 220), N("weight", "Kilo (kg)", 80, 35, 220), N("waist", "Bel çevresi (cm)", 84, 50, 180), N("neck", "Boyun çevresi (cm)", 38, 25, 60), Object.assign(N("hip", "Kalça çevresi (cm)", 98, 60, 180, true), { when: (f) => f.sex === "female" }),
        { id: "act", label: "Gerçek aktivite ve günlük adım", full: true, def: "1.45", opts: [["1.3", "Düşük (masa başı, 3-5 bin adım)"], ["1.45", "Orta (7-9 bin adım, haftada 3-4 idman)"], ["1.6", "Yüksek (10-12 bin adım, haftada 4-5 idman)"], ["1.75", "Çok yüksek (fiziksel iş veya 15 bin+ adım)"]] }],
      hint: "Beli göbek hizasından (kadında en dar yerden), boynu gırtlağın hemen altından ölç. Mezura formülü laboratuvara göre birkaç puan sapabilir; tek sayıya değil haftalar içindeki gidişata bak.",
      run(f) {
        const male = f.sex === "male", diff = male ? f.waist - f.neck : f.waist + f.hip - f.neck;
        if (diff < 6) return `<h3 style="font-size: 1.2rem; margin-bottom: 14px;">Ölçüm doğrulaması gerekli</h3><div class="cut-banner">${male ? "Bel çevresi boyundan" : "Bel ve kalça toplamı boyundan"} en az 6 cm büyük olmalı. Ölçüleri kontrol et.</div>`;
        const den = male ? 1.0324 - 0.19077 * Math.log10(diff) + 0.15456 * Math.log10(f.height) : 1.29579 - 0.35004 * Math.log10(diff) + 0.221 * Math.log10(f.height);
        const bf = 495 / den - 450;
        if (!(bf >= (male ? 3 : 10) && bf <= 60)) return `<div class="cut-banner">Bu ölçülerle formül anlamlı sonuç vermiyor. Boy, bel ve boyun değerlerini kontrol et.</div>`;
        lastMeas = { weight: f.weight, waist: f.waist, bf: Math.round(bf * 10) / 10 };
        const lbm = f.weight * (1 - bf / 100), hM = f.height / 100, w = Math.round((f.waist / f.height) * 100) / 100, ffmi = lbm / (hM * hM) + 6.3 * (1.8 - hM), tdee = (370 + 21.6 * lbm) * Number(f.act);
        const band = w < 0.4 ? "Düşük" : w < 0.5 ? "Sağlıklı (< 0.50)" : w < 0.6 ? "Artmış risk (0.50-0.59)" : "Yüksek risk (≥ 0.60)";
        const [a, b] = male ? [12, 20] : [20, 28], floor = male ? 1500 : 1200;
        let cutLink = false, cal = tdee, plan = "Vücut Rekompozisyonu (Bakım)", why = "Bakım kalorisi, yeterli protein ve düzenli ağırlık artışı bu aralık için iyi bir başlangıç.";
        if (bf < a) { cal = tdee + 200; plan = "Temiz Fazla (+200 kcal)"; why = "Küçük bir fazla yeter; daha büyük fazla çoğunlukla yağ olarak birikir."; }
        else if (bf > b) { cal = Math.min(tdee, Math.max(floor, tdee - Math.min(500, tdee * 0.2))); plan = `Kontrollü Yağ Kaybı (-${tr(tdee - cal, 0)} kcal)`; why = "Haftada vücut ağırlığının %0,5-1'i kadar kayıp hedefle. Ağırlıkları düşürme, adımını artır."; cutLink = true; }
        const pr = lbm * 2.1, fat = (cal * 0.27) / 9, carb = Math.max(0, (cal - pr * 4 - fat * 9) / 4);
        return `<h3 style="font-size: 1.2rem; margin-bottom: 18px;">Kompozisyon ve Kalori Projeksiyonu</h3><div class="result-grid">${stat("US Navy yağ oranı", `%${tr(bf)}`)}${stat("WHtR (bel / boy)", tr(w, 2), band)}${stat("Normalize FFMI", tr(ffmi), `Yağsız kütle: ${tr(lbm)} kg`)}${stat("Günlük enerji (TDEE)", `${tr(tdee, 0)} kcal`, "Katch-McArdle")}</div>` +
          rangeBar(w, [[0.3, 0.4, "Düşük", "mid"], [0.4, 0.5, "Sağlıklı", "ok"], [0.5, 0.6, "Artmış risk", "mid"], [0.6, 0.75, "Yüksek risk", "high"]], (x) => `bel / boy ${tr(x, 2)}`, "NICE eşikleri") +
          `<p class="meas-save"><button type="button" class="btn btn-outline" data-savemeas>Bu ölçümü günlüğe kaydet</button><span>Kilo, bel ve yağ oranını haftalar içinde grafik olarak izle.</span></p>` +
          `<div class="strategy-box"><h4>Önerilen strateji: ${plan}</h4><p>${why}</p>${cutLink ? `<p><button type="button" class="b-link" data-cutlink style="color: #E87D5A;">Program oluşturucuda definasyon modunu aç →</button></p>` : ""}<div class="macro-bar"><div><span class="result-stat-label" style="color: var(--ink-muted-dark);">Hedef kalori</span><strong class="mono" style="font-size: 1.15rem; color: #F4F1EA;">${tr(Math.round(cal / 10) * 10, 0)} kcal</strong></div><div><span class="result-stat-label" style="color: var(--ink-muted-dark);">Protein / Yağ</span><strong class="mono" style="font-size: 1.05rem; color: #F4F1EA;">${tr(pr, 0)}g / ${tr(fat, 0)}g</strong></div><div><span class="result-stat-label" style="color: var(--ink-muted-dark);">Karbonhidrat</span><strong class="mono" style="font-size: 1.15rem; color: #F4F1EA;">${tr(carb, 0)}g</strong></div></div></div>` +
          `<p style="font-size: 0.8rem; color: var(--ink-secondary);">Strateji eşikleri (yağ oranı aralıkları, +200 / -500 kcal) ve aktivite çarpanları yaklaşık uygulama değerleridir. İlk 14 gün mutfak terazisiyle ölç, haftalık tartı ortalamasına göre 100-200 kcal güncelle. 18 yaşından küçüksen, hamileysen veya yeme bozukluğu geçmişin varsa hedefi bir uzmanla belirle. WHtR eşikleri: ${refLink("nice")}.</p>`;
      },
      after(box) {
        const b = $("[data-cutlink]", box); if (b) b.addEventListener("click", () => { bst.cut = true; bSave(); renderBuilder(); goPanel("olustur"); toast("Oluşturucuda definasyon modu açıldı"); });
        const s = $("[data-savemeas]", box); if (s) s.addEventListener("click", () => { const m = { date: today(), ...lastMeas }, prev = meas.slice(); meas = meas.filter((x) => x.date !== m.date).concat(m).sort((x, y) => (x.date < y.date ? -1 : 1)); store.set(MEASK, meas); renderW(); toast("Ölçüm günlüğe kaydedildi", () => { meas = prev; store.set(MEASK, meas); renderW(); }); });
      } },
    rm: { name: "02 · 1RM & Bar Yükleme", title: "Çalışma Setinden 1RM Hesapla", fields: [{ id: "rmMode", label: "Hesaplama yöntemi", full: true, def: "plates", seg: [["plates", "Yalnızca plakalar", "Bara taktığın plakaların ağırlığını gir; seçtiğin bar ağırlığı otomatik üstüne eklenir."], ["total", "Toplam (bar + plakalar)", "Bar dahil toplam ağırlığı gir; bar ağırlığı seçimi yalnızca plaka dağılımını gösterir."]] }, N("rmW", "Ağırlık (kg)", 70, 2, 500), N("rmR", "Yapılan tekrar (1-15)", 6, 1, 15), { id: "rmRir", label: "Cepte kalan tekrar (RIR)", full: true, def: "1", opts: [["0", "RIR 0 (tam tükeniş / RPE 10)"], ["1", "RIR 1 (1 tekrar daha çıkardı / RPE 9)"], ["2", "RIR 2 (RPE 8)"], ["3", "RIR 3 (RPE 7)"]] }, { id: "rmBar", label: "Bar ağırlığı", full: true, def: "20", opts: [["20", "20 kg (olimpik)"], ["15", "15 kg (kadın olimpik)"], ["10", "10 kg (kısa bar)"], ["0", "0 kg (dambıl / makine)"]] }],
      hint: "Epley ve Brzycki formüllerinin ortalaması. Plaka ağırlığını tek başına giriyorsan 'Yalnızca plakalar'ı seç; bar ağırlığı otomatik eklenir. Tablodaki bir ağırlığa tıkla, bar yüklensin.",
      run(f) {
        const r = Math.round(f.rmR) + Number(f.rmRir), bar = Number(f.rmBar), wEff = f.rmMode === "plates" ? f.rmW + bar : f.rmW;
        const ep = r === 1 ? wEff : wEff * (1 + r / 30), bz = r === 1 ? wEff : (wEff * 36) / (37 - r), m = (ep + bz) / 2;
        const shown = Math.max(bar, barKg || Math.round((m * 0.8) / 2.5) * 2.5);
        const rows = [[95, "2 tekrar", "Pik kuvvet"], [90, "3-4 tekrar", "Ağır bileşik"], [85, "5-6 tekrar", "Kuvvet + hipertrofi"], [80, "7-8 tekrar", "Ana hipertrofi bloğu"], [75, "9-10 tekrar", "Orta tekrar"], [70, "11-12 tekrar", "İzole / makine"]].map(([p, t, n]) => { const kg = Math.max(bar, Math.round((m * p) / 100 / 2.5) * 2.5); return row([`<strong class="mono">%${p}</strong>`, `<button type="button" data-kg="${kg}" aria-label="${tr(kg)} kg barı yükle">${tr(kg)} kg</button>`, t, `<span style="color: var(--ink-secondary);">${n}</span>`], kg === shown); });
        return `<h3 style="font-size: 1.2rem; margin-bottom: 16px;">Tahmini 1RM ve Çalışma Ağırlıkları</h3><div class="result-grid">${stat("Tahmini 1RM (ortalama)", `${tr(m)} kg`, f.rmMode === "plates" && bar > 0 ? `${tr(f.rmW)} kg plaka + ${bar} kg bar` : "")}${stat("Epley / Brzycki", `${tr(ep)} / ${tr(bz)} kg`)}</div>` + (r > 10 ? `<div class="cut-banner">Tekrar + RIR toplamı 10'u geçti; daha ağır bir setle tahmin daha güvenilir olur.</div>` : "") +
          (bar > 0 ? `<div class="barbox">${barSvg(shown, bar)}</div><p class="bar-caption"><strong class="mono">${tr(shown)} kg</strong> · ${sideText(shown, bar)}</p>` : "") + table(["Yüzde", bar > 0 ? "Yük (bara yükle)" : "Çalışma yükü", "Hedef tekrar", "Kullanım"], rows);
      },
      after(box) { $$("[data-kg]", box).forEach((b) => b.addEventListener("click", () => { barKg = Number(b.dataset.kg); renderLab(false); const n = $(`#lab [data-kg="${barKg}"]`); n && n.focus(); })); } },
    dots: { name: "03 · Kuvvet Seviyesi & DOTS", title: "Temel Kaldırışların (1RM veya Tahmini)", fields: [Object.assign({}, SEX, { id: "dSex" }), N("dBw", "Vücut ağırlığı (kg)", 80, 40, 210), N("dSq", "Squat 1RM (kg)", 130, 0, 500), N("dBp", "Bench press 1RM (kg)", 100, 0, 400), N("dDl", "Deadlift 1RM (kg)", 160, 0, 500), N("dOh", "Overhead press 1RM (kg)", 65, 0, 250)],
      hint: "DOTS, farklı vücut ağırlıklarındaki sporcuların göreceli kuvvetini karşılaştıran güncel powerlifting katsayısıdır. Düzey eşikleri yaklaşık kabul değerleridir.",
      run(f) {
        const male = f.dSex === "male", x = Math.min(male ? 210 : 150, Math.max(40, f.dBw)), c = male ? [-307.75076, 24.0900756, -0.1918759221, 0.0007391293, -0.000001093] : [-57.96288, 13.6175032, -0.1126655495, 0.0005158568, -0.0000010706];
        const tot = f.dSq + f.dBp + f.dDl, d = (tot * 500) / c.reduce((s, k, i) => s + k * x ** i, 0);
        const tier = d >= 420 ? "Elit yarışmacı" : d >= 350 ? "İleri seviye" : d >= 270 ? "Orta seviye" : d >= 200 ? "Gelişen sporcu" : "Başlangıç";
        const T = [["Squat", f.dSq, male ? [1, 1.5, 2, 2.5] : [0.7, 1.1, 1.5, 1.9]], ["Bench Press", f.dBp, male ? [0.75, 1.15, 1.5, 1.85] : [0.45, 0.7, 1, 1.25]], ["Deadlift", f.dDl, male ? [1.25, 1.8, 2.3, 2.8] : [0.9, 1.35, 1.8, 2.2]], ["Overhead Press", f.dOh, male ? [0.5, 0.75, 1, 1.25] : [0.3, 0.5, 0.7, 0.9]]];
        const L = ["Yeni başlayan", "Başlangıç+", "Orta", "İleri", "Elit"], P = [18, 34, 55, 78, 100];
        return `<h3 style="font-size: 1.2rem; margin-bottom: 16px;">DOTS ve Göreceli Kuvvet Profili</h3><div class="result-grid">${stat("DOTS skoru", tr(d), tier + " (yaklaşık)")}${stat("SBD toplam", `${tr(tot, 1)} kg`, `${tr(tot / f.dBw, 2)}× vücut ağırlığı`)}</div>` +
          rangeBar(Math.min(d, 549), [[0, 200, "Başlangıç", "low"], [200, 270, "Gelişen", "mid"], [270, 350, "Orta", "ok"], [350, 420, "İleri", "ok"], [420, 550, "Elit", "high"]], () => `DOTS ${tr(d)}`, "seviye sınırları yaklaşık") +
          T.map(([n, v, t]) => { const k = t.filter((q) => v / f.dBw >= q).length; const pct = v > 0 ? P[k] : 0; const lbl = v > 0 ? L[k] : "Girilmedi"; return `<div class="strength-row"><div class="strength-row-head"><strong>${n}</strong><span class="mono">${tr(v / f.dBw, 2)}× BW · ${lbl}${k < 4 ? ` · ${L[k + 1]}: ${tr(Math.ceil((t[k] * f.dBw) / 2.5) * 2.5)} kg` : ""}</span></div><div class="strength-bar-track"><div class="strength-bar-fill ${k >= 3 ? "strength-bar-fill--olive" : ""}" style="width: ${pct}%;"></div></div></div>`; }).join("");
      } },
    nabiz: { name: "04 · Karvonen Nabız Bölgeleri", title: "Karvonen (HRR) Nabız Profilin", fields: [N("age", "Yaş", 27, 15, 90), N("rhr", "Dinlenik nabız (BPM)", 62, 35, 110)],
      hint: "Dinlenik nabzı sabah yataktan kalkmadan ölç. Kalp hastalığın varsa veya nabzı etkileyen ilaç kullanıyorsan bu tabloyu kullanma, hekime sor.",
      run(f) {
        const mx = Math.round(208 - 0.7 * f.age), r = mx - f.rhr, st = f.rhr <= 55 ? "Atletik / çok iyi kondisyon" : f.rhr <= 65 ? "İyi kondisyon" : f.rhr >= 76 ? "Yüksek; düzenli Zone 2 kardiyo ekle" : "Ortalama kondisyon";
        const z = [["Zone 1", 0.5, "Aktif toparlanma", "Yürüyüş, dinlenme günleri"], ["Zone 2", 0.6, "Aerobik / LISS", "Konuşabildiğin tempo; ağırlıkçı dostu"], ["Zone 3", 0.7, "Tempo", "Orta-yüksek dayanıklılık"], ["Zone 4", 0.8, "Laktat eşiği", "Zor aralıklar"], ["Zone 5", 0.9, "VO2 max", "Kısa maksimal efor"]];
        return `<h3 style="font-size: 1.2rem; margin-bottom: 16px;">Karvonen Nabız Bölgeleri</h3><div class="result-grid">${stat("Hedef Zone 2", `${Math.round(f.rhr + r * 0.6)}-${Math.round(f.rhr + r * 0.7)} BPM`, "Konuşabildiğin tempo")}${stat("Tanaka max / dinlenik", `${mx} / ${f.rhr}`, st)}</div>` +
          table(["Bölge", "Nabız", "Tür", "Kullanım"], z.map(([n, p, t, u]) => row([`<strong class="mono">${n}</strong>`, `<strong class="mono">${Math.round(f.rhr + r * p)}-${Math.round(f.rhr + r * (p + 0.1))} BPM</strong>`, t, `<span style="color: var(--ink-secondary);">${u}</span>`], n === "Zone 2"))) +
          `<p class="calc-note">En yüksek nabız formülü ${refLink("tanaka")}; kişiden kişiye yaklaşık 10 vuruş sapabilir.</p>`;
      } }
  };
  let lab = store.get("kuvvet_lab", "vucut"); if (!LABS[lab]) lab = "vucut";
  const raw = (f) => { const v = form[f.id]; return v === undefined || v === null ? f.def : v; };
  const num = (v) => Number(String(v).trim().replace(",", "."));
  function renderLab(full = true) {
    const L = LABS[lab];
    if (full) {
      $("#labTabs").innerHTML = Object.entries(LABS).map(([k, l]) => `<button class="pill-btn ${k === lab ? "active" : ""}" role="tab" id="tab-${k}" aria-selected="${k === lab}" data-k="${k}">${l.name}</button>`).join("");
      $$("#labTabs button").forEach((b) => b.addEventListener("click", () => { lab = b.dataset.k; barKg = 0; store.set("kuvvet_lab", lab); renderLab(); $("#tab-" + lab).focus(); }));
      $("#lab").innerHTML = `<div class="calc-layout"><div class="calc-card"><h3 style="font-size: 1.2rem; margin-bottom: 18px;">${L.title}</h3><form class="form-grid" novalidate>` +
        L.fields.map((f) => {
          if (f.seg) {
            const cur = String(raw(f)), hit = f.seg.find((x) => x[0] === cur) || f.seg[0];
            return `<div class="field field--full" data-f="${f.id}"><span>${f.label}</span><div class="seg-switch" role="group" aria-label="${f.label}">${f.seg.map(([v, t]) => `<button type="button" data-seg="${f.id}" data-v="${v}" class="${v === hit[0] ? "active" : ""}" aria-pressed="${v === hit[0]}">${t}</button>`).join("")}</div><p class="seg-desc" id="d-${f.id}">${hit[2]}</p></div>`;
          }
          return `<div class="field${f.full ? " field--full" : ""}" data-f="${f.id}"><label for="f-${f.id}">${f.label}</label>` + (f.opts ? `<select id="f-${f.id}">${f.opts.map(([v, t]) => `<option value="${v}"${String(raw(f)) === v ? " selected" : ""}>${t}</option>`).join("")}</select>` : `<input id="f-${f.id}" inputmode="decimal" autocomplete="off" value="${esc(String(raw(f)).replace(".", ","))}" aria-describedby="e-${f.id}"><span class="field-err" id="e-${f.id}"></span>`) + `</div>`;
        }).join("") +
        `</form><p class="calc-note">${L.hint}</p></div><div class="calc-card" id="res" aria-live="polite"></div></div>`;
      $("#lab form").addEventListener("submit", (e) => e.preventDefault());
      L.fields.forEach((f) => {
        if (f.seg) {
          $$(`[data-seg="${f.id}"]`, $("#lab")).forEach((b) => b.addEventListener("click", () => {
            form[f.id] = b.dataset.v; store.set("kuvvet_form_v2", form); barKg = 0;
            $$(`[data-seg="${f.id}"]`, $("#lab")).forEach((q) => { const on = q === b; q.classList.toggle("active", on); q.setAttribute("aria-pressed", String(on)); });
            const hit = f.seg.find((x) => x[0] === b.dataset.v); if (hit) $(`#d-${f.id}`).textContent = hit[2];
            renderLab(false);
          }));
          return;
        }
        const el = $("#f-" + f.id), fn = (e) => { form[f.id] = e.target.value; store.set("kuvvet_form_v2", form); if (f.id !== "rmBar") barKg = 0; renderLab(false); }; el.addEventListener("input", fn); if (f.opts) el.addEventListener("change", fn);
      });
    }
    const vals = {}; let bad = 0;
    L.fields.forEach((f) => { if (f.opts || f.seg) vals[f.id] = String(raw(f)); });
    L.fields.forEach((f) => {
      const box = $(`[data-f="${f.id}"]`), on = !f.when || f.when(vals); box.hidden = !on; if (f.opts || f.seg) return;
      const n = num(raw(f)), ok = String(raw(f)).trim() !== "" && Number.isFinite(n) && n >= f.min && n <= f.max; vals[f.id] = n;
      $("input", box).setAttribute("aria-invalid", String(on && !ok)); $(".field-err", box).textContent = on && !ok ? `${f.min} ile ${f.max} arasında bir değer gir` : ""; if (on && !ok) bad++;
    });
    $("#res").innerHTML = bad ? `<h3 style="font-size: 1.2rem; margin-bottom: 14px;">Değerleri kontrol et</h3><p style="color: var(--ink-secondary);">İşaretli alanları düzeltince sonuç burada görünür.</p>` : L.run(vals);
    if (!bad && L.after) L.after($("#res"));
  }

  // ---------- 04 kaslar ----------
  let mus = S.muscles[0].id;
  // Kas haritası: Z-Anatomy 3B modelinden Blender'da render (gri taban, kırmızı kas, kas kimlik haritası).
  // Kimlik haritasında her pikselin R + G*256 değeri o pikseldeki kasın numarası; maskeler buradan üretilir.
  const LATIN = { quad: "M. quadriceps femoris", hamstring: "Mm. ischiocrurales", kalca: "M. gluteus maximus · adductores", kalf: "M. triceps surae", karin: "M. rectus abdominis · mm. obliqui", gogus: "M. pectoralis major", lat: "M. latissimus dorsi", ustsirt: "M. trapezius", yanomuz: "M. deltoideus, pars acromialis", arkaomuz: "M. deltoideus, pars spinalis", biceps: "M. biceps brachii · m. brachialis", triceps: "M. triceps brachii" };
  const KM = { sides: {}, meta: null, cache: new Map(), ready: null, single: null, hover: null };
  const kmImg = (side, k) => `assets/images/kas-${side}-${k}`;
  function kmLoad() {
    if (KM.ready) return KM.ready;
    KM.ready = (async () => {
      KM.meta = await (await fetch("assets/images/kaslar.json")).json();
      await Promise.all(["on", "arka"].map(async (side) => {
        const img = new Image(); img.src = kmImg(side, "kimlik.png"); await img.decode();
        const c = document.createElement("canvas"); c.width = img.naturalWidth; c.height = img.naturalHeight;
        const x = c.getContext("2d", { willReadFrequently: true }); x.drawImage(img, 0, 0);
        const d = x.getImageData(0, 0, c.width, c.height).data, ids = new Uint16Array(c.width * c.height);
        for (let i = 0, p = 0; i < ids.length; i++, p += 4) if (d[p + 3] > 0) ids[i] = d[p] + d[p + 1] * 256;
        KM.sides[side] = { w: c.width, h: c.height, ids };
      }));
    })();
    return KM.ready;
  }
  const kmGroup = (id) => (KM.meta && KM.meta[id] ? KM.meta[id][1] : null);
  const kmName = (id) => (KM.meta && KM.meta[id] ? KM.meta[id][0] : "");
  const grpName = (g) => (S.muscles.find((m) => m.id === g) || {}).name || "";
  // Seçime uyan pikseller beyaz, kenarlar hafif yumuşatılmış maske; sonuç önbelleğe alınır.
  function kmMask(side, key, test) {
    const ck = side + "|" + key; if (KM.cache.has(ck)) return KM.cache.get(ck);
    const S0 = KM.sides[side], c = document.createElement("canvas"); c.width = S0.w; c.height = S0.h;
    const x = c.getContext("2d"), im = x.createImageData(S0.w, S0.h), d = im.data; let any = false;
    for (let i = 0; i < S0.ids.length; i++) { const id = S0.ids[i]; if (id && test(id)) { d[i * 4 + 3] = 255; any = true; } }
    let url = "none";
    if (any) {
      x.putImageData(im, 0, 0);
      const c2 = document.createElement("canvas"); c2.width = S0.w; c2.height = S0.h; const x2 = c2.getContext("2d");
      x2.filter = "blur(0.8px)"; x2.drawImage(c, 0, 0); url = `url(${c2.toDataURL("image/png")})`;
    }
    KM.cache.set(ck, url); return url;
  }
  const setMask = (el, url) => { el.style.maskImage = url; el.style.webkitMaskImage = url; el.classList.toggle("on", url !== "none"); };
  async function kmPaint() {
    await kmLoad();
    ["on", "arka"].forEach((side) => {
      const fig = $(`#bodyMap .kfig[data-side="${side}"]`); if (!fig) return;
      const sel = KM.single ? kmMask(side, "id" + KM.single, (id) => id === KM.single) : kmMask(side, "g" + mus, (id) => kmGroup(id) === mus);
      setMask($(".k-sel", fig), sel);
      const h = KM.hover;
      setMask($(".k-hov", fig), !h ? "none" : h.id ? kmMask(side, "id" + h.id, (id) => id === h.id) : h.g && h.g !== mus ? kmMask(side, "g" + h.g, (id) => kmGroup(id) === h.g) : "none");
    });
    const cap = $("#bodyMap .kmap-lat");
    if (cap) cap.innerHTML = KM.single ? `<strong>${esc(kmName(KM.single))}</strong><em>12 grubun dışında; bu kas için ayrı bir rehber yok.</em>` : `<strong>${esc(grpName(mus))}</strong> <em>${esc(LATIN[mus] || "")}</em>`;
  }
  function bodyMap() {
    const fig = (side, label) => `<figure class="kfig" data-side="${side}"><div class="kstage"><img class="k-base" src="${kmImg(side, "gri.webp")}" alt="${label} görünüm: kas sistemi" width="840" height="1750" draggable="false"><img class="k-hov" src="${kmImg(side, "kirmizi.webp")}" alt="" aria-hidden="true" draggable="false"><img class="k-sel" src="${kmImg(side, "kirmizi.webp")}" alt="" aria-hidden="true" draggable="false"></div><figcaption>${label}</figcaption></figure>`;
    return `<div class="kmap" role="group" aria-label="Kas haritası: bir kasın üzerine gel ya da dokun">${fig("on", "Ön")}${fig("arka", "Arka")}<div class="ktip" role="status" hidden></div></div>` +
      `<p class="kmap-lat"></p><p class="kmap-hint">Bir kasın üzerine gel: adını gör. Tıkla: grubunu seç.</p>` +
      `<p class="kmap-src">3B model: <a href="https://www.z-anatomy.com/" target="_blank" rel="noopener">Z-Anatomy</a> (Gauthier Kervyn; BodyParts3D tabanlı) · Blender ile render · görseller <a href="https://creativecommons.org/licenses/by-sa/4.0/deed.tr" target="_blank" rel="noopener">CC BY-SA 4.0</a></p>`;
  }
  // İmlecin altındaki kas: görüntü pikseline çevir, kimliği oku.
  function kmHit(e) {
    const st = e.target.closest(".kstage"); if (!st || !KM.meta) return null;
    const side = st.closest(".kfig").dataset.side, S0 = KM.sides[side], r = st.getBoundingClientRect();
    const px = Math.floor(((e.clientX - r.left) / r.width) * S0.w), py = Math.floor(((e.clientY - r.top) / r.height) * S0.h);
    if (px < 0 || py < 0 || px >= S0.w || py >= S0.h) return null;
    const id = S0.ids[py * S0.w + px]; return id ? { id, x: e.clientX - st.closest(".kmap").getBoundingClientRect().left, y: e.clientY - st.closest(".kmap").getBoundingClientRect().top } : null;
  }
  function kmTip(h) {
    const t = $("#bodyMap .ktip"); if (!t) return;
    if (!h) { t.hidden = true; return; }
    const g = kmGroup(h.id); t.hidden = false;
    t.innerHTML = `<strong>${esc(kmName(h.id))}</strong><span>${g ? esc(grpName(g)) : "12 grubun dışında"}</span>`;
    t.style.left = Math.max(4, Math.min(h.x + 14, $("#bodyMap .kmap").clientWidth - t.offsetWidth - 4)) + "px"; t.style.top = Math.max(4, h.y - 46) + "px";
  }
  let kmT = 0, kmLast = 0;
  $("#bodyMap").addEventListener("pointermove", (e) => {
    if (e.pointerType === "touch" || !KM.meta) return;
    const now = performance.now(); if (now - kmT < 24) return; kmT = now;
    const h = kmHit(e), id = h ? h.id : 0;
    kmTip(h); if (id === kmLast) return; kmLast = id;
    KM.hover = id ? { id } : null; kmPaint();
  });
  $("#bodyMap").addEventListener("pointerleave", () => { kmLast = 0; KM.hover = null; kmTip(null); kmPaint(); });
  $("#bodyMap").addEventListener("click", async (e) => {
    if (!e.target.closest(".kstage")) return;
    await kmLoad(); const h = kmHit(e); if (!h) return;
    const g = kmGroup(h.id);
    if (g) { KM.single = null; mus = g; renderMus(); } else { KM.single = h.id; kmPaint(); }
    if (e.pointerType === "touch" || matchMedia("(hover: none)").matches) { kmTip(h); clearTimeout(kmTip.t); kmTip.t = setTimeout(() => kmTip(null), 2200); }
  });
  $("#muscleNav").addEventListener("pointerover", (e) => { const b = e.target.closest("[data-id]"); KM.hover = b ? { g: b.dataset.id } : null; kmPaint(); });
  $("#muscleNav").addEventListener("pointerleave", () => { KM.hover = null; kmPaint(); });
  const kmObs = new IntersectionObserver((en) => { if (en.some((x) => x.isIntersecting)) { kmLoad().then(kmPaint).catch(() => {}); kmObs.disconnect(); } }, { rootMargin: "600px" });
  kmObs.observe($("#bodyMap"));
  function renderMus() {
    KM.single = null;
    $("#bodyMap").innerHTML = bodyMap(); if (KM.meta) kmPaint();
    $("#muscleNav").innerHTML = S.muscles.map((m) => `<button class="muscle-btn ${m.id === mus ? "active" : ""}" data-id="${m.id}" aria-pressed="${m.id === mus}"><span>${m.name}</span><span class="muscle-vol">${m.sets[0]}-${m.sets[1]}</span></button>`).join("");
    $$("#muscleNav button").forEach((b) => b.addEventListener("click", () => { mus = b.dataset.id; renderMus(); if (matchMedia("(max-width: 980px)").matches) $("#musclePanel").scrollIntoView({ block: "nearest" }); }));
    const m = S.muscles.find((x) => x.id === mus);
    $("#musclePanel").innerHTML = `<div class="muscle-panel-head"><div><h3>${m.name}</h3></div><div><div class="mono" style="font-size: 0.9rem; color: var(--ink-on-dark);">${m.sets[0]}-${m.sets[1]} set / hafta (öneri)</div><div class="mono" style="font-size: 0.74rem; color: var(--ink-muted-dark);">${m.freq}</div></div></div>` +
      `<div class="muscle-grid"><div class="muscle-box"><h4>En verimli hareketler</h4><ul>${m.best.map((b) => `<li>${b}</li>`).join("")}</ul></div><div class="muscle-box"><h4>Kaçınılacaklar ve hatalar</h4><ul>${m.avoid.map((a) => `<li>${a}</li>`).join("")}</ul></div></div>` +
      `<div class="ai-warning"><strong class="mono" style="font-size: 0.76rem; letter-spacing: 0.06em; text-transform: uppercase; color: #E87D5A; display: block; margin-bottom: 6px;">Biyomekanik not</strong>${m.why}${refs(m)}</div>`;
  }

  // ---------- 05 takviyeler ----------
  let sf = "all";
  function renderSupp() {
    $("#suppFilters").innerHTML = [["all", `Tümü (${S.supps.length})`], ["guclu", "İşe yarar"], ["karisik", "Duruma bağlı"], ["zayif", "Gereksiz"]].map(([k, n]) => `<button class="pill-btn ${k === sf ? "active" : ""}" data-tier="${k}">${n}</button>`).join("");
    $$("#suppFilters button").forEach((b) => b.addEventListener("click", () => { sf = b.dataset.tier; renderSupp(); }));
    const sList = S.supps.filter((s) => sf === "all" || s.ev === sf), sShow = more.supp || sf !== "all" ? sList : sList.slice(0, 6);
    let sm = $("#suppMore"); if (!sm) { sm = document.createElement("div"); sm.id = "suppMore"; sm.className = "more-wrap"; $("#suppGrid").after(sm); }
    sm.innerHTML = sf === "all" ? moreBtn("supp", sList.length, 6) : "";
    $("#suppGrid").innerHTML = sShow.map((s) => `<article class="supp-card"><div class="supp-head"><h4>${s.name}</h4>${ev(s.ev, SUPP)}</div><p>${s.text}</p>${refs(s)}<div class="supp-dose">${s.dose}</div></article>`).join("");
  }
  const done = new Set(store.get("kuvvet_audit", []));
  function renderAudit() {
    $("#testoChecklist").innerHTML = S.audit.map((a) => `<label class="check-item"><input type="checkbox" value="${a.id}" ${done.has(a.id) ? "checked" : ""}><div><strong style="font-size: 0.92rem; display: block; margin-bottom: 2px;">${a.title}</strong><span style="font-size: 0.82rem; color: var(--ink-secondary);">${a.text}</span>${refs(a)}</div></label>`).join("");
    $$("#testoChecklist input").forEach((i) => i.addEventListener("change", () => { i.checked ? done.add(i.value) : done.delete(i.value); store.set("kuvvet_audit", [...done]); paintAudit(); }));
    paintAudit();
  }
  function paintAudit() {
    const n = S.audit.filter((a) => done.has(a.id)).length, left = S.audit.filter((a) => !done.has(a.id));
    const v = n === 0 ? "Sende düzenli olan alışkanlıkları işaretle." : n >= 6 ? "Temel alışkanlıklar yerinde. Testosteron artırıcı ürünlere ihtiyacın yok." : n >= 4 ? "Temel sağlam; işaretlenmeyen maddeler toparlanmanı yavaşlatıyor olabilir." : "Takviye aramadan önce uyku, yağ oranı ve alkolden başla.";
    $("#testoScoreCard").innerHTML = `<span class="eyebrow">ANLIK DENETİM SKORU</span><div class="mono" style="font-size: 3rem; font-weight: 700; line-height: 1; margin: 8px 0 14px;">${n} / ${S.audit.length}</div><p style="font-size: 0.92rem; color: var(--ink-secondary); margin-bottom: 12px;">${v}</p>${n && left.length ? `<p class="audit-score-left">İlk bakılacak: <strong>${left[0].title}</strong></p>` : ""}<div style="border-top: 1px solid var(--border-light); padding-top: 14px; margin-top: 14px; font-size: 0.82rem; color: var(--ink-tertiary);">Tanı aracı değildir. Düşük testosteron şüphesi kan tahlili ve hekimle değerlendirilir.</div>`;
  }

  // ---------- 06 rehber ----------
  let gd = S.guides[0].id;
  function renderGuide() {
    $("#guideTabs").innerHTML = S.guides.map((g) => `<button class="pill-btn ${g.id === gd ? "active" : ""}" data-guide="${g.id}">${g.name}</button>`).join("");
    $$("#guideTabs button").forEach((b) => b.addEventListener("click", () => { gd = b.dataset.guide; renderGuide(); }));
    const g = S.guides.find((x) => x.id === gd);
    $("#guidePanel").innerHTML = `<div><span class="eyebrow">${g.eyebrow}</span><h3 style="font-size: 1.55rem; margin-bottom: 20px;">${g.title}</h3><div class="guide-list">${g.items.map((it) => `<div class="guide-item"><h4>${it.title}</h4><p>${it.text}</p>${refs(it)}</div>`).join("")}</div></div>` +
      `<div><div class="editorial-photo"><img src="assets/images/${g.img}" alt="${g.alt}" width="${g.w}" height="${g.h}" loading="lazy"></div><p style="font-size: 0.82rem; color: var(--ink-secondary); margin-top: 10px;">${g.caption}</p></div>`;
  }

  // ---------- 07 kaynaklar ----------
  let cf = "all";
  function renderClaims() {
    const topics = [...new Set(S.claims.map((c) => c.topic))];
    $("#srcFilters").innerHTML = [["all", "Tümü"], ...topics.map((t) => [t, t])].map(([k, n]) => `<button class="pill-btn ${k === cf ? "active" : ""}" data-t="${k}">${n}</button>`).join("");
    $$("#srcFilters button").forEach((b) => b.addEventListener("click", () => { cf = b.dataset.t; renderClaims(); }));
    const cList = S.claims.filter((c) => cf === "all" || c.topic === cf), cShow = more.claims || cf !== "all" ? cList : cList.slice(0, 6);
    let cm = $("#claimsMore"); if (!cm) { cm = document.createElement("div"); cm.id = "claimsMore"; cm.className = "more-wrap"; $("#claims").after(cm); }
    cm.innerHTML = cf === "all" ? moreBtn("claims", cList.length, 6) : "";
    $("#claims").innerHTML = cShow.map((c) => `<article class="claim-card"><div class="claim-head"><h4>${c.title}</h4>${ev(c.ev, CLAIM)}</div><div class="claim-side"><span class="k">Yaygın iddia</span><p>${c.says}</p></div><div class="claim-side"><span class="k">Araştırmalar</span><p>${c.lit}</p>${refs({ ref: c.ref })}</div></article>`).join("");
  }
  $("#srcLead").textContent = S.lead;
  $("#refHead").textContent = `Yayın listesi (${Object.keys(S.refs).length})`;
  $("#refList").innerHTML = Object.values(S.refs).map((r) => `<li><a href="${r.url}" target="_blank" rel="noopener">${esc(r.full)}</a></li>`).join("");


  // ---------- başlangıç şeridi: devam eden / sıradaki antrenman ya da ilk ziyaret ----------
  function renderStart() {
    const box = $("#startOut"); if (!box) return;
    if (draft) {
      const done = draft.ex.reduce((s, e) => s + e.sets.filter((q) => q.done).length, 0), all = draft.ex.reduce((s, e) => s + e.sets.length, 0);
      box.innerHTML = `<div class="start-card start-card--live"><div><span class="eyebrow">Devam eden antrenman</span><strong>${esc(draft.day)}</strong><span class="mono">${done} / ${all} set</span></div><button class="btn btn-primary" data-start="resume">Devam et →</button></div>`;
    } else if (wlog.length && bst.days.some((d) => d.ex.length)) {
      const last = wlog[wlog.length - 1], days = Math.round((new Date(today()) - new Date(last.date)) / DAY);
      const labels = bst.days.map(dayLabel), wd = (new Date().getDay() + 6) % 7;
      let ni = bst.days.findIndex((d) => String(d.wd) === String(wd));
      if (ni < 0) { const li = labels.indexOf(last.day); ni = li >= 0 ? (li + 1) % bst.days.length : 0; }
      while (!bst.days[ni].ex.length) ni = (ni + 1) % bst.days.length;
      box.innerHTML = `<div class="start-card"><div><span class="eyebrow">Sıradaki antrenman</span><strong>${esc(labels[ni])}</strong><span class="mono">Son antrenman ${days === 0 ? "bugün" : days === 1 ? "dün" : `${days} gün önce`} · ${esc(last.day)}</span></div><button class="btn btn-primary" data-start="go" data-i="${ni}">Başlat →</button></div>`;
    } else {
      box.innerHTML = `<p class="start-q">Ne yapmak istiyorsun?</p><div class="start-grid">` +
        [["#programlar", "01", "Hazır program bul", "Gün sayına ve seviyene göre seç; tek tıkla oluşturucuya aktar."], ["#olustur", "02", "Kendi programını kur", "Şablonla başla, hareketleri seç, PDF ya da resim olarak indir."], ["#olcum", "03", "Vücudunu ölç", "Yağ oranı, kalori, 1RM, kuvvet seviyesi ve nabız bölgeleri."]]
          .map(([h, n, t, d]) => `<a class="start-opt" href="${h}"><span class="pillar-num">${n}</span><strong>${t} →</strong><span>${d}</span></a>`).join("") + `</div>`;
    }
  }
  $("#startOut").addEventListener("click", (e) => {
    const b = e.target.closest("[data-start]"); if (!b) return;
    if (b.dataset.start === "resume") { wTab = "bugun"; renderW(); goPanel("gunluk"); openSalon(); }
    else startDay(Number(b.dataset.i));
  });

  // ---------- gruplu menü ----------
  $$(".nav-gl").forEach((g) => g.addEventListener("click", () => { const li = g.parentElement, o = !li.classList.contains("open"); $$(".nav-group").forEach((x) => { x.classList.remove("open"); $(".nav-gl", x).setAttribute("aria-expanded", "false"); }); li.classList.toggle("open", o); g.setAttribute("aria-expanded", String(o)); }));
  document.addEventListener("click", (e) => { if (!e.target.closest(".nav-group")) $$(".nav-group.open").forEach((x) => { x.classList.remove("open"); $(".nav-gl", x).setAttribute("aria-expanded", "false"); }); });
  $$(".nav-group a").forEach((a) => a.addEventListener("click", () => $$(".nav-group").forEach((x) => x.classList.remove("open"))));
  $("#metricTpl").textContent = K.builder.templates.filter((t) => t.id !== "bos").length;
  $("#metricEx").textContent = K.builder.lib.length;

  // ---------- uzun bölümleri katla ----------
  const more = { supp: false, claims: false };
  const moreBtn = (k, n, shown) => (n > shown ? `<button class="btn btn-outline more-btn" data-more="${k}">${more[k] ? "Daha az göster" : `Tümünü gör (${n})`}</button>` : "");
  document.addEventListener("click", (e) => { const b = e.target.closest("[data-more]"); if (!b) return; const k = b.dataset.more; more[k] = !more[k]; k === "supp" ? renderSupp() : renderClaims(); if (!more[k]) $(k === "supp" ? "#takviyeler" : "#kaynaklar").scrollIntoView({ block: "start" }); });

  // ---------- arama ----------
  function searchIndex() {
    const L = [];
    BD.lib.forEach((x) => L.push({ t: x.name, k: "Hareket", d: `${BD.cats[x.cat].name} · ${(BD.tech[x.id] || []).join(" · ")}`, go: () => { goPanel("olustur"); } }));
    S.muscles.forEach((m) => L.push({ t: m.name, k: "Kas", d: m.best.join(" · "), go: () => { mus = m.id; renderMus(); $("#biyomekanik").scrollIntoView({ block: "start" }); } }));
    S.supps.forEach((s, i) => L.push({ t: s.name, k: "Takviye", d: s.text, go: () => { sf = "all"; more.supp = true; renderSupp(); const c = $$("#suppGrid .supp-card")[i]; c.scrollIntoView({ block: "center" }); flash(c); } }));
    S.claims.forEach((c, i) => L.push({ t: c.title, k: "İddia", d: c.lit, go: () => { cf = "all"; more.claims = true; renderClaims(); const el = $$("#claims .claim-card")[i]; el.scrollIntoView({ block: "center" }); flash(el); } }));
    S.guides.forEach((g) => g.items.forEach((it) => L.push({ t: it.title, k: "Rehber", d: it.text, go: () => { gd = g.id; renderGuide(); $("#rehberler").scrollIntoView({ block: "start" }); } })));
    S.rules.forEach((r) => L.push({ t: r.title, k: "İlke", d: r.text, go: () => $("#bilim").scrollIntoView({ block: "start" }) }));
    K.programs.forEach((p) => L.push({ t: p.name, k: "Hazır program", d: p.summary, go: () => { prog = p.id; dayF = "all"; lvlF = "all"; renderProgs(); $("#programlar").scrollIntoView({ block: "start" }); } }));
    BD.templates.forEach((t) => L.push({ t: t.name, k: "Şablon", d: t.desc, go: () => { goPanel("olustur"); } }));
    Object.entries(LABS).forEach(([k, l]) => L.push({ t: l.name.replace(/^\d+ · /, ""), k: "Hesaplayıcı", d: l.hint, go: () => { lab = k; renderLab(); $("#olcum").scrollIntoView({ block: "start" }); } }));
    return L;
  }
  const flash = (el) => { el.classList.add("flash"); setTimeout(() => el.classList.remove("flash"), 1600); };
  const norm = (s) => String(s).toLocaleLowerCase("tr").normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/ı/g, "i");
  let SIDX = null;
  function openSearch() {
    SIDX = SIDX || searchIndex();
    const d = document.createElement("dialog"); d.className = "kdialog search-dlg";
    d.innerHTML = `<input type="search" placeholder="Hareket, kas, takviye, iddia ara…" aria-label="Sitede ara"><ul class="search-res" role="listbox"></ul><p class="search-hint">Enter ile ilk sonuca git · Esc ile kapat</p>`;
    document.body.append(d); d.showModal();
    const inp = $("input", d), ul = $("ul", d); let hits = [];
    const paint = () => {
      const q = norm(inp.value.trim());
      hits = q.length < 2 ? [] : SIDX.map((x) => ({ x, s: norm(x.t).startsWith(q) ? 3 : norm(x.t).includes(q) ? 2 : norm(x.d).includes(q) ? 1 : 0 })).filter((h) => h.s).sort((a, b) => b.s - a.s).slice(0, 12).map((h) => h.x);
      ul.innerHTML = q.length < 2 ? "" : hits.length ? hits.map((x, i) => `<li><button type="button" data-hit="${i}"><span class="search-k">${x.k}</span><strong>${esc(x.t)}</strong><span class="search-d">${esc(x.d).slice(0, 120)}</span></button></li>`).join("") : `<li class="search-none">Sonuç yok.</li>`;
    };
    const go = (i) => { const x = hits[i]; if (!x) return; d.close(); x.go(); };
    inp.addEventListener("input", paint);
    inp.addEventListener("keydown", (e) => { if (e.key === "Enter") { e.preventDefault(); go(0); } });
    ul.addEventListener("click", (e) => { const b = e.target.closest("[data-hit]"); if (b) go(Number(b.dataset.hit)); });
    d.addEventListener("click", (e) => { if (e.target === d) d.close(); });
    d.addEventListener("close", () => d.remove());
    inp.focus();
  }
  document.addEventListener("click", (e) => { if (e.target.closest("[data-search]")) { navLinks.classList.remove("open"); openSearch(); } });
  // Klavye: "/" arama; günlükte Enter seti işaretler.
  document.addEventListener("keydown", (e) => {
    const typing = document.activeElement && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName);
    if (e.key === "/" && !typing && !$("dialog[open]")) { e.preventDefault(); openSearch(); }
  });

  // Çevrimdışı kullanım: önce ağ, ağ yoksa önbellek (sw.js).
  if ("serviceWorker" in navigator && location.protocol === "https:") navigator.serviceWorker.register("sw.js").catch(() => { /* desteklenmiyor */ });
  renderProgs(); paintTimer(); renderHome(); renderBuilder(); renderW(); renderLab(); renderMus(); renderSupp(); renderAudit(); renderGuide(); renderClaims();
})();
