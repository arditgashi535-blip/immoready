// Messung der Scrollfahrt auf Handygrösse (Simulation, kein echtes Gerät):
// Chromium mit Handy-Emulation (390×844, Touch), gedrosselter Prozessor (4×) und echten Touch-Scrollgesten über das
// DevTools-Protokoll. Gemessen wird je Ablauf: Rückstand des Bilds hinter der Scrollposition, Reaktionszeit beim Umkehren,
// gezeigte Bilder je Sekunde, lange Aufgaben im Hauptthread, Bildabstände – dazu die beim Start übertragene Datenmenge.
// Aufruf: node tools/fahrt-handy-messung.js <site-ordner> [name]  → docs/scrollfahrt/handy-<name>.json
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const SITE = path.resolve(process.argv[2] || 'dist/site'), NAME = process.argv[3] || 'messung';
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.mp4': 'video/mp4', '.webm': 'video/webm', '.svg': 'image/svg+xml', '.bin': 'application/octet-stream' };
const q = (a, p) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(s.length * p))]; };
(async () => {
  const srv = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(SITE, p);
    fs.stat(f, (e, s) => { if (e) { rs.writeHead(404); return rs.end(); } const t = MIME[path.extname(f)] || 'application/octet-stream', rg = /bytes=(\d+)-(\d*)/.exec(rq.headers.range || '');
      if (rg) { const a = +rg[1], z = rg[2] ? +rg[2] : s.size - 1; rs.writeHead(206, { 'Content-Type': t, 'Content-Range': `bytes ${a}-${z}/${s.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': z - a + 1 }); fs.createReadStream(f, { start: a, end: z }).pipe(rs); }
      else { rs.writeHead(200, { 'Content-Type': t, 'Accept-Ranges': 'bytes', 'Content-Length': s.size }); fs.createReadStream(f).pipe(rs); } }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + srv.address().port + '/index.html';
  const b = await chromium.launch(); const out = { name: NAME, geraet: 'Simulation: Chromium, 390×844, Touch, Prozessor 4× gedrosselt', ablaeufe: {} };
  const ctxOpt = { viewport: { width: 390, height: 844 }, deviceScaleFactor: 2, isMobile: true, hasTouch: true, userAgent: 'Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Mobile Safari/537.36' };

  /* 1 Kaltstart mit gedrosseltem Netz: übertragene Datenmenge in den ersten 12 s, ohne zu scrollen */
  { const ctx = await b.newContext(ctxOpt), p = await ctx.newPage(), c = await ctx.newCDPSession(p); let bytes = 0; const by = {};
    await c.send('Network.enable'); await c.send('Network.emulateNetworkConditions', { offline: false, latency: 70, downloadThroughput: 9e6 / 8, uploadThroughput: 3e6 / 8 });
    const typ = {}; c.on('Network.responseReceived', e => { typ[e.requestId] = /\.(mp4|webm)/.test(e.response.url) ? 'video' : /\.bin/.test(e.response.url) ? 'sequenz' : /\.(webp|jpg|png|svg)/.test(e.response.url) ? 'bild' : 'rest'; });
    c.on('Network.dataReceived', e => { bytes += e.encodedDataLength; const t = typ[e.requestId] || 'rest'; by[t] = (by[t] || 0) + e.encodedDataLength; });
    const t0 = Date.now(); await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForFunction(() => window.__MT, null, { timeout: 30000 });
    const tNav = Date.now() - t0; await p.waitForTimeout(Math.max(0, 12000 - (Date.now() - t0)));
    out.kaltstart = { netz: '9 Mbit/s, 70 ms', navBereitMs: tNav, bytes12s: bytes, nachArt: by }; await ctx.close(); }

  /* 2 Abläufe mit Touch-Gesten */
  const ctx = await b.newContext(ctxOpt), p = await ctx.newPage(), c = await ctx.newCDPSession(p); const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT);
  await p.evaluate(() => { const cb = document.getElementById('reviewToggle'); if (cb && cb.checked) cb.click(); const d = document.querySelector('.demo'); if (d) d.remove(); window.__MT.layout(); });
  await p.waitForTimeout(9000);                                   /* Medien der ersten Übergänge laden lassen */
  await c.send('Emulation.setCPUThrottlingRate', { rate: 4 });
  await p.evaluate(() => {
    const M = window.__M = { s: [], lt: [], shown: 0, on: false };
    try { new PerformanceObserver(l => l.getEntries().forEach(e => { if (M.on) M.lt.push(e.duration); })).observe({ entryTypes: ['longtask'] }); } catch (e) { }
    document.querySelectorAll('video.mt-video').forEach(v => { if (!v.requestVideoFrameCallback) return; const cb = () => { if (M.on && +v.style.opacity > 0.5) M.shown++; v.requestVideoFrameCallback(cb); }; v.requestVideoFrameCallback(cb); });
    const pin = document.querySelector('.mt-pin'), root = document.getElementById('reise');
    /* Probe je Bild NACH den Bildberechnungen der Seite (Nachricht aus dem rAF heraus): Scrollposition und gezeigter Stand desselben Bilds */
    const ch = new MessageChannel(); let tf = 0; ch.port1.onmessage = () => { if (M.on) { const s = window.__MT.state(); const inSpan = (s.spans || []).some(c => s.x > c[0] + 0.05 * (c[1] - c[0]) && s.x < c[1] - 0.05 * (c[1] - c[0])); M.s.push([tf, window.pageYOffset, s.x, s.lag, s.clip ? 1 : 0, s.draws || 0, s.key, s.ferr === undefined ? -2 : s.ferr, inSpan ? 1 : 0]); } };
    const loop = t => { tf = t; ch.port2.postMessage(0); requestAnimationFrame(loop); }; requestAnimationFrame(loop);
  });
  const settle = async () => { for (let i = 0; i < 80; i++) { const s = await p.evaluate(() => { const s = window.__MT.state(); return s.lag <= 0.003 && !s.playing; }); if (s) break; await p.waitForTimeout(100); } await p.waitForTimeout(300); };
  const at = async i => { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await settle(); };
  /* Wischgeste mit echten Touch-Ereignissen: Finger zieht in Abschnitten von höchstens 500 px, 60 Schritte je Sekunde.
     fling = Finger hebt in der Bewegung ab (Nachlauf des Browsers), sonst hält er kurz an, bevor er abhebt. */
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const swipe = async (dist, speed, fling) => { let rest = Math.abs(dist); const sg = Math.sign(dist);
    while (rest > 0.5) { const d = Math.min(500, rest), n = Math.max(2, Math.round(d / speed * 60)), y0 = sg > 0 ? 700 : 180; rest -= d;
      await c.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: 195, y: y0 }] });
      for (let i = 1; i <= n; i++) { const t = Date.now(); await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: y0 - sg * d * i / n }] }); await sleep(Math.max(0, 16.7 - (Date.now() - t))); }
      if (!fling || rest > 0.5) { await sleep(60); await c.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: 195, y: y0 - sg * d }] }); await sleep(40); }
      await c.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); if (rest > 0.5) await sleep(30); } };
  const U = await p.evaluate(() => document.querySelector('.mt-pin').offsetHeight * (matchMedia('(max-width:700px)').matches ? 0.8 : 1));
  const run = async (name, fn) => {
    await p.evaluate(() => { const M = window.__M; M.s = []; M.lt = []; M.shown = 0; M.on = true; });
    await fn(); await p.waitForTimeout(1200);
    const M = await p.evaluate(() => { const M = window.__M; M.on = false; return { s: M.s, lt: M.lt, shown: M.shown }; });
    const s = M.s, mov = s.filter((r, i) => i > 0 && Math.abs(r[1] - s[i - 1][1]) > 0.5), dts = s.slice(1).map((r, i) => r[0] - s[i][0]);
    const lag = mov.map(r => r[3]), dur = s.length ? (s[s.length - 1][0] - s[0][0]) / 1000 : 0, movDur = mov.length * (q(dts, 0.5) || 16.7) / 1000;
    /* Reaktion beim Umkehren: Zeit vom Richtungswechsel der Scrollposition bis sich das Bild (x) in die neue Richtung bewegt */
    const rev = []; let ld = 0; for (let i = 1; i < s.length; i++) { const d1 = s[i][1] - s[i - 1][1]; if (Math.abs(d1) <= 0.5) continue; const dir = Math.sign(d1);
      if (ld && dir !== ld) { let hit = -1; for (let k = i; k < s.length; k++) { if ((s[k][2] - s[k - 1][2]) * dir > 0.0005) { hit = s[k][0] - s[i - 1][0]; break; } } rev.push(hit < 0 ? s[s.length - 1][0] - s[i - 1][0] : hit); } ld = dir; }
    const draws = s.length ? s[s.length - 1][5] - s[0][5] : 0, pics = M.shown + draws;
    /* Bildfolge: Abweichung des gezeigten Filmbilds vom Soll (in Bildern) und Anteil der Proben im Übergang, in denen der Film zu sehen war */
    const fe = s.filter(r => r[7] >= 0).map(r => r[7]), inS = s.filter(r => r[8]), filmShare = inS.length ? inS.filter(r => r[4]).length / inS.length : null;
    out.ablaeufe[name] = { dauerS: +dur.toFixed(2), bewegtS: +movDur.toFixed(2), rueckstandU: { mittel: +(lag.reduce((a, v) => a + v, 0) / (lag.length || 1)).toFixed(3), p95: +q(lag, 0.95).toFixed(3), max: +Math.max(0, ...lag).toFixed(3) }, rueckstandPx: Math.round(q(lag, 0.95) * U),
      umkehrMs: rev.map(v => Math.round(v)), bilderGezeigt: pics, bilderJeS: movDur > 0.2 ? +(pics / movDur).toFixed(1) : 0, rafMs: { median: +q(dts, 0.5).toFixed(1), p95: +q(dts, 0.95).toFixed(1), max: +Math.max(0, ...dts).toFixed(1) }, langeAufgaben: { n: M.lt.length, summeMs: Math.round(M.lt.reduce((a, v) => a + v, 0)), maxMs: Math.round(Math.max(0, ...M.lt)) }, filmAbweichungBilder: fe.length ? { p95: q(fe, 0.95), max: Math.max(...fe) } : null, filmAnteil: filmShare === null ? null : +filmShare.toFixed(2), endeStation: s.length ? s[s.length - 1][6] : null };
    await settle();
  };
  /* B1 langsam vom Eingang durch die Tür */
  await at(2); await run('langsam-durch-die-tuer', async () => { await swipe(Math.round(1.6 * U), 160, false); });
  /* B2 mittendrin stoppen, mehrfach vor und zurück */
  await at(2); await swipe(Math.round(0.75 * U), 500, false); await p.waitForTimeout(700);
  await run('vor-und-zurueck-in-der-tuer', async () => { for (let k = 0; k < 4; k++) { await swipe(140, 420, false); await swipe(-140, 420, false); } });
  /* B3 schnell vom Garten ins Bad und sofort zurück */
  await at(1); await run('schnell-garten-bad-und-zurueck', async () => { await swipe(Math.round(5.6 * U), 5200, false); await swipe(-Math.round(5.6 * U), 5200, false); });
  /* B4 normaler Wisch mit Nachlauf */
  await at(3); await run('wisch-mit-nachlauf', async () => { await swipe(420, 1600, true); await p.waitForTimeout(1500); });
  out.fehler = errs; out.state = await p.evaluate(() => { const s = window.__MT.state(); return { key: s.key, videos: (s.videos || []).length, seq: s.seq || null }; });
  fs.mkdirSync(path.join(__dirname, '../docs/scrollfahrt'), { recursive: true }); fs.writeFileSync(path.join(__dirname, '../docs/scrollfahrt/handy-' + NAME + '.json'), JSON.stringify(out, null, 1));
  console.log('Kaltstart 12 s:', (out.kaltstart.bytes12s / 1e6).toFixed(2), 'MB', JSON.stringify(Object.fromEntries(Object.entries(out.kaltstart.nachArt).map(([k, v]) => [k, +(v / 1e6).toFixed(2)]))));
  for (const [k, v] of Object.entries(out.ablaeufe)) console.log(k.padEnd(32), 'Rückstand p95', String(v.rueckstandU.p95).padEnd(6), 'U =', String(v.rueckstandPx).padStart(4), 'px | Umkehr', JSON.stringify(v.umkehrMs), '| Bilder/s', v.bilderJeS, '| rAF p95', v.rafMs.p95, 'max', v.rafMs.max, '| lange Aufgaben', v.langeAufgaben.n, v.langeAufgaben.summeMs + ' ms', '| Film', v.filmAnteil, v.filmAbweichungBilder ? 'Abw. p95 ' + v.filmAbweichungBilder.p95 + ' max ' + v.filmAbweichungBilder.max : '', '| Ende', v.endeStation);
  if (errs.length) console.log('Fehler:', errs.slice(0, 3));
  await b.close(); srv.close();
})();
