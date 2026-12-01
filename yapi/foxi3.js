// Foxi Smash v12.90 DENEME (?foxi3=1, Adem 2 Ara 2026: 'topu atesleyen Foxi, canli atesliyor'): top arabasinin yaninda 3B Foxi.
// Model: uretici/blender/foxi3_set.py -> model/foxi3/foxi.glb (oyuncak tarzi; parcalar: govde, bas, kol_fitil, kol_bos, kuyruk, fitil_kor).
// Top arabasi tutucusuna (TC.holder) baglanir: namlu +z, kamera -z tarafinda. Foxi arabanin solunda (ekranda), yuzu kameraya, fitilli eli topa donuk.
// Hareket: bekleme (nefes, bas sallama, kuyruk), atis (fitil eli topun kuyruguna uzanir, kor parlar, Foxi irkilir), kazanma (zipla, eller yukari), kaybetme (bas egik).
export const FOXI3 = new URLSearchParams(location.search).get('foxi3') === '1' && !window.KORSAN;
export function foxi3Kur({ THREE, GLTFLoader, ENV }) {
  const F = { t: 0, durum: 'oyun', dt0: 0, hazir: false };
  function yukle(holder) {
    if (!FOXI3 || F.yuk) return; F.yuk = 1;
    new GLTFLoader().load('model/foxi3/foxi.glb?v=1', (gl) => {
      const R = gl.scene;
      R.traverse((o) => { if (!o.isMesh) return; o.castShadow = true; o.receiveShadow = true;
        for (const m of [].concat(o.material)) { m.envMap = ENV || null; m.envMapIntensity = 0.45; m.userData.yeni = 1; } });
      const ad = (n) => R.getObjectByName(n);
      Object.assign(F, { R, govde: ad('govde'), bas: ad('bas'), kf: ad('kol_fitil'), kb: ad('kol_bos'), kuy: ad('kuyruk'), kor: ad('fitil_kor') });
      if (F.kor) { const m = F.kor.material = F.kor.material.clone(); m.emissive = new THREE.Color('#ff5a10'); m.emissiveIntensity = 1.2; m.toneMapped = false; }
      // yer: arabanin ekranda solunda, biraz geride (kameraya yakin), yuzu kameraya ve hafif topa donuk
      F.kok = new THREE.Group(); F.kok.position.set(-2.2, 0, -1.5); F.kok.rotation.y = 2.25; F.kok.scale.set(-2.4, 2.4, 2.4); F.kok.add(R); holder.add(F.kok);   // olculdu (390x844): arabanin ekranda solu; x aynasi: fitilli el topa donuk
      F.hazir = true;
    }, undefined, () => console.warn('foxi3: model yok'));
  }
  const sm = (x) => x * x * (3 - 2 * x);
  function kare(dt, rec) {
    if (!F.hazir) return; F.t += dt; const t = F.t;
    // atis zarfi: rec 1 -> 0 (yaklasik 0.4 sn). a: fitil uzanmasi (hizli cikis, yumusak donus), ir: irkilme
    const a = rec > 0.8 ? sm((1 - rec) / 0.2) : sm(rec / 0.8), ir = rec > 0.6 ? (rec - 0.6) / 0.4 : 0;
    let zip = 0, kolY = 0, basE = 0;
    if (F.durum === 'kazan') { const z = Math.abs(Math.sin(t * 6)); zip = z * 0.35; kolY = 1; basE = -0.15; }
    else if (F.durum === 'kaybet') { basE = 0.35; }
    const nef = Math.sin(t * 2.4);
    F.R.position.y = zip + ir * 0.06; F.R.position.z = -ir * 0.08;
    F.govde.scale.set(1 - nef * 0.008, 1 + nef * 0.015, 1);
    if (F.bas) { F.bas.rotation.x = basE + 0.05 * Math.sin(t * 1.3) - ir * 0.18 + (F.durum === 'kaybet' ? 0.05 * Math.sin(t * 1.1) : 0); F.bas.rotation.z = 0.08 * Math.sin(t * 0.9) + a * 0.12; F.bas.rotation.y = a * 0.35; }
    if (F.kf) { F.kf.rotation.z = a * 0.95 + kolY * 2.3 + 0.03 * nef; F.kf.rotation.x = -a * 0.55 - kolY * 0.2; }
    if (F.kb) { F.kb.rotation.z = -kolY * (2.2 + 0.25 * Math.sin(t * 12)) - 0.05 - ir * 0.35 + 0.03 * nef; F.kb.rotation.x = -ir * 0.3; }
    if (F.kuy) { F.kuy.rotation.y = Math.sin(t * (F.durum === 'kazan' ? 10 : 3)) * (F.durum === 'kaybet' ? 0.08 : 0.28); F.kuy.rotation.x = F.durum === 'kaybet' ? 0.4 : -ir * 0.3; }
    if (F.kor) { const k = 0.85 + 0.25 * Math.sin(t * 17) * Math.sin(t * 5.3) + a * 2.2; F.kor.material.emissiveIntensity = k; F.kor.scale.setScalar(1 + a * 0.6 + 0.08 * Math.sin(t * 13)); }
  }
  return { yukle, kare, durum(d) { F.durum = d; }, F };
}
