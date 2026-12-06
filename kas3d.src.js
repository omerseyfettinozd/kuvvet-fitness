// KUVVET 3B hareket görüntüleyici. Kaynak dosya; paket: tools/3d içinde `npm run build` -> kas3d.js
// Karakter (assets/3d/karakter.glb) bir kez yüklenir; her hareket kendi iskelet animasyonu + ekipmanıyla gelir
// (assets/3d/hareket/<id>.glb). Kas vurgusu karakter UV'sine göre doku (assets/3d/kas/<id>.png, R ana, G yardımcı).
import {
  WebGLRenderer, Scene, PerspectiveCamera, HemisphereLight, DirectionalLight, Mesh, CircleGeometry, ShadowMaterial,
  MeshStandardMaterial, Color, Vector3, AnimationMixer, TextureLoader, NoColorSpace, SRGBColorSpace, PCFShadowMap,
  NeutralToneMapping, Timer, Box3, LoopRepeat, MathUtils,
} from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls.js";
import { MeshoptDecoder } from "three/examples/jsm/libs/meshopt_decoder.module.js";

const BASE = "assets/3d/";
const TERRA = new Color("#B33E1A"), TERRA_SOFT = new Color("#D98A6C"), SKIN = new Color("#D9D4CB");
const KAS_TR = { pecs: "göğüs", upper_pecs: "üst göğüs", front_delts: "ön omuz", side_delts: "yan omuz", rear_delts: "arka omuz", traps: "trapez", lats: "latissimus (kanat)", mid_back: "orta sırt", biceps: "biceps", brachialis: "brachialis", triceps: "triceps", forearms: "önkol", abs: "karın", obliques: "yan karın", erectors: "bel (erector)", glutes: "kalça (gluteus maximus)", glute_med: "yan kalça (gluteus medius)", quads: "ön bacak (quadriceps)", hamstrings: "arka bacak (hamstring)", adductors: "iç bacak (adduktor)", calves: "baldır" };
const kasAd = (k) => KAS_TR[k] || String(k).replace(/_/g, " ");
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

let R = null; // { renderer, scene, camera, controls, char, bodyMats, uniforms, ground }
let manifest = null, charPromise = null;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const texLoader = new TextureLoader();
const cache = new Map(); // id -> Promise<{gltf, tex}>
// Vücut detayı: yüksek çözünürlüklü modelden bake edilmiş normal + ortam kapanması (AO) haritaları.
const DETAY = /[?&]k3d_detay=1/.test(location.search); // haritalar güncel modele göre yeniden üretilene kadar kapalı
const detayTex = (f, srgb) => texLoader.loadAsync(BASE + f).then((t) => { t.flipY = false; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.anisotropy = 4; return t; }).catch(() => null);

function webglOk() {
  try { const c = document.createElement("canvas"); return !!(c.getContext("webgl2") || c.getContext("webgl")); } catch { return false; }
}
async function getManifest() {
  if (!manifest) manifest = fetch(BASE + "hareketler.json").then((r) => { if (!r.ok) throw new Error("manifest"); return r.json(); })
    .then((m) => new Map((Array.isArray(m) ? m : m.hareketler || Object.values(m)).map((h) => [h.id, h])));
  return manifest;
}

