// Foxi Smash v13.2: kalibrasyon sonuclarini yapi/mimari/veri.json'a yazar. node yapi/uretici/mimari_veri.mjs [--liste cikti.json]
// Gecer: yikilma / tasma / ic ice yok, bot (en cok 30 atis) bitirir ve atisi top tavanina sigar (top = bot + 3 <= 28; zor / kaptan 32).
// - mimari bolum gecmezse: tohum[L] + 1 (daha hafif / TNT'li yeniden kurulur), bot silinir -> yeniden kalibre listesi
// - Adem'in cizimi (sira.js yapi < 900) gecmezse: resimYok[L] = 1 (o bolumde mimari yapi kurulur) -> yeniden kalibre
// - tanit bolumu: tanitBot + bot. Engelle baslangicta temas: engelYok[L] = 1.
// Son satirdaki kayit esastir (kalibre_kN_*.jsonl, N buyuk olan sonra).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const DIR = path.join(KOK, 'yapi/uretici/rapor/denetim'), VF = path.join(KOK, 'yapi/mimari/veri.json');
const M = await import(path.join(KOK, 'yapi/mimari.js'));
const { TANIT } = await import(path.join(KOK, 'yapi/tanit.js'));
const { SEKIL } = await import(path.join(KOK, 'yapi/pilot/sira.js'));
const V = JSON.parse(fs.readFileSync(VF, 'utf8')); for (const k of ['bot', 'tohum', 'engelYok', 'tanitBot', 'tur', 'resimYok']) V[k] = V[k] || {};
const son = new Map();
const dosyalar = fs.readdirSync(DIR).filter((f) => /^kalibre_k\d+_/.test(f)).sort((a, b) => +a.match(/^kalibre_k(\d+)/)[1] - +b.match(/^kalibre_k(\d+)/)[1]);
for (const f of dosyalar) for (const s of fs.readFileSync(path.join(DIR, f), 'utf8').split('\n')) if (s.trim()) { const r = JSON.parse(s); r._k = +f.match(/^kalibre_k(\d+)/)[1]; son.set(r.L, r); }
const tekrar = [], sayac = { temiz: 0, yikilma: 0, tasma: 0, ortusme: 0, engel: 0, bot: 0, hata: 0, resim: 0 };
const cap = (L, resim) => { const ro = M.rol(L); return resim || ro === 'zor' || ro === 'kaptan' ? 32 : 28; };   // resim (dev cizim) 32
for (const [L, r] of son) {
  if (L < M.ILK || L > M.SON) continue;
  if (V.tur[L] === r._k) { if (!V.bot[L]) tekrar.push(L); continue; }   // bu kayit zaten islendi
  V.tur[L] = r._k;
  const tanit = TANIT[L] && L !== 96, resim = !tanit && L >= 26 && SEKIL[L] && SEKIL[L][0] < 900 && !V.resimYok[L];
  if (r.hata) { sayac.hata++; tekrar.push(L); continue; }
  let sorun = null;
  if (r.dur.dus || r.dur.kay) sorun = 'yikilma'; else if (r.tas.n) sorun = 'tasma'; else if (r.tem.enDerin > 0.2) sorun = 'ortusme';
  else if (r.tem.engel && !V.engelYok[L]) { V.engelYok[L] = 1; sayac.engel++; delete V.bot[L]; tekrar.push(L); continue; }
  else if (!r.bot.kazandi || r.bot.atis + 3 > cap(L, resim)) sorun = 'bot';
  if (sorun) {
    sayac[sorun]++; delete V.bot[L]; tekrar.push(L);
    if (resim) { V.resimYok[L] = 1; sayac.resim++; } else if (!tanit) V.tohum[L] = (V.tohum[L] || 0) + 1;
    continue;
  }
  V.bot[L] = r.bot.atis; if (tanit) V.tanitBot[L] = r.bot.atis; sayac.temiz++;
}
fs.writeFileSync(VF, JSON.stringify(V));
const i = process.argv.indexOf('--liste'); if (i > 0) fs.writeFileSync(process.argv[i + 1], JSON.stringify(tekrar.sort((a, b) => a - b)));
console.log(JSON.stringify(sayac), 'tekrar', tekrar.length, 'bot kayitli', Object.keys(V.bot).length, 'resimYok', Object.keys(V.resimYok).length);
