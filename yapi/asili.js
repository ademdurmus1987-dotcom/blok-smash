// v12.85 (Adem 1 Ara 2026): ASILI / SALLANAN BOLUM. Platform yok; PBR bloklar ekranin ustunden sarkan orgu korsan halatlarinin
// ucundaki pirinc halkadan asili durur ve her biri kendi halat boyuna gore dogal bir sarkac salinimi yapar (farkli faz).
// - Fizik: her blok cannon'da dinamik govde; halat ustteki sabit (sekilsiz) capa govdesine PointToPoint ile bagli rijit cubuk (sarkac).
//   Salinim enerjisi hedef genlikte tutulur (durmaz); vurulunca buyuk sallanir, sonra yavasca hedef genlige iner.
// - Top / roket / bomba / TNT sert vurursa blok kancadan kurtulur (dusup ekrandan cikinca sayilir); kirilan blok normal kirilir.
// - HALAT HIC YOK OLMAZ: bos halat + halka carpmanin etkisiyle daha hizli sallanir, sonra yavaslar ve kucuk bir salinimla asili kalir.
//   Halatlarin hic fizik govdesi yok (toplar ve diger bloklar icinden gecer; aimAt yalniz bloklari secer).
// - Test: ?asili=1 (V dizilimi), ?asili=2 (dalga), ?asili=3 (basamak, iki sira). Oyundaki her bolum bu test bolumuyle acilir, kayit yapilmaz.
// v12.86 (Adem: 'ekran bos gorunuyor'): KALABALIK 3B dizilim; v12.88 (Adem: 'cisim sayisini arttiralim', 'halat boylari kisadan uzuna'):
// 24-26 blok, Z'de 4 katman (z = +1.95, +0.65, -0.65, -1.95 blok; on katman en alcak, arkaya gittikce ~1.4 blok yukari), katmanlar yarim aralik kaymis.
// Her sekil soldan saga egik (EGIM): solda bloklar yukarida (halat kisa), saga dogru asagida (halat uzun) -> halatlar kisadan uzuna.
// Sutun araligi 1.25 blok; her (x, z) sutununda tek blok (halat ustten iner). s: yana salinim (birim).
// v12.88: halatlar topa fiziksel engel: ondeki blogun halati arkadaki blogu korur (once on sira temizlenir, halati yukari cekilir, yol acilir).
const C7 = [-3.75, -2.5, -1.25, 0, 1.25, 2.5, 3.75], C6 = [-3.125, -1.875, -0.625, 0.625, 1.875, 3.125];
const KZ = [1.95, 0.65, -0.65, -1.95], EGIM = 0.3;
const sira = (z, L, yf, s) => L.map(([x, t], n) => ({ x, z, t, y: yf(x, n) - EGIM * x, s: s || 0.18 }));
const kat = (n, sutun, turler, yf) => sira(KZ[n], sutun.map((x, i) => [x, turler[i]]), (x) => yf(x, n));
export const ASILI_TEST = {
  1: { ad: '3D Avize', top: 23, ip: (() => { const y = (x, n) => 1.2 + n * 1.4 + 0.42 * Math.abs(x);   // her katman U (ortasi en alcak); 2 TNT
    return [...kat(0, C7, ['ksBuz', 'ksSandik', 'oyK', 'ksTNT', 'oyK', 'ksSandik', 'ksBuz'], y),
      ...kat(1, C6, ['ksSiseY', 'ksFici', 'ksSandikK', 'ksSandikK', 'ksFici', 'ksSiseY'], y),
      ...kat(2, C7, ['ksTas', 'ksSiseM', 'ksSandikM', 'ksTNT', 'ksSandikM', 'ksSiseM', 'ksTas'], y),
      ...kat(3, [-2.5, C6[2], C6[3], 2.5], ['uz2M', 'ksBuz', 'ksBuz', 'uz2M'], y)]; })() },
  2: { ad: 'Çift Dalga', top: 22, ip: (() => { const y = (x, n) => 1.5 + n * 1.4 + 0.75 * Math.sin(x * 0.8 + n * Math.PI);   // komsu katmanlar ters fazli dalga; dikey direkler; 3 TNT
    return [...kat(0, C7, ['oyK', 'ksSandik', 'ksDirek', 'oyY', 'ksDirek', 'ksSandik', 'oyK'], y),
      ...kat(1, C6, ['ksFici', 'ksBuz', 'ksTNT', 'ksSiseY', 'ksBuz', 'ksFiciK'], y),
      ...kat(2, C7, ['ksSandikM', 'ksTas', 'oyM', 'ksSiseB', 'oyM', 'ksTas', 'ksSandikM'], y),
      ...kat(3, C6, ['ksBuz', 'ksSandik', 'ksTNT', 'ksTNT', 'ksSandik', 'ksBuz'], y)]; })() },
  3: { ad: 'Patlayıcı Salkım', top: 23, ip: (() => { const y = (x, n) => 1.1 + n * 1.4 + 0.2 * x * x;   // uzum salkimi: orta en uzun; 3 TNT salkimin icinde
    return [...kat(0, C7, ['ksBuz', 'ksSandik', 'oyM', 'ksTNT', 'oyM', 'ksSandik', 'ksBuz'], y),
      ...kat(1, C6, ['ksFici', 'ksSiseB', 'ksSandikK', 'ksSandikK', 'ksSiseB', 'ksFici'], y),
      ...kat(2, [-3.125, C7[2], C7[3], C7[4], 3.125], ['uz2Y', 'ksTNT', 'ksSandikM', 'ksTNT', 'uz2Y'], y),
      ...kat(3, C6, ['ksTas', 'ksBuz', 'oyK', 'oyK', 'ksBuz', 'ksTas'], y)]; })() },
};

