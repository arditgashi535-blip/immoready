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
