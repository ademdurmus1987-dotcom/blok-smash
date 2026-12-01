// Foxi Smash v12 (23 Kas 2026, Adem: 'yeni engelleyiciler ekle, oyun monoton gitmesin'): 6 yeni engel. Eski havuz: ?eng4=0
//   cark    : delikli dev cark doner; acik dilimden at
//   ahtapot : iki ahtapot kolu asagidan uzanir, sallanir
//   papagan : yapinin onunde sekiz cizerek ucar
//   gulle   : zincirle bagli iki dikenli gulle merkezin cevresinde doner
//   balon   : balona asili fici; balonu vurursan patlar, engel kalkar
//   fici3   : uc fici sirayla ziplar
// Bicim: kur(E, grp, body, o) engeli kurar; kare(E, t, dt) konumlar. Fizik govdeleri kinematik, top carpinca oyun.js engCarp calisir.
import { sekerDuz } from './seker.js?v=8';
export const ENG4 = new URLSearchParams(location.search).get('eng4') !== '0' && !window.KORSAN;
export const ENG4HAVUZ = ['cark', 'ahtapot', 'papagan', 'gulle', 'balon', 'fici3', 'yengec', 'donerkapi', 'martilar'];
export const ENG4KART = {
  cark: ['Delikli Çark', '☸️', 'Dev çark döner. Açık dilim hedefin önüne gelince at!'],
  ahtapot: ['Ahtapot Kolları', '🐙', 'İki kol bir iner bir kalkar. Araları açılınca at!'],
  papagan: ['Papağan', '🦜', 'Yapının önünde sekiz çizerek uçar. Uzaklaşınca at!'],
  gulle: ['İkiz Gülle', '⛓️', 'Dikenli gülleler döner durur. Boşluğu kolla!'],
  balon: ['Balonlu Fıçı', '🎈', 'Balonu vurursan patlar, engel yok olur!'],
  fici3: ['Zıplayan Fıçılar', '🛢️', 'Üç fıçı sırayla zıplar. Yerdekinin üstünden at!'],
  yengec: ['Dev Yengeç', '🦀', 'Platformun önünde yan yan yürür, kıskaçlarını kaldırır. Alt sırayı korur!'],
  donerkapi: ['Döner Kapı', '🚪', 'Kanatlar dik eksende döner. Kanat yan dönünce at!'],
  martilar: ['Martı Sürüsü', '🕊️', 'Üç martı farklı yükseklikte uçar. Aralarından at!'] };
