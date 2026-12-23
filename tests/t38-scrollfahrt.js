// t38 – Scrollfahrt durchs Gebäude: Die Scrollposition steuert Bild, Bewegung, Station, Beschriftung und Navigation.
// Prüft die tatsächlich ausgelieferten Medien (dist/site über HTTP) in Chromium: Desktop, Handy-Emulation mit Touch-Gesten,
// «Bewegung reduzieren», Grössenwechsel, langsames Netz, ausgefallene Mediendatei, Sprünge, Rückkehr von einer Leistungsseite.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(__dirname, '..'), SITE = path.join(ROOT, process.env.IR_SITE || 'dist/site');
const RISE = JSON.parse(fs.readFileSync(path.join(ROOT, 'rise.json'), 'utf8'));
const log = []; const ok = (c, m) => log.push((c ? 'PASS ' : 'FAIL ') + m);
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; fs.readFile(path.join(SITE, p), (e, b) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'Content-Type': MIME[path.extname(p)] || 'application/octet-stream' }); r.end(b); }); });
const KEYS = RISE.tour.media.scenes.map(s => s.key);
const st = p => p.evaluate(() => window.__MT.state());
const prep = p => p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); const d = document.querySelector('.demo'); if (d) d.remove(); window.__MT.layout(); scrollTo({ top: 0, behavior: 'instant' }); });
/* sichtbarer Zustand der Bühne: Bilder mit Deckkraft, Transformation, ob geladen */
const view = p => p.evaluate(() => [...document.querySelectorAll('.mt-pic')].filter(e => getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > 0.01).map(e => { const i = e.querySelector('img'); return { k: e.dataset.k, o: +(+getComputedStyle(e).opacity).toFixed(3), t: e.style.transform, cp: e.style.clipPath, ok: i.complete && i.naturalWidth > 0 }; }));
const solid = v => v.filter(x => x.ok).reduce((a, x) => a + x.o, 0) >= 0.95;
const wheel = async (p, dy, n, ms) => { for (let i = 0; i < n; i++) { await p.mouse.wheel(0, dy); await p.waitForTimeout(ms || 16); } };
const settle = async p => { for (let i = 0; i < 60; i++) { const y = await p.evaluate(() => scrollY); await p.waitForTimeout(160); if (await p.evaluate(y0 => Math.abs(scrollY - y0) < 1 && !(window.__MT.state().lag > 0.0005), y)) return; } };   /* Seite steht und das Bild hat die Scrollposition eingeholt */
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const url = 'http://127.0.0.1:' + srv.address().port + '/';
  const b = await chromium.launch(); const errs = [];
  /* ================= Desktop ================= */
  let ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); let p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  const reqs = []; p.on('request', q => { if (/tour-media\//.test(q.url())) reqs.push(path.basename(q.url())); });
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(900);
  await prep(p); await p.waitForTimeout(250);
  const s0 = await st(p), v0 = await view(p);
  const first = await p.evaluate(() => { const r = document.getElementById('reise'), im = r.querySelector('.mt-pic.on img'), h1 = document.querySelectorAll('[data-page="start"] h1'); const vis = e => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.bottom <= innerHeight && b.width > 0; };
    return { first: document.querySelector('[data-page="start"]').firstElementChild === r, img: im.complete && im.naturalWidth, h1: h1.length, h1t: h1[0].textContent.replace(/­/g, '').replace(/\s+/g, ' ').trim(), enter: vis(r.querySelector('.mt-sc.on a[data-go]')), skip: vis(r.querySelector('.mt-skip')), skipT: r.querySelector('.mt-skip').textContent.trim(), skipH: r.querySelector('.mt-skip').getAttribute('href'), lazy: r.querySelectorAll('img[data-src]').length }; });
  ok(first.first && first.img === 1920 && s0.key === 'aussen' && s0.mode === 'scroll' && v0.length === 1 && v0[0].k === 'aussen', 'Start: Aussenansicht des Hauses sofort sichtbar, Scroll-Antrieb aktiv');
  ok(first.h1 === 1 && first.h1t === 'Ihre Liegenschaft. Unsere Verantwortung.' && first.enter && first.skip && /^Tour überspringen/.test(first.skipT) && first.skipH === '#leistungswelt', 'Hauptüberschrift, «Gebäude betreten» und «Tour überspringen» ohne Scrollen nutzbar');
  const rImg = reqs.filter(x => !/\.(mp4|webm|bin)$/.test(x)), rBin = reqs.filter(x => /\.bin$/.test(x));
  ok(rImg.length <= 3 && reqs[0] === 'aussen.webp' && first.lazy >= s0.frames - 3 && rBin.every(x => x === 'aussen-garten.d1.bin') && !reqs.some(x => /\.(mp4|webm)$/.test(x)), 'Laden: zuerst das Startbild, nur die zwei nächsten Bilder angefordert (' + rImg.join(', ') + '), übrige erst bei Bedarf; von den Bildfolgen vor dem Start höchstens Teil 1 des ersten Übergangs (' + rBin.join(', ') + '), kein Video');
  await prep(p); await p.mouse.move(700, 500); const foc0 = await p.evaluate(() => document.activeElement.tagName);
  /* 470 px scrollen: Bild bewegt sich */
  await wheel(p, 47, 10, 25); await settle(p);
  const a1 = await st(p), va = await view(p), sc1 = parseFloat((va[0].t.match(/scale\(([\d.]+)/) || [0, 1])[1]);
  ok(a1.x > 0.4 && va[0].k === 'aussen' && sc1 > 1.03, '470 px scrollen bewegt die Ansicht aufs Haus zu (Fortschritt ' + a1.x + ', Massstab ' + sc1 + ') – vorher blieb sie stehen');
  /* anhalten: Bild steht */
  const vs1 = JSON.stringify(await view(p)); await p.waitForTimeout(700); const vs2 = JSON.stringify(await view(p));
  ok(vs1 === vs2, 'beim Anhalten steht das Bild (keine weiterlaufende Bewegung)');
  /* ganze Fahrt vorwärts und rückwärts, Stationen in Reihenfolge, immer ein gültiges Bild */
  await p.evaluate(() => { window.__seq = []; window.__gap = 0; document.getElementById('reise').addEventListener('station-change', e => window.__seq.push(e.detail.station)); });
  const end = await p.evaluate(() => window.__MT.target(window.__MT.state().n - 1));
  let gaps = 0; const steps = Math.ceil((end + 200) / 90);
  for (let i = 0; i < steps; i++) { await p.mouse.wheel(0, 90); await p.waitForTimeout(18); if (i % 4 === 0 && !solid(await view(p))) gaps++; }
  await settle(p); const fw = await p.evaluate(() => window.__seq.slice()); const sEnd = await st(p);
  for (let i = 0; i < steps + 12; i++) { await p.mouse.wheel(0, -90); await p.waitForTimeout(18); if (i % 4 === 0 && !solid(await view(p))) gaps++; }
  await settle(p); const all = await p.evaluate(() => window.__seq.slice()), bw = all.slice(fw.length), sBack = await st(p);
  ok(fw.join('>') === KEYS.slice(1).join('>') && sEnd.key === KEYS[KEYS.length - 1], 'vorwärts: alle Stationen in Reihenfolge – ' + ['aussen'].concat(fw).join(' → '));
  ok(bw.join('>') === KEYS.slice(0, -1).reverse().join('>') && sBack.key === 'aussen' && sBack.x === 0, 'rückwärts: dieselbe Fahrt in umgekehrter Reihenfolge bis zur Aussenansicht');
  ok(gaps === 0, 'während der ganzen Fahrt war immer ein gültiges Bild deckend sichtbar (kein leerer Zwischenzustand)');
  ok(await p.evaluate(() => document.activeElement.tagName) === foc0, 'Scrollen verschiebt den Tastaturfokus nicht');
  /* gleiche Position = gleiches Bild (vorwärts wie rückwärts) */
  const yT = Math.round(end * 0.33);
  /* zur Ruhe gekommen: Bild hat die Position eingeholt, ein Film ist – wo vorhanden – mit dem Bild der Stelle eingeblendet */
  const calm = async () => { await settle(p); await p.waitForFunction(() => { const s = window.__MT.state(); return !s.still && (!s.clip || s.ferr === 0); }, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(450); };
  const shot = async () => { const s = await st(p); return JSON.stringify([await view(p), s.key, s.clip, s.film && s.clip ? s.film : null]); };
  await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), yT); await calm(); const d1 = await shot();
  await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), end); await p.waitForTimeout(250); await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), yT); await calm(); const d2 = await shot();
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(250); await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), yT); await calm(); const d3 = await shot();
  ok(d1 === d2 && d1 === d3, 'gleiche Scrollposition ergibt exakt dasselbe Bild (Standbilder, Station, Filmbild), egal ob von vorn oder von hinten angefahren – ' + d1.slice(-60));
  /* durch die Tür: Eingang → Zwischenbild «offene Tür» → Halle */
  const tx = await p.evaluate(() => { const F = [...document.querySelectorAll('.mt-pic')].map(e => e.dataset.k); return { F, i: F.indexOf('eingang-tuer') }; });
  ok(tx.i === tx.F.indexOf('eingang') + 1 && tx.F[tx.i + 1] === 'treppenhaus', 'Zwischenbild «offene Tür» liegt zwischen Eingang und Halle');
  const yE = await p.evaluate(() => window.__MT.target(2)), yH = await p.evaluate(() => window.__MT.target(3)); const door = [];
  for (let k = 0; k <= 16; k++) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), Math.round(yE + (yH - yE) * k / 16)); await p.waitForTimeout(90); const v = await view(p), s = await st(p); door.push({ c: s.clip, vt: s.film ? s.film[1] : -1, k: v.map(x => x.k).join('+'), s: s.key, sc: Math.max(...v.map(x => parseFloat((x.t.match(/scale\(([\d.]+)/) || [0, 1])[1]))), solid: solid(v) }); }
  const dk = door.map(x => x.k), flips = door.map(x => x.s).filter((x, i, a) => i === 0 || a[i - 1] !== x);
  const dc = door.filter(x => x.c);   /* mit Übergangsfilm: die Bildfolge fährt durch die Tür; ohne: Bildbewegung mit Zwischenbild */
  if (dc.length) ok(dk[0] === 'eingang' && dk[16] === 'treppenhaus' && door.every(x => x.solid) && dc.length >= 6 && dc[dc.length - 1].vt > dc[0].vt + 60 && dc.every((x, i) => !i || x.vt >= dc[i - 1].vt), 'Türmoment: Der Übergangsfilm fährt als Bildfolge über die Scrollposition durch die Tür in die Halle (' + dc.length + ' Stichproben im Film, Bild ' + dc[0].vt + ' → ' + dc[dc.length - 1].vt + ', nie rückwärts), darunter immer ein deckendes Standbild');
  else ok(dk.includes('eingang+eingang-tuer') && dk.includes('eingang-tuer+treppenhaus') && dk[0] === 'eingang' && dk[16] === 'treppenhaus' && door.every(x => x.solid) && Math.max(...door.map(x => x.sc)) > 1.6, 'Türmoment: Kamera fährt sichtbar auf die Tür zu (Massstab bis ' + Math.max(...door.map(x => x.sc)).toFixed(2) + '), durch die offene Tür in die Halle');
  ok(flips.join('>') === 'eingang>treppenhaus', 'Beschriftung wechselt in der Tür genau einmal von «Eingang» zur Halle');
  /* Pause mitten in der Tür und sofortiger Richtungswechsel */
  /* Ruhe = Seite steht UND der Film ist eingeblendet (calm): Nach einem Sprung mitten in den Übergang zeigt die Fahrt zuerst das
     Standbild und blendet das passende Filmbild weich ein, sobald es dekodiert ist. Ohne diese Wartebedingung verglich die Prüfung
     je nach Rechenlast einmal das Standbild (scale 1.336) mit dem Zustand unter dem Film (scale 1.04). */
  const yM = Math.round(yE + (yH - yE) * 0.3); await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), yM); await calm(); const m1 = JSON.stringify(await view(p)); await p.waitForTimeout(600);
  const m2 = JSON.stringify(await view(p)); await wheel(p, 60, 5, 12); await wheel(p, -60, 5, 12); await settle(p); await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), yM); await calm();
  ok(m1 === m2 && m1 === JSON.stringify(await view(p)) && (await st(p)).moving, 'Pause in der Tür: Bild bleibt stehen; nach schnellem Richtungswechsel wieder exakt derselbe Zustand');
  /* Stationsleiste, Knöpfe, Tastatur – alles über dieselbe Scrollposition */
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(200);
  const yHalle = await p.evaluate(() => window.__MT.target(3)); await p.click('.mt-sc.on a[data-go="3"]'); await p.waitForFunction(y => Math.abs(scrollY - y) < 2, yHalle, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(600);
  const g1 = await st(p), yNow = await p.evaluate(() => Math.round(scrollY));
  ok(g1.key === 'treppenhaus' && Math.abs(yNow - yHalle) < 4, '«Gebäude betreten» fährt (per Scroll, als ruhige Gleitfahrt) durch die Tür in die Eingangshalle');
  await p.click('.mt-nav button[data-go="5"]'); await p.waitForFunction(() => window.__MT.state().key === 'bad' && !window.__MT.state().moving, null, { timeout: 15000 }).catch(() => {}); await settle(p);
  const n1 = await p.evaluate(() => ({ s: window.__MT.state(), cur: document.querySelector('.mt-nav button.on').textContent.replace(/­/g, ''), ac: document.querySelector('.mt-nav button[aria-current]').dataset.go, pic: [...document.querySelectorAll('.mt-pic')].filter(e => +getComputedStyle(e).opacity > .9).map(e => e.dataset.k).join(), txt: document.querySelector('.mt-sc.on').dataset.k, foc: document.activeElement.dataset.go }));
  ok(n1.s.key === 'bad' && n1.cur === 'Bad' && n1.ac === '5' && n1.pic === 'bad' && n1.txt === 'bad' && n1.foc === '5', 'Sprung zu «Bad»: Bild, Beschriftung und aktive Station stimmen überein, Fokus bleibt auf dem Knopf');
  await p.keyboard.press('ArrowLeft'); await p.waitForFunction(() => window.__MT.state().key === 'wohnung' && !window.__MT.state().moving, null, { timeout: 15000 }).catch(() => {}); await settle(p);
  const kb = (await st(p)).key; await p.click('.mt-stepb[data-step="1"]'); await p.waitForFunction(() => window.__MT.state().key === 'bad' && !window.__MT.state().moving, null, { timeout: 15000 }).catch(() => {}); await settle(p);
  ok(kb === 'wohnung' && (await st(p)).key === 'bad', 'Pfeiltaste in der Stationsleiste und «Weiter» wechseln die Station');
  /* Leistungsname, Satz und Link je Station; Hotspots frei von Text und Navigation */
  const want = { aussen: ['Professionelle Liegenschaftsbetreuung'], garten: ['Gartenunterhalt', 'gartenunterhalt'], eingang: ['Hauswartung', 'hauswartung'], treppenhaus: ['Hauswartung · Treppenhaus', 'hauswartung'], wohnung: ['Wohnung', '#aufbereitung', '#renovation'], bad: ['Sanitärarbeiten', 'sanitaer'], technik: ['Technischer Gebäudeunterhalt & Facility Management', 'technik'], abschluss: ['Bewertung & Vermittlung', 'verkauf'] };
  const svc = new Set(RISE.services.map(s => s.key)); const bad = [], hsb = [];
  for (const [w, h] of [[1440, 900], [1280, 720]]) {
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(250);
    for (let i = 0; i < KEYS.length; i++) {
      await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForFunction(() => { const im = [...document.querySelectorAll('.mt-pic')].find(e => +getComputedStyle(e).opacity > .9); return im && im.querySelector('img').complete; }, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(320);
      const r = await p.evaluate(() => { const sc = document.querySelector('.mt-sc.on'), stg = document.querySelector('.mt-stage').getBoundingClientRect(); const hit = (a, r) => a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top;
        const tx = [...sc.children].map(e => e.getBoundingClientRect()).filter(r => r.width), nav = document.querySelector('.mt-nav ol').getBoundingClientRect(), stp = document.querySelector('.mt-steps').getBoundingClientRect(), tag = { left: -9, right: -9, top: -9, bottom: -9, width: 0, height: 0 } /* seit 21.12.2026 kein Schildchen auf der Bühne */;
        const hs = [...document.querySelectorAll('.mt-hot.on')].map(e => { const r = e.getBoundingClientRect(), el = document.elementFromPoint(r.left + 22, r.top + 22); return { l: e.textContent.trim(), in: r.left >= stg.left && r.right <= stg.right && r.top >= stg.top && r.bottom <= stg.bottom, free: !tx.some(t => hit(r, t)) && !hit(r, nav) && !hit(r, stp) && !hit(r, tag), top: el === e || e.contains(el), href: e.getAttribute('href'), pre: e.dataset.pre || '' }; });
        const fit = [...sc.children].every(e => { const b = e.getBoundingClientRect(); return b.top >= stg.top - 1 && b.bottom <= stg.bottom + 1; });
        return { k: sc.dataset.k, kicker: sc.querySelector('.mt-k').textContent.replace(/­/g, '').trim(), d: sc.querySelector('.mt-d').textContent.trim().length, links: [...sc.querySelectorAll('.mt-acts a')].map(a => [a.textContent.replace(/­/g, '').trim(), a.getAttribute('href'), a.dataset.pre || '', a.dataset.go || '']), hs, fit, hid: document.querySelectorAll('.mt-sc[inert]').length }; });
      const wk = want[r.k]; const lk = r.links.map(l => l[1] + '|' + l[2]).join(' ');
      if (r.kicker !== wk[0] || r.d < 20 || r.links.length < 1 || !wk.slice(1).every(x => lk.includes(x)) || !r.fit || r.hid !== KEYS.length - 1) bad.push(w + ':' + r.k + ' ' + JSON.stringify([r.kicker, r.d, lk, r.fit, r.hid]));
      r.links.forEach(l => { if (l[2] && !svc.has(l[2])) bad.push(r.k + ' unbekannte Leistung ' + l[2]); if (l[1].startsWith('#') && !['#offerte', '#reise', '#verwaltungen', '#leistungswelt'].includes(l[1]) && !svc.has(l[1].slice(1))) bad.push(r.k + ' Ziel ' + l[1]); });
      r.hs.filter(x => !x.in || !x.free || !x.top).forEach(x => hsb.push(w + ':' + r.k + ':' + x.l + (x.in ? '' : ' ausserhalb') + (x.free ? '' : ' überdeckt') + (x.top ? '' : ' nicht klickbar')));
      if (!r.hs.length) hsb.push(w + ':' + r.k + ' ohne Hotspot');
    }
  }
  ok(bad.length === 0, 'jede Station (1440×900 und 1280×720): eindeutiger Leistungsname, kurzer Satz, passende Links, Beschriftung vollständig im Bild' + (bad.length ? ' – ' + bad.slice(0, 4).join('; ') : ''));
  ok(hsb.length === 0, 'Punkte im Bild: in jeder Station vorhanden, klickbar, ohne Überschneidung mit Text, Navigation und Schildchen' + (hsb.length ? ' – ' + hsb.slice(0, 6).join('; ') : ''));
  const allSvc = await p.evaluate(() => { const r = document.getElementById('reise'); return [...new Set([...r.querySelectorAll('a[data-pre]')].map(a => a.dataset.pre).concat([...r.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1))))]; });
  ok(RISE.services.every(s => allSvc.includes(s.key)), 'alle acht Leistungen sind aus der Fahrt erreichbar (Anfrage oder Leistungsseite)');
  /* Anfrage mit Vorauswahl, Rückkehr von der Leistungsseite */
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(200);
  await p.evaluate(() => window.__MT.go(5, { instant: true })); await p.waitForTimeout(300);
  const ev = []; await p.exposeFunction('__rq', d => ev.push(d)); await p.evaluate(() => document.getElementById('reise').addEventListener('request-quote', e => window.__rq(e.detail)));
  await p.click('.mt-sc.on .mt-acts a[data-pre="sanitaer"]'); await p.waitForTimeout(700);
  const f = await p.evaluate(() => ({ h: location.hash, v: (document.querySelector('#formRoot input[name="leistung"]:checked') || {}).value }));
  ok(f.h === '#offerte' && f.v === 'sanitaer' && ev.length === 1 && ev[0].service === 'sanitaer' && ev[0].station === 'bad' && ev[0].source === 'tour', 'Station «Bad»: Anfrage öffnet das Formular mit Vorauswahl «Sanitärarbeiten», Ereignis request-quote');
  await p.goBack(); await p.waitForTimeout(900); await p.evaluate(() => window.__MT.go(4, { instant: true })); await p.waitForTimeout(300);
  await p.click('.mt-sc.on .mt-acts a[href="#aufbereitung"]'); await p.waitForTimeout(700); const onSvc = await p.evaluate(() => location.hash + '|' + !document.querySelector('[data-page="leistung"]').hidden);
  await p.goBack(); await p.waitForTimeout(1000); await p.mouse.move(700, 500); await wheel(p, 50, 4, 20); await settle(p);
  const rb = await p.evaluate(() => { const s = window.__MT.state(), on = [...document.querySelectorAll('.mt-pic')].filter(e => +getComputedStyle(e).opacity > .5).map(e => e.dataset.st); return { vis: !document.querySelector('[data-page="start"]').hidden, key: s.key, txt: document.querySelector('.mt-sc.on').dataset.k, nav: document.querySelector('.mt-nav button.on').dataset.go, idx: s.index, on, h: document.getElementById('reise').offsetHeight > innerHeight * 3 }; });
  ok(onSvc === '#aufbereitung|true' && rb.vis && rb.h && rb.key === rb.txt && +rb.nav === rb.idx && rb.on.includes(String(rb.idx)), 'zurück von der Leistungsseite: Fahrt läuft weiter, Bild, Beschriftung und Station stimmen (' + rb.key + ')');
  /* Ende der Fahrt: Übergang in normales Scrollen, «Tour überspringen» */
  await p.evaluate(() => window.__MT.go(window.__MT.state().n - 1, { instant: true })); await p.waitForTimeout(200); await wheel(p, 120, 22, 16); await settle(p);
  const aft = await p.evaluate(() => { const l = document.getElementById('leistungswelt').getBoundingClientRect(), pin = document.querySelector('.mt-pin').getBoundingClientRect(); return { l: l.top, pin: pin.bottom, key: window.__MT.state().key }; });
  ok(aft.l < 900 && aft.pin < 900 && aft.key === KEYS[KEYS.length - 1], 'nach der letzten Station scrollt die Seite normal weiter in die Leistungsübersicht');
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(250); await p.click('.mt-skip'); await p.waitForFunction(() => { const r = document.getElementById('leistungswelt').getBoundingClientRect(); return r.top > -2 && r.top < innerHeight * 0.5; }, null, { timeout: 20000 }).catch(() => {}); await p.waitForTimeout(400);
  ok(await p.evaluate(() => { const r = document.getElementById('leistungswelt').getBoundingClientRect(); return r.top > -2 && r.top < innerHeight * 0.5; }), '«Tour überspringen» führt direkt zur Leistungsübersicht');
  /* Grössenwechsel während der Fahrt */
  await p.evaluate(() => window.__MT.go(3, { instant: true })); await p.waitForTimeout(250); await p.setViewportSize({ width: 900, height: 700 }); await p.waitForTimeout(400); const rz1 = await st(p);
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(400); const rz2 = await p.evaluate(() => ({ s: window.__MT.state(), ov: document.documentElement.scrollWidth - innerWidth, h: document.getElementById('reise').offsetHeight, pin: document.querySelector('.mt-pin').offsetHeight }));
  ok(rz1.mode === 'scroll' && rz2.s.mode === 'scroll' && rz2.ov <= 0 && Math.abs(rz2.h - (rz2.pin + rz2.s.length * rz2.pin)) < 3 && solid(await view(p)), 'Wechsel der Fenstergrösse: Länge der Fahrt wird neu berechnet, Bild bleibt gültig, kein Überlauf');
  ok(errs.length === 0, 'Desktop: keine JS-Fehler ' + errs.join(' | '));
  await ctx.close();
  /* ================= Handy (Emulation, Touch-Gesten) ================= */
  for (const [w, h] of [[390, 844], [360, 640]]) {
    ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(700); await prep(p); await p.waitForTimeout(200);
    const m0 = await p.evaluate(() => { const pin = document.querySelector('.mt-pin').getBoundingClientRect(), stg = document.querySelector('.mt-stage').getBoundingClientRect(), bar = document.querySelector('.mbar'), bt = bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().top : innerHeight;
      const bs = [...document.querySelectorAll('.mt-sc.on .mt-acts a, .mt-skip, .mt-stepb')].map(a => a.getBoundingClientRect()); const im = document.querySelector('.mt-pic.on img');
      return { fit: pin.bottom <= bt + 1, stage: Math.round(stg.height), share: stg.height / pin.height, vis: bs.every(r => r.top >= 0 && r.bottom <= bt + 1 && r.height >= 43.5), ov: document.documentElement.scrollWidth - innerWidth, src: im.currentSrc.split('/').pop(), mode: window.__MT.state().mode }; });
    ok(m0.mode === 'scroll' && m0.vis && m0.ov <= 0 && m0.stage >= 150 && /hoch/.test(m0.src), w + '×' + h + ': Bild (' + m0.stage + ' px, Hochformat-Datei) und alle Knöpfe inkl. «Tour überspringen» über der Kontaktleiste sichtbar, kein Überlauf');
    const cdp = await ctx.newCDPSession(p); const seq = [];
    /* echte Touch-Ereignisse (Finger zieht über Bild und Text) */
    const swipe = async dy => { const y0 = dy < 0 ? Math.round(h * 0.7) : Math.round(h * 0.3); await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: w / 2, y: y0 }] }); for (let i = 1; i <= 8; i++) { await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: w / 2, y: y0 + dy * i / 8 }] }); await p.waitForTimeout(10); } await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await p.waitForTimeout(40); }; await p.exposeFunction('__sq', k => seq.push(k)); await p.evaluate(() => document.getElementById('reise').addEventListener('station-change', e => window.__sq(e.detail.station)));
    const total = await p.evaluate(() => window.__MT.target(window.__MT.state().n - 1) + 60); let gaps = 0;
    for (let k = 0; k < 400 && (await p.evaluate(() => scrollY)) < total; k++) { await swipe(-Math.round(h * 0.36)); if (!solid(await view(p))) gaps++; }
    await settle(p); const mE = await st(p), fwm = seq.slice();
    for (let k = 0; k < 400 && (await p.evaluate(() => scrollY)) > 0; k++) { await swipe(Math.round(h * 0.36)); if (!solid(await view(p))) gaps++; }
    await settle(p); const mB = await st(p);
    ok(fwm.join('>') === KEYS.slice(1).join('>') && mE.key === KEYS[KEYS.length - 1] && seq.slice(fwm.length).join('>') === KEYS.slice(0, -1).reverse().join('>') && mB.key === 'aussen' && gaps === 0, w + '×' + h + ': Wischen fährt durch alle Stationen und zurück, immer ein gültiges Bild');
    if (w === 390) {
      const hb = [];
      for (let i = 0; i < KEYS.length; i++) { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(380);
        const r = await p.evaluate(() => { const stg = document.querySelector('.mt-stage').getBoundingClientRect(), tag = { left: -9, right: -9, top: -9, bottom: -9, width: 0, height: 0 } /* seit 21.12.2026 kein Schildchen auf der Bühne */, bar = document.querySelector('.mbar').getBoundingClientRect(); const hit = (a, r) => a.left < r.right && a.right > r.left && a.top < r.bottom && a.bottom > r.top;
          const hs = [...document.querySelectorAll('.mt-hot.on')].map(e => e.getBoundingClientRect()); const sc = document.querySelector('.mt-sc.on'); const last = [...sc.querySelectorAll('.mt-acts a')].pop().getBoundingClientRect();
          return { k: sc.dataset.k, hs: hs.length > 0 && hs.every(r => r.left >= stg.left && r.right <= stg.right && r.top >= stg.top && r.bottom <= stg.bottom && r.width >= 44 && r.height >= 44 && !hit(r, tag)) && hs.every((r, i) => hs.every((q, j) => i === j || !hit(r, q))), cta: last.bottom <= bar.top + 1, ov: document.documentElement.scrollWidth - innerWidth }; });
        if (!r.hs || !r.cta || r.ov > 0) hb.push(r.k + JSON.stringify(r)); }
      ok(hb.length === 0, '390 px: in jeder Station Punkte im Bild (mind. 44 px, ohne Überschneidung) und Links über der Kontaktleiste' + (hb.length ? ' – ' + hb.slice(0, 3).join('; ') : ''));
      /* Drehung ins Querformat: ruhige Darstellung, zurück: Scroll-Antrieb */
      await p.setViewportSize({ width: 844, height: 390 }); await p.waitForTimeout(450); const ls = await p.evaluate(() => ({ m: window.__MT.state().mode, ov: document.documentElement.scrollWidth - innerWidth, h: document.getElementById('reise').offsetHeight }));
      await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(450); const pt = await st(p);
      ok(ls.m === 'static' && ls.ov <= 0 && ls.h < 1200 && pt.mode === 'scroll', 'Drehung: im niedrigen Querformat ruhige Darstellung mit normalem Scrollen, im Hochformat wieder Scrollfahrt');
    }
    await ctx.close();
  }
  /* ================= Bewegung reduzieren ================= */
  ctx = await b.newContext({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(600); await prep(p);
  const r0 = await p.evaluate(() => ({ s: window.__MT.state(), h: document.getElementById('reise').offsetHeight, pin: document.querySelector('.mt-pin').offsetHeight }));
  const got = []; for (let i = 0; i < KEYS.length; i++) { await p.click('.mt-nav button[data-go="' + i + '"]'); await p.waitForFunction(k => { const e = [...document.querySelectorAll('.mt-pic')].find(x => x.dataset.k === k); return e && +getComputedStyle(e).opacity > .95; }, KEYS[i], { timeout: 6000 }).catch(() => {}); await p.waitForTimeout(120); const v = await view(p); got.push((await st(p)).key + ':' + v.map(x => x.k + (/(scale\(1(\.0+)?\)|none)/.test(x.t) ? '' : '!')).join('+') + ':' + await p.evaluate(() => document.querySelectorAll('.mt-sc.on .mt-acts a').length > 0)); }
  ok(r0.s.mode === 'static' && Math.abs(r0.h - r0.pin) < 3 && got.join(' ') === KEYS.map(k => k + ':' + k + ':true').join(' '), 'Bewegung reduzieren: keine Scrollfahrt, alle acht Stationen per Knopf ohne Bewegung erreichbar, Links vorhanden');
  await ctx.close();
  /* ================= ausgefallene Mediendatei ================= */
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/tour-media\/treppenhaus(-hoch)?\.webp/, r => r.abort()); await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(700); await prep(p); await p.mouse.move(700, 500);
  const e2 = await p.evaluate(() => window.__MT.target(window.__MT.state().n - 1)); let g2 = 0; const seen = new Set();
  for (let y = 0; y < e2 + 200; y += 110) { await p.mouse.wheel(0, 110); await p.waitForTimeout(20); const v = await view(p); if (!v.some(x => x.ok && x.o >= 0.5)) g2++; seen.add((await st(p)).key); }
  await settle(p); const lnk = await p.evaluate(() => { window.__MT.go(3, { instant: true }); return new Promise(r => setTimeout(() => r({ k: window.__MT.state().key, a: document.querySelectorAll('.mt-sc.on .mt-acts a').length, skip: !!document.querySelector('.mt-skip') }), 300)); });
  ok(seen.size === KEYS.length && g2 === 0 && lnk.k === 'treppenhaus' && lnk.a >= 1 && lnk.skip, 'ausgefallenes Bild (Halle): Fahrt läuft durch alle Stationen, Beschriftung und Links der betroffenen Station bleiben nutzbar');
  await ctx.close();
  /* ================= langsames Netz: schnelle Sprünge, Zustand passt zur Position ================= */
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/tour-media\/(?!aussen)/, async r => { await new Promise(x => setTimeout(x, 900)); r.continue(); });
  await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(500); await prep(p);
  const y6 = await p.evaluate(() => window.__MT.target(6)); await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y6); await p.waitForTimeout(120); const early = await p.evaluate(() => ({ k: window.__MT.state().key, txt: document.querySelector('.mt-sc.on').dataset.k, skip: document.querySelector('.mt-skip').getBoundingClientRect().height > 0 }));
  await p.evaluate(() => scrollTo({ top: window.__MT.target(1), behavior: 'instant' })); await p.waitForTimeout(100); await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y6);
  await p.waitForFunction(() => { const e = [...document.querySelectorAll('.mt-pic')].find(x => x.dataset.k === 'technik'); return e && e.querySelector('img').complete && e.querySelector('img').naturalWidth > 0 && +getComputedStyle(e).opacity > .95; }, null, { timeout: 10000 }).catch(() => {});
  const late = await p.evaluate(() => ({ k: window.__MT.state().key, on: [...document.querySelectorAll('.mt-pic')].filter(e => +getComputedStyle(e).opacity > .9).map(e => e.dataset.k).join() }));
  ok(early.k === 'technik' && early.txt === 'technik' && early.skip && late.k === 'technik' && late.on === 'technik', 'langsames Netz: Beschriftung folgt sofort der Position, verspätet eintreffende Bilder erscheinen an der aktuellen Stelle (kein veralteter Zustand)');
  await ctx.close();
  /* ================= Befunde der unabhängigen Abnahme (03.12.2026) als feste Prüfpunkte ================= */
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(700); await prep(p); await p.mouse.move(700, 500);
  /* A4: Beschriftung passt zum überwiegenden Bild – über die ganze Fahrt */
  const eA = await p.evaluate(() => window.__MT.target(window.__MT.state().n - 1)); const lead = [];
  for (let y = 0; y <= eA; y += 60) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(45);
    const r = await p.evaluate(() => { const ps = [...document.querySelectorAll('.mt-pic')].filter(e => getComputedStyle(e).visibility === 'visible').map(e => ({ st: +e.dataset.st, br: e.hasAttribute('data-bridge'), o: +getComputedStyle(e).opacity, z: +e.style.zIndex })).sort((a, b) => (b.o - a.o) || (b.z - a.z)); return { i: window.__MT.state().index, top: ps[0], txt: +[...document.querySelectorAll('.mt-sc')].findIndex(e => e.classList.contains('on')), nav: +document.querySelector('.mt-nav button.on').dataset.go }; });
    if (r.txt !== r.i || r.nav !== r.i) lead.push(y + ': Text/Leiste uneinig'); else if (!r.top.br && r.top.o > 0.75 && r.top.st !== r.i) lead.push(y + ': Bild Station ' + r.top.st + ' (' + r.top.o + '), Beschriftung ' + r.i); }
  ok(lead.length === 0, 'Beschriftung eilt dem Bild nirgends voraus (alle 60 px der Fahrt geprüft)' + (lead.length ? ' – ' + lead.slice(0, 4).join('; ') : ''));
  /* A10: kein dunkler Streifen unter der Bühne, sobald der Kopf kompakt ist; am Seitenanfang bleibt die Bedienzeile sichtbar */
  await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), Math.round(eA * 0.4)); await p.waitForTimeout(500);
  const strip = await p.evaluate(() => Math.round(innerHeight - document.querySelector('.mt-pin').getBoundingClientRect().bottom));
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(500);
  const topRow = await p.evaluate(() => Math.round(innerHeight - document.querySelector('.mt-skip').getBoundingClientRect().bottom));
  ok(Math.abs(strip) <= 1 && topRow >= 4, 'Bühne füllt die Fläche unter dem kompakten Kopf (Rest ' + strip + ' px); am Seitenanfang ist «Tour überspringen» im Bild (' + topRow + ' px über dem Rand)');
  /* A6: Fokus in der Beschriftung geht beim Scrollen nicht verloren */
  await p.focus('.mt-sc.on a[data-go="3"]'); await wheel(p, 120, 30, 14); await settle(p);
  const fa = await p.evaluate(() => ({ tag: document.activeElement.tagName, on: document.activeElement.classList.contains('on'), nav: !!document.activeElement.closest('.mt-nav'), key: window.__MT.state().index, go: +document.activeElement.dataset.go }));
  ok(fa.tag === 'BUTTON' && fa.nav && fa.go >= 1, 'Fokus lag auf «Gebäude betreten»: nach dem Scrollen liegt er sichtbar in der Stationsleiste, nicht im Leeren');
  /* A11/A12: drei schnelle «Weiter»; Pfeiltaste nimmt den Fokus mit */
  await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(300);
  await p.click('.mt-stepb[data-step="1"]'); await p.click('.mt-stepb[data-step="1"]'); await p.click('.mt-stepb[data-step="1"]');
  await p.waitForFunction(() => window.__MT.state().key === 'treppenhaus' && !window.__MT.state().moving, null, { timeout: 20000 }).catch(() => {}); await settle(p);
  const tri = (await st(p)).key; await p.focus('.mt-nav button.on'); await p.keyboard.press('ArrowDown'); await p.waitForFunction(() => window.__MT.state().key === 'wohnung' && !window.__MT.state().moving, null, { timeout: 15000 }).catch(() => {}); await settle(p);
  const ar = await p.evaluate(() => ({ k: window.__MT.state().key, f: document.activeElement.textContent.replace(/­/g, '') }));
  ok(tri === 'treppenhaus' && ar.k === 'wohnung' && ar.f === 'Wohnung', 'drei schnelle Klicks auf «Weiter» führen drei Stationen weiter; Pfeiltaste wechselt Station und Fokus gemeinsam');
  /* A7: Grössenwechsel behält die Station */
  await p.setViewportSize({ width: 1024, height: 700 }); await p.waitForTimeout(500); const z1 = (await st(p)).key;
  await p.setViewportSize({ width: 800, height: 600 }); await p.waitForTimeout(500); const z2 = (await st(p)).key;
  await p.setViewportSize({ width: 1200, height: 420 }); await p.waitForTimeout(500); const z3 = await p.evaluate(() => ({ k: window.__MT.state().key, m: window.__MT.state().mode, top: Math.round(document.getElementById('reise').getBoundingClientRect().top) }));
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(600); const z4 = await p.evaluate(() => ({ k: window.__MT.state().key, m: window.__MT.state().mode, in: document.querySelector('.mt-pin').getBoundingClientRect().top < 200 && document.querySelector('.mt-pin').getBoundingClientRect().bottom > 600 }));
  ok(z1 === 'wohnung' && z2 === 'wohnung' && z3.k === 'wohnung' && z3.m === 'static' && z3.top > -400 && z3.top < 300 && z4.k === 'wohnung' && z4.m === 'scroll' && z4.in, 'Grössenwechsel 1440 → 1024 → 800 → niedrig (ruhige Darstellung) → 1440: Station «Wohnung» bleibt, Rundgang bleibt im Bild');
  /* A9: Punkte im Bild auf grossem und kleinem Desktop frei von Leiste, Text und Schildchen */
  const cov = [];
  for (const [w, h] of [[1920, 1080], [1024, 600], [1366, 768]]) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(350);
    for (let i = 0; i < KEYS.length; i++) { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(330);
      const r = await p.evaluate(() => { const hit = (a, r) => a.left < r.right - 1 && a.right > r.left + 1 && a.top < r.bottom - 1 && a.bottom > r.top + 1; const stg = document.querySelector('.mt-stage').getBoundingClientRect();
        /* Hindernisse wie in fitHots(): Stationsleiste, die einzelnen Knöpfe der Bedienzeile, Textzeilen und Knöpfe der Beschriftung (beschriebene Fläche, nicht die Blockbreite) */
        const obs = [document.querySelector('.mt-nav ol').getBoundingClientRect(), ...[...document.querySelector('.mt-steps').children].map(e => e.getBoundingClientRect())];
        [...document.querySelector('.mt-sc.on').children].forEach(e => { if (e.classList.contains('mt-acts')) { [...e.children].forEach(c => obs.push(c.getBoundingClientRect())); return; } const rg = document.createRange(), tw = document.createTreeWalker(e, NodeFilter.SHOW_TEXT); let n; while ((n = tw.nextNode())) { if (!/\S/.test(n.nodeValue)) continue; rg.selectNodeContents(n); obs.push(...rg.getClientRects()); } });
        /* dazu: wirklich anklickbar – am Punkt und in der Mitte des Etiketts liegt nichts darüber */
        const free = e => { const pt = (x, y) => { const t = document.elementFromPoint(x, y); return !!t && (t === e || e.contains(t)); }; const d = e.querySelector('.mt-hot-d').getBoundingClientRect(), r = e.getBoundingClientRect(); return pt(d.left + d.width / 2, d.top + d.height / 2) && pt(r.left + r.width / 2, r.top + r.height / 2); };
        return [...document.querySelectorAll('.mt-hot.on:not(.off)')].map(e => { const r = e.getBoundingClientRect(); return { l: e.textContent.trim().slice(0, 18), bad: obs.filter(o => o.width > 0 && o.height > 0).some(o => hit(r, o)) || r.left < stg.left || r.right > stg.right || r.top < stg.top || r.bottom > stg.bottom || !free(e) }; }).filter(x => x.bad).map(x => x.l); });
      r.forEach(l => cov.push(w + ':' + KEYS[i] + ':' + l)); } }
  ok(cov.length === 0, 'Punkte im Bild bei 1920×1080, 1366×768 und 1024×600: nichts verdeckt, nichts ausserhalb' + (cov.length ? ' – ' + cov.slice(0, 5).join('; ') : ''));
  await p.setViewportSize({ width: 1440, height: 900 }); await p.waitForTimeout(300);
  /* A3: Browser-Zurück kehrt an dieselbe Stelle zurück (mehrfach, verschiedene Stationen und Wartezeiten) */
  const backs = [];
  for (const [i, wait] of [[5, 1200], [3, 2300], [2, 700], [6, 1700], [4, 1000], [5, 2500], [3, 400], [6, 1300]]) {
    await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(350); const y0 = await p.evaluate(() => Math.round(scrollY));
    await p.click('.mt-sc.on .mt-acts a:last-child'); await p.waitForTimeout(wait); const away = await p.evaluate(() => location.hash);
    await p.goBack(); await p.waitForTimeout(900); const r = await p.evaluate(() => ({ y: Math.round(scrollY), k: window.__MT.state().index, vis: !document.querySelector('[data-page="start"]').hidden }));
    if (!r.vis || r.k !== i || Math.abs(r.y - y0) > 6 || !away || away === '#reise') backs.push(KEYS[i] + ' nach ' + wait + ' ms: y ' + r.y + ' statt ' + y0 + ', Station ' + r.k + ' (' + away + ')'); }
  ok(backs.length === 0, 'Browser-Zurück von Leistungsseite/Formular: 8 von 8 Versuchen an derselben Stelle der Fahrt' + (backs.length ? ' – ' + backs.join('; ') : ''));
  await ctx.close();
  /* A1/A5: Bildausfall an drei Stellen – die Bühne ist nie leer */
  for (const name of ['bad', 'treppenhaus', 'eingang-tuer']) {
    ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
    await p.route(new RegExp('tour-media/' + name + '(-hoch)?\\.webp'), r => r.abort()); await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(600); await prep(p);
    const eB = await p.evaluate(() => window.__MT.target(window.__MT.state().n - 1)); let empty = 0, mism = 0, n = 0;
    for (let y = 0; y <= eB; y += 120) { await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), y); await p.waitForTimeout(140); const v = await view(p); n++; if (!solid(v)) empty++; if (v.some(x => !x.ok && x.o > 0.05)) mism++; }
    ok(empty === 0 && mism === 0, 'Bild «' + name + '» fällt aus: an ' + n + ' Stellen der Fahrt ist immer ein geladenes Bild deckend sichtbar (leer: ' + empty + ', kaputtes Bild sichtbar: ' + mism + ')');
    await ctx.close();
  }
  /* A5: verzögerte Bilder, Sprung ans Ende – nie eine leere Bühne */
  ctx = await b.newContext({ viewport: { width: 1440, height: 900 } }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.route(/tour-media\/(?!aussen)/, async r => { await new Promise(x => setTimeout(x, 1000)); r.continue(); });
  await p.goto(url, { waitUntil: 'domcontentloaded' }); await p.waitForTimeout(600); await prep(p); await p.click('.mt-nav button[data-go="6"]'); let emp = 0;
  for (let k = 0; k < 16; k++) { await p.waitForTimeout(160); if (!solid(await view(p))) emp++; }
  await p.waitForFunction(() => { const e = [...document.querySelectorAll('.mt-pic')].find(x => x.dataset.k === 'technik'); return e && +getComputedStyle(e).opacity > .95; }, null, { timeout: 12000 }).catch(() => {});
  ok(emp === 0 && (await view(p)).map(x => x.k).join() === 'technik', 'Bilder 1 s verzögert, Sprung zum Technikraum: bis das Bild da ist, bleibt ein gültiges stehen (16 Stichproben), danach stimmt es');
  await ctx.close();
  /* A2/A8: Handy – Stationsleiste scrollbar, aktive Station sichtbar, Punkte beschriftet */
  ctx = await b.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 2 }); p = await ctx.newPage(); p.on('pageerror', e => errs.push(e.message));
  await p.goto(url, { waitUntil: 'load' }); await p.waitForTimeout(700); await prep(p); await p.waitForTimeout(250);
  const nv = [];
  for (let i = 0; i < KEYS.length; i++) { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(350);
    const r = await p.evaluate(() => { const ol = document.querySelector('.mt-nav ol'), on = document.querySelector('.mt-nav button.on').getBoundingClientRect(), nav = document.querySelector('.mt-nav').getBoundingClientRect(); return { sw: ol.scrollWidth, cw: ol.clientWidth, vis: on.left >= -1 && on.right <= innerWidth + 1, navw: Math.round(nav.width), left: Math.round(nav.left) }; });
    if (!(r.sw > r.cw + 20) || !r.vis || r.navw > 392 || r.left < -1) nv.push(KEYS[i] + JSON.stringify(r)); }
  ok(nv.length === 0, 'Handy 390 px: Stationsleiste passt in die Breite, ist waagrecht scrollbar, die aktive Station ist an allen 8 Stationen sichtbar' + (nv.length ? ' – ' + nv.slice(0, 3).join('; ') : ''));
  await p.evaluate(() => { window.__MT.go(0, { instant: true }); }); await p.waitForTimeout(300);
  const chip = await p.evaluate(() => { const b = document.querySelector('.mt-nav button[data-go="7"]'); b.focus(); const r = b.getBoundingClientRect(); return { pin: document.querySelector('.mt-pin').scrollLeft, doc: document.documentElement.scrollLeft, vis: r.left >= -1 && r.right <= innerWidth + 1, h1: Math.round(document.querySelector('.mt-sc.on h1').getBoundingClientRect().left) }; });
  ok(chip.pin === 0 && chip.doc === 0 && chip.vis && chip.h1 >= 0, 'Fokus auf die letzte Station der Leiste: nur die Leiste scrollt, die Bühne verschiebt sich nicht');
  const lab = await p.evaluate(() => [...document.querySelectorAll('.mt-hot.on')].map(e => { const l = e.querySelector('.mt-hot-l').getBoundingClientRect(), r = e.getBoundingClientRect(); return { t: e.querySelector('.mt-hot-l').textContent.replace(/­/g, ''), w: Math.round(l.width), in: r.left >= 0 && r.right <= innerWidth }; }));
  ok(lab.length === 3 && lab.every(x => x.in) && lab.filter(x => x.w > 30).length >= 2 && (lab.find(x => /Immobilienpräsentation/.test(x.t)) || {}).w > 60, 'Handy: Punkte an der Aussenansicht sind beschriftet, «Immobilienpräsentation» ist lesbar (' + lab.map(x => x.t + ' ' + x.w + ' px').join(', ') + ')');
  const mstrip = await p.evaluate(async () => { scrollTo({ top: window.__MT.target(3), behavior: 'instant' }); await new Promise(r => setTimeout(r, 500)); return Math.round(document.querySelector('.mbar').getBoundingClientRect().top - document.querySelector('.mt-pin').getBoundingClientRect().bottom); });
  ok(Math.abs(mstrip) <= 2, 'Handy: Bühne reicht bis zur Kontaktleiste (Rest ' + mstrip + ' px)');
  await ctx.close();
  ok(errs.length === 0, 'keine JS-Fehler ' + errs.join(' | '));
  await b.close(); srv.close();
  console.log(log.join('\n')); const fl = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt38: ' + (log.length - fl) + '/' + log.length + ' bestanden'); if (fl) process.exitCode = 1;
})();
