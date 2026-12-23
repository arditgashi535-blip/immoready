// gemeinsame Hilfen für die Abnahme-Skripte: Server für dist/site, Seite vorbereiten
const { chromium } = require('playwright'); const http = require('http'), fs = require('fs'), path = require('path'), zlib = require('zlib'); const GZ = {};
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.jpg': 'image/jpeg', '.png': 'image/png', '.svg': 'image/svg+xml', '.mp4': 'video/mp4', '.json': 'application/json', '.woff2': 'font/woff2' };
exports.serve = async (SITE, hook) => { const srv = http.createServer((rq, rs) => { let p = decodeURIComponent(rq.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(SITE, p);
  if (hook && hook(p, rq, rs)) return;
  fs.stat(f, (e, s) => { if (e || !s.isFile()) { rs.writeHead(404); return rs.end(); } const t = MIME[path.extname(f)] || 'application/octet-stream', rg = /bytes=(\d+)-(\d*)/.exec(rq.headers.range || '');
    /* Cache-Kopfzeilen wie bei üblichem Hosting (Prüfmarke, kurze Gültigkeit): ein zweiter Abruf derselben Datei kommt aus dem
       Zwischenspeicher des Browsers bzw. wird mit 304 beantwortet; abschaltbar mit IR_NOCACHE=1 */
    const tag = '"' + s.size.toString(16) + '-' + Math.round(s.mtimeMs).toString(16) + '"', CH = process.env.IR_NOCACHE ? {} : { ETag: tag, 'Last-Modified': new Date(s.mtimeMs).toUTCString(), 'Cache-Control': 'public, max-age=600' };
    if (!process.env.IR_NOCACHE && !rg && rq.headers['if-none-match'] === tag) { rs.writeHead(304, CH); return rs.end(); }
    /* Textdateien komprimiert ausliefern wie bei üblichem Hosting (gzip); abschaltbar mit IR_NOGZIP=1 */
    if (!process.env.IR_NOGZIP && !rg && /\.(html|css|js|json|svg)$/.test(f) && /gzip/.test(rq.headers['accept-encoding'] || '')) { return fs.readFile(f, (e2, d) => { const z = GZ[f + s.mtimeMs] || (GZ[f + s.mtimeMs] = zlib.gzipSync(d, { level: 6 })); rs.writeHead(200, Object.assign({ 'Content-Type': t, 'Content-Encoding': 'gzip', 'Content-Length': z.length }, CH)); rs.end(z); }); }
    if (rg) { const a = +rg[1], z = rg[2] ? +rg[2] : s.size - 1; rs.writeHead(206, { 'Content-Type': t, 'Content-Range': `bytes ${a}-${z}/${s.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': z - a + 1 }); fs.createReadStream(f, { start: a, end: z }).pipe(rs); }
    else { rs.writeHead(200, Object.assign({ 'Content-Type': t, 'Accept-Ranges': 'bytes', 'Content-Length': s.size }, CH)); fs.createReadStream(f).pipe(rs); } }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); return { srv, url: 'http://127.0.0.1:' + srv.address().port + '/' }; };
exports.VIEWS = [['360', 360, 740, true], ['390', 390, 844, true], ['768', 768, 1024, true], ['1440', 1440, 900, false]];
exports.ctx = (b, w, h, touch, extra) => b.newContext(Object.assign({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: !!touch && w < 700, hasTouch: !!touch }, extra || {}));
exports.prep = p => p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); const d = document.querySelector('.demo'); if (d) d.remove(); if (window.__MT) window.__MT.layout(); });
exports.chromium = chromium;

/* Lesbarkeit der Beschriftung der Fahrt: Kontrast jeder Textzeile gegen das, was wirklich dahinter gezeichnet ist (Bild,
   Verläufe, Abdunkelung) – nach der WCAG-Formel. Je Station wird die Schrift ausgeblendet (die Abdunkelung am Textblock
   bleibt), das Fenster aufgenommen und in einer Hilfsseite ausgewertet: «hell» = Kontrast an der hellsten Stelle hinter der
   schlechtesten Zeile (99. Perzentil der Helligkeit), «mittel» = Kontrast gegen die mittlere Helligkeit dieser Zeile.
   Zeilen, die gerade hinter Kopf oder Kontaktleiste oder ausserhalb des Fensters liegen, zählen nicht. Werte unter 1
   heissen: Der Hintergrund ist an dieser Stelle heller als die Schrift. Dazu die Punkte im Bild: Sie dürfen nicht unter
   der Abdunkelung liegen – verglichen wird die Mitte jedes sichtbaren Punkts im Fenster mit und ohne Abdunkelung (gleich
   = der Punkt liegt darüber; Punkte ausserhalb des Fensters oder hinter dem Kopf zählen nicht).
   p = Seite mit geladener Fahrt, helper = leere Seite desselben Browsers. → [{ i, key, els: [{ k, size, n, hell, mittel }], hots: [im Fenster, unverändert] }] */
exports.lesbar = async (p, helper, wait) => { const out = [], n = await p.evaluate(() => document.querySelectorAll('#reise .mt-sc').length);
  for (let i = 0; i < n; i++) { await p.evaluate(i => window.__MT.show(i), i); await p.waitForTimeout(wait || 1300);
    const d = await p.evaluate(() => { const r = document.getElementById('reise'), sc = r.querySelector('.mt-sc.on'), mb = document.querySelector('.mbar'), hd = document.querySelector('header');
      const top = hd ? Math.max(0, hd.getBoundingClientRect().bottom) : 0, ms = mb && getComputedStyle(mb), mr = ms && ms.display !== 'none' && ms.visibility !== 'hidden' ? mb.getBoundingClientRect() : null, bot = mr && mr.height ? Math.min(innerHeight, mr.top) : innerHeight, els = [];
      for (const [k, sel] of [['Überzeile', '.mt-k'], ['Titel', '.mt-t'], ['Text', '.mt-d']]) { const e = sc && sc.querySelector(sel); if (!e || !e.getClientRects().length) continue; const lines = [], tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT), rg = document.createRange(); let t;
        while ((t = tw.nextNode())) { if (!/\S/.test(t.nodeValue)) continue; rg.selectNodeContents(t); const c = getComputedStyle(t.parentElement).color;
          for (const q of rg.getClientRects()) { const y0 = Math.max(top, q.top), y1 = Math.min(bot, q.bottom), x0 = Math.max(0, q.left), x1 = Math.min(innerWidth, q.right); if (x1 - x0 >= 4 && y1 - y0 >= 4 && y1 - y0 >= q.height * .6) lines.push([Math.round(x0), Math.round(y0), Math.round(x1), Math.round(y1), c]); } }
        els.push({ k, size: Math.round(parseFloat(getComputedStyle(e).fontSize)), lines }); }
      const hs = [...r.querySelectorAll('.mt-hot.on')].filter(h => !h.classList.contains('off') && h.getClientRects().length && getComputedStyle(h).visibility !== 'hidden')
        .map(h => { const q = (h.querySelector('.mt-hot-d') || h).getBoundingClientRect(); return [Math.round(q.left + q.width / 2), Math.round(q.top + q.height / 2)]; }).filter(c => c[0] > 3 && c[0] < innerWidth - 3 && c[1] > top + 3 && c[1] < bot - 3);
      return { key: window.__MT.state().key, els, hs }; });
    const shot = async css => { const st = await p.addStyleTag({ content: css }); await p.waitForTimeout(140); const png = (await p.screenshot()).toString('base64'); await st.evaluate(e => e.remove()); return png; };
    const FRZ = '#reise .mt-hot,#reise .mt-hot *,#reise .mt-hot *::before,#reise .mt-hot *::after{animation:none!important;transition:none!important}';
    const a = d.hs.length ? await shot(FRZ) : '', b = d.hs.length ? await shot(FRZ + '#reise .mt-sc::before{display:none!important}') : '';
    const png = await shot('#reise .mt-sc>*,#reise .mt-hot,#reise .mt-nav,#reise .mt-steps{opacity:0!important;transition:none!important}');
    const res = await helper.evaluate(async ({ png, a, b, els, hs }) => { const ctx = async s => { const im = new Image(); im.src = 'data:image/png;base64,' + s; await im.decode(); const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return g; };
      const g = await ctx(png), lin = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }, lum = (r, gg, b) => .2126 * lin(r) + .7152 * lin(gg) + .0722 * lin(b);
      let same = 0; if (hs.length) { const ga = await ctx(a), gb = await ctx(b); for (const [x, y] of hs) { const da = ga.getImageData(x - 1, y - 1, 3, 3).data, db = gb.getImageData(x - 1, y - 1, 3, 3).data; let mx = 0; for (let k = 0; k < da.length; k++) mx = Math.max(mx, Math.abs(da[k] - db[k])); if (mx <= 3) same++; } }
      return { same, els: els.map(e => { let hell = 99, mittel = 99; for (const [x0, y0, x1, y1, col] of e.lines) { const m = col.match(/[\d.]+/g).map(Number), lt = lum(m[0], m[1], m[2]), w = x1 - x0, h = y1 - y0, d = g.getImageData(x0, y0, w, h).data, ls = [];
          for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) { const o = (y * w + x) * 4; ls.push(lum(d[o], d[o + 1], d[o + 2])); }
          ls.sort((a, b) => a - b); hell = Math.min(hell, (lt + .05) / (ls[Math.floor(ls.length * .99)] + .05)); mittel = Math.min(mittel, (lt + .05) / (ls[ls.length >> 1] + .05)); }
        return { k: e.k, size: e.size, n: e.lines.length, hell: +hell.toFixed(2), mittel: +mittel.toFixed(2) }; }) }; }, { png, a, b, els: d.els, hs: d.hs });
    out.push({ i, key: d.key, els: res.els.filter(e => e.n), hots: [d.hs.length, res.same] }); }
  return out; };
