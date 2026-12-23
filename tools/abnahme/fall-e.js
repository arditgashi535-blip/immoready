// Fall E: Dauerlauf – Tour ganz durchlaufen und zurück, Gerät drehen, Menü öffnen/schliessen, Detailseite und zurück; das Ganze
// dreimal (Runde 1 füllt die Zwischenspeicher, Runden 2 und 3 zeigen, ob etwas wächst). Geprüft: doppelte Ereignisse, Zuhörer
// und Knoten im Dokument, JS-Speicher, Arbeitsspeicher der Seitenprozesse, Konsole, fehlende Dateien. Chromium-Simulation.
const L = require('./lib.js'); const { execSync } = require('child_process');
const widths = (process.argv[3] || '360,390,768,1440').split(',').map(Number); const H = { 360: 740, 390: 844, 768: 1024, 1440: 900 }; const ROUNDS = +(process.argv[4] || 3);
(async () => { const SITE = process.argv[2]; const hits = {}; let bytes = 0; const fs = require('fs'), path = require('path');
  const hook = (p, rq) => { hits[p] = (hits[p] || 0) + 1; try { if (!rq.headers.range) bytes += fs.statSync(path.join(SITE, p.endsWith('/') ? p + 'index.html' : p)).size; } catch (e) { } return false; };
  const { srv, url } = await L.serve(SITE, hook); const sleep = ms => new Promise(r => setTimeout(r, ms)); let FAILS = 0; const J = {};
  for (const w of widths) { const b = await L.chromium.launch(); const h = H[w] || 800, touch = w < 1000, c = await L.ctx(b, w, h, touch), p = await c.newPage(); const errs = [], miss = [], failed = [];
    Object.keys(hits).forEach(k => delete hits[k]); bytes = 0;
    p.on('pageerror', e => errs.push('Seitenfehler: ' + e.message)); p.on('console', m => { if (m.type() === 'error') errs.push('Konsole: ' + m.text().slice(0, 140)); });
    p.on('response', r => { if (r.status() >= 400) miss.push(r.status() + ' ' + r.url().split('/').slice(-2).join('/')); });
    p.on('requestfailed', q => { const f = q.failure(); if (f && !/ERR_ABORTED/.test(f.errorText)) failed.push(f.errorText + ' ' + q.url().split('/').pop()); });
    await p.addInitScript(() => { window.__EV = []; const t = () => Math.round(performance.now());
      document.addEventListener('station-change', e => window.__EV.push(['st', e.detail.index, t()]), true); document.addEventListener('request-quote', e => window.__EV.push(['rq', e.detail.service, t()]), true);
      window.addEventListener('hashchange', () => window.__EV.push(['hash', location.hash, t()])); });
    const cdp = await c.newCDPSession(p); await cdp.send('Performance.enable'); const net = { bytes: 0, n: 0, cached: 0 }; await cdp.send('Network.enable');
    cdp.on('Network.loadingFinished', e => { net.bytes += e.encodedDataLength; net.n++; }); cdp.on('Network.requestServedFromCache', () => { net.cached++; }); if (w < 700) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.waitForTimeout(1500);
    const out = []; const say = (k, ok, t) => { if (!ok) FAILS++; out.push((ok ? '  ok   ' : '  FEHL ') + k + (t ? ': ' + t : '')); };
    const st = () => p.evaluate(() => { const s = window.__MT.state(), root = document.getElementById('reise'), texts = [...root.querySelectorAll('.mt-sc')], navb = [...root.querySelectorAll('.mt-nav button')], hots = [...root.querySelectorAll('.mt-hot')], ae = document.activeElement;
      return { key: s.key, i: s.index, x: s.x, y: Math.round(scrollY), lag: s.lag, mode: s.mode, moving: s.moving, text: texts.findIndex(t => t.classList.contains('on')), texts: texts.filter(t => t.classList.contains('on')).length, nav: navb.findIndex(b => b.getAttribute('aria-current') === 'step'), navs: navb.filter(b => b.getAttribute('aria-current') === 'step').length,
        hotWrong: hots.filter(a => a.classList.contains('on') && +a.dataset.sc !== s.index).length, cache: s.cache, page: [...document.querySelectorAll('[data-page]')].filter(e => e.offsetParent).map(e => e.dataset.page).join(','), focus: ae ? (ae.id ? '#' + ae.id : ae.tagName.toLowerCase()) + ' «' + (ae.textContent || '').replace(/\s+/g, ' ').trim().slice(0, 24) + '»' : '' }; });
    const rest = async key => { let ly = -1, same = 0; for (let i = 0; i < 160; i++) { await p.waitForTimeout(120); const s = await st(); if ((!key || s.key === key) && s.lag <= 0.003 && s.y === ly) { if (++same >= 3) break; } else same = 0; ly = s.y; } };
    const tapc = async sel => { const l = typeof sel === 'string' ? p.locator(sel).first() : sel; if (touch) await l.tap(); else await l.click(); };
    const swipe = async (dist, speed) => { let left = Math.abs(dist); const sg = Math.sign(dist);
      if (!touch) { const step = Math.max(8, Math.round(speed / 60)); while (left > 0.5) { const d = Math.min(step, left); left -= d; const t = Date.now(); await p.mouse.wheel(0, sg * d); await sleep(Math.max(0, 16.7 - (Date.now() - t))); } return; }
      const X0 = Math.round(w * 0.42), top = Math.round(h * 0.2), bot = Math.round(h * 0.8), span = bot - top;
      while (left > 0.5) { let d = Math.min(span, left); if (left - d > 0.5 && left - d < 30) d = left - 30; /* kein Rest unter 30 px: sonst zählt die Geste als Tipp */ const n = Math.max(2, Math.round(d / speed * 60)), y0 = sg > 0 ? bot : top; left -= d; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X0, y: y0 }] });
        for (let i = 1; i <= n; i++) { const t = Date.now(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X0, y: y0 - sg * d * i / n }] }); await sleep(Math.max(0, 16.7 - (Date.now() - t))); }
        await sleep(60); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X0, y: y0 - sg * d }] }); await sleep(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); if (left > 0.5) await sleep(30); } };
    const rssOf = t => { try { return execSync("ps -eo rss,args | grep -E -- '--type=(" + t + ")' | grep -v grep | awk '{s+=$1} END {print s+0}'").toString().trim() / 1024; } catch (e) { return 0; } };
    const rss = () => rssOf('renderer|gpu-process');
    const metrics = async () => { await p.waitForTimeout(600); await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(300); await cdp.send('HeapProfiler.collectGarbage'); await p.waitForTimeout(200);
      const m = (await cdp.send('Performance.getMetrics')).metrics.reduce((o, x) => (o[x.name] = x.value, o), {});
      const s = await p.evaluate(() => { const s = window.__MT.state(); return { bitmaps: s.cache, bilderInFolgen: s.seqs.reduce((a, q) => a + q[3], 0), elemente: document.getElementsByTagName('*').length, videosMitQuelle: [...document.querySelectorAll('video')].filter(v => v.getAttribute('src')).length }; });
      return Object.assign({ heapMB: +(m.JSHeapUsedSize / 1048576).toFixed(2), knoten: m.Nodes, zuhoerer: m.JSEventListeners, dokumente: m.Documents, rssMB: Math.round(rss()), rssSeiteMB: Math.round(rssOf('renderer')), rssGrafikMB: Math.round(rssOf('gpu-process')) }, s); };
    let incons = 0, samples = 0, maxCache = 0; const probe = async () => { try { const s = await st(); samples++; maxCache = Math.max(maxCache, s.cache); if (s.page === 'start' && (s.text !== s.i || s.nav !== s.i || s.texts !== 1 || s.navs !== 1 || s.hotWrong)) incons++; } catch (e) { } };
    const tourLen = () => p.evaluate(() => { const r = document.getElementById('reise'); return Math.round(r.getBoundingClientRect().top + scrollY + r.offsetHeight - innerHeight); });
    const m0 = await metrics(); const R = [], notes = []; const speed = touch ? (w < 700 ? 1500 : 2200) : 2000;
    for (let r = 1; r <= ROUNDS; r++) { const b0 = net.bytes, t0 = Date.now(); const iv = setInterval(probe, 200);
      // a) Tour ganz durch und zurück
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(700); const len = await tourLen(); const ev0 = await p.evaluate(() => window.__EV.length);
      await swipe(Math.max(40, len - (await st()).y - 4), speed); for (let k = 0; k < 6; k++) { const yy = (await st()).y; if (yy >= len - 30) break; await swipe(Math.max(40, len - yy), speed); await p.waitForTimeout(150); } await rest(); const end = await st(); await swipe(-(end.y + 40), speed * 1.4); for (let k = 0; k < 6; k++) { const yy = (await st()).y; if (yy <= 0) break; await swipe(-(yy + 80), speed); await p.waitForTimeout(150); } await rest(); const top = await st();
      const evPass = await p.evaluate(n => window.__EV.slice(n).filter(e => e[0] === 'st').map(e => e[1]), ev0);
      // b) zur Wohnung, Gerät drehen (Desktop: Fenstergrösse ändern) und zurück
      const nb = p.locator('#reise .mt-nav button'); await nb.nth(4).evaluate(e => e.scrollIntoView({ block: 'nearest', inline: 'center' })); await tapc(nb.nth(4)); await rest('wohnung'); const s0 = await st();
      const alt = touch ? { width: h, height: w } : { width: 1024, height: 768 }; await p.setViewportSize(alt); await p.waitForTimeout(1100); const s1 = await st(); await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(1100); const s2 = await st();
      // c) Menü öffnen und schliessen (Handy/Tablet: Seitenmenü; Desktop: Aufklappmenü «Leistungen»)
      let menu = ''; const burger = await p.locator('#burger').evaluate(e => !!e.offsetParent && getComputedStyle(e).display !== 'none');
      if (burger) { await tapc('#burger'); await p.waitForTimeout(500); const o = await p.evaluate(() => { const m = document.getElementById('mnav'); return { open: m.dataset.open, inside: m.contains(document.activeElement) }; });
        await tapc('#mclose'); await p.waitForTimeout(500); const cl = await p.evaluate(() => ({ open: document.getElementById('mnav').dataset.open, focus: document.activeElement.id, ov: getComputedStyle(document.body).overflowY + '/' + getComputedStyle(document.documentElement).overflowY, inert: [...document.querySelectorAll('main,[data-page]')].filter(e => e.inert).length }));
        menu = o.open === 'true' && o.inside && cl.open === 'false' && cl.focus === 'burger' && !/hidden/.test(cl.ov) ? 'ok' : `Seitenmenü: offen ${o.open}, Fokus innen ${o.inside}; zu ${cl.open}, Fokus #${cl.focus}, overflow ${cl.ov}`; }
      else { await tapc('#ddBtn'); await p.waitForTimeout(500); const o = await p.evaluate(() => document.getElementById('ddBtn').getAttribute('aria-expanded')); await p.keyboard.press('Escape'); await p.waitForTimeout(400); const cl = await p.evaluate(() => ({ ex: document.getElementById('ddBtn').getAttribute('aria-expanded'), focus: document.activeElement.id }));
        menu = o === 'true' && cl.ex === 'false' && cl.focus === 'ddBtn' ? 'ok' : `Aufklappmenü: offen ${o}; zu ${cl.ex}, Fokus #${cl.focus}`; }
      const s3 = await st();
      // d) Detailseite besuchen und zurück
      const hl0 = await p.evaluate(() => history.length), e0 = await p.evaluate(() => window.__EV.length); await tapc(p.locator('#reise .mt-sc.on .mt-acts a[href="#aufbereitung"]')); await p.waitForTimeout(800); const d = await st(); const hl1 = await p.evaluate(() => history.length);
      const hashEv = await p.evaluate(n => window.__EV.slice(n).filter(e => e[0] === 'hash').length, e0); await p.goBack(); await p.waitForTimeout(1100); const bk = await st();
      clearInterval(iv); await p.waitForTimeout(300);
      const okPass = end.key === 'abschluss' && top.key === 'aussen' && top.y <= 2, dup = evPass.filter((v, i) => i > 0 && v === evPass[i - 1]).length;
      const okRot = s1.key === 'wohnung' && s2.key === 'wohnung' && s2.mode === 'scroll' && Math.abs(s2.x - s0.x) < 0.06, okMenu = menu === 'ok' && s3.key === 'wohnung' && s3.y === s2.y;
      const okDet = d.page === 'leistung' && d.y < 40 && hl1 - hl0 === (r === 1 ? 1 : 0) && hashEv === 1 && bk.page === 'start' && bk.key === 'wohnung' && Math.abs(bk.y - s3.y) <= 2 && /Immobilien/.test(bk.focus);
      if (!okPass) notes.push(`Runde ${r}: Durchlauf endet bei ${end.key}, zurück bei ${top.key} (y ${top.y})`); if (dup) notes.push(`Runde ${r}: ${dup} doppelte Stationsmeldung(en) ${evPass.join(',')}`);
      if (!okRot) notes.push(`Runde ${r}: Drehen ${s0.key} x ${s0.x} → ${s1.key} (${s1.mode}) → ${s2.key} x ${s2.x} (${s2.mode})`); if (!okMenu) notes.push(`Runde ${r}: Menü ${menu}; Lage ${s3.y - s2.y} px`);
      if (!okDet) notes.push(`Runde ${r}: Detailseite ${d.page} y ${d.y}, Verlauf +${hl1 - hl0}, hashchange ${hashEv}; zurück ${bk.page}/${bk.key} ${bk.y - s3.y} px, Fokus ${bk.focus}`);
      const m = await metrics(); R.push({ runde: r, sek: Math.round((Date.now() - t0) / 1000), stationsmeldungen: evPass.length, doppelt: dup, folge: evPass.join(''), ok: okPass && okRot && okMenu && okDet && !dup, kB: Math.round((net.bytes - b0) / 1024), m, quer: s1.mode }); }
    const ev = await p.evaluate(() => window.__EV); const dupRq = ev.filter((e, i) => i > 0 && e[0] !== 'st' && e[0] === ev[i - 1][0] && e[1] === ev[i - 1][1] && e[2] - ev[i - 1][2] < 120).length;
    const a = R[R.length - 2].m, z = R[R.length - 1].m, first = R[0].m;
    say(`${ROUNDS} Runden: Tour ganz durch und zurück, drehen, Menü, Detailseite und zurück`, R.every(x => x.ok), notes.length ? notes.join(' | ') : R.map(x => `Runde ${x.runde}: ${x.sek} s, ${x.stationsmeldungen} Stationswechsel (${x.folge}), gedreht: ${x.quer === 'static' ? 'ruhige Darstellung' : 'Scrollfahrt'}`).join(' · '));
    say('Bild, Text und Stationsanzeige passen in jeder Stichprobe zusammen', incons === 0 && samples > 50, `${samples} Stichproben, ${incons} mit Widerspruch`);
    say('Keine doppelten Ereignisse', R.every(x => !x.doppelt) && dupRq === 0 && R.every(x => x.stationsmeldungen === R[0].stationsmeldungen), `Stationswechsel je Runde: ${R.map(x => x.stationsmeldungen).join(' / ')} (gleich viele in jeder Runde), doppelte Folgemeldungen 0, doppelte hashchange/Anfrage-Ereignisse ${dupRq}`);
    say('Zuhörer und Knoten wachsen nicht', z.zuhoerer - a.zuhoerer <= 2 && z.knoten - a.knoten <= 40 && z.elemente === a.elemente && z.dokumente === a.dokumente, `Zuhörer: Start ${m0.zuhoerer} → ${R.map(x => x.m.zuhoerer).join(' → ')} · Knoten: ${m0.knoten} → ${R.map(x => x.m.knoten).join(' → ')} · Elemente im Dokument: ${m0.elemente} → ${R.map(x => x.m.elemente).join(' → ')} · Dokumente ${R.map(x => x.m.dokumente).join('/')}`);
    say('JS-Speicher wächst nicht von Runde zu Runde', z.heapMB - a.heapMB < Math.max(1.5, a.heapMB * 0.1), `JS-Speicher nach erzwungener Bereinigung: Start ${m0.heapMB} MB → ${R.map(x => x.m.heapMB).join(' → ')} MB`);
    say('Zwischenspeicher der Bilder bleibt begrenzt', z.bitmaps <= Math.max(a.bitmaps, first.bitmaps) + 2 && z.bilderInFolgen <= Math.max(a.bilderInFolgen, first.bilderInFolgen) + 2, `dekodierte Bilder: höchstens ${maxCache} gleichzeitig, am Rundenende ${R.map(x => x.m.bitmaps).join(' / ')} · geladene Einzelbilder der Folgen am Rundenende ${R.map(x => x.m.bilderInFolgen).join(' / ')} · Arbeitsspeicher der Seitenprozesse (RSS): Start ${m0.rssMB} → ${R.map(x => x.m.rssMB).join(' → ')} MB · davon Seite ${m0.rssSeiteMB} → ${R.map(x => x.m.rssSeiteMB).join(' → ')} MB, Grafikprozess ${m0.rssGrafikMB} → ${R.map(x => x.m.rssGrafikMB).join(' → ')} MB`);
    const reps = Object.keys(hits).filter(k => hits[k] > 1 && !/\.bin$|\.mp4$/.test(k)).map(k => k.split('/').pop() + '×' + hits[k]);
    say('Keine Konsolenfehler, keine fehlenden Dateien', errs.length === 0 && miss.length === 0 && failed.length === 0, errs.concat(miss, failed).slice(0, 4).join(' / ') || `sauber · übertragen je Runde ${R.map(x => x.kB).join(' / ')} kB · mehrfach geholt (ohne Bildfolgen): ${reps.slice(0, 6).join(', ') || 'nichts'}`);
    J[w + '×' + h] = { start: m0, runden: R, stichproben: samples, widersprueche: incons, maxBitmaps: maxCache, konsole: errs, fehlend: miss.concat(failed), mehrfach: Object.keys(hits).filter(k => hits[k] > 1).reduce((o, k) => (o[k] = hits[k], o), {}) };
    console.log(`== ${w}×${h} · ${touch ? 'Touch' : 'Mausrad'}${w < 700 ? ' · CPU 4×' : ''}`); out.forEach(l => console.log(l.slice(0, 700 + 90 * Math.max(0, ROUNDS - 3))));   /* lange Läufe: Zeilen nicht abschneiden */ await c.close(); await b.close(); }
  if (process.argv[5]) fs.writeFileSync(process.argv[5], JSON.stringify(J, null, 1));
  console.log(FAILS ? `\n${FAILS} Befund(e)` : '\nalle Prüfungen bestanden'); srv.close(); })();
