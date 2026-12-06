// Foxi Smash v13.1: kalibrasyon sonuclarini yapi/mimari/veri.json'a yazar. node yapi/uretici/mimari_veri.mjs [--liste cikti.json]
// - temiz bolum: bot[L] = botun bitirdigi atis
// - yikilan / tasan / ic ice / bot bitiremeyen bolum: tohum[L] + 1 (yeni tohumla yeniden kurulur), bot silinir -> yeniden kalibre listesi
// - engelle baslangicta temas: engelYok[L] = 1 (engel kalkar)
// Son satirdaki kayit esastir (kalibre_*.jsonl dosyalari ada gore sirayla okunur: k1 < k2 < ...).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = path.join(KOK, 'yapi/uretici/rapor/denetim'), VF = path.join(KOK, 'yapi/mimari/veri.json');
const M = await import(path.join(KOK, 'yapi/mimari.js'));
const { TANIT } = await import(path.join(KOK, 'yapi/tanit.js'));
const V = JSON.parse(fs.readFileSync(VF, 'utf8')); V.bot = V.bot || {}; V.tohum = V.tohum || {}; V.engelYok = V.engelYok || {}; V.tanitBot = V.tanitBot || {}; V.tur = V.tur || {};
const son = new Map();
const dosyalar = fs.readdirSync(DIR).filter((f) => /^kalibre_k\d+_/.test(f)).sort((a, b) => +a.match(/^kalibre_k(\d+)/)[1] - +b.match(/^kalibre_k(\d+)/)[1]);
for (const f of dosyalar) for (const s of fs.readFileSync(path.join(DIR, f), 'utf8').split('\n')) if (s.trim()) { const r = JSON.parse(s); r._k = +f.match(/^kalibre_k(\d+)/)[1]; son.set(r.L, r); }
const tekrar = [], sayac = { temiz: 0, yikilma: 0, tasma: 0, ortusme: 0, engel: 0, bot: 0, hata: 0 };
for (const [L, r] of son) {
  if (TANIT[L] && L !== 96) { if (r.bot) V.tanitBot[L] = r.bot.atis; continue; }
  if (L < M.ILK || L > M.SON) continue;
  if (V.tur[L] === r._k) { if (!V.bot[L]) tekrar.push(L); continue; }   // bu kayit zaten islendi (birlestirme tekrar calisirsa tohum iki kez artmasin)
  V.tur[L] = r._k;
  if (r.hata) { sayac.hata++; tekrar.push(L); continue; }
  let sorun = null;
  if (r.dur.dus || r.dur.kay) sorun = 'yikilma'; else if (r.tas.n) sorun = 'tasma'; else if (r.tem.enDerin > 0.2) sorun = 'ortusme';
  else if (r.tem.engel && !V.engelYok[L]) { V.engelYok[L] = 1; sayac.engel++; delete V.bot[L]; tekrar.push(L); continue; }
  else if (!r.bot.kazandi) sorun = 'bot';
  if (sorun) { sayac[sorun]++; V.tohum[L] = (V.tohum[L] || 0) + 1; delete V.bot[L]; tekrar.push(L); continue; }
  V.bot[L] = r.bot.atis; sayac.temiz++;
}
fs.writeFileSync(VF, JSON.stringify(V));
const i = process.argv.indexOf('--liste'); if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(tekrar.sort((a, b) => a - b)));
console.log(JSON.stringify(sayac), 'tekrar', tekrar.length, 'bot kayitli', Object.keys(V.bot).length);
