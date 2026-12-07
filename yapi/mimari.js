// Foxi Smash v13.1 (6 Ara 2026, Adem: '2000 bolum denetim ve mimari'): EL YAPIMI HIBRIT MIMARI.
//  - 26-50 ve butun Kaptan bolumleri (50, 100, ... 2000): tek tek kurgulanmis, net bir stratejik zayif noktasi olan el yapimi tasarimlar (EL, KAPTAN).
//  - 51-2000: 48 temiz mimari sablon (Ikiz Kule, Tas Kemer Gecidi, Piramit, Kopru, Kale Burcu, Cift Platform Dengesi, Tahterevalli Kulesi,
//    TNT Cekirdekli Kasa, Avize Kulesi ...). Art arda 5 bolumde ayni sablon ya da ayni engel olmaz.
//  - Dalga (egri.js): zor bolumde yuksek / sert / derin; rahat (x6) bolumde TNT agirlikli kucuk yapi.
// Bu dosya yalniz hesap yapar (sahne yok): oyun (oyun.js mimY) ve araclar (uretici/mimari_*.mjs) ayni sonucu gorur.
// Hucre: [i (genis parcada orta), j (alt kenar, kup cinsinden), k (derinlik), tur, platform]. Kapatma: adrese ?mimari=0 (eski sekil / kayitli bolumler).
import { plan as egPlan } from './egri.js?v=9';

export const ILK = 15, SON = 2000;   // v13.2: 15'ten itibaren (1-14 ogretici korunur)
// parca olculeri (genislik, yukseklik) - kale.js / sekil.js ile ayni
const OL = { ksKalas1C: [1, 0.5], ksKalas2C: [2, 0.5], ksKalas3C: [3, 0.5], ksTas2C: [2, 1], ksTas3C: [3, 1], ksTas4C: [4, 1], ksBuz3C: [3, 1], ksKemerC: [3, 2], ksDirekC: [1, 2], ksSutunC: [1, 2], ksMorSutunC: [1, 2] };
export const olc = (t) => OL[t] || (/^uz(\d)/.test(t) ? [+t[2], 1] : /^kvU/.test(t) ? [1, 2] : /^kvL/.test(t) ? [1, 3] : /^kvB/.test(t) ? [2, 2] : [1, 1]);

function mul32(a) { return () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

// ---------------- malzeme temalari ----------------
const TEMA = {
  ahsap: { ad: 'Ahşap', u: ['ksSandikC', 'ksSandikMC', 'ksSandikKC'], s: 'ksTasC', b2: 'ksKalas2C', b3: 'ksKalas3C', b4: 'uz4H', kol: 'ksDirekC', v: 'ksFiciC', v2: 'ksFiciKC' },
  tas: { ad: 'Taş', u: ['ksSandikC', 'ksTasC', 'ksSandikMC'], s: 'ksTasC', b2: 'ksTas2C', b3: 'ksTas3C', b4: 'ksTas4C', kol: 'ksSutunC', v: 'ksYildizC', v2: 'ksSandikKC' },
  buz: { ad: 'Buz', u: ['ksBuzC', 'oyLC', 'ksBuzC'], s: 'ksTasC', b2: 'uz2L', b3: 'ksBuz3C', b4: 'uz4L', kol: 'ksMorSutunC', v: 'oyAC', v2: 'oyBC' },
  oyuncak: { ad: 'Renkli', u: ['oyKC', 'oyMC', 'oySC', 'oyYC', 'oyTC', 'oyPC', 'oyNC'], s: 'oyAC', b2: 'uz2K', b3: 'uz3M', b4: 'uz4S', kol: 'ksMorSutunC', v: 'ksYildizC', v2: 'oyBC' },
  korsan: { ad: 'Korsan', u: ['ksSandikC', 'ksFiciC', 'ksSandikKC'], s: 'ksTasC', b2: 'ksTas2C', b3: 'ksKalas3C', b4: 'ksTas4C', kol: 'ksDirekC', v: 'ksYildizC', v2: 'ksFiciKC' },
  pastel: { ad: 'Pastel', u: ['oyBC', 'oyEC', 'oyLC', 'oyNC'], s: 'oyGC', b2: 'uz2B', b3: 'uz3A', b4: 'uz4E', kol: 'ksSutunC', v: 'oyAC', v2: 'oyZC' }
};
const TEMALAR = Object.keys(TEMA);

// ---------------- kurucu ----------------
class Kur {
  constructor(r, T, dp = 2) { this.c = []; this.r = r; this.T = T; this.dp = dp; this.tnt = []; this.zayif = null; }
  // sol hucre i0, alt j; derinlik k0..k1 (varsayilan butun derinlik)
  p(i0, j, t, pn = 0, k0 = 0, k1 = this.dp - 1) { if (!t) return this; const w = olc(t)[0]; for (let k = k0; k <= k1; k++) this.c.push([i0 + (w - 1) / 2, j, k, t, pn]); return this; }
  // var olan birim hucrenin turunu degistir (TNT cekirdegi, hazine)
  s(i, j, t, pn = 0, k0 = 0, k1 = this.dp - 1) { for (const c of this.c) if (c[0] === i && c[1] === j && c[4] === pn && c[2] >= k0 && c[2] <= k1) c[3] = t; return this; }
  u(i, j, pn = 0, n = null) { return this.p(i, j, n != null ? this.T.u[n % this.T.u.length] : this.T.u[(Math.abs(i) + Math.floor(j)) % this.T.u.length], pn); }
  // dolu dikdortgen birim bloklardan (renk siraya gore)
  kutu(i0, i1, j0, j1, pn = 0, f = null) { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const t = f ? f(i, j) : this.T.u[(j + (i0 === i1 ? 0 : Math.abs(i - (i0 + i1) / 2) > 1 ? 1 : 0)) % this.T.u.length]; if (t) this.p(i, j, t, pn); } return this; }
  kol(i, j0, h, pn = 0, t = null) { let j = j0; const tt = t || this.T.kol; const hh = olc(tt)[1]; while (j + hh <= j0 + h + 1e-6) { this.p(i, j, tt, pn); j += hh; } return j; }
  kiris(i0, j, w, pn = 0) { const t = w === 2 ? this.T.b2 : w === 3 ? this.T.b3 : this.T.b4; this.p(i0, j, t, pn); return j + olc(t)[1]; }
  // TNT / zayif nokta: hucreyi TNT yapar (en on sira, k = 0)
  tntYap(f) { for (const c of this.c) if (f(c) && olc(c[3])[0] === 1 && olc(c[3])[1] === 1) { c[3] = 'ksTNTC'; this.tnt.push(c); } return this; }
}
const yukseklik = (c) => Math.max(...c.map((x) => x[1] + olc(x[3])[1]));
const genislik = (c, pn = 0) => { let a = 1e9, b = -1e9; for (const x of c) if (x[4] === pn) { const w = olc(x[3])[0]; a = Math.min(a, x[0] - (w - 1) / 2); b = Math.max(b, x[0] + (w - 1) / 2); } return b - a + 1; };

