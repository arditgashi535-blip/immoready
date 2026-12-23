// Vorher-Nachher-Regler (Immobilienaufbereitung): Die Trennlinie folgt dem Zeiger überall auf dem Bild – nicht nur am Griff.
// Geprüft: waagrecht ziehen mit dem Finger (Linie unter dem Finger), senkrecht wischen auf dem Bild (die Seite scrollt, die Linie
// bleibt), tippen, Maus ziehen, Pfeiltasten. Chromium-Simulation; Finger = Berührungen über das Entwicklerprotokoll.
// Aufruf: node tools/abnahme/regler.js [site]
const L = require('./lib.js'); const SITE = process.argv[2] || 'dist/site'; const sleep = ms => new Promise(r => setTimeout(r, ms));
(async () => { const { srv, url } = await L.serve(SITE); const b = await L.chromium.launch(); let bad = 0; const say = (ok, m) => { if (!ok) bad++; console.log((ok ? '  ok   ' : '  FEHL ') + m); };
  for (const [name, w, h, touch] of L.VIEWS) { const c = await L.ctx(b, w, h, touch), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + 'index.html#aufbereitung', { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await sleep(500);
    console.log(`== ${w}×${h} (${touch ? 'Finger' : 'Maus'})`);
    const sel = '[data-page="leistung"] .live-ba';
    await p.evaluate(sel => document.querySelector(sel).scrollIntoView({ behavior: 'instant', block: 'center' }), sel); await sleep(400);
    const rd = () => p.evaluate(sel => { const el = document.querySelector(sel), r = el.querySelector('input[type=range]'), ln = el.querySelector('.ba-line').getBoundingClientRect(), bx = el.getBoundingClientRect(), cs = getComputedStyle(el);
      return { v: +r.value, line: Math.round(ln.left + ln.width / 2 - bx.left), x: bx.left, y: bx.top, w: bx.width, h: bx.height, sy: Math.round(scrollY), ta: cs.touchAction, ptr: el.classList.contains('ba-ptr'), foc: document.activeElement === r, clip: getComputedStyle(el.querySelector('.after')).clipPath }; }, sel);
    const s0 = await rd(); say(s0.ptr && /pan-y/.test(s0.ta) && s0.v === 50, `Regler bereit: Wert ${s0.v}, Linie bei ${s0.line} von ${Math.round(s0.w)} px, touch-action «${s0.ta}»`);
    if (touch) { const cdp = await c.newCDPSession(p); const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      /* 1 · waagrecht ziehen, weit weg vom Griff (oben links im Bild) */
      const y = s0.y + s0.h * 0.22, xa = s0.x + s0.w * 0.12, xb = s0.x + s0.w * 0.78; await T('touchStart', [{ x: xa, y }]); await sleep(40); const steps = [];
      for (let i = 1; i <= 12; i++) { const x = xa + (xb - xa) * i / 12; await T('touchMove', [{ x, y: y + (i % 2) }]); await sleep(30); if (i === 6 || i === 12) { const s = await rd(); steps.push(Math.abs(s.line - (x - s.x))); } }
      await T('touchEnd', []); await sleep(120); const s1 = await rd();
      say(s1.v >= 76 && s1.v <= 80 && Math.max(...steps) <= 4 && s1.sy === s0.sy, `waagrecht gezogen (Start bei 12 % der Breite, weit neben dem Griff): Wert ${s0.v} → ${s1.v}, Linie höchstens ${Math.round(Math.max(...steps))} px neben dem Finger, Seite nicht verschoben`);
      /* 2 · senkrecht wischen auf dem Bild: die Seite scrollt, der Regler bleibt */
      const xs = s1.x + s1.w * 0.3, ys = s1.y + s1.h * 0.7; await T('touchStart', [{ x: xs, y: ys }]); await sleep(40);
      for (let i = 1; i <= 10; i++) { await T('touchMove', [{ x: xs + (i % 2), y: ys - 16 * i }]); await sleep(24); } await T('touchEnd', []); await sleep(700); const s2 = await rd();
      say(s2.v === s1.v && s2.sy - s1.sy > 100, `senkrecht gewischt auf dem Bild: Seite scrollt ${s2.sy - s1.sy} px, Regler bleibt bei ${s2.v}`);
      await p.evaluate(sel => document.querySelector(sel).scrollIntoView({ behavior: 'instant', block: 'center' }), sel); await sleep(400);
      /* 3 · tippen */
      const s3a = await rd(); await p.touchscreen.tap(s3a.x + s3a.w * 0.25, s3a.y + s3a.h * 0.8); await sleep(200); const s3 = await rd();
      say(s3.v >= 24 && s3.v <= 26, `getippt bei 25 % der Breite: Wert ${s3.v}, Linie bei ${s3.line} px`);
    } else { /* Maus: drücken setzt, ziehen folgt, loslassen beendet. Unter der Maus vergrössert sich das Bild leicht (Hover, rund 3,5 %) –
                erst messen, wenn es steht, und die Linie mit dem Zeiger vergleichen (nicht mit der Grösse von vorher). */
      const y = s0.y + s0.h * 0.3; await p.mouse.move(s0.x + s0.w * 0.2, y); let h0 = await rd(); for (let i = 0; i < 25; i++) { await sleep(80); const n = await rd(); if (Math.abs(n.w - h0.w) < 0.05 && Math.abs(n.x - h0.x) < 0.05) break; h0 = n; }
      const xa = h0.x + h0.w * 0.2, xb = h0.x + h0.w * 0.7; await p.mouse.move(xa, y); await p.mouse.down(); await sleep(60); const a = await rd();
      await p.mouse.move(xb, y + 40, { steps: 8 }); await sleep(60); const m = await rd(); await p.mouse.up(); await p.mouse.move(h0.x + h0.w * 0.4, y, { steps: 4 }); await sleep(80); const e = await rd();
      say(Math.abs(a.v - 20) <= 1 && Math.abs(a.x + a.line - xa) <= 4 && Math.abs(m.v - 70) <= 1 && Math.abs(m.x + m.line - xb) <= 4 && e.v === m.v && e.foc,
        `Maus: Drücken bei 20 % → ${a.v}, Ziehen bis 70 % → ${m.v} (Linie ${Math.round(Math.abs(m.x + m.line - xb))} px neben dem Zeiger, Bild unter der Maus ${Math.round(m.w)} px breit), nach dem Loslassen bleibt ${e.v}; Regler hat den Fokus`);
      const sel1 = await p.evaluate(() => String(getSelection())); say(sel1 === '', 'beim Ziehen wird kein Text markiert'); }
    /* Tastatur: Schieberegler bleibt bedienbar */
    await p.locator(sel + ' input[type=range]').focus(); const k0 = await rd(); for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowRight'); await sleep(120); const k1 = await rd(); for (let i = 0; i < 9; i++) await p.keyboard.press('ArrowLeft'); await sleep(120); const k2 = await rd();
    say(k1.v === k0.v + 5 && k2.v === k1.v - 9 && k2.line < k1.line, `Pfeiltasten: ${k0.v} → ${k1.v} → ${k2.v}, Linie folgt (${k1.line} → ${k2.line} px)`);
    /* Leistungsübersicht: das kleine Kartenbild bleibt ein gewöhnliches Bild (kein Regler, kein Eingriff ins Wischen) */
    const card = await p.evaluate(() => { const el = document.querySelector('.sx-cimg .live-ba'); return el ? { ptr: el.classList.contains('ba-ptr'), ta: getComputedStyle(el).touchAction } : null; });
    say(!card || (!card.ptr && card.ta === 'auto'), card ? `Kartenbild in der Leistungsübersicht: ohne Zeigerbedienung (touch-action «${card.ta}»)` : 'kein Kartenbild mit Vorher-Nachher in dieser Ansicht');
    say(errs.length === 0, 'keine Skriptfehler' + (errs.length ? ': ' + errs.slice(0, 2).join(' | ') : '')); await c.close(); }
  await b.close(); srv.close(); console.log(bad ? `\n${bad} Befund(e)` : '\nalle Prüfungen bestanden'); process.exit(bad ? 1 : 0); })();
