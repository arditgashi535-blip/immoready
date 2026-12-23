// Kopf mit Desktop-Menü (ab 981 px) bei vergrösserter Schrift – Textgrösse des Browsers, hier über die Schriftgrösse der Seite
// nachgestellt. Geprüft je Fensterbreite und Schriftstufe:
//   1. Überdecken sich Logo, die vier Menüpunkte und der Knopf «Offerte anfragen»? (gemessen am gezeichneten Text, nicht am
//      Kasten: Ein Menüpunkt kann schmaler sein als sein Text.) Ist die Seite breiter als das Fenster?
//   2. Bei normaler Schrift: Menü in einer Zeile, Kopf so hoch wie bisher (133 px).
//   3. Kompakter Kopf nach dem Scrollen: Liegen alle Menüzeilen im sichtbaren Teil?
//   4. Aufklappmenü «Leistungen»: endet es im Fenster, liegt es über der zweiten Menüzeile, lässt sich jeder Eintrag ins Bild
//      holen (es scrollt bei grosser Schrift in sich) – ohne dass die Seite dabei scrollt?
// Aufruf: node tools/abnahme/kopf.js <site> [breiten z. B. 981,1024] [stufen z. B. 100,150,200] [fensterhöhe]
// Simulation in Chromium. Die Textgrösse des Betriebssystems auf einem echten Gerät ist damit nicht geprüft.
const L = require('./lib.js');
const WS = (process.argv[3] || '981,1024,1100,1200,1280,1366,1440,1920').split(',').map(Number), FS = (process.argv[4] || '100,115,130,150,200').split(',').map(Number), H = +(process.argv[5] || 800);
(async () => { const { srv, url } = await L.serve(process.argv[2] || 'dist/site'); const b = await L.chromium.launch(); let checks = 0, fails = 0;
  const say = (ok, t) => { checks++; if (!ok) fails++; console.log((ok ? '  ok   ' : '  FEHL ') + t); };
  const kopf = p => p.evaluate(() => { const W = innerWidth, out = [];
    const box = e => { const rg = document.createRange(); rg.selectNodeContents(e); const rs = [...rg.getClientRects()].filter(q => q.width > 0 && q.height > 0), er = e.getBoundingClientRect(); if (!rs.length) return er;
      return { left: Math.min(er.left, ...rs.map(q => q.left)), right: Math.max(er.right, ...rs.map(q => q.right)), top: Math.min(er.top, ...rs.map(q => q.top)), bottom: Math.max(er.bottom, ...rs.map(q => q.bottom)) }; };
    const els = [...document.querySelectorAll('.hdr .logo, .nav>a, .nav>div>button, .hdr .btn.top')].filter(e => e.getClientRects().length), it = els.map(e => ({ n: (e.textContent || '').trim().replace(/\s+/g, ' ').slice(0, 16) || 'Logo', b: box(e) }));
    for (let i = 0; i < it.length; i++) for (let k = i + 1; k < it.length; k++) { const a = it[i].b, c = it[k].b, ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (ox > 1 && oy > 1) out.push('«' + it[i].n + '» × «' + it[k].n + '» ' + Math.round(ox) + ' px'); }
    it.forEach(x => { if (x.b.left < -1 || x.b.right > W + 1) out.push('«' + x.n + '» ragt hinaus (' + Math.round(x.b.left) + '–' + Math.round(x.b.right) + ')'); });
    const nav = [...document.querySelectorAll('.nav>a, .nav>div>button')], txt = e => { const rg = document.createRange(); rg.selectNodeContents(e); return Math.min(...[...rg.getClientRects()].filter(q => q.width > 0 && q.height > 0).map(q => q.top)); };
    return { out, n: it.length, rows: new Set(nav.map(e => Math.round(e.getBoundingClientRect().top))).size, hdr: Math.round(document.querySelector('header').getBoundingClientRect().height), sw: document.documentElement.scrollWidth, iw: W,
      minTop: Math.min(...nav.map(e => Math.round(txt(e)))), compact: document.body.classList.contains('hdr-compact') }; });
  for (const w of WS) for (const fsz of FS) { const c = await L.ctx(b, w, H, false), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.route('**/*', async r => { if (r.request().resourceType() !== 'document') return r.continue(); const res = await r.fetch();
      await r.fulfill({ response: res, body: (await res.text()).replace('</head>', '<style>.demo{display:none!important}html{font-size:' + fsz + '% !important}</style></head>') }); });
    await p.goto(url + 'index.html', { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(450);
    const k = await kopf(p), tag = `${w} px / ${fsz} %`;
    say(k.n === 6 && !k.out.length && k.sw <= k.iw + 1 && (fsz !== 100 || (k.rows === 1 && k.hdr === 133)),
      `${tag}: Logo, vier Menüpunkte und Knopf frei nebeneinander (Menü in ${k.rows} Zeile${k.rows > 1 ? 'n' : ''}, Kopf ${k.hdr} px)${k.sw > k.iw + 1 ? ', Seite ' + k.sw + ' px breit' : ''}${k.out.length ? ' – ' + k.out.join(' | ') : ''}`);
    /* kompakter Kopf */
    await p.mouse.move(w / 2, H * .6); for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(70); } await p.waitForTimeout(650); const q = await kopf(p);
    say(q.compact && q.minTop >= 0 && !q.out.length, `${tag}, kompakter Kopf: alle Menüzeilen im sichtbaren Teil (oberster Text bei ${q.minTop} px)${q.out.length ? ' – ' + q.out.join(' | ') : ''}`);
    /* Aufklappmenü */
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(450); await p.click('#ddBtn'); await p.waitForTimeout(420);
    const d = await p.evaluate(() => { const q = document.getElementById('ddLeistungen'), r = q.getBoundingClientRect(), nav = [...document.querySelectorAll('.nav>a')], under = nav.filter(a => { const k = a.getBoundingClientRect(); return k.top < r.bottom && k.bottom > r.top && k.left < r.right && k.right > r.left; });
      const bad = under.filter(a => { const k = a.getBoundingClientRect(), el = document.elementFromPoint(Math.max(r.left + 2, Math.min(r.right - 2, k.left + k.width / 2)), Math.max(r.top + 2, Math.min(r.bottom - 2, k.top + k.height / 2))); return !(el && q.contains(el)); });
      return { open: !q.hidden, bot: Math.round(r.bottom), top: Math.round(r.top), ih: innerHeight, sc: q.scrollHeight - q.clientHeight, under: under.length, bad: bad.length, n: q.querySelectorAll('a').length }; });
    let reach = 0; const N = d.n; for (let i = 0; i < N; i++) { const a = p.locator('#ddLeistungen a').nth(i); await a.scrollIntoViewIfNeeded().catch(() => { });
      if (await p.evaluate(i => { const q = document.getElementById('ddLeistungen'), r = q.getBoundingClientRect(), a = q.querySelectorAll('a')[i], k = a.getBoundingClientRect(), el = document.elementFromPoint(k.left + k.width / 2, k.top + k.height / 2);
        return k.top >= r.top - 1 && k.bottom <= r.bottom + 1 && k.bottom <= innerHeight + 1 && !!el && (el === a || a.contains(el)); }, i)) reach++; }
    const y = await p.evaluate(() => Math.round(scrollY));
    say(d.open && d.bot <= d.ih && d.bad === 0 && reach === N && y === 0 && (fsz !== 100 || H < 480 || d.sc <= 1),
      `${tag}, Aufklappmenü «Leistungen»: ${d.top}–${d.bot} von ${d.ih} px${d.sc > 1 ? ', scrollt in sich (' + d.sc + ' px)' : ''}, liegt über ${d.under} Menüpunkt${d.under === 1 ? '' : 'en'} der zweiten Zeile${d.bad ? ' – ' + d.bad + ' davon liegen DARÜBER' : ''}, ${reach} von ${N} Einträgen im Bild erreichbar, Seite bei y ${y}`);
    if (errs.length) say(false, `${tag}: Skriptfehler ${errs.slice(0, 2).join(' | ')}`);
    await c.close(); }
  console.log(`\nSumme: ${checks - fails} von ${checks} Prüfungen in Ordnung${fails ? ' – ' + fails + ' FEHL' : ''}`);
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