// ---------------- 48 sablon ----------------
// her sablon: { id, ad, ip (zayif nokta ipucu), cok (cok platform), dar (donebilir), f(K, d, r) -> { pl?, denge? } }
// d: zorluk 0..1 (bolum ilerledikce ve zor bolumde artar). Yapilar en cok 8 sutun, ~10 sira.
const ri = (r, a, b) => a + Math.floor(r() * (b - a + 1));
export const SABLON = [
  { id: 'ikizKule', ad: 'İkiz Kule', cok: 1, ip: 'İki kule iki adada: her birinin en alt orta bloğu kilit.', f(K, d, r) {
    const H = ri(r, 5, 6 + Math.round(2 * d)); for (const pn of [0, 1]) { K.kutu(0, 1, 0, H - 2, pn); K.kiris(0, H - 1, 2, pn); }
    return { pl: [{ x: -4.3, z: 0 }, { x: 4.3, z: 0 }] }; } },
  { id: 'kemerGecit', ad: 'Taş Kemer Geçidi', ip: 'İki kemerin ortasındaki ayağı vur: üst kat çöker.', f(K, d, r) {
    K.p(0, 0, 'ksKemerC').p(3, 0, 'ksKemerC'); const j = K.kiris(0, 2, 3); K.kiris(3, 2, 3); K.kutu(0, 5, j, j + ri(r, 1, 2 + Math.round(d)), 0);
    K.zayif = [2.5, 0]; } },
  { id: 'piramit', ad: 'Piramit', ip: 'Piramidin alt orta bloğu çekirdektir: oraya vur.', f(K, d, r) {
    const B = ri(r, 5, 7); for (let l = 0; l < B; l++) for (let n = 0; n < B - l; n++) K.u(n + l / 2, l, 0, l);
    K.zayif = [(B - 1) / 2, 0]; } },
  { id: 'kopru', ad: 'Köprü', ip: 'Köprünün bir ayağını yık, tabliye ve üstündeki ev devrilir.', f(K, d, r) {
    const h = ri(r, 2, 3); for (const i of [0, 3, 4, 7]) K.kutu(i, i, 0, h - 1, 0); K.p(0, h, K.T.b4 === 'uz4H' ? 'ksTas4C' : K.T.b4).p(4, h, K.T.b4 === 'uz4H' ? 'ksTas4C' : K.T.b4);
    const j = h + 1; K.kutu(1, 6, j, j + ri(r, 0, 1), 0); K.zayif = [3, 0]; } },
  { id: 'kaleBurcu', ad: 'Kale Burcu', ip: 'Burçların altındaki duvar taşları kilit: kenardan değil ortadan vur.', f(K, d, r) {
    const H = ri(r, 2, 3), T = H + ri(r, 2, 3 + Math.round(2 * d)); K.kutu(0, 6, 0, H - 1, 0); K.kutu(0, 1, H, T - 1, 0); K.kutu(5, 6, H, T - 1, 0);
    K.u(2, H).u(4, H); K.p(3, H, K.T.v); K.u(0, T).u(6, T); K.zayif = [3, 0]; } },
  { id: 'ciftPlatform', ad: 'Çift Platform Dengesi', cok: 1, ip: 'Yüksek adadaki kuleyi önce devir; alçaktaki kendiliğinden kolaylaşır.', f(K, d, r) {
    K.kutu(0, 2, 0, ri(r, 3, 4), 0); K.kutu(0, 1, 0, ri(r, 2, 4), 1); K.kiris(0, yukseklik(K.c.filter((c) => c[4] === 1)), 2, 1);
    const y = 1.2 + r() * 0.8; return { pl: r() < 0.5 ? [{ x: -4.3, z: 0 }, { x: 4.3, z: 0, y }] : [{ x: -4.3, z: 0, y }, { x: 4.3, z: 0 }] }; } },
  { id: 'tahterevalli', ad: 'Tahterevalli Kulesi', ip: 'Bir yanı boşalt: tahta eğilir, kalanlar kayıp düşer.', f(K, d, r) {
    K.kutu(0, 1, 0, ri(r, 2, 3), 0); K.kutu(4, 5, 0, ri(r, 2, 3), 0); K.kutu(2, 3, 0, 0, 0); return { denge: 1 }; } },
  { id: 'tntKasa', ad: 'TNT Çekirdekli Kasa', ip: 'Kasanın ön duvarını kır, içteki TNT her şeyi savurur.', f(K, d, r) {
    K.dp = 3; const W = 4, H = ri(r, 3, 4); for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let k = 0; k < 3; k++) { const ic = i > 0 && i < W - 1 && k === 1 && j < H - 1; K.p(i, j, ic ? 'ksTNTC' : K.T.u[(i + j + k) % K.T.u.length], 0, k, k); }
    K.kiris(0, H, 4); K.zayif = [1.5, 1]; } },
  { id: 'avize', ad: 'Avize Kulesi', dar: 1, ip: 'Avizeyi taşıyan orta sütunu vur: kollar iki yana düşer.', f(K, d, r) {
    const h = ri(r, 3, 4); K.kutu(2, 3, 0, h - 1, 0); const j = K.kiris(1, h, 4); K.u(1, j).u(4, j).p(2, j, K.T.v).p(3, j, K.T.v); K.kutu(2, 3, j + 1, j + 1, 0);
    K.zayif = [2.5, 0]; } },
  { id: 'merdiven', ad: 'Merdiven', ip: 'En yüksek basamağın altını oy: merdiven aşağı yuvarlanır.', f(K, d, r) {
    const W = ri(r, 5, 7), sag = r() < 0.5; for (let i = 0; i < W; i++) K.kutu(i, i, 0, (sag ? i : W - 1 - i) + (d > 0.5 ? 1 : 0), 0); K.zayif = [sag ? W - 1 : 0, 0]; } },
  { id: 'vadi', ad: 'Vadi', ip: 'İki yamacın ortadaki en alçak bloğu ikisini de taşır.', f(K, d, r) {
    const W = 7; for (let i = 0; i < W; i++) K.kutu(i, i, 0, Math.abs(i - 3) + 1, 0); K.zayif = [3, 0]; } },
  { id: 'ucKule', ad: 'Üç Kule', ip: 'Ortadaki uzun kuleyi yana devir: komşu kuleleri de yıkar.', f(K, d, r) {
    const H = ri(r, 4, 5 + Math.round(2 * d)); for (const [i, h] of [[0, H - 1], [3, H + 1], [6, H - 1]]) { K.kutu(i, i + 1, 0, h - 1, 0); K.kiris(i, h, 2); } K.zayif = [3, 0]; } },
  { id: 'ucAda', ad: 'Üç Ada', cok: 1, ip: 'Ortadaki yüksek adayı önce temizle; yandakiler kısa.', f(K, d, r) {
    K.kutu(0, 1, 0, ri(r, 2, 3), 0); K.kutu(0, 1, 0, ri(r, 4, 5), 1); K.kutu(0, 1, 0, ri(r, 2, 3), 2);
    return { pl: [{ x: -5.2, z: 0 }, { x: 0, z: 0, y: ri(r, 0, 1) }, { x: 5.2, z: 0 }] }; } },
  { id: 'suKemeri', ad: 'Su Kemeri', ip: 'Ortadaki ayağı vur, iki kemer de içe çöker.', f(K, d, r) {
    K.p(0, 0, 'ksKemerC').p(3, 0, 'ksKemerC'); K.p(0, 2, 'ksTas3C').p(3, 2, 'ksTas3C'); K.p(0, 3, 'ksKemerC').p(3, 3, 'ksKemerC'); K.kiris(0, 5, 3); K.kiris(3, 5, 3); K.zayif = [2.5, 0]; } },
  { id: 'tapinak', ad: 'Sütunlu Tapınak', ip: 'Sütunlar ince: birini devir, çatı kayar.', f(K, d, r) {
    for (const i of [0, 2, 4, 6]) K.kol(i, 0, 2); const b = K.T.b4 === 'uz4H' ? 'ksTas4C' : K.T.b4, b3 = K.T.b3 === 'ksKalas3C' ? 'ksTas3C' : K.T.b3; K.p(0, 2, b).p(4, 2, b3); for (const i of [0, 3, 4, 6]) K.kol(i, 3, 2);
    K.p(0, 5, b).p(4, 5, b3); for (let l = 0; l < 3; l++) for (let n = 0; n < 5 - 2 * l; n++) K.u(1 + l + n, 6 + l, 0, l); K.zayif = [2, 0]; } },
  { id: 'ficiYigini', ad: 'Fıçı Yığını', ip: 'Fıçılar yuvarlanır: alt sıranın kenarına vur.', f(K, d, r) {
    for (let l = 0; l < 4; l++) for (let n = 0; n < 6 - l; n++) K.p(n + l / 2, l, (n + l) % 2 ? 'ksFiciC' : 'ksFiciKC'); K.kiris(1, 4, 4); K.u(2, 5).u(3, 5); K.zayif = [0, 0]; } },
  { id: 'fener', ad: 'Deniz Feneri', dar: 1, ip: 'İnce gövde uzun: en alttan vur, fener devrilir.', f(K, d, r) {
    K.kutu(0, 3, 0, 0, 0); const H = ri(r, 6, 7 + Math.round(2 * d)); K.kutu(1, 2, 1, H - 1, 0); K.p(1, H, K.T.v).p(2, H, K.T.v); K.zayif = [1, 1]; } },
  { id: 'kaleKapisi', ad: 'Kale Kapısı', ip: 'Kapı kemeri sağlam: yan kulelerin altını hedefle.', f(K, d, r) {
    const T = ri(r, 4, 5 + Math.round(2 * d)); K.kutu(0, 1, 0, T - 1, 0); K.p(2, 0, 'ksKemerC'); K.kutu(5, 6, 0, T - 1, 0); K.kutu(2, 4, 2, 3, 0); K.u(0, T).u(6, T); K.p(3, 4, K.T.v); K.zayif = [1, 0]; } },
  { id: 'hisar', ad: 'Hisar', dar: 1, ip: 'Hisarın içi boş: bir duvarı kır, içerdeki hazine düşer.', f(K, d, r) {
    K.dp = 4; const H = ri(r, 3, 4 + Math.round(d)); for (let j = 0; j < H; j++) for (let i = 0; i < 4; i++) for (let k = 0; k < 4; k++) { const ic = i > 0 && i < 3 && k > 0 && k < 3; if (ic && j > 0) continue; K.p(i, j, ic ? K.T.v : K.T.u[(i + j + k) % K.T.u.length], 0, k, k); }
    K.zayif = [1, 0]; } },
  { id: 'domino', ad: 'Domino Sırası', ip: 'Öndeki ilk sütunu devir, arkadakiler sırayla yıkılır.', f(K, d, r) {
    for (const i of [0, 2, 4, 6]) { K.kol(i, 0, 2); K.u(i, 2); } K.zayif = [0, 0]; } },
  { id: 'pencere', ad: 'Pencereli Duvar', ip: 'Pencere lentoları zayıf: lento altındaki taşı vur.', f(K, d, r) {
    const H = ri(r, 2, 3), b = K.T.b4 === 'uz4H' ? 'ksTas4C' : K.T.b4; for (const i of [0, 3, 4, 7]) { K.kutu(i, i, 0, H - 1, 0); K.kutu(i, i, H + 1, H + 2, 0); } K.p(0, H, b).p(4, H, b).p(0, H + 3, b).p(4, H + 3, b); K.zayif = [3, 0]; } },
  { id: 'basamak', ad: 'Basamak Adalar', cok: 1, ip: 'Alçak adadan başla, yüksek adaya kemerden vur.', f(K, d, r) {
    K.kutu(0, 2, 0, ri(r, 3, 5), 0); K.kutu(0, 1, 0, ri(r, 2, 4), 1); const y2 = ri(r, 1, 2) + 0.5 * ri(r, 0, 1);
    return { pl: r() < 0.5 ? [{ x: -4.3, z: 0 }, { x: 4.3, z: 0, y: y2 }] : [{ x: -4.3, z: 0, y: y2 }, { x: 4.3, z: 0 }] }; } },
  { id: 'kumSaati', ad: 'Kum Saati', dar: 1, ip: 'Bel ince: belin altını vur, üst hazne düşer.', f(K, d, r) {
    K.kutu(0, 3, 0, 1, 0); K.kutu(1, 2, 2, 3, 0); const j = K.kiris(0, 4, 4); K.kutu(0, 3, j, j + 1, 0); K.zayif = [1, 2]; } },
  { id: 'ev', ad: 'Çatılı Ev', ip: 'Duvarın köşe bloğu çatıyı taşır.', f(K, d, r) {
    K.kutu(0, 5, 0, 2, 0); K.kiris(0, 3, 3); K.kiris(3, 3, 3); for (let l = 0; l < 3; l++) for (let n = 0; n < 5 - 2 * l + (l ? 1 : 0) - (l ? 1 : 0); n++) K.u(0.5 + l + n, 3 + olc(K.T.b3)[1] + l, 0, l); K.zayif = [0, 0]; } },
  { id: 'gemi', ad: 'Korsan Gemisi', ip: 'Direği vur, yelken güverteye devrilir.', f(K, d, r) {
    K.kutu(1, 5, 0, 0, 0); K.p(0, 1, 'ksTas4C').p(4, 1, 'ksTas3C'); const j = 2; K.kol(3, j, 4, 0, 'ksDirekC'); K.u(3, j + 4); K.kutu(2, 2, j, j + 1, 0); K.kutu(4, 4, j, j + 1, 0);
    K.u(0, j).u(6, j); K.zayif = [3, j]; } },
  { id: 'agac', ad: 'Koca Ağaç', dar: 1, ip: 'Gövdeyi kır, tepe yere iner.', f(K, d, r) {
    K.kutu(1, 2, 0, ri(r, 2, 3), 0); const h = yukseklik(K.c); const j = K.kiris(0, h, 4); K.kutu(0, 3, j, j + 1, 0); K.kutu(1, 2, j + 2, j + 2, 0); K.zayif = [1, 0]; } },
  { id: 'orgu', ad: 'Tuğla Örgüsü', ip: 'Örgüde tek bloklar kenardadır: kenarı sök, sıra çözülür.', f(K, d, r) {
    const H = ri(r, 4, 5 + Math.round(2 * d)); for (let j = 0; j < H; j++) { if (j % 2 === 0) { K.p(0, j, K.T.b2 === 'ksKalas2C' ? 'ksTas2C' : K.T.b2); K.p(2, j, K.T.b2 === 'ksKalas2C' ? 'ksTas2C' : K.T.b2); K.p(4, j, K.T.b2 === 'ksKalas2C' ? 'ksTas2C' : K.T.b2); } else { K.u(0, j); K.p(1, j, K.T.b2 === 'ksKalas2C' ? 'ksTas2C' : K.T.b2); K.p(3, j, K.T.b2 === 'ksKalas2C' ? 'ksTas2C' : K.T.b2); K.u(5, j); } } K.zayif = [0, 1]; } },
  { id: 'kuleKume', ad: 'Kule Kümesi', ip: 'Kuleler omuz omuza: en uzununu yana devir, komşularını da götürür.', f(K, d, r) {
    const hs = [ri(r, 2, 4), ri(r, 4, 6 + Math.round(d)), ri(r, 3, 5), ri(r, 2, 4)]; hs.forEach((h, n) => { K.kutu(n * 2, n * 2 + 1, 0, h - 1, 0); K.kiris(n * 2, h, 2); }); K.zayif = [2, 0]; } },
  { id: 'kristal', ad: 'Kristal Taç', ip: 'Buz kaygandır: yandan vur, taç kayıp düşer.', f(K, d, r) {
    for (let l = 0; l < 5; l++) for (let n = 0; n < 6 - l; n++) K.p(n + l / 2, l, l % 2 ? 'ksBuzC' : 'oyLC'); K.p(2.5, 5, 'oyAC'); K.zayif = [0, 0]; } },
  { id: 'kuleliDuvar', ad: 'Kuleli Duvar', ip: 'Ortadaki kule duvara yaslı: duvarı aç, kule yıkılır.', f(K, d, r) {
    K.kutu(0, 6, 0, 1, 0); K.kutu(2, 4, 2, 3 + Math.round(2 * d), 0); const h = yukseklik(K.c); K.kiris(2, h, 3); K.u(0, 2).u(6, 2); K.zayif = [3, 0]; } },
  { id: 'kademeli', ad: 'Kademeli Duvar', ip: 'Duvar kademeli: en yüksek kademenin altına vur.', f(K, d, r) {
    [2, 2, 3, 3, 4, 4, 4].forEach((h, i) => K.kutu(i, i, 0, h - 1, 0)); K.kiris(4, 4, 3); K.zayif = [5, 0]; } },
  { id: 'katBina', ad: 'Kat Kat Bina', ip: 'Katlar uç sütunlara oturur: alt kattaki bir sütunu kır.', f(K, d, r) {
    const n = ri(r, 2, 3 + Math.round(d)); let j = 0; for (let m = 0; m < n; m++) { K.kol(0, j, 2); K.kol(3, j, 2); K.u(1, j).u(2, j); j = K.kiris(0, j + 2, 4); } K.u(1, j).u(2, j); K.zayif = [0, 0]; } },
  { id: 'sehir', ad: 'Şehir Silueti', ip: 'En yüksek binayı yandakine devir.', f(K, d, r) {
    let i = 0; while (i < 7) { const w = ri(r, 1, 2), h = ri(r, 2, 5 + Math.round(2 * d)); K.kutu(i, Math.min(6, i + w - 1), 0, h - 1, 0); i += w; } K.zayif = [3, 0]; } },
  { id: 'sato', ad: 'Şato', ip: 'Ana burcun altındaki TNT kapısını hedefle.', f(K, d, r) {
    K.kutu(0, 6, 0, 1, 0); K.kutu(0, 0, 2, 3, 0); K.kutu(6, 6, 2, 3, 0); K.kutu(2, 4, 2, 4 + Math.round(d), 0); const h = yukseklik(K.c.filter((c) => c[0] === 3)); K.p(3, h, K.T.v); K.zayif = [3, 0]; } },
  { id: 'minare', ad: 'Minareler', ip: 'İnce minareler: ortadaki kubbeyi düşürmek için yan minareleri dev.', f(K, d, r) {
    const H = ri(r, 5, 6 + Math.round(2 * d)); K.kutu(0, 0, 0, H, 0); K.kutu(6, 6, 0, H, 0); K.kutu(2, 4, 0, 2, 0); K.kiris(2, 3, 3); K.u(3, 3 + olc(K.T.b3)[1]); K.zayif = [0, 0]; } },
  { id: 'kemerliKule', ad: 'Kemerli Kule', ip: 'Kemerler üst üste: en alttaki kemerin ayağı kilit.', f(K, d, r) {
    let j = 0; const n = ri(r, 2, 3); for (let m = 0; m < n; m++) { K.p(1, j, 'ksKemerC'); K.u(0, j).u(0, j + 1).u(4, j).u(4, j + 1); j += 2; K.p(0, j, 'ksTas4C'); K.u(4, j); j += 1; } K.u(2, j); K.zayif = [0, 0]; } },
  { id: 'altinKasa', ad: 'Altın Kasa', ip: 'Kasanın içi altın dolu: üst kapağı kır.', f(K, d, r) {
    K.dp = 3; for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) { const ic = i > 0 && i < 4 && k === 1; K.p(i, j, ic ? 'oyAC' : K.T.u[(i + j + k) % K.T.u.length], 0, k, k); } K.kiris(0, 3, 4); K.u(4, 3); K.zayif = [2, 3]; } },
  { id: 'hac', ad: 'Rüzgâr Gülü', dar: 1, ip: 'Kolları taşıyan gövde: tepeye değil gövdeye vur.', f(K, d, r) {
    K.kutu(1, 2, 0, 3, 0); const j = K.kiris(0, 4, 4); K.u(0, j).u(3, j); K.kutu(1, 2, j, j + 2, 0); K.zayif = [1, 0]; } },
  { id: 'kanatli', ad: 'Kanatlı Kale', ip: 'Kanatlar alçak: önce ana kulenin altını oy.', f(K, d, r) {
    K.kutu(2, 4, 0, 4 + Math.round(2 * d), 0); K.kutu(0, 1, 0, 1, 0); K.kutu(5, 6, 0, 1, 0); K.u(0, 2).u(6, 2); K.zayif = [3, 0]; } },
  { id: 'suKulesi', ad: 'Su Kulesi', dar: 1, ip: 'Depo dört ayakta: bir ayağı kır, depo devrilir.', f(K, d, r) {
    K.dp = 3; for (const i of [0, 3]) { K.p(i, 0, K.T.kol, 0, 0, 2); K.p(i, 2, K.T.kol, 0, 0, 2); }
    K.p(0, 4, K.T.b4, 0, 0, 2); for (let j = 5; j < 7; j++) for (let i = 0; i < 4; i++) K.p(i, j, K.T.u[(i + j) % K.T.u.length], 0, 0, 2); K.zayif = [0, 0]; } },
  { id: 'saray', ad: 'Saray', ip: 'Sarayın iki kubbesi ortadaki avluyla bağlı: avluyu boşalt.', f(K, d, r) {
    K.kutu(0, 6, 0, 0, 0); K.kutu(0, 2, 1, 2, 0); K.kutu(4, 6, 1, 2, 0); K.p(1, 3, K.T.v).p(5, 3, K.T.v); K.p(3, 1, K.T.v); K.u(0, 3).u(2, 3).u(4, 3).u(6, 3); K.zayif = [3, 1]; } },
  { id: 'tunel', ad: 'Tünel', ip: 'Tünelin tavanı kemerlere dayanır: ayaklardan birini vur.', f(K, d, r) {
    K.p(0, 0, 'ksKemerC').p(3, 0, 'ksKemerC'); K.u(6, 0).u(6, 1); K.p(0, 2, 'ksTas4C').p(4, 2, 'ksTas3C'); K.kutu(1, 5, 3, 3 + Math.round(d), 0); K.zayif = [6, 0]; } },
  { id: 'dikiliTas', ad: 'Dikili Taşlar', ip: 'Lentolar ayaklara dengeli: bir ayağı vur, lento düşer.', f(K, d, r) {
    for (const i of [0, 3, 4, 7]) K.kol(i, 0, 4, 0, 'ksSutunC'); const b = K.T.b4 === 'uz4H' ? 'ksTas4C' : K.T.b4; K.p(0, 4, b).p(4, 4, b); K.u(1, 5).u(6, 5); K.zayif = [3, 0]; } },
  { id: 'ciftKopru', ad: 'Çift Köprü', ip: 'İki köprü üst üste: alt köprünün ayağı ikisini taşır.', f(K, d, r) {
    const b = K.T.b4 === 'uz4H' ? 'ksTas4C' : K.T.b4; for (const i of [0, 3, 4, 7]) K.kutu(i, i, 0, 1, 0); K.p(0, 2, b).p(4, 2, b); for (const i of [1, 3, 4, 6]) K.kutu(i, i, 3, 4, 0); K.p(1, 5, 'ksTas3C').p(4, 5, 'ksTas3C'); K.u(2, 6).u(5, 6); K.zayif = [0, 0]; } },
  { id: 'cerceve', ad: 'Çerçeve', ip: 'Çerçevenin üst kirişi ince: yan ayağı kır.', f(K, d, r) {
    const h = ri(r, 3, 4); K.kutu(0, 0, 0, h - 1, 0); K.kutu(3, 3, 0, h - 1, 0); K.kiris(0, h, 4); K.u(1, 0).u(2, 0).p(1, 1, K.T.v); K.u(1, h + 1).u(2, h + 1); K.zayif = [0, 0]; } },
  { id: 'yildizKule', ad: 'Yıldız Kulesi', dar: 1, ip: 'Tepede yıldız var: kuleyi alttan devir, yıldız kendiliğinden düşer.', f(K, d, r) {
    const H = ri(r, 5, 7 + Math.round(2 * d)); K.kutu(0, 2, 0, H - 1, 0, (i, j) => (j % 3 === 2 ? K.T.s : K.T.u[(i + j) % K.T.u.length])); K.p(1, H, 'ksYildizC'); K.zayif = [1, 0]; } },
  { id: 'teras', ad: 'Teraslı Tepe', ip: 'Teraslar birbirine dayalı: en alttaki terası boşalt.', f(K, d, r) {
    K.kutu(0, 6, 0, 0, 0); K.kutu(2, 6, 1, 1, 0); K.kutu(3, 6, 2, 2, 0); K.kiris(3, 3, 4); K.kutu(5, 6, 3 + olc(K.T.b4)[1], 4 + olc(K.T.b4)[1], 0); K.zayif = [2, 1]; } },
  { id: 'bayrak', ad: 'Bayrak Direği', dar: 1, ip: 'Direk dar bir kaideye oturur: kaideyi yandan vur.', f(K, d, r) {
    K.kutu(0, 2, 0, 0, 0); const j = K.kol(1, 1, 6); K.p(1, j, K.T.v); K.kutu(0, 0, 1, 2, 0); K.kutu(2, 2, 1, 2, 0); K.zayif = [1, 1]; } },
  { id: 'kuyu', ad: 'Kuyu', ip: 'Kuyunun çatısı iki direğe bağlı: direklerden birini kır.', f(K, d, r) {
    K.kutu(0, 3, 0, 1, 0); K.kol(0, 2, 2); K.kol(3, 2, 2); const j = K.kiris(0, 4, 4); K.p(1, 2, K.T.v); K.u(1, j).u(2, j); K.zayif = [0, 2]; } }
];
export const SABLON_SAY = SABLON.length;
// ---------------- v13.5 ANIT VITRINLERI (Adem 6 Ara, 24 referans gorsel: "boyle ihtisamli yapilar istiyorum, cilız olmasin") ----------------
// 8 sutun x 9-10 kat, 2 sira derin; tam genislik kirisler (tas / buz / ahsap) arasinda kavanoz ve sise raflari, fici / tas / sutun ayaklar,
// gomulu TNT cekirdegi, tepede yildiz taci. Buyutme / boyama uygulanmaz (tasarim oldugu gibi). Kapatma: ?anit=0
const ANIT = !(typeof location !== 'undefined' && /[?&]anit=0/.test(location.search));
const KR = ['K', 'M', 'S', 'Y', 'P', 'T'], OYR = ['oyKC', 'oyMC', 'oySC', 'oyYC', 'oyTC', 'oyPC', 'oyNC'];
const karis = (r, a) => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
// renk deseni: 'grup' (ikiserli ayni renk), 'ayna' (ortaya gore simetrik), 'karisik'
function renkler(r, n = 8) { const R = karis(r, KR), m = Math.floor(r() * 3);
  return Array.from({ length: n }, (_, i) => m === 0 ? R[Math.floor(i / 2) % R.length] : m === 1 ? R[Math.min(i, n - 1 - i) % R.length] : R[i % R.length]); }
