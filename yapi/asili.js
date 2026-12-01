// v12.85 (Adem 1 Ara 2026): ASILI / SALLANAN BOLUM. Platform yok; PBR bloklar ekranin ustunden sarkan orgu korsan halatlarinin
// ucundaki pirinc halkadan asili durur ve her biri kendi halat boyuna gore dogal bir sarkac salinimi yapar (farkli faz).
// - Fizik: her blok cannon'da dinamik govde; halat ustteki sabit (sekilsiz) capa govdesine PointToPoint ile bagli rijit cubuk (sarkac).
//   Salinim enerjisi hedef genlikte tutulur (durmaz); vurulunca buyuk sallanir, sonra yavasca hedef genlige iner.
// - Top / roket / bomba / TNT sert vurursa blok kancadan kurtulur (dusup ekrandan cikinca sayilir); kirilan blok normal kirilir.
// - HALAT HIC YOK OLMAZ: bos halat + halka carpmanin etkisiyle daha hizli sallanir, sonra yavaslar ve kucuk bir salinimla asili kalir.
//   Halatlarin hic fizik govdesi yok (toplar ve diger bloklar icinden gecer; aimAt yalniz bloklari secer).
// - Test: ?asili=1 (V dizilimi), ?asili=2 (dalga), ?asili=3 (basamak, iki sira). Oyundaki her bolum bu test bolumuyle acilir, kayit yapilmaz.
export const ASILI_TEST = {
  1: { ad: 'Asılı V', ip: (() => {   // ortadaki en alcak (TNT), kenarlara dogru yukselen V
    const t = ['ksSandik', 'ksBuz', 'ksFici', 'ksTNT', 'ksFici', 'ksBuz', 'ksSandik'];
    return t.map((k, n) => { const i = n - 3; return { x: i * 1.55, y: 0.8 + Math.abs(i) * 1.45, z: 0, t: k }; });
  })() },
  2: { ad: 'Sallanan Dalga', ip: (() => {   // 8 halat, boylar dalga gibi
    const t = ['oyK', 'ksSiseM', 'ksTas', 'oyY', 'ksSandikM', 'ksTas', 'ksSiseY', 'oyB'];
    return t.map((k, n) => ({ x: (n - 3.5) * 1.45, y: 3.0 + 2.2 * Math.sin(n * 0.95 + 0.4), z: 0, t: k, s: 0.26 + 0.05 * (n % 3) }));
  })() },
  3: { ad: 'Halat Basamakları', ip: (() => {   // onde soldan saga yukselen basamaklar, arkada (yarim aralik kaymis) inen basamaklar
    const on = ['ksSandik', 'ksBuz', 'ksFiciK', 'oyK', 'ksTas', 'ksSandikK'], ar = ['ksSiseB', 'ksSandikM', 'ksTNT', 'ksBuz', 'ksFici'], L = [];
    on.forEach((k, n) => L.push({ x: (n - 2.5) * 1.55, y: 0.8 + Math.floor(n / 2) * 1.8, z: 0.6, t: k }));
    ar.forEach((k, n) => L.push({ x: (n - 2) * 1.55, y: 7.2 - n * 1.05, z: -1.4, t: k, s: 0.22 }));
    return L;
  })() },
};

