// Bildvarianten: Abrufe je Datei zählen (kein doppelter Abruf), nach dem Drehen ist das passende Format sichtbar, kein leeres Bild
// Aufruf: node tools/abnahme/bildformate.js dist/site [breite] [ordner für zwei Kontrollbilder]
const L = require('./lib.js'); const W = +(process.argv[3] || 390), HH = { 360: 740, 390: 844, 768: 1024 }[W] || 844; const OUT = process.argv[4] || '';
(async () => { const hits = {}; const { srv, url } = await L.serve(process.argv[2], (p) => { if (/tour-media\/.*\.webp$/.test(p)) hits[p.split('/').pop()] = (hits[p.split('/').pop()] || 0) + 1; return false; });
  const b = await L.chromium.launch(); const c = await L.ctx(b, W, HH, true), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
  await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(1200);
  const snap = (t) => p.evaluate((t) => { const s = window.__MT.state(); const pics = [...document.querySelectorAll('.mt-pic')].map(pc => { const cs = getComputedStyle(pc); const ims = [...pc.querySelectorAll('img')].map(im => ({ f: (im.currentSrc || im.getAttribute('src') || '').split('/').pop(), hid: im.hidden, nat: im.naturalWidth + 'x' + im.naturalHeight, disp: getComputedStyle(im).display })); return { key: pc.getAttribute('data-key') || pc.getAttribute('data-k') || '', vis: cs.visibility !== 'hidden' && +cs.opacity > 0.02, ims, src: pc.querySelectorAll('source').length }; });
      const on = pics.filter(q => q.vis); return t + ': Station ' + s.key + ' mode ' + s.mode + ' imgs ' + s.imgs + ' loaded ' + s.loaded + ' | sichtbar: ' + on.map(q => q.ims.filter(i => !i.hid).map(i => i.f + ' ' + i.nat + ' ' + i.disp).join('+') + (q.ims.filter(i => !i.hid).length !== 1 ? ' (!! ' + q.ims.filter(i => !i.hid).length + ' Bilder sichtbar)' : '')).join(' / ') + ' | <source> übrig: ' + pics.reduce((a, q) => a + q.src, 0); }, t);
  console.log(await snap('Start hoch'));
  await p.setViewportSize({ width: HH, height: W }); await p.waitForTimeout(1500); console.log(await snap('quer'));
  await p.setViewportSize({ width: W, height: HH }); await p.waitForTimeout(1500); console.log(await snap('zurück hoch'));
  // zur Wohnung, dort drehen
  await p.evaluate(() => document.querySelectorAll('.mt-nav button')[4].click()); await p.waitForFunction(() => window.__MT.state().index === 4 && !window.__MT.state().moving, null, { timeout: 30000 }); await p.waitForTimeout(1500); console.log(await snap('Wohnung hoch'));
  await p.setViewportSize({ width: HH, height: W }); await p.waitForTimeout(1500); console.log(await snap('Wohnung quer'));
  if (OUT) await p.screenshot({ path: require('path').join(OUT, 'bildformate-quer-' + W + '.jpg'), type: 'jpeg', quality: 70 });
  await p.setViewportSize({ width: W, height: HH }); await p.waitForTimeout(1500); console.log(await snap('Wohnung hoch'));
  if (OUT) await p.screenshot({ path: require('path').join(OUT, 'bildformate-hoch-' + W + '.jpg'), type: 'jpeg', quality: 70 });
  for (let i = 0; i < 4; i++) { await p.setViewportSize({ width: HH, height: W }); await p.waitForTimeout(700); await p.setViewportSize({ width: W, height: HH }); await p.waitForTimeout(700); }
  console.log(await snap('nach 4 weiteren Drehungen'));
  const multi = Object.entries(hits).filter(([, n]) => n > 1); console.log('Abrufe je Bilddatei:', Object.keys(hits).length, 'Dateien;', multi.length ? 'MEHRFACH: ' + JSON.stringify(multi) : 'keine Datei mehrfach abgerufen'); console.log('Dateien:', Object.keys(hits).sort().join(' '));
  console.log('Fehler:', errs.length ? errs.join(' | ') : 'keine'); await b.close(); srv.close(); })();