// sutunu h yukseklik doldur: kvL (3) / kvU (2) / kj (1) kavanozlarla ya da birim blokla
function sutun(K, i, j, h, tur, renk, k0, k1) {
  let y = j, kal = h;
  while (kal > 1e-6) { let t;
    if (tur === 'kvL' && kal >= 3) t = 'kvL' + renk; else if ((tur === 'kvL' || tur === 'kvU') && kal >= 2) t = 'kvU' + renk; else if (/^(kvL|kvU|kj)$/.test(tur)) t = 'kj' + renk;
    else t = olc(tur)[1] > kal ? 'ksSandikC' : tur;
    K.p(i, y, t, 0, k0, k1); y += olc(t)[1]; kal -= olc(t)[1]; }
}
const raf = (K, j, h, f, i0 = 0, i1 = 7) => { for (let i = i0; i <= i1; i++) { const [tur, renk] = f(i); if (tur) sutun(K, i, j, h, tur, renk); } return j + h; };
const kiris8 = (K, j, t, i0 = 0) => { K.p(i0, j, t).p(i0 + 4, j, t); return j + 1; };
const KIRIS = ['ksTas4C', 'uz4L', 'uz4H'];
const kirisSec = (r, n) => karis(r, KIRIS).concat(KIRIS).slice(0, n);
const tac = (K, j, f) => { for (let i = 0; i <= 7; i++) { const t = f(i); if (t) K.p(i, j, t, 0, 0, 0); } };
const ANITLAR = [
  { id: 'kavanozRafi', ad: 'Kavanoz Rafı', ip: 'Rafların ortasında TNT var: orta sırayı patlat, raflar çöker.', f(K, d, r) {
    K.dp = 2; const B = kirisSec(r, 4), R1 = renkler(r), R2 = renkler(r), R3 = renkler(r), O = karis(r, OYR);
    let j = raf(K, 0, 2, (i) => ['kvU', R1[i]]); j = kiris8(K, j, B[0]);
    j = raf(K, j, 1, (i) => [O[Math.floor(i / 2) % O.length]]); j = kiris8(K, j, B[1]);
    j = raf(K, j, 2, (i) => (i === 3 || i === 4 ? ['ksTNTC'] : ['kvU', R2[i]])); j = kiris8(K, j, B[2]);
    j = raf(K, j, 1, (i) => ['kj', R3[i]]); tac(K, j, (i) => (i === 3 || i === 4 ? 'ksYildizC' : i === 0 || i === 7 ? null : 'kj' + R1[7 - i]));
    K.zayif = [3, 5]; } },
  { id: 'kemerVitrin', ad: 'Buz Ayaklı Vitrin', ip: 'Alttaki TNT kulesi bütün rafları sarsar: ortaya vur.', f(K, d, r) {
    K.dp = 2; const B = kirisSec(r, 3), R1 = renkler(r), R2 = renkler(r), R3 = renkler(r);
    for (const i of [0, 2, 5, 7]) sutun(K, i, 0, 2, 'kvU', R3[i]); for (const i of [1, 6]) sutun(K, i, 0, 2, 'ksBuzC'); sutun(K, 3, 0, 2, 'ksTNTC'); sutun(K, 4, 0, 2, 'ksTNTC');
    let j = kiris8(K, 2, B[0]);
    j = raf(K, j, 2, (i) => (i === 3 || i === 4 ? ['ksTNTC'] : ['kvU', R2[i]])); j = kiris8(K, j, B[1]);
    j = raf(K, j, 1, (i) => ['kj', R3[i]]); j = kiris8(K, j, B[2]);
    tac(K, j, (i) => (i === 3 || i === 4 ? 'ksYildizC' : 'kj' + R1[i])); K.zayif = [3, 0]; } },
  { id: 'ficiKale', ad: 'Fıçı Burçlu Kale', ip: 'Kale iki fıçı kulesine dayanır: ortadaki TNT çekirdeğini patlat.', f(K, d, r) {
    K.dp = 2; const R1 = renkler(r), R2 = renkler(r), buz = r() < 0.5;
    raf(K, 0, 1, () => ['ksSandikC']); for (const i of [0, 7]) sutun(K, i, 1, 6, i ? 'ksFiciKC' : 'ksFiciC');
    raf(K, 1, 2, (i) => ['kvU', R1[i]], 1, 6); K.p(1, 3, buz ? 'ksBuz3C' : 'ksKalas3C').p(4, 3, buz ? 'ksBuz3C' : 'ksKalas3C');
    const j3 = buz ? 4 : 3.5; raf(K, j3, 2, (i) => (i === 3 || i === 4 ? ['ksTNTC'] : ['kvU', R2[i]]), 1, 6);
    if (buz) K.p(1, 6, 'ksBuz3C').p(4, 6, 'ksBuz3C'); else { raf(K, 5.5, 1, (i) => ['kj', R1[i]], 1, 6); K.p(1, 6.5, 'ksKalas3C').p(4, 6.5, 'ksKalas3C'); }
    const j = kiris8(K, 7, 'ksTas4C'); tac(K, j, (i) => (i < 2 || i > 5 ? 'ksYildizC' : 'kj' + R2[i])); K.zayif = [3, 4]; } },
  { id: 'sutunTapinak', ad: 'Sütunlu Vitrin', ip: 'Sütunların arasındaki şişeler ince: bir şişe sırasını kır, çatı kayar.', f(K, d, r) {
    K.dp = 2; const R1 = renkler(r), O = karis(r, OYR), mor = r() < 0.5;
    raf(K, 0, 1, (i) => [i === 1 || i === 6 ? 'ksTNTC' : 'ksBuzC']);
    raf(K, 1, 4, (i) => (i % 2 === 0 ? [((i / 2) % 2) ^ mor ? 'ksMorSutunC' : 'ksSutunC'] : ['kvU', R1[i]]));
    let j = kiris8(K, 5, r() < 0.5 ? 'uz4L' : 'uz4H');
    j = raf(K, j, 1, (i) => (i >= 3 && i <= 4 ? ['ksTNTC'] : [O[i % O.length]]));
    raf(K, j, 1, (i) => ['kj', R1[7 - i]], 1, 6); raf(K, j + 1, 1, (i) => ['kj', R1[i]], 2, 5); tac(K, j + 2, (i) => (i === 3 || i === 4 ? 'ksYildizC' : null));
    K.zayif = [3, 6]; } },
  { id: 'mozaikVitrin', ad: 'Mozaik Vitrin', ip: 'Mozaiğin üstündeki TNT sırası taş kirişi uçurur.', f(K, d, r) {
    K.dp = 2; const R1 = renkler(r), O = karis(r, OYR).slice(0, 4), uz = r() < 0.5;
    raf(K, 0, 1, () => ['ksSandikC']);
    sutun(K, 0, 1, 6, uz ? 'kvL' : 'kvU', R1[0]); sutun(K, 7, 1, 6, uz ? 'kvL' : 'kvU', R1[7]); sutun(K, 1, 1, 6, 'kvU', R1[1]); sutun(K, 6, 1, 6, 'kvU', R1[6]);
    for (let y = 1; y <= 6; y++) for (let i = 2; i <= 5; i++) K.p(i, y, (y === 2 || y === 5) && (i === 3 || i === 4) ? 'ksTNTC' : (y + i) % 3 === 0 ? O[(Math.floor((i - 2) / 2) + Math.floor((y - 1) / 2)) % O.length] : 'kj' + R1[(Math.floor((i - 2) / 2) * 2 + Math.floor((y - 1) / 2) + 3) % 8]);
    let j = kiris8(K, 7, r() < 0.5 ? 'uz4L' : 'ksTas4C'); raf(K, j, 1, (i) => (i >= 2 && i <= 5 ? ['ksTNTC'] : ['kj', R1[i]]));
    tac(K, j + 1, (i) => (i === 0 || i === 7 ? 'ksYildizC' : null)); K.zayif = [3, 8]; } },
  { id: 'ikizVitrin', ad: 'İkiz Vitrin', ip: 'İki kule yan yana: alt sandıkları kır, şişeler devrilir.', f(K, d, r) {
    K.dp = 2; const R1 = renkler(r), R2 = renkler(r), O = karis(r, OYR);
    // sol kule (0-2): sandik, uzun sise, sise, oyuncak
    raf(K, 0, 2, () => ['ksSandikC'], 0, 2); raf(K, 2, 3, (i) => ['kvL', R1[i]], 0, 2); raf(K, 5, 2, (i) => ['kvU', R2[i]], 0, 2); raf(K, 7, 2, (i) => ['kj', R1[7 - i]], 0, 2);
    // sag kule (5-7): tas, buz, sise, kavanoz, oyuncak, yildiz
    raf(K, 0, 1, () => ['ksSandikC'], 5, 7); raf(K, 1, 2, () => ['ksBuzC'], 5, 7); raf(K, 3, 2, (i) => ['kvU', R1[i]], 5, 7); raf(K, 5, 1, (i) => ['kj', R2[i]], 5, 7); raf(K, 6, 3, (i) => (i === 6 ? [O[1]] : ['kj', R2[7 - i]]), 5, 7);
    K.s(1, 1, 'ksTNTC').s(6, 2, 'ksTNTC'); tac(K, 9, (i) => (i <= 2 || i >= 5 ? 'ksYildizC' : null)); K.zayif = [1, 1]; } },
  { id: 'barutRafi', ad: 'Barut Rafı', ip: 'Uzun şişelerin ortasındaki TNT kulesi bütün rafı yıkar.', f(K, d, r) {
    K.dp = 2; const B = kirisSec(r, 2), R1 = renkler(r), R2 = renkler(r), R3 = renkler(r);
    raf(K, 0, 2, () => ['ksSandikC']);
    let j = raf(K, 2, 3, (i) => (i === 3 || i === 4 ? ['ksTNTC'] : ['kvL', R1[i]])); j = kiris8(K, j, 'ksTas4C');
    j = raf(K, j, 2, (i) => ['kvU', R2[i]]); j = kiris8(K, j, B[1]);
    raf(K, j, 1, (i) => (i === 0 || i === 7 ? ['ksSandikC'] : ['kj', R3[i]])); tac(K, j + 1, (i) => (i === 0 || i === 7 || i === 3 || i === 4 ? 'ksYildizC' : null));
    K.zayif = [3, 2]; } },
  { id: 'piramitVitrin', ad: 'Kavanoz Piramidi', ip: 'Taş kirişin üstündeki TNT sırası piramidi havaya uçurur.', f(K, d, r) {
    K.dp = 2; const R1 = renkler(r), R2 = renkler(r), O = karis(r, OYR);
    let j = raf(K, 0, 2, (i) => ['kvU', R1[i]]); j = kiris8(K, j, 'ksTas4C'); j = kiris8(K, j, r() < 0.5 ? 'uz4L' : 'ksTas4C');
    j = raf(K, j, 1, (i) => (i >= 2 && i <= 4 ? ['ksTNTC'] : [O[i % O.length]])); j = raf(K, j, 1, (i) => [O[(i + 3) % O.length]]);
    raf(K, j, 1, (i) => ['kj', R2[i]], 1, 6); raf(K, j + 1, 1, (i) => ['kj', R1[i]], 2, 5); raf(K, j + 2, 1, (i) => ['kj', R2[7 - i]], 3, 4);
    tac(K, j + 3, (i) => (i === 3 ? 'ksYildizC' : i === 4 ? 'ksYildizC' : null)); K.zayif = [3, 4]; } },
  { id: 'ficiRafi', ad: 'Fıçılı Kiler', ip: 'Kilerin ortasındaki dört TNT rafları ikiye böler.', f(K, d, r) {
    K.dp = 2; const R1 = renkler(r), R2 = renkler(r);
    for (const i of [0, 7]) sutun(K, i, 0, 3, i ? 'ksFiciKC' : 'ksFiciC'); raf(K, 0, 3, (i) => [(i + 0) % 2 ? 'ksFiciKC' : 'ksFiciC'], 1, 6); K.s(2, 0, 'ksTNTC').s(5, 0, 'ksTNTC');
    let j = kiris8(K, 3, 'uz4H');
    j = raf(K, j, 2, (i) => (i === 3 || i === 4 ? ['ksTNTC'] : ['kvU', R1[i]])); j = kiris8(K, j, 'uz4H');
    j = raf(K, j, 1, (i) => (i === 0 || i === 7 ? ['ksFiciC'] : ['kj', R2[i]])); j = kiris8(K, j, r() < 0.5 ? 'uz4L' : 'ksTas4C');
    tac(K, j, (i) => (i === 3 || i === 4 ? 'ksYildizC' : i % 3 === 0 ? 'ksSandikC' : 'kj' + R1[i])); K.zayif = [3, 4]; } }
];
if (ANIT) for (const a of ANITLAR) SABLON.push(Object.assign({ anit: 1 }, a));
const YEDEK = ['ikizKule', 'ciftPlatform', 'basamak', 'hac', 'bayrak', 'agac', 'avize', 'gemi', 'pencere', 'yildizKule', 'kuyu', 'domino'];
const SB = Object.fromEntries(SABLON.map((s) => [s.id, s]));

