// Foxi Smash: blok turu / engel -> kac bolumde (envanter_bolum.js ciktisi + pilot/izgara.js). node envanter.mjs <repo_koku> <bolum1200.json klasoru>
import fs from 'fs'; import path from 'path'; import { pathToFileURL } from 'url';
const KOK = process.argv[2], OUT = process.argv[3];
const IZ = await import(pathToFileURL(path.join(KOK, 'yapi/pilot/izgara.js')).href);
const B = JSON.parse(fs.readFileSync(path.join(OUT, 'bolum1200.json')));
const tas = {}; for (const f of fs.readdirSync(path.join(KOK, 'yapi/pilot/tasarim'))) { if (!/^t\d+\.json$/.test(f)) continue; const d = JSON.parse(fs.readFileSync(path.join(KOK, 'yapi/pilot/tasarim', f))); Object.assign(tas, d.tasarim || d.bolumler || {}); }
const bv = {}; for (const f of fs.readdirSync(path.join(KOK, 'yapi/bolumler'))) { const d = JSON.parse(fs.readFileSync(path.join(KOK, 'yapi/bolumler', f))); d.b.forEach((b, j) => { bv[d.ilk + j] = b.c.map((c) => c[3]); }); }
const tur = {}, eng = {}, bilinmeyen = []; const ekle = (o, k, L) => { (o[k] = o[k] || new Set()).add(L); };
for (let L = 1; L <= 1200; L++) {
  const v = B[L]; for (const e of v.e) ekle(eng, e, L);
  let ks = null;
  if (v.s && tas[v.s]) { const d = tas[v.s]; try { ks = d.p ? d.p.map((p) => p[0]) : IZ.yerlestir(d).P.map((p) => p[0]); } catch (e) { ks = null; } }
  else if (bv[L]) ks = bv[L];
  if (!ks) { bilinmeyen.push(L); continue; } for (const k of new Set(ks)) ekle(tur, k, L);
}
const say = (o) => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, s.size]).sort((a, b) => b[1] - a[1]));
const ilk = (o) => Object.fromEntries(Object.entries(o).map(([k, s]) => [k, [...s].sort((a, b) => a - b).slice(0, 12)])); fs.writeFileSync(path.join(OUT, 'envanter.json'), JSON.stringify({ tur: say(tur), eng: say(eng), turIlk: ilk(tur), engIlk: ilk(eng), bilinmeyen }, null, 1));
console.log('tur', JSON.stringify(say(tur))); console.log('eng', JSON.stringify(say(eng))); console.log('bilinmeyen', bilinmeyen.length, bilinmeyen.slice(0, 40).join(','));
