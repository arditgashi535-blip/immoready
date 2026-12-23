// t35 – Scrollfahrt mit Prüfmedien (tests/fixtures/tour-media, deutlich als Prüfbild beschriftet, plus Prüf-Bildfolgen aus
// tests/fixtures/tour-clips, erzeugt mit tools/fahrt-sequenzen.py --roh): Übergangsfilme werden als Bildfolge über die Scrollposition
// gefahren (vor und zurück, jede Stelle hat ihr Bild); fehlen sie, fallen sie aus oder kommen sie verspätet, bleiben die Bilder und
// die Station. Ohne Zwischenbild läuft die Fahrt ebenfalls. Dazu die Leistungsvideos (Wasserhahn, Technikraum) und der Rückfall auf 3D.
// Die tatsächlich ausgelieferten Medien prüft t38-scrollfahrt.js.
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const http = require('http'), fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const log = []; const ok = (c, m) => log.push((c ? 'PASS ' : 'FAIL ') + m);
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.webm': 'video/webm', '.mp4': 'video/mp4', '.svg': 'image/svg+xml', '.json': 'application/json' };
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ir-mt-'));
  execFileSync('python3', ['build.py'], { cwd: ROOT, env: { ...process.env, IR_MEDIA: path.join(ROOT, 'tests/fixtures/tour-media'), IR_LIVEMEDIA: path.join(ROOT, 'tests/fixtures/live-media'), IR_DIST: path.join(tmp, 'dist') }, stdio: 'ignore' });
  const SITE = path.join(tmp, 'dist/site'), site = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(SITE, p);
    fs.stat(f, (e, s) => { if (e) { r.writeHead(404); return r.end(); } const t = MIME[path.extname(f)] || 'application/octet-stream', rg = /bytes=(\d+)-(\d*)/.exec(q.headers.range || '');
      if (rg) { const a = +rg[1], z = rg[2] ? +rg[2] : s.size - 1; r.writeHead(206, { 'Content-Type': t, 'Content-Range': `bytes ${a}-${z}/${s.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': z - a + 1 }); fs.createReadStream(f, { start: a, end: z }).pipe(r); }
      else { r.writeHead(200, { 'Content-Type': t, 'Accept-Ranges': 'bytes', 'Content-Length': s.size }); fs.createReadStream(f).pipe(r); } }); });
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + srv.address().port + '/';
  ok(/<section class="mt" id="reise"/.test(site) && !/class="jr"/.test(site) && fs.existsSync(path.join(SITE, 'assets/tour-media/technik.jpg')), 'Produktionsform: Scrollfahrt statt 3D, Bilder als Dateien');
  ok(/data-q="[^"]*aussen&gt;garten[^"]*assets\/tour-media\/aussen-garten\.m1\.bin[^"]*assets\/tour-media\/aussen-garten\.d1\.bin/.test(site) && /<canvas class="mt-film"/.test(site) && !/<video[^>]*class="mt-video/.test(site) && !/aussen&gt;eingang/.test(site) && fs.existsSync(path.join(SITE, 'assets/tour-media/aussen-garten.d2.bin')), 'Übergangsfilme als Bildfolgen verknüpft (Handy- und Desktop-Fassung, je zwei Teile, nicht eingebettet); nicht aufeinanderfolgendes Paar wird nicht verknüpft; kein <video> im Rundgang');
  ok(!/eingang-tuer/.test(site) && (site.match(/class="mt-pic/g) || []).length === 8, 'ohne Zwischenbild-Datei: 8 Bilder, der Zwischenschritt entfällt einfach');
  const b = await chromium.launch(); const errs = [];
  const prep = p => p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); const d = document.querySelector('.demo'); if (d) d.remove(); window.__MT.layout(); scrollTo({ top: 0, behavior: 'instant' }); });
  const to = (p, y) => p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), Math.round(y));
  const vid = p => p.evaluate(() => { const v = document.querySelector('.mt-film'), s = window.__MT.state(); return { o: +getComputedStyle(v).opacity, clip: s.clip, key: s.key, film: s.film }; });
  let p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
  const vreq = []; p.on('request', q => { if (/\.bin$/.test(q.url())) vreq.push(path.basename(q.url())); });
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(700); await prep(p); await p.waitForTimeout(300);
  const s0 = await p.evaluate(() => { const r = document.getElementById('reise'), sc = r.querySelector('.mt-sc.on'); return { k: sc.querySelector('.mt-k').textContent.replace(/­/g, ''), nav: [...r.querySelectorAll('.mt-nav button')].map(x => x.textContent.replace(/­/g, '')).join('|'), tag: r.querySelectorAll('.mt-tag,.ph-tag').length, tools: r.querySelectorAll('[data-demo],[data-light],[data-view]').length, s: window.__MT.state() }; });
  ok(s0.k === 'Professionelle Liegenschaftsbetreuung' && s0.nav === 'Gebäude|Garten|Eingang|Treppenhaus|Wohnung|Bad|Technikraum|Vermittlung', 'Einstieg und direkte Raumwahl mit 8 Bereichen');
  ok(s0.tag === 0 && s0.tools === 0, 'kein Schildchen auf der Bühne (Hinweis steht im Impressum); keine Demo-/Licht-/Detail-Werkzeuge');
  ok(s0.s.seqs.some(q => q[0] === 'aussen>garten') && !s0.s.clip && !s0.s.seqOff, 'Übergangsfilme sind bekannt, beim Start ist das Standbild zu sehen');
  await p.waitForFunction(() => window.__MT.state().seqs[0][1] === 2, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(300);
  ok(vreq.join(',') === 'aussen-garten.d1.bin', 'vor dem Start der Fahrt wird nur Teil 1 des ersten Übergangs geladen (' + vreq.join(', ') + ')');
  /* Video über die Scrollposition fahren: aussen → garten */
  const y1 = await p.evaluate(() => window.__MT.target(1)), U = await p.evaluate(() => document.querySelector('.mt-pin').offsetHeight);
  const x0 = 0.42 * U, x1 = 1.37 * U;                       /* Bereich des Übergangs (Ende Halt aussen … Beginn Halt garten) */
  /* Ruhe heisst: Das Bild steht genau an der Scrollposition (Rückstand 0). Eine Schwelle von 0,004 Bühnenhöhen reichte nicht:
     knapp neben einer Bildgrenze (hier Bild 14,40) zeigte der Rückweg im letzten Zwanzigstel der Annäherung noch Bild 15. */
  const rest = async () => { for (let i = 0; i < 150; i++) { const s = await p.evaluate(() => { const s = window.__MT.state(); return s.lag <= 0.0002 && (!s.clip || s.ferr === 0); }); if (s) return; await p.waitForTimeout(100); } };
  const vis = p => p.evaluate(() => { const s = window.__MT.state(), v = document.querySelector('.mt-film'), c = v.getContext('2d'); let sum = 0; try { const d = c.getImageData(0, 0, v.width, v.height).data; for (let i = 0; i < d.length; i += 4003) sum += d[i]; } catch (e) { sum = -1; } return { clip: s.clip, x: s.x, o: +getComputedStyle(v).opacity, f: s.film ? s.film[1] : -1, n: s.seqs[0][4], want: Math.round((s.x - s.spans[0][0]) / (s.spans[0][1] - s.spans[0][0]) * (s.seqs[0][4] - 1)), ferr: s.ferr, sum, playing: s.playing }; });
  await to(p, x0 + (x1 - x0) * 0.25); await p.waitForFunction(() => window.__MT.state().clip, null, { timeout: 15000 }).catch(() => {}); await rest();
  const a = await vis(p); await to(p, x0 + (x1 - x0) * 0.75); await rest();
  const c = await vis(p); await to(p, x0 + (x1 - x0) * 0.25); await rest();
  const a2 = await vis(p);
  ok(a.clip && a.o === 1 && a.n === 72 && a.f === a.want && c.f === c.want && c.f > a.f + 30 && c.x > a.x + 0.3 && a2.f === a.f && Math.abs(a2.x - a.x) < 0.02 && a.sum > 0 && c.sum !== a.sum && a2.sum === a.sum && !a.playing, 'Bildfolge folgt der Scrollposition: vorwärts Bild ' + a.f + ' → ' + c.f + ' von ' + a.n + ' (x ' + a.x + ' → ' + c.x + '), rückwärts wieder Bild ' + a2.f + ' mit demselben Bildinhalt; nichts wird abgespielt');
  ok(['aussen-garten.d1.bin', 'aussen-garten.d2.bin'].every(n => vreq.filter(x => x === n).length === 1) && !vreq.some(x => /\.m[12]\.bin/.test(x)) && !vreq.some(x => /aussen-eingang/.test(x)), 'beide Teile des Übergangs wurden je einmal geladen, nur in der Desktop-Fassung (' + vreq.join(', ') + ')');
  await to(p, y1); await p.waitForFunction(() => !(window.__MT.state().lag > 0.004), null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(350); const h = await vid(p);
  ok(h.o === 0 && !h.clip && h.key === 'garten', 'an der Station ist das Standbild sichtbar, der Film ausgeblendet');
  /* nicht aufeinanderfolgendes Paar (aussen>eingang) wird ignoriert; Sprung über mehrere Stationen */
  await p.click('.mt-nav button[data-go="6"]'); await p.waitForFunction(() => window.__MT.state().key === 'technik' && !window.__MT.state().moving, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(500);
  const tk = await p.evaluate(() => { const sc = document.querySelector('.mt-sc.on'); return { k: window.__MT.state().key, pre: [...sc.querySelectorAll('[data-pre]')].map(x => x.dataset.pre), cur: document.querySelector('.mt-nav button.on').getAttribute('aria-current'), inert: document.querySelectorAll('.mt-sc[inert]').length, v: +getComputedStyle(document.querySelector('.mt-film')).opacity }; });
  ok(tk.k === 'technik' && tk.pre.includes('technik') && tk.cur === 'step' && tk.inert === 7 && tk.v === 0, 'Sprung zum Technikraum: Anfrage «Technischer Gebäudeunterhalt», übrige Beschriftungen inaktiv, kein Film sichtbar');
  ok(errs.length === 0, 'keine JS-Fehler ' + errs.join(' | '));
  await p.close();
  /* ausgefallener Film (Fall C der Abnahme): Bilder übernehmen, Text, Punkte, Navigation und Anfrage funktionieren weiter */
  p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
  await p.route(/aussen-garten\.[md][12]\.bin/, r => r.abort()); await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(600); await prep(p);
  const U2 = await p.evaluate(() => document.querySelector('.mt-pin').offsetHeight); await to(p, (0.42 + 0.95 * 0.72) * U2); await p.waitForTimeout(900);
  const fb = await p.evaluate(() => ({ v: +getComputedStyle(document.querySelector('.mt-film')).opacity, pics: [...document.querySelectorAll('.mt-pic')].filter(e => getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > 0.05).map(e => e.dataset.k).join('+'), mv: window.__MT.state().moving, fail: window.__MT.state().seqs[0][1] }));
  await to(p, await p.evaluate(() => window.__MT.target(1))); await p.waitForTimeout(500);
  const fg = await p.evaluate(() => { const s = window.__MT.state(), sc = document.querySelector('.mt-sc.on'), hs = [...document.querySelectorAll('.mt-hot.on')].filter(h => getComputedStyle(h).visibility !== 'hidden' && h.getBoundingClientRect().width > 0), a = sc.querySelector('a[data-pre]'); return { key: s.key, t: sc.querySelector('h1,h2,.mt-t').textContent, hot: hs.length, cur: document.querySelector('.mt-nav button.on').textContent.replace(/\u00ad/g, ''), pre: a && a.dataset.pre, href: a && a.getAttribute('href') }; });
  ok(fg.key === 'garten' && /Garten/.test(fg.t) && fg.hot >= 1 && fg.cur === 'Garten' && fg.pre === 'gartenunterhalt' && /^#/.test(fg.href || ''), 'ausgefallener Film: Station Garten mit Text, Punkten (' + fg.hot + '), Navigation und Offert-Link (' + fg.pre + ')');
  await to(p, await p.evaluate(() => window.__MT.target(2))); await p.waitForTimeout(400);
  ok(fb.v === 0 && fb.pics === 'aussen+garten' && fb.mv && fb.fail !== 2 && (await p.evaluate(() => window.__MT.state().key)) === 'eingang' && errs.length === 0, 'ausgefallener Übergangsfilm: Bildübergang übernimmt, die Fahrt geht weiter, keine JS-Fehler');
  await p.close();
  /* verspäteter Film: Die Bildfolge trifft erst ein, wenn die Fahrt schon weiter ist – Station und Position bleiben; steht die Fahrt
     dagegen mitten in einem Übergang, der mit Standbildern begonnen hat, blendet der Film dort nachträglich ein */
  p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
  let rel = null; const held = new Promise(r => { rel = r; });
  await p.route(/aussen-garten\.d1\.bin/, async r => { await held; r.continue(); }); await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(600); await prep(p);
  const U3 = await p.evaluate(() => document.querySelector('.mt-pin').offsetHeight); await to(p, (0.42 + 0.95 * 0.5) * U3); await p.waitForTimeout(700);
  const l0 = await p.evaluate(() => { const s = window.__MT.state(); return { clip: s.clip, still: s.still, x: s.x, key: s.key, y: scrollY }; });
  rel(); await p.waitForFunction(() => window.__MT.state().clip, null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(500);
  const l1 = await p.evaluate(() => { const s = window.__MT.state(); return { clip: s.clip, still: s.still, x: s.x, key: s.key, y: scrollY, o: +getComputedStyle(document.querySelector('.mt-film')).opacity, ferr: s.ferr }; });
  ok(!l0.clip && l0.still && l1.clip && l1.o === 1 && l1.ferr === 0 && l1.x === l0.x && l1.y === l0.y && l1.key === l0.key, 'verspäteter Film: mitten im Übergang erst Standbilder, dann blendet das passende Filmbild ein – Position (x ' + l1.x + ') und Station (' + l1.key + ') unverändert');
  await p.close();
  /* Handy: Bühne passt, Knöpfe sichtbar */
  for (const [w2, h2] of [[390, 844], [360, 640]]) {
    p = await b.newPage({ viewport: { width: w2, height: h2 }, isMobile: true, hasTouch: true }); await p.goto(url); await p.waitForTimeout(600); await prep(p); await p.waitForTimeout(200);
    const m = await p.evaluate(() => { const bar = document.querySelector('.mbar'), lim = innerHeight - (bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().height : 0);
      const bs = [...document.querySelectorAll('.mt-sc.on .mt-acts a')].map(a => a.getBoundingClientRect()); return { vis: bs.every(r => r.top >= 0 && r.bottom <= lim + 1), hgt: bs.every(r => r.height >= 48), ov: document.documentElement.scrollWidth - innerWidth, img: document.querySelector('.mt-stage').getBoundingClientRect().height }; });
    ok(m.vis && m.hgt && m.ov <= 0 && m.img >= 150, w2 + '×' + h2 + ': Bild oben, beide Buttons ohne Scrollen sichtbar und mind. 48 px hoch, kein Überlauf');
    await p.close();
  }
  /* Wasserhahn als Video: keine zusätzliche programmierte Tropfenanimation; «Nach der Reparatur» zeigt das zweite Bild */
  p = await b.newPage({ viewport: { width: 1280, height: 900 } }); await p.goto(url + '#sanitaer'); await p.waitForTimeout(600);
  await p.waitForFunction(() => { const v = document.querySelector('[data-page="leistung"] .live-dripv video'); return v && !v.paused && v.currentTime > 0; }, null, { timeout: 15000 }).catch(() => {});
  const dv = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-dripv'), v = el && el.querySelector('video'); return { el: !!el, play: v && !v.paused && v.currentTime > 0, loop: v && v.loop, muted: v && v.muted, canvas: el ? el.querySelectorAll('canvas').length : -1, old: document.querySelectorAll('[data-page="leistung"] .live-drip').length, tag: el ? el.querySelectorAll('.live-tag').length : -1 }; });
  ok(dv.el && dv.play && dv.loop && dv.muted && dv.canvas === 0 && dv.old === 0 && dv.tag === 0, 'Sanitär: Video läuft in Schleife (stumm), keine doppelte Tropfenanimation, ohne Schildchen');
  await p.click('[data-page="leistung"] .live-dripv .live-btn'); await p.waitForTimeout(300);
  const dfix = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-dripv'); return { img: !el.querySelector('.dv-fixed').hidden, paused: el.querySelector('video').paused, st: el.querySelector('.live-state').textContent, pr: el.querySelector('.live-btn').getAttribute('aria-pressed') }; });
  ok(dfix.img && dfix.paused && /Dicht/.test(dfix.st) && dfix.pr === 'true', '«Nach der Reparatur»: zweites Bild ohne Tropfen, Video angehalten');
  await p.goto(url + '#technik'); await p.waitForTimeout(600);
  await p.waitForFunction(() => { const v = document.querySelector('[data-page="leistung"] .live-techv video'); return v && !v.paused; }, null, { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => { const v = document.querySelector('[data-page="leistung"] .live-techv video'); return !!v && !v.paused && !document.querySelector('[data-page="leistung"] .live-tech svg'); }), 'Technikraum: Video ersetzt die Darstellung');
  await p.close();
  /* Bewegung reduzieren: kein Film, direkter Wechsel */
  p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); const vr = []; p.on('request', q => { if (/\.bin$/.test(q.url())) vr.push(q.url()); });
  await p.goto(url); await p.waitForTimeout(500); await p.click('.mt-sc.on .mt-acts a[data-go="3"]'); await p.waitForTimeout(300);
  const rm = await p.evaluate(() => ({ s: window.__MT.state(), o: +getComputedStyle(document.querySelector('.mt-film')).opacity }));
  ok(rm.s.key === 'treppenhaus' && rm.s.mode === 'static' && rm.o === 0 && vr.length === 0, 'Bewegung reduzieren: Wechsel ohne Film und ohne Fahrt, keine Bildfolge geladen');
  await p.close(); await b.close(); srv.close();
  /* Rückfall: ohne Medien bleibt der 3D-Rundgang */
  const base = fs.readFileSync(path.join(ROOT, 'dist/site/index.html'), 'utf8');
  const has = fs.existsSync(path.join(ROOT, 'assets/tour-media/aussen.jpg')) || fs.existsSync(path.join(ROOT, 'assets/tour-media/aussen.webp'));
  ok(has ? /class="mt"/.test(base) : /<section class="jr" id="reise"/.test(base), has ? 'Projektstand: Medien vorhanden → Scrollfahrt' : 'Projektstand: Medien fehlen → 3D-Rundgang');
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(log.join('\n')); const fl = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt35: ' + (log.length - fl) + '/' + log.length + ' bestanden'); if (fl) process.exitCode = 1;
})();