// ---------------- engeller (oyun.js ENGACIL ile ayni acilis sirasi) ----------------
const ENGACIL = [['kurek', 12], ['kalkan', 21], ['cark', 24], ['kayan', 31], ['capa', 42], ['surgu', 55], ['yukari', 68], ['papagan', 82], ['gulle', 97], ['balon', 113], ['fici3', 131], ['yengec', 152], ['ahtapot', 174], ['donerkapi', 198], ['martilar', 226]];
const ENG2 = new Set(['papagan', 'gulle', 'balon', 'fici3', 'yengec', 'ahtapot', 'donerkapi', 'martilar', 'cark']);   // engel4 (ek top 2)

// ---------------- bolum rolu (dalga) ----------------
// rol: 'kaptan' | 'zor' | 'rahat' | 'altin' | 'akici'
export function rol(L) {
  const P = egPlan(L);
  if (P.tip === 'kaptan') return 'kaptan';
  if (P.tip === 'altin') return 'altin';
  if (P.etiket) return 'zor';
  if (P.rahat) return 'rahat';
  return 'akici';
}

// ---------------- sablon sirasi: art arda 5 bolumde ayni sablon yok ----------------
let SIRA = null;
function sira() {
  if (SIRA) return SIRA;
  SIRA = {}; const son = [], r = mul32(20261206);
  for (let L = 51; L <= SON; L++) {
    const ro = rol(L); if (ro === 'kaptan') { son.push('kaptan'); continue; }
    let aday = SABLON.filter((s) => !son.slice(-5).includes(s.id));
    if (ro === 'rahat') aday = aday.filter((s) => !s.cok && s.id !== 'tahterevalli');
    if (ro === 'zor') aday = aday.filter((s) => s.id !== 'domino');
    if (ANIT) { const an = aday.filter((s) => s.anit); if (an.length && r() < 0.75) aday = an; }   // v13.5: bolumlerin ~%75'i anit vitrin
    // az kullanilani one al (esit dagilim)
    const say = (id) => SIRA['n_' + id] || 0, en = Math.min(...aday.map((s) => say(s.id)));
    const havuz = aday.filter((s) => say(s.id) <= en + 1);
    const s = havuz[Math.floor(r() * havuz.length)];
    SIRA[L] = s.id; SIRA['n_' + s.id] = say(s.id) + 1; son.push(s.id);
  }
  return SIRA;
}
// 15-25 (v13.2): ilk sekil bolumlerinin yerine sakin, ogretici sablonlar (art arda tekrar yok)
const ILKS = { 15: 'piramit', 16: 'ikizKule', 17: 'kaleBurcu', 18: 'ev', 19: 'kopru', 20: 'tapinak', 21: 'merdiven', 22: 'avize', 23: 'ciftPlatform', 24: 'kuleKume', 25: 'gemi' };
if (ANIT) Object.assign(ILKS, { 18: 'kavanozRafi', 20: 'sutunTapinak', 22: 'piramitVitrin', 24: 'ficiKale' });   // v13.5
export const sablonOf = (L) => (ILKS[L] || (L >= 51 && L <= SON ? sira()[L] || null : null));

let ENGS = null;
function engelSira() {
  if (ENGS) return ENGS;
  ENGS = {}; const son = [], r = mul32(777);
  for (let L = ILK; L <= SON; L++) {
    const ro = rol(L); let e = null; const ac = ENGACIL.filter(([, l]) => l <= L), yeni = ac.find(([, l]) => l === L);
    if (yeni) e = yeni[0];
    else if (ro !== 'rahat' && ro !== 'altin') { const p = ro === 'zor' || ro === 'kaptan' ? 0.7 : Math.min(0.55, 0.3 + L / 3000); if (r() < p) { const ad = ac.map((a) => a[0]).filter((t) => !son.slice(-4).includes(t)); if (ad.length) e = ad[Math.floor(r() * ad.length)]; } }
    ENGS[L] = e; son.push(e || '-');
  }
  return ENGS;
}