// ---------- sahne: bir kez kurulur, pencere her açılışta yeniden kullanılır ----------
function initScene() {
  if (R) return R;
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = NeutralToneMapping; renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = PCFShadowMap;
  const scene = new Scene();
  const camera = new PerspectiveCamera(32, 1, 0.05, 50);
  scene.add(new HemisphereLight(0xffffff, 0xcfc6b8, 1.35));
  const key = new DirectionalLight(0xfff4e8, 2.4); key.position.set(-2.2, 4.2, 3.2); key.castShadow = true;
  Object.assign(key.shadow.camera, { left: -2.2, right: 2.2, top: 2.6, bottom: -1.2, near: 0.5, far: 12 });
  key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0004; key.shadow.normalBias = 0.02; key.shadow.radius = 4;
  const fill = new DirectionalLight(0xe8eeff, 0.7); fill.position.set(3, 2, 2.5);
  const rim = new DirectionalLight(0xffffff, 1.1); rim.position.set(0.5, 3, -4);
  scene.add(key, fill, rim);
  const ground = new Mesh(new CircleGeometry(4, 64), new ShadowMaterial({ opacity: 0.16 }));
  ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
  const controls = new OrbitControls(camera, renderer.domElement);
  Object.assign(controls, { enableDamping: true, dampingFactor: 0.08, minDistance: 1.1, maxDistance: 7.5, maxPolarAngle: MathUtils.degToRad(92), enablePan: false, rotateSpeed: 0.8 });
  const uniforms = { kasMap: { value: null }, uPulse: { value: 1 }, uShow: { value: 1 }, uC1: { value: TERRA }, uC2: { value: TERRA_SOFT } };
  R = { renderer, scene, camera, controls, uniforms, char: null, ex: null, mixers: [], clip: null, key };
  return R;
}

// Vücut malzemesi: deri rengi + kas dokusundan terracotta karışımı (hareket fazıyla hafif nabız).
function bodyMaterial(src, uniforms, det) {
  const m = new MeshStandardMaterial({ color: SKIN, roughness: 0.58, metalness: 0 });
  if (det && det.normal) m.normalMap = det.normal;
  if (det && det.ao) { m.aoMap = det.ao; m.aoMapIntensity = 1.0; }
  m.onBeforeCompile = (sh) => {
    Object.assign(sh.uniforms, uniforms);
    sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec2 vKasUv;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvKasUv = uv;");
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nvarying vec2 vKasUv;\nuniform sampler2D kasMap;\nuniform float uPulse;\nuniform float uShow;\nuniform vec3 uC1;\nuniform vec3 uC2;")
      .replace("#include <color_fragment>", `#include <color_fragment>
      { vec3 k = texture2D(kasMap, vKasUv).rgb;
        float b = clamp(k.g * uShow * 0.55, 0.0, 1.0);
        float a = clamp(k.r * uShow * uPulse, 0.0, 1.0);
        diffuseColor.rgb = mix(diffuseColor.rgb, uC2, b);
        diffuseColor.rgb = mix(diffuseColor.rgb, uC1, a); }`);
  };
  m.customProgramCacheKey = () => "kas3d-body";
  return m;
}

function loadChar() {
  if (charPromise) return charPromise;
  charPromise = Promise.all([loader.loadAsync(BASE + "karakter.glb"), DETAY ? detayTex("karakter-normal.webp") : null, DETAY ? detayTex("karakter-ao.webp") : null]).then(([g, normal, ao]) => {
    const det = { normal, ao };
    const root = g.scene; const { uniforms } = initScene();
    root.traverse((o) => {
      if (o.isMesh) {
        o.castShadow = true; o.receiveShadow = true; o.frustumCulled = false;
        const name = (o.name + " " + (o.material && o.material.name)).toLowerCase();
        if (!/eye|göz|goz|brow|lash/.test(name)) o.material = bodyMaterial(o.material, uniforms, det);
      }
    });
    return root;
  });
  return charPromise;
}

function loadEx(id) {
  if (!cache.has(id)) cache.set(id, Promise.all([
    loader.loadAsync(`${BASE}hareket/${id}.glb`),
    texLoader.loadAsync(`${BASE}kas/${id}.png`).then((t) => { t.flipY = false; t.colorSpace = NoColorSpace; return t; }).catch(() => null),
  ]).then(([gltf, tex]) => ({ gltf, tex })));
  return cache.get(id);
}

// ---------- pencere ----------
let ui = null, raf = 0, playing = true, speed = 1, time = 0, cur = null, lastFocus = null;
const clock = new Timer();
const reduce = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

