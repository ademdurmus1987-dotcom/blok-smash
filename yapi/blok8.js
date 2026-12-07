// v12.67 (Adem ince ayar): kup rough 0.22 / coat 0.90 / 0.10, pati oyugu gunesle pisirildi (ust ic kenar golge, alt parlak), kavanozda pati yok, dikey cam parlamasi.
// Foxi Smash v12.66 deneme (Adem 26 Kas 2026, Blender kurallari: Royal Match / Toy Blast kalitesi). Anahtar: ?b8=1
// Modeller uretici/blender/royal_set.py -> model/royal/*.glb: yumusak pah, kademeli ic cerceve, gomulu 3B pati, pisirilmis renk + AO dokusu.
// Renkli plastik (kup, kavanoz): dokunun GRI kismi blok rengiyle boyanir, krem kisim (pati, kapak) oldugu gibi kalir. Ahsap, varil, buz: dokunun kendisi.
// Olcu: tur eski modelin kutusuna eksen eksen oturur (fizik, ad, kirilma ayni).
const TAHTAESKI = /[?&]tahta=eski/.test(location.search);   // v12.70 (Adem): sandik duz 3 tahta sirasi; eski dalgali damar ?tahta=eski
const R2B = /[?&]r2=1/.test(location.search);   // v12.75 deneme: buz fresnel + yari saydam
const C3P = !/[?&]cila3=0/.test(location.search);   // v12.72 varsayilan, eski ?cila3=0   // v12.70 deneme: kupte pati yok (pati yalniz hedef bloklarda)
export const BLOK8 = !/[?&]b8=0/.test(location.search);   // v12.68 VARSAYILAN (Adem: 'cok iyi oturdu'), eski ?b8=0
// v12.68 TEMAS KARARTMASI (ucuz, golge haritasi gerektirmez): blokun alt %22'si model yuksekligine gore koyulasir (ust bloga / platforma oturma hissi),
// ust kenarda cok hafif aciklik. Model uzayinda hesaplanir; InstancedMesh ile ek cizim yok. Kapatma: ?temas=0
export const FUGA = !/[?&]fuga=0/.test(location.search);   // v12.69 F: yan yana bloklarin birlesim cizgisi, kapatma ?fuga=0
export const TEMAS = !/[?&]temas=0/.test(location.search);
export function temasEkle(m, hy, ad, hx) {
  if (!TEMAS || !m || !(hy > 0)) return m;
  const once = m.onBeforeCompile, k0 = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
  m.onBeforeCompile = (sh, r) => {   // v12.69: yukseklik uniform (tum bloklar tek program paylasir, deger malzemeye ozel)
    if (once) once(sh, r);
    sh.uniforms.uTy = { value: 1 / hy }; sh.uniforms.uTx = { value: hx > 0 ? 1 / hx : 0 };   // v12.69 F: yan kenar (birlesim) icin
    sh.vertexShader = 'uniform float uTy, uTx;\nvarying float vTy, vTx;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vTy = transformed.y * uTy; vTx = transformed.x * uTx;');
    sh.fragmentShader = 'varying float vTy, vTx;\n' + sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n diffuseColor.rgb *= mix( ' + (MAT2 ? '0.72' : '0.6') + ', 1.0, smoothstep( -1.0, -0.56, vTy ) ) * ( 1.0 + 0.06 * smoothstep( 0.7, 1.0, vTy ) ) * ( 1.0 - ' + (FUGA ? '0.16' : '0.0') + ' * smoothstep( 0.92, 1.0, abs( vTx ) ) );');
  };
  m.customProgramCacheKey = () => k0 + '|temas2' + (FUGA ? 'f' : '');
  m.needsUpdate = true; return m;
}
// v12.96 MAT (Adem 2 Ara: donen platformda parlaklik dalgalanmasi, 1x1 / 2x1 tutarsizligi): ahsap, tas ve patili kup PBR malzemeleri matlasir.
//   Puruz alt siniri ahsap 0.80, tas 0.85, kup 0.78 (dokudaki deger 0.35-0.58 idi); metal 0 (dokudaki metal maskesi 0.12-0.21 idi); kupte vernik 0.5 -> 0;
//   yansima ahsap 0.34 -> 0.25, tas 0.42 -> 0.30, kup 0.45 -> 0.30. Ayni ailedeki 1x1 / 2x1 / 3x1 / 4x1 dokularinin ortalama parlakligi esitlenir
//   (olculen: kup 0.93-0.95, tas 0.44-0.49, kalas 0.43-0.44). Temas karartmasi (blok alti) 0.60 -> 0.72. Eski: ?isik2=0 (oyun.js isigiyla ayni anahtar)
const MAT2 = !/[?&]isik2=0/.test(location.search);
const YANS = (+((/[?&]yans=([\d.]+)/.exec(location.search) || [])[1] || 0.25)).toFixed(3), GPAR = (+((/[?&]gpar=([\d.]+)/.exec(location.search) || [])[1] || 0.5)).toFixed(3);   // v12.97 deneme ayari
const PARLAK = { kup1: 0.927, kup2: 0.934, kup3: 0.95, kup4: 0.95, tas1: 0.462, tas2: 0.494, tas3: 0.493, tas4: 0.442, kalas1: 0.429, kalas2: 0.433, kalas3: 0.44, direk: 0.438 };
const HEDEF = { kup: 0.94, tas: 0.475, kalas: 0.435, direk: 0.435 };
const METAL = !/[?&]metal=0/.test(location.search);   // v12.69
const LODQ = /[?&]lod=1/.test(location.search);   // v13.6 (Adem 7 Ara: 'renk degistirme kronik'): arkadaki blok sade kutuya gecince tek doku noktasindan renk aliyordu (telefonda siyah / koyu kutu, blok one cikinca renk degisiyordu). Varsayilan KAPALI; eski: ?lod=1
const YENI = !/[?&]b8yeni=0/.test(location.search);   // v12.69 yeni turler (tas, TNT, yildiz, kalas, direk, kirmizi varil); kapatma ?b8yeni=0
const SISE8 = !/[?&]sise=eski/.test(location.search);   // v12.74 (Adem): kendi oraninda sise seti (sise1 kucuk, sise2 orta, sise3 uzun, damacana), eski ?sise=eski
// v13.3 (Adem 6 Ara, 8'li konsept): yeni nesil istiflenebilir cam kavanoz / uzun sise (uretici/blender/kavanoz3.py -> model/pbr/kav3*.glb):
//   kj* kisa kavanoz (kjS damlali), kvU* 1x2 uzun sise (kvUT damlali), kvL* 1x3. Duz cizgili kapak, icte renkli sivi. Eskiye: ?kav3=0
// v13.4 (Adem): damla isareti ve sert beyaz serit kaldirildi; dolu parlak renk + kenar koyulugu + yumusak parlama.
export const KAV3 = !/[?&]kav3=0/.test(location.search);
const KAV3D = KAV3 ? ['kav3k', 'kav3u2', 'kav3u3'] : [];
const DOSYA = ['kup1', 'kup2', 'kup3', 'kup4', 'buz1', 'buz3', 'kav1', 'sandik', 'varil'].concat(SISE8 ? ['sise1', 'sise2', 'sise3', 'damacana'] : []).concat(YENI ? ['tas1', 'tas2', 'tas3', 'tas4', 'tnt', 'yildiz', 'kalas1', 'kalas2', 'kalas3', 'direk', 'varilK'] : []);
// v12.78 PBR (Adem 30 Kas: en cok gorunen 3 blok): Ahsap Kasa, Buz, Tas/Demir -> model/pbr/*.glb (uretici/blender/pbr_bloklar.py).
// Her modelde 512'lik BaseColor (sRGB) + Normal + ORM (AO / Roughness / Metal; dogrusal) dokusu; olcu, pivot ve fizik Royal ile ayni.
// Royal modeller yerinde kalir: hepsini kapatma ?pbr=0, tek tek kapatma ?pbr=-sandik,-buz,-tas (or. ?pbr=-buz yalniz buzu eskiye dondurur).
const PBRQ = (/[?&]pbr=([^&]*)/.exec(location.search) || [])[1] || '';
// v12.79: TNT (-tnt) ve butun buz turleri ayni kristal buzla: kare / uzun turkuaz kristal (oyL, uz2-4L) ve piramit tepesindeki kristal kup (oyA)
//   eskiden blok6 'kristal' kodla boyaniyordu; simdi buz1..buz4 (blok6 ile ayni olcu yuvarlamasi). Yalniz bunlar eskiye: ?pbr=-kristal
// v12.80 PAKET 1: patili kup / uzun blok (kup1..4; notr doku x blok rengi, lake 0.36), kalas (1..3), fici (varil, kirmizi varilK), yildiz kutusu.
//   Tek tek eskiye: ?pbr=-kup, -kalas, -varil, -yildiz
// v12.83: direk (dikey ahsap blok; kasa ahsabi, dikey duz oluk, celik bant). Eskiye ?pbr=-direk
// v12.81 SON PAKET: sise (sise1..3, damacana) ve kavanoz (kav1): notr cam (Royal boyama kurali: gri -> blok rengi, beyaz parlama beyaz, mantar / hasir /
//   pirinc kapak oldugu gibi) + Normal + AO + Roughness (cam 0.12-0.16, vernik). Eskiye: ?pbr=-sise
const PBR = PBRQ !== '0' ? ['sandik', 'tnt', 'buz1', 'buz2', 'buz3', 'buz4', 'tas1', 'tas2', 'tas3', 'tas4', 'kup1', 'kup2', 'kup3', 'kup4', 'kalas1', 'kalas2', 'kalas3', 'varil', 'varilK', 'yildiz',
  'sise1', 'sise2', 'sise3', 'damacana', 'kav1', 'direk', 'sutun', 'kiris3', 'kemer', ...KAV3D].filter((f) => !PBRQ.split(',').includes('-' + f.replace(/\d$/, '').replace(/^varilK$/, 'varil').replace(/^(damacana|kav)$/, 'sise'))) : [];
