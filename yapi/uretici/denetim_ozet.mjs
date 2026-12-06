// Foxi Smash v13.1: denetim ozeti. node yapi/uretici/denetim_ozet.mjs ONEK [ONEK2]
// rapor/denetim/ONEK*.jsonl dosyalarini birlestirir, her bolumu siniflandirir -> rapor/denetim/ONEK_ozet.json (+ ekrana tablo)
// KRITIK: acilmayan / bos bolum, tanimsiz blok, kendiliginden yikilan (2 sn atissiz dusen / kayan blok), platformdan tasan, ic ice giren,
//         engelle baslangicta temas, gecilemez top (top < bot atisi), konsol hatasi.
// UYARI : asiri top (top > 2.2 x bot), 3 yildiz neredeyse imkansiz, mobil icin asiri blok (> 110), 5 bolum icinde ayni sablon / ayni engel.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = path.join(KOK, 'yapi/uretici/rapor/denetim');
const ONEK = process.argv[2] || 'once';
const EG = await import(path.join(KOK, 'yapi/egri.js'));

const satir = [];
for (const f of fs.readdirSync(DIR)) if (f.startsWith(ONEK + '_') && f.endsWith('.jsonl') || f === ONEK + '.jsonl') for (const s of fs.readFileSync(path.join(DIR, f), 'utf8').split('\n')) if (s.trim()) satir.push(JSON.parse(s));
const B = new Map(); for (const r of satir) B.set(r.L, r);

// bot atisi: oyunun kullandigi kaynak (sira.js + dolu esleme, kayitli parca, mimari verisi)
const SKM = await import(path.join(KOK, 'yapi/pilot/sira.js')); const SKS = Object.assign({}, SKM.SEKIL);
{ const src = fs.readFileSync(path.join(KOK, 'yapi/oyun.js'), 'utf8'); const m = src.match(/const D = (\{"19":[^}]*\})/); if (m) { const D = JSON.parse(m[1]), A = Object.assign({}, SKS); for (const L in D) if (SKS[L] && A[D[L]]) SKS[L] = A[D[L]].slice(0, 4).concat(SKS[L].slice(4)); } }
const PV = new Map(); for (let n = 0; n < 20; n++) { const f = path.join(KOK, 'yapi/bolumler/p' + String(n).padStart(2, '0') + '.json'); if (fs.existsSync(f)) { const p = JSON.parse(fs.readFileSync(f, 'utf8')); p.b.forEach((v, i) => PV.set(p.ilk + i, v)); } }
let MIM = null; { const f = path.join(KOK, 'yapi/mimari/veri.json'); if (fs.existsSync(f)) MIM = JSON.parse(fs.readFileSync(f, 'utf8')); }
function botOf(r) {
  if (r.bot) return r.bot;
  if (MIM && MIM.tanitBot && MIM.tanitBot[r.L]) return MIM.tanitBot[r.L];
  if (MIM && MIM.bot && MIM.bot[r.L]) return MIM.bot[r.L];
  if (r.kay === 'mimari') return 0;
  if (r.kay === 'sekil' && SKS[r.L]) return SKS[r.L][2];
  if (r.kay === 'kayit' && PV.has(r.L)) return PV.get(r.L).bot || 0;
  return 0;
}

const K = { acilmadi: 0, bos: 0, tanimsiz: 0, yikilma: 0, tasma: 0, ortusme: 0, engelTemas: 0, gecilemez: 0, konsol: 0, ciliz: 0, topFazla: 0 };
const U = { az55: 0, asiriTop: 0, ucYildizZor: 0, asiriBlok: 0, sablonTekrar: 0, engelTekrar: 0 };
const liste = { K: {}, U: {} }; for (const k in K) liste.K[k] = []; for (const k in U) liste.U[k] = [];
const kritikL = new Set();
const ek = (t, k, L) => { (t === 'K' ? K : U)[k]++; liste[t][k].push(L); if (t === 'K') kritikL.add(L); };
let toplamBlok = 0, enCokBlok = 0;
const sablonlar = [], engeller = [];
for (let L = 1; L <= 2000; L++) {
  const r = B.get(L);
  if (!r || r.hata) { ek('K', 'acilmadi', L); sablonlar.push(null); engeller.push(null); continue; }
  toplamBlok += r.n; enCokBlok = Math.max(enCokBlok, r.n);
  if (!r.n) ek('K', 'bos', L);
  if (r.tanimsiz) ek('K', 'tanimsiz', L);
  if (r.dur.dus || r.dur.kay) ek('K', 'yikilma', L);
  if (r.tas.n) ek('K', 'tasma', L);
  if (r.tem.enDerin > 0.2) ek('K', 'ortusme', L);
  if (r.tem.engel) ek('K', 'engelTemas', L);
  if ((r.hata2 || []).length) ek('K', 'konsol', L);
  const bot = botOf(r);
  if (bot && r.top < bot) ek('K', 'gecilemez', L);
  if (L >= 15 && r.n < 30) ek('K', 'ciliz', L);   // v13.2: 15'ten sonra 30 blok alti cilız kule
  if (L >= 15 && r.top > 32) ek('K', 'topFazla', L);   // v13.2: top 18-28 (en zor 32)
  if (L >= 15 && r.n < 55 && !(r.pls > 1)) ek('U', 'az55', L);
  if (bot && r.top > Math.max(12, 2.2 * bot)) ek('U', 'asiriTop', L);
  if (bot && Math.floor(0.6 * r.top) < 0.55 * bot) ek('U', 'ucYildizZor', L);
  if (r.n > 110) ek('U', 'asiriBlok', L);
  // sablon: mimari -> sablon adi; kayit -> arketip; sekil -> izgara tasarim ailesi (adin son kelimesi)
  const sb = r.sablon && !/^S\d/.test(r.sablon) ? r.sablon : (r.ad || '').split(' ').slice(-1)[0];
  sablonlar.push(L > 50 ? sb : null); engeller.push(L > 50 && r.engel ? r.engel : null);
}
for (let L = 51; L <= 2000; L++) {
  const s = sablonlar[L - 1], e = engeller[L - 1];
  for (let m = 1; m <= 4; m++) { if (s && sablonlar[L - 1 - m] === s) { ek('U', 'sablonTekrar', L); break; } }
  for (let m = 1; m <= 4; m++) { if (e && engeller[L - 1 - m] === e) { ek('U', 'engelTekrar', L); break; } }
}
const cesit = new Set(sablonlar.filter(Boolean)).size;
// zorluk egrisi (dalga): her 10 bolumde zor / rahat yerleri
const egri = { zor: 0, kaptan: 0, rahat: 0 }; for (let L = 26; L <= 2000; L++) { const P = EG.plan(L); if (P.tip === 'kaptan') egri.kaptan++; else if (P.etiket) egri.zor++; if (P.rahat || P.tip === 'altin') egri.rahat++; }
const ozet = { onek: ONEK, olculen: B.size, kritikBolum: kritikL.size, kritik: K, uyari: U, cesit, ortBlok: +(toplamBlok / Math.max(1, B.size)).toFixed(1), enCokBlok, egri, liste };
fs.writeFileSync(path.join(DIR, ONEK + '_ozet.json'), JSON.stringify(ozet, null, 1));
console.log(JSON.stringify({ onek: ONEK, olculen: B.size, kritikBolum: kritikL.size, kritik: K, uyari: U, cesit, ortBlok: ozet.ortBlok, enCokBlok, egri }, null, 1));
for (const k in liste.K) if (liste.K[k].length) console.log('K', k, liste.K[k].slice(0, 40).join(','));
