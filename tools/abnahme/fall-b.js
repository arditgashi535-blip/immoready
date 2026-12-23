// Fall B: langsam vom Eingang durch die Tür, mittendrin stoppen, mehrfach vor und zurück; schnell vom Garten ins Bad und
// sofort zurück; Stationswahl kurz nacheinander bei gedrosseltem Netz – nach dem Nachladen gilt das zuletzt gewählte Ziel.
// Je Bild wird geprüft, ob Bild/Film, Text, Stationsanzeige und Punkte zusammenpassen. Chromium-Simulation (kein echtes Gerät).
const L = require('./lib.js'); const fs = require('fs');
const widths = (process.argv[3] || '360,390,768,1440').split(',').map(Number); const H = { 360: 740, 390: 844, 768: 1024, 1440: 900 };
const q = (a, f) => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.min(s.length - 1, Math.floor(f * s.length))]; };
const PROBE = () => { const root = document.getElementById('reise'), texts = [...root.querySelectorAll('.mt-sc')], navb = [...root.querySelectorAll('.mt-nav button')], hots = [...root.querySelectorAll('.mt-hot')];
  const P = window.__P = { on: false, s: [], bad: {}, lt: [], ev: [] };
  try { new PerformanceObserver(l => l.getEntries().forEach(e => { if (P.on) P.lt.push(Math.round(e.duration)); })).observe({ entryTypes: ['longtask'] }); } catch (e) { }
  root.addEventListener('station-change', e => { if (P.on) P.ev.push([Math.round(performance.now()), e.detail.index]); });
  const note = (k, d) => { (P.bad[k] = P.bad[k] || []).push(d); };
  const ch = new MessageChannel(); let tf = 0;
  ch.port1.onmessage = () => { if (!P.on) return; const s = window.__MT.state(), y = window.pageYOffset, t = Math.round(tf);
    const ti = [], ni = [], ib = []; texts.forEach((x, k) => { const on = x.classList.contains('on'); if (on) ti.push(k); if (x.hasAttribute('inert') === on) ib.push(k); });
    navb.forEach((b, k) => { if (b.getAttribute('aria-current') === 'step') ni.push(k); });
    const hWrong = hots.filter(h => h.classList.contains('on') && +h.dataset.sc !== s.index).length, hTab = hots.filter(h => (h.tabIndex === 0) !== (h.classList.contains('on') && !h.classList.contains('off'))).length;   /* ausgeblendete Punkte (.off) sind nicht per Tastatur erreichbar – so gewollt */
    const sp = s.spans; let exp = [sp.length]; for (let k = 0; k < sp.length; k++) { if (s.x < sp[k][0] - 1e-3) { exp = [k]; break; } if (s.x <= sp[k][1] + 1e-3) { exp = [k, k + 1]; break; } }
    if (ti.length !== 1 || ti[0] !== s.index) note('Text', [t, s.index, ti.join()]);
    if (ni.length !== 1 || ni[0] !== s.index) note('Stationsanzeige', [t, s.index, ni.join()]);
    if (+root.getAttribute('data-i') !== s.index) note('data-i', [t, s.index]);
    if (hWrong || hTab) note('Punkte', [t, s.index, hWrong, hTab]);
    if (ib.length) note('Text bedienbar/gesperrt', [t, ib.join()]);
    if (exp.indexOf(s.index) < 0) note('Station passt nicht zum Bild', [t, s.x, s.index, exp.join('/')]);
    let ck = -1, u = -1; for (let k = 0; k < sp.length; k++) if (s.x >= sp[k][0] - 1e-3 && s.x <= sp[k][1] + 1e-3) { ck = k; u = (s.x - sp[k][0]) / (sp[k][1] - sp[k][0]); }
    if (s.clip && (ck < 0 || !s.film || s.film[0] !== ck)) note('Film passt nicht zum Ort', [t, s.x, s.film && s.film[0], ck]);
    P.s.push([tf, y, s.x, s.lag, s.clip ? 1 : 0, s.film ? s.film[0] : -1, s.film ? s.film[1] : -1, s.index, s.ferr, ck, +u.toFixed(3), s.still ? 1 : 0]); };
  const loop = t => { tf = t; ch.port2.postMessage(0); requestAnimationFrame(loop); }; requestAnimationFrame(loop); };
