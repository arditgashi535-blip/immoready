// t36 – Bildproduktion 28.11.2026: alle Bildflächen neu (Canva-KI), alte eingebettete Canva-Bilder entfernt, Gebäude betretbar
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
  ok(used.every(s => s.status === 'ki-symbolbild' && /Canva \(KI-generiert, neu gestaltet 2[89]\.11\.2026\)/.test(s.source) && /^MAH/.test(s.sourceId)), 'Herkunft dokumentiert: Canva (KI), Medien-ID je Bild – nicht als Higgsfield ausgegeben');
  const sc = RISE.tour.media.scenes;
  const dims = JSON.parse(require('child_process').execFileSync('python3', ['-c', "import json,glob,os\nfrom PIL import Image\nprint(json.dumps({os.path.basename(f): Image.open(f).size for f in glob.glob('assets/tour-media/*.webp')}))"], { cwd: ROOT, encoding: 'utf8' }));
  const sbad = sc.filter(x => { const a = dims[x.key + '.webp'], h = dims[x.key + '-hoch.webp']; return !a || a[0] !== 1920 || a[1] !== 1080 || !h || h[0] !== 960 || h[1] !== 864; }).map(x => x.key);
  ok(sc.length === 7 && sbad.length === 0, 'Rundgang: 7 Szenen als WebP, quer 1920×1080 und hoch 960×864' + (sbad.length ? ' – ' + sbad : ''));
  const page = fs.readFileSync(path.join(ROOT, 'dist/immoready-vorschau.html'), 'utf8');
  ok(/<section class="mt" id="reise"/.test(page) && !/<section class="jr" id="reise"/.test(page), 'gebaute Seite: Bild-Rundgang ist der Einstieg (kein 3D-Rendering)');
  ok(/mit Canva erstellte KI-Bilder/.test(page) && !/Higgsfield/.test(page.replace(/<script[\s\S]*?<\/script>/g, '')), 'Bildnachweis nennt Canva (KI); «Higgsfield» erscheint nicht im sichtbaren Text');

  const b = await chromium.launch();
  const errs = [];
  const off = async p => p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); });
  /* 2 Desktop: Bilder, Hotspots, Effekte */
  for (const [w, h] of [[1440, 900], [1280, 720]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(url); await p.waitForTimeout(700);
    const res = [];
    for (let i = 0; i < 7; i++) {
      await p.evaluate(i => window.__MT.go(i, { instant: true }), i);
      await p.waitForFunction(() => { const im = document.querySelector('.mt-pic.on img'); return im.complete && im.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
      res.push(await p.evaluate(() => { const st = document.querySelector('.mt-stage').getBoundingClientRect(), im = document.querySelector('.mt-pic.on img');
        const tx = [...document.querySelectorAll('.mt-sc.on > *')].map(e => e.getBoundingClientRect()).filter(r => r.width), nav = document.querySelector('.mt-nav ol').getBoundingClientRect(), stp = document.querySelector('.mt-steps').getBoundingClientRect();
        const hit = (a, r) => a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top;
        const hs = [...document.querySelectorAll('.mt-hot.on')].map(e => { const r = e.getBoundingClientRect(); return { l: e.textContent.trim(), in: r.left >= st.left && r.right <= st.right && r.top >= st.top && r.bottom <= st.bottom, free: !tx.some(t => hit(r, t)) && !hit(r, nav) && !hit(r, stp), top: document.elementFromPoint(r.left + 22, r.top + 22) === e || e.contains(document.elementFromPoint(r.left + 22, r.top + 22)) }; });
        return { k: window.__MT.state().key, nw: im.naturalWidth, hs }; }));
    }
    const img = res.every(r => r.nw === 1920), hsb = res.flatMap(r => r.hs.filter(x => !x.in || !x.free || !x.top).map(x => r.k + ':' + x.l + (x.in ? '' : ' ausserhalb') + (x.free ? '' : ' überdeckt Text/Navigation') + (x.top ? '' : ' nicht klickbar')));
    ok(img, w + '×' + h + ': alle 7 Szenenbilder geladen (1920 px)');
    ok(res.every(r => r.hs.length >= 1) && hsb.length === 0, w + '×' + h + ': Hotspots in jeder Szene, im Bild, klickbar, ohne Überschneidung mit Text und Navigation' + (hsb.length ? ' – ' + hsb.join('; ') : ''));
    if (w === 1440) {
      await p.evaluate(() => window.__MT.go(0, { instant: true })); await p.waitForTimeout(100);
      await p.click('.mt-sc.on .mt-acts a[data-go="2"]'); await p.waitForTimeout(250);
      const a = await p.evaluate(() => { const l = document.querySelector('.mt-pic.fx-leave'), e = document.querySelector('.mt-pic.fx-enter'); return { fx: window.__MT.state().fx, key: window.__MT.state().key, lk: l && l.dataset.k, ek: e && e.dataset.k, ox: l && l.style.getPropertyValue('--ox'), sc: l && new DOMMatrix(getComputedStyle(l).transform).a, play: window.__MT.state().playing }; });
      ok(a.fx === 'zoom' && a.lk === 'aussen' && a.ek === 'eingang' && a.sc > 1.01 && !a.play && parseFloat(a.ox) > 55 && parseFloat(a.ox) < 75, '«Gebäude betreten»: Aussenbild zoomt auf den Eingang (Ursprung ' + a.ox + ', Massstab ' + (a.sc || 0).toFixed(2) + '), ohne Video');
      await p.waitForFunction(() => !window.__MT.state().fx, null, { timeout: 4000 }).catch(() => {});
      const a2 = await p.evaluate(() => ({ s: window.__MT.state(), cls: document.querySelectorAll('.mt-pic[class*="fx-"]').length, on: document.querySelector('.mt-pic.on').dataset.k, op: getComputedStyle(document.querySelector('.mt-pic.on')).opacity }));
      ok(a2.s.key === 'eingang' && a2.cls === 0 && a2.on === 'eingang' && a2.op === '1', 'Effekt endet sauber in der Szene «Eingang» (keine Restklassen)');
      await p.click('.mt-hot.on[data-go="3"]'); await p.waitForTimeout(200);
      const d = await p.evaluate(() => { const e = document.querySelector('.mt-pic.fx-enter'); return { fx: window.__MT.state().fx, clip: e && getComputedStyle(e).clipPath }; });
      ok(d.fx === 'door' && /inset/.test(d.clip || ''), 'Hotspot «Eintreten»: Tür-Effekt (Bild öffnet sich aus der Mitte)');
      await p.click('.mt-stepb[data-step="1"]'); await p.waitForTimeout(120);   // Eingabe während des Effekts löst ihn ab
      const mid = await p.evaluate(() => ({ s: window.__MT.state(), lv: document.querySelectorAll('.mt-pic.fx-leave').length }));
      ok(mid.s.key === 'wohnung' && mid.lv === 1, 'nächste Eingabe während des Effekts wird sofort übernommen (nie blockiert)');
      await p.click('.mt-stepb[data-step="-1"]'); await p.waitForTimeout(150);
      ok(await p.evaluate(() => window.__MT.state().fx) === 'back', 'Zurück: Herauszoomen');
      const fxs = sc.map(x => x.fx);
      ok(new Set(fxs).size >= 4 - 1 && fxs.every(f => ['zoom', 'door', 'pan', 'down'].includes(f)), 'verschiedene Effekte je Bereich: ' + fxs.join(', '));
      await p.waitForTimeout(1300);
      const kb = await p.evaluate(() => getComputedStyle(document.querySelector('.mt-pic.on img')).animationName);
      ok(kb === 'mtDrift', 'ruhige Kamerabewegung auf dem aktiven Bild');
    }
    await p.close();
  }
  /* 3 Bewegung reduzieren */
  let p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); await p.goto(url); await p.waitForTimeout(500);
  await p.click('.mt-sc.on .mt-acts a[data-go="2"]'); await p.waitForTimeout(150);
  const rm = await p.evaluate(() => ({ s: window.__MT.state(), cls: document.querySelectorAll('.mt-pic[class*="fx-"]').length, an: getComputedStyle(document.querySelector('.mt-pic.on img')).animationName }));
  ok(rm.s.key === 'eingang' && !rm.s.fx && rm.cls === 0 && rm.an === 'none', 'Bewegung reduzieren: direkter Wechsel ohne Effekt und ohne Kamerabewegung');
  await p.close();
  /* 4 Handy */
  p = await b.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(600);
  const mres = [];
  for (let i = 0; i < 7; i++) {
    await p.evaluate(i => window.__MT.go(i, { instant: true }), i);
    await p.waitForFunction(() => { const im = document.querySelector('.mt-pic.on img'); return im.complete && im.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
    mres.push(await p.evaluate(() => { const st = document.querySelector('.mt-stage').getBoundingClientRect(), im = document.querySelector('.mt-pic.on img');
      return { nw: im.naturalWidth, src: im.currentSrc.slice(0, 30), ov: document.documentElement.scrollWidth - innerWidth, hs: [...document.querySelectorAll('.mt-hot.on')].every(e => { const r = e.getBoundingClientRect(); return r.left >= st.left && r.right <= st.right && r.top >= st.top && r.bottom <= st.bottom && r.width >= 44 && r.height >= 44; }) }; }));
  }
  ok(mres.every(r => r.nw === 960 && r.ov <= 0 && r.hs), 'Handy 390 px: Hochformatbilder (960 px), Hotspots im Bild und mind. 44 px, kein Überlauf');
  await p.close();
  /* 5 Leistungsseiten: neue Bilder, Kennzeichnung */
  p = await b.newPage({ viewport: { width: 1280, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
  const want = { hauswartung: 'hauswartung', technik: 'technik', sanitaer: 'sanitaer', renovation: 'renovation', gartenunterhalt: 'garten', aufbereitung: 'reinigung', fotografie: 'luft', verkauf: 'hero' };
  const pg = {};
  for (const k of Object.keys(want)) {
    await p.goto(url + '#' + k); await p.waitForTimeout(500); await off(p);
    await p.waitForFunction(() => { const im = document.querySelector('[data-page="leistung"] img.ph'); return im && im.complete && im.naturalWidth > 0; }, null, { timeout: 8000 }).catch(() => {});
    pg[k] = await p.evaluate(() => { const im = document.querySelector('[data-page="leistung"] img.ph'), t = im && im.parentNode.querySelector('.ph-tag'); return im ? { slot: im.dataset.slot, nw: im.naturalWidth, alt: im.alt, tag: t && t.textContent, vis: t && getComputedStyle(t).display !== 'none', svg: document.querySelectorAll('[data-page="leistung"] .live svg').length } : null; });
  }
  const pbad = Object.keys(want).filter(k => !pg[k] || pg[k].slot !== want[k] || pg[k].nw < 1600 || !/\(Symbolbild\)/.test(pg[k].alt) || /KI/.test(pg[k].alt) || pg[k].tag !== 'Symbolbild' || !pg[k].vis);
  ok(pbad.length === 0, 'alle 8 Leistungsseiten: neues Bild der richtigen Fläche, sichtbar als «Symbolbild» gekennzeichnet (ohne «KI»)' + (pbad.length ? ' – ' + pbad.map(k => k + ' ' + JSON.stringify(pg[k])).join('; ') : ''));
  ok(pg.technik && pg.technik.svg === 0, 'Technischer Gebäudeunterhalt: Bild des Technikraums statt Schema-Zeichnung');
  /* Vorher-Nachher: zwei verschiedene Bilder derselben Wohnung, Regler bedienbar */
  await p.goto(url + '#aufbereitung'); await p.waitForTimeout(600); await off(p);
  const ba = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-ba'), a = el.querySelector('.before img'), n = el.querySelector('.after img'), r = el.querySelector('input[type=range]');
    r.value = 20; r.dispatchEvent(new Event('input', { bubbles: true }));
    return { two: a.src !== n.src, la: a.complete && a.naturalWidth, ln: n.complete && n.naturalWidth, pos: el.style.getPropertyValue('--pos'), tag: el.querySelector('.live-tag').textContent, altA: a.alt, lab: [...el.querySelectorAll('.lab')].map(x => x.textContent).join('/') }; });
  ok(ba.two && ba.la >= 1600 && ba.ln >= 1600 && ba.pos === '20%' && /kein Kundenergebnis/.test(ba.tag) && ba.altA === '' && ba.lab === 'Vorher/Nachher', 'Aufbereitung: Vorher-Nachher aus zwei eigenen Bildern, Regler bedienbar, «kein Kundenergebnis»');
  /* Tropfen an der neuen Armatur */
  await p.goto(url + '#sanitaer'); await p.waitForTimeout(600); await off(p);
  await p.locator('[data-page="leistung"] .live-drip').scrollIntoViewIfNeeded();
  const seen = await p.waitForFunction(() => { const el = document.querySelector('[data-page="leistung"] .live-drip'), cv = el.querySelector('canvas'), img = el.querySelector('img.ph'); if (!cv.width) return false;
    const W = cv.clientWidth, H = cv.clientHeight, s = Math.max(W / img.naturalWidth, H / img.naturalHeight), pos = img.style.objectPosition.split(' '), ox = (W - img.naturalWidth * s) * parseFloat(pos[0]) / 100, oy = (H - img.naturalHeight * s) * parseFloat(pos[1]) / 100;
    const dpr = cv.width / W, x = Math.round((ox + 1217 * s) * dpr), y = Math.round((oy + 548 * s) * dpr), d = cv.getContext('2d').getImageData(Math.max(0, x - 12), y, 24, 30).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return n > 8 && x > 0 && x < cv.width && y > 0 && y < cv.height; }, null, { timeout: 12000 }).then(() => true).catch(() => false);
  ok(seen, 'Sanitär: Tropfen entsteht am Strahlregler der neuen Armatur (innerhalb des Bildausschnitts)');
  await p.click('[data-page="leistung"] .live-drip .live-btn'); await p.waitForTimeout(300);
  const fx = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-drip'), cv = el.querySelector('canvas'), d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 20) n++; return { n, st: el.querySelector('.live-state').textContent }; });
  ok(fx.n === 0 && /Dicht/.test(fx.st), '«Nach der Reparatur»: kein Tropfen mehr');
  ok(errs.length === 0, 'keine JS-Fehler ' + errs.join(' | '));
  await p.close(); await b.close();
  console.log(log.join('\n')); const fl = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt36: ' + (log.length - fl) + '/' + log.length + ' bestanden'); if (fl) process.exitCode = 1;
})();
