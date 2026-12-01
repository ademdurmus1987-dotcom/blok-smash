// Foxi Smash: 1-1200 bolumun tasarim no / tanitim / engel listesi (oyunun YP.lv + YP.engelOf). node envanter_bolum.js <repo_koku> <cikti/bolum1200.json>
const { chromium } = require('playwright'); const fs = require('fs'), path = require('path');
const [KOK] = process.argv.slice(2);
const TUR = { '.js': 'text/javascript', '.html': 'text/html', '.css': 'text/css', '.json': 'application/json', '.glb': 'model/gltf-binary', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.mp4': 'video/mp4', '.svg': 'image/svg+xml' };
(async () => {
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await b.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
  await ctx.route('http://oyun.yerel/**', async (r) => { const y = path.normalize(path.join(KOK, decodeURIComponent(new URL(r.request().url()).pathname))); if (!fs.existsSync(y) || !fs.statSync(y).isFile()) return r.fulfill({ status: 404, body: '' }); return r.fulfill({ path: y, contentType: TUR[path.extname(y)] || 'application/octet-stream' }); });
  const pg = await ctx.newPage(); pg.on('pageerror', (e) => console.log('HATA', String(e).slice(0, 200)));
  await pg.goto('http://oyun.yerel/yapi/index.html?sv=3&kart=0'); await pg.waitForFunction('window.YP && YP.g', null, { timeout: 300000 });
  const r = await pg.evaluate(() => { const o = {}; for (let L = 1; L <= 1200; L++) { const Y = YP.lv(L) || {}; o[L] = { s: Y.sekil || 0, t: Y.tanit ? 1 : 0, e: (YP.engelOf(L, Y) || []).map((q) => q.t) }; } return o; });
  fs.writeFileSync(process.argv[3], JSON.stringify(r)); await b.close();
})();
