// Vorschau im eingebetteten Rahmen – so läuft sie im privaten Vorschau-Link: als <iframe sandbox> unter einer fremden Adresse,
// die Aussenseite hat eine eigene Kopfzeile und scrollt nicht. Geprüft wird, was im Rahmen anders sein kann als auf einer
// eigenen Seite: Fahrt mit dem Finger bzw. Mausrad im Rahmen, Bildfolgen (Abruf der eigenen Dateien), Sprungziele,
// «Tour überspringen», Detailseite und zurück (Lage, Fokus), «Im Rundgang ansehen», Formular, gesperrter Speicher.
// Drei Rahmen: mit eigenem Ursprung · ohne eigenen Ursprung (Speicher gesperrt), Dateien abrufbar · ohne eigenen Ursprung und
// ohne Abruf der Bildfolgen (dann müssen die Standbild-Übergänge tragen). Chromium-Simulation – der echte Rahmen von claude.ai
// ist damit nicht geprüft.   Aufruf: node tools/abnahme/im-rahmen.js [site] [breiten]
const L = require('./lib.js'); const http = require('http');
const SITE = process.argv[2] || 'dist/site'; const widths = (process.argv[3] || '390,1440').split(',').map(Number); const H = { 360: 740, 390: 844, 768: 1024, 1440: 900 };
const BAR = 56;   /* Kopfzeile der Aussenseite */
const FRAMES = [
  ['mit eigenem Ursprung', 'allow-scripts allow-same-origin allow-forms allow-popups', false, true],
  ['ohne eigenen Ursprung, Dateien abrufbar', 'allow-scripts allow-forms allow-popups', true, true],
  ['ohne eigenen Ursprung, Bildfolgen nicht abrufbar', 'allow-scripts allow-forms allow-popups', false, false]];
