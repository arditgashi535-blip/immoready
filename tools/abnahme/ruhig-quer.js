// Ruhige Darstellung der Fahrt: «Bewegung reduzieren» (alle Grössen) und niedrige Fenster (Handy quer, unter 430 px Höhe).
// Geprüft wird wie in der öffentlichen Fassung (ohne Hinweisband, schon vor dem Aufbau ausgeblendet) und zusätzlich mit Band
// (Vorschau): Liegt die Bedienzeile frei über der Kontaktleiste? Ist nichts abgeschnitten? Lassen sich alle Stationen ansteuern?
// Aufruf: node tools/abnahme/ruhig-quer.js [site]      Chromium (Simulation, kein echtes Gerät)
const L = require('./lib.js');
const SITE = process.argv[2] || 'dist/site';
const RUHIG = [[320, 568], [360, 640], [375, 553], [375, 667], [390, 664], [390, 844], [412, 915], [740, 500], [760, 580], [744, 1133], [768, 1024], [1024, 600], [1440, 900]];
const QUER = [[568, 320], [667, 375], [740, 360], [844, 390], [932, 420]];
const BAND = [[320, 568], [360, 560], [375, 553], [390, 600], [390, 664], [412, 915]];
const pad = i => String(i + 1).padStart(2, '0');
let fails = 0, checks = 0;
const say = (ok, t) => { checks++; if (!ok) fails++; console.log((ok ? '  ok   ' : '  FEHL ') + t); };