// v12.84: tas kemer (kemer; blok6 kemerYap ile ayni profil, yontma tas + kilit tasi; ?pbr=-kemer),
// sutun / mor sutun (sutun; notr lake, renk bugunku blok6 renginden) ve kiris kr3 (kiris3; kalas ahsabi + celik kelepce). Eskiye ?pbr=-sutun / -kiris
for (const f of ['sutun', 'kiris3', 'kemer', ...KAV3D]) if (PBR.includes(f) && !DOSYA.includes(f)) DOSYA.push(f);   // Royal karsiligi yok: inmezse blok6 cizimi kalir
// v12.91 DENEME ?buz5=1 (Adem 2 Ara: 'gercek buz, referans buz gibi'): uretici/blender/buz5_set.py -> model/buz5/buz1..4.glb. Canli mavi, acik pah cercevesi, beyaz catlak agi.
const BUZ5 = /[?&]buz5=1/.test(location.search);
const KRISTAL = PBR.includes('buz1') && !PBRQ.split(',').includes('-kristal');
for (const f of ['buz2', 'buz4']) if (PBR.includes(f) && KRISTAL && !DOSYA.includes(f)) DOSYA.push(f);   // Royal karsiligi yok; inmezse blok6 kristali kalir
export function blok8Kur({ THREE, GLTFLoader, mergeGeometries, SENV }) {
  const M = {}, HAZ = {};
  function yukle() {
    const royal = (f) => 'model/royal/' + (f === 'sandik' && TAHTAESKI ? 'sandik_eski' : f) + '.glb?v=' + (f === 'sandik' ? 10 : 9);
    const yol = (f) => BUZ5 && /^buz[1-4]$/.test(f) && PBR.includes(f) ? 'model/buz5/' + f + '.glb?v=1' : PBR.includes(f) && !(f === 'sandik' && TAHTAESKI) ? 'model/pbr/' + f + (/^kav3/.test(f) ? '.glb?v=3' : '.glb?v=1') : royal(f);   // v12.91 ?buz5=1
    return Promise.all(DOSYA.map((f) => new Promise((ok) => {
      const al = (url, yedek) => new GLTFLoader().load(url, (gl) => {
        const gs = [], mats = []; gl.scene.updateMatrixWorld(true);
        gl.scene.traverse((o) => { if (o.isMesh) { const g = o.geometry.clone(); g.applyMatrix4(o.matrixWorld); for (const k of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(k)) g.deleteAttribute(k); gs.push(g); mats.push(o.material); } });
        const geo = gs.length > 1 ? mergeGeometries(gs, false) : gs[0]; if (geo) { geo.computeBoundingBox(); M[f] = { geo, mat: mats[0], pbr: /^model\/(pbr|buz5)\//.test(url) && !!mats[0].normalMap }; }
        ok();
      }, undefined, () => { console.warn('blok8: yuklenemedi', url); if (yedek) al(yedek, null); else ok(); });   // PBR inmezse Royal modele duser
      al(yol(f), yol(f) !== royal(f) ? royal(f) : null);
    })));
  }
  // v12.78 PBR malzemesi. Renk korumasi: BaseColor sRGB, Normal / AO / Roughness / Metal dogrusal (NoColorSpace). Yansima 0.30-0.45:
  // yalniz pahli kenarlarda temiz parlama, renk doygunlugu bozulmaz. Isik degerleri degismedi.
  function camMat(k, dosya, hex) {   // v12.81: Royal boyama (gri -> renk) + PBR dokular; cam parlak, yansima 0.45
    for (const t of [k.normalMap, k.aoMap, k.roughnessMap, k.metalnessMap]) if (t) t.colorSpace = THREE.NoColorSpace;
    const m = boyaliMat(k, hex, 1, dosya);
    Object.assign(m, { normalMap: k.normalMap, normalScale: k.normalScale ? k.normalScale.clone() : new THREE.Vector2(1, 1), aoMap: k.aoMap, aoMapIntensity: 0.6, roughnessMap: k.roughnessMap, metalnessMap: k.metalnessMap,
      roughness: 1, metalness: 1, clearcoat: 1, clearcoatRoughness: 0.06, envMapIntensity: 0.45 });
    m.color.multiplyScalar(1.5); if (/^kav3/.test(dosya)) { m.envMapIntensity = 0.35; m.clearcoatRoughness = 0.04; } m.userData.pbr = 1; m.needsUpdate = true; return m;   // x1.5 olculdu: eski cam parlakligi (yansima 0.45'i asmadan)
  }
  function pbrMat(k, dosya, boya) {   // boya: blok rengi (patili kup: doku notr, renk malzemeden -> doygunluk korunur)
    const buz = /^buz/.test(dosya), tas = /^tas/.test(dosya), kup = /^kup/.test(dosya) || dosya === 'sutun';   // sutun: kup gibi lake + renk
    if (k.map) k.map.colorSpace = THREE.SRGBColorSpace;
    for (const t of [k.normalMap, k.aoMap, k.roughnessMap, k.metalnessMap]) if (t) t.colorSpace = THREE.NoColorSpace;
    for (const t of [k.map, k.normalMap, k.aoMap, k.roughnessMap]) if (t) t.anisotropy = 4;
    const ayar = { map: k.map, normalMap: k.normalMap, normalScale: k.normalScale ? k.normalScale.clone() : new THREE.Vector2(1, 1), aoMap: k.aoMap, aoMapIntensity: 1,
      roughnessMap: k.roughnessMap, metalnessMap: k.metalnessMap, roughness: 1, metalness: 1, envMap: SENV || null, envMapIntensity: buz ? 0.45 : tas ? 0.42 : 0.34 };
    let m;
    if (buz) {   // parlak cam-buz: dusuk puruz (dokuda 0.12-0.18), yari saydam, ince vernik; kenarda beyaz-acik mavi fresnel, icte turkuaz derinlik
      m = new THREE.MeshPhysicalMaterial(Object.assign(ayar, { transparent: true, opacity: 0.94, clearcoat: 0.6, clearcoatRoughness: 0.08, emissive: new THREE.Color('#ffffff'), emissiveMap: k.map, emissiveIntensity: 0.2 }));
      if (BUZ5 && /^buz[1-4]$/.test(dosya)) Object.assign(m, { color: new THREE.Color(1.15, 1.15, 1.15), emissiveIntensity: 0.55, toneMapped: false, opacity: 0.97, envMapIntensity: 0.3 });   // v12.91: referans gibi aydinlik canli mavi (ton eslemesiz, icten isik)
      m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
        '#include <emissivemap_fragment>\n float frP = pow( 1.0 - clamp( abs( dot( normal, normalize( vViewPosition ) ) ), 0.0, 1.0 ), 2.6 ); totalEmissiveRadiance += vec3( 0.72, 0.92, 1.0 ) * frP * 0.7;'); };
      m.customProgramCacheKey = () => 'pbrbuz1';
    } else if (kup) {   // parlak lake / seramik oyuncak: puruz dokuda 0.32-0.40, ince vernik kenarda isigi temiz yakalar
      m = new THREE.MeshPhysicalMaterial(Object.assign(ayar, { color: new THREE.Color(boya || '#ffffff').multiplyScalar(1.6), aoMapIntensity: 0.7, clearcoat: 0.5, clearcoatRoughness: 0.14, envMapIntensity: 0.45 }));   // x1.6 + AO 0.7: Royal boyamayla ayni parlaklik, yansima 0.45'i asmadan (olculdu) (renk solmaz)
    } else m = new THREE.MeshStandardMaterial(Object.assign(ayar, /^yildiz/.test(dosya) ? { envMapIntensity: 0.42, color: new THREE.Color(1.12, 1.12, 1.12) } : dosya === 'direk' ? { color: new THREE.Color(1.15, 1.15, 1.15) } : {}));
    if (MAT2 && !buz) {   // v12.96 mat ahsap / tas / kup (ustteki aciklama)
      const tur = kup ? 'kup' : tas || dosya === 'kemer' ? 'tas' : 'ahsap', rmin = { kup: 0.78, tas: 0.85, ahsap: 0.8 }[tur];
      Object.assign(m, { metalness: 0, envMapIntensity: tur === 'ahsap' ? 0.25 : 0.3 }); if (m.clearcoat) m.clearcoat = 0;
      const aile = dosya.replace(/\d$/, ''); if (PARLAK[dosya] && HEDEF[aile]) m.color.multiplyScalar(HEDEF[aile] / PARLAK[dosya]);
      const once = m.onBeforeCompile, k0 = m.customProgramCacheKey ? m.customProgramCacheKey() : '';
      // v12.97 (Adem 2 Ara: 'saga sola donerken kuplerin rengi degisiyor', ekran: yan yuzler gri-beyaz): kameraya yan donen yuzde Fresnel yansimasi
      // (beyaz studyo ortami) ve kenar parlamasi rengi beyaza cekiyordu. Yansima (dolayli parlama) %25'e, gunes parlamasi %50'ye; kenar parlamasi yok.
      m.userData.rim = 1;
      m.onBeforeCompile = (sh, r) => { if (once) once(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = max( roughnessFactor, ' + rmin.toFixed(2) + ' );')
        .replace('#include <aomap_fragment>', 'reflectedLight.indirectSpecular *= ' + YANS + '; reflectedLight.directSpecular *= ' + GPAR + ';\n#include <aomap_fragment>'); };
      m.customProgramCacheKey = () => k0 + '|mat3' + tur + YANS + GPAR;
    }
    m.userData.yeni = 1; m.userData.pbr = 1; return m;
  }
  function dosyaOf(k, kutu) {
    if (BUZ5 && /^(ksBuz|oy[AL]|uz[1-4]L)C$/.test(k)) k = k.slice(0, -1);   // v12.91: cilali buz esleri de yeni buz
    if (PBR.includes('sutun') && (k === 'ksSutun' || k === 'ksMorSutun')) return ['sutun', 1];
    if (PBR.includes('kiris3') && /^kr3[A-Z]$/.test(k)) return ['kiris3', 0, 'yar'];
    if (PBR.includes('kemer') && k === 'ksKemer') return ['kemer', 0];
    if (KRISTAL) {   // v12.79: kristal (turkuaz buz) kupler ve uzun bloklar PBR buz modeliyle; olcu blok6 kristaliyle ayni ('yar')
      if (/^oy[AL]$/.test(k)) return ['buz1', 0, 'yar'];
      const b = /^uz([1-4])L$/.exec(k); if (b) return ['buz' + b[1], 0, 'yar'];
    }
    let m = /^oy([KMSYPTNBZHGE])$/.exec(k); if (m) return ['kup1', 1];
    m = /^uz([1-4])([KMSYPTNBZHGE])$/.exec(k); if (m) return ['kup' + m[1], 1];
    if (KAV3 && PBR.includes('kav3k')) {   // v13.3
      if (/^kj[A-Z]$/.test(k)) return ['kav3k', 1];
      if (/^kvU[A-Z]$/.test(k)) return ['kav3u2', 1];
      if (/^kvL[A-Z]$/.test(k)) return ['kav3u3', 1];
    }
    if (SISE8) { if (/^ksSise[MYB]$/.test(k)) return ['sise1', 1]; if (/^kvU[A-Z]$/.test(k)) return ['sise2', 1]; if (/^kvL[A-Z]$/.test(k)) return ['sise3', 1]; if (/^kvB[A-Z]$/.test(k)) return ['damacana', 1]; }
    if (/^(kj[A-Z]|kvU[A-Z]|kvB[A-Z]|ksSise[MYB])$/.test(k)) return ['kav1', 1];
    if (!/[?&]b8buz=0/.test(location.search) && k === 'ksBuz') return ['buz1', 0];   // v12.69: gri cikma nedeni ornek.js program anahtari idi (duzeltildi); Royal buz varsayilan, eski kristal ?b8buz=0
    if (!/[?&]b8buz=0/.test(location.search) && k === 'ksBuz3') return ['buz3', 0];
    if (k === 'ksSandik') return ['sandik', 0];
    if (YENI) {   // [dosya, boya, 'yar': olcu blok6 gibi yarim kup katina yuvarlanir (bugun bu turleri cizen kodla birebir ayni kutu)]
      if (k === 'ksSandikM' || k === 'ksSandikK') return ['sandik', 0];
      m = /^ksTas([234]?)$/.exec(k); if (m) return ['tas' + (m[1] || 1), 0, 'yar'];
      if (k === 'ksTNT') return ['tnt', 0, 'yar'];
      if (k === 'ksYildiz') return ['yildiz', 0, 'yar'];
      m = /^ksKalas([123])$/.exec(k); if (m) return ['kalas' + m[1], 0, 'yar'];
      if (k === 'ksDirek') return ['direk', 0, 'yar'];
      if (k === 'ksFiciK') return ['varilK', 0];
    }
    if (k === 'ksFici') return ['varil', 0];
    return null;
  }
  function boyaliMat(kaynak, hex, boya, dosya) {
    const m = new THREE.MeshPhysicalMaterial({ map: kaynak.map, color: boya ? hex : '#ffffff', roughness: kaynak.roughness, metalness: kaynak.metalness || 0,
      clearcoat: kaynak.clearcoat || 0, clearcoatRoughness: kaynak.clearcoatRoughness || 0.12, envMap: SENV || null, envMapIntensity: boya ? 0.8 : kaynak.roughness < 0.16 ? 0.14 : 0.55 });   // v12.68: buz (rough 0.12) stüdyo panosunu ayna gibi yansitip beyaza donuyordu   // v12.67: standart bloklar kavanoz kadar parlak
    if (m.map) { m.map.colorSpace = THREE.SRGBColorSpace; m.map.anisotropy = 8; }
    if (boya) {   // gri piksel (govde, AO) -> renk * parlaklik ; renkli piksel (krem pati, kapak) -> dokunun kendisi
      const acik = new THREE.Color(hex).getHSL({}).l > 0.72 ? 1 : 0, pk = C3P && /^kup/.test(dosya || '') ? 0 : 1;   // v12.70 (?cila3=1): kupte krem pati yok (oyuk govde renginde kabartma olarak kalir); pati yalniz hedef bloklarda   // v12.69: krem / beyaz blokta pati karamel tonunda (krem ustune krem kayboluyordu)
      m.onBeforeCompile = (sh) => { sh.uniforms.uAcik = { value: acik }; sh.uniforms.uPati = { value: pk }; sh.fragmentShader = 'uniform float uAcik; uniform float uPati;\n' + sh.fragmentShader.replace('#include <map_fragment>',
        'vec4 tx8 = texture2D( map, vMapUv ); float k8 = smoothstep( 0.035, 0.11, tx8.r - tx8.b ), p8 = smoothstep( 0.83, 0.95, min( tx8.r, tx8.b ) ); vec3 pt8 = mix( min( tx8.rgb * 1.12, vec3( 1.0 ) ), tx8.rgb * vec3( 0.78, 0.56, 0.36 ), uAcik ); diffuseColor.rgb = mix( mix( diffuseColor.rgb * clamp( tx8.g / 0.6, mix( 0.86, 0.0, uPati ), 1.25 ), pt8, k8 * uPati ), vec3( 0.97 ), p8 * 0.85 * uPati );'); };
      m.customProgramCacheKey = () => 'blok8boya5' + (pk ? '' : 'p0');
    }
    if (!boya && METAL) {   // v12.69 D: varil cemberi, kalas / direk bantlari, percinler: dokuda dusuk doygun koyu gri -> metal (yansima + dusuk puruz)
      const once = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => { if (once) once(sh, r);
        sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n float mx8 = max( sampledDiffuseColor.r, max( sampledDiffuseColor.g, sampledDiffuseColor.b ) ), mn8 = min( sampledDiffuseColor.r, min( sampledDiffuseColor.g, sampledDiffuseColor.b ) ); float m8 = ( 1.0 - smoothstep( 0.05, 0.1, mx8 - mn8 ) ) * ( 1.0 - smoothstep( 0.3, 0.42, mx8 ) ) * step( 0.015, mx8 ); diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.55, 0.58, 0.64 ) * ( 0.6 + 2.2 * mx8 ), m8 );')
          .replace('#include <metalnessmap_fragment>', '#include <metalnessmap_fragment>\n metalnessFactor = mix( metalnessFactor, 0.85, m8 );')
          .replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n roughnessFactor = mix( roughnessFactor, 0.28, m8 );'); };
      const k0 = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; m.customProgramCacheKey = () => k0 + '|metal9';
    }
    if (/^tas/.test(dosya || '')) m.color.setScalar(1.22);
    if (dosya === 'yildiz') m.color.setScalar(1.3);   // v12.69: pisirilmis AO yildizi eskisinden soluk gosteriyordu   // v12.69: Royal tas eski tastan koyu duruyordu
    if (!boya && kaynak.roughness < 0.16) {   // v12.69 buz: blok6 kristal ile ayni dil: ton eslemesiz (acik mavi kremlesmez), dokudan hafif ic isik (buz icten parlar)
      m.toneMapped = false; m.emissive = new THREE.Color('#ffffff'); m.emissiveMap = m.map; m.emissiveIntensity = 0.32;
      if (R2B) {   // v12.75 deneme ?r2=1: yari saydam, cok parlak buz; kenarlarda (fresnel) icten mavi-beyaz isik
        m.transparent = true; m.opacity = 0.86; m.roughness = 0.06; m.clearcoat = 1; m.clearcoatRoughness = 0.04; m.envMapIntensity = 0.3;
        const once = m.onBeforeCompile; m.onBeforeCompile = (sh, r) => { if (once) once(sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>',
          '#include <emissivemap_fragment>\n float fr2 = pow( 1.0 - clamp( abs( dot( normal, normalize( vViewPosition ) ) ), 0.0, 1.0 ), 2.2 ); totalEmissiveRadiance += vec3( 0.55, 0.88, 1.0 ) * fr2 * 0.75;'); };
        const k0 = m.customProgramCacheKey ? m.customProgramCacheKey() : ''; m.customProgramCacheKey = () => k0 + '|buzr2';
      }
    }
    m.userData.yeni = 1; return m;
  }
  // k: tur adi, hex: govde rengi, boy: Vector3 eski modelin olculeri
  function yap(k, hex, boy) {
    if (HAZ[k]) return HAZ[k]; const d = dosyaOf(k); if (d && d[0] === 'sutun') hex = /Mor/.test(k) ? '#2aa9b4' : '#8790c4'; /* v12.84: blok6'nin bugun cizdigi renk (mor yerine turkuaz) */ if (!d) return null; const S = M[d[0]]; if (!S || !boy) return null;
    if (d[2] === 'yar') { const Sk = 1.55, yar = (v) => Math.max(0.5, Math.round(v / Sk * 2) / 2) * Sk; boy = new THREE.Vector3(yar(boy.x) * 0.994, yar(boy.y) * 0.992, yar(boy.z) * 0.992); }   // blok6.yap ile ayni olcu
    const geo = S.geo.clone(), b = S.geo.boundingBox, c = b.getCenter(new THREE.Vector3()), z = b.getSize(new THREE.Vector3());
    geo.translate(-c.x, -c.y, -c.z); geo.scale(boy.x / z.x, boy.y / z.y, boy.z / z.z); geo.computeBoundingBox(); geo.computeBoundingSphere();
    const mat = temasEkle(S.pbr ? (/^(sise|damacana|kav)/.test(d[0]) ? camMat(S.mat, d[0], hex) : pbrMat(S.mat, d[0], d[1] ? hex : null)) : boyaliMat(S.mat, hex, d[1], d[0]), boy.y / 2, 'b8', boy.x / 2);
    // v12.69 LOD (ornek.js zaten destekliyor): onunde baska blok olan, yani gorunmeyen bloklar sade kutu / silindirle cizilir; UV govdenin yan yuzunden tek noktaya baglanir (renk ayni kalir)
    let lod = null;
    if (LODQ) {
      const p = geo.attributes.position, n = geo.attributes.normal, uv = geo.attributes.uv; let en = -1, u0 = 0, v0 = 0;
      for (let i = 0; i < n.count; i++) { const sk = n.getX(i) - Math.abs(p.getY(i)) / boy.y; if (sk > en) { en = sk; u0 = uv.getX(i); v0 = uv.getY(i); } }
      lod = /^kav/.test(d[0]) || d[0] === 'varil' || /^sise|^damacana/.test(d[0]) ? new THREE.CylinderGeometry(boy.x / 2 * 0.97, boy.x / 2 * 0.97, boy.y * 0.98, 12, 1) : new THREE.BoxGeometry(boy.x * 0.98, boy.y * 0.98, boy.z * 0.98);
      const lu = lod.attributes.uv; for (let i = 0; i < lu.count; i++) lu.setXY(i, u0, v0); lod.computeBoundingBox(); lod.computeBoundingSphere();
    }
    return (HAZ[k] = { geo, lod, esik: 99999, mat, golgeKutu: 1, parca: new THREE.MeshStandardMaterial({ color: d[1] ? hex : d[0].startsWith('buz') ? '#3fd6f2' : S.pbr && d[0].startsWith('tas') ? '#4a5468' : '#c9742f', roughness: 0.5 }) });
  }
  return { yukle, yap, var: (k) => !!dosyaOf(k) };
}
