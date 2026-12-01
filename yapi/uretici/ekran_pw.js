// Foxi Smash: sunucusuz oyun ici ekran goruntusu (390x844, Playwright istekleri dosyadan karsilar). node ekran_pw.js <repo_koku> <cikti> 156,199 [onek] [&ek_adres]
// Oyun ici ekran goruntusu 390x844 (sunucusuz: istekler depodaki dosyalardan karsilanir)
// node ekran2.js KOK CIKTI L1,L2 [onek] [ek_adres]
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const [KOK, OUT, LS, ON = '', EK = ''] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const TUR = { '.js': 'text/javascript', '.mjs': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.mp3': 'audio/mpeg', '.ogg': 'audio/ogg', '.wav': 'audio/wav', '.svg': 'image/svg+xml', '.woff2': 'font/woff2' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const L of LS.split(',').map(Number)) {
    const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, serviceWorkers: 'block' });
    await ctx.route('http://oyun.yerel/**', async (route) => {
      const y = path.normalize(path.join(KOK, decodeURIComponent(new URL(route.request().url()).pathname)));
      if (!y.startsWith(path.resolve(KOK)) || !fs.existsSync(y) || !fs.statSync(y).isFile()) return route.fulfill({ status: 404, body: '' });
      return route.fulfill({ path: y, contentType: TUR[path.extname(y).toLowerCase()] || 'application/octet-stream' });
    });
    const pg = await ctx.newPage();
    pg.on('pageerror', (e) => console.log('HATA', L, String(e).slice(0, 300)));
    pg.on('console', (m) => { if ((m.type() === 'warning' || m.type() === 'error') && !/GPU stall/.test(m.text())) console.log('KONSOL', m.text().slice(0, 220)); });
    await pg.goto(`http://oyun.yerel/yapi/index.html?sv=${L}&kart=0${EK}`);
    await pg.waitForFunction('window.YP && YP.g && YP.g.L == ' + L, null, { timeout: 300000 });
    await pg.waitForTimeout(9000);
    await pg.evaluate(() => { const n = document.getElementById('nm'); if (n) n.style.display = 'none'; });
    await pg.screenshot({ path: path.join(OUT, `${ON}${L}.png`), timeout: 180000 });
    const info = await pg.evaluate(() => { const t = {}; for (const c of YP.cubes) { const k = c.k || c.tur || c.type || '?'; t[k] = (t[k] || 0) + 1; }
      return { calls: YP.ren.info.render.calls, tri: YP.ren.info.render.triangles, n: YP.cubes.length, t, keys: Object.keys(YP.cubes[0] || {}).slice(0, 25) }; });
    console.log(L, JSON.stringify(info));
    await ctx.close();
  }
  await b.close();
})();
