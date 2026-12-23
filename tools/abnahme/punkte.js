// Punkte im Bild je Station: Lage, Darstellung (normal · gespiegelt · nur Punkt · ausgeblendet), frei anklickbar?
const L = require('./lib.js');
const V = (process.argv[3] || '360x740,390x844,768x1024,1440x900').split(',').map(s => s.split('x').map(Number));
(async () => { const { srv, url } = await L.serve(process.argv[2]); const b = await L.chromium.launch();
  for (const [w, h] of V) { const c = await L.ctx(b, w, h, w < 1000), p = await c.newPage(); await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.waitForTimeout(700); if (process.env.NOBAND) await L.prep(p);
    const rows = []; for (let i = 0; i < 8; i++) { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(450);
      rows.push(await p.evaluate(() => { const root = document.getElementById('reise'); return [...root.querySelectorAll('.mt-hot.on')].map(a => { const r = a.getBoundingClientRect(), cs = getComputedStyle(a), d = a.querySelector('.mt-hot-d').getBoundingClientRect(), cx = d.left + d.width / 2, cy = d.top + d.height / 2, top = document.elementFromPoint(cx, cy), lab = a.querySelector('.mt-hot-l'), lc = getComputedStyle(lab);
        const kind = a.classList.contains('off') ? 'AUS' : a.classList.contains('dot') ? 'Punkt' : a.classList.contains('flip') ? 'gespiegelt' : 'normal'; const free = top && (top === a || a.contains(top)); const labVis = lc.display !== 'none' && lc.visibility !== 'hidden' && +lc.opacity > 0.05 && lab.getBoundingClientRect().width > 4;
        return `${lab.textContent.trim()}[${kind}${kind !== 'AUS' && !free ? ' VERDECKT von ' + (top ? (top.className || top.tagName).toString().slice(0, 18) : '?') : ''}${kind === 'Punkt' && labVis ? ' Text sichtbar' : ''} ${Math.round(r.width)}×${Math.round(r.height)} vis ${cs.visibility}/${cs.opacity} pe ${cs.pointerEvents}]`; }).join(' · '); })); }
    console.log(`== ${w}×${h}`); rows.forEach((r, i) => console.log(`  ${String(i + 1).padStart(2, '0')} ${r}`)); await c.close(); }
  await b.close(); srv.close(); })();
