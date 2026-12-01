// Foxi Smash v11.1 (22 Kas 2026, Adem: 'once engel ve top'): engeller ve top boyali tarzda (seker.js). Varsayilan; eski gorunum ?eng3=0.
// Modeller: uretici/blender/engel_set.py -> model/engel3/*.glb. Yalniz GORUNUM: fizik kutulari, hareket ve sesler oyun.js'te ayni.
import { sekerBoya, sekerMat } from './seker.js?v=8';
export const ENG3 = new URLSearchParams(location.search).get('eng3') !== '0' && !window.KORSAN;   // Adem 22 Kas: 'varsayilan yap'
const T = { duvar: { govde: '#fb9a2e', sk: 'tahta' }, kol: { govde: '#fb9a2e', sk: 'tahta' }, uc: { govde: '#ee2234', sk: 'kutu' }, gobek: { govde: '#ee2234', sk: 'kutu' }, kalkan: { govde: '#ee2234', sk: 'kutu' },
  capa: { govde: '#4460c8', sk: 'kutu' }, halka: { govde: '#7186da', sk: 'kutu' }, top: { govde: '#8a34f0', sk: 'top' } };
const PARLAK = { kol: 1.35, uc: 1.35, gobek: 1.2, kalkan: 1.15, duvar: 1.25 };   // v12.84 duvar (kayan / surgu / yukari): ?epbr=-duvar
const EPBR = new URLSearchParams(location.search).get('epbr') !== '0', PBRK = ['capa', 'halka', 'top', 'kol', 'uc', 'gobek', 'kalkan', 'duvar'].filter((k) => !(/[?&]epbr=[^&]*-duvar/.test(location.search) && k === 'duvar') && !(/[?&]epbr=[^&]*-kurek/.test(location.search) && ['kol', 'uc', 'gobek'].includes(k)) && !(/[?&]epbr=[^&]*-kalkan/.test(location.search) && k === 'kalkan'));   // v12.83: kurek (kol, uc, gobek) ve kalkan; tek tek eskiye ?epbr=-kurek / ?epbr=-kalkan
export function engel3Kur({ THREE, GLTFLoader, roundBox, ENV }) {
  const G = {}, MAT = {};
  // v12.81 PBR (Adem 30 Kas): capa (dovme demir 0.65 / 0.35 + pirinc 0.75 / 0.28), zincir baklasi, gulle -> model/engel3/<ad>_pbr.glb
  //   (uretici/blender/pbr_bloklar.py capa halka gulle; olcu kutusu eskiyle ayni). Gulle notr: renk oyunda (Gardirop). Eski: ?epbr=0
  const pbrYukle = (k, ok) => new GLTFLoader().load('model/engel3/' + (k === 'top' ? 'gulle' : k) + '_pbr.glb?v=1', (gl) => {
    let m = null; gl.scene.traverse((o) => { if (o.isMesh && !m) m = o; }); if (!m || !m.material.normalMap) return eski(k, ok);
    const q = m.material; if (q.map) q.map.colorSpace = THREE.SRGBColorSpace; for (const t of [q.normalMap, q.aoMap, q.roughnessMap, q.metalnessMap]) if (t) t.colorSpace = THREE.NoColorSpace;
    const mat = new THREE.MeshStandardMaterial({ map: q.map, normalMap: q.normalMap, normalScale: q.normalScale.clone(), aoMap: q.aoMap, roughnessMap: q.roughnessMap, metalnessMap: q.metalnessMap,
      roughness: 1, metalness: 1, envMap: ENV || null, envMapIntensity: 0.45 });
    if (PARLAK[k]) mat.color.setScalar(PARLAK[k]);   // v12.83 olculdu: eski ton eslemesiz engellerin parlakligi (yansima 0.45'i asmadan)
    mat.userData.yeni = 1; G[k] = { geometry: m.geometry, material: mat, ham: m.geometry, pbr: 1 }; ok();
  }, undefined, () => eski(k, ok));
  const eski = (k, ok) => new GLTFLoader().load('model/engel3/' + k + '.glb?v=1', (gl) => {
    let m = null; gl.scene.traverse((o) => { if (o.isMesh && !m) m = o; });
    if (m) { const geo = sekerBoya(THREE, m.geometry, T[k]); G[k] = { geometry: geo, material: sekerMat(THREE, geo, T[k]), ham: m.geometry }; }
    ok();
  }, undefined, () => { console.warn('engel3: model yuklenemedi', k); ok(); });
  const hazir = !ENG3 ? Promise.resolve() : Promise.all(Object.keys(T).map((k) => new Promise((ok) => (EPBR && PBRK.includes(k) ? pbrYukle : eski)(k, ok))));
  // kodla kurulan engeller (anahtarli kapi, giyotin, anahtar): parcanin rengi ve boyama turu verilir; keskin kutular pahlanir
  function duz(o, hex, sk, dm, emis) {
    let g = o.geometry; const p = g.parameters;
    if (g.type === 'BoxGeometry' && p) { const r = Math.min(0.09, Math.min(p.width, p.height, p.depth) * 0.3); g = roundBox(p.width, p.height, p.depth, r, 5); } else g = g.clone();
    const n = g.attributes.position.count, d = new Float32Array(n * 4), c = new THREE.Color(hex); for (let i = 0; i < n; i++) { d[i * 4] = c.r; d[i * 4 + 1] = c.g; d[i * 4 + 2] = c.b; d[i * 4 + 3] = dm ? 0.5 : 1; }
    g.setAttribute('color', new THREE.BufferAttribute(d, 4)); o.geometry = g;
    if (emis) { o.material = emis; return; }
    const k = sk + (dm || ''); o.material = MAT[k] || (MAT[k] = sekerMat(THREE, g, { sk, dik: dm === 2 ? 1 : 0 }));
  }
  // grup: oyun.js'in kurdugu engel; harita: Map(eski malzeme -> [renk, boyama, damar (1 yatay, 2 dikey)])
  function boya(grup, harita) { if (!ENG3) return; grup.traverse((o) => { if (!o.isMesh || Array.isArray(o.material)) return; const h = harita.get(o.material); if (h) duz(o, h[0], h[1], h[2], h[3]); }); }
  return { hazir, G, boya, emisMat: () => { const m = sekerMat(THREE, new THREE.BoxGeometry(1, 1, 1), { sk: 'kutu' }); m.emissive.set('#ff1a1a'); m.emissiveIntensity = 0; return m; } };
}
