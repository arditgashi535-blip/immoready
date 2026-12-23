// Einblick-Videos («Im Alltag») und Schleifenvideos der Leistungen: laden/spielen sie gleichzeitig mit dem Rundgang?
// Varianten: normal · «Bewegung reduzieren» · Datensparmodus. Simulation in Chromium.
const L = require('./lib.js');
const only = process.argv[3];
(async () => { const { srv, url } = await L.serve(process.argv[2]); const b = await L.chromium.launch();
  for (const [w, h] of [[390, 844], [1440, 900]]) for (const mode of ['normal', 'reduziert', 'datensparen']) { if (only && only !== mode) continue;
    const c = await L.ctx(b, w, h, w < 1000, mode === 'reduziert' ? { reducedMotion: 'reduce' } : {}), p = await c.newPage(); const errs = [], req = []; p.on('pageerror', e => errs.push(e.message));
    if (mode === 'datensparen') await p.addInitScript(() => { Object.defineProperty(navigator, 'connection', { get: () => ({ saveData: true, effectiveType: '4g', addEventListener() { } }), configurable: true }); });
    p.on('request', q => { const u = q.url(); if (/\/assets\/(videos|media)\/|\.bin(\?|$)|\.mp4/.test(u)) req.push([Date.now(), u.replace(/^.*\/assets\//, '')]); });
    const t0 = Date.now(); await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(3000);
    const names = (from, re) => [...new Set(req.filter(r => r[0] >= from && re.test(r[1])).map(r => r[1]))];
    const vid = () => p.evaluate(() => [...document.querySelectorAll('video')].map(v => ({ id: (v.closest('[data-vid]') || {}).dataset ? v.closest('[data-vid]').dataset.vid : (v.className || 'video'), src: !!v.getAttribute('src') || !!v.currentSrc, playing: !v.paused && !v.ended, poster: !!v.getAttribute('poster') })));
    const sum = a => a.filter(v => v.playing).map(v => v.id).join(',') || '–';
    const A = { start: { req: names(t0, /videos\/|media\//), bin: names(t0, /\.bin/).length, v: await vid() } };
    // 1 Fahrt durch den Rundgang (alle Stationen, vor und zurück)
    const t1 = Date.now(); const st = await p.evaluate(() => window.__MT.state()); let maxPlay = 0;
    if (st.mode === 'scroll') { for (let i = 1; i < 8; i++) { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(450); maxPlay = Math.max(maxPlay, (await vid()).filter(v => v.playing).length); } }
    else { for (let i = 1; i < 8; i++) { await p.locator('#reise [data-next]:visible, #reise .mt-next:visible').first().click({ timeout: 2000 }).catch(() => { }); await p.waitForTimeout(250); } }
    A.fahrt = { mode: st.mode, req: names(t1, /videos\/|media\//), bin: names(t1, /\.bin/).length, maxPlay, key: (await p.evaluate(() => window.__MT.state().key)) };
    // 2 zu den Einblicken scrollen
    const t2 = Date.now(); await p.evaluate(() => { const e = document.querySelector('#einblicke'); scrollTo({ top: e.getBoundingClientRect().top + scrollY - 40, behavior: 'instant' }); }); await p.waitForTimeout(2500);
    A.einblicke = { req: names(t2, /videos\//), v: await vid() };
    // nacheinander jeden Clip mittig ins Bild holen
    const per = []; const n = await p.locator('.vclip').count();
    for (let i = 0; i < n; i++) { await p.evaluate(i => { const e = document.querySelectorAll('.vclip')[i]; e.scrollIntoView({ block: 'center', behavior: 'instant' }); }, i); await p.waitForTimeout(1500); const v = await vid(); per.push(sum(v)); }
    A.jeClip = per; A.reqAlle = names(t2, /videos\/.*\.mp4/);
    // 3 Tab verborgen
    // 3 Seite verborgen (nachgestellt: document.hidden + Ereignis visibilitychange – Headless-Chromium meldet einen Tabwechsel nicht)
    await p.evaluate(() => { Object.defineProperty(document, 'hidden', { get: () => true, configurable: true }); Object.defineProperty(document, 'visibilityState', { get: () => 'hidden', configurable: true }); document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(500);
    A.verborgen = { state: await p.evaluate(() => document.visibilityState), playing: sum(await vid()) };
    await p.evaluate(() => { delete document.hidden; delete document.visibilityState; document.dispatchEvent(new Event('visibilitychange')); }); await p.waitForTimeout(900); A.wiederSichtbar = sum(await vid());
    // 4 Abspielknopf von Hand (auch bei reduzierter Bewegung/Datensparen möglich)
    const btn = p.locator('.vclip .vclip-play').last(); const before = await btn.getAttribute('aria-pressed'); await btn.click(); await p.waitForTimeout(900); const after = await btn.getAttribute('aria-pressed'); A.knopf = before + '→' + after + ' (' + sum(await vid()) + ')';
    // 5 zurück in den Rundgang (derselbe Weg wie «Im Rundgang ansehen»; in der ruhigen Darstellung scrollt nur show() zur Bühne): alles pausiert
    await p.evaluate(() => window.__MT.show(2)); await p.waitForTimeout(1200); A.zurueckImRundgang = sum(await vid());
    // 6 Schleifenvideos der Leistungen (Sanitär/Technik): nur sichtbar aktiv
    const t6 = Date.now(); await p.evaluate(() => { const e = document.querySelector('#sanitaer-start'); if (e) scrollTo({ top: e.getBoundingClientRect().top + scrollY - 60, behavior: 'instant' }); }); await p.waitForTimeout(2200); A.sanitaerStart = { req: names(t6, /media\//), playing: sum(await vid()) };
    console.log(`== ${w}×${h} · ${mode}`);
    console.log(`  Start (3 s): Anfragen Videos/Standbilder ${JSON.stringify(A.start.req)}, Bildfolgen ${A.start.bin}, spielt: ${sum(A.start.v)}, Standbild gesetzt: ${A.start.v.filter(v => v.poster).length}/${A.start.v.length}`);
    console.log(`  Fahrt (${A.fahrt.mode}, endet ${A.fahrt.key}): Anfragen Einblicke/Leistungsvideos ${JSON.stringify(A.fahrt.req)}, Bildfolgen ${A.fahrt.bin}, gleichzeitig spielende Videos max. ${A.fahrt.maxPlay}`);
    console.log(`  bei den Einblicken: geladen ${JSON.stringify(A.einblicke.req)}; spielt ${sum(A.einblicke.v)}; Standbilder ${A.einblicke.v.filter(v => v.poster).length}`);
    console.log(`  je Clip mittig: ${A.jeClip.join(' | ')}; mp4 insgesamt ${JSON.stringify(A.reqAlle)}`);
    console.log(`  Tab ${A.verborgen.state}: spielt ${A.verborgen.playing}; wieder sichtbar: ${A.wiederSichtbar}; Abspielknopf ${A.knopf}; zurück im Rundgang: ${A.zurueckImRundgang}`);
    console.log(`  Abschnitt Sanitär: Anfragen ${JSON.stringify(A.sanitaerStart.req)}; spielt ${A.sanitaerStart.playing}; Fehler ${errs.length ? errs.join(' / ') : 'keine'}`);
    await c.close(); }
  await b.close(); srv.close(); })();