// ---------------- yardimcilar ----------------
function temaOf(L, r) { return TEMALAR[(Math.floor(L / 3) + Math.floor(r() * 2)) % TEMALAR.length]; }
function zorluk(L) { return Math.min(1, Math.max(0, Math.log(L / 25) / Math.log(80))); }
// zayif nokta ya da rahat bolumde TNT: on siradaki (k=0) hucrelerden
function tntEkle(K, n, r) {
  const ad = K.c.filter((c) => c[2] === 0 && olc(c[3])[0] === 1 && olc(c[3])[1] === 1 && !/TNT|Yildiz|oyA/.test(c[3]));
  if (K.zayif) { const z = ad.find((c) => Math.abs(c[0] - K.zayif[0]) < 0.6 && Math.abs(c[1] - K.zayif[1]) < 0.6); if (z) { z[3] = 'ksTNTC'; n--; } }
  for (let m = 0; m < n && ad.length; m++) { const c = ad.splice(Math.floor(r() * ad.length), 1)[0]; if (c[3] !== 'ksTNTC') c[3] = 'ksTNTC'; }
}
// agir yapi (kemer ya da sert pay > %25) ve TNT yoksa: zayif noktaya (yoksa on siranin alt ortasina) gomulu TNT -> bot / oyuncu cozebilsin
const SERTR = /^(ksTas|ksKemer|ksYildiz|oyAC|ksSutun)/;
function agirTNT(K, zorla) {
  if (K.c.some((c) => /TNT/.test(c[3]))) return;
  const sert = K.c.filter((c) => SERTR.test(c[3])).length / Math.max(1, K.c.length), kemer = K.c.some((c) => /Kemer/.test(c[3]));
  if (!zorla && !kemer && sert <= 0.25) return;
  const ad = K.c.filter((c) => c[2] === 0 && olc(c[3])[0] === 1 && olc(c[3])[1] === 1 && !SERTR.test(c[3]));
  if (!ad.length) return;
  const cx = ad.reduce((a, c) => a + c[0], 0) / ad.length;
  const z = K.zayif ? ad.find((c) => Math.abs(c[0] - K.zayif[0]) < 0.6 && Math.abs(c[1] - K.zayif[1]) < 0.6) : null;
  const t = z || ad.sort((a, b) => (a[1] - b[1]) * 3 + Math.abs(a[0] - cx) - Math.abs(b[0] - cx))[0];
  for (const c of K.c) if (c[0] === t[0] && c[1] === t[1] && c[4] === t[4] && c[2] === 0) c[3] = 'ksTNTC';
}
// sert malzeme payi: zorlukla birim bloklarin bir kismi tas
function sertlestir(K, oran, r) { if (oran <= 0) return; for (const c of K.c) if (olc(c[3])[0] === 1 && olc(c[3])[1] === 1 && /^(ksSandik|oy[KMSYTPNBELZG]C|ksBuz|ksFici)/.test(c[3]) && r() < oran) c[3] = c[1] < 2 ? 'ksTasC' : c[3]; }
// hareket: dar yapi doner, digerleri kayar / iner kalkar
function hareket(Y, K, s, ro, r, L) {
  if (Y.pl && Y.pl.length > 1) { if (ro !== 'rahat' && r() < 0.6) { const n = Y.pl.length > 2 ? 1 : Math.floor(r() * 2); Y.pl[n].asn = { a: 0.9 + 0.4 * r(), h: 0.9 }; } return; }
  if (Y.denge || ro === 'rahat' || ro === 'altin') return;
  const p = ro === 'zor' || ro === 'kaptan' ? 0.85 : 0.72; if (r() > p) return;
  const W = genislik(K.c);
  if (W <= 4 && K.dp >= 2 && r() < 0.65) { Y.don = +(0.32 + 0.18 * r()).toFixed(2); return; }
  Y.pl = [{ x: 0, z: 0 }]; if (r() < 0.55) Y.pl[0].kay = { a: +(W >= 7 ? 0.7 : 1.2 + 0.8 * r()).toFixed(2), h: +(0.8 + 0.4 * zorluk(L)).toFixed(2) }; else Y.pl[0].asn = { a: +(1.1 + 0.4 * r()).toFixed(2), h: 0.85 };
}

// ---------------- 26-50: el yapimi (her biri kendi zayif noktasiyla) ----------------
// e(K, r) yapiyi kurar; donus { pl, don, denge } istege bagli
const E = (ad, ip, tema, e, ek = {}) => ({ ad, ip, tema, e, ...ek });
export const EL = {
  26: E('Kubbeli TNT Sarayı', 'Kapının ortasındaki TNT sarayı ikiye böler.', 'korsan', (K) => { K.kutu(0, 6, 0, 1, 0); K.s(3, 0, 'ksTNTC'); K.kutu(1, 5, 2, 2, 0); K.p(2, 3, 'ksKemerC'); K.u(1, 3).u(5, 3); K.p(3, 5, 'ksYildizC'); }),
  27: E('Fener Kayalığı', 'Fenerin dibindeki buz kaygan: yandan vur.', 'buz', (K) => { K.kutu(0, 3, 0, 0, 0); K.kutu(1, 2, 1, 6, 0, (i, j) => (j === 1 ? 'ksBuzC' : j % 2 ? 'oyBC' : 'oyKC')); K.p(1, 7, 'oyAC').p(2, 7, 'oyAC'); }, { don: 0.36 }),
  28: E('Sandık İskelesi', 'İskele iki ayak üstünde: soldaki ayağı vur.', 'ahsap', (K) => { for (const i of [0, 3, 4, 7]) K.kutu(i, i, 0, 2, 0); K.p(0, 3, 'ksTas4C').p(4, 3, 'ksTas4C'); K.kutu(1, 6, 4, 5, 0); K.p(3, 6, 'ksFiciC').p(4, 6, 'ksFiciKC'); }),
  29: E('Taş Kapı', 'Kemerin iki yanındaki sandıklar kemeri tutar.', 'tas', (K) => { K.u(0, 0).u(0, 1).u(4, 0).u(4, 1); K.p(1, 0, 'ksKemerC'); K.p(0, 2, 'ksTas4C'); K.u(4, 2); K.kutu(1, 3, 3, 4, 0); K.p(2, 5, 'ksYildizC'); }),
  30: E('Mercan Kalesi', 'Kale burçlarının altında TNT var: burca değil kapıya vur.', 'oyuncak', (K) => { K.kutu(0, 6, 0, 1, 0); K.s(1, 0, 'ksTNTC').s(5, 0, 'ksTNTC'); K.kutu(0, 1, 2, 5, 0); K.kutu(5, 6, 2, 5, 0); K.p(2, 2, 'ksTas3C'); K.u(3, 3); K.u(0, 6).u(6, 6); }, { zorZ: 1 }),
  31: E('Kayan Kule', 'Kule kayarken alttaki uzun buzu vur.', 'buz', (K) => { K.p(0, 0, 'ksBuz3C'); K.kutu(0, 2, 1, 4, 0); K.p(0, 5, 'ksBuz3C'); K.u(1, 6); }, { pl: [{ x: 0, z: 0, kay: { a: 1.8, h: 0.9 } }] }),
  32: E('Kalas Kuleleri', 'Kalaslar ince: üst kalası vurursan iki kule birbirine çarpar.', 'ahsap', (K) => { K.kutu(0, 1, 0, 3, 0); K.kutu(4, 5, 0, 3, 0); K.p(0, 4, 'ksKalas3C').p(3, 4, 'ksKalas3C'); K.kutu(1, 4, 4.5, 5.5, 0); }),
  33: E('Domino Bahçesi', 'İlk sütunu devir: sıra halinde yıkılır.', 'tas', (K) => { for (const i of [0, 2, 4, 6]) { K.p(i, 0, 'ksSutunC'); K.u(i, 2); } K.p(6, 3, 'ksYildizC'); }),
  34: E('İkiz Fıçı Kulesi', 'Fıçılar yuvarlanır: alttaki fıçıya vur.', 'korsan', (K) => { for (const pn of [0, 1]) { K.p(0, 0, 'ksFiciC', pn).p(1, 0, 'ksFiciKC', pn); K.p(0, 1, 'ksTas2C', pn); K.kutu(0, 1, 2, 4, pn); } }, { pl: [{ x: -4.3, z: 0 }, { x: 4.3, z: 0, asn: { a: 1.0, h: 0.9 } }] }),
  35: E('Kristal Piramit', 'Piramidin çekirdeğinde TNT: alt ortaya vur.', 'buz', (K) => { for (let l = 0; l < 6; l++) for (let n = 0; n < 6 - l; n++) K.p(n + l / 2, l, l % 2 ? 'ksBuzC' : 'oyLC'); K.c.find((c) => c[0] === 2.5 && c[1] === 1 && c[2] === 0)[3] = 'ksTNTC'; }),
  36: E('Kemer Köprü', 'Köprü tek kemere dayanır: sağ ayaktaki TNT\'yi vur.', 'tas', (K) => { K.kutu(0, 1, 0, 1, 0); K.p(2, 0, 'ksKemerC'); K.kutu(5, 6, 0, 1, 0); K.s(5, 0, 'ksTNTC'); K.p(0, 2, 'ksTas4C').p(4, 2, 'ksTas3C'); K.kutu(2, 4, 3, 4, 0); }),
  37: E('Dönen Hisar', 'Hisar dönerken açılan kapıdan içerdeki hazineyi vur.', 'tas', (K) => { const z0 = typeof location !== 'undefined' && /[?&]zengin=0/.test(location.search), D = z0 ? 4 : 3; K.dp = D; for (let j = 0; j < (z0 ? 4 : 3); j++) for (let i = 0; i < 4; i++) for (let k = 0; k < D; k++) { const ic = i > 0 && i < 3 && k > 0 && k < D - 1; if (ic && j > 0) continue; K.p(i, j, ic ? (z0 ? 'oyAC' : 'ksTNTC') : (i + j + k) % 2 ? 'ksTasC' : 'ksSandikC', 0, k, k); } }, { don: typeof location !== 'undefined' && /[?&]zengin=0/.test(location.search) ? 0.4 : 0.3 }),
  38: E('Sandık Merdiveni', 'Merdivenin en yüksek basamağının altı boş kalırsa her şey yuvarlanır.', 'ahsap', (K) => { for (let i = 0; i < 6; i++) K.kutu(i, i, 0, i, 0); K.p(5, 6, 'ksTNTC'); }),
  39: E('Tahterevalli', 'Sol kuleyi düşür, tahta eğilir ve sağdakiler kayar.', 'oyuncak', (K) => { K.kutu(0, 1, 0, 3, 0); K.kutu(4, 5, 0, 3, 0); K.kutu(2, 3, 0, 0, 0); }, { denge: 1 }),
  40: E('Kaptanın Gözcü Kulesi', 'Gözcü kulesi tek sütunda: sütunun dibine vur.', 'korsan', (K) => { K.kutu(0, 3, 0, 0, 0); K.p(1, 1, 'ksDirekC').p(2, 1, 'ksDirekC'); K.p(1, 3, 'ksDirekC').p(2, 3, 'ksDirekC'); K.p(0, 5, 'ksTas4C'); K.kutu(0, 3, 6, 6, 0); K.p(1, 7, 'ksYildizC').p(2, 7, 'ksYildizC'); }, { zorZ: 1 }),
  41: E('Çift Kemer', 'İki kemer ortak ayağa dayanır: ortadaki ayağı kır.', 'tas', (K) => { K.p(0, 0, 'ksKemerC').p(3, 0, 'ksKemerC'); K.p(0, 2, 'ksTas3C').p(3, 2, 'ksTas3C'); K.kutu(1, 4, 3, 4, 0); K.p(2, 5, 'ksYildizC').p(3, 5, 'ksYildizC'); }),
  42: E('Çapa Limanı', 'Çapa sallanırken liman kulesinin alt sırasını vur.', 'korsan', (K) => { K.kutu(0, 5, 0, 1, 0); K.kutu(1, 4, 2, 3, 0); K.p(1, 4, 'ksKalas2C').p(3, 4, 'ksKalas2C'); K.kutu(2, 3, 4.5, 5.5, 0); }),
  43: E('Buz Sarayı', 'Saray kaygan buzdan: alt sıranın kenarını vur.', 'buz', (K) => { K.kutu(0, 6, 0, 0, 0); K.kutu(0, 2, 1, 2, 0); K.kutu(4, 6, 1, 2, 0); K.p(3, 1, 'ksTNTC'); K.p(1, 3, 'oyAC').p(5, 3, 'oyAC'); K.p(3, 2, 'ksBuzC'); }),
  44: E('Kat Kat Han', 'Her kat iki direğe oturur: alt kattaki direği kır.', 'ahsap', (K) => { let j = 0; for (let m = 0; m < 3; m++) { K.p(0, j, 'ksDirekC').p(3, j, 'ksDirekC'); K.u(1, j).u(2, j); j += 2; K.p(0, j, 'uz4H'); j += 1; } K.p(1, j, 'ksFiciC').p(2, j, 'ksFiciKC'); }, { pl: [{ x: 0, z: 0, asn: { a: 1.2, h: 0.85 } }] }),
  45: E('Kum Saati', 'Bel ince: belin altını vur, üst hazne düşer.', 'pastel', (K) => { K.kutu(0, 3, 0, 1, 0); K.kutu(1, 2, 2, 3, 0); K.p(0, 4, 'uz4E'); K.kutu(0, 3, 5, 6, 0); }, { don: 0.4 }),
  46: E('Korsan Gemisi', 'Direği vur: yelken güverteye devrilir.', 'korsan', (K) => { K.kutu(1, 5, 0, 0, 0); K.p(0, 1, 'ksTas4C').p(4, 1, 'ksTas3C'); K.p(3, 2, 'ksDirekC').p(3, 4, 'ksDirekC'); K.u(3, 6); K.kutu(2, 2, 2, 3, 0); K.kutu(4, 4, 2, 3, 0); K.u(0, 2).u(6, 2); }),
  47: E('Zincirli Kale', 'Tek atışta altı blok düşür: kalenin alt köşesine vur.', 'tas', (K) => { K.kutu(0, 5, 0, 1, 0); K.kutu(0, 1, 2, 4, 0); K.kutu(4, 5, 2, 4, 0); K.p(2, 2, 'ksTas2C'); K.p(2, 3, 'ksKalas2C'); }),
  48: E('Üç Ada Feneri', 'Ortadaki fener en yüksek: önce yan adaları temizle.', 'oyuncak', (K) => { K.kutu(0, 1, 0, 2, 0); K.kutu(0, 1, 0, 5, 1); K.p(0, 6, 'ksYildizC', 1).p(1, 6, 'ksYildizC', 1); K.kutu(0, 1, 0, 2, 2); }, { pl: [{ x: -5.2, z: 0 }, { x: 0, z: 0, y: 1 }, { x: 5.2, z: 0 }] }),
  49: E('Sütunlu Tapınak', 'Sütunlar ince: ortadakini devir, çatı kayar.', 'tas', (K) => { for (const i of [0, 2, 4, 6]) K.p(i, 0, 'ksSutunC'); K.p(0, 2, 'ksTas4C').p(4, 2, 'ksTas3C'); for (let l = 0; l < 3; l++) for (let n = 0; n < 7 - 2 * l; n++) K.u(l + n, 3 + l); })
};