export function asiliKur({ THREE, CANNON, world, scene, S, ENV, G, mergeGeometries, balls, BR, temasFx, cekFx }) {
  // v12.88 (Adem): vurulan / dusen blogun halati yukari hizla cekilip kaybolur (eski: sahnede kalip sallanir, ?halat=kal).
  // Top halata FIZIKSEL carpar: sekip yon degistirir, icinden gecmez (eski: top etkilenmez, ?ipfiz=0).
  const KAL = /[?&]halat=kal/.test(location.search), IPFIZ = !/[?&]ipfiz=0/.test(location.search), CEK = 0.45;
  const DK = {}, doku = (ad, k) => DK[ad + k] || (DK[ad + k] = (() => { const t = new THREE.TextureLoader().load('doku/pbr/' + ad + '_' + k + '.jpg?v=1');
    t.colorSpace = k === 'renk' ? THREE.SRGBColorSpace : THREE.NoColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; })());
  // plat5 ile ayni PBR kurali: BaseColor sRGB, Normal / ORM dogrusal; yansima 0.2-0.45
  const pbr = (ad, renk, opt) => { const o = doku(ad, 'orm'); return new THREE.MeshStandardMaterial(Object.assign({ color: renk, map: doku(ad, 'renk'), normalMap: doku(ad, 'normal'), aoMap: o, roughnessMap: o, roughness: 1, metalness: 0, envMap: ENV || null, envMapIntensity: 0.34 }, opt || {})); };
  const MAT = {
    halat: pbr('halat', '#e9cf9b', { envMapIntensity: 0.2 }),
    sargi: pbr('halat', '#8a5a2e', { envMapIntensity: 0.2 }),   // halat ucundaki koyu sargi
    pirinc: (() => { const o = doku('pirinc', 'orm'); return pbr('pirinc', '#f3c66a', { metalnessMap: o, metalness: 1, envMapIntensity: 0.45 }); })(),
    demir: (() => { const o = doku('demir', 'orm'); return pbr('demir', '#c9ced6', { metalnessMap: o, metalness: 1, envMapIntensity: 0.42 }); })(),
  };
  // v12.87 ESNEK HALAT: top degince halatta kisa bir kivrilma + iki yana yayilan yaylanma dalgasi (vertex shader; fizik yok).
  // Kopya basina aD = (genlik, baslangic zamani, temas noktasi 0..1 capadan uca, yatay yon acisi). Uclar (capa ve halka) sabit kalir: sin(pi u).
  const UZ = { value: 0 };
  MAT.halat.onBeforeCompile = (sh) => {
    sh.uniforms.uZaman = UZ;
    sh.vertexShader = 'attribute float aU;\nattribute vec4 aD;\nuniform float uZaman;\n' + sh.vertexShader.replace('#include <begin_vertex>', `#include <begin_vertex>
      { float yas = uZaman - aD.y;
        if (yas >= 0.0 && yas < 1.6) {
          float du = aU - aD.z, cep = abs(du) - yas * 1.3;
          float kink = exp(-yas * 6.0) * exp(-du * du * 60.0);
          float dalga = 0.7 * exp(-yas * 2.6) * exp(-cep * cep * 160.0) * sin(yas * 34.0);
          float d = aD.x * (kink + dalga) * sin(3.14159 * aU);
          transformed.x += cos(aD.w) * d; transformed.z += sin(aD.w) * d; } }`);
  };
  MAT.halat.customProgramCacheKey = () => 'asiliHalat1';
  const GH = G || 38;   // yercekimi (oyun: AGIR -38)
  // ---- olculer ----
  const RR = 0.064, RI = 0.06;   // burgu yaricapi, iplik yaricapi (halat kalinligi ~0.25; blok 1.55: oyun kamerasinda ~5 px okunur)
  const GOZ_R = 0.1, GOZ_T = 0.034, HALKA_R = 0.16, HALKA_T = 0.04;
  const UST = 0.06 + GOZ_R * 2 + HALKA_R * 2 - 0.05;   // blok ust yuzunden halat ucuna (goz civatasi + halka)
  // 3 iplikli burgulu halat: (0,0,0)'dan (0,-L,0)'a; uv halat dokusunu 0.32'de bir tekrarlar (plat5 halati gibi)
  function halatGeo(L) {
    const tur = Math.max(2, Math.round(L / 0.45)), n = tur * 4, sg = 3, pos = [], nor = [], uv = [], au = [], idx = [];   // performans: 4 halka / tur, 3 kenarli iplik (yumusak normalle yuvarlak gorunur; halat basina ~3 bin ucgen)
    for (let k = 0; k < 3; k++) {
      const b0 = pos.length / 3;
      for (let i = 0; i <= n; i++) {
        const s = i / n * L, b = s / L * tur * 6.2832 + k * 2.0944, cx = RR * Math.cos(b), cz = RR * Math.sin(b);
        for (let j = 0; j <= sg; j++) { const u = j / sg * 6.2832, ux = Math.cos(u + b), uz = Math.sin(u + b);
          pos.push(cx + ux * RI, -s, cz + uz * RI); nor.push(ux, 0, uz); uv.push(s / 0.32, j / sg); au.push(s / L); }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < sg; j++) { const a = b0 + i * (sg + 1) + j, b = b0 + (i + 1) * (sg + 1) + j, c = b0 + (i + 1) * (sg + 1) + j + 1, d = b0 + i * (sg + 1) + j + 1; idx.push(a, b, d, b, c, d); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setAttribute('aU', new THREE.Float32BufferAttribute(au, 1)); g.setIndex(idx); g.computeBoundingSphere(); return g;
  }
  // v12.86 PERFORMANS: 20+ halatta her parca ayri cizim cagrisi olunca (halat basina 7) telefon zorlanir. Simdi hepsi InstancedMesh:
  // halatlar uzunluk kovalarina gore (kova boyu x1.12 adim, olcek farki en cok %6: burgu adimi gozle ayni), uc (sargi + halka) ve goz civatasi tek geometri.
  // Toplam ~8-10 cizim cagrisi (eski: halat basina 7). Kopya basina matris her karede yazilir; gizli olan sifir olcekli.
  const T = (g, y, ry) => { const q = g.clone(); if (ry) q.rotateY(ry); q.translate(0, y, 0); return q; };
  const birles = (L) => { const m = mergeGeometries(L.map((g) => { const q = g.index ? g.toNonIndexed() : g; for (const k of Object.keys(q.attributes)) if (!['position', 'normal', 'uv'].includes(k)) q.deleteAttribute(k); return q; }), false); m.computeBoundingSphere(); return m; };
  // uc: yerel (0,0,0) halatin alt ucu; sargi ustte, metal bilezik, halka (gozun icinden gecer, ona dik)
  const UCGEO = birles([T(new THREE.CylinderGeometry(RR + RI + 0.03, RR + RI + 0.03, 0.05, 14), 0.01), T(new THREE.TorusGeometry(HALKA_R, HALKA_T, 10, 28), -HALKA_R + 0.02, Math.PI / 2)]);
  const SARGEO = T(new THREE.CylinderGeometry(RR + RI + 0.016, RR + RI + 0.016, 0.11, 14), 0.07);
  // goz civatasi: yerel (0,0,0) blogun ust yuzu; taban + sap + goz (goz XY duzleminde, kameraya bakar)
  const GOZGEO = birles([T(new THREE.CylinderGeometry(0.11, 0.13, 0.035, 16), 0.017), T(new THREE.CylinderGeometry(0.03, 0.03, 0.08, 10), 0.06), T(new THREE.TorusGeometry(GOZ_R, GOZ_T, 8, 22), 0.1 + GOZ_R)]);
  let IM = [];   // bu bolumun InstancedMesh'leri
  const im = (geo, mat, n, ozGeo) => { const m = new THREE.InstancedMesh(geo, mat, Math.max(1, n)); m.frustumCulled = false; m.castShadow = false; m.receiveShadow = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); m.userData.oz = ozGeo; scene.add(m); IM.push(m); return m; };
  const H = [];   // asili kayitlari
  const DOWN = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3(), V2 = new THREE.Vector3(), QT = new THREE.Quaternion(), BIR = new THREE.Vector3(1, 1, 1), SC = new THREE.Vector3(), M4 = new THREE.Matrix4(), M5 = new THREE.Matrix4(), SIFIR = new THREE.Matrix4().makeScale(0, 0, 0);
  const ESIK = { top: 7, sert: 13, hiz: 8.5 };   // kancadan kurtulma: top darbe hizi (sert blok: celik/tas), herhangi bir nedenle blok hizi
  // c: oyunun kup kaydi, d: {A (derece), s (yana genlik), faz}, capaY: halatlarin tavan yuksekligi (ekran ustunun hemen disi)
  function as(c, d, capaY, n) {
    const h = c.h || S, b = c.body, p0 = b.position, metal = /^ksTas/.test(c.col || '');
    const ax = p0.x, az = p0.z, L = capaY - (p0.y + h / 2 + UST), Lc = L + UST + h / 2;   // halat boyu; capadan blok merkezine
    const capa = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC }); capa.position.set(ax, capaY, az); capa.collisionResponse = false; capa.collisionFilterGroup = 0; capa.collisionFilterMask = 0; world.addBody(capa);
    const con = new CANNON.PointToPointConstraint(b, new CANNON.Vec3(0, Lc, 0), capa, new CANNON.Vec3(0, 0, 0), 1e6); world.addConstraint(con);
    b.allowSleep = false; b.wakeUp(); b.linearDamping = 0.02; b.angularDamping = 0.25;
    const A = Math.min(((d.A || 6) * Math.PI) / 180, (d.s || 0.3) / Lc), w = Math.sqrt(GH / Lc),   // genlik: aci ama yana en cok s birim (uzun halat yavas ve dar salinir, komsuya degmez)
      fz = d.faz != null ? d.faz : (n * 2.399) % 6.283;   // altin aci: komsular farkli fazda
    const tx = A * Math.sin(fz), tz = A * 0.3 * Math.sin(fz * 1.7 + 1), wx = A * w * Math.cos(fz), wz = A * 0.3 * w * Math.cos(fz * 1.7 + 1);
    V.set(Math.tan(tx), -1, Math.tan(tz)).normalize(); QT.setFromUnitVectors(DOWN, V);
    b.position.set(ax + V.x * Lc, capaY + V.y * Lc, az + V.z * Lc); b.quaternion.set(QT.x, QT.y, QT.z, QT.w);
    b.angularVelocity.set(-wz, 0, wx); const r = new CANNON.Vec3(V.x * Lc, V.y * Lc, V.z * Lc); b.angularVelocity.cross(r, b.velocity);
    const k = { c, capa, con, L, Lc, A, E0: GH * Lc * (1 - Math.cos(A)), ax, az, capaY, bos: false, tx: 0, tz: 0, wx: 0, wz: 0, vur: null, metal, h, gor: true };
    b.addEventListener('collide', (e) => {
      if (k.bos || e.body.collisionFilterGroup !== 2) return;
      const vn = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (vn > (metal ? ESIK.sert : ESIK.top)) k.kop = true;
      k.vur = { x: e.body.velocity.x, z: e.body.velocity.z };
    });
    c.asili = k; c.sallan = true; H.push(k); return k;
  }
  // butun halatlar eklendikten sonra: kova geometrileri ve kopya dizileri
  function bitir() {
    const Lmin = Math.min(...H.map((k) => k.L)), kova = {};
    for (const k of H) { const b = Math.max(0, Math.round(Math.log(k.L / Lmin) / Math.log(1.12))); (kova[b] = kova[b] || []).push(k); }
    for (const b in kova) { const Lb = Lmin * Math.pow(1.12, +b), g = halatGeo(Lb), aD = new THREE.InstancedBufferAttribute(new Float32Array(kova[b].length * 4).fill(-99), 4); aD.setUsage(THREE.DynamicDrawUsage); g.setAttribute('aD', aD); const m = im(g, MAT.halat, kova[b].length, true); kova[b].forEach((k, i) => { k.ipM = m; k.ipI = i; k.Lb0 = Lb; }); }
    const pir = H.filter((k) => !k.metal), dem = H.filter((k) => k.metal);
    const sar = im(SARGEO, MAT.sargi, H.length); H.forEach((k, i) => { k.sarI = i; }); k0.sar = sar;
    for (const [L, mat] of [[pir, MAT.pirinc], [dem, MAT.demir]]) { if (!L.length) continue; const u = im(UCGEO, mat, L.length), gz = im(GOZGEO, mat, L.length); L.forEach((k, i) => { k.ucM = u; k.gzM = gz; k.mI = i; }); }
    kare(0);
  }
  const k0 = {};
  // kancadan kurtul: kisit ve capa kalkar; bos halat kendi sarkacina gecer (once daha hizli, sonra yavaslar)
  function birak(k) {
    if (k.bos) return; k.bos = true; world.removeConstraint(k.con); world.removeBody(k.capa);
    const c = k.c, b = c.body; c.sallan = false; c.asili = null;
    if (!c.out) { b.allowSleep = true; b.linearDamping = 0.09; b.angularDamping = 0.32; }
    V.copy(b.position).sub(V2.set(k.ax, k.capaY, k.az)); const dy = Math.max(0.2, -V.y);
    k.tx = Math.atan2(V.x, dy); k.tz = Math.atan2(V.z, dy);
    k.wx = (b.velocity.x * Math.cos(k.tx)) / k.Lc; k.wz = (b.velocity.z * Math.cos(k.tz)) / k.Lc;
    const vx = k.vur ? k.vur.x : b.velocity.x, vz = k.vur ? k.vur.z : b.velocity.z, sg = (v) => (v >= 0 ? 1 : -1);
    k.Lb = k.L + UST * 0.5; k.son = 0;   // bos halatin sarkac boyu (halka ucta)
    // bos halat hafif: carpmanin yonunde daha hizli sallanir. Ucun hizi birim/sn cinsinden (uzun halatta aci kucuk); genlik yana en cok ~1.4 birim
    k.wx = k.wx * 1.3 + (sg(vx || (Math.random() - 0.5)) * (2.4 + Math.min(1.6, Math.abs(vx) * 0.05))) / k.Lb;
    k.wz = k.wz * 1.3 + (sg(vz || -1) * (1.4 + Math.min(1.2, Math.abs(vz) * 0.03))) / k.Lb;
    const wm = Math.sqrt(2 * (GH / k.Lb) * (1 - Math.cos(Math.min(0.5, 1.4 / k.Lb))));
    k.wx = Math.max(-wm, Math.min(wm, k.wx)); k.wz = Math.max(-wm * 0.7, Math.min(wm * 0.7, k.wz));
    k.Amin = Math.min(AMIN, 0.22 / k.Lb);
    if (!KAL) { k.cek = 0; if (cekFx) cekFx(V.set(k.ax, b.position.y, k.az)); }   // yukari cekilme baslar
  }
  const AMIN = (1.4 * Math.PI) / 180;
  // halat kopyasi: capa P, yon QT, boy L (0: gizli). Uc parcasi halatin alt ucunda, olceksiz
  function halatYaz(k, L) {
    if (!k.ipM) return;
    if (L < 0.05) { k.Lcur = 0; k.ipM.setMatrixAt(k.ipI, SIFIR); k0.sar.setMatrixAt(k.sarI, SIFIR); k.ucM.setMatrixAt(k.mI, SIFIR); return; }
    V2.set(k.ax, k.capaY, k.az); k.ipM.setMatrixAt(k.ipI, M4.compose(V2, QT, SC.set(1, L / k.Lb0, 1)));
    V.set(0, -L, 0).applyQuaternion(QT).add(V2); k.Lcur = L; k.ex = V.x; k.ey = V.y; k.ez = V.z; M4.compose(V, QT, BIR); k0.sar.setMatrixAt(k.sarI, M4); k.ucM.setMatrixAt(k.mI, M4);
  }
  function gozYaz(k) {   // blogun ust yuzunde (blok kuculurken / duserken onunla); blok sahneden kalkinca gizli
    if (!k.gzM) return; const m = k.c.mesh;
    if (k.c.out || !m.parent || !m.visible) { k.gzM.setMatrixAt(k.mI, SIFIR); return; }
    M4.compose(m.position, m.quaternion, m.scale).multiply(M5.makeTranslation(0, k.h / 2, 0)); k.gzM.setMatrixAt(k.mI, M4);
  }
  let ZAMAN = 0;
  function kare(dt) {
    if (!H.length) return; dt = Math.min(dt, 0.05); ZAMAN += dt; UZ.value = ZAMAN;
    for (const k of H) {
      const c = k.c;
      if (!k.bos) {
        if (c.gone || c.out || k.kop || c.body.velocity.lengthSquared() > ESIK.hiz * ESIK.hiz) birak(k);
        else if (dt > 0) {   // salinim enerjisi hedefte kalsin (durmaz); vuruldugunda fazlasi yavasca soner
          const b = c.body, rx = b.position.x - k.ax, ry = b.position.y - k.capaY, rz = b.position.z - k.az, r = Math.hypot(rx, ry, rz) || 1;
          const E = 0.5 * b.velocity.lengthSquared() + GH * k.Lc * (1 + ry / r), f = E < k.E0 ? 1 + Math.min(1, (k.E0 - E) / k.E0) * dt * 0.9 : 1 - dt * 0.45;
          if (b.velocity.lengthSquared() < 0.002 && E < k.E0 * 0.2) b.velocity.x += 0.006 * dt * 60;
          b.velocity.scale(f, b.velocity); b.angularVelocity.scale(f, b.angularVelocity);
          b.angularVelocity.y *= 1 - Math.min(1, dt * 2);   // halat ekseninde donme cabuk soner (goz halkaya donuk kalir)
        }
      }
      gozYaz(k);
      if (k.cek != null) {   // yukari cekilme: boy CEK sn'de hizlanarak (q^2) sifira iner, aci da duzelir; halka ucta yukari gider. Sonra gizli
        if (k.gitti) continue; k.cek += dt; const q = Math.min(1, k.cek / CEK), Lr = k.L * (1 - q * q);
        k.tx *= 1 - Math.min(1, dt * 6); k.tz *= 1 - Math.min(1, dt * 6);
        V.set(Math.tan(k.tx), -1, Math.tan(k.tz)).normalize(); QT.setFromUnitVectors(DOWN, V); halatYaz(k, q >= 1 ? 0 : Lr); if (q >= 1) k.gitti = true;
        continue;
      }
      if (k.bos) {   // bos halat: analitik sarkac (fizik govdesi yok); enerji Amin genligine inene kadar soner, sonra hafif salinimla asili kalir
        const w2 = GH / k.Lb; k.son += dt;
        for (const ek of ['x', 'z']) {
          const t = ek === 'x' ? k.tx : k.tz, w = ek === 'x' ? k.wx : k.wz, E = 0.5 * w * w + w2 * (1 - Math.cos(t)), E0 = w2 * (1 - Math.cos(ek === 'x' ? k.Amin : k.Amin * 0.4));
          const cs = E > E0 ? (k.son < 1.2 ? 0.35 : 0.75) : -0.25, nw = w + (-w2 * Math.sin(t) - cs * w) * dt, nt = t + nw * dt;
          if (ek === 'x') { k.wx = nw; k.tx = Math.max(-1.2, Math.min(1.2, nt)); } else { k.wz = nw; k.tz = Math.max(-1.2, Math.min(1.2, nt)); }
        }
        V.set(Math.tan(k.tx), -1, Math.tan(k.tz)).normalize(); QT.setFromUnitVectors(DOWN, V); halatYaz(k, k.L);
        continue;
      }
      // dolu halat: capadan blogun halka noktasina (acilis inisinde blok yukaridaysa halat kisalir / gizlenir)
      const m = c.mesh; V2.set(0, k.h / 2 + UST, 0).applyQuaternion(m.quaternion).add(m.position);
      V.copy(V2).sub(V2.set(k.ax, k.capaY, k.az)); const L = -V.y > 0.05 ? V.length() : 0;
      if (L >= 0.05) { V.multiplyScalar(1 / L); QT.setFromUnitVectors(DOWN, V); }
      halatYaz(k, Math.min(L, k.L * 1.5));
    }
    if (balls && balls.length && dt > 0) temasBak();
    for (const m of IM) m.instanceMatrix.needsUpdate = true;
  }
  // ---- v12.87 top - halat temasi: yalniz matematik (fizik govdesi yok, top hic etkilenmez) ----
  // Top bir karede ~1.6 birim ilerler: tek nokta kontrolu ipi atlar. Topun bu karedeki yolu (onceki -> simdiki konum) ile halat dogrusu
  // arasindaki en kisa uzaklik (iki dogru parcasi, Ericson) top yaricapi + halat kalinligindan kucukse temas. 3 top x 20 halat ~60 kucuk hesap / kare.
  const RT = (BR || 0.47) + RR + RI + 0.04;
  function parca(p1x, p1y, p1z, q1x, q1y, q1z, p2x, p2y, p2z, q2x, q2y, q2z) {   // [uzaklik^2, s (top yolu 0..1), t (halat 0..1)]
    const d1x = q1x - p1x, d1y = q1y - p1y, d1z = q1z - p1z, d2x = q2x - p2x, d2y = q2y - p2y, d2z = q2z - p2z, rx = p1x - p2x, ry = p1y - p2y, rz = p1z - p2z;
    const a = d1x * d1x + d1y * d1y + d1z * d1z, e = d2x * d2x + d2y * d2y + d2z * d2z, f = d2x * rx + d2y * ry + d2z * rz;
    let s = 0, t = 0;
    if (a < 1e-8) { t = Math.min(1, Math.max(0, f / e)); }
    else { const c = d1x * rx + d1y * ry + d1z * rz, b = d1x * d2x + d1y * d2y + d1z * d2z, dn = a * e - b * b;
      s = dn > 1e-8 ? Math.min(1, Math.max(0, (b * f - c * e) / dn)) : 0; t = (b * s + f) / e;
      if (t < 0) { t = 0; s = Math.min(1, Math.max(0, -c / a)); } else if (t > 1) { t = 1; s = Math.min(1, Math.max(0, (b - c) / a)); } }
    const x = p1x + d1x * s - (p2x + d2x * t), y = p1y + d1y * s - (p2y + d2y * t), z = p1z + d1z * s - (p2z + d2z * t);
    return [x * x + y * y + z * z, s, t];
  }
  function temasBak() {
    for (const b of balls) {
      const p = b.body.position, o = b._asP || (b._asP = { x: p.x, y: p.y, z: p.z, ilk: 1 });
      if (!o.ilk && !b.sunk) for (const k of H) {
        if (!k.ipM || !k.Lcur || k.cek != null || (k.tb === b && ZAMAN - k.tt < 0.4)) continue;
        // hizli eleme: halatin x / z kutusu ile top yolunun kutusu
        if (Math.max(o.x, p.x) < Math.min(k.ax, k.ex) - RT || Math.min(o.x, p.x) > Math.max(k.ax, k.ex) + RT || Math.max(o.z, p.z) < Math.min(k.az, k.ez) - RT || Math.min(o.z, p.z) > Math.max(k.az, k.ez) + RT) continue;
        const r = parca(o.x, o.y, o.z, p.x, p.y, p.z, k.ax, k.capaY, k.az, k.ex, k.ey, k.ez);
        if (r[0] < RT * RT && r[2] > 0.02) { temas(k, b, r[2], (k.ax + (k.ex - k.ax) * r[2]) - (o.x + (p.x - o.x) * r[1]), (k.az + (k.ez - k.az) * r[2]) - (o.z + (p.z - o.z) * r[1]), r[1], o); break; }
      }
      o.x = b.body.position.x; o.y = b.body.position.y; o.z = b.body.position.z; o.ilk = 0;
    }
  }
  function temas(k, b, t, ox, oz, sb, o) {   // ox, oz: toptan halata yatay kayma (top ipin hangi yanindan siyirdi); sb: top yolunda temas orani; o: onceki konum
    k.tb = b; k.tt = ZAMAN;
    const v = b.body.velocity, L = k.Lcur, dx = (k.ex - k.ax) / L, dy = (k.ey - k.capaY) / L, dz = (k.ez - k.az) / L, vd = v.x * dx + v.y * dy + v.z * dz;
    const px = v.x - dx * vd, pz = v.z - dz * vd, m = Math.hypot(px, pz); if (m < 1) return;
    // itme yonu: topun gidis yonu + siyirdigi yana (top ipin solundan gecerse ip saga savrulur). Toplar cogunlukla kameradan uzaga gittigi icin
    // yalniz gidis yonu ekranda zor secilirdi; yana bilesen salinimi okunur kilar ve fiziksel olarak da dogru.
    const on = Math.hypot(ox || 0, oz || 0), yx = on > 0.02 ? ox / on : 0, yz = on > 0.02 ? oz / on : 0, kx = px / m * 0.55 + yx * 0.45, kz = pz / m * 0.55 + yz * 0.45, kl = Math.hypot(kx, kz) || 1;
    const ux = kx / kl, uz = kz / kl, uc = 0.3 + 0.7 * t;   // capaya yakin temas az, uca yakin temas cok savurur
    if (k.bos) {   // bos halat: aciya itki (ucun hizi birim/sn), sonra yine yavaslayip asili kalir
      const vt = Math.min(2.6, Math.max(0.8, m * 0.05)) * uc, wm = Math.sqrt(2 * (GH / k.Lb) * (1 - Math.cos(Math.min(0.5, 1.6 / k.Lb))));
      k.wx = Math.max(-wm, Math.min(wm, k.wx + (ux * vt) / k.Lb)); k.wz = Math.max(-wm * 0.7, Math.min(wm * 0.7, k.wz + (uz * vt * 0.7) / k.Lb)); k.son = 0;
    } else {   // dolu halat: ucundaki blok hafifce sarsilir (kancadan kurtulma esiginin cok altinda)
      const bv = Math.min(1.1, m * 0.015) * uc; k.c.body.velocity.x += ux * bv; k.c.body.velocity.z += uz * bv;
    }
    if (IPFIZ) {   // v12.88 fiziksel carpisma: top ipin yuzeyine geri alinir, ipe dik hizi seker (e 0.35), ip / blok etkin kutlesi kadar;
      // bos ip hafif (oran 0.35), dolu ip blokla bagli (0.55). Siyirma surtunmesi teget hizi %8 azaltir.
      const P = b.body.position, bx = o.x + (P.x - o.x) * sb, by = o.y + (P.y - o.y) * sb, bz = o.z + (P.z - o.z) * sb;
      let nx = -(ox || 0), nz = -(oz || 0), nl = Math.hypot(nx, nz); if (nl < 0.02) { nx = -px / m; nz = -pz / m; nl = 1; } nx /= nl; nz /= nl;   // ipten topa
      const rx = bx + (ox || 0), rz = bz + (oz || 0), vn = v.x * nx + v.z * nz;
      if (vn < 0) { const J = -(1.35 * vn) * (k.bos ? 0.35 : 0.55); v.x += nx * J; v.z += nz * J; const v2 = v.x * nx + v.z * nz, gx = v.x - nx * v2, gz = v.z - nz * v2; v.x = gx * 0.92 + nx * v2; v.z = gz * 0.92 + nz * v2; }
      P.set(rx + nx * RT * 1.02, by, rz + nz * RT * 1.02); b.body.aabbNeedsUpdate = true;
    }
    const a = k.ipM.geometry.getAttribute('aD'); a.setXYZW(k.ipI, Math.min(0.42, 0.2 + m * 0.005), ZAMAN, t, Math.atan2(uz, ux)); a.needsUpdate = true;
    if (temasFx) temasFx(V.set(k.ax + (k.ex - k.ax) * t, k.capaY + (k.ey - k.capaY) * t, k.az + (k.ez - k.az) * t), ux, uz, Math.min(1, m / 60));
  }
  function temizle() {
    for (const k of H) if (!k.bos) { world.removeConstraint(k.con); world.removeBody(k.capa); }
    for (const m of IM) { scene.remove(m); if (m.userData.oz) m.geometry.dispose(); m.dispose(); }
    IM = []; H.length = 0;
  }
  return { KAL, IPFIZ, as, bitir, kare, temasBak, temas, temizle, birak, H, UST, ESIK, durum: () => H.map((k) => ({ bos: k.bos, L: +k.L.toFixed(2), tx: +(k.bos ? k.tx : Math.atan2(k.c.body.position.x - k.ax, k.capaY - k.c.body.position.y)).toFixed(3), col: k.c.col, gone: !!k.c.gone })) };
}
