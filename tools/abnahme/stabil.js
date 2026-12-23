// Stabilität der aktiven Station: Handy drehen, Browserleiste (Höhe ändert sich), Tabwechsel, Inhalt unterhalb der Fahrt
const L = require('./lib.js');
(async () => { const { srv, url } = await L.serve(process.argv[2]); const b = await L.chromium.launch(); const out = [];
  const st = p => p.evaluate(() => { const s = window.__MT.state(), sc = document.querySelector('.mt-sc.on'), nb = document.querySelector('.mt-nav button.on'); return { key: s.key, x: +s.x.toFixed(3), mode: s.mode, sc: sc && sc.dataset.k, nav: nb && nb.textContent.replace(/\u00ad/g, '').trim(), y: Math.round(scrollY), pic: [...document.querySelectorAll('.mt-pic')].filter(e => +getComputedStyle(e).opacity > .5 && getComputedStyle(e).visibility === 'visible').map(e => e.dataset.k).join('+'), film: +getComputedStyle(document.querySelector('.mt-film')).opacity, vis: (() => { const r = document.querySelector('.mt-pin').getBoundingClientRect(); return r.bottom > 80 && r.top < innerHeight - 80; })() }; });
  const fmt = s => `${s.key}/${s.sc}/${s.nav} x${s.x} ${s.mode} Bild ${s.pic}${s.film ? ' +Film' : ''}${s.vis ? '' : ' (Bühne nicht im Bild)'}`;
  for (const [w, h] of [[390, 844], [360, 740]]) { const c = await L.ctx(b, w, h, true), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(500);
    // 1 an jeder Station: quer drehen und zurück
    const rot = [];
    for (const i of [1, 4, 5, 7]) { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(500); const a = await st(p);
      await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(700); const q = await st(p);
      await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(700); const z = await st(p);
      rot.push({ i, ok: a.key === q.key && a.key === z.key && q.sc === a.key && z.sc === a.key && z.mode === 'scroll' && z.pic === a.key && q.vis && z.vis, hoch: fmt(a), quer: fmt(q), zurueck: fmt(z) }); }
    // 2 mitten im Übergang Eingang → Treppenhaus drehen und zurück
    const tr = await p.evaluate(() => { const s = window.__MT.state(); const sp = s.spans; return sp.map(e => e.slice(0, 2)); });
    const U = await p.evaluate(() => (window.__MT.target(2) - window.__MT.target(1))); // nur als Massstab
    await p.evaluate(() => window.__MT.go(2, { instant: true })); await p.waitForTimeout(400); const y2 = await p.evaluate(() => scrollY), y3 = await p.evaluate(() => window.__MT.target(3));
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), Math.round(y2 + (y3 - y2) * 0.55)); await p.waitForTimeout(700); const m0 = await st(p);
    await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(700); const m1 = await st(p);
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(900); const m2 = await st(p);
    // 3 Browserleiste: Höhe −56 und wieder zurück (Station Bad)
    await p.evaluate(() => window.__MT.go(5, { instant: true })); await p.waitForTimeout(500); const b0 = await st(p);
    await p.setViewportSize({ width: w, height: h - 56 }); await p.waitForTimeout(500); const b1 = await st(p);
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(500); const b2 = await st(p);
    // 4 Tabwechsel: Seite verborgen und wieder sichtbar
    const pg2 = await c.newPage(); await pg2.goto('about:blank'); await pg2.bringToFront(); await p.waitForTimeout(600); const hid = await p.evaluate(() => document.visibilityState);
    await p.bringToFront(); await pg2.close(); await p.waitForTimeout(600); const t1 = await st(p);
    // 5 unterhalb der Fahrt lesen, drehen: Überschrift der Leistungen bleibt im Bild
    await p.evaluate(() => document.querySelector('.mt-skip').click()); await p.waitForTimeout(500);
    const lw = () => p.evaluate(() => { const r = document.querySelector('#leistungswelt h2').getBoundingClientRect(); return Math.round(r.top); }); const l0 = await lw();
    await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(800); const l1 = await lw();
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(800); const l2 = await lw();
    // 6 letzte Station (x = L) und drehen
    await p.evaluate(() => window.__MT.go(7, { instant: true })); await p.waitForTimeout(500); const e0 = await st(p);
    await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(700); const e1 = await st(p); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(700); const e2 = await st(p);
    console.log(`== ${w}×${h}`); rot.forEach(r => console.log(`  drehen Station ${r.i + 1}: ${r.ok ? 'ok' : 'ABWEICHUNG'} | hoch ${r.hoch} | quer ${r.quer} | zurück ${r.zurueck}`));
    console.log(`  im Übergang: vorher ${fmt(m0)} | quer ${fmt(m1)} | zurück ${fmt(m2)}`);
    console.log(`  Browserleiste: ${fmt(b0)} | −56 px ${fmt(b1)} | zurück ${fmt(b2)}`);
    console.log(`  Tabwechsel (${hid}): danach ${fmt(t1)}`);
    console.log(`  unterhalb der Fahrt: Überschrift bei ${l0} px | quer ${l1} px | zurück ${l2} px (Fensterhöhe ${h})`);
    console.log(`  letzte Station: ${fmt(e0)} | quer ${fmt(e1)} | zurück ${fmt(e2)}`);
    console.log('  Fehler:', errs.length ? errs.join(' | ') : 'keine'); await c.close(); }
  await b.close(); srv.close(); })();
