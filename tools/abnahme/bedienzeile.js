// Bedienelemente der Fahrt gegen die fixierte Kontaktleiste: je Station und Bildschirmgrösse – was ragt unter die Leiste oder aus dem Bild?
const L = require('./lib.js');
(async () => { const { srv, url } = await L.serve(process.argv[2]); const b = await L.chromium.launch();
  const sizes = (process.argv[3] || '320x568,360x640,360x740,360x800,375x667,390x844,412x915,414x736,768x1024,1440x900').split(',').map(s => s.split('x').map(Number));
  for (const [w, h] of sizes) { const c = await L.ctx(b, w, h, w < 1000), p = await c.newPage();
    await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(400); const bad = []; let info = null;
    const n = await p.evaluate(() => window.__MT.state().n);
    { await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(350);   // Zustand direkt nach dem Laden: Kopf noch hoch
      const r0 = await p.evaluate(() => { const bar = document.querySelector('.mbar'), bt = bar && getComputedStyle(bar).display !== 'none' && bar.getBoundingClientRect().height ? bar.getBoundingClientRect().top : innerHeight; return { hd: Math.round(document.querySelector('header').getBoundingClientRect().bottom), stage: Math.round(document.querySelector('.mt-stage').getBoundingClientRect().height), cut: [...document.querySelectorAll('.mt-sc.on .mt-acts a,.mt-stepb,.mt-skip')].map(e => Math.round(e.getBoundingClientRect().bottom - bt)).filter(v => v > 0) }; });
      if (r0.cut.length) bad.push('Seitenanfang (Kopf bis ' + r0.hd + ', Bild ' + r0.stage + 'px): ' + r0.cut.length + ' Bedienelemente bis ' + Math.max(...r0.cut) + 'px unter der Leiste'); else bad.top = 'Seitenanfang ok (Kopf bis ' + r0.hd + ', Bild ' + r0.stage + 'px)'; }
    for (let i = 0; i < n; i++) { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(260);
      const r = await p.evaluate(() => { const bar = document.querySelector('.mbar'), bt = bar && getComputedStyle(bar).display !== 'none' && bar.getBoundingClientRect().height ? bar.getBoundingClientRect().top : innerHeight, hd = document.querySelector('header').getBoundingClientRect().bottom;
        const T = e => (e.textContent || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim().slice(0, 22);
        const els = [...document.querySelectorAll('.mt-sc.on .mt-k,.mt-sc.on h1,.mt-sc.on h2,.mt-sc.on .mt-t,.mt-sc.on .mt-d,.mt-sc.on .mt-acts a,.mt-stepb,.mt-skip,.mt-nav button.on')].filter(e => getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().width > 0);
        const out = els.map(e => { const q = e.getBoundingClientRect(); return { t: T(e), top: Math.round(q.top), bot: Math.round(q.bottom), cut: q.bottom > bt + 0.5 ? Math.round(q.bottom - bt) : 0, above: q.top < hd - 0.5 ? Math.round(hd - q.top) : 0, w: Math.round(q.width), h: Math.round(q.height) }; });
        return { key: window.__MT.state().key, bt: Math.round(bt), hd: Math.round(hd), pin: Math.round(document.querySelector('.mt-pin').getBoundingClientRect().bottom), stage: Math.round(document.querySelector('.mt-stage').getBoundingClientRect().height), out, mode: window.__MT.state().mode, lines: [...document.querySelectorAll('.mt-sc.on .mt-acts a')].map(a => Math.round(a.getBoundingClientRect().height)) }; });
      if (!info) info = `Leiste ab ${r.bt}, Kopf bis ${r.hd}, Bühnenbild ${r.stage}px, Modus ${r.mode}`;
      r.out.filter(o => o.cut || o.above).forEach(o => bad.push(`${r.key}: «${o.t}» ${o.cut ? o.cut + 'px unter der Leiste' : o.above + 'px unter dem Kopf'}`));
      if (r.lines.some(x => x > 60)) bad.push(`${r.key}: Knopf zweizeilig (${r.lines.join('/')})`); }
    const real = bad.filter(x => !/zweizeilig/.test(x)); console.log(`${w}x${h}: ${info}; ${bad.top || ''} → ${real.length ? real.length + ' Befunde: ' + real.slice(0, 6).join(' | ') : 'ok'}${bad.length - real.length ? ' (zweizeilige Knöpfe an ' + (bad.length - real.length) + ' Stationen)' : ''}`); await c.close(); }
  await b.close(); srv.close(); })();