(async () => { const { srv, url } = await L.serve(process.argv[2]); const b = await L.chromium.launch(); const OUT = {};
  for (const w of widths) { const h = H[w] || 800, touch = w < 1000, c = await L.ctx(b, w, h, touch), p = await c.newPage(); const errs = [], miss = []; p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('console: ' + m.text().slice(0, 140)); }); p.on('response', r => { if (r.status() >= 400) miss.push(r.status() + ' ' + r.url().split('/').slice(-2).join('/')); });
    const cdp = await c.newCDPSession(p); const CPU = w < 700 ? 4 : 1; await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU });
    await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.waitForTimeout(900); await p.evaluate(PROBE);
    const sleep = ms => new Promise(r => setTimeout(r, ms));
    const settle = async () => { for (let i = 0; i < 100; i++) { if (await p.evaluate(() => window.__MT.state().lag <= 0.003)) break; await p.waitForTimeout(80); } await p.waitForTimeout(250); };
    const at = async i => { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await settle(); };
    const Y = []; for (let i = 0; i < 8; i++) { await at(i); Y.push(await p.evaluate(() => [Math.round(scrollY), window.__MT.state().x])); } const U = (Y[3][0] - Y[2][0]) / (Y[3][1] - Y[2][1]);
    const swipe = async (dist, speed, fling) => { let rest = Math.abs(dist); const sg = Math.sign(dist);
      if (!touch) { const step = Math.max(8, Math.round(speed / 60)); while (rest > 0.5) { const d = Math.min(step, rest); rest -= d; const t = Date.now(); await p.mouse.wheel(0, sg * d); await sleep(Math.max(0, 16.7 - (Date.now() - t))); } return; }
      const X0 = Math.round(w * 0.42), top = Math.round(h * 0.2), bot = Math.round(h * 0.8), span = bot - top;
      while (rest > 0.5) { const d = Math.min(span, rest), n = Math.max(2, Math.round(d / speed * 60)), y0 = sg > 0 ? bot : top; rest -= d;
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X0, y: y0 }] });
        for (let i = 1; i <= n; i++) { const t = Date.now(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X0, y: y0 - sg * d * i / n }] }); await sleep(Math.max(0, 16.7 - (Date.now() - t))); }
        if (!fling || rest > 0.5) { await sleep(60); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X0, y: y0 - sg * d }] }); await sleep(40); }
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); if (rest > 0.5) await sleep(30); } };
    const res = {}; const run = async (name, fn, wait) => { await p.evaluate(() => { const P = window.__P; P.s = []; P.bad = {}; P.lt = []; P.ev = []; P.on = true; }); const extra = await fn(); await p.waitForTimeout(wait || 900);
      const R = await p.evaluate(() => { const P = window.__P; P.on = false; return { s: P.s, bad: P.bad, lt: P.lt, ev: P.ev, st: window.__MT.state() }; }); const s = R.s;
      const dts = s.slice(1).map((r, i) => r[0] - s[i][0]), movI = []; for (let i = 1; i < s.length; i++) if (Math.abs(s[i][1] - s[i - 1][1]) > 0.5) movI.push(i); const mdts = movI.map(i => s[i][0] - s[i - 1][0]), lag = movI.map(i => s[i][3]);
      /* Reaktion beim Umkehren */ const rev = []; let ld = 0; for (let i = 1; i < s.length; i++) { const d1 = s[i][1] - s[i - 1][1]; if (Math.abs(d1) <= 0.5) continue; const dir = Math.sign(d1); if (ld && dir !== ld) { let hit = -1; for (let k = i; k < s.length; k++) { if ((s[k][2] - s[k - 1][2]) * dir > 0.0005) { hit = s[k][0] - s[i - 1][0]; break; } } rev.push(Math.round(hit < 0 ? s[s.length - 1][0] - s[i - 1][0] : hit)); } ld = dir; }
      /* Film: Rücksprünge gegen die Fahrtrichtung und «Rückblende» auf das erste/letzte Bild mitten im Übergang */
      let back = 0, flash = 0, filmN = 0, inN = 0; for (let i = 1; i < s.length; i++) { const a = s[i - 1], r = s[i]; if (r[9] >= 0 && r[10] > 0.05 && r[10] < 0.95) { inN++; if (r[4]) filmN++; }
        if (!r[4] || !a[4] || r[5] !== a[5]) continue; const dy = r[1] - a[1], df = r[6] - a[6]; if ((dy > 0.5 && df <= -2) || (dy < -0.5 && df >= 2)) back++; const n = R.st.seqs[r[5]][4]; if (r[10] > 0.12 && r[10] < 0.88 && (r[6] <= 1 || r[6] >= n - 2)) flash++; }
      /* Stopp: Zeit vom letzten Scrollschritt bis das Bild steht */ let lastMove = 0; for (let i = 1; i < s.length; i++) if (Math.abs(s[i][1] - s[i - 1][1]) > 0.5) lastMove = i; let still = lastMove; for (let i = lastMove; i < s.length; i++) { if (i > 0 && (Math.abs(s[i][2] - s[i - 1][2]) > 0.0005 || s[i][6] !== s[i - 1][6] || s[i][4] !== s[i - 1][4])) still = i; }
      const dup = R.ev.filter((e, i) => i > 0 && e[1] === R.ev[i - 1][1]).length, ferr = s.filter(r => r[8] >= 0).map(r => r[8]);
      res[name] = Object.assign({ bilder: s.length, dauerS: s.length ? +((s[s.length - 1][0] - s[0][0]) / 1000).toFixed(1) : 0, bildabstandMs: { median: +q(dts, 0.5).toFixed(1), p95: +q(dts, 0.95).toFixed(1), max: +Math.max(0, ...dts).toFixed(1) }, inBewegung: { bilder: mdts.length, ueber25ms: mdts.filter(d => d > 25).length, ueber50ms: mdts.filter(d => d > 50).length, bildabstandP95: +q(mdts, 0.95).toFixed(1) }, rueckstandPx: { p95: Math.round(q(lag, 0.95) * U), max: Math.round(Math.max(0, ...lag) * U) }, umkehrMs: rev, nachStoppMs: s.length ? Math.round(s[still][0] - s[lastMove][0]) : 0,
        film: { anteilImUebergang: inN ? +(filmN / inN).toFixed(2) : null, ruecksprung: back, rueckblende: flash, abweichungBilderP95: ferr.length ? q(ferr, 0.95) : null }, langeAufgaben: { n: R.lt.length, maxMs: Math.max(0, ...R.lt) }, widerspruch: Object.fromEntries(Object.entries(R.bad).map(([k, v]) => [k, v.length + '× z. B. ' + JSON.stringify(v[0])])), stationswechsel: R.ev.map(e => e[1]).join('>'), doppelteEreignisse: dup, ende: R.st.key + ' (' + (R.st.index + 1) + ') x ' + R.st.x }, extra || {}); await settle(); };
    // B1 langsam vom Eingang durch die Tür, mittendrin stoppen
    await at(2); const mid = (4.48 - Y[2][1]) * U; await run('1 langsam vom Eingang in die Tür, Stopp mittendrin', async () => { await swipe(Math.round(mid), 160, false); }, 1000);
    // B2 mehrfach vor und zurück (in der Tür)
    await run('2 in der Tür viermal vor und zurück', async () => { for (let k = 0; k < 4; k++) { await swipe(150, 420, false); await swipe(-150, 420, false); } }, 900);
    // B3 langsam weiter bis ins Treppenhaus, zurück zum Eingang
    await run('3 langsam weiter ins Treppenhaus', async () => { await swipe(Math.round(Y[3][0] - Y[2][0] - mid), 220, false); }, 1000);
    await run('4 langsam zurück zum Eingang', async () => { await swipe(-Math.round(Y[3][0] - Y[2][0]), 260, false); }, 1000);
    // B5 schnell vom Garten ins Bad und sofort zurück
    await at(1); await run('5 schnell Garten → Bad und sofort zurück', async () => { const d = Y[5][0] - Y[1][0]; await swipe(d, 5200, false); const mid2 = await p.evaluate(() => window.__MT.state().key); await swipe(-d, 5200, false); return { amWendepunkt: mid2 }; }, 1200);
    // B6 gedrosseltes Netz: Bad wählen, sofort Garten wählen – nach dem Nachladen bleibt Garten
    await at(0); await cdp.send('Network.enable'); await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 150, downloadThroughput: 1.6 * 1024 * 1024 / 8, uploadThroughput: 750 * 1024 / 8 });
    await run('6 Stationsleiste: Bad, sofort danach Garten (Netz gedrosselt), Nachladen abwarten', async () => { const nb = p.locator('#reise .mt-nav button'); const tapb = async i => { await nb.nth(i).evaluate(e => e.scrollIntoView({ block: 'nearest', inline: 'center' })); if (touch) await nb.nth(i).tap(); else await nb.nth(i).click(); };
      await tapb(5); await sleep(180); await tapb(1); await sleep(3200); const first = await p.evaluate(() => { const s = window.__MT.state(); return { key: s.key, x: s.x, y: Math.round(scrollY), seqs: JSON.stringify(s.seqs) }; });
      let last = first.seqs, calm = 0, waited = 0; while (calm < 6 && waited < 45000) { await sleep(500); waited += 500; const n = await p.evaluate(() => JSON.stringify(window.__MT.state().seqs)); if (n === last) calm++; else { calm = 0; last = n; } }
      const end = await p.evaluate(() => { const s = window.__MT.state(); return { key: s.key, x: s.x, y: Math.round(scrollY), got: s.seqs.map(q => q[3] + '/' + q[4]).join(' ') }; });
      return { nachDerWahl: first.key + ' x ' + first.x + ' y ' + first.y, nachDemNachladen: end.key + ' x ' + end.x + ' y ' + end.y, nachgeladenS: +(waited / 1000).toFixed(1), geladeneBilder: end.got, zielBleibt: first.key === 'garten' && end.key === 'garten' && Math.abs(end.y - first.y) <= 1 && Math.abs(end.x - first.x) < 0.002 }; }, 600);
    await cdp.send('Network.emulateNetworkConditions', { offline: false, latency: 0, downloadThroughput: -1, uploadThroughput: -1 });
    OUT[w + '×' + h] = { cpuDrossel: CPU + '×', eingabe: touch ? 'Finger (Touch-Ereignisse)' : 'Mausrad', einheitPx: Math.round(U), ablaeufe: res, konsole: errs, fehlendeDateien: miss };
    console.log(`== ${w}×${h} · CPU ${CPU}× · ${touch ? 'Touch' : 'Mausrad'} · 1 Einheit = ${Math.round(U)} px`);
    for (const [k, v] of Object.entries(res)) { const wd = Object.keys(v.widerspruch); console.log(`  ${wd.length ? 'FEHL' : 'ok  '} ${k}\n       Bildabstand Median ${v.bildabstandMs.median} / p95 ${v.bildabstandMs.p95} / max ${v.bildabstandMs.max} ms · in Bewegung ${v.inBewegung.bilder} Bilder, > 25 ms: ${v.inBewegung.ueber25ms}, > 50 ms: ${v.inBewegung.ueber50ms} · Rückstand p95 ${v.rueckstandPx.p95} px (max ${v.rueckstandPx.max}) · Umkehr ${JSON.stringify(v.umkehrMs)} ms · steht ${v.nachStoppMs} ms nach dem Stopp\n       Film im Übergang ${v.film.anteilImUebergang} · Rücksprünge ${v.film.ruecksprung} · Rückblenden ${v.film.rueckblende} · Abw. p95 ${v.film.abweichungBilderP95} Bilder · lange Aufgaben ${v.langeAufgaben.n} (max ${v.langeAufgaben.maxMs} ms) · Wechsel ${v.stationswechsel || '–'} · doppelt ${v.doppelteEreignisse} · Ende ${v.ende}${v.amWendepunkt ? ' · am Wendepunkt ' + v.amWendepunkt : ''}${v.zielBleibt !== undefined ? `\n       nach der Wahl ${v.nachDerWahl} → nach dem Nachladen (${v.nachgeladenS} s) ${v.nachDemNachladen} · Ziel bleibt: ${v.zielBleibt}` : ''}${wd.length ? '\n       WIDERSPRUCH ' + JSON.stringify(v.widerspruch) : ''}`); }
    console.log(`  Konsole/Fehler: ${errs.length ? errs.slice(0, 4).join(' / ') : 'keine'} · fehlende Dateien: ${miss.length ? miss.join(', ') : 'keine'}`); await c.close(); }
  if (process.argv[4]) fs.writeFileSync(process.argv[4], JSON.stringify(OUT, null, 1)); await b.close(); srv.close(); })();