function buildUi() {
  const el = document.createElement("div");
  el.className = "k3d"; el.hidden = true;
  el.innerHTML = `<div class="k3d-box" role="dialog" aria-modal="true" aria-labelledby="k3dTitle">
    <div class="k3d-head"><div><span class="eyebrow">3B hareket · döndürerek incele</span><h3 id="k3dTitle"></h3><p class="k3d-mus"></p></div>
      <button class="k3d-x" type="button" aria-label="Kapat">×</button></div>
    <div class="k3d-stage"><div class="k3d-load" role="status">Yükleniyor…</div><span class="k3d-phase" aria-live="off"></span>
      <p class="k3d-hint">Sürükle: döndür · Tekerlek ya da iki parmak: yakınlaştır</p></div>
    <div class="k3d-bar">
      <button type="button" class="k3d-play" aria-label="Duraklat">❚❚</button>
      <input type="range" class="k3d-scrub" min="0" max="1000" value="0" aria-label="Hareket karesi">
      <div class="k3d-seg" role="group" aria-label="Hız">${[1, 0.5, 0.25].map((s) => `<button type="button" data-speed="${s}" aria-pressed="${s === 1}">${String(s).replace(".", ",")}×</button>`).join("")}</div>
    </div>
    <div class="k3d-bar">
      <div class="k3d-seg" role="group" aria-label="Görünüş">${[["on", "Ön"], ["yan", "Yan"], ["arka", "Arka"], ["ust", "Üst"]].map(([k, n]) => `<button type="button" data-view="${k}">${n}</button>`).join("")}</div>
      <label class="k3d-tog"><input type="checkbox" class="k3d-kas" checked> Çalışan kaslar</label>
      <span class="k3d-legend"><i class="k3d-l1"></i>Ana <i class="k3d-l2"></i>Yardımcı</span>
    </div>
    <ul class="k3d-tech"></ul>
  </div>`;
  document.body.append(el);
  const $ = (s) => el.querySelector(s);
  el.addEventListener("click", (e) => {
    if (e.target === el || e.target.closest(".k3d-x")) return close();
    const sp = e.target.closest("[data-speed]"); if (sp) { speed = +sp.dataset.speed; el.querySelectorAll("[data-speed]").forEach((b) => b.setAttribute("aria-pressed", b === sp)); }
    const v = e.target.closest("[data-view]"); if (v) view(v.dataset.view);
    if (e.target.closest(".k3d-play")) setPlaying(!playing);
  });
  $(".k3d-scrub").addEventListener("input", (e) => { if (!R.clip) return; setPlaying(false); time = (e.target.value / 1000) * R.clip.duration; apply(); });
  $(".k3d-kas").addEventListener("change", (e) => { R.uniforms.uShow.value = e.target.checked ? 1 : 0; });
  el.addEventListener("keydown", (e) => {
    if (e.key === "Escape") { e.preventDefault(); close(); }
    else if (e.key === " " && !e.target.closest("button, input")) { e.preventDefault(); setPlaying(!playing); }
    else if (e.key === "Tab") { // odak pencerede kalsın
      const f = [...el.querySelectorAll("button, input")].filter((x) => !x.disabled && x.offsetParent);
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });
  new ResizeObserver(() => resize()).observe($(".k3d-stage"));
  return { el, $ };
}

function setPlaying(p) {
  playing = p; const b = ui.$(".k3d-play");
  b.textContent = p ? "❚❚" : "▶"; b.setAttribute("aria-label", p ? "Duraklat" : "Oynat");
  if (p) clock.reset();
}
function resize() {
  if (!R || !ui) return; const st = ui.$(".k3d-stage"); const w = st.clientWidth, h = st.clientHeight; if (!w || !h) return;
  R.renderer.setSize(w, h, false); R.camera.aspect = w / h; R.camera.updateProjectionMatrix();
}

// Görünüş: glTF'te karakter +Z'ye bakar (Blender -Y). Kamera hedef çevresinde yumuşakça döner.
let viewAnim = null;
function view(k, instant) {
  const c = R.controls, t = c.target, d = R.camera.position.distanceTo(t);
  const A = { on: [0, 8], yan: [90, 6], arka: [180, 10], ust: [35, 62] }[k] || [0, 8];
  const az = MathUtils.degToRad(A[0]), el = MathUtils.degToRad(A[1]);
  const to = new Vector3(t.x + d * Math.cos(el) * Math.sin(az), t.y + d * Math.sin(el), t.z + d * Math.cos(el) * Math.cos(az));
  if (instant || reduce()) { R.camera.position.copy(to); c.update(); return; }
  viewAnim = { from: R.camera.position.clone(), to, t0: performance.now() };
}

function apply() {
  if (!R.clip) return;
  R.mixers.forEach((m) => m.setTime(time));
  const dur = R.clip.duration, u = dur ? (time % dur) / dur : 0;
  const s = ui.$(".k3d-scrub"); if (document.activeElement !== s) s.value = Math.round(u * 1000);
  const ph = cur && cur.faz && cur.faz.length ? cur.faz[Math.min(cur.faz.length - 1, Math.floor(u * cur.faz.length))] : null;
  const p = ph == null ? 0.5 : typeof ph === "number" ? ph : ph.p ?? ph.ilerleme ?? 0.5;
  R.uniforms.uPulse.value = 0.82 + 0.26 * Math.max(0, Math.min(1, p));
  let lab = ph && typeof ph === "object" ? ph.etiket || ph.label || "" : "";
  const tf = cur && cur.tekrar_fazlari, fr = cur && cur.kare ? Math.floor(u * cur.kare) : -1;
  if (!lab && tf && fr >= 0) { const inR = (r) => Array.isArray(r) && fr >= r[0] && fr <= r[1];
    lab = inR(tf.eksantrik) ? "Eksantrik · kontrollü" : inR(tf.konsantrik) ? "Konsantrik · güçlü" : "Bekle"; }
  const pe = ui.$(".k3d-phase"); if (pe.textContent !== lab) { pe.textContent = lab; pe.hidden = !lab; }
}

function loop() {
  raf = requestAnimationFrame(loop);
  clock.update(); const dt = Math.min(clock.getDelta(), 0.1);
  if (playing && R.clip) { time = (time + dt * speed) % R.clip.duration; apply(); }
  if (viewAnim) {
    const k = Math.min(1, (performance.now() - viewAnim.t0) / 600), e = k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
    R.camera.position.lerpVectors(viewAnim.from, viewAnim.to, e); if (k >= 1) viewAnim = null;
  }
  R.controls.update(); R.renderer.render(R.scene, R.camera);
}

// Kadraj: klip boyunca kemik ve ekipman noktalarını topla, bakış açısını koruyarak hepsi sığacak uzaklığı hesapla.
function motionPoints() {
  const pts = [], v = new Vector3();
  const dur = R.clip ? R.clip.duration : 0;
  for (let i = 0; i < (dur ? 10 : 1); i++) {
    if (dur) R.mixers.forEach((m) => m.setTime((i / 10) * dur));
    R.char.updateMatrixWorld(true); R.ex.updateMatrixWorld(true);
    R.char.traverse((o) => { if (!o.isBone) return; o.getWorldPosition(v); for (const [x, y, z] of [[0.09, 0, 0], [-0.09, 0, 0], [0, 0.13, 0], [0, -0.06, 0]]) pts.push(new Vector3(v.x + x, Math.max(0, v.y + y), v.z + z)); });
    R.ex.traverse((o) => { if (!o.isMesh) return; const b = new Box3().setFromObject(o); for (let k = 0; k < 8; k++) pts.push(new Vector3(k & 1 ? b.max.x : b.min.x, k & 2 ? b.max.y : b.min.y, k & 4 ? b.max.z : b.min.z)); });
  }
  return pts;
}
function frameCamera(meta) {
  const c = R.controls, cam = (meta && meta.kamera) || {};
  const az = MathUtils.degToRad((cam.aci && cam.aci[0]) ?? 33), el = MathUtils.degToRad((cam.aci && cam.aci[1]) ?? 8);
  const dir = new Vector3(Math.cos(el) * Math.sin(az), Math.sin(el), Math.cos(el) * Math.cos(az));   // hedeften kameraya
  const right = new Vector3(Math.cos(az), 0, -Math.sin(az)), up = new Vector3().crossVectors(dir, right);
  const pts = motionPoints(), ctr = new Box3().setFromPoints(pts).getCenter(new Vector3());
  const tv = Math.tan(MathUtils.degToRad(R.camera.fov / 2)), th = tv * R.camera.aspect;
  let d = 1.1; const q = new Vector3();
  for (const p of pts) { q.subVectors(p, ctr); d = Math.max(d, q.dot(dir) + Math.max(Math.abs(q.dot(right)) / th, Math.abs(q.dot(up)) / tv) * 1.06); }
  c.target.copy(ctr); c.maxDistance = Math.max(7.5, d * 1.8);
  R.camera.position.copy(ctr).addScaledVector(dir, d);
  c.update();
}

export async function open(id, opts = {}) {
  lastFocus = document.activeElement;
  if (!ui) ui = buildUi();
  const { el, $ } = ui;
  el.hidden = false; document.documentElement.classList.add("k3d-open");
  $("#k3dTitle").textContent = opts.name || id;
  $(".k3d-tech").innerHTML = (opts.tech || []).map((t) => `<li>${esc(t)}</li>`).join("");
  $(".k3d-mus").textContent = ""; $(".k3d-phase").hidden = true;
  const load = $(".k3d-load"); load.hidden = false; load.textContent = "Yükleniyor…";
  $(".k3d-x").focus();
  if (!webglOk()) { load.textContent = "Bu tarayıcı 3B görüntülemeyi (WebGL) desteklemiyor. Teknik ipuçları aşağıda."; return; }
  const r = initScene();
  const stage = $(".k3d-stage"); if (r.renderer.domElement.parentNode !== stage) stage.prepend(r.renderer.domElement);
  resize();
  try {
    const [m, char, ex] = await Promise.all([getManifest().catch(() => new Map()), loadChar(), loadEx(id)]);
    if (el.hidden) return; // kullanıcı yüklenirken kapattı
    cur = m.get(id) || {};
    if (cur.ana_kaslar || cur.yardimci_kaslar) $(".k3d-mus").innerHTML = [cur.ana_kaslar && `<strong>Ana:</strong> ${esc([].concat(cur.ana_kaslar).map(kasAd).join(", "))}`, cur.yardimci_kaslar && cur.yardimci_kaslar.length && `<strong>Yardımcı:</strong> ${esc([].concat(cur.yardimci_kaslar).map(kasAd).join(", "))}`].filter(Boolean).join(" · ");
    if (!r.char) { r.char = char; r.scene.add(char); }
    if (r.ex) r.scene.remove(r.ex);
    r.ex = ex.gltf.scene; r.ex.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } }); r.scene.add(r.ex);
    r.uniforms.kasMap.value = ex.tex; r.uniforms.uShow.value = ex.tex && $(".k3d-kas").checked ? 1 : 0;
    $(".k3d-kas").disabled = !ex.tex;
    r.clip = ex.gltf.animations[0] || null;
    r.mixers = r.clip ? [char, r.ex].map((root) => { const mx = new AnimationMixer(root); mx.clipAction(r.clip).setLoop(LoopRepeat, Infinity).play(); return mx; }) : [];
    time = 0; speed = speed || 1;
    frameCamera(cur); r.mixers.forEach((m) => m.setTime(0));
    setPlaying(!reduce()); apply();
    load.hidden = true;
    clock.reset(); cancelAnimationFrame(raf); loop();
  } catch (err) {
    console.error(err); load.textContent = "3B hareket yüklenemedi. Bağlantını kontrol edip tekrar dene.";
  }
}

export function close() {
  if (!ui || ui.el.hidden) return;
  ui.el.hidden = true; document.documentElement.classList.remove("k3d-open");
  cancelAnimationFrame(raf); viewAnim = null;
  if (lastFocus && lastFocus.focus) lastFocus.focus();
}

// Uygulama önceden ısıtmak isterse (ör. buton görünür olunca)
export function preload(id) { if (webglOk()) { loadChar(); if (id) loadEx(id); } }

// Test betikleri için (tools/3d/*.js): sahneye erişim
export const _sahne = () => R;
