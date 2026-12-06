// Foxi Smash v13.1: 2000 bolum denetimi (sayfa ici). denetim_2000.js bu modulu oyun sayfasina (?test&sekil=1&egri=1) yukler.
// Her bolum oyunun kendi kurulumu ve fizigiyle acilir; atis yapilmadan olculur:
//  - veri: blok sayisi, tanimsiz tur, bolum turu (kaptan / zor / altin), engeller
//  - yerlesim: platform disina tasan blok, kurulusta ic ice giren (overlap) blok, engelle baslangicta temas
//  - kendiliginden yikilma: bloklar uyandirilir, 2 sn atissiz beklenir; dusen / kayan blok (KRITIK)
//  - denge: top sayisi (g.max) ile kayitli bot atisi / blok HP yuku
const S = 1.55;
const YP = () => window.YP;

export async function bekle(L, ms = 60000) {
  const t0 = performance.now();
  while (performance.now() - t0 < ms) {
    const P = YP();
    if (P && P.g && P.g.L == L && P.g.state === 'play' && P.cubes.length) return true;
    await new Promise((r) => setTimeout(r, 30));
  }
  return false;
}

function dunya() { const P = YP(); for (const c of P.cubes) if (c.body && c.body.world) return c.body.world; return null; }

// kurulustaki temaslar: tek kucuk adim, en derin batma (blok-blok, blok-engel)
function temaslar() {
  const P = YP(), w = dunya(); if (!w) return { enDerin: 0, cift: '', engel: 0 };
  const ad = new Map(); P.cubes.forEach((c, n) => ad.set(c.body, c.col + '#' + n));
  const engB = new Set(); for (const E of P.ENG || []) { if (E.body) engB.add(E.body); if (E.body2) engB.add(E.body2); for (const b of E.ekB || []) engB.add(b); }
  for (const c of P.cubes) c.body.wakeUp();
  w.step(1 / 600);
  let enDerin = 0, cift = '', engel = 0, engelDerin = 0;
  const pos = (b, r) => [b.position.x + r.x, b.position.y + r.y, b.position.z + r.z];
  for (const e of w.contacts) {
    const a = pos(e.bi, e.ri), b = pos(e.bj, e.rj), d = -((b[0] - a[0]) * e.ni.x + (b[1] - a[1]) * e.ni.y + (b[2] - a[2]) * e.ni.z);
    const ia = ad.has(e.bi), ib = ad.has(e.bj);
    if ((engB.has(e.bi) && ib) || (engB.has(e.bj) && ia)) { engel++; engelDerin = Math.max(engelDerin, d); continue; }
    if (ia && ib && d > enDerin) { enDerin = d; cift = ad.get(e.bi) + ' / ' + ad.get(e.bj); }
  }
  return { enDerin: +enDerin.toFixed(3), cift, engel, engelDerin: +engelDerin.toFixed(3) };
}

// platform disina tasma (blok merkezi platformun dikdortgen sinirinin disinda) ve platform yuzeyinin altinda kalma
function tasma() {
  const P = YP(); let n = 0, ilk = '';
  P.cubes.forEach((c, i) => {
    const q = P.PLS[c.pi] || P.PLS[0]; if (!q || q.asili) return;
    const dx = Math.abs(c.body.position.x - q.body.position.x), dz = Math.abs(c.body.position.z - q.body.position.z);
    if (dx > q.r + 0.05 || dz > q.rz + 0.05) { n++; if (!ilk) ilk = c.col + '#' + i + ' dx ' + dx.toFixed(2) + '/' + q.r.toFixed(2); }
  });
  return { n, ilk };
}

// kendiliginden yikilma: bolum acilisinda (hareketli platform dahil) sn saniye atissiz; dusen ve platforma gore kayan bloklar
function durgunluk(sn = 2) {
  const P = YP(), q0 = P.PLS.map((q) => ({ x: q.body.position.x, y: q.body.position.y, z: q.body.position.z }));
  const bas = P.cubes.map((c) => ({ x: c.body.position.x, y: c.body.position.y, z: c.body.position.z }));
  for (const c of P.cubes) c.body.wakeUp();
  P.run(sn, true);
  let dus = 0, kay = 0, enCok = 0, tur = '';
  P.cubes.forEach((c, n) => {
    if (c.out) { dus++; return; }
    if (c.gone) return;   // kirilan (or. cam, sise kendi agirligiyla) ayri sayilir
    const q = P.PLS[c.pi] || P.PLS[0], a = bas[n], o = q0[c.pi] || q0[0];
    // donen platformda goreli konum aciyla degisir: yalniz yukseklik ve merkeze uzaklik karsilastirilir
    const r0 = Math.hypot(a.x - o.x, a.z - o.z), r1 = Math.hypot(c.body.position.x - q.body.position.x, c.body.position.z - q.body.position.z);
    const dy = (c.body.position.y - q.body.position.y) - (a.y - o.y);
    const d = Math.hypot(r1 - r0, dy);
    if (d > enCok) { enCok = d; tur = c.col; }
    if (d > 0.35 * S) kay++;
  });
  const kir = P.cubes.filter((c) => c.gone && !c.out).length;
  return { dus, kay, kir, enCok: +enCok.toFixed(3), tur };
}

