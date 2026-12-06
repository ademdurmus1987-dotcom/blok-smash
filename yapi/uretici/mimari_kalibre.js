// Foxi Smash v13.1: mimari bolum kalibrasyonu (headless). node yapi/uretici/mimari_kalibre.js ONEK bas son [liste.json]
// Her bolum: oyunun fizigiyle kurulur -> tasma / ic ice / 2 sn kendiliginden yikilma -> bot (kusursuz nisan) kac atista bitirir.
// Cikti rapor/denetim/kalibre_ONEK.jsonl; birlestirme: node yapi/uretici/mimari_veri.mjs
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [ONEK, BAS = '26', SON = '2000', LISTE = ''] = process.argv.slice(2);
const KOK = path.resolve(__dirname, '../..'), OUT = path.join(KOK, 'yapi/uretici/rapor/denetim'); fs.mkdirSync(OUT, { recursive: true });
const DOSYA = path.join(OUT, 'kalibre_' + ONEK + '.jsonl'), PORT = process.env.PORT || 8770;
const TOHUM = "(() => { let a = 12345; Math.random = () => { a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; })();";
(async () => {
  let Ls = []; if (LISTE) Ls = JSON.parse(fs.readFileSync(LISTE, 'utf8')); else for (let L = +BAS; L <= +SON; L++) Ls.push(L);
  const yapildi = new Set(); if (fs.existsSync(DOSYA)) for (const s of fs.readFileSync(DOSYA, 'utf8').split('\n')) if (s.trim()) yapildi.add(JSON.parse(s).L);
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
  let ctx, pg, hatalar = [], sayac = 0;
  const ac = async (L) => {
    if (ctx) await ctx.close().catch(() => {});
    ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 1, serviceWorkers: 'block' }); await ctx.addInitScript(TOHUM);
    pg = await ctx.newPage(); hatalar = [];
    pg.on('pageerror', (e) => hatalar.push('pageerror: ' + String(e).slice(0, 200)));
    pg.on('console', (m) => { if (m.type() === 'error' && !/favicon|GPU stall|WebGL/.test(m.text())) hatalar.push('console: ' + m.text().slice(0, 200)); });
    await pg.goto(`http://localhost:${PORT}/yapi/index.html?test&sekil=1&egri=1&mimari=1&tilki=0&kart=0&sv=${L}`);
    await pg.waitForFunction('window.YP && YP.g && YP.g.L == ' + L, null, { timeout: 300000 });
    await pg.evaluate("import('./uretici/denetim_sayfa.js?v=' + Date.now()).then((m) => { window.DN = m; })"); await pg.waitForFunction('window.DN', null, { timeout: 60000 });
    sayac = 0;
  };
  const yaz = fs.createWriteStream(DOSYA, { flags: 'a' });
  for (const L of Ls) {
    if (yapildi.has(L)) continue;
    let r = null;
    for (let dene = 0; dene < 2 && !r; dene++) {
      try { if (!pg || sayac >= 120) await ac(L); const h0 = hatalar.length;
        r = await Promise.race([pg.evaluate(([L, S]) => DN.kalibre(L, S), [L, +(process.env.SINIR || 40)]), new Promise((_, rej) => setTimeout(() => rej(new Error('zaman asimi')), 240000))]);
        r.hata2 = hatalar.slice(h0); sayac++;
      } catch (e) { console.log('tekrar', L, String(e).slice(0, 160)); pg = null; r = null; }
    }
    if (!r) r = { L, hata: 'olculemedi' };
    yaz.write(JSON.stringify(r) + '\n');
    if (L % 20 === 0) console.log(L, r.ms, r.n, JSON.stringify(r.dur), JSON.stringify(r.bot), new Date().toISOString().slice(11, 19));
  }
  yaz.end(); await b.close();
})();