// v12.81 PBR (Adem 30 Kas: 'duz / 2D gorunum gitsin'): engel4 engelleri (yengec, doner kapi, cark, ahtapot ...) ton eslemeli gercek isikta,
//   Blender'da pisirilmis dosenebilir PBR dokularla (doku/pbr/: boya, ahsap, demir, pirinc, yelken; Normal + AO + Roughness, renk malzemeden).
//   Doner kapinin kutulari pahli (roundBox), parcalar birbirine golge dusurur. Eski: ?epbr=0
const EPBR = new URLSearchParams(location.search).get('epbr') !== '0';
// v12.89 DENEME (?e4m=1): Blender modelleri (uretici/blender/engel4_set.py -> model/engel4/<ad>.glb). Oyuncak plastik, AO tepe renginde.
//   Hareketli parcalar adla bulunur (kol_R / kol_L, bacak_R0..L2). Fizik kutulari ve hareket eskisiyle ayni. Model gelmezse eski kodla kurulan engel.
const E4M = new URLSearchParams(location.search).get('e4m') === '1', E4MAD = ['yengec'];
export function engel4Kur({ THREE, CANNON, S, SEK, patla, ENV, C2, floorAt, roundBox, GLTFLoader }) {
  const MOD = {};
  if (E4M && GLTFLoader) for (const ad of E4MAD) new GLTFLoader().load('model/engel4/' + ad + '.glb?v=1', (gl) => {
    gl.scene.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true;
      for (const m of [].concat(o.material)) { m.envMap = ENV || null; m.envMapIntensity = 0.45; m.userData.yeni = 1; } });
    MOD[ad] = gl.scene; }, undefined, () => console.warn('engel4: model yok', ad));
  const modelAl = (ad) => MOD[ad] && MOD[ad].clone(true);
  const DK = {}, doku = (ad, k, n) => DK[ad + k] || (DK[ad + k] = (() => { const t = new THREE.TextureLoader().load('doku/pbr/' + ad + '_' + k + '.jpg?v=1');
    t.colorSpace = k === 'renk' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(n || 2, n || 2); t.anisotropy = 4; return t; })());
  // renk korumasi: BaseColor sRGB, Normal / AO / Roughness dogrusal; yansima 0.40 (renk x1.12: ton eslemeli isikta eski canlilik)
  const pbr = (hex, ad, o) => { const orm = doku(ad, 'orm'); const m = new THREE.MeshPhysicalMaterial(Object.assign({ color: new THREE.Color(hex).multiplyScalar(1.12), map: doku(ad, 'renk'), normalMap: doku(ad, 'normal'),
    aoMap: orm, roughnessMap: orm, metalnessMap: orm, roughness: 1, metalness: 1, clearcoat: ad === 'boya' ? 0.45 : 0.1, clearcoatRoughness: 0.2, envMap: ENV || null, envMapIntensity: 0.4 }, o || {})); m.userData.yeni = 1; return m; };
  // v12.70 (?cila3=1, C2 burada cila3 bayragi): duz boyali gorunum yerine bloklar ve top arabasiyla ayni isik dili: yumusak golgelenen, hafif vernikli 3B hacim
  const isikli = (hex, sk) => { if (EPBR) return pbr(hex, sk === 'tahta' ? 'ahsap' : 'boya'); const m = new THREE.MeshPhysicalMaterial({ color: hex, roughness: sk === 'tahta' ? 0.62 : 0.42, clearcoat: sk === 'tahta' ? 0.15 : 0.55, clearcoatRoughness: 0.25, envMap: ENV || null, envMapIntensity: 0.35 }); m.toneMapped = false; m.userData.yeni = 1; return m; };
  const M = {}, mat = (hex, sk) => M[hex + sk] || (M[hex + sk] = C2 ? isikli(hex, sk) : sekerDuz(THREE, hex, sk));
  // yere oturan yumusak temas golgesi (yengec platformun onunde yurur)
  let GT = null; const golge = () => { if (!GT) { const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 4, 64, 64, 62); g.addColorStop(0, 'rgba(20,10,4,.5)'); g.addColorStop(0.5, 'rgba(20,10,4,.25)'); g.addColorStop(1, 'rgba(20,10,4,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128); GT = new THREE.CanvasTexture(c); GT.colorSpace = THREE.SRGBColorSpace; }
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: GT, transparent: true, depthWrite: false, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -3 })); m.rotation.x = -Math.PI / 2; m.renderOrder = 1; m.userData.golge = 1; return m; };
  const ekle = (g, geo, m, x, y, z, rx, ry, rz) => { const o = new THREE.Mesh(geo, m); o.position.set(x || 0, y || 0, z || 0); o.rotation.set(rx || 0, ry || 0, rz || 0); o.castShadow = true; o.receiveShadow = EPBR; g.add(o); return o; };   // v12.81: parcalar birbirine golge (hacim)
  const G = {}, geo = (k, f) => G[k] || (G[k] = f());
  const kure = (r) => geo('k' + r, () => new THREE.SphereGeometry(r, 24, 18));
  const kutu = (body, hx, hy, hz, x, y, rz) => { const q = new CANNON.Quaternion(); q.setFromAxisAngle(new CANNON.Vec3(0, 0, 1), rz || 0); body.addShape(new CANNON.Box(new CANNON.Vec3(hx, hy, hz)), new CANNON.Vec3(x || 0, y || 0, 0), q); };
  const govde = (E, body) => { const b = new CANNON.Body({ mass: 0, type: CANNON.Body.KINEMATIC, material: body.material }); b.collisionFilterGroup = 8; (E.ekB = E.ekB || []).push(b); return b; };
  function papaganMesh() {
    const g = new THREE.Group(), r = mat('#ea1f31', 'top'), sari = mat('#ffc310', 'top'), mavi = mat('#1c7cf6', 'top'), bey = mat('#fff6e8', 'top'), koyu = mat('#1b2040', 'top'), tur = mat('#ff8a1c', 'top');
    const gv = ekle(g, kure(0.62), r, 0, 0, 0); gv.scale.set(1.25, 0.95, 0.9); ekle(g, kure(0.46), r, 0.72, 0.5, 0); ekle(g, kure(0.25), bey, 0.86, 0.52, 0.28).scale.set(1, 1, 0.5); ekle(g, kure(0.1), koyu, 0.93, 0.56, 0.4);
    ekle(g, geo('gaga', () => new THREE.ConeGeometry(0.24, 0.55, 16)), tur, 1.24, 0.4, 0, 0, 0, -1.9); const tp = ekle(g, geo('tepe', () => new THREE.ConeGeometry(0.14, 0.5, 10)), sari, 0.55, 0.98, 0, 0, 0, 0.5); tp.scale.z = 0.5;
    for (const [c, y, a] of [[mavi, -0.02, 0.25], [sari, -0.12, 0.05], [r, 0.1, 0.45]]) { const k = ekle(g, geo('kuyruk', () => new THREE.SphereGeometry(0.5, 16, 10)), c, -1.15, y, 0, 0, 0, a); k.scale.set(1.15, 0.2, 0.36); }
    const kan = []; for (const z of [1, -1]) { const w = new THREE.Group(); w.position.set(0.05, 0.28, z * 0.42); g.add(w); const a = ekle(w, geo('kanat', () => new THREE.SphereGeometry(0.6, 18, 12)), mavi, -0.1, 0, z * 0.5); a.scale.set(0.8, 0.14, 1.15); const b = ekle(w, geo('kanat', null), sari, -0.35, -0.02, z * 0.75); b.scale.set(0.6, 0.12, 0.85); w.userData.z = z; kan.push(w); }
    g.userData.kan = kan; return g;
  }
  // ---------- v12.72 (Adem): dondurulen kapi, gurzle ayni 3B dil: ahsap cerceve, dokulu yelken / tahta kapi panelleri, metal orta direk ----------
  const tuval = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };
  let K3 = null;
  function kapiMat() {
    if (K3) return K3; let r = 7; const rnd = () => ((r = (r * 16807) % 2147483647) / 2147483647);
    const fiz = (o, ad) => { const m = new THREE.MeshPhysicalMaterial(Object.assign({ envMap: ENV || null, envMapIntensity: 0.35 }, o)); m.userData.yeni = 1;
      if (EPBR && ad) { const orm = doku(ad, 'orm', 3); Object.assign(m, { normalMap: doku(ad, 'normal', 3), aoMap: orm, roughnessMap: orm, roughness: 1, envMapIntensity: 0.4 }); if (ad === 'demir' || ad === 'pirinc') Object.assign(m, { metalnessMap: orm, metalness: 1 }); }
      else m.toneMapped = false; return m; };
    const ahsap = tuval(256, 64, (x, W, H) => { const g = x.createLinearGradient(0, 0, 0, H); g.addColorStop(0, '#8a4a1c'); g.addColorStop(0.5, '#6e3814'); g.addColorStop(1, '#55290d'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.strokeStyle = 'rgba(40,16,4,.35)'; x.lineWidth = 1.5; for (let i = 0; i < 9; i++) { const y = 4 + rnd() * (H - 8); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y + (rnd() - 0.5) * 2); x.stroke(); }
      x.fillStyle = 'rgba(255,220,170,.18)'; x.fillRect(0, 0, W, 3); });
    const tahta = tuval(256, 256, (x, W, H) => { for (let i = 0; i < 4; i++) { const X = i * W / 4, g = x.createLinearGradient(X, 0, X + W / 4, 0), t = 0.9 + rnd() * 0.15; g.addColorStop(0, `rgb(${150 * t | 0},${82 * t | 0},${36 * t | 0})`); g.addColorStop(0.5, `rgb(${178 * t | 0},${100 * t | 0},${46 * t | 0})`); g.addColorStop(1, `rgb(${138 * t | 0},${74 * t | 0},${32 * t | 0})`); x.fillStyle = g; x.fillRect(X, 0, W / 4, H);
        x.strokeStyle = 'rgba(60,26,8,.25)'; x.lineWidth = 1.2; for (let j = 0; j < 4; j++) { const xx = X + 8 + rnd() * (W / 4 - 16); x.beginPath(); x.moveTo(xx, 0); x.lineTo(xx + (rnd() - 0.5) * 3, H); x.stroke(); }
        x.fillStyle = 'rgba(30,12,2,.55)'; x.fillRect(X, 0, 3, H); x.fillStyle = 'rgba(255,215,160,.25)'; x.fillRect(X + 3, 0, 2, H); }
      for (const y of [H * 0.2, H * 0.74]) { x.fillStyle = '#2c2f38'; x.fillRect(0, y, W, 26); x.fillStyle = 'rgba(255,255,255,.25)'; x.fillRect(0, y, W, 3); x.fillStyle = '#9aa2b4'; for (let u = 16; u < W; u += 32) { x.beginPath(); x.arc(u, y + 13, 4.5, 0, 6.283); x.fill(); } } });
    const yelken = tuval(256, 256, (x, W, H) => { const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, '#efe2c4'); g.addColorStop(0.5, '#fbf1da'); g.addColorStop(1, '#e8d8b6'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      for (let i = 0; i < 900; i++) { x.fillStyle = rnd() < 0.5 ? 'rgba(120,90,50,.07)' : 'rgba(255,255,255,.12)'; x.fillRect(rnd() * W, rnd() * H, 2, 2); }
      x.strokeStyle = 'rgba(140,105,60,.35)'; x.lineWidth = 2; for (const y of [H / 3, 2 * H / 3]) { x.setLineDash([6, 5]); x.beginPath(); x.moveTo(0, y); x.lineTo(W, y); x.stroke(); } x.setLineDash([]);
      x.fillStyle = '#c62a2a'; x.fillRect(0, H * 0.43, W, H * 0.14); x.fillStyle = 'rgba(255,255,255,.18)'; x.fillRect(0, H * 0.43, W, 3); });
    return (K3 = { cer: fiz({ map: ahsap, roughness: 0.62, clearcoat: 0.15, clearcoatRoughness: 0.3 }, 'ahsap'), tahta: fiz({ map: tahta, roughness: 0.6, clearcoat: 0.12, clearcoatRoughness: 0.3 }, 'ahsap'),
      yelken: fiz({ map: yelken, roughness: 0.85, side: THREE.DoubleSide, sheen: 0.4, sheenColor: new THREE.Color('#fff3d6') }, 'yelken'),
      demir: fiz(EPBR ? { color: '#4a505c', map: doku('demir', 'renk', 3) } : { color: '#3a3f4c', metalness: 0.85, roughness: 0.32, envMapIntensity: 0.9 }, 'demir'),
      altin: fiz(EPBR ? { color: '#ffc41c', map: doku('pirinc', 'renk', 3) } : { color: '#ffc41c', metalness: 0.7, roughness: 0.28, envMapIntensity: 0.8 }, 'pirinc') });
  }
  function kapi3(E, grp, body, o) {
    const BG = THREE.BoxGeometry, Kutu = (w, h, d) => (EPBR && roundBox ? roundBox(w, h, d, Math.min(0.05, w * 0.3, h * 0.3, d * 0.3), 3) : new BG(w, h, d));   // v12.81 pahli kutu
    const h = E.h = Math.max(3.4, Math.min(5.2, o.TOPY * 0.7)), w = Math.max(1.9, Math.min(2.6, o.R * 0.38)), M3 = kapiMat(), cx = w / 2 + 0.14;
    E.don = new THREE.Group(); grp.add(E.don);
    ekle(E.don, new THREE.CylinderGeometry(0.2, 0.2, h + 0.7, 20), M3.demir, 0, 0, 0);   // metal orta direk
    for (const y of [-h / 2 - 0.05, 0, h / 2 + 0.05]) ekle(E.don, new THREE.TorusGeometry(0.22, 0.06, 8, 20), M3.altin, 0, y, 0, Math.PI / 2, 0, 0);
    ekle(E.don, new THREE.ConeGeometry(0.26, 0.4, 16), M3.altin, 0, h / 2 + 0.55, 0); ekle(E.don, kure(0.12), M3.altin, 0, h / 2 + 0.8, 0);
    const yelkenGeo = (() => { const g = new THREE.PlaneGeometry(w - 0.3, h - 0.34, 8, 8), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w - 0.3) + 0.5, v = p.getY(i) / (h - 0.34) + 0.5; p.setZ(i, 0.16 * Math.sin(Math.PI * u) * Math.sin(Math.PI * v)); } g.computeVertexNormals(); return g; })();
    for (let i = 0; i < 4; i++) {
      const k = new THREE.Group(); k.rotation.y = i * Math.PI / 2; E.don.add(k);
      for (const y of [-h / 2 + 0.1, h / 2 - 0.1]) ekle(k, Kutu(w, 0.22, 0.26), M3.cer, cx, y, 0);   // ust / alt kiris
      ekle(k, Kutu(0.22, h, 0.28), M3.cer, w + 0.06, 0, 0);   // dis dikme (fizik kutusunun icinde)
      ekle(k, Kutu(0.14, h, 0.22), M3.cer, 0.26, 0, 0);   // ic dikme
      for (const y of [-h / 2 + 0.1, h / 2 - 0.1]) ekle(k, Kutu(0.3, 0.3, 0.32), M3.demir, w + 0.06, y, 0);   // demir kose
      if (i % 2) { const s = ekle(k, yelkenGeo, M3.yelken, cx, 0, 0); s.castShadow = true; }   // yelken panel (hafif siskin, cift yuz)
      else ekle(k, Kutu(w - 0.3, h - 0.34, 0.12), M3.tahta, cx, 0, 0);   // tahta kapi + demir kusak
    }
    const q = new CANNON.Quaternion(); for (const a of [0, Math.PI / 2]) { q.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), a); body.addShape(new CANNON.Box(new CANNON.Vec3(w + 0.15, h / 2, 0.1)), new CANNON.Vec3(0, 0, 0), q.clone()); }   // fizik eskisiyle ayni
    E.w = (0.9 + 0.5 * o.d) * o.hiz; E.y0 = Math.max(h / 2 + 0.3, o.yc);
  }
  const K = {
    cark(E, grp, body, o) {
      const R = E.r = Math.max(2.4, Math.min(3.9, o.R * 0.72, o.TOPY * 0.52)), ah = mat('#fb9a2e', 'tahta'), kr = mat('#f7e6c4', 'tahta'), ko = mat('#b9692a', 'tahta'), al = mat('#ffc41c', 'kutu'), ki = mat('#ee2234', 'kutu');
      const dilim = (a0, a1, m, z) => { const s = new THREE.Shape(); s.moveTo(0, 0); s.absarc(0, 0, R - 0.12, a0, a1, false); s.lineTo(0, 0); ekle(grp, new THREE.ExtrudeGeometry(s, { depth: 0.2, bevelEnabled: true, bevelSize: 0.03, bevelThickness: 0.03, bevelSegments: 2, curveSegments: 14 }), m, 0, 0, z || -0.1); };
      const P = Math.PI; for (let i = 0; i < 6; i++) dilim(P / 2 + P / 4 + i * P / 4, P / 2 + P / 4 + (i + 1) * P / 4, i % 2 ? kr : ah);   // acik: 45..135 derece (ust dilim)
      ekle(grp, new THREE.TorusGeometry(R, 0.2, 14, 64), ko, 0, 0, 0); ekle(grp, new THREE.TorusGeometry(R * 0.55, 0.07, 10, 48, P * 1.5), ko, 0, 0, 0.14, 0, 0, P * 0.75);
      for (let i = 0; i < 8; i++) { const a = i * P / 4; ekle(grp, geo('kol', () => new THREE.CylinderGeometry(0.11, 0.15, 0.7, 12)), ko, Math.cos(a) * (R + 0.42), Math.sin(a) * (R + 0.42), 0, 0, 0, a - P / 2); ekle(grp, kure(0.17), al, Math.cos(a) * (R + 0.82), Math.sin(a) * (R + 0.82), 0); }
      for (const a of [P / 4, 3 * P / 4]) ekle(grp, new THREE.BoxGeometry(R, 0.24, 0.3), ki, Math.cos(a) * R / 2, Math.sin(a) * R / 2, 0.02, 0, 0, a);
      ekle(grp, geo('gobek', () => new THREE.CylinderGeometry(0.5, 0.56, 0.6, 28)), al, 0, 0, 0.05, P / 2); ekle(grp, kure(0.28), ki, 0, 0, 0.36);
      for (let i = 0; i < 6; i++) { const a = P * 0.75 + (i + 0.5) * P / 4; kutu(body, R * 0.46, R * 0.2, 0.2, Math.cos(a) * R * 0.52, Math.sin(a) * R * 0.52, a); kutu(body, 0.35, R * 0.36, 0.2, Math.cos(a) * R * 0.82, Math.sin(a) * R * 0.82, a); }
      E.w = (0.75 + 0.4 * o.d) * o.hiz;
    },
    ahtapot(E, grp, body, o) {
      const c = mat('#ff5a4e', 'top'), v = mat('#ffd9b8', 'top'), kol = (yon) => { const g = new THREE.Group(), H = E.H; let x = 0; for (let i = 0; i < 15; i++) { const k = i / 14, r = 0.62 - 0.42 * k, y = k * H; x = Math.sin(k * 3.6) * 0.5 * yon + k * k * 0.7 * yon; const s = ekle(g, kure(1), c, x, y, 0); s.scale.set(r, r * 1.25, r); if (i % 2 === 0 && i < 14) { const q = ekle(g, kure(1), v, x - yon * r * 0.35, y, r * 0.82); q.scale.set(r * 0.3, r * 0.3, r * 0.16); } } return g; };
      E.H = o.yc + 2.2 + Math.min(2, o.TOPY * 0.2); E.g1 = kol(1); E.g2 = kol(-1); grp.add(E.g1, E.g2); const b2 = govde(E, body); for (const b of [body, b2]) { const sg = b === body ? 1 : -1; kutu(b, 0.46, E.H * 0.3, 0.3, 0.2 * sg, E.H * 0.3); kutu(b, 0.36, E.H * 0.22, 0.3, 0.45 * sg, E.H * 0.78); }
      E.w = (0.95 + 0.45 * o.d) * o.hiz; E.x1 = Math.max(1.5, o.R * 0.42); E.alt = -1.6;
    },
    papagan(E, grp, body, o) { E.kus = papaganMesh(); E.kus.scale.setScalar(1.15); grp.add(E.kus); kutu(body, 1.15, 0.75, 0.3, 0, 0.1); E.ax = Math.max(2, o.R * 0.72); E.ay = Math.max(0.9, Math.min(2.2, o.TOPY * 0.22)); E.w = (0.95 + 0.4 * o.d) * o.hiz; },
    gulle(E, grp, body, o) {
      const r = E.r = Math.max(1.7, Math.min(3.1, o.R * 0.55, o.TOPY * 0.42)), de = mat('#4a5688', 'top'), di = mat('#c9d2ee', 'kutu'), al = mat('#ffc41c', 'kutu');
      for (const s of [1, -1]) { ekle(grp, kure(0.82), de, s * r, 0, 0); for (let i = 0; i < 10; i++) { const a = i * 2.4, z = 1 - 2 * (i + 0.5) / 10, q = Math.sqrt(1 - z * z), dx = Math.cos(a) * q, dy = Math.sin(a) * q, k = ekle(grp, geo('diken', () => new THREE.ConeGeometry(0.17, 0.42, 10)), di, s * r + dx * 0.95, dy * 0.95, z * 0.95); k.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(dx, dy, z)); } body.addShape(new CANNON.Sphere(0.95), new CANNON.Vec3(s * r, 0, 0));
        const n = Math.round((r - 1) / 0.3); for (let i = 0; i < n; i++) ekle(grp, geo('halka', () => new THREE.TorusGeometry(0.16, 0.055, 8, 14)), di, s * (0.45 + (i + 0.5) * (r - 1.25) / n), 0, 0, i % 2 ? Math.PI / 2 : 0, 0, 0).scale.set(1.35, 1, 1); }
      ekle(grp, kure(0.4), al, 0, 0, 0); kutu(body, r, 0.12, 0.12, 0, 0); E.w = (1.3 + 0.6 * o.d) * o.hiz;
    },
    balon(E, grp, body, o) {
      const c = [mat('#ea1f31', 'top'), mat('#fff0d8', 'top')], ip = mat('#b9692a', 'tahta');
      const bl = E.bl = new THREE.Group(); grp.add(bl); const s = ekle(bl, kure(1.25), c[0], 0, 1.75, 0); s.scale.set(1, 1.12, 1); for (let i = 0; i < 3; i++) { const t = ekle(bl, geo('serit', () => new THREE.TorusGeometry(1.256, 0.09, 8, 48)), c[1], 0, 1.75, 0, 0, i * Math.PI / 3, 0); t.scale.set(1, 1.12, 1); } ekle(bl, geo('dugum', () => new THREE.ConeGeometry(0.2, 0.3, 12)), c[0], 0, 0.32, 0);
      for (const x of [-0.4, 0.4]) ekle(grp, geo('ip', () => new THREE.CylinderGeometry(0.04, 0.04, 0.9, 6)), ip, x * 0.6, -0.1, 0, 0, 0, -x * 0.7);
      const f = SEK.TUR.ksFici && SEK.TUR.ksFici.yap && SEK.TUR.ksFici.yap(); E.fici = f && f.geo ? ekle(grp, f.geo, f.mat, 0, -1.25, 0) : ekle(grp, geo('yf', () => new THREE.CylinderGeometry(0.7, 0.7, 1.5, 24)), ip, 0, -1.25, 0);
      E.top = new CANNON.Sphere(1.2); body.addShape(E.top, new CANNON.Vec3(0, 1.75, 0)); kutu(body, 0.85, 0.85, 0.4, 0, -1.25); E.a = Math.max(1.4, o.R * 0.6); E.w = (0.75 + 0.35 * o.d) * o.hiz;
    },
    yengec(E, grp, body, o) {
      const md = modelAl('yengec');
      if (md) {   // v12.89 Blender modeli: kiskaclar ve bacaklar ayni hareketle
        grp.add(md); E.kol = []; E.bac = [];
        for (const [ad, s] of [['kol_R', 1], ['kol_L', -1]]) { const k = md.getObjectByName(ad); if (k) E.kol.push([k, s]); }
        for (const yn of ['R', 'L']) for (let i = 0; i < 3; i++) { const b = md.getObjectByName('bacak_' + yn + i); if (b) E.bac.push([b, i]); }
        grp.scale.setScalar(1.6); kutu(body, 2.4, 1.5, 0.6, 0, 0.45); if (C2) { E.gol = golge(); E.gol.scale.set(3.6, 2.3, 1); grp.add(E.gol); } E.ax = Math.max(1.5, o.R * 0.7); E.w = (0.8 + 0.4 * o.d) * o.hiz; E.y0 = 1.2;
        return;
      }
      const r = mat('#ff5a3c', 'top'), a = mat('#ffd2b0', 'top'), z = mat('#1b2040', 'top'), b = mat('#fff6e8', 'top');
      const gv = ekle(grp, kure(0.9), r, 0, 0, 0); gv.scale.set(1.35, 0.72, 0.9); for (const s of [1, -1]) { ekle(grp, kure(0.2), b, s * 0.38, 0.72, 0.35); ekle(grp, kure(0.1), z, s * 0.38, 0.74, 0.52); ekle(grp, geo('sap', () => new THREE.CylinderGeometry(0.07, 0.07, 0.5, 8)), r, s * 0.38, 0.5, 0.3);
        for (let i = 0; i < 3; i++) { const l = ekle(grp, geo('bacak', () => new THREE.CylinderGeometry(0.08, 0.06, 0.9, 8)), r, s * (1.05 + i * 0.12), -0.45, 0.25 - i * 0.28, 0, 0, s * 0.8); l.userData.b = i; }
        const k = new THREE.Group(); k.position.set(s * 1.25, 0.35, 0.2); grp.add(k); ekle(k, geo('kol', () => new THREE.CylinderGeometry(0.12, 0.12, 0.8, 8)), r, 0, 0.4, 0, 0, 0, -s * 0.4); const kk = ekle(k, kure(0.42), r, s * 0.32, 0.95, 0); kk.scale.set(0.8, 1.15, 0.6); ekle(k, kure(0.1), a, s * 0.32, 1.42, 0.18); (E.kol = E.kol || []).push([k, s]); }
      ekle(grp, geo('agiz', () => new THREE.TorusGeometry(0.22, 0.06, 8, 16, Math.PI)), z, 0, 0.1, 0.78, 0, 0, Math.PI);
      grp.scale.setScalar(1.6); kutu(body, 2.4, 1.5, 0.6, 0, 0.45); if (C2) { E.gol = golge(); E.gol.scale.set(3.4, 2.2, 1); grp.add(E.gol); } E.ax = Math.max(1.5, o.R * 0.7); E.w = (0.8 + 0.4 * o.d) * o.hiz; E.y0 = 1.2;
    },
    donerkapi(E, grp, body, o) {
      if (C2) return kapi3(E, grp, body, o);
      const h = E.h = Math.max(3.4, Math.min(5.2, o.TOPY * 0.7)), w = Math.max(1.9, Math.min(2.6, o.R * 0.38)), ah = mat('#fb9a2e', 'tahta'), ko = mat('#b9692a', 'tahta'), al = mat('#ffc41c', 'kutu'), tb = mat('#0f9fb4', 'kutu');
      E.don = new THREE.Group(); grp.add(E.don); ekle(E.don, geo('mil', () => new THREE.CylinderGeometry(0.16, 0.16, h + 0.6, 14)), al, 0, 0, 0);
      for (let i = 0; i < 4; i++) { const k = new THREE.Group(); k.rotation.y = i * Math.PI / 2; E.don.add(k); ekle(k, new THREE.BoxGeometry(w, h, 0.16), i % 2 ? ah : tb, w / 2 + 0.12, 0, 0); ekle(k, new THREE.BoxGeometry(0.14, h + 0.1, 0.22), ko, w + 0.1, 0, 0); for (const y of [-h / 3, h / 3]) ekle(k, new THREE.BoxGeometry(w, 0.12, 0.2), ko, w / 2 + 0.12, y, 0); }
      ekle(grp, new THREE.BoxGeometry(0.5, 0.25, 0.5), al, 0, h / 2 + 0.4, 0);
      const q = new CANNON.Quaternion(); for (const a of [0, Math.PI / 2]) { q.setFromAxisAngle(new CANNON.Vec3(0, 1, 0), a); body.addShape(new CANNON.Box(new CANNON.Vec3(w + 0.15, h / 2, 0.1)), new CANNON.Vec3(0, 0, 0), q.clone()); }
      E.w = (0.9 + 0.5 * o.d) * o.hiz; E.y0 = Math.max(h / 2 + 0.3, o.yc);
    },
    martilar(E, grp, body, o) {
      const b = mat('#fff6e8', 'top'), g = mat('#97a0b6', 'top'), t = mat('#ff9a1c', 'top'), z = mat('#1b2040', 'top'); E.m = [];
      for (let i = 0; i < 3; i++) { const m = new THREE.Group(); m.scale.setScalar(1.8); grp.add(m); const gv = ekle(m, kure(0.45), b, 0, 0, 0); gv.scale.set(1.5, 0.8, 0.8); ekle(m, kure(0.3), b, 0.62, 0.22, 0); ekle(m, kure(0.06), z, 0.78, 0.3, 0.2); ekle(m, geo('mgaga', () => new THREE.ConeGeometry(0.09, 0.36, 8)), t, 0.98, 0.18, 0, 0, 0, -1.6);
        const kn = []; for (const s of [1, -1]) { const k = new THREE.Group(); k.position.set(0, 0.15, s * 0.2); m.add(k); const a = ekle(k, kure(0.5), g, -0.1, 0, s * 0.55); a.scale.set(0.55, 0.08, 1.2); kn.push([k, s]); }
        const bb = i === 0 ? body : govde(E, body); kutu(bb, 1.5, 0.75, 0.4, 0, 0); E.m.push({ g: m, b: bb, kn, y: o.yc - 1.6 + i * Math.max(1.4, o.TOPY * 0.2), f: i * 2.1, s: i % 2 ? -1 : 1 }); }
      E.ax = Math.max(2.4, o.R * 0.9); E.w = (0.7 + 0.35 * o.d) * o.hiz;
    },
    fici3(E, grp, body, o) {
      E.f = []; const f = SEK.TUR.ksFiciK && SEK.TUR.ksFiciK.yap && SEK.TUR.ksFiciK.yap(), dx = Math.max(1.9, o.R * 0.55), yay = mat('#8ea0d8', 'kutu'), tb = mat('#0f9fb4', 'kutu');
      [-1, 0, 1].forEach((k, i) => { const g = new THREE.Group(); grp.add(g); f && f.geo ? ekle(g, f.geo, f.mat, 0, 0, 0).scale.setScalar(1.1) : ekle(g, geo('yf', () => new THREE.CylinderGeometry(0.7, 0.7, 1.5, 24)), tb, 0, 0, 0);
        const b = i === 0 ? body : govde(E, body); kutu(b, 0.82, 0.85, 0.4, 0, 0); E.f.push({ g, b, x: k * dx, fz: i * 2.1 }); });
      E.alt = Math.max(0.9, o.yc - 1.6); E.a = Math.max(2.2, Math.min(4.6, o.TOPY * 0.6)); E.w = (1.5 + 0.5 * o.d) * o.hiz;
    } };
  function konum(b, x, y, z, th, vx, vy, wz) { b.position.set(x, y, z); b.quaternion.setFromAxisAngle(QZ, th || 0); b.velocity.set(vx || 0, vy || 0, 0); b.angularVelocity.set(0, 0, wz || 0); b.aabbNeedsUpdate = true; }
  const QZ = new CANNON.Vec3(0, 0, 1), QY = new CANNON.Vec3(0, 1, 0);
  const H = {
    cark(E, t) { const th = -E.w * t * E.ters; konum(E.body, E.x0, E.y0, E.z0, th, 0, 0, -E.w * E.ters); E.grp.position.set(E.x0, E.y0, E.z0); E.grp.rotation.set(0, 0, th); },
    ahtapot(E, t) { E.grp.position.set(E.x0, 0, E.z0); [[E.body, E.g1, -1, 0], [E.ekB[0], E.g2, 1, 2.4]].forEach(([b, g, s, f]) => { const in_ = Math.max(0, Math.sin(E.w * t + f)) ** 0.8, y = E.alt - E.H * 0.82 * (1 - in_), th = 0.22 * Math.sin(E.w * 1.7 * t + f) * s, x = s * E.x1; g.position.set(x, y, 0); g.rotation.z = th; konum(b, E.x0 + x, y, E.z0, th); }); },
    papagan(E, t) { const a = E.w * t, x = E.ax * Math.sin(a), y = E.y0 + E.ay * Math.sin(2 * a), vx = E.ax * E.w * Math.cos(a), vy = 2 * E.ay * E.w * Math.cos(2 * a); konum(E.body, E.x0 + x, y, E.z0, 0, vx, vy); E.grp.position.set(E.x0 + x, y, E.z0); const k = E.kus; k.rotation.y = vx >= 0 ? -0.25 : Math.PI + 0.25; k.rotation.z = Math.max(-0.35, Math.min(0.35, vy * 0.09)) * (vx >= 0 ? 1 : -1) * (vx >= 0 ? 1 : 1); for (const w of k.userData.kan) w.rotation.x = -w.userData.z * (0.35 + 0.75 * Math.sin(t * 13)); },
    gulle(E, t) { const th = E.w * t * E.ters; konum(E.body, E.x0, E.y0, E.z0, th, 0, 0, E.w * E.ters); E.grp.position.set(E.x0, E.y0, E.z0); E.grp.rotation.set(0, 0, th); },
    balon(E, t) { if (E.bitti != null) { const k = t - E.bitti; E.grp.position.y = E.yb - 12 * k * k; E.grp.rotation.z = k * 1.5; if (k > 1.2) E.grp.visible = false; return; } const x = E.x0 + E.a * Math.sin(E.w * t), y = E.y0 + 0.35 * Math.sin(t * 1.9), th = 0.1 * Math.sin(E.w * t + 1.2); konum(E.body, x, y, E.z0, th, E.a * E.w * Math.cos(E.w * t)); E.grp.position.set(x, y, E.z0); E.grp.rotation.set(0, 0, th); E.yb = y; },
    yengec(E, t) { const x = E.x0 + E.ax * Math.sin(E.w * t), vx = E.ax * E.w * Math.cos(E.w * t), y = E.y0 + Math.abs(Math.sin(t * 6)) * 0.08; konum(E.body, x, y, E.z0, 0, vx); E.grp.position.set(x, y, E.z0); E.grp.rotation.z = Math.sin(t * 6) * 0.04;
      if (E.gol) { const fy = floorAt ? floorAt(x, E.z0) : 0; E.gol.position.set(0, (fy + 0.04 - y) / 1.6, 0.05); }
      for (const [k, s] of E.kol) k.rotation.z = s * (0.25 + 0.35 * Math.sin(t * 3.1 + s)); if (E.bac) { for (const [b, i] of E.bac) b.rotation.x = Math.sin(t * 12 + i * 2) * 0.35; return; } E.grp.children.forEach((c) => { if (c.userData.b != null) c.rotation.x = Math.sin(t * 12 + c.userData.b * 2) * 0.35; }); },
    donerkapi(E, t) { const a = E.w * t * E.ters; E.don.rotation.y = a; E.grp.position.set(E.x0, E.y0, E.z0); E.body.position.set(E.x0, E.y0, E.z0); E.body.quaternion.setFromAxisAngle(QY, a); E.body.angularVelocity.set(0, E.w * E.ters, 0); E.body.velocity.set(0, 0, 0); E.body.aabbNeedsUpdate = true; },
    martilar(E, t) { E.grp.position.set(0, 0, E.z0); for (const q of E.m) { const k = Math.sin(E.w * t + q.f) * q.s, x = E.x0 + E.ax * k, vx = E.ax * E.w * Math.cos(E.w * t + q.f) * q.s, y = q.y + 0.25 * Math.sin(t * 2.3 + q.f);
      q.g.position.set(x, y, 0); q.g.rotation.y = vx >= 0 ? 0 : Math.PI; for (const [w, s] of q.kn) w.rotation.x = -s * (0.2 + 0.7 * Math.sin(t * 10 + q.f)); konum(q.b, x, y, E.z0, 0, vx); } },
    fici3(E, t) { E.grp.position.set(E.x0, 0, E.z0); for (const q of E.f) { const s = Math.abs(Math.sin(E.w * t * 0.5 + q.fz)), y = E.alt + E.a * s, ez = 1 - 0.16 * Math.max(0, 1 - s * 5); q.g.position.set(q.x, y, 0); q.g.scale.set(1 / Math.sqrt(ez), ez, 1 / Math.sqrt(ez)); q.g.rotation.z = Math.sin(E.w * t * 0.5 + q.fz) * 0.15; konum(q.b, E.x0 + q.x, y, E.z0, 0, 0, E.a * E.w * 0.5 * Math.cos(E.w * t * 0.5 + q.fz)); } } };
  return { var: (t) => ENG4 && !!K[t], kur(E, grp, body, o) { E.k4 = 1; K[E.t](E, grp, body, o); }, kare(E, t) { E.sonT = t; H[E.t](E, t); },
    // balon: top balona degerse patlar, engel kalkar (fici duser)
    carp(E, y) { if (E.t !== 'balon' || E.bitti != null || y < E.body.position.y + 0.5) return false; E.bitti = E.sonT || 0; E.bl.visible = false; E.body.collisionFilterMask = 0; E.body.collisionFilterGroup = 0; patla(E.body.position.x, E.body.position.y + 1.75, E.body.position.z); return true; } };
}
