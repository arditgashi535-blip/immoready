// t36 – Bildproduktion (28.11.2026 Canva-KI, seit 21.12.2026 Higgsfield-KI): alle Bildflächen neu, alte eingebettete Canva-Bilder entfernt, Gebäude betretbar
// mit programmierten Effekten (ohne Video). Prüft den tatsächlichen Projektstand (dist/, echte Bilder) im Browser.
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const RISE = JSON.parse(fs.readFileSync(path.join(ROOT, 'rise.json'), 'utf8'));
const url = 'file://' + path.join(ROOT, 'dist/immoready-vorschau.html');
const log = []; const ok = (c, m) => log.push((c ? 'PASS ' : 'FAIL ') + m);
const jpgSize = f => { const b = fs.readFileSync(f); let i = 2; while (i < b.length) { if (b[i] !== 0xFF) return null; const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xC0 && m <= 0xC2) return [b.readUInt16BE(i + 7), b.readUInt16BE(i + 5)]; i += 2 + l; } return null; };
(async () => {
  /* 1 Quelle */
  const p3a = fs.readFileSync(path.join(ROOT, 'src/p3a.html'), 'utf8');
  ok(!/data:image\/jpeg;base64/.test(p3a) && /var PH=\{\};/.test(p3a) && p3a.length < 200000, 'Quelltext: keine eingebetteten Altbilder mehr (src/p3a.html ' + Math.round(p3a.length / 1024) + ' KB)');
  const slots = RISE.assets.photos.slots, used = slots.filter(s => s.status !== 'fehlt');
  ok(slots.every(s => !('interim' in s)) && used.length === 11, 'rise.json: 11 Bildflächen mit Datei, keine Übergangsbilder (interim) mehr');
  const bad = used.filter(s => { const f = path.join(ROOT, 'assets/photos', s.id + '.jpg'); if (!fs.existsSync(f)) return true; const z = jpgSize(f); return !z || z[0] < 1600; }).map(s => s.id);
  ok(bad.length === 0, 'jede Bildfläche: Datei assets/photos/<id>.jpg, mind. 1600 px breit' + (bad.length ? ' – fehlt: ' + bad : ''));
  ok(used.every(s => s.status === 'ki-symbolbild' && /^Higgsfield \(KI-generiert, 21\.12\.2026/.test(s.source) && /^[0-9a-f]{8}-[0-9a-f-]{27}$/.test(s.sourceId)), 'Herkunft dokumentiert: Higgsfield (KI), Auftrags-ID je Bild');
  const sc = RISE.tour.media.scenes;
  const dims = JSON.parse(require('child_process').execFileSync('python3', ['-c', "import json,glob,os\nfrom PIL import Image\nprint(json.dumps({os.path.basename(f): Image.open(f).size for f in glob.glob('assets/tour-media/*.webp')}))"], { cwd: ROOT, encoding: 'utf8' }));
  const sbad = sc.filter(x => { const a = dims[x.key + '.webp'], h = dims[x.key + '-hoch.webp']; return !a || a[0] !== 1920 || a[1] !== 1080 || !h || h[0] !== 960 || h[1] !== 864; }).map(x => x.key);
  ok(sc.length === 8 && sbad.length === 0 && dims['eingang-tuer.webp'] && dims['eingang-tuer-hoch.webp'], 'Rundgang: 8 Szenen und das Zwischenbild als WebP, quer 1920×1080 und hoch 960×864' + (sbad.length ? ' – ' + sbad : ''));
  const page = fs.readFileSync(path.join(ROOT, 'dist/immoready-vorschau.html'), 'utf8');
  ok(/<section class="mt" id="reise"/.test(page) && !/<section class="jr" id="reise"/.test(page), 'gebaute Seite: Bild-Rundgang ist der Einstieg (kein 3D-Rendering)');
  ok(/mit Higgsfield erstellte KI-Bilder/.test(page) && /mit Higgsfield erstellt \(KI-generiert\)/.test(page), 'Bildnachweis nennt Higgsfield und «KI-generiert»');

  const b = await chromium.launch();
  const errs = [];
  const off = async p => p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); });
  /* Fahrt, Hotspots, Handy und «Bewegung reduzieren» prüft seit 03.12.2026 tests/t38-scrollfahrt.js */
  let p;
  /* 5 Leistungsseiten: neue Bilder, Kennzeichnung */
  p = await b.newPage({ viewport: { width: 1280, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
  const want = { hauswartung: 'hauswartung', technik: 'technik', sanitaer: 'sanitaer', renovation: 'renovation', gartenunterhalt: 'garten', aufbereitung: 'reinigung', fotografie: 'luft', verkauf: 'hero' };
  const pg = {};
  for (const k of Object.keys(want)) {
    await p.goto(url + '#' + k); await p.waitForTimeout(500); await off(p);
    await p.waitForFunction(() => { const im = document.querySelector('[data-page="leistung"] img.ph'); return im && im.complete && im.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
    pg[k] = await p.evaluate(() => { const im = document.querySelector('[data-page="leistung"] img.ph'), t = im && im.parentNode.querySelector('.ph-tag'); return im ? { slot: im.dataset.slot, nw: im.naturalWidth, alt: im.alt, tag: t && t.textContent, vis: t && getComputedStyle(t).display !== 'none', svg: document.querySelectorAll('[data-page="leistung"] .live svg').length } : (document.querySelector('[data-page="leistung"] .live video') ? { video: true, svg: document.querySelectorAll('[data-page="leistung"] .live svg').length, tag: document.querySelectorAll('[data-page="leistung"] .live-tag').length || null } : null); });
  }
  const pbad = Object.keys(want).filter(k => { const g = pg[k]; if (!g) return true; if (g.video) return !!g.tag || !['sanitaer', 'technik'].includes(k); return g.slot !== want[k] || g.nw < 1600 || /Symbolbild|KI/.test(g.alt) || !!g.tag; });
  ok(pbad.length === 0, 'alle 8 Leistungsseiten: neues Bild der richtigen Fläche (Sanitär und Technik: Schleifen-Video), ohne Schildchen und ohne «Symbolbild»/«KI» im Alternativtext (Hinweis im Impressum)' + (pbad.length ? ' – ' + pbad.map(k => k + ' ' + JSON.stringify(pg[k])).join('; ') : ''));
  ok(pg.technik && pg.technik.svg === 0, 'Technischer Gebäudeunterhalt: Bild des Technikraums statt Schema-Zeichnung');
  /* Vorher-Nachher: zwei verschiedene Bilder derselben Wohnung, Regler bedienbar */
  await p.goto(url + '#aufbereitung'); await p.waitForTimeout(600); await off(p);
  const ba = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-ba'), a = el.querySelector('.before img'), n = el.querySelector('.after img'), r = el.querySelector('input[type=range]');
    r.value = 20; r.dispatchEvent(new Event('input', { bubbles: true }));
    return { two: a.src !== n.src, la: a.complete && a.naturalWidth, ln: n.complete && n.naturalWidth, pos: el.style.getPropertyValue('--pos'), tag: el.querySelectorAll('.live-tag').length, altA: a.alt, lab: [...el.querySelectorAll('.lab')].map(x => x.textContent).join('/') }; });
  ok(ba.two && ba.la >= 1600 && ba.ln >= 1600 && ba.pos === '20%' && ba.tag === 0 && ba.altA === '' && ba.lab === 'Vorher/Nachher', 'Aufbereitung: Vorher-Nachher aus zwei eigenen Bildern, Regler bedienbar, ohne Schildchen');
  /* Tropfen an der neuen Armatur */
  await p.goto(url + '#sanitaer'); await p.waitForTimeout(600); await off(p);
  if (await p.evaluate(() => !!document.querySelector('[data-page="leistung"] .live-dripv'))) {   /* seit 21.12.2026: Schleifen-Video statt gezeichnetem Tropfen */
    await p.locator('[data-page="leistung"] .live-dripv').scrollIntoViewIfNeeded();
    const pl = await p.waitForFunction(() => { const v = document.querySelector('[data-page="leistung"] .live-dripv video'); return v && !v.paused && v.currentTime > 0.2; }, null, { timeout: 12000 }).then(() => true).catch(() => false);
    const dv = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-dripv'), v = el.querySelector('video'); return { loop: v.loop, muted: v.muted, cv: el.querySelectorAll('canvas').length, tag: el.querySelectorAll('.live-tag').length }; });
    ok(pl && dv.loop && dv.muted && dv.cv === 0 && dv.tag === 0, 'Sanitär: Tropfen-Video läuft stumm in Schleife, ohne Schildchen und ohne doppelte Tropfenzeichnung');
    await p.click('[data-page="leistung"] .live-dripv .live-btn'); await p.waitForTimeout(400);
    const fx = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-dripv'), f = el.querySelector('.dv-fixed'); return { shown: !f.hidden && f.complete && f.naturalWidth > 0, paused: el.querySelector('video').paused, st: el.querySelector('.live-state').textContent }; });
    ok(fx.shown && fx.paused && /Dicht/.test(fx.st), '«Nach der Reparatur»: Bild der dichten Armatur, Video hält an');
  } else {
  await p.locator('[data-page="leistung"] .live-drip').scrollIntoViewIfNeeded();
  const seen = await p.waitForFunction(() => { const el = document.querySelector('[data-page="leistung"] .live-drip'), cv = el.querySelector('canvas'), img = el.querySelector('img.ph'); if (!cv.width) return false;
    const W = cv.clientWidth, H = cv.clientHeight, s = Math.max(W / img.naturalWidth, H / img.naturalHeight), pos = img.style.objectPosition.split(' '), ox = (W - img.naturalWidth * s) * parseFloat(pos[0]) / 100, oy = (H - img.naturalHeight * s) * parseFloat(pos[1]) / 100;
    const dpr = cv.width / W, x = Math.round((ox + 1217 * s) * dpr), y = Math.round((oy + 548 * s) * dpr), d = cv.getContext('2d').getImageData(Math.max(0, x - 12), y, 24, 30).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n > 8 && x > 0 && x < cv.width && y > 0 && y < cv.height; }, null, { timeout: 12000 }).then(() => true).catch(() => false);
  ok(seen, 'Sanitär: Tropfen entsteht am Strahlregler der neuen Armatur (innerhalb des Bildausschnitts)');
  await p.click('[data-page="leistung"] .live-drip .live-btn'); await p.waitForTimeout(300);
  const fx = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-drip'), cv = el.querySelector('canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return { n, st: el.querySelector('.live-state').textContent }; });
  ok(fx.n === 0 && /Dicht/.test(fx.st), '«Nach der Reparatur»: kein Tropfen mehr');
  }
  ok(errs.length === 0, 'keine JS-Fehler ' + errs.join(' | '));
  await p.close(); await b.close();
  console.log(log.join('\n')); const fl = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt36: ' + (log.length - fl) + '/' + log.length + ' bestanden'); if (fl) process.exitCode = 1;
})();