(async () => { let cors = false; const sleep = ms => new Promise(r => setTimeout(r, ms)); let FAILS = 0;
  const { srv, url } = await L.serve(SITE, (p, rq, rs) => { if (cors) rs.setHeader('Access-Control-Allow-Origin', '*'); return false; });
  let sandbox = ''; const outer = http.createServer((rq, rs) => { rs.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    rs.end(`<!doctype html><html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Rahmen</title><style>html,body{margin:0;height:100%;overflow:hidden;background:#1d1d1d}header{height:${BAR}px;color:#fff;font:14px/${BAR}px sans-serif;padding:0 16px;box-sizing:border-box}iframe{display:block;border:0;width:100%;height:calc(100% - ${BAR}px);background:#fff}</style></head><body><header>Aussenseite</header><iframe id="f" title="Vorschau" sandbox="${sandbox}" src="${url}"></iframe></body></html>`); });
  await new Promise(r => outer.listen(0, '127.0.0.1', r)); const OUT = 'http://localhost:' + outer.address().port + '/';   /* anderer Rechnername = fremde Adresse */
  for (const w of widths) for (const [name, sb, withCors, seqOk] of FRAMES) { sandbox = sb; cors = withCors;
    const b = await L.chromium.launch(); const h = H[w] || 844, touch = w < 1000, c = await L.ctx(b, w, h, touch), p = await c.newPage(); const errs = [], out = [];
    const say = (k, ok, t) => { if (!ok) FAILS++; out.push((ok ? '  ok   ' : '  FEHL ') + k + (t ? ': ' + t : '')); };
    p.on('pageerror', e => errs.push('Seitenfehler: ' + e.message.slice(0, 160)));
    p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR|blocked by CORS policy/.test(m.text())) errs.push('Konsole: ' + m.text().slice(0, 160)); });
    const cdp = await c.newCDPSession(p); if (w < 700) await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
    await p.goto(OUT, { waitUntil: 'load' }); const f = p.frames().find(x => x !== p.mainFrame()); await f.waitForFunction(() => window.__MT, null, { timeout: 20000 });
    await f.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); const d = document.querySelector('.demo'); if (d) d.remove(); window.__MT.layout(); }); await sleep(900);
    const st = () => f.evaluate(() => { const s = window.__MT.state(), r = document.getElementById('reise'), tx = [...r.querySelectorAll('.mt-sc')], nb = [...r.querySelectorAll('.mt-nav button')];
      const t = tx.map((e, i) => e.classList.contains('on') ? i : -1).filter(i => i >= 0), n = nb.map((e, i) => e.getAttribute('aria-current') === 'step' ? i : -1).filter(i => i >= 0);
      return { i: s.index, key: s.key, x: +s.x.toFixed(3), mode: s.mode, film: !!s.film, clip: s.clip, lag: s.lag, agree: t.length === 1 && n.length === 1 && t[0] === s.index && n[0] === s.index, y: Math.round(scrollY), ih: innerHeight, iw: innerWidth,
        page: [...document.querySelectorAll('[data-page]')].filter(e => e.offsetParent).map(e => e.dataset.page).join(','), hash: location.hash, seqs: s.seqs.filter(q => q[1] === 2).length }; });
    const rest = async () => { let ly = -1, same = 0; for (let i = 0; i < 160 && same < 3; i++) { await sleep(110); const s = await f.evaluate(() => ({ y: Math.round(scrollY), lag: window.__MT.state().lag, mv: document.getElementById('reise').classList.contains('mt-moving') })); same = (s.y === ly && !(s.lag > 0.003)) ? same + 1 : 0; ly = s.y; } };
    /* Wischen bzw. Rad über dem Rahmen (Koordinaten der Aussenseite) */
    const swipe = async (dy, ms) => { if (!touch) { const n = Math.max(1, Math.round(Math.abs(dy) / 60)); await p.mouse.move(w / 2, BAR + (h - BAR) / 2); for (let i = 0; i < n; i++) { await p.mouse.wheel(0, dy / n); await sleep(ms / n); } return; }
      const X = Math.round(w * 0.62), y0 = dy > 0 ? h - 150 : BAR + 150, span = Math.min(Math.abs(dy), h - BAR - 300), reps = Math.ceil(Math.abs(dy) / span);
      for (let r = 0; r < reps; r++) { const d = Math.min(span, Math.abs(dy) - r * span) * Math.sign(dy), n = Math.max(6, Math.round(ms / reps / 16.7));
        await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X, y: y0 }] });
        for (let i = 1; i <= n; i++) { const t = Date.now(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X, y: y0 - d * i / n }] }); await sleep(Math.max(0, 16.7 - (Date.now() - t))); }
        await sleep(80); await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(60); } };
    const tap = async sel => { const e = f.locator(sel).first(); if (touch) await e.tap(); else await e.click(); };

    /* 1 · Start */
    const s0 = await st(); const store = await f.evaluate(() => { try { localStorage.setItem('ir-probe', '1'); localStorage.removeItem('ir-probe'); return 'frei'; } catch (e) { return 'gesperrt'; } });
    say('Seite läuft im Rahmen', s0.mode === 'scroll' && s0.key === 'aussen' && s0.agree && s0.ih === h - BAR, `Rahmen ${s0.iw}×${s0.ih}, Darstellung ${s0.mode}, Station ${s0.key}, Speicher ${store}`);
    /* 2 · langsam in den ersten Übergang, stoppen, zurück */
    const unit = await f.evaluate(() => { const r = document.querySelector('#reise .mt-pin').getBoundingClientRect(); return Math.round(r.height); });
    await sleep(seqOk ? 2500 : 600); await swipe(Math.round(unit * 0.75), 2200); await sleep(700); const s1 = await st();
    say('Finger bzw. Rad im Rahmen bewegt die Fahrt', s1.x > 0.4 && s1.x < 1.4 && s1.agree, `Lage ${s1.x} Stationslängen, Übergang ${s1.clip || '–'}, ${s1.film ? 'Film' : 'Standbild-Übergang'}, Rückstand ${Math.round((s1.lag || 0) * unit)} px`);
    say(seqOk ? 'Bildfolge läuft im Übergang' : 'Ohne Bildfolge trägt der Standbild-Übergang', seqOk ? s1.film && s1.seqs >= 1 : !s1.film && s1.seqs === 0, `Film ${s1.film}, geladene Bildfolgen (Teil 1) ${s1.seqs}`);
    await swipe(-Math.round(unit * 0.5), 1200); await sleep(600); const s2 = await st();
    say('Zurückwischen kehrt sofort um', s2.x < s1.x - 0.25 && s2.agree, `Lage ${s1.x} → ${s2.x}`);
    /* 3 · Stationsleiste: Bad, danach Garten */
    await tap('#reise .mt-nav button[data-go="5"]'); await sleep(150); await tap('#reise .mt-nav button[data-go="1"]'); await rest(); const s3 = await st();
    say('Stationsleiste: Bad, sofort danach Garten – Ziel ist Garten', s3.key === 'garten' && s3.agree, `Station ${s3.key}, Lage ${s3.x}`);
    /* 4 · «Tour überspringen» */
    await tap('#reise a.mt-skip'); await sleep(900); const k = await f.evaluate(() => { const hd = document.querySelector('header').getBoundingClientRect().bottom, e = document.querySelector('#leistungswelt h2'), r = e.getBoundingClientRect(); return { hash: location.hash, t: e.textContent.trim(), top: Math.round(r.top), hd: Math.round(hd), vh: innerHeight }; });
    say('«Tour überspringen» führt zu den Leistungen', k.hash === '#leistungswelt' && k.top >= k.hd - 2 && k.top < k.vh * 0.6, `«${k.t}» bei ${k.top} px (Kopf bis ${k.hd} px)`);
    /* 5 · Leistung öffnen und zurück */
    const link = await f.evaluate(() => { const a = [...document.querySelectorAll('#leistungswelt a[href="#hauswartung"]')].find(a => a.offsetParent); if (!a) return null; a.setAttribute('data-probe', '1'); a.scrollIntoView({ behavior: 'instant', block: 'center' }); return a.getAttribute('href'); });
    await sleep(700); const y5 = (await st()).y;
    if (link) { await tap('a[data-probe="1"]'); await sleep(800); const d = await st(); await f.evaluate(() => history.back()); await sleep(1100); const z = await st(); const fo = await f.evaluate(() => { const a = document.activeElement; return a && a.getAttribute ? (a.getAttribute('data-probe') === '1') : false; });
      say('Leistung öffnen und zurück: gleiche Stelle, Fokus auf dem Link', d.page !== 'start' && d.y < 5 && z.page === 'start' && Math.abs(z.y - y5) <= 3 && fo, `Seite ${d.page} (oben bei ${d.y} px) → zurück: ${z.page}, Lage ${z.y - y5 >= 0 ? '+' : ''}${z.y - y5} px, Fokus auf dem Link: ${fo}`); }
    else say('Leistung öffnen und zurück', false, 'kein sichtbarer Link zur Hauswartung gefunden');
    /* 6 · «Im Rundgang ansehen» beim Sanitärclip */
    await f.evaluate(() => { const e = document.querySelector('#einblicke figure[data-vid="sanitaer"]'); e.scrollIntoView({ behavior: 'instant', block: 'center' }); }); await sleep(900);
    await tap('#einblicke figure[data-vid="sanitaer"] a[data-mt-go]'); await rest(); const s6 = await st(); const fo6 = await f.evaluate(() => { const a = document.activeElement; return !!(a && a.closest && a.closest('.mt-nav')); });
    say('«Im Rundgang ansehen» öffnet Bad 06', s6.key === 'bad' && s6.agree && fo6, `Station ${s6.key}, Fokus auf dem Stationsknopf: ${fo6}`);
    /* 7 · Offertanfrage: leer senden */
    await f.evaluate(() => { location.hash = '#offerte'; }); await sleep(900); const before = await st();
    await f.evaluate(() => { const b = document.querySelector('[data-page="offerte"] form button[type="submit"]'); b.scrollIntoView({ behavior: 'instant', block: 'center' }); }); await sleep(400);
    await tap('[data-page="offerte"] form button[type="submit"]'); await sleep(900);
    const fm = await f.evaluate(() => ({ alive: !!window.__MT, errs: document.querySelectorAll('[data-page="offerte"] [aria-invalid="true"]').length, focus: document.activeElement ? (document.activeElement.id || document.activeElement.tagName) : '', page: [...document.querySelectorAll('[data-page]')].filter(e => e.offsetParent).map(e => e.dataset.page).join(',') })).catch(e => ({ alive: false, errs: 0, focus: String(e).slice(0, 60), page: '?' }));
    say('Formular im Rahmen: leer senden zeigt Meldungen, die Seite bleibt', before.page === 'offerte' && fm.alive && fm.errs >= 1 && fm.page === 'offerte', `markierte Felder ${fm.errs}, Fokus ${fm.focus}, Seite ${fm.page}`);
    say('Keine Skriptfehler', errs.length === 0, errs.slice(0, 4).join(' / ') || 'sauber');
    console.log(`== ${w}×${h} · Rahmen ${name}${w < 700 ? ' · CPU 4×' : ''}`); out.forEach(l => console.log(l)); await c.close(); await b.close(); }
  srv.close(); outer.close(); console.log(FAILS ? `\n${FAILS} Prüfung(en) nicht bestanden` : '\nalle Prüfungen bestanden'); process.exit(FAILS ? 1 : 0); })();