(async () => {
  const { srv, url } = await L.serve(SITE); const b = await L.chromium.launch();
  const open = async (w, h, o) => { o = o || {};
    const c = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: 1, isMobile: w < 1000, hasTouch: w < 1000, reducedMotion: o.reduce ? 'reduce' : 'no-preference' }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    /* ohne Band wie öffentlich: schon im Dokument ausgeblendet, nicht erst nach dem Laden entfernt (das kleine Skript im Abschnitt misst beim Aufbau) */
    if (!o.band) await p.route('**/*', async r => { if (r.request().resourceType() !== 'document') return r.continue(); const res = await r.fetch(); const body = (await res.text()).replace('</head>', '<style>.demo{display:none!important}</style></head>'); await r.fulfill({ response: res, body }); });
    await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
    return { c, p, errs }; };
  /* Lage der Bedienung: Unterkante der tiefsten Schaltfläche gegen Kontaktleiste bzw. Fensterrand und gegen die Bühne */
  const lage = p => p.evaluate(() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), s = window.__MT.state(), mb = q('.mbar'), bar = mb && getComputedStyle(mb).display !== 'none' && R(mb).height ? R(mb).top : innerHeight;
    const pin = R(q('.mt-pin')), ctl = [...document.querySelectorAll('.mt-stepb'), q('.mt-skip'), ...document.querySelectorAll('.mt-sc.on .mt-acts a')].filter(e => R(e).width > 0), lo = Math.max(...ctl.map(e => R(e).bottom));
    const t = q('.mt-sc.on .mt-t'), rt = t ? R(t) : null, nx = q('.mt').nextElementSibling;
    return { mode: s.mode, flow: s.flow, i: s.index, key: s.key, y: Math.round(scrollY), under: +(lo - bar).toFixed(1), cut: +(lo - pin.bottom).toFixed(1), stage: Math.round(R(q('.mt-stage')).height), pinH: Math.round(pin.height),
      title: t ? (t.textContent || '').replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim() : '', titleIn: !!rt && rt.top >= pin.top - 1 && rt.bottom <= pin.bottom + 1 && rt.width > 0, navOn: [...document.querySelectorAll('.mt-nav button')].findIndex(e => e.classList.contains('on')),
      sw: document.documentElement.scrollWidth, next: nx ? +(R(nx).top - pin.bottom).toFixed(1) : 0 }; });
  /* trifft ein Tippen in die Mitte wirklich das Element? (nach dem Hinscrollen – nichts liegt darüber, nichts ist abgeschnitten) */
  const frei = (p, sel, k) => p.evaluate(([sel, k]) => { const e = document.querySelectorAll(sel)[k || 0]; if (!e) return false; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h) || h.contains(e)) && r.width > 0 && r.height > 0; }, [sel, k]);
  const tip = async (p, sel, k) => { const l = p.locator(sel).nth(k || 0); await l.scrollIntoViewIfNeeded().catch(() => { }); await p.waitForTimeout(150); try { await (await p.evaluate(() => 'ontouchstart' in window) ? l.tap({ timeout: 5000 }) : l.click({ timeout: 5000 })); return true; } catch (e) { return false; } };

  console.log('== 1. «Bewegung reduzieren» (ruhige Darstellung), wie öffentlich ohne Hinweisband');
  for (const [w, h] of RUHIG) { const { c, p, errs } = await open(w, h, { reduce: true }); const a = await lage(p), n = await p.evaluate(() => window.__MT.state().n);
    say(a.mode === 'static' && a.y === 0 && a.under <= 0.5 && a.cut <= 2 && a.sw <= w + 1 && a.titleIn,
      `${w} × ${h}, Seitenanfang: ${a.flow ? 'freie' : 'ruhige'} Darstellung, Bedienung ${a.under <= 0.5 ? 'frei über ' + (w <= 760 ? 'der Kontaktleiste' : 'dem Fensterrand') + ' (' + (-a.under) + ' px Abstand)' : a.under + ' px VERDECKT'}, Bild ${a.stage} px${a.cut > 2 ? ', ' + a.cut + ' px abgeschnitten' : ''}`);
    const bad = []; let last = a;
    for (let i = 1; i < n; i++) { if (!await tip(p, '.mt-stepb', 1)) { bad.push('«Weiter» an Station ' + pad(i - 1) + ' nicht antippbar'); break; } await p.waitForTimeout(260); const s = await lage(p);
      if (s.i !== i || s.navOn !== i || !s.title || s.title === last.title) bad.push(`Station ${pad(i)}: Anzeige ${pad(s.i)}/Leiste ${pad(s.navOn)}/Titel «${s.title.slice(0, 20)}»`);
      if (!a.flow && (s.under > 0.5 || s.cut > 2)) bad.push(`Station ${pad(i)}: Bedienung ${s.under} px unter der Leiste`); last = s; }
    const back = await tip(p, '.mt-stepb', 0); await p.waitForTimeout(260); const z = await lage(p);
    say(!bad.length && back && z.i === n - 2, `${w} × ${h}: alle ${n} Stationen mit «Weiter» erreicht, Titel und Stationsleiste stimmen je Station, «Zurück» führt auf ${pad(z.i)} ${bad.slice(0, 3).join(' | ')}`);
    const sk = await frei(p, '.mt-skip') && await tip(p, '.mt-skip'); await p.waitForTimeout(500);
    const dest = await p.evaluate(() => { const t = document.getElementById('leistungswelt'), hd = document.querySelector('header').getBoundingClientRect().bottom; return t ? Math.round(t.getBoundingClientRect().top - hd) : 9999; });
    say(sk && dest > -60 && dest < 60, `${w} × ${h}: «Tour überspringen» erreichbar und führt zu den Leistungen (Abschnitt ${dest} px unter dem Kopf)`);
    if (errs.length) say(false, `${w} × ${h}: JS-Fehler ${errs.slice(0, 2).join(' | ')}`); await c.close(); }

  console.log('\n== 2. Niedrige Fenster (Handy quer, unter 430 px Höhe), wie öffentlich ohne Hinweisband');
  for (const [w, h] of QUER) { const { c, p, errs } = await open(w, h); const a = await lage(p);
    say(a.mode === 'static' && !a.flow && a.cut <= 0.5 && a.next >= -0.5 && a.sw <= w + 1 && a.pinH > h - 140,
      `${w} × ${h}: Bild oben (${a.stage} px), Beschriftung darunter – Bühne so hoch wie ihr Inhalt (${a.pinH} px), nichts abgeschnitten${a.cut > 0.5 ? ' (' + a.cut + ' px ABGESCHNITTEN)' : ''}, der nächste Abschnitt folgt danach`);
    const vis = { Stationsleiste: await frei(p, '.mt-nav button.on'), Titel: await frei(p, '.mt-sc.on .mt-t'), Knopf: await frei(p, '.mt-sc.on .mt-acts a'), 'Zurück/Weiter': await frei(p, '.mt-stepb', 1), 'Tour überspringen': await frei(p, '.mt-skip') };
    say(Object.values(vis).every(Boolean), `${w} × ${h}: Stationsleiste, Titel, Knöpfe und Bedienzeile lassen sich ins Bild holen und antippen ${Object.keys(vis).filter(k => !vis[k]).join(', ')}`);
    const n = await p.evaluate(() => window.__MT.state().n), bad = []; let last = a;
    for (let i = 1; i < n; i++) { if (!await tip(p, '.mt-stepb', 1)) { bad.push('«Weiter» nicht antippbar'); break; } await p.waitForTimeout(260); const s = await lage(p);
      if (s.i !== i || s.navOn !== i || !s.title || s.title === last.title || s.cut > 0.5) bad.push(`Station ${pad(i)}: Anzeige ${pad(s.i)}/Leiste ${pad(s.navOn)}/abgeschnitten ${s.cut}`); last = s; }
    const nv = await tip(p, '.mt-nav button', 2); await p.waitForTimeout(260); const z = await lage(p);
    say(!bad.length && nv && z.i === 2, `${w} × ${h}: alle ${n} Stationen mit «Weiter», Sprung über die Stationsleiste auf ${pad(z.i)} ${bad.slice(0, 3).join(' | ')}`);
    if (errs.length) say(false, `${w} × ${h}: JS-Fehler ${errs.slice(0, 2).join(' | ')}`); await c.close(); }

  console.log('\n== 3. Drehen: hochkant in der Fahrt → quer (niedriges Fenster) → hochkant');
  for (const [w, h, st] of [[390, 844, 4], [375, 667, 2], [412, 915, 6]]) { const { c, p, errs } = await open(w, h);
    await p.evaluate(i => window.__MT.go(i, { instant: true }), st); await p.waitForTimeout(500); const a = await lage(p);
    await p.setViewportSize({ width: h, height: w }); await p.waitForTimeout(900); const q = await lage(p); const sq = await frei(p, '.mt-skip'), tq = await frei(p, '.mt-sc.on .mt-t');   /* zuletzt der Titel in der Bildmitte: Die Leserin steht beim Zurückdrehen in der Fahrt, nicht schon beim nächsten Abschnitt */
    await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(900); const z = await lage(p);
    say(a.mode === 'scroll' && a.i === st && q.mode === 'static' && q.i === st && q.navOn === st && q.cut <= 0.5 && tq && sq && z.mode === 'scroll' && z.i === st && z.navOn === st && z.under <= 0.5,
      `${w} × ${h}, Station ${pad(st)}: quer bleibt die Station (${pad(q.i)}, Titel «${q.title.slice(0, 24)}» und «Tour überspringen» erreichbar, nichts abgeschnitten), zurück hochkant wieder Fahrt an Station ${pad(z.i)}`);
    if (errs.length) say(false, `${w} × ${h}: JS-Fehler ${errs.slice(0, 2).join(' | ')}`); await c.close(); }

  console.log('\n== 4. Vorschau mit Hinweisband: Seitenanfang auf kleinen Handy-Fenstern (Fahrt und «Bewegung reduzieren»)');
  for (const [w, h] of BAND) for (const reduce of [false, true]) { const { c, p, errs } = await open(w, h, { band: true, reduce }); const a = await lage(p);
    const b2 = await p.evaluate(() => { const d = document.querySelector('.demo'); return d ? Math.round(d.getBoundingClientRect().height) : 0; });
    await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), b2 + 40); await p.waitForTimeout(400); const z = await lage(p);
    say(b2 > 0 && a.y === 0 && a.under <= 0.5 && (reduce || z.under <= 0.5) && (reduce ? a.mode === 'static' : a.mode === 'scroll'),
      `${w} × ${h}${reduce ? ', «Bewegung reduzieren»' : ''}: Band ${b2} px hoch, Bedienung am Seitenanfang ${a.under <= 0.5 ? 'frei (' + (-a.under) + ' px über der Kontaktleiste)' : a.under + ' px VERDECKT'}, Bild dort ${a.stage} px${reduce ? '' : ', nach dem Band ' + z.stage + ' px'}`);
    if (errs.length) say(false, `${w} × ${h}: JS-Fehler ${errs.slice(0, 2).join(' | ')}`); await c.close(); }

  console.log(`\nSumme: ${checks - fails} von ${checks} Prüfungen in Ordnung${fails ? ' – ' + fails + ' FEHL' : ''}`);
  await b.close(); srv.close(); process.exit(fails ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