export async function olc(L, sn = 2) {
  const P = YP(), t0 = performance.now();
  P.start(L);
  const ok = await bekle(L);
  if (!ok) return { L, hata: 'acilmadi' };
  const Y = P.lv(L);
  const tur = {}; let tanimsiz = 0;
  for (const c of P.cubes) { tur[c.col] = (tur[c.col] || 0) + 1; if (!c.kind && c.col[0] !== '#' && !c.sek) tanimsiz++; }
  const o = {
    L, ad: Y.ad, kay: Y.mimari ? 'mimari' : Y.sekil != null ? 'sekil' : Y.veri ? 'kayit' : 'el', sablon: Y.sablon || (Y.sekil != null ? 'S' + Y.sekil : Y.a || ''),
    n: P.cubes.length, top: P.g.max, pls: P.PLS.length, hk: Y.hk ? Y.hk.tip : (Y.don ? 'don' : Y.pl && Y.pl.some((p) => p.kay || p.asn) ? 'kay' : ''), engel: (Y.engel || []).map((e) => e.t).join('+'),
    tanimsiz, tur
  };
  o.tas = tasma();
  o.tem = temaslar();
  o.dur = durgunluk(sn);
  o.ms = Math.round(performance.now() - t0);
  return o;
}

// ---------------- kalibrasyon (mimari bolumler): durgunluk + bot atisi ----------------
// bot (pilot_test.js ile ayni kural): kalanlardan en alcak ve ondekini hedefler, kusursuz nisan; top sinirsiz
function hedef() {
  const P = YP(), k = P.cubes.filter((c) => !c.gone && !c.out);
  if (!k.length) return null;
  const zs = k.map((c) => c.body.position.z).sort((a, b) => a - b), zm = zs[Math.floor(zs.length / 2)];
  const on = k.filter((c) => c.body.position.z >= zm - 0.01);
  const cx = k.reduce((s, c) => s + c.body.position.x, 0) / k.length;
  on.sort((a, b) => (a.body.position.y - b.body.position.y) * 2 + (Math.abs(a.body.position.x - cx) - Math.abs(b.body.position.x - cx)) * 0.6);
  // v13.2: oyuncu gibi once gorunen (on yarida) TNT'yi vur; yoksa alt orta
  const tnt = on.filter((c) => /TNT/.test(c.kind || '')).sort((a, b) => a.body.position.y - b.body.position.y)[0];
  const t = tnt || (k.length <= 6 ? k.sort((a, b) => a.body.position.y - b.body.position.y)[0] : on[0]);
  return t.body.position;
}
function botBekle(enCok = 12) {
  const P = YP();
  for (let t = 0; t < enCok; t++) { P.run(0.25, true); if (P.g.state !== 'play') break; if (!P.balls.length && P.cubes.every((c) => c.gone || c.out || c.body.sleepState === 2 || c.body.velocity.lengthSquared() < 0.04)) break; }
}
export function bot(sinir = 40) {
  const P = YP(); let n = 0; P.g.shots = 999; P.g.max = 999;
  for (; n < sinir; n++) {
    if (P.g.state !== 'play') break;
    const h = hedef(); if (!h) break;
    P.run(0.25, true);
    if (!P.shoot(h.x, h.y, h.z)) { P.run(0.3, true); if (!P.shoot(h.x, h.y, h.z)) break; }
    botBekle();
  }
  P.run(1.0, true);
  return { atis: n, kazandi: P.g.state === 'win' || P.g.left <= 0 || P.cubes.every((c) => c.gone || c.out) };
}
export async function kalibre(L, sinir = 40) {
  const P = YP(), t0 = performance.now();
  P.start(L); if (!(await bekle(L))) return { L, hata: 'acilmadi' };
  const Y = P.lv(L), o = { L, ad: Y.ad, sablon: Y.sablon || '', n: P.cubes.length };
  o.tas = tasma(); o.tem = temaslar(); o.dur = durgunluk(2);
  o.bot = bot(sinir); o.ms = Math.round(performance.now() - t0);
  return o;
}