export function asiliKur({ THREE, CANNON, world, scene, S, ENV, G }) {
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
  const GH = G || 38;   // yercekimi (oyun: AGIR -38)
  // ---- olculer ----
  const RR = 0.064, RI = 0.06;   // burgu yaricapi, iplik yaricapi (halat kalinligi ~0.25; blok 1.55: oyun kamerasinda ~5 px okunur)
  const GOZ_R = 0.1, GOZ_T = 0.034, HALKA_R = 0.16, HALKA_T = 0.04;
  const UST = 0.06 + GOZ_R * 2 + HALKA_R * 2 - 0.05;   // blok ust yuzunden halat ucuna (goz civatasi + halka)
  // 3 iplikli burgulu halat: (0,0,0)'dan (0,-L,0)'a; uv halat dokusunu 0.32'de bir tekrarlar (plat5 halati gibi)
  function halatGeo(L) {
    const tur = Math.max(2, Math.round(L / 0.45)), n = tur * 4, sg = 3, pos = [], nor = [], uv = [], idx = [];   // performans: 4 halka / tur, 3 kenarli iplik (yumusak normalle yuvarlak gorunur; halat basina ~3-4 bin ucgen)
    for (let k = 0; k < 3; k++) {
      const b0 = pos.length / 3;
      for (let i = 0; i <= n; i++) {
        const s = i / n * L, b = s / L * tur * 6.2832 + k * 2.0944, cx = RR * Math.cos(b), cz = RR * Math.sin(b);
        for (let j = 0; j <= sg; j++) { const u = j / sg * 6.2832, ux = Math.cos(u + b), uz = Math.sin(u + b), uy = 0;
          pos.push(cx + ux * RI, -s, cz + uz * RI); nor.push(ux, uy, uz); uv.push(s / 0.32, j / sg); }
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < sg; j++) { const a = b0 + i * (sg + 1) + j, b = b0 + (i + 1) * (sg + 1) + j, c = b0 + (i + 1) * (sg + 1) + j + 1, d = b0 + i * (sg + 1) + j + 1; idx.push(a, b, d, b, c, d); }
    }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx); g.computeBoundingSphere(); return g;
  }
  const GEO = { halka: new THREE.TorusGeometry(HALKA_R, HALKA_T, 10, 28), goz: new THREE.TorusGeometry(GOZ_R, GOZ_T, 8, 22), sap: new THREE.CylinderGeometry(0.03, 0.03, 0.08, 10),
    taban: new THREE.CylinderGeometry(0.11, 0.13, 0.035, 16), sargi: new THREE.CylinderGeometry(RR + RI + 0.016, RR + RI + 0.016, 0.11, 14), uc: new THREE.CylinderGeometry(RR + RI + 0.03, RR + RI + 0.03, 0.05, 14) };
  // blogun ustune goz civatasi (blokla birlikte gider / kirilir)
  function gozCivata(c, metal) {
    const g = new THREE.Group(), m = metal ? MAT.demir : MAT.pirinc, h = c.h || S;
    const tb = new THREE.Mesh(GEO.taban, m); tb.position.y = 0.017; g.add(tb);
    const sp = new THREE.Mesh(GEO.sap, m); sp.position.y = 0.06; g.add(sp);
    const gz = new THREE.Mesh(GEO.goz, m); gz.position.y = 0.1 + GOZ_R; g.add(gz);   // goz XY duzleminde (kameraya bakar)
    g.position.y = h / 2; c.mesh.add(g); return g;
  }
  // halat grubu: capada (0,0,0); yerel -Y halat yonu. Ucunda sargi + halka (gozun icinden gecer, ona dik)
  function halatGrubu(L, metal) {
    const grp = new THREE.Group(), ip = new THREE.Mesh(halatGeo(L), MAT.halat); grp.add(ip);
    const sr = new THREE.Mesh(GEO.sargi, MAT.sargi); sr.position.y = -L + 0.07; grp.add(sr);
    const uc = new THREE.Mesh(GEO.uc, metal ? MAT.demir : MAT.pirinc); uc.position.y = -L + 0.01; grp.add(uc);
    const hk = new THREE.Mesh(GEO.halka, metal ? MAT.demir : MAT.pirinc); hk.position.y = -L - HALKA_R + 0.02; hk.rotation.y = Math.PI / 2; grp.add(hk);
    ip.castShadow = false; for (const o of grp.children) o.frustumCulled = false;
    scene.add(grp); return { grp, ip };
  }
  const H = [];   // asili kayitlari
  const DOWN = new THREE.Vector3(0, -1, 0), V = new THREE.Vector3(), V2 = new THREE.Vector3(), QT = new THREE.Quaternion();
  const ESIK = { top: 7, sert: 13, hiz: 8.5 };   // kancadan kurtulma: top darbe hizi (sert blok: celik/tas), herhangi bir nedenle blok hizi
  // c: oyunun kup kaydi, d: {A (derece), faz}, capaY: halatlarin tavan yuksekligi (ekran ustunun hemen disi)
  function as(c, d, capaY, n) {
    const h = c.h || S, b = c.body, p0 = b.position, metal = /^ksTas/.test(c.col || '');
    const ax = p0.x, az = p0.z, L = capaY - (p0.y + h / 2 + UST), Lc = L + UST + h / 2;   // halat boyu; capadan blok merkezine
    const capa = new CANNON.Body({ mass: 0, type: CANNON.Body.STATIC }); capa.position.set(ax, capaY, az); capa.collisionResponse = false; capa.collisionFilterGroup = 0; capa.collisionFilterMask = 0; world.addBody(capa);
    const con = new CANNON.PointToPointConstraint(b, new CANNON.Vec3(0, Lc, 0), capa, new CANNON.Vec3(0, 0, 0), 1e6); world.addConstraint(con);
    b.allowSleep = false; b.wakeUp(); b.linearDamping = 0.02; b.angularDamping = 0.25;
    const A = Math.min(((d.A || 6) * Math.PI) / 180, (d.s || 0.3) / Lc), w = Math.sqrt(GH / Lc),   // genlik: aci ama yana en cok ~0.3 birim (uzun halat yavas ve dar salinir, komsuya degmez)
      fz = d.faz != null ? d.faz : (n * 2.399) % 6.283;   // altin aci: komsular farkli fazda
    const tx = A * Math.sin(fz), tz = A * 0.3 * Math.sin(fz * 1.7 + 1), wx = A * w * Math.cos(fz), wz = A * 0.3 * w * Math.cos(fz * 1.7 + 1);
    V.set(Math.tan(tx), -1, Math.tan(tz)).normalize(); QT.setFromUnitVectors(DOWN, V);
    b.position.set(ax + V.x * Lc, capaY + V.y * Lc, az + V.z * Lc); b.quaternion.set(QT.x, QT.y, QT.z, QT.w);
    b.angularVelocity.set(-wz, 0, wx); const r = new CANNON.Vec3(V.x * Lc, V.y * Lc, V.z * Lc); b.angularVelocity.cross(r, b.velocity);
    const hr = halatGrubu(L, metal), goz = gozCivata(c, metal);
    const k = { c, capa, con, L, Lc, A, E0: GH * Lc * (1 - Math.cos(A)), ax, az, capaY, grp: hr.grp, ip: hr.ip, goz, bos: false, tx: 0, tz: 0, wx: 0, wz: 0, vur: null, metal };
    b.addEventListener('collide', (e) => {
      if (k.bos || e.body.collisionFilterGroup !== 2) return;
      const vn = Math.abs(e.contact.getImpactVelocityAlongNormal()); if (vn > (metal ? ESIK.sert : ESIK.top)) k.kop = true;
      k.vur = { x: e.body.velocity.x, z: e.body.velocity.z };
    });
    c.asili = k; c.sallan = true; H.push(k); return k;
  }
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
  }
  const AMIN = (1.4 * Math.PI) / 180;
  function kare(dt) {
    if (!H.length) return; dt = Math.min(dt, 0.05);
    for (const k of H) {
      const c = k.c;
      if (!k.bos) {
        if (c.gone || c.out || k.kop || c.body.velocity.lengthSquared() > ESIK.hiz * ESIK.hiz) birak(k);
        else {   // salinim enerjisi hedefte kalsin (durmaz); vuruldugunda fazlasi yavasca soner
          const b = c.body, rx = b.position.x - k.ax, ry = b.position.y - k.capaY, rz = b.position.z - k.az, r = Math.hypot(rx, ry, rz) || 1;
          const E = 0.5 * b.velocity.lengthSquared() + GH * k.Lc * (1 + ry / r), f = E < k.E0 ? 1 + Math.min(1, (k.E0 - E) / k.E0) * dt * 0.9 : 1 - dt * 0.45;
          if (b.velocity.lengthSquared() < 0.002 && E < k.E0 * 0.2) { b.velocity.x += 0.3 * dt * 60 * 0.02; }
          b.velocity.scale(f, b.velocity); b.angularVelocity.scale(f, b.angularVelocity);
          const yw = b.angularVelocity.y; b.angularVelocity.y = yw * (1 - Math.min(1, dt * 2));   // halat ekseninde donme cabuk soner (goz halkaya donuk kalir)
        }
      }
      if (k.bos) {   // bos halat: analitik sarkac (fizik govdesi yok); enerji AMIN genligine inene kadar soner, sonra hafif salinimla asili kalir
        const w2 = GH / k.Lb; k.son += dt;
        for (const ek of ['x', 'z']) {
          const t = ek === 'x' ? k.tx : k.tz, w = ek === 'x' ? k.wx : k.wz, E = 0.5 * w * w + w2 * (1 - Math.cos(t)), E0 = w2 * (1 - Math.cos(ek === 'x' ? k.Amin : k.Amin * 0.4));
          const cs = E > E0 ? (k.son < 1.2 ? 0.35 : 0.75) : -0.25, nw = w + (-w2 * Math.sin(t) - cs * w) * dt, nt = t + nw * dt;
          if (ek === 'x') { k.wx = nw; k.tx = Math.max(-1.2, Math.min(1.2, nt)); } else { k.wz = nw; k.tz = Math.max(-1.2, Math.min(1.2, nt)); }
        }
        V.set(Math.tan(k.tx), -1, Math.tan(k.tz)).normalize(); k.grp.position.set(k.ax, k.capaY, k.az); k.grp.quaternion.setFromUnitVectors(DOWN, V); k.grp.scale.y = 1; k.ip.visible = true;
        continue;
      }
      // dolu halat: capadan blogun halka noktasina (acilis inisinde blok yukaridaysa halat kisalir / gizlenir)
      const m = c.mesh; V2.set(0, (c.h || S) / 2 + UST, 0).applyQuaternion(m.quaternion).add(m.position);
      V.copy(V2).sub(V2.set(k.ax, k.capaY, k.az)); const L = -V.y > 0.05 ? V.length() : 0;
      k.grp.position.set(k.ax, k.capaY, k.az);
      if (L < 0.05) { k.grp.visible = false; continue; }
      k.grp.visible = true; V.multiplyScalar(1 / L); k.grp.quaternion.setFromUnitVectors(DOWN, V); k.grp.scale.y = Math.min(1.5, L / k.L);
    }
  }
  function temizle() {
    for (const k of H) { if (!k.bos) { world.removeConstraint(k.con); world.removeBody(k.capa); } scene.remove(k.grp); k.ip.geometry.dispose(); }
    H.length = 0;
  }
  return { as, kare, temizle, birak, H, UST, ESIK, durum: () => H.map((k) => ({ bos: k.bos, L: +k.L.toFixed(2), tx: +(k.bos ? k.tx : Math.atan2(k.c.body.position.x - k.ax, k.capaY - k.c.body.position.y)).toFixed(3), col: k.c.col, gone: !!k.c.gone })) };
}
