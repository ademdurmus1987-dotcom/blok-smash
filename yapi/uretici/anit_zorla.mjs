// Foxi Smash v13.7: onden 30'dan az blok gorunen (cilis) mimari bolumleri anit vitrine cevirir. node yapi/uretici/anit_zorla.mjs [esik=30]
// Yalniz oyunda mimari yapi kurulan bolumler (Adem'in cizimi / tanit / el yapimi / kaptan disinda). veri.json: anitZorla[L] = sablon,
// o bolumun tohum / bot / tur kaydi silinir (yeniden kalibre). Liste: rapor/denetim/anit_zorla.json
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const KOK = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const VF = path.join(KOK, 'yapi/mimari/veri.json'), ESIK = +(process.argv[2] || 30);
const M = await import(path.join(KOK, 'yapi/mimari.js'));
const V = JSON.parse(fs.readFileSync(VF, 'utf8'));
const KAY = {}; for (const f of fs.readdirSync(path.join(KOK, 'yapi/uretici/rapor/denetim')).filter((f) => /^sonra3_\d\.jsonl$/.test(f)))
  for (const s of fs.readFileSync(path.join(KOK, 'yapi/uretici/rapor/denetim', f), 'utf8').split('\n')) if (s.trim()) { const r = JSON.parse(s); KAY[r.L] = r.kay; }
const A = M.ANIT_IDS(); V.anitZorla = V.anitZorla || {};
M.veriAyar(V);
const liste = [];
for (let L = M.ILK; L <= M.SON; L++) {
  if (KAY[L] !== 'mimari' || V.anitZorla[L]) continue;
  const Y = M.mimari(L); if (!Y || /^(el|kaptan)/.test(Y.sablon) || A.includes(Y.sablon)) continue;
  if (M.onSay(Y.c) >= ESIK) continue;
  const kom = new Set([-2, -1, 1, 2].map((m) => { const z = V.anitZorla[L + m]; return z || M.sablonOf(L + m); }));
  let i = (L * 4) % A.length; for (let t = 0; t < A.length && kom.has(A[i]); t++) i = (i + 1) % A.length;
  liste.push([L, Y.sablon, M.onSay(Y.c), A[i]]);
  V.anitZorla[L] = A[i];
}
for (const [L] of liste) { delete V.tohum[L]; delete V.bot[L]; if (V.tur) delete V.tur[L]; if (V.engelYok) delete V.engelYok[L]; }
fs.writeFileSync(VF, JSON.stringify(V));
fs.writeFileSync(path.join(KOK, 'yapi/uretici/rapor/denetim/anit_zorla.json'), JSON.stringify(liste.map((x) => x[0])));
console.log(liste.length, 'bolum anit vitrine cevrildi'); console.log(liste.slice(0, 30).map((x) => x.join(':')).join(' '));