// ---------------- KAPTAN bolumleri (50, 100, ... 2000): 40 el yapimi kale ----------------
// her biri cok adali / derin, belirgin bir kilit noktasi (zayif) ve tema; sefer ilerledikce sert malzeme artar
const KAPTAN = [
  E('Kaptan Rako\'nun Kalesi', 'Kale kapısının arkasında TNT çekirdeği var.', 'korsan', (K) => { K.kutu(0, 6, 0, 1, 0); K.s(3, 1, 'ksTNTC'); K.kutu(0, 1, 2, 6, 0); K.kutu(5, 6, 2, 6, 0); K.p(2, 2, 'ksKemerC'); K.kutu(2, 4, 4, 5, 0); K.p(3, 6, 'ksYildizC'); }),
  E('Kara Bayrak Kulesi', 'Üç ada, ortadaki bayrak kulesinin dibi kilit.', 'korsan', (K) => { K.kutu(0, 1, 0, 3, 0); K.kutu(0, 2, 0, 1, 1); K.p(1, 2, 'ksDirekC', 1).p(1, 4, 'ksDirekC', 1); K.u(1, 6, 1); K.kutu(0, 1, 0, 3, 2); }, { pl: [{ x: -5.4, z: 0 }, { x: 0, z: 0, y: 0.5 }, { x: 5.4, z: 0 }] }),
  E('Buz Kraliçesinin Sarayı', 'Saray kaygan buzda: alt ortadaki TNT\'yi vur.', 'buz', (K) => { K.kutu(0, 5, 0, 0, 0); K.kutu(0, 1, 1, 4, 0); K.kutu(4, 5, 1, 4, 0); K.kutu(2, 3, 1, 2, 0); K.s(2, 1, 'ksTNTC'); K.p(1, 5, 'oyAC').p(4, 5, 'oyAC'); }, { don: 0.3 }),
  E('Taş Devin Kapısı', 'Dev kapının sol ayağında TNT: patlat, kemer devrilir.', 'tas', (K) => { K.kutu(0, 1, 0, 3, 0); K.p(2, 0, 'ksKemerC'); K.kutu(5, 6, 0, 3, 0); K.kutu(2, 4, 2, 3, 0); K.s(1, 0, 'ksTNTC'); K.p(3, 4, 'ksYildizC'); }),
  E('Barut Deposu', 'Depo barut dolu: tek TNT bütün zinciri tutuşturur.', 'korsan', (K) => { K.dp = 3; for (let j = 0; j < 4; j++) for (let i = 0; i < 5; i++) for (let k = 0; k < 3; k++) K.p(i, j, (i + j) % 3 === 1 && k === 1 ? 'ksTNTC' : (i + j + k) % 2 ? 'ksSandikC' : 'ksFiciC', 0, k, k); K.p(0, 4, 'ksTas4C', 0, 0, 2); K.u(4, 4); }),
  E('Renkli Kale', 'Burçlar mor sütunlara dayanır: sütunlardan birini devir.', 'oyuncak', (K) => { K.kutu(0, 6, 0, 1, 0); for (const i of [0, 6]) { K.p(i, 2, 'ksMorSutunC'); K.u(i, 4).u(i, 5); } K.kutu(2, 4, 2, 4, 0); K.p(3, 5, 'ksYildizC'); }),
  E('Batık Gemi', 'Gövde iki taşa oturur: kıç taşını vur, gemi yan yatar.', 'korsan', (K) => { K.kutu(1, 5, 0, 0, 0); K.p(0, 1, 'ksTas4C').p(4, 1, 'ksTas3C'); K.p(2, 2, 'ksDirekC').p(2, 4, 'ksDirekC').p(5, 2, 'ksDirekC'); K.u(2, 6); K.u(5, 4); K.kutu(1, 1, 2, 3, 0); K.kutu(3, 3, 2, 4, 0); }, { pl: [{ x: 0, z: 0, kay: { a: 1.0, h: 0.8 } }] }),
  E('İkiz Fener', 'İki fener iki adada: alttaki TNT\'ler kilit.', 'pastel', (K) => { for (const pn of [0, 1]) { K.kutu(0, 2, 0, 0, pn); K.s(1, 0, 'ksTNTC', pn); K.kutu(0, 1, 1, 6, pn); K.p(0, 7, 'oyAC', pn).p(1, 7, 'oyAC', pn); } }, { pl: [{ x: -4.4, z: 0, asn: { a: 1.0, h: 0.9 } }, { x: 4.4, z: 0, ph: Math.PI, asn: { a: 1.0, h: 0.9 } }] }),
  E('Tapınak Muhafızı', 'Sütunlar çatıyı taşır: ön sütunu devir.', 'tas', (K) => { for (const i of [0, 2, 4, 6]) { K.p(i, 0, 'ksSutunC').p(i, 2, 'ksSutunC'); } K.p(0, 4, 'ksTas4C').p(4, 4, 'ksTas3C'); for (let l = 0; l < 3; l++) for (let n = 0; n < 7 - 2 * l; n++) K.u(l + n, 5 + l); }),
  E('Avizeli Salon', 'Avizeyi taşıyan orta sütunu vur.', 'ahsap', (K) => { for (const i of [0, 3, 4, 7]) K.kutu(i, i, 0, 2, 0); K.p(0, 3, 'ksTas4C').p(4, 3, 'ksTas4C'); for (const i of [1, 3, 4, 6]) K.kutu(i, i, 4, 4, 0); K.p(1, 5, 'ksTas3C').p(4, 5, 'ksTas3C'); K.p(3, 6, 'ksFiciC').p(4, 6, 'ksFiciKC'); }),
  E('Kaplumbağa Kalesi', 'Kabuk ayaklara oturur: ön ayaktaki TNT\'yi vur.', 'tas', (K) => { K.kutu(0, 1, 0, 1, 0); K.kutu(5, 6, 0, 1, 0); K.p(2, 0, 'ksKemerC'); K.s(1, 0, 'ksTNTC'); K.p(0, 2, 'ksTas4C').p(4, 2, 'ksTas3C'); K.kutu(1, 5, 3, 3, 0, () => 'ksSandikC'); K.kutu(2, 4, 4, 4, 0); K.p(3, 5, 'ksYildizC'); }),
  E('Kraken Yuvası', 'Yuvanın ortasındaki TNT\'yi aç: dokunaçlar dağılır.', 'oyuncak', (K) => { K.kutu(1, 5, 0, 1, 0); K.s(3, 0, 'ksTNTC'); for (const i of [0, 6]) K.kutu(i, i, 0, 3, 0); K.kutu(2, 4, 2, 3, 0); K.p(3, 4, 'ksYildizC'); }, { pl: [{ x: 0, z: 0, asn: { a: 1.0, h: 0.9 } }] }),
  E('Altın Hazine Odası', 'Hazine ön duvarın arkasında: duvardaki TNT\'yi patlat.', 'tas', (K) => { for (let j = 0; j < 3; j++) for (let i = 0; i < 5; i++) { K.p(i, j, j === 0 && i === 2 ? 'ksTNTC' : (i + j) % 2 ? 'ksSandikC' : 'ksSandikMC', 0, 0, 0); K.p(i, j, i > 0 && i < 4 && j < 2 ? 'oyAC' : 'ksSandikC', 0, 1, 1); } K.p(0, 3, 'ksTas4C').u(4, 3); }),
  E('Kanatlı Ejder Kalesi', 'Kanatlar ana kuleye yaslı: ana kulenin dibi kilit.', 'oyuncak', (K) => { K.kutu(2, 4, 0, 6, 0); K.s(3, 0, 'ksTNTC'); K.kutu(0, 1, 0, 2, 0); K.kutu(5, 6, 0, 2, 0); K.u(0, 3).u(6, 3); K.p(3, 7, 'ksYildizC'); }),
  E('Kum Kalesi Takımadası', 'Üç adalı kum kalesi: ortadaki kemer kapıyı yık.', 'pastel', (K) => { K.kutu(0, 1, 0, 2, 0); K.u(0, 0, 1).u(4, 0, 1).u(0, 1, 1).u(4, 1, 1); K.p(1, 0, 'ksKemerC', 1); K.p(0, 2, 'uz4E', 1); K.u(4, 2, 1); K.kutu(1, 3, 3, 4, 1); K.kutu(0, 1, 0, 2, 2); }, { pl: [{ x: -5.6, z: 0 }, { x: 0, z: 0 }, { x: 5.6, z: 0 }] }),
  E('Fırtına Kulesi', 'Kule iner kalkarken alt kat TNT\'sine nişan al.', 'korsan', (K) => { K.kutu(0, 2, 0, 6, 0, (i, j) => (j === 1 && i === 1 ? 'ksTNTC' : (i + j) % 2 ? 'ksSandikC' : 'ksFiciC')); K.p(1, 7, 'ksYildizC'); }, { pl: [{ x: 0, z: 0, asn: { a: 1.2, h: 0.9 } }] }),
  E('Çifte Köprü Kalesi', 'Köprüler alt ayaklara dayanır: bir ayağı kır, iki köprü birden çöker.', 'tas', (K) => { for (const i of [0, 3, 4, 7]) K.kutu(i, i, 0, 1, 0); K.p(0, 2, 'ksTas4C').p(4, 2, 'ksTas4C'); K.kutu(1, 1, 3, 4, 0); K.kutu(6, 6, 3, 4, 0); K.kutu(3, 4, 3, 4, 0); K.p(1, 5, 'ksTas3C').p(4, 5, 'ksTas3C'); K.kutu(3, 4, 6, 7, 0); }),
  E('Kristal Mağara', 'Mağaranın ağzındaki TNT\'yi vur: kristaller kayar.', 'buz', (K) => { K.kutu(0, 1, 0, 1, 0); K.p(2, 0, 'ksKemerC'); K.kutu(5, 6, 0, 1, 0); K.s(1, 0, 'ksTNTC'); K.p(0, 2, 'uz4L').p(4, 2, 'ksBuz3C'); K.kutu(1, 5, 3, 4, 0); K.p(3, 5, 'oyAC'); }),
  E('Şato Muhafızları', 'Yan kuleler şatoyu korur: önce sağ kuleyi devir.', 'korsan', (K) => { K.kutu(0, 1, 0, 5, 1); K.kutu(0, 2, 0, 3, 0); K.p(0, 4, 'ksKemerC', 0); K.kutu(0, 1, 0, 5, 2); }, { pl: [{ x: 0, z: 0 }, { x: -5.2, z: 0, asn: { a: 0.9, h: 0.9 } }, { x: 5.2, z: 0, asn: { a: 0.9, h: 0.9 } }] }),
  E('Büyük Piramit', 'Piramidin çekirdeğinde altın: alt ortadaki TNT kilit.', 'tas', (K) => { for (let l = 0; l < 7; l++) for (let n = 0; n < 7 - l; n++) K.p(n + l / 2, l, l === 3 && n === 2 ? 'oyAC' : l % 2 ? 'ksTasC' : 'ksSandikC'); K.c.find((c) => c[0] === 3 && c[1] === 0 && c[2] === 0)[3] = 'ksTNTC'; })
];
// 40 kaptan: 20 tasarim x 2 (ikinci turda ayna + sert + hareket)
export function kaptanOf(L) { const n = L / 50 - 1; return { k: KAPTAN[n % KAPTAN.length], tur: Math.floor(n / KAPTAN.length) }; }

