// Wege: Gebäude betreten, Tour überspringen (auch während der Fahrt und mit gleichem Hash), Im Rundgang ansehen, Zurück, #leistungen, #reise
const L = require('./lib.js');
(async () => { const { srv, url } = await L.serve(process.argv[2]); const b = await L.chromium.launch(); const out = [];
  for (const [name, w, h, touch] of L.VIEWS) { const c = await L.ctx(b, w, h, touch), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push(m.text()); });
    const R = { view: name }; const tap = sel => touch ? p.tap(sel) : p.click(sel);
    const stable = async (ms) => { let y = await p.evaluate(() => scrollY), t0 = Date.now(), last = Date.now(); while (Date.now() - last < (ms || 350)) { await p.waitForTimeout(50); const y2 = await p.evaluate(() => scrollY); if (Math.abs(y2 - y) > 0.5) { y = y2; last = Date.now(); } if (Date.now() - t0 > 30000) break; } return Date.now() - t0 - (ms || 350); };
    const topOf = sel => p.evaluate(s => { const e = document.querySelector(s); return e ? Math.round(e.getBoundingClientRect().top) : null; }, sel);
    await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(500);
    // T1 erster Bildschirm
    R.T1 = await p.evaluate(() => { const hit = e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { vis: r.top >= 0 && r.bottom <= innerHeight && r.width > 0, top: !!t && (t === e || e.contains(t) || t.contains(e)), h: Math.round(r.height), w: Math.round(r.width) }; };
      return { enter: hit(document.querySelector('.mt-sc.on a[data-go]')), skip: hit(document.querySelector('.mt-skip')), h1: document.querySelectorAll('[data-page="start"] h1').length, mbar: (() => { const m = document.querySelector('.mbar'); return m && getComputedStyle(m).display !== 'none' ? [...m.querySelectorAll('a')].map(a => a.textContent.trim() + ':' + Math.round(a.getBoundingClientRect().height)) : null; })() }; });
    // T2 Gebäude betreten
    let t0 = Date.now(); await tap('.mt-sc.on a[data-go]'); await p.waitForTimeout(300); const mv = await p.evaluate(() => ({ y: scrollY, m: window.__MT.state().moving }));
    await p.waitForFunction(() => window.__MT.state().key === 'treppenhaus' && !window.__MT.state().moving, null, { timeout: 30000 }).catch(() => {}); await stable(300);
    R.T2 = await p.evaluate(() => { const s = window.__MT.state(); return { key: s.key, sc: document.querySelector('.mt-sc.on').dataset.k, nav: document.querySelector('.mt-nav button.on').textContent.replace(/\u00ad/g, ''), atTarget: Math.abs(scrollY - window.__MT.target(3)) < 3, hots: [...document.querySelectorAll('.mt-hot.on')].map(a => a.dataset.sc).join(','), clip: s.clip }; }); R.T2.ms = Date.now() - t0; R.T2.startedMoving = mv.y > 5;
    // T3 Tour überspringen während der Fahrt
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300);
    await tap('.mt-sc.on a[data-go]'); await p.waitForTimeout(700); const yGl = await p.evaluate(() => scrollY);
    t0 = Date.now(); await tap('.mt-skip'); const settle = await stable(400);
    R.T3 = await p.evaluate(() => { const e = document.getElementById('leistungswelt'), r = e.getBoundingClientRect(), hd = document.querySelector('header'), hb = hd ? hd.getBoundingClientRect().bottom : 0, h2 = e.querySelector('h2'); return { hash: location.hash, top: Math.round(r.top), hdr: Math.round(hb), h2: h2 && h2.textContent.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim(), h2top: h2 && Math.round(h2.getBoundingClientRect().top), h2vis: h2 && h2.getBoundingClientRect().top < innerHeight && h2.getBoundingClientRect().bottom > 0, active: document.activeElement && (document.activeElement.id || document.activeElement.className || document.activeElement.tagName) }; }); R.T3.settleMs = settle; R.T3.glideWasAt = Math.round(yGl);
    await p.waitForTimeout(900); R.T3.driftAfter = await p.evaluate(() => Math.round(document.getElementById('leistungswelt').getBoundingClientRect().top)) - R.T3.top;
    // T4 gleicher Hash: nochmals überspringen
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(400);
    t0 = Date.now(); await tap('.mt-skip'); const settle4 = await stable(400);
    R.T4 = { settleMs: settle4, top: await topOf('#leistungswelt'), hash: await p.evaluate(() => location.hash) };
    // T6 Im Rundgang ansehen (vier Clips)
    R.T6 = [];
    for (const [go, key] of [[1, 'garten'], [3, 'treppenhaus'], [4, 'wohnung'], [5, 'bad']]) {
      await p.evaluate(() => document.getElementById('einblicke').scrollIntoView({ behavior: 'instant', block: 'center' })); await p.waitForTimeout(350);
      const sel = `.vclip a[data-mt-go="${go}"]`; await p.evaluate(s => document.querySelector(s).scrollIntoView({ behavior: 'instant', block: 'center' }), sel); await p.waitForTimeout(250);
      t0 = Date.now(); await tap(sel); const st = await stable(350);
      R.T6.push(await p.evaluate(([go, key, st]) => { const s = window.__MT.state(), a = document.activeElement; return { want: key, key: s.key, ok: s.key === key && Math.abs(scrollY - window.__MT.target(go)) < 3, settleMs: st, sc: document.querySelector('.mt-sc.on').dataset.k, nav: document.querySelector('.mt-nav button.on').dataset.go, focus: a && a.closest && a.closest('.mt-nav') ? 'nav:' + a.dataset.go : (a && a.tagName), hash: location.hash, pic: [...document.querySelectorAll('.mt-pic')].filter(e => +getComputedStyle(e).opacity > .5).map(e => e.dataset.k).join('+') }; }, [go, key, st])); }
    // T7 Zurück aus der Detailansicht (Bad → Details → zurück)
    await p.evaluate(() => window.__MT.go(5, { instant: true })); await p.waitForTimeout(400); const y5 = await p.evaluate(() => Math.round(scrollY));
    await tap('.mt-sc.on .mt-acts a[href="#sanitaer"]'); await p.waitForTimeout(800); const onSvc = await p.evaluate(() => ({ hash: location.hash, vis: !document.querySelector('[data-page="leistung"]').hidden, h1: (document.querySelector('[data-page="leistung"] h1') || {}).textContent, y: scrollY }));
    await p.goBack(); await p.waitForTimeout(900);
    R.T7 = await p.evaluate(([y5, onSvc]) => { const s = window.__MT.state(), a = document.activeElement; return { svc: onSvc.hash + '|' + onSvc.vis + '|' + (onSvc.h1 || '').replace(/\u00ad/g, '').trim().slice(0, 30) + '|y' + onSvc.y, key: s.key, dy: Math.round(scrollY) - y5, focus: a && (a.getAttribute('href') || a.className || a.tagName), hash: location.hash }; }, [y5, onSvc]);
    // T8 Seite «Leistungen» und zurück; T9 #reise von dort
    await p.evaluate(() => { location.hash = '#leistungen'; }); await p.waitForTimeout(700);
    R.T8 = await p.evaluate(() => { const pg = document.querySelector('[data-page="leistungen"]'); return { vis: !pg.hidden, h1: (pg.querySelector('h1') || {}).textContent.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim(), cards: [...pg.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href')).filter((x, i, a) => a.indexOf(x) === i).filter(x => ['#hauswartung', '#technik', '#sanitaer', '#renovation', '#gartenunterhalt', '#aufbereitung', '#fotografie', '#verkauf'].includes(x)).length, y: scrollY }; });
    await p.evaluate(() => { location.hash = '#reise'; }); await p.waitForTimeout(900);
    R.T9 = await p.evaluate(() => { const s = window.__MT.state(); return { vis: !document.querySelector('[data-page="start"]').hidden, key: s.key, y: Math.round(scrollY), top: Math.round(document.getElementById('reise').getBoundingClientRect().top) }; });
    R.errs = errs.slice(0, 5); out.push(R); await c.close(); }
  for (const r of out) console.log(JSON.stringify(r)); await b.close(); srv.close(); })();
