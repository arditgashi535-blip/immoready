// Erste Pixel der Fahrt: Solange der Kopf noch nicht kompakt ist, bleibt die Bedienzeile auf dem Bildschirm stehen
// (--mt-lift in tour-media.js) – die Bühne selbst wandert bis unter den Kopf. Geprüft wird je Bild, NACH der Aktualisierung
// der Seite (eigener Scroll-Zuhörer, der hinter dem der Seite registriert ist): Stehen die Knöpfe still?
// Dazu die Layout-Shift-Einträge des Browsers. Diese Messgrösse zählt alles, was nicht mit der Seite mitscrollt und nicht
// fixiert ist – also auch diese stehende Zeile; der Wert ist deshalb in der Vorschau (Hinweisband über dem Kopf, längere
// Strecke) höher als ohne Band. Simulation in Chromium, kein echtes Gerät.
// Aufruf: node tools/abnahme/start-verschiebung.js <site> [breiten, z. B. 390,1440]
const L = require('./lib.js'); const SITE = process.argv[2] || 'dist/site', ONLY = (process.argv[3] || '').split(',').filter(Boolean);
const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const { srv, url } = await L.serve(SITE); const b = await L.chromium.launch(); let bad = 0;
  for (const [name, w, h, touch] of L.VIEWS) { if (ONLY.length && !ONLY.includes(name)) continue;
    for (const band of [true, false]) { const c = await L.ctx(b, w, h, touch), p = await c.newPage(), cdp = await c.newCDPSession(p);
      await p.addInitScript(() => { window.__ls = []; try { new PerformanceObserver(l => { for (const e of l.getEntries()) window.__ls.push(e.value); }).observe({ type: 'layout-shift', buffered: true }); } catch (e) { } });
      await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); if (!band) await L.prep(p); await p.waitForTimeout(1500);
      const hasBand = await p.evaluate(() => !!document.querySelector('.demo')); if (band && !hasBand) { await c.close(); continue; }   /* öffentliche Fassung: kein Hinweisband */
      const gap = await p.evaluate(() => getComputedStyle(document.querySelector('.mt')).getPropertyValue('--mt-gap').trim()), n0 = await p.evaluate(() => window.__ls.length);
      await p.evaluate(() => { window.__g = []; const st = document.querySelector('.mt-steps'), pin = document.querySelector('.mt-pin');
        const f = () => { const r = st.getBoundingClientRect(); window.__g.push([Math.round(scrollY), Math.round(pin.getBoundingClientRect().top), Math.round(r.top), Math.round(r.bottom)]); };
        f(); window.addEventListener('scroll', () => requestAnimationFrame(f), { passive: true }); });
      if (touch) { const x = Math.round(w / 2), y0 = Math.round(h * 0.76); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y: y0 }] });
        for (let i = 1; i <= 50; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x, y: y0 - i * 4 }] }); await sleep(16); }
        await sleep(80); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); }
      else { await p.mouse.move(Math.round(w * 0.4), Math.round(h * 0.55)); for (let i = 0; i < 16; i++) { await p.mouse.wheel(0, 12); await sleep(40); } }
      await sleep(900);
      const g = await p.evaluate(() => window.__g), ls = (await p.evaluate(() => window.__ls)).slice(n0), tops = g.map(e => e[2]), span = Math.max(...tops) - Math.min(...tops);
      const vis = await p.evaluate(() => { const m = document.querySelector('.mbar'), r = m && getComputedStyle(m).display !== 'none' && getComputedStyle(m).visibility !== 'hidden' ? m.getBoundingClientRect().top : innerHeight; return Math.round(r); });
      const below = g.filter(e => e[3] > vis + 1).length, ok = span <= 1 && !below && g.length > 8; if (!ok) bad++;
      console.log((ok ? 'ok   ' : 'FEHL ') + name + ' px ' + (hasBand ? 'mit Hinweisband' : 'ohne Hinweisband') + ' · ' + (touch ? 'Finger 4 px je Schritt' : 'Mausrad 12 px je Schritt') + ': Abstand am Seitenanfang ' + gap + '; ' + g.length + ' Bilder über ' + g[g.length - 1][0] + ' px; Bühne oben ' + g[0][1] + ' → ' + g[g.length - 1][1] + ' px; Knöpfe oben ' + Math.min(...tops) + '…' + Math.max(...tops) + ' px (Spanne ' + span + ' px), ' + (below ? below + ' Bilder unter der Kontaktleiste' : 'immer über der Kontaktleiste (' + vis + ' px)') + '; Layout-Shift-Einträge des Browsers: ' + ls.length + ', Summe ' + ls.reduce((a, v) => a + v, 0).toFixed(4));
      await c.close(); } }
  await b.close(); srv.close(); console.log(bad ? bad + ' nicht bestanden' : 'alle bestanden'); process.exit(bad ? 1 : 0); })();