// ---------------- dogrulayici (statik): ic ice giris ve desteksiz parca ----------------
export function dogrula(c) {
  const H = new Map(), hata = []; const key = (pn, k, i, h) => pn + ',' + k + ',' + i + ',' + h;
  for (const x of c) { const [w, h] = olc(x[3]), i0 = x[0] - (w - 1) / 2; for (let i = i0; i < i0 + w - 1e-6; i++) for (let y = x[1]; y < x[1] + h - 1e-6; y += 0.5) { const q = key(x[4], x[2], Math.round(i), Math.round(y * 2)); if (H.has(q)) hata.push('ortusme ' + x[3] + '@' + x[0] + ',' + x[1] + ',' + x[2]); H.set(q, x); } }
  for (const x of c) { if (x[1] <= 1e-6) continue; const [w] = olc(x[3]), i0 = x[0] - (w - 1) / 2, alt = Math.round(x[1] * 2) - 1, des = [];
    for (let i = 0; i < w; i++) if (H.has(key(x[4], x[2], Math.round(i0 + i), alt))) des.push(i);
    const kemer = /Kemer/.test(x[3]), ok = kemer ? des.includes(0) && des.includes(w - 1) : w === 1 ? des.length === 1 : des.length >= 2 && Math.min(...des) <= (w - 1) / 2 && Math.max(...des) >= (w - 1) / 2 && (w < 3 || (des.includes(0) || des.includes(w - 1) || des.length >= 2));
    if (!ok) hata.push('desteksiz ' + x[3] + '@' + x[0] + ',' + x[1] + ',' + x[2]); }
  return hata;
}

// ---------------- v13.2 ANITSAL OLCEK (Adem 6 Ara: '15-30 blokluk ince kule olmasin; 5-8 genis, 6-9 kat, 2-3 derin, 55-110 blok;
// her kulede 3-4 blok turu katmanli; cark arkasinda en az 7x7; top 18-28, en zor 32') ----------------
// buyut: sablon her parca (sx, sy) kez kopyalanarak buyutulur (piksel buyutme; destek iliskisi korunur, acik kalan kemer ucu birim blokla desteklenir)
// katman: birim bloklar yukseklige gore alt / orta / ust malzeme bandina boyanir (palet seviyeye gore). doldur: az kalirsa 3. derinlik, tac, yan kule.
// Kapatma: ?zengin=0 (v13.1 sade yapilar).
export const ZENGIN = !(typeof location !== 'undefined' && /[?&]zengin=0/.test(location.search));
export const ALT = 55, UST = 110;
const BUYUK_ENGEL = new Set(['cark', 'donerkapi', 'ahtapot', 'kalkan']);
function ayak(c, pn) { let a = 1e9, b = -1e9; for (const x of c) if (x[4] === pn) { const w = olc(x[3])[0]; a = Math.min(a, x[0] - (w - 1) / 2); b = Math.max(b, x[0] + (w - 1) / 2); } return [Math.round(a), Math.round(b)]; }
const boyH = (c, pn) => Math.max(0, ...c.filter((x) => x[4] === pn).map((x) => x[1] + olc(x[3])[1]));
const anahtar = (x) => x[3] + '@' + x[0] + ',' + x[1] + ',' + x[2];
function buyut(K, hedefW, hedefH, enW = 8, enH = 9.5) {
  const pns = [...new Set(K.c.map((x) => x[4]))], yeni = [];
  for (const pn of pns) {
    const [a, b] = ayak(K.c, pn), W = b - a + 1, H = boyH(K.c, pn);
    const n0 = K.c.filter((x) => x[4] === pn).length * pns.length;
    let sx = W * 2 <= enW && W < hedefW ? 2 : 1, sy = H * 2 <= enH && H < hedefH ? 2 : 1;
    if (n0 * sx * sy > UST && sy === 2) sy = n0 * sx * 1.6 <= UST ? 2 : 1;   // ust sinir: once yukseklik payi
    if (n0 * sx * sy > UST * 1.15 && sx === 2) sx = 1;
    for (const x of K.c.filter((x) => x[4] === pn)) { const [w, h] = olc(x[3]), l = x[0] - (w - 1) / 2 - a;
      for (let p = 0; p < sx; p++) for (let q = 0; q < sy; q++) yeni.push([a + l * sx + p * w + (w - 1) / 2, x[1] * sy + q * h, x[2], x[3], pn]); }
    if (K.zayif && pn === pns[0]) K.zayif = [a + (K.zayif[0] - a) * sx, K.zayif[1] * sy];
  }
  K.c = yeni; destekle(K);
}
// desteksiz parcalarin eksik ayagini alttan birim blokla doldur (kemer ucu, kopyalanan genis parca)
function destekle(K) {
  for (let n = 0; n < 6; n++) {
    const h = new Set(dogrula(K.c).filter((e) => e.startsWith('desteksiz')).map((e) => e.slice(10))); if (!h.size) return;
    const dolu = new Set(); for (const x of K.c) { const [w, hh] = olc(x[3]), i0 = x[0] - (w - 1) / 2; for (let i = 0; i < w; i++) for (let y = x[1]; y < x[1] + hh - 1e-6; y += 0.5) dolu.add(x[4] + ',' + x[2] + ',' + Math.round(i0 + i) + ',' + Math.round(y * 2)); }
    const ek = [];
    for (const x of K.c) { if (!h.has(anahtar(x))) continue; const [w] = olc(x[3]), i0 = x[0] - (w - 1) / 2;
      for (const i of w === 1 ? [i0] : [i0, i0 + w - 1]) { const q = (y) => x[4] + ',' + x[2] + ',' + Math.round(i) + ',' + Math.round(y * 2);
        for (let y = x[1] - 1; y >= -1e-6; y -= 1) { if (dolu.has(q(y)) || dolu.has(q(y + 0.5))) break; ek.push([i, y, x[2], 'ksSandikC', x[4]]); dolu.add(q(y)); dolu.add(q(y + 0.5)); } } }
    if (!ek.length) return; K.c.push(...ek);
  }
}
// malzeme paletleri: [alt, orta, ust] (orta bantta cam sise, ustte buz / fici / yildiz)
const PALET = {   // alt bant kirilabilir (sandik / buz / cam): platformda kalan agir blok bot ve oyuncu icin itilemez
  ahsap: [['ksSandikC', 'ksBuzC', 'ksSandikMC'], ['ksFiciC', 'ksSiseYC', 'ksSandikKC'], ['ksSiseMC', 'ksBuzC', 'ksYildizC']],
  tas: [['ksBuzC', 'ksSandikMC', 'ksSandikC'], ['ksSandikC', 'ksSiseMC', 'ksFiciC'], ['ksBuzC', 'ksYildizC', 'ksFiciKC']],
  buz: [['ksBuzC', 'ksSiseBC', 'ksSandikC'], ['ksBuzC', 'oyLC', 'ksSiseBC'], ['oyLC', 'ksBuzC', 'ksYildizC']],
  oyuncak: [['ksSiseYC', 'ksSandikKC', 'ksBuzC'], ['oyKC', 'ksSiseYC', 'oyYC', 'oyMC'], ['oyLC', 'oySC', 'ksYildizC']],
  korsan: [['ksSandikMC', 'ksBuzC', 'ksSandikC'], ['ksFiciC', 'ksSandikC', 'ksSiseMC'], ['ksYildizC', 'ksFiciKC', 'ksBuzC']],
  pastel: [['ksSiseBC', 'ksSandikC', 'ksBuzC'], ['oyBC', 'ksSiseBC', 'oyNC'], ['oyLC', 'oyPC', 'ksYildizC']]
};
const HAFIF = [['ksSandikC', 'ksSiseYC'], ['ksSiseYC', 'ksSandikC', 'ksSiseBC'], ['ksBuzC', 'ksSiseMC', 'ksFiciC']];
// agir (kirilmaz) tas parcalar: zor / kaptan disinda kirilir esleriyle: tas kiris -> buz kiris, sutun -> ahsap direk, kemer -> buz kemer (iki ayak + buz lento)
const AGIR = { ksTas2C: 'uz2L', ksTas3C: 'ksBuz3C', ksTas4C: 'uz4L', ksSutunC: 'ksDirekC', ksMorSutunC: 'ksDirekC' };
function hafiflet(K) {
  const yeni = [];
  for (const x of K.c) {
    if (/^ksKemerC$/.test(x[3])) { const l = x[0] - 1; yeni.push([l, x[1], x[2], 'ksSandikC', x[4]], [l + 2, x[1], x[2], 'ksSandikC', x[4]], [l, x[1] + 1, x[2], 'ksSandikMC', x[4]], [l + 2, x[1] + 1, x[2], 'ksSandikMC', x[4]]); continue; }
    if (AGIR[x[3]]) x[3] = AGIR[x[3]]; yeni.push(x);
  }
  K.c = yeni;
}
const OZEL = /TNT|oyAC|Kemer|Sutun|Direk|Kalas|uz\d|ksTas\dC|ksBuz3C/;
function katman(K, pal) {
  const H = {}; for (const pn of new Set(K.c.map((x) => x[4]))) H[pn] = boyH(K.c, pn);
  for (const x of K.c) { const [w, h] = olc(x[3]); if (w !== 1 || h !== 1 || OZEL.test(x[3])) continue;
    const f = (x[1] + 0.5) / H[x[4]], b = f < 0.34 ? 0 : f < 0.7 ? 1 : 2, P = pal[b]; x[3] = P[(((Math.round(x[0] * 2) + Math.round(x[1]) * 3 + x[2]) % P.length) + P.length) % P.length]; }
}
// TNT dagitimi (zincirleme yikim): alt ve orta banttaki birim bloklardan, genislik boyunca esit aralikli; once on sira, sonra arka
function tntYay(K, n) {
  const H = {}; for (const pn of new Set(K.c.map((x) => x[4]))) H[pn] = boyH(K.c, pn);
  const ad = K.c.filter((x) => olc(x[3])[0] === 1 && olc(x[3])[1] === 1 && !OZEL.test(x[3]) && !/Yildiz/.test(x[3]) && (x[1] + 0.5) / H[x[4]] < 0.7);
  if (!ad.length || n <= 0) return;
  const xs = ad.map((x) => x[0] + x[4] * 100), a = Math.min(...xs), b = Math.max(...xs);
  for (let m = 0; m < n; m++) {
    const hx = a + (b - a) * (n === 1 ? 0.5 : m / (n - 1)), hj = m % 2 ? 1 : (m % 3 ? 3 : 0);
    const c = ad.filter((x) => x[3] !== 'ksTNTC').sort((p, q) => (Math.abs(p[0] + p[4] * 100 - hx) + Math.abs(p[1] - hj) * 0.7 + p[2] * 0.4) - (Math.abs(q[0] + q[4] * 100 - hx) + Math.abs(q[1] - hj) * 0.7 + q[2] * 0.4))[0];
    if (c) { c[3] = 'ksTNTC'; K.tnt.push(c); }
  }
}
// az parcali yapiya 3. derinlik, tepeye mazgal tac; dar ise iki yana kule
function doldur(K, ext, alt, t0) {
  const tek = new Set(K.c.map((x) => x[4])).size === 1 && !(ext.pl && ext.pl.length > 1);
  if (K.c.length < alt && K.dp <= 2) { const d = K.dp; for (const x of K.c.filter((x) => x[2] === d - 1)) K.c.push([x[0], x[1], d, x[3], x[4]]); K.dp = d + 1; }
  if (K.c.length < alt && tek && !ext.don && !ext.denge) {
    const [a0, b0] = ayak(K.c, K.c[0][4]), W = b0 - a0 + 1, H = boyH(K.c, K.c[0][4]);
    if (W <= 4) { const h = Math.max(3, Math.min(7, Math.round(H * 0.6))); for (const i0 of [a0 - 2, b0 + 1]) { for (let i = i0; i <= i0 + 1; i++) for (let j = 0; j < h; j++) for (let k = 0; k < K.dp; k++) K.c.push([i, j, k, 'ksSandikC', K.c[0][4]]); } }
  }
  if (K.c.length < alt) for (const pn of new Set(K.c.map((x) => x[4]))) {
    const [a, b] = ayak(K.c, pn);
    for (let i = a; i <= b; i += 2) {
      const ust = K.c.filter((x) => x[4] === pn && x[2] === 0 && Math.abs(x[0] - i) < 0.01 && olc(x[3])[0] === 1).sort((p, q) => q[1] - p[1])[0];
      if (!ust || /TNT|Yildiz|oyA|Fici|Direk|Sutun/.test(ust[3])) continue;
      const j = ust[1] + olc(ust[3])[1];
      if (K.c.some((x) => x[4] === pn && x[1] >= j - 1e-6 && Math.abs(x[0] - i) <= (olc(x[3])[0] - 1) / 2 + 0.01)) continue;
      for (let k = 0; k < K.dp; k++) K.c.push([i, j, k, 'ksSandikC', pn]);
    }
  }
  // hala azsa: her sutunun tepesine tam kat (en cok 9 kat yukseklik)
  const katEkle = () => { for (let n = 0; n < 4 && K.c.length < alt; n++) for (const pn of new Set(K.c.map((x) => x[4]))) {
    const [a, b] = ayak(K.c, pn); if (boyH(K.c, pn) >= 9) continue;
    for (let i = a; i <= b; i++) for (let k = 0; k < K.dp; k++) {
      const ust = K.c.filter((x) => x[4] === pn && x[2] === k && Math.abs(x[0] - i) <= (olc(x[3])[0] - 1) / 2 + 0.01).sort((p, q) => q[1] + olc(q[3])[1] - p[1] - olc(p[3])[1])[0];
      if (!ust || /TNT|Direk|Sutun/.test(ust[3])) continue; const j = ust[1] + olc(ust[3])[1]; if (j > 8.5) continue;
      K.c.push([i, j, k, PALET.ahsap[1 + (j > 5 ? 1 : 0)][(((i + k) % 3) + 3) % 3], pn]);
    }
  } };
  const temizle = () => { for (let n = 0; n < 4; n++) { const hata = new Set(dogrula(K.c)); if (!hata.size) break; K.c = K.c.filter((x) => !hata.has('desteksiz ' + anahtar(x)) && !hata.has('ortusme ' + anahtar(x))); } };
  katEkle(); temizle(); for (let n = 0; n < 2 && tek && K.c.length < alt; n++) { katEkle(); temizle(); }   // v13.2: budama 55 altina indirirse yeniden kat
  if (!tek && K.c.length > 92 && K.dp === 2) { K.c = K.c.filter((x) => x[2] === 0 || x[1] < 1); }   // cok adada toplam 50-90: arka sira yalniz zeminde
  if (K.c.length > UST && K.dp >= 3) { K.c = K.c.filter((x) => x[2] < K.dp - 1); K.dp--; if (tek && K.c.length < alt) { katEkle(); temizle(); } }   // v13.2: katman atilinca 55 altina inerse tepeye kat
}

