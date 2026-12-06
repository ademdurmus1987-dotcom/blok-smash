// Foxi Smash v12.70 deneme ?cila3=1 (Adem 29 Kas 2026: 'casual mobil oyun standardina cikar'): gorsel tutarlilik, kirik parca temizligi,
// vurus hissi, HUD ve ses cilasi. Bolum verisi, fizik kurallari ve fon resimleri degismez; anahtar kapaliyken hicbir sey calismaz.
//  - kirik parca: 0.6-0.9 sn omur, kuculerek ve saydamlasarak kaybolur, platforma/topa carpmaz, kameraya dogru hizi sinirli, havuzdan
//  - vurus: 0.08 sn beyaz parlama + olcek darbesi (1 -> 1.06 -> 1), agir tas/metal blokta asamali catlak (3 can: %66 ve %33 alti)
//  - ses: perde 0.93-1.07, seviye 0.92-1.0 rastgele; 0.4 sn icinde art arda kirilmada kombo perdesi (+0.04, en cok 1.35)
//  - HUD: top sayacinin yaninda 1-2-3 yildiz esikli kompakt cubuk; sahne: atmosfer katmani, platform temas golgesi, fon kenar dolgusu
export const C3 = !/[?&]cila3=0/.test(location.search);   // v12.72: VARSAYILAN (Adem onayladi), eski hal ?cila3=0
if (C3) document.documentElement.classList.add('cila3');

