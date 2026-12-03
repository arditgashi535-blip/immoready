// Messung der Scrollfahrt (node tools/fahrt-messung.js <ordner der gebauten website> [bericht.json])
// Gleicher Ablauf für Vorher/Nachher: Laden (LCP, CLS, Ladevolumen, Anfragen), 470 px scrollen (bewegt sich die Szene?),
// dann die ganze Fahrt mit dem Mausrad vorwärts und rückwärts: Bildabstände (rAF), lange Aufgaben, durchlaufene Stationen.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib');
const ROOT = path.resolve(process.argv[2]); const OUT = process.argv[3];
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.webm': 'video/webm', '.mp4': 'video/mp4' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p);
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end(); } const t = MIME[path.extname(f)] || 'application/octet-stream', h = { 'Content-Type': t };
    if (/text|javascript|json|svg/.test(t) && /br/.test(q.headers['accept-encoding'] || '')) { h['Content-Encoding'] = 'br'; b = zlib.brotliCompressSync(b, { params: { [zlib.constants.BROTLI_PARAM_QUALITY]: 5 } }); } r.writeHead(200, h); r.end(b); }); });
const scene = () => { if (window.__MT && window.__MT.state) return window.__MT.state().key; const e = document.querySelector('.mt-pic.on'); return e ? e.dataset.k : null; };
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch(); const res = {};
  for (const [name, vp] of [['desktop 1440×900', { viewport: { width: 1440, height: 900 } }], ['handy 390×844 (Emulation)', { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 }]]) {
    const ctx = await b.newContext(vp); const p = await ctx.newPage(); const cdp = await ctx.newCDPSession(p); await cdp.send('Network.enable');
    let bytes = 0, reqs = 0, imgs = 0; const fin = new Map(); cdp.on('Network.responseReceived', e => fin.set(e.requestId, e.type)); cdp.on('Network.loadingFinished', e => { bytes += e.encodedDataLength; reqs++; if (fin.get(e.requestId) === 'Image') imgs++; });
    await p.addInitScript(() => { window.__m = { lcp: 0, cls: 0, long: [] };
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.lcp = e.startTime; }).observe({ type: 'largest-contentful-paint', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) if (!e.hadRecentInput) window.__m.cls += e.value; }).observe({ type: 'layout-shift', buffered: true });
      new PerformanceObserver(l => { for (const e of l.getEntries()) window.__m.long.push([Math.round(e.startTime), Math.round(e.duration)]); }).observe({ type: 'longtask', buffered: true }); });
    await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(2500);
    const load = await p.evaluate(() => ({ lcp: Math.round(window.__m.lcp), cls: +window.__m.cls.toFixed(4) })); load.kb = Math.round(bytes / 1024); load.anfragen = reqs; load.bilder = imgs;
    const s0 = await p.evaluate(scene); await p.mouse.move(vp.viewport.width / 2, vp.viewport.height / 2);
    for (let i = 0; i < 10; i++) { await p.mouse.wheel(0, 47); await p.waitForTimeout(30); } await p.waitForTimeout(700);
    const s470 = await p.evaluate(() => ({ y: Math.round(scrollY) })); s470.szene = await p.evaluate(scene);
    await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(400);
    // ganze Fahrt: bis #leistungswelt und zurück, Bildabstände messen
    await p.evaluate(() => { const m = window.__m; m.fr = []; m.keys = []; m.long = []; m.run = true; let last = performance.now();
      const sc = () => { if (window.__MT && window.__MT.state) return window.__MT.state().key; const e = document.querySelector('.mt-pic.on'); return e ? e.dataset.k : null; };
      const tick = t => { m.fr.push(t - last); last = t; const k = sc(); if (m.keys[m.keys.length - 1] !== k) m.keys.push(k); if (m.run) requestAnimationFrame(tick); }; requestAnimationFrame(tick); });
    const end = await p.evaluate(() => { const r = document.getElementById('reise'); return Math.round(r.getBoundingClientRect().bottom + scrollY); });
    const steps = Math.ceil(end / 60); const t0 = Date.now();
    for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, 60); await p.waitForTimeout(16); }
    await p.waitForTimeout(500); const yEnd = await p.evaluate(() => Math.round(scrollY));
    for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, -60); await p.waitForTimeout(16); }
    await p.waitForTimeout(600);
    const run = await p.evaluate(() => { const m = window.__m; m.run = false; const f = m.fr.slice(2).sort((a, b) => a - b), q = x => +f[Math.min(f.length - 1, Math.floor(f.length * x))].toFixed(1);
      return { bilder: f.length, median: q(.5), p95: q(.95), p99: q(.99), max: +f[f.length - 1].toFixed(1), ueber33: f.filter(x => x > 33.4).length, ueber50: f.filter(x => x > 50).length, lange: m.long.length, langeSumme: m.long.reduce((a, x) => a + x[1], 0), stationen: m.keys, cls: +m.cls.toFixed(4), yStart: Math.round(scrollY) }; });
    run.dauer_s = +((Date.now() - t0) / 1000).toFixed(1); run.tourEnde_px = end; run.yEnde = yEnd; run.kbNachFahrt = Math.round(bytes / 1024);
    res[name] = { laden: load, start: s0, nach470px: s470, fahrt: run };
    await ctx.close();
  }
  await b.close(); srv.close(); console.log(JSON.stringify(res, null, 1)); if (OUT) fs.writeFileSync(OUT, JSON.stringify(res, null, 1));
})();
