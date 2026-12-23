// Fall C: eine Bildfolge (Übergang Eingang → Treppenhaus) gezielt blockieren – 404, Verbindungsabbruch, abgeschnitten, hängend, verspätet.
// Erwartet: Standbilder statt Film, Text/Stationsanzeige/Punkte passen, Navigation und Anfrage funktionieren, ein verspäteter Clip
// setzt die Station nie zurück, übrige Filme bleiben sichtbar. Chromium-Simulation (kein echtes Gerät).
const L = require('./lib.js'); const fs = require('fs'), path = require('path');
const widths = (process.argv[3] || '360,390,768,1440').split(',').map(Number); const H = { 360: 740, 390: 844, 768: 1024, 1440: 900 };
const MODES = (process.argv[4] || '404,abbruch,abgeschnitten,haengt,spaet,spaetmitte').split(',');
(async () => { const SITE = process.argv[2]; const S = { mode: 'ok', hits: [], open: [], late: [], held: [], released: false };
  const hook = (p, rq, rs) => { if (!/eingang-treppenhaus\.[md][12]\.bin$/.test(p) || S.mode === 'ok') return false; S.hits.push(p.split('/').pop());
    const f = path.join(SITE, p), full = () => { const s = fs.statSync(f); rs.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': s.size }); fs.createReadStream(f).pipe(rs); };
    if (S.mode === '404') { rs.writeHead(404); rs.end(); }
    else if (S.mode === 'abbruch') rq.socket.destroy();
    else if (S.mode === 'haengt') S.open.push(rs);
    else if (S.mode === 'abgeschnitten') { const s = fs.statSync(f); rs.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': s.size }); fs.createReadStream(f, { start: 0, end: Math.floor(s.size * 0.3) }).on('end', () => setTimeout(() => rq.socket.destroy(), 150)).pipe(rs, { end: false }); }
    else if (S.mode === 'spaet' || S.mode === 'spaetmitte') { if (S.released) return false;      /* zurückgehalten, bis die Prüfung sie freigibt (S.release) */
      /* stockende Verbindung: Kopf und alle 4 s ein Byte (die Seite sieht Leben, aber kein einziges Bild), der Rest erst bei der Freigabe */
      const buf = fs.readFileSync(f); let off = 0; rs.writeHead(200, { 'Content-Type': 'application/octet-stream', 'Content-Length': buf.length });
      const o = { rs, dead: false, full: () => { clearInterval(iv); rs.end(buf.subarray(off)); } }, one = () => { if (o.dead || off >= 13) return; rs.write(buf.subarray(off, off + 1)); off++; }; one(); const iv = setInterval(one, 4000);
      rq.on('close', () => { if (!rs.writableEnded) { o.dead = true; clearInterval(iv); } }); S.held.push(o); }
    return true; };
  S.release = () => { S.released = true; S.late.push(Date.now()); const n = S.held.filter(o => !o.dead).length; S.held.forEach(o => { if (!o.dead) { try { o.full(); } catch (e) { } } }); S.held = []; return n; };
  const { srv, url } = await L.serve(SITE, hook); const b = await L.chromium.launch(); const sleep = ms => new Promise(r => setTimeout(r, ms)); let FAILS = 0;
  for (const w of widths) for (const mode of MODES) { const h = H[w] || 800, touch = w < 1000, c = await L.ctx(b, w, h, touch), p = await c.newPage(); const errs = [], netErr = []; p.on('pageerror', e => errs.push('Seitenfehler: ' + e.message)); p.on('console', m => { if (m.type() !== 'error') return; const t = m.text(); if (/Failed to load resource|net::ERR/.test(t)) netErr.push(t.slice(0, 60)); else errs.push('Konsole: ' + t.slice(0, 140)); });
    const cdp = await c.newCDPSession(p); if (w < 700) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    S.mode = mode; S.hits = []; S.open = []; S.late = []; S.held = []; S.released = false; const out = []; const say = (k, ok, t) => { if (!ok) FAILS++; out.push((ok ? '  ok   ' : '  FEHL ') + k + (t ? ': ' + t : '')); };
    await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.waitForTimeout(700);
    const st = () => p.evaluate(() => { const s = window.__MT.state(), root = document.getElementById('reise'), texts = [...root.querySelectorAll('.mt-sc')], navb = [...root.querySelectorAll('.mt-nav button')];
      const pics = [...root.querySelectorAll('.mt-pic')].filter(e => { const cs = getComputedStyle(e), im = e.querySelector('img'); return cs.visibility === 'visible' && +cs.opacity > 0.9 && im.complete && im.naturalWidth > 0; }).length;
      return { key: s.key, i: s.index, x: s.x, y: Math.round(scrollY), clip: s.clip, still: s.still, lag: s.lag, seq: s.seqs[2], seq3: s.seqs[3], text: texts.findIndex(t => t.classList.contains('on')), nav: navb.findIndex(b => b.getAttribute('aria-current') === 'step'), pics, moving: s.moving }; });
    const settle = async () => { for (let i = 0; i < 100; i++) { if ((await st()).lag <= 0.003) break; await p.waitForTimeout(80); } await p.waitForTimeout(250); };
    const rest = async key => { let ly = -1, same = 0; for (let i = 0; i < 120; i++) { await p.waitForTimeout(150); const s = await st(); if (s.key === key && s.lag <= 0.003 && s.y === ly) { if (++same >= 3) break; } else same = 0; ly = s.y; } };
    const at = async i => { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await settle(); };
    const Y = []; for (const i of [2, 3]) { await at(i); Y.push((await st()).y); } await at(2); const t0 = Date.now(); await p.waitForTimeout(1800);
    const swipe = async (dist, speed) => { let rest = Math.abs(dist); const sg = Math.sign(dist);
      if (!touch) { const step = Math.max(8, Math.round(speed / 60)); while (rest > 0.5) { const d = Math.min(step, rest); rest -= d; const t = Date.now(); await p.mouse.wheel(0, sg * d); await sleep(Math.max(0, 16.7 - (Date.now() - t))); } return; }
      const X0 = Math.round(w * 0.42), top = Math.round(h * 0.2), bot = Math.round(h * 0.8), span = bot - top;
      while (rest > 0.5) { const d = Math.min(span, rest), n = Math.max(2, Math.round(d / speed * 60)), y0 = sg > 0 ? bot : top; rest -= d; await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X0, y: y0 }] });
        for (let i = 1; i <= n; i++) { const t = Date.now(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X0, y: y0 - sg * d * i / n }] }); await sleep(Math.max(0, 16.7 - (Date.now() - t))); }
        await sleep(60); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X0, y: y0 - sg * d }] }); await sleep(40); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); if (rest > 0.5) await sleep(30); } };
    const tapc = async l => { if (touch) await l.tap(); else await l.click(); };
    // 1 halb durch die Tür: Standbild sichtbar, kein Film
    const a0 = await st(); await swipe(Math.round((Y[1] - Y[0]) * 0.5), 300); await p.waitForTimeout(500); const a1 = await st();
    say('Mitten im blockierten Übergang: Standbild statt Film, Bild sichtbar', !a1.clip && a1.pics >= 1 && a1.text === a1.i && a1.nav === a1.i && [2, 3].includes(a1.i), `Film ${a1.clip ? 'SICHTBAR' : 'aus'}, ${a1.pics} Standbild(er) sichtbar, Station ${a1.key}, Text ${a1.text + 1}, Anzeige ${a1.nav + 1}; Bildfolge ${JSON.stringify(a1.seq.slice(1, 5))}`);
    if (mode === 'spaetmitte') { const b0 = await st(); const tr = []; const iv = setInterval(async () => { try { const s = await st(); tr.push([s.key, s.x, s.y, s.clip, s.text, s.nav]); } catch (e) { } }, 100);
      await p.waitForTimeout(1200); S.release(); for (let i = 0; i < 240 && !(await st()).clip; i++) await p.waitForTimeout(250); await p.waitForTimeout(1500); clearInterval(iv); const b1 = await st();
      const jump = tr.filter(t => t[0] !== b0.key || Math.abs(t[1] - b0.x) > 0.002 || t[2] !== b0.y || t[4] !== b0.text || t[5] !== b0.nav).length;
      say('Clip trifft ein, während man mitten im Übergang steht: Film blendet ein, Station, Text und Lage bleiben', b1.clip && jump === 0 && b1.key === b0.key && b1.y === b0.y, `vorher ${b0.key} x ${b0.x} y ${b0.y} (Standbild) → nachher ${b1.key} x ${b1.x} y ${b1.y}, Film ${b1.clip ? 'sichtbar' : 'NICHT sichtbar'}; ${tr.length} Stichproben, davon ${jump} mit anderer Station/Lage/Beschriftung; Bildfolge ${b1.seq[3]}/${b1.seq[4]} Bilder`); }
    // 2 weiter bis ins Treppenhaus
    await swipe(Math.round((Y[1] - Y[0]) * 0.5), 300); await settle(); const a2 = await st();
    const hot = await p.evaluate(() => [...document.querySelectorAll('#reise .mt-hot.on:not(.off)')].map(a => { const d = a.querySelector('.mt-hot-d').getBoundingClientRect(), t = document.elementFromPoint(d.left + d.width / 2, d.top + d.height / 2), cs = getComputedStyle(a); return { l: a.textContent.trim().slice(0, 14), free: !!t && (t === a || a.contains(t)), vis: cs.visibility === 'visible' && +cs.opacity > 0.9, sc: +a.dataset.sc }; }));
    say('Angekommen im Treppenhaus: Text, Stationsanzeige und Punkte passen', a2.key === 'treppenhaus' && a2.text === 3 && a2.nav === 3 && hot.length >= 1 && hot.every(x => x.free && x.vis && x.sc === 3), `Station ${a2.key} (${a2.i + 1}), Text ${a2.text + 1}, Anzeige ${a2.nav + 1}, Punkte: ${hot.map(x => x.l + (x.free && x.vis ? '' : ' NICHT KLICKBAR')).join(', ')}`);
    if (mode === 'spaet') { const b0 = await st(); const tr = []; const iv = setInterval(async () => { try { const s = await st(); tr.push([s.key, s.x, s.y, s.clip, s.text, s.nav]); } catch (e) { } }, 100);
      const open = S.release(); for (let i = 0; i < 240 && !((await st()).seq[3] > 0); i++) await p.waitForTimeout(250); await p.waitForTimeout(2000); clearInterval(iv); const b1 = await st();
      const jump = tr.filter(t => t[0] !== b0.key || Math.abs(t[1] - b0.x) > 0.002 || t[2] !== b0.y || t[4] !== b0.text || t[5] !== b0.nav || t[3]).length;
      say('Verspätete Bildfolge trifft ein, während man schon im Treppenhaus steht: Station, Text und Lage bleiben', b1.seq[3] > 0 && jump === 0 && b1.key === 'treppenhaus' && b1.y === b0.y && !b1.clip, `vorher ${b0.key} x ${b0.x} y ${b0.y} → nachher ${b1.key} x ${b1.x} y ${b1.y}; ${tr.length} Stichproben, davon ${jump} mit anderer Station/Lage/Beschriftung oder eingeblendetem Film; Bilder der Folge jetzt ${b1.seq[3]}/${b1.seq[4]} (${open} offene Abrufe freigegeben, ${((S.late[0] - t0) / 1000).toFixed(1)} s nach dem Start)`); }
    // 3 Punkt im Bild «Zur Wohnung» → Wohnung; dort ist der Film des nächsten Übergangs zu sehen
    let filmSeen = 0; const watch = setInterval(async () => { try { const s = await st(); if (s.clip) filmSeen++; } catch (e) { } }, 120);
    await tapc(p.locator('#reise .mt-hot.on[data-go="4"]')); await rest('wohnung'); clearInterval(watch); await p.waitForTimeout(300); const a3 = await st();
    say('Punkt «Zur Wohnung» führt in die Wohnung; der Film dieses Übergangs läuft', a3.key === 'wohnung' && filmSeen > 0, `Station ${a3.key}, Film im Übergang Treppenhaus → Wohnung in ${filmSeen} Stichproben sichtbar (Bildfolge ${JSON.stringify(a3.seq3.slice(1, 5))})`);
    // 4 in der Wohnung: nichts verschiebt sich nachträglich (die Folge wird hier nicht mehr gebraucht)
    if (/^spaet/.test(mode)) { const before = await st(); await p.waitForTimeout(2500); const after = await st(); say('In der Wohnung: Station und Lage bleiben stehen', before.key === 'wohnung' && before.key === after.key && Math.abs(before.x - after.x) < 0.002 && before.y === after.y, `vorher ${before.key} x ${before.x} y ${before.y} → 2,5 s später ${after.key} x ${after.x} y ${after.y}`); }
    // 5 Stationsleiste: zurück zum Eingang (durch den blockierten Übergang)
    const nb = p.locator('#reise .mt-nav button'); await nb.nth(2).evaluate(e => e.scrollIntoView({ block: 'nearest', inline: 'center' })); let filmBack = 0; const w2 = setInterval(async () => { try { const s = await st(); if (s.clip && s.x > 3.6 && s.x < 5.35) filmBack++; } catch (e) { } }, 100);
    await tapc(nb.nth(2)); await rest('eingang'); clearInterval(w2); await p.waitForTimeout(300); const a5 = await st();
    say('Stationsleiste «Eingang»: Fahrt zurück' + (/^spaet/.test(mode) ? ', jetzt mit dem nachgeladenen Film' : ' ohne Film dieses Übergangs'), a5.key === 'eingang' && a5.text === 2 && a5.nav === 2 && (/^spaet/.test(mode) ? filmBack > 0 : filmBack === 0), `Station ${a5.key}, Text ${a5.text + 1}, Anzeige ${a5.nav + 1}, Film in der Tür in ${filmBack} Stichproben`);
    // 6 Anfrage aus der Station
    await tapc(p.locator('#reise .mt-sc.on .mt-acts a[data-pre]').first()); await p.waitForTimeout(700);
    const a6 = await p.evaluate(() => { const f = document.getElementById('qf'); return { page: [...document.querySelectorAll('[data-page]')].filter(e => e.offsetParent).map(e => e.dataset.page).join(','), sel: f && f.elements.leistung ? f.elements.leistung.value : null, y: Math.round(scrollY) }; });
    await p.goBack(); await p.waitForTimeout(900); const a7 = await st(); const pg = await p.evaluate(() => [...document.querySelectorAll('[data-page]')].filter(e => e.offsetParent).map(e => e.dataset.page).join(','));
    say('«Hauswartung anfragen» öffnet die Offertanfrage; zurück steht die Fahrt wieder am Eingang', a6.page === 'offerte' && a6.sel === 'hauswartung' && pg === 'start' && a7.key === 'eingang' && Math.abs(a7.y - a5.y) <= 2, `Seite ${a6.page}, gewählt ${a6.sel}; zurück: Seite ${pg}, Station ${a7.key}, Lage ${a7.y - a5.y >= 0 ? '+' : ''}${a7.y - a5.y} px`);
    // 7 hängender Abruf: Wächter bricht ab, der Ladeplatz wird frei
    if (mode === 'haengt') { for (let i = 0; i < 100 && (await st()).seq[1] === 1; i++) await p.waitForTimeout(300); const s = await st(); say('Hängender Abruf wird abgebrochen (Wächter), andere Bildfolgen laden weiter', s.seq[1] !== 1 && s.seq3[3] > 0, `Zustand der blockierten Folge: ${s.seq[1]} (−1 = gescheitert, 0 = neuer Versuch offen), ${((Date.now() - t0) / 1000).toFixed(0)} s nach dem Start; Nachbarfolge ${s.seq3[3]}/${s.seq3[4]} Bilder`); }
    say('Keine Skriptfehler', errs.length === 0, errs.length ? errs.slice(0, 3).join(' / ') : `Konsole sauber (nur ${netErr.length} Meldung(en) des Browsers zur blockierten Datei)`);
    console.log(`== ${w}×${h} · blockiert: ${mode} · Abrufe der Datei: ${[...new Set(S.hits)].join(', ') || 'keine'} (${S.hits.length})`); out.forEach(l => console.log(l.slice(0, 560)));
    S.mode = 'ok'; S.open.forEach(r => { try { r.destroy(); } catch (e) { } }); S.held.forEach(o => { try { o.rs.destroy(); } catch (e) { } }); await c.close(); }
  console.log(FAILS ? `\n${FAILS} Befund(e)` : '\nalle Prüfungen bestanden'); await b.close(); srv.close(); })();