export function cila3Kur({ THREE, scene, cam, S }) {
  const TW = [];   // kendi kisa canlandirmalari (parlama, olcek darbesi)
  const TV = new THREE.Vector3();

  // ---------------- 3) kirik parca ----------------
  const omur = () => 0.6 + Math.random() * 0.3;
  // kameraya dogru hiz bileseni en cok 'max' birim/sn (parcalar ekrana firlamasin)
  function zSinir(v, p, max = 1.6) { TV.copy(cam.position).sub(p).normalize(); const k = v.dot(TV); if (k > max) v.addScaledVector(TV, max - k); return v; }
  // havuz: kaynak malzeme basina, her parcanin kendi saydamlasabilen kopyasi olur (birlikte solmazlar); biten parca geri verilir
  const HAV = new Map(), KOP = new WeakMap();
  const kopya = (m) => { if (Array.isArray(m)) return m.map(kopya); const k = m.clone(); k.transparent = true; k.userData.c2kaynak = m; return k; };
  function al(geo, mat) {
    const L = HAV.get(mat); let o = L && L.pop();
    if (o) { o.geometry = geo; o.visible = true; o.scale.setScalar(1); o.rotation.set(0, 0, 0); }
    else { o = new THREE.Mesh(geo, kopya(mat)); KOP.set(o, mat); }
    opak(o, 1); o.userData.shared = true; o.userData.c2havuz = 1; return o;
  }
  function ver(o) {
    if (!o || !o.userData.c2havuz) return; const m = KOP.get(o); if (!m) return; if (o.parent) o.parent.remove(o);
    let L = HAV.get(m); if (!L) HAV.set(m, (L = [])); if (L.length < 40) L.push(o);
  }
  // Blender parca dugumu (grup): parca kaydi basina kopya listesi, malzemeler kopyanin kendisinin
  const GHAV = new WeakMap();
  function grupAl(it) {
    const L = GHAV.get(it); let nd = L && L.pop();
    if (!nd) { nd = it.nd.clone(); nd.traverse((o) => { if (o.isMesh) o.material = kopya(o.material); }); nd.userData.c2it = it; }
    nd.visible = true; opak(nd, 1); return nd;
  }
  function grupVer(nd) { const it = nd && nd.userData.c2it; if (!it) return; if (nd.parent) nd.parent.remove(nd); let L = GHAV.get(it); if (!L) GHAV.set(it, (L = [])); if (L.length < 12) L.push(nd); }
  function opak(o, a) { o.traverse((x) => { if (!x.isMesh || !x.material) return; for (const m of [].concat(x.material)) { if (m.userData.c2kaynak) { m.opacity = a * (m.userData.c2kaynak.opacity == null ? 1 : m.userData.c2kaynak.opacity); m.depthWrite = a > 0.98; } } }); }
  // solma egrisi: omrun ilk %35'i tam, sonra olcek ve saydamlik birlikte 0'a (ease-in)
  const sol = (k) => { const e = Math.max(0, (k - 0.35) / 0.65); return 1 - e * e; };

  // ---------------- 4) vurus parlamasi ve olcek darbesi ----------------
  const FLG = new THREE.BoxGeometry(1, 1, 1), FLM = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });
  // c: kup kaydi; boy: [w, h, d] dunya olcusu (kod cizimi/grup modeller icin kutu)
  function vurus(c, boy) {
    const m = c && c.mesh; if (!m || c.out) return; const now = performance.now(); if (c.c2t && now - c.c2t < 110) return; c.c2t = now;
    let o = c.c2fl;
    if (!o) {
      o = new THREE.Mesh(m.isMesh && m.geometry ? m.geometry : FLG, FLM.clone()); o.renderOrder = 7; o.frustumCulled = false;
      if (!(m.isMesh && m.geometry)) { const sc = m.scale; o.scale.set(boy[0] / (sc.x || 1), boy[1] / (sc.y || 1), boy[2] / (sc.z || 1)).multiplyScalar(1.03); } else o.scale.setScalar(1.015);
      m.add(o); c.c2fl = o;
    }
    o.visible = true;
    const s0 = c.c2s0 || (c.c2s0 = m.scale.clone());
    TW.push({ t: 0, d: 0.08, f: (k) => { o.material.opacity = 0.6 * (1 - k); if (k >= 1) o.visible = false; } });
    TW.push({ t: 0, d: 0.14, f: (k) => { if (c.gone || c.out) return; const p = 1 + 0.06 * Math.sin(Math.PI * Math.min(1, k)); m.scale.set(s0.x * p, s0.y * p, s0.z * p); if (k >= 1) m.scale.copy(s0); } });
  }
  // agir blok: 3 can; 1. vurus %66 (ilk catlak), 2. vurus %33 (ikinci, daha iri catlak). Yalniz gorunus: kirilma kurali ayni kalir.
  function catlak(c, p, iz) { if (!c || c.out || c.gone) return; c.c2can = (c.c2can == null ? 3 : c.c2can) - 1; const oran = c.c2can / 3;
    if (oran <= 2 / 3 && !c.c2c1) { c.c2c1 = 1; iz(c, p, 1.1); } else if (oran <= 1 / 3 && !c.c2c2) { c.c2c2 = 1; iz(c, p, 1.6); } }

  // ---------------- 6) kombo ----------------
  const KB = { t: -9, n: 0 };
  function kombo() { const now = performance.now() / 1000; KB.n = now - KB.t <= 0.4 ? KB.n + 1 : 0; KB.t = now; return Math.min(1.35, 1 + 0.04 * KB.n); }
  const sesRast = () => ({ r: 0.93 + Math.random() * 0.14, v: 0.92 + Math.random() * 0.08 });

  // ---------------- 5) HUD: yildiz esikli cubuk ----------------
  let YB = null;
  function yildizCubuk(shots, max, bonus, E = [0.4, 0.15]) {   // v13.1: E = [3 yildiz, 2 yildiz] kalan top orani (bolume gore)
    if (!YB) { const tc = document.querySelector('#top .topc'); if (!tc) return; YB = document.createElement('div'); YB.id = 'c2yb';
      YB.innerHTML = '<i class="d"></i><b class="e" style="left:15%"></b><b class="e" style="left:40%"></b><span class="y y1" style="left:0">★</span><span class="y y2" style="left:15%">★</span><span class="y y3" style="left:40%">★</span>';
      tc.appendChild(YB); }
    if (YB.dataset.e !== E.join()) { YB.dataset.e = E.join(); const b = YB.querySelectorAll('.e'); b[0].style.left = YB.querySelector('.y2').style.left = (E[1] * 100).toFixed(1) + '%'; b[1].style.left = YB.querySelector('.y3').style.left = (E[0] * 100).toFixed(1) + '%'; }
    const r = max > 0 ? Math.max(0, Math.min(1, shots / max)) : 0, st = Math.min(3, (r >= E[0] ? 3 : r >= E[1] ? 2 : 1) + (bonus || 0));
    YB.querySelector('.d').style.width = (r * 100).toFixed(1) + '%';
    for (let i = 1; i <= 3; i++) YB.querySelector('.y' + i).classList.toggle('on', i <= st);
  }

  // ---------------- 1) sahne derinligi ----------------
  // platformun altinda zemine oturan yumusak temas golgesi (her platforma bir tane)
  const GOLT = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(20,12,4,0.66)'); g.addColorStop(0.45, 'rgba(20,12,4,0.38)'); g.addColorStop(1, 'rgba(20,12,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const GOLM = new THREE.MeshBasicMaterial({ map: GOLT, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3 });
  const GOLG = new THREE.PlaneGeometry(1, 1), GOL = [];
  function temasGolge(pls, gy, kapali) {
    for (let i = 0; i < Math.max(pls.length, GOL.length); i++) {
      let m = GOL[i]; const q = pls[i];
      if (!m && q && !kapali) { m = new THREE.Mesh(GOLG, GOLM); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; scene.add(m); GOL[i] = m; }
      if (!m) continue; m.visible = !!q && !kapali; if (!m.visible) continue;
      m.position.set(q.cx || 0, gy + 0.03, q.z || 0); m.scale.set(Math.max(2, (q.r || 4) * 2.3), Math.max(2, (q.rz || q.r || 4) * 2.3), 1);
    }
  }
  // sarsintida fon kenari aciga cikmasin: arkada ayni resimle (bulanik, tasan) dolgu katmani
  function fonDolgu() {
    const bg = document.getElementById('bg'); if (!bg || document.getElementById('c2bg')) return;
    const d = document.createElement('div'); d.id = 'c2bg'; bg.parentNode.insertBefore(d, bg);
    const es = () => { d.style.backgroundImage = bg.style.backgroundImage; };
    es(); new MutationObserver(es).observe(bg, { attributes: true, attributeFilter: ['style'] });
    const at = document.createElement('div'); at.id = 'c2atmo'; const gl = document.getElementById('gl'); if (gl) gl.parentNode.insertBefore(at, gl);
  }
  if (C3) fonDolgu();

  function kare(dt) {
    for (let i = TW.length - 1; i >= 0; i--) { const w = TW[i]; w.t += dt; const k = Math.min(1, w.t / w.d); w.f(k); if (k >= 1) TW.splice(i, 1); }
  }
  return { omur, zSinir, al, ver, grupAl, grupVer, opak, sol, vurus, catlak, kombo, sesRast, yildizCubuk, temasGolge, kare };
}
