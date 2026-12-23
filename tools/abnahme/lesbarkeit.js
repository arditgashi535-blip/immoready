// Lesbarkeit der Beschriftung der Fahrt über dem Bild (Desktop, Tablet quer): Kontrast jeder Textzeile – Überzeile, Titel,
// Beschreibung – gegen das, was wirklich dahinter gezeichnet ist, an allen acht Stationen. Verfahren: lib.js → lesbar().
// Verlangt sind mindestens 3 : 1 an der hellsten Stelle hinter jeder Zeile (Werte unter 1: der Hintergrund ist dort heller
// als die Schrift); dazu müssen die Punkte im Bild über der Abdunkelung liegen (ihre Mitte ist mit und ohne gleich hell). Geprüft werden auch vergrösserte Schrift (Stufen «knapp» und «frei») und – zum Vergleich –
// Handy und Tablet hochkant, wo der Text auf dunklem Grund steht.
// Aufruf: node tools/abnahme/lesbarkeit.js <site> [ansichten z. B. 1280x720,1440x900] [stufen z. B. 100,150,200]
// Simulation in Chromium; über die Schriftgrösse der Seite nachgestellt. Text-Schatten zählen in der Messung nicht mit.
const L = require('./lib.js');
const VIEWS = (process.argv[3] || '1024x768,1280x720,1366x768,1440x900,1536x864,1920x1080,800x450,390x844,768x1024').split(',').map(v => v.split('x').map(Number)), FS = (process.argv[4] || '100,130,150,200').split(',').map(Number), MIN = 3;
(async () => { const { srv, url } = await L.serve(process.argv[2] || 'dist/site'); const b = await L.chromium.launch(); let checks = 0, fails = 0; const low = {};
  for (const [w, h] of VIEWS) for (const fsz of FS) { if (w < 701 && fsz > 100) continue;   /* Handy: Text auf dunklem Grund, eine Stufe genügt */
    const c = await L.ctx(b, w, h, w < 1000), p = await c.newPage(), hp = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route('**/*', async r => { if (r.request().resourceType() !== 'document') return r.continue(); const res = await r.fetch();
      await r.fulfill({ response: res, body: (await res.text()).replace('</head>', '<style>.demo{display:none!important}html{font-size:' + fsz + '% !important}</style></head>') }); });
    await p.goto(url + 'index.html', { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600); await p.bringToFront();
    const mode = await p.evaluate(() => { const s = window.__MT.state(); return s.flow ? 'frei' : s.tight ? 'knapp' : s.mode === 'scroll' ? 'Fahrt' : 'ruhig'; });
    const R = await L.lesbar(p, hp); const worst = {}; let hv = 0, hu = 0;
    for (const s of R) { hv += s.hots[0]; hu += s.hots[1]; for (const e of s.els) { const q = worst[e.k] || (worst[e.k] = { hell: 99, mittel: 99, st: '', size: e.size }); if (e.hell < q.hell) { q.hell = e.hell; q.st = (s.i + 1) + ' ' + s.key; } q.mittel = Math.min(q.mittel, e.mittel); } }
    const txt = Object.keys(worst).map(k => `${k} ${worst[k].size} px ${worst[k].hell.toFixed(2)} (Station ${worst[k].st}; Mittel ${worst[k].mittel.toFixed(2)})`).join(' · '), ok = Object.keys(worst).length > 0 && Object.values(worst).every(q => q.hell >= MIN) && hu === hv && !errs.length;
    checks++; if (!ok) fails++; Object.keys(worst).forEach(k => { low[k] = Math.min(low[k] == null ? 99 : low[k], worst[k].hell); });
    console.log(`${ok ? '  ok   ' : '  FEHL '}${w} × ${h} / ${fsz} % (${mode}): ${txt} · Punkte im Bild ${hu} von ${hv} nicht abgedunkelt${errs.length ? ' · Skriptfehler ' + errs[0] : ''}`); await c.close(); }
  console.log(`\nKleinster Kontrast an der hellsten Stelle: ${Object.keys(low).map(k => k + ' ' + low[k].toFixed(2) + ' : 1').join(' · ')} (verlangt ${MIN} : 1)`);
  console.log(`Summe: ${checks - fails} von ${checks} Ansichten in Ordnung${fails ? ' – ' + fails + ' FEHL' : ''}`);
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