// ---------------- bolum ----------------
const DUZ = {};   // denetimden sonra elle duzeltme: { L: tohum ek } (mimari_veri.js)
let VERI = { bot: {}, tohum: {} };
// onden gorunen blok sayisi (x, y hucresi basina en ondeki tek blok): yapinin ekrandaki doluluk olcusu
export function onSay(c) { return new Set(c.map((x) => x[4] + ':' + x[0] + ',' + x[1])).size; }
export const ANIT_IDS = () => SABLON.filter((x) => x.anit).map((x) => x.id);
export function veriAyar(v) { VERI = v || VERI; MC.clear(); }
const MC = new Map();
export function mimari(L) {
  if (L < ILK || L > SON) return null;
  if (MC.has(L)) return MC.get(L);
  const ro = rol(L), t0 = VERI.tohum[L] || 0, r = mul32(L * 9176 + 13 + t0 * 7919);
  let d = zorluk(L); if (ro === 'zor') d = Math.min(1, d + 0.3); if (ro === 'rahat') d = Math.max(0, d - 0.3);
  let src, K, ext = {}, ad, ip, sablon;
  if (EL[L]) { src = EL[L]; K = new Kur(r, TEMA[src.tema]); ext = src.e(K, r) || {}; ad = src.ad; ip = src.ip; sablon = 'el' + L; for (const k of ['pl', 'don', 'denge']) if (src[k] != null) ext[k] = src[k]; }
  else if (ro === 'kaptan') {
    const { k: kp, tur } = kaptanOf(L); src = kp; K = new Kur(r, TEMA[kp.tema]); ext = kp.e(K, r) || {}; for (const k of ['pl', 'don', 'denge']) if (kp[k] != null) ext[k] = JSON.parse(JSON.stringify(kp[k]));
    ad = kp.ad + (tur ? ' II' : ''); ip = kp.ip; sablon = 'kaptan' + (L / 50 - 1) % KAPTAN.length;
    if (tur) { // ikinci tur: ayna, sert, hareket
      const W = {}; for (const c of K.c) W[c[4]] = Math.max(W[c[4]] || 0, c[0] + (olc(c[3])[0] - 1) / 2); for (const c of K.c) c[0] = W[c[4]] - c[0];
      if (!t0) sertlestir(K, 0.25, r); if (!ext.pl && !ext.don && t0 === 0) ext.pl = [{ x: 0, z: 0, asn: { a: 1.1, h: 0.9 } }];
    }
  } else {
    // v13.7 (Adem 7 Ara: 'bu kadar az cisimli kule olmasin'): onden ~30 bloktan az gorunen cilis sablonlu bolumler anit vitrine cevrildi (veri.json anitZorla)
    const zid = VERI.anitZorla && VERI.anitZorla[L] && SB[VERI.anitZorla[L]] ? VERI.anitZorla[L] : null;
    let s = SB[zid || sablonOf(L)];
    if (t0 >= 3 && !zid) {   // 3 yeniden kurulustan sonra da bot bitiremiyorsa: denetimde en cok gecilen sablonlardan, komsu 5 bolumde olmayan biri
      const kom = new Set(); for (let m = -5; m <= 5; m++) if (m) kom.add(sablonOf(L + m));
      const yedek = YEDEK.filter((id) => !kom.has(id) && !(ro === 'rahat' && SB[id].cok)); s = SB[yedek[(L + t0) % yedek.length]];
    }
    K = new Kur(r, TEMA[t0 >= 2 ? 'ahsap' : temaOf(L, r)]);   // 3. yeniden kurulustan sonra hafif ahsap (bot bitiremiyorsa) if (s.dar && (ro === 'zor' || r() < 0.4)) K.dp = Math.max(K.dp, 3);
    ext = s.f(K, d, r) || {}; sablon = s.id; ip = s.ip;
    ad = (s.id === 'kristal' ? '' : K.T.ad + ' ') + s.ad;
    if (s.anit) ext.anit = 1;
    if (s.anit || t0 >= 2) { /* sertlestirme yok */ } else if (ro === 'zor') sertlestir(K, 0.12 + 0.12 * zorluk(L), r); else if (d > 0.5) sertlestir(K, 0.06, r);
  }
  // denetimde bot bitiremediyse yeniden kurulurken kademeli hafifletme: 1+ tas birimler sandik (el yapimi / kaptan), 2+ tek sira derinlik
  if (t0 >= 1 && (EL[L] || ro === 'kaptan')) for (const c of K.c) if (c[3] === 'ksTasC' || (t0 >= 2 && /^(oyAC|ksYildizC)$/.test(c[3]))) c[3] = t0 >= 2 && c[3] !== 'ksTasC' ? 'ksFiciC' : 'ksSandikC';
  if (t0 >= 3 && (EL[L] || ro === 'kaptan')) tntEkle(K, 2, r);
  if (t0 >= 1 && (EL[L] || ro === 'kaptan')) {   // kemer (cok agir) -> 3x2 sandik duvari; altin kup -> sandik; donen genis yapi durur
    const yeni = []; for (const c of K.c) { if (/Kemer/.test(c[3])) { for (let a = -1; a <= 1; a++) for (let b = 0; b < 2; b++) yeni.push([c[0] + a, c[1] + b, c[2], (a + b) % 2 ? 'ksSandikMC' : 'ksSandikC', c[4]]); } else yeni.push(c); }
    K.c = yeni; for (const c of K.c) if (c[3] === 'oyAC') c[3] = 'ksSandikKC'; delete ext.don;
  }
  const e0 = engelSira()[L], buyukE = !!(e0 && BUYUK_ENGEL.has(e0) && !(VERI.engelYok && VERI.engelYok[L]));
  if (ext.anit) {   // v13.5 anit vitrin: tasarim oldugu gibi; bot bitiremezse kademeli hafifletme (agir tas -> buz, ek TNT)
    if (t0 >= 1) { hafiflet(K); tntYay(K, 2 * t0); }
    delete ext.anit;
  } else if (ZENGIN) {   // v13.2 anitsal olcek + katmanli malzeme + doluluk
    const tek = new Set(K.c.map((x) => x[4])).size === 1 && !(ext.pl && ext.pl.length > 1);
    buyut(K, tek ? (buyukE ? 7 : 5) : 3, tek ? (buyukE ? 7 : 6) : 5, tek ? 8 : 5, tek ? 9.5 : 8);
    const tad = Object.keys(TEMA).find((k) => TEMA[k] === K.T) || 'ahsap';
    hafiflet(K);
    katman(K, t0 >= 2 ? HAFIF : PALET[tad]);
    doldur(K, ext, tek ? ALT : 50, t0);
    katman(K, t0 >= 2 ? HAFIF : PALET[tad]);   // dolguyla gelen parcalar da bantlara
    tntYay(K, t0 >= 2 ? Math.round(K.c.length / 8) + 2 * Math.min(4, t0) : Math.round(K.c.length / 14) + 2 * t0);   // t0>=2: ~8 blokta bir (2. tur sonrasi)   // v13.2: ~14 blokta bir TNT (+ yeniden kurulusta 2'ser)
  } else if (t0 >= 1 && K.dp === 2) { K.c = K.c.filter((c) => c[2] === 0); K.dp = 1; }
  if (ro === 'rahat') { tntEkle(K, 3 + Math.floor(r() * 3), r); ad = 'Barutlu ' + ad; ip = 'Rahat bölüm: TNT\'leri patlat, zincirleme yıkım!'; }
  else if (ro === 'altin') tntEkle(K, 1, r);
  agirTNT(K, !EL[L] && ro !== 'kaptan' && r() < 0.3);   // net zayif nokta: agir yapida her zaman, digerlerinde ara sira
  while (K.c.length > UST) {   // v13.5: 110 ust siniri: en tepedeki (once arka sira) parcadan budanir
    const ust = (x) => x[1] + olc(x[3])[1]; const m = K.c.reduce((b, x) => (ust(x) > ust(b) + 1e-6 || (Math.abs(ust(x) - ust(b)) < 1e-6 && x[2] > b[2]) ? x : b));
    K.c.splice(K.c.indexOf(m), 1);
  }
  const Y = { ad, ip, sablon, rol: ro, c: K.c, engel: [] };
  if (ext.pl) Y.pl = ext.pl; if (ext.don) Y.don = ext.don; if (ext.denge) Y.denge = 1;
  if (!EL[L] && ro !== 'kaptan' && !(t0 >= 1 && VERI.anitZorla && VERI.anitZorla[L])) hareket(Y, K, null, ro, r, L);   // v13.7: zorla anit bot gecemezse sabit platform (asansor / kayan tablada yuksek vitrin devriliyordu)
  const [ea, eb] = ayak(K.c, K.c[0][4]), sigar = !ZENGIN || !buyukE || (eb - ea + 1 >= 7 && boyH(K.c, K.c[0][4]) >= 7 && !Y.don);   // buyuk engel (cark ...) yalniz en az 7x7 yapinin onunde
  const e = sigar ? e0 : null; if (e && !(VERI.engelYok && VERI.engelYok[L]) && !Y.denge && !(Y.pl && Y.pl.length > 1)) Y.engel = [{ t: e, hiz: +(0.9 + 0.4 * zorluk(L)).toFixed(2), ek: ENG2.has(e) ? 2 : 1 }];
  Y.bot = VERI.bot[L] || 0;
  MC.set(L, Y); return Y;
}
