// t40 – Fahrt auf dem Handy (Auftrag vom 23.12.2026): was t38/t35 nicht abdecken.
// Stationsnummern 01–08 (auch bei «Im Alltag»), «Im Rundgang ansehen», Videos weiter unten laden nicht mit dem Rundgang,
// hängender Abruf einer Bildfolge, Drehen (Bildformate ohne Umschalten, Stelle der Fahrt, Lesestelle unterhalb der Fahrt),
// «Tour überspringen» während einer laufenden Fahrt, niedrige Fenster, Fotoprüfung im Formular, Datensparmodus und 3G,
// Zurück im Verlauf ausserhalb der Startseite (Lage und Fokus), Stationsleiste nach dem Drehen, Überschriften ohne automatische Trennung,
// Vorher-Nachher-Regler mit Finger und Maus, Fahrt bei vergrösserter Schrift (knappe Darstellung, freie Höhe),
// «Bewegung reduzieren», Handy quer und Vorschau mit Hinweisband (Bedienzeile frei, nichts abgeschnitten),
// Browser ohne die Einheit «svh» (Bühnenhöhe über --vh100), Kopf mit Desktop-Menü bei vergrösserter Schrift,
// Lesbarkeit der Beschriftung über dem Bild (Kontrast je Textzeile, Abdunkelung am Textblock).
// Chromium-Simulation über HTTP (dist/site): «Drehen» = Fenstergrösse tauschen. Aufruf: node tests/t40-handy-fahrt.js
const path = require('path'), fs = require('fs');
const L = require('../tools/abnahme/lib.js');
const ROOT = path.resolve(__dirname, '..'), SITE = path.join(ROOT, process.env.IR_SITE || 'dist/site');
const RISE = JSON.parse(fs.readFileSync(path.join(ROOT, 'rise.json'), 'utf8'));
const KEYS = RISE.tour.media.scenes.map(s => s.key);
const NAMES = ['Gebäude', 'Garten', 'Eingang', 'Treppenhaus', 'Wohnung', 'Bad', 'Technikraum', 'Vermittlung'];
const log = []; const ok = (c, m) => log.push((c ? 'PASS ' : 'FAIL ') + m);
const pad = n => (n < 10 ? '0' : '') + n;

/* Server mit Eingriff: Abrufe zählen; einzelne Dateien hängen lassen (Verbindung offen, keine Antwort) */
const S = { hits: {}, hang: null, hangLeft: 0, held: [] };
const hook = (pth, rq, rs) => { const f = pth.split('/').slice(-2).join('/'); S.hits[f] = (S.hits[f] || 0) + 1;
  if (S.hang && S.hang.test(pth) && S.hangLeft > 0) { S.hangLeft--; S.held.push(rs); return true; } return false; };
const hits = re => Object.keys(S.hits).filter(k => re.test(k));

const st = p => p.evaluate(() => window.__MT.state());
const rest = async (p, key) => { let ly = -1, same = 0; for (let i = 0; i < 220; i++) { await p.waitForTimeout(120);
    const s = await p.evaluate(() => { const t = window.__MT.state(); return { key: t.key, lag: t.lag, y: Math.round(scrollY) }; });
    if ((!key || s.key === key) && !(s.lag > 0.003) && s.y === ly) { if (++same >= 3) return true; } else same = 0; ly = s.y; } return false; };
/* sichtbare Bilddatei(en) der Bühne: nur deckende Bilder, je <picture> nur das nicht verborgene <img> */
const shown = p => p.evaluate(() => [...document.querySelectorAll('#reise .mt-pic')].filter(e => getComputedStyle(e).visibility === 'visible' && +getComputedStyle(e).opacity > 0.5)
  .map(e => [...e.querySelectorAll('img')].filter(i => !i.hidden).map(i => (i.currentSrc || i.src).split('/').pop() + ':' + i.naturalWidth)).reduce((a, x) => a.concat(x), []));
/* Station, Beschriftung und Stationsleiste zeigen dasselbe? */
const agree = p => p.evaluate(() => { const s = window.__MT.state(), r = document.getElementById('reise'), tx = [...r.querySelectorAll('.mt-sc')], nb = [...r.querySelectorAll('.mt-nav button')];
  const t = tx.map((e, i) => e.classList.contains('on') ? i : -1).filter(i => i >= 0), n = nb.map((e, i) => e.getAttribute('aria-current') === 'step' ? i : -1).filter(i => i >= 0);
  return { ok: t.length === 1 && n.length === 1 && t[0] === s.index && n[0] === s.index, i: s.index, key: s.key, x: s.x, clip: s.clip, mode: s.mode }; });
const open = async (b, w, h, touch, hash, conn) => { const c = await L.ctx(b, w, h, touch), p = await c.newPage(); const errs = [];
  if (conn) await p.addInitScript(cn => { Object.defineProperty(navigator, 'connection', { get: () => Object.assign({ addEventListener() { }, removeEventListener() { } }, cn), configurable: true }); }, conn);
  p.on('pageerror', e => errs.push(e.message)); p.on('console', m => { if (m.type() === 'error' && !/Failed to load resource|net::ERR/.test(m.text())) errs.push(m.text().slice(0, 140)); });
  await p.goto(URL + (hash || ''), { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(700); return { c, p, errs }; };
const turn = async (p, w, h, ms) => { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(ms || 1100); };
let URL = '';

(async () => {
  const { srv, url } = await L.serve(SITE, hook); URL = url; const b = await L.chromium.launch(); const ERR = [];

  /* ============ 1 · Stationsnummern, Einblicke, Videos weiter unten (Handy 390×844) ============ */
  { S.hits = {}; const { c, p, errs } = await open(b, 390, 844, true); await p.waitForTimeout(1600);
    const nav = await p.evaluate(() => { const ol = document.querySelector('#reise .mt-nav ol'); return { reset: getComputedStyle(ol).counterReset, items: [...ol.querySelectorAll('li')].map(li => { const bt = li.querySelector('button'); return { inc: getComputedStyle(li).counterIncrement, before: getComputedStyle(bt, '::before').content, t: bt.textContent.replace(/\u00ad/g, '').trim(), go: bt.getAttribute('data-go') }; }) }; });
    ok(nav.items.length === 8 && /mtn/.test(nav.reset) && nav.items.every((x, i) => /mtn/.test(x.inc) && /counter\(mtn, ?decimal-leading-zero\)/.test(x.before) && x.t === NAMES[i] && +x.go === i),
      'Stationsleiste: acht Stationen in der Reihenfolge ' + NAMES.map((n, i) => pad(i + 1) + ' ' + n).join(' · ') + ', Nummer je Eintrag aus dem Zähler (' + nav.items.map(x => x.t).join(', ') + ')');
    const slots = RISE.assets.videos.slots, cl = await p.evaluate(() => [...document.querySelectorAll('#einblicke figure.vclip')].map(f => ({ id: f.dataset.vid, k: f.querySelector('figcaption .mono').textContent.replace(/\u00ad/g, '').trim(), go: +f.querySelector('a[data-mt-go]').dataset.mtGo, t: f.querySelector('h3').textContent.trim() })));
    const want = cl.map(x => { const sl = slots.find(s => s.id === x.id), i = sl ? KEYS.indexOf(sl.scene) : -1; return { i, k: 'Station ' + pad(i + 1) + ' · ' + NAMES[i] }; });
    const byId = id => cl.find(x => x.id === id) || {};
    ok(cl.length === 4 && cl.every((x, i) => want[i].i >= 0 && x.k === want[i].k && x.go === want[i].i) && /^Station 05 · Wohnung$/.test(byId('wohnung').k) && /^Station 06 · Bad$/.test(byId('sanitaer').k) && /^Station 04 · Treppenhaus$/.test(byId('treppenhaus').k) && /^Station 02 · Garten$/.test(byId('garten').k),
      '«Was an den Stationen anfällt»: Nummer, Name und Sprungziel stimmen mit der Fahrt überein – ' + cl.map(x => x.k + ' → ' + (x.go + 1)).join(' | '));
    const early = hits(/^(videos|media)\/.*\.mp4$/).concat(hits(/^videos\/.*\.jpg$/));
    const playing0 = await p.evaluate(() => [...document.querySelectorAll('video')].filter(v => !v.paused).length);
    ok(early.length === 0 && playing0 === 0, 'solange der Rundgang im Bild ist: kein Video weiter unten geladen (auch kein Standbild der Einblicke), keines spielt' + (early.length ? ' – geladen: ' + early.join(', ') : ''));
    /* zu den Einblicken: auf dem Handy spielt höchstens ein Clip */
    await p.evaluate(() => document.querySelector('#einblicke figure[data-vid="wohnung"]').scrollIntoView({ behavior: 'instant', block: 'center' })); await p.waitForTimeout(900);
    const plays = () => p.evaluate(() => [...document.querySelectorAll('#einblicke figure.vclip')].filter(f => { const v = f.querySelector('video'); return !v.paused && !v.ended; }).map(f => f.dataset.vid));
    /* Der Knopf schaltet um (ein sichtbarer Clip läuft von selbst an): erst sicher anhalten, dann von Hand starten */
    let most = 0; const sample = async () => { const a = await plays(); most = Math.max(most, a.length); return a; };
    const startByHand = async id => { const sel = '#einblicke figure[data-vid="' + id + '"]';
      await p.evaluate(sel => document.querySelector(sel).scrollIntoView({ behavior: 'instant', block: 'center' }), sel); for (let i = 0; i < 8; i++) { await p.waitForTimeout(150); await sample(); }
      if ((await sample()).includes(id)) { await p.locator(sel + ' .vclip-play').tap(); for (let i = 0; i < 20 && (await sample()).includes(id); i++) await p.waitForTimeout(150); }
      await p.locator(sel + ' .vclip-play').tap(); let a = []; for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); a = await sample(); if (a.length === 1 && a[0] === id) break; } return a; };
    const a1 = await startByHand('wohnung'), a2 = await startByHand('sanitaer');
    ok(a1.join() === 'wohnung' && a2.join() === 'sanitaer' && most === 1, 'Handy: es spielt immer nur ein Einblick-Clip – von Hand gestartet «' + a1.join(',') + '», danach nur «' + a2.join(',') + '» (in allen Stichproben höchstens ' + most + ' gleichzeitig)');
    /* «Im Rundgang ansehen» am Sanitärclip → Bad 06 */
    await p.locator('#einblicke figure[data-vid="sanitaer"] a[data-mt-go]').tap(); const r1 = await rest(p, 'bad'); const g = await agree(p);
    const at = await p.evaluate(() => { const pin = document.querySelector('#reise .mt-pin').getBoundingClientRect(), hd = document.querySelector('header').getBoundingClientRect(), nb = document.querySelectorAll('#reise .mt-nav button')[5];
      return { top: Math.round(pin.top), hd: Math.round(hd.bottom), focus: document.activeElement === nb, playing: [...document.querySelectorAll('video')].filter(v => !v.paused).length }; });
    await p.waitForTimeout(600); const playing1 = await p.evaluate(() => [...document.querySelectorAll('video')].filter(v => !v.paused).length);
    ok(r1 && g.ok && g.key === 'bad' && g.i === 5 && at.top >= 0 && at.top <= at.hd + 4 && at.focus && playing1 === 0,
      '«Im Rundgang ansehen» am Sanitärclip öffnet direkt Station 06 Bad: Bild, Text und Stationsanzeige passen, Bühne unter dem Kopf (' + at.top + ' px), Fokus auf dem Stationsknopf, Clip unten angehalten');
    ERR.push(...errs); await c.close(); }

  /* ============ 2 · hängender Abruf einer Bildfolge (Handy) ============ */
  { S.hits = {}; S.hang = /eingang-treppenhaus\.m1\.bin$/; S.hangLeft = 1; const { c, p, errs } = await open(b, 390, 844, true);
    const t0 = Date.now(); await p.evaluate(() => window.__MT.show(2)); await rest(p, 'eingang');
    const seq = () => p.evaluate(() => (window.__MT.state().seqs || []).filter(q => q[0] === 'eingang>treppenhaus')[0] || null);
    let q0 = null; for (let i = 0; i < 40; i++) { q0 = await seq(); if (q0 && q0[1] === 1) break; await p.waitForTimeout(150); }
    /* mitten in den Übergang: ohne Bildfolge müssen Standbilder stehen, Text und Anzeige passen */
    await p.evaluate(() => { const a = window.__MT.target(2), z = window.__MT.target(3); window.scrollTo({ top: Math.round(a + (z - a) * 0.5), behavior: 'instant' }); }); await p.waitForTimeout(700);
    const mid = await agree(p), pics = await shown(p), s1 = await st(p);
    ok(q0 && q0[1] === 1 && mid.ok && !s1.clip && pics.length >= 1 && pics.every(x => +x.split(':')[1] > 0),
      'Bildfolge Eingang → Treppenhaus hängt: mitten im Übergang stehen Standbilder (' + pics.map(x => x.split(':')[0]).join(' + ') + '), kein Film, Text und Stationsanzeige passen (' + mid.key + ')');
    /* der Wächter bricht den hängenden Abruf ab, der nächste Versuch lädt die Folge – ohne ihn bliebe der Ladeplatz für immer belegt */
    let q1 = null, sec = 0; for (let i = 0; i < 110; i++) { q1 = await seq(); if (q1 && q1[1] === 2) { sec = (Date.now() - t0) / 1000; break; } await p.waitForTimeout(500); }
    let film = false; for (let i = 0; i < 30 && !film; i++) { await p.waitForTimeout(200); film = !!(await st(p)).clip; }
    const after = await agree(p), n = S.hits['tour-media/eingang-treppenhaus.m1.bin'] || 0;
    ok(q1 && q1[1] === 2 && sec >= 13 && sec <= 50 && n === 2 && film && after.ok && after.key === mid.key && Math.abs(after.x - mid.x) < 0.01,
      'hängender Abruf wird nach rund 15 s abgebrochen und neu versucht: Folge nach ' + sec.toFixed(0) + ' s da (' + n + ' Abrufe), der Film blendet an derselben Stelle ein – Station ' + after.key + ', Lage unverändert (' + mid.x.toFixed(3) + ' → ' + after.x.toFixed(3) + ')');
    S.hang = null; S.held.forEach(r => { try { r.destroy(); } catch (e) { } }); S.held = []; ERR.push(...errs); await c.close(); }

  /* ============ 3 · Handy drehen: Bildformate, Station ============ */
  { S.hits = {}; const { c, p, errs } = await open(b, 390, 844, true);
    await p.evaluate(() => window.__MT.show(4)); await rest(p, 'wohnung'); await p.waitForTimeout(500);
    const a = await shown(p), n0 = (await st(p)).imgs;
    await turn(p, 844, 390); const q = await shown(p), sq = await agree(p), n1 = (await st(p)).imgs;
    await turn(p, 390, 844); const z = await shown(p), sz = await agree(p), n2 = (await st(p)).imgs;
    for (let i = 0; i < 3; i++) { await turn(p, 844, 390, 800); await turn(p, 390, 844, 800); }
    const e = await shown(p), se = await agree(p), n3 = (await st(p)).imgs;
    const multi = Object.keys(S.hits).filter(k => /^tour-media\/.*\.webp$/.test(k) && S.hits[k] > 1);
    const src = await p.evaluate(() => [...document.querySelectorAll('#reise .mt-pic')].filter(pc => pc.querySelectorAll('img').length > 1 && pc.querySelector('source')).length);
    ok(a.join() === 'wohnung-hoch.webp:960' && q.join() === 'wohnung.webp:1920' && z.join() === 'wohnung-hoch.webp:960' && e.join() === 'wohnung-hoch.webp:960' && sq.ok && sq.key === 'wohnung' && sz.ok && sz.key === 'wohnung' && sz.mode === 'scroll' && se.ok && se.key === 'wohnung',
      'Handy gedreht an der Station Wohnung: hochkant ' + a.join() + ', quer ' + q.join() + ' (' + sq.mode + '), wieder hochkant ' + z.join() + '; Station, Text und Anzeige bleiben Wohnung');
    ok(n1 > n0 && n2 === n1 && n3 === n1 && multi.length === 0 && src === 0,
      'Bildformate ohne Umschalten im selben Element: zweites Bild je Station einmal angelegt (' + n0 + ' → ' + n1 + ' Bildelemente, nach vier weiteren Drehungen ' + n3 + '), keine Bilddatei doppelt geladen' + (multi.length ? ' – doppelt: ' + multi.join(', ') : ''));
    ERR.push(...errs); await c.close(); }

  /* ============ 4 · Tablet drehen: Stelle der Fahrt bleibt, auch nach mehreren Drehungen ============ */
  { const { c, p, errs } = await open(b, 768, 1024, true);
    await p.evaluate(() => window.__MT.show(4)); await rest(p, 'wohnung'); await p.waitForTimeout(600); const x0 = (await st(p)).x;
    for (let i = 0; i < 3; i++) { await turn(p, 1024, 768); await turn(p, 768, 1024); } const s1 = await agree(p);
    await p.evaluate(() => window.scrollBy({ top: Math.round(innerHeight * 0.55), behavior: 'instant' })); await p.waitForTimeout(900); const m0 = await agree(p);
    for (let i = 0; i < 2; i++) { await turn(p, 1024, 768); await turn(p, 768, 1024); } const m1 = await agree(p);
    ok(s1.ok && s1.key === 'wohnung' && s1.mode === 'scroll' && Math.abs(s1.x - x0) < 0.02 && m1.ok && Math.abs(m1.x - m0.x) < 0.02,
      'Tablet 768×1024 dreimal gedreht: Fahrt steht weiter an der Station (x ' + x0.toFixed(3) + ' → ' + s1.x.toFixed(3) + '); mitten im Übergang nach zwei Drehungen x ' + m0.x.toFixed(3) + ' → ' + m1.x.toFixed(3));
    ERR.push(...errs); await c.close(); }

  /* ============ 5 · Lesestelle unterhalb der Fahrt beim Drehen (Handy) ============ */
  { const { c, p, errs } = await open(b, 390, 844, true);
    await p.locator('#reise .mt-skip').tap(); await p.waitForTimeout(700);
    await p.evaluate(() => { document.getElementById('ablauf').scrollIntoView({ behavior: 'instant', block: 'start' }); window.scrollBy({ top: 220, behavior: 'instant' }); }); await p.waitForTimeout(800);
    await p.evaluate(() => { const hd = document.querySelector('header').getBoundingClientRect().bottom; let best = null, bd = 1e9; document.querySelectorAll('[data-page="start"] h2,[data-page="start"] h3,[data-page="start"] p,[data-page="start"] li').forEach(e => { if (!e.offsetParent || e.closest('#reise')) return; const r = e.getBoundingClientRect(); if (r.height < 8) return; const d = r.top - hd - 20; if (d >= 0 && d < bd) { bd = d; best = e; } }); window.__REF = best; });
    const top = () => p.evaluate(() => Math.round(window.__REF.getBoundingClientRect().top)); const t0 = await top(), T = [];
    for (let i = 0; i < 3; i++) { await turn(p, 844, 390); await turn(p, 390, 844); T.push(await top()); }
    ok(Math.abs(T[0] - t0) <= 60 && Math.abs(T[2] - T[0]) <= 6 && T[2] > 0 && T[2] < 844,
      'unterhalb der Fahrt lesen (Ablauf), dreimal drehen: die Stelle bleibt im Bild (Bezugstext bei ' + t0 + ' px, danach ' + T.join(' / ') + ' px)');
    ERR.push(...errs); await c.close(); }

  /* ============ 6 · «Tour überspringen» während einer laufenden Fahrt, zweiter Tipp mit gleichem Sprungziel ============ */
  { const { c, p, errs } = await open(b, 390, 844, true);
    await p.locator('#reise .mt-sc.on a[data-go]').first().tap(); let run = 0; for (let i = 0; i < 40 && run < 120; i++) { await p.waitForTimeout(100); run = await p.evaluate(() => Math.round(scrollY)); }
    const tSkip = Date.now(); await p.locator('#reise .mt-skip').tap();
    const head = () => p.evaluate(() => { const h = document.querySelector('#leistungswelt h2'), r = h.getBoundingClientRect(); return { top: Math.round(r.top), y: Math.round(scrollY), t: h.textContent.replace(/\u00ad/g, '').replace(/\s+/g, ' ').trim(), vh: innerHeight, hash: location.hash }; });
    let h1 = null, ms = 0; for (let i = 0; i < 30; i++) { h1 = await head(); if (h1.top > 0 && h1.top < h1.vh * 0.6) { ms = Date.now() - tSkip; break; } await p.waitForTimeout(50); }
    await p.waitForTimeout(900); const h2 = await head(); await p.waitForTimeout(500); const h3 = await head();
    ok(run >= 120 && ms > 0 && ms < 1500 && h1.hash === '#leistungswelt' && /Acht Leistungen\. Ein Partner\./.test(h1.t) && Math.abs(h3.y - h2.y) < 2 && h3.top > 0 && h3.top < h3.vh * 0.6,
      '«Tour überspringen» mitten in der Gleitfahrt (Seite schon bei ' + run + ' px): «' + (h1 ? h1.t : '') + '» nach ' + ms + ' ms im Bild, die Fahrt ist beendet (Seite steht bei ' + h3.y + ' px)');
    await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(500); const tS2 = Date.now(); await p.locator('#reise .mt-skip').tap();
    let h4 = null, ms2 = 0; for (let i = 0; i < 30; i++) { h4 = await head(); if (h4.top > 0 && h4.top < h4.vh * 0.6) { ms2 = Date.now() - tS2; break; } await p.waitForTimeout(50); }
    ok(ms2 > 0 && ms2 < 1500, 'zweiter Tipp auf «Tour überspringen» (Sprungziel steht schon in der Adresse) führt wieder sofort hin (' + ms2 + ' ms)');
    ERR.push(...errs); await c.close(); }

  /* ============ 7 · niedrige Fenster: Bedienzeile und Stationsleiste im Bild ============ */
  { const res = [];
    for (const [w, h] of [[1024, 500], [720, 540]]) { const { c, p, errs } = await open(b, w, h, false);
      for (const i of [0, 4]) { if (i) { await p.evaluate(i => window.__MT.show(i), i); await rest(p, KEYS[i]); await p.waitForTimeout(400); }
        const o = await p.evaluate(() => { const r = document.getElementById('reise'), hd = document.querySelector('header').getBoundingClientRect().bottom, vh = innerHeight, bar = document.querySelector('.mbar'), bt = bar && getComputedStyle(bar).display !== 'none' && getComputedStyle(bar).visibility !== 'hidden' ? bar.getBoundingClientRect().top : vh;
          const els = [r.querySelector('.mt-skip')].concat([...r.querySelectorAll('.mt-stepb')], [...r.querySelectorAll('.mt-sc.on .mt-acts a')], [r.querySelector('.mt-nav button[aria-current="step"]')]).filter(Boolean);
          const out = els.filter(e => { const b = e.getBoundingClientRect(); return !(b.width > 0 && b.top >= hd - 1 && b.bottom <= Math.min(vh, bt) + 1); }).map(e => e.textContent.trim().slice(0, 24));
          return { mode: window.__MT.state().mode, n: els.length, out }; });
        res.push(w + '×' + h + ' Station ' + pad(i + 1) + ': ' + (o.mode === 'scroll' && o.n >= 4 && !o.out.length ? 'ok' : 'FEHLT ' + o.mode + ' ' + o.out.join(', '))); }
      ERR.push(...errs); await c.close(); }
    ok(res.every(x => / ok$/.test(x)), 'niedrige Fenster: «Tour überspringen», Weiter/Zurück, Knöpfe der Station und die aktive Station der Leiste liegen ganz im Bild – ' + res.join(' · ')); }

  /* ============ 8 · Formular: Fotos (JPG, PNG, HEIC; höchstens 5; je höchstens 10 MB), Meldung bleibt stehen ============ */
  { const { c, p, errs } = await open(b, 390, 844, true, '#offerte'); await p.waitForSelector('#fotos', { state: 'attached' });
    await p.fill('#ort', '8105 Regensdorf');
    const F = (name, mimeType, kb) => ({ name, mimeType, buffer: Buffer.alloc(Math.round(kb * 1024), 1) });
    await p.setInputFiles('#fotos', [F('bad.heic', 'application/octet-stream', 3), F('plan.pdf', 'application/pdf', 2), F('kueche.png', 'image/png', 2)]);
    const read = () => p.evaluate(() => ({ n: document.querySelectorAll('#fileList li').length, names: [...document.querySelectorAll('#fileList li span')].map(e => e.textContent.split(' · ')[0]).join(','), msg: document.getElementById('fotos_e').textContent.trim(), vis: !!document.getElementById('fotos_e').offsetParent, ort: document.getElementById('ort').value }));
    const f1 = await read(); await p.waitForTimeout(1500); const f1b = await read();
    await p.setInputFiles('#fotos', [F('gross.jpg', 'image/jpeg', 10.5 * 1024)]); const f2 = await read();
    await p.setInputFiles('#fotos', [F('a.jpg', 'image/jpeg', 2), F('b.jpeg', 'image/jpeg', 2), F('c.png', 'image/png', 2), F('d.jpg', 'image/jpeg', 2)]); const f3 = await read();
    ok(f1.n === 2 && f1.names === 'bad.heic,kueche.png' && /plan\.pdf ist kein JPG-, PNG- oder HEIC-Bild/.test(f1.msg) && f1.vis && f1b.msg === f1.msg && f1b.vis && f2.n === 2 && /gross\.jpg ist grösser als 10 MB/.test(f2.msg) && f3.n === 5 && /Maximal 5 Fotos – d\.jpg/.test(f3.msg) && f3.ort === '8105 Regensdorf',
      'Fotos im Offertformular: HEIC und PNG angenommen, PDF abgelehnt («' + f1.msg + '», bleibt stehen), 10,5 MB abgelehnt, höchstens fünf (' + f3.n + '); übrige Eingaben bleiben erhalten');
    ERR.push(...errs); await c.close(); }

  /* ============ 9 · Datensparmodus und langsame Verbindung (Handy) ============ */
  { S.hits = {}; const { c, p, errs } = await open(b, 390, 844, true, '', { saveData: true, effectiveType: '4g' });
    await p.evaluate(() => window.__MT.show(2)); await rest(p, 'eingang');
    await p.evaluate(() => { const a = window.__MT.target(2), z = window.__MT.target(3); window.scrollTo({ top: Math.round(a + (z - a) * 0.5), behavior: 'instant' }); }); await p.waitForTimeout(1500);
    const m = await agree(p), s1 = await st(p), pics = await shown(p), bins = hits(/\.bin$/);
    await p.evaluate(() => window.__MT.show(5)); const r5 = await rest(p, 'bad'), g5 = await agree(p);
    ok(s1.net === 0 && bins.length === 0 && !s1.clip && m.ok && pics.length >= 1 && r5 && g5.ok && g5.key === 'bad',
      'Datensparmodus: keine Bildfolge geladen (' + bins.length + ' Abrufe), der Übergang zeigt Standbilder (' + pics.map(x => x.split(':')[0]).join(' + ') + '), Stationen, Text und Sprünge funktionieren (Bad 06 erreicht)');
    await p.evaluate(() => document.querySelector('#einblicke figure[data-vid="garten"]').scrollIntoView({ behavior: 'instant', block: 'center' })); await p.waitForTimeout(1800);
    const auto = await p.evaluate(() => [...document.querySelectorAll('video')].filter(v => !v.paused).length), mp4a = hits(/\.mp4$/), post = await p.evaluate(() => !!document.querySelector('#einblicke figure[data-vid="garten"] video').getAttribute('poster'));
    await p.locator('#einblicke figure[data-vid="garten"] .vclip-play').tap(); let hand = false; for (let i = 0; i < 40 && !hand; i++) { await p.waitForTimeout(150); hand = await p.evaluate(() => { const v = document.querySelector('#einblicke figure[data-vid="garten"] video'); return !v.paused && v.currentTime > 0; }); }
    ok(auto === 0 && mp4a.length === 0 && post && hand, 'Datensparmodus: Einblicke starten nicht von selbst (kein Video geladen, Standbild und Abspielknopf stehen), von Hand lässt sich der Clip starten');
    ERR.push(...errs); await c.close(); }
  { S.hits = {}; const { c, p, errs } = await open(b, 390, 844, true, '', { saveData: false, effectiveType: '3g' });
    await p.evaluate(() => window.__MT.show(2)); await rest(p, 'eingang');
    const seq = () => p.evaluate(() => (window.__MT.state().seqs || []).filter(q => q[0] === 'eingang>treppenhaus')[0] || null);
    let q = null; for (let i = 0; i < 60; i++) { q = await seq(); if (q && q[1] === 2) break; await p.waitForTimeout(200); }
    await p.evaluate(() => { const a = window.__MT.target(2), z = window.__MT.target(3); window.scrollTo({ top: Math.round(a + (z - a) * 0.5), behavior: 'instant' }); });
    let film = false; for (let i = 0; i < 30 && !film; i++) { await p.waitForTimeout(200); film = !!(await st(p)).clip; }
    await p.waitForTimeout(1500); const s3 = await st(p), g3 = await agree(p), p2 = hits(/\.[md]2\.bin$/), p1 = hits(/\.m1\.bin$/);
    ok(s3.net === 1 && q && q[1] === 2 && q[2] === 0 && film && g3.ok && p2.length === 0 && p1.length >= 1,
      'langsame Verbindung (3G): nur der erste Teil der Bildfolgen wird geladen (' + p1.length + ' Dateien, kein zweiter Teil), der Film läuft damit schon; Text und Stationsanzeige passen');
    ERR.push(...errs); await c.close(); }

  // ---------- 10 Zurück im Verlauf ausserhalb der Startseite: Lage und Fokus stimmen wieder
  // (vorher hing es von der Höhe der verlassenen Seite ab: Passte die gemerkte Lage hinein, stand die Seite nach «zurück» ganz oben)
  for (const [w, h, touch] of [[360, 740, true], [390, 844, true], [1440, 900, false]]) { const { c, p, errs } = await open(b, w, h, touch, '#leistungen');
    const at = () => p.evaluate(() => { const a = document.activeElement, r = a && a.tagName === 'A' ? a.getBoundingClientRect() : null; return { y: Math.round(scrollY), page: [...document.querySelectorAll('[data-page]')].filter(e => e.offsetParent).map(e => e.dataset.page).join(','), foc: a ? (a.tagName === 'A' ? a.getAttribute('href') : a.id || a.tagName) : '', seen: r ? r.bottom > 0 && r.top < innerHeight : null, sel: (document.querySelector('#qf input[name="leistung"]:checked') || {}).value || '' }; });
    const hit = async l => { await l.scrollIntoViewIfNeeded(); await p.waitForTimeout(600); const a = await at(); await (touch ? l.tap() : l.click()); await p.waitForTimeout(600); return a; };
    const near = (a, b2) => Math.abs(a - b2) <= 2;
    /* a  Übersicht: sechste Karte öffnen, zurück */
    const a1 = await hit(p.locator('[data-page="leistungen"] a[href="#aufbereitung"]:visible').first()), m1 = await at(); await p.goBack(); await p.waitForTimeout(700); const z1 = await at();
    ok(a1.y > 150 && m1.page === 'leistung' && m1.y === 0 && z1.page === 'leistungen' && near(z1.y, a1.y) && z1.foc === '#aufbereitung' && z1.seen,
      w + ' px: Übersicht → Leistung → zurück: wieder an derselben Stelle (' + a1.y + ' → ' + z1.y + ' px), Fokus auf der benutzten Karte (' + z1.foc + '); die Leistungsseite begann oben (' + m1.y + ')');
    /* b  Leistungsseite, Knopf weiter unten: Offerte, dort scrollen, zurück, vor */
    await p.goForward(); await p.waitForTimeout(600); const a2 = await hit(p.locator('[data-page="leistung"] a[data-pre="aufbereitung"]:visible').last()), m2 = await at();
    await p.evaluate(() => window.scrollTo({ top: 380, behavior: 'instant' })); await p.waitForTimeout(300); await p.goBack(); await p.waitForTimeout(700); const z2 = await at(); await p.goForward(); await p.waitForTimeout(700); const v2 = await at();
    ok(a2.y > 300 && m2.page === 'offerte' && m2.y === 0 && m2.sel === 'aufbereitung' && z2.page === 'leistung' && near(z2.y, a2.y) && z2.foc === '#offerte' && z2.seen && v2.page === 'offerte' && near(v2.y, 380) && v2.sel === 'aufbereitung',
      w + ' px: Leistungsseite unten → Offerte → zurück: dieselbe Stelle (' + a2.y + ' → ' + z2.y + ' px), Fokus auf dem benutzten Knopf; vor: Offerte wieder bei ' + v2.y + ' px, Leistung ' + v2.sel + ' gewählt');
    /* c  der Fall aus der Abnahme: Knopf oben auf der Leistungsseite (die gemerkte Lage passt in die kürzere Offertseite) */
    await p.evaluate(() => { location.hash = '#technik'; }); await p.waitForTimeout(600); const m3 = await at(); const a3 = await hit(p.locator('[data-page="leistung"] a[data-pre="technik"]:visible').first());
    await p.goBack(); await p.waitForTimeout(700); const z3 = await at();
    /* d  dieselbe Seite über einen neuen Aufruf (kein Zurück) beginnt oben */
    await p.evaluate(() => { location.hash = '#leistungen'; }); await p.waitForTimeout(600); const n4 = await at();
    ok(m3.page === 'leistung' && m3.y === 0 && z3.page === 'leistung' && near(z3.y, a3.y) && n4.page === 'leistungen' && n4.y === 0,
      w + ' px: Knopf oben auf der Leistungsseite → Offerte → zurück: ' + a3.y + ' → ' + z3.y + ' px; ein neuer Aufruf der Übersicht beginnt oben (' + n4.y + ' px), nicht an der früher gemerkten Stelle');
    ERR.push(...errs); await c.close(); }

  /* ============ 11 · «Bewegung reduzieren»: ruhige Darstellung – Einblick-Clip, «Im Rundgang ansehen», «Tour überspringen» ============ */
  for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) { const c = await L.ctx(b, w, h, touch, { reducedMotion: 'reduce' }), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(700);
    const hit = sel => touch ? p.locator(sel).tap() : p.locator(sel).click();
    const m0 = await st(p), sel = '#einblicke figure[data-vid="sanitaer"]', plays = () => p.evaluate(() => [...document.querySelectorAll('#einblicke video')].filter(v => !v.paused && !v.ended).map(v => v.closest('figure').dataset.vid));
    await p.evaluate(sel => document.querySelector(sel).scrollIntoView({ behavior: 'instant', block: 'center' }), sel); await p.waitForTimeout(900); const auto = await plays();
    await hit(sel + ' .vclip-play'); let hand = []; for (let i = 0; i < 40; i++) { await p.waitForTimeout(150); hand = await plays(); if (hand.length) break; }
    await hit(sel + ' a[data-mt-go]'); await p.waitForTimeout(900); const g = await agree(p);
    const a = await p.evaluate(() => { const r = document.getElementById('reise'), pin = r.querySelector('.mt-pin').getBoundingClientRect(), hd = document.querySelector('header').getBoundingClientRect(), nb = r.querySelectorAll('.mt-nav button')[5];
      return { top: Math.round(pin.top), hd: Math.round(hd.bottom), vh: innerHeight, focus: document.activeElement === nb, moving: r.classList.contains('mt-moving') }; });
    const pics = await shown(p); await p.waitForTimeout(500); const after = await plays();
    ok(m0.mode === 'static' && auto.length === 0 && hand.join() === 'sanitaer' && g.ok && g.key === 'bad' && g.mode === 'static' && pics.length === 1 && /^bad/.test(pics[0]) && a.focus && !a.moving && a.top >= a.hd - 4 && a.top < a.vh * 0.5 && after.length === 0,
      w + ' px, «Bewegung reduzieren»: Clip startet nicht von selbst (' + auto.length + '), von Hand ja («' + hand.join(',') + '»); «Im Rundgang ansehen» zeigt Station 06 Bad in der ruhigen Darstellung (' + g.key + ', Bild ' + pics.join(',') + ', Bühne bei ' + a.top + ' px, Kopf bis ' + a.hd + ' px, Fokus auf dem Stationsknopf: ' + a.focus + '), danach spielt kein Clip mehr (' + after.length + ')');
    await hit('#reise a.mt-skip'); await p.waitForTimeout(700);
    const sk = await p.evaluate(() => { const h2 = document.querySelector('#leistungswelt h2'), r = h2.getBoundingClientRect(), hd = document.querySelector('header').getBoundingClientRect(); return { hash: location.hash, t: h2.textContent.replace(/\s+/g, ' ').trim(), top: Math.round(r.top), hd: Math.round(hd.bottom), vh: innerHeight }; });
    ok(sk.hash === '#leistungswelt' && sk.top >= sk.hd - 2 && sk.top < sk.vh * 0.6, w + ' px, «Bewegung reduzieren»: «Tour überspringen» führt direkt zu «' + sk.t + '» (Überschrift bei ' + sk.top + ' px, Kopf bis ' + sk.hd + ' px)');
    ERR.push(...errs); await c.close(); }

  /* ============ 12 · Stationsleiste nach dem Drehen; Überschriften ohne automatische Silbentrennung ============ */
  // Befunde des zweiten Durchgangs (WebKit und Firefox): Nach einer Breitenänderung blieb die Leiste stehen, wo sie für die alte
  // Breite stand (WebKit rastete sie per scroll-snap sogar auf eine fremde Station ein) – die aktive Station war angeschnitten oder
  // nicht mehr zu sehen. Und: Überschriften trugen «hyphens:auto»; Firefox trennte «Un-sere Verantwortung.», Chromium bei 320 px «für den nächs-ten Schritt».
  for (const [w, h] of [[440, 900], [390, 844], [768, 1024]]) { const c = await L.ctx(b, w, h, true), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(600);
    const bar = () => p.evaluate(() => { const o = document.querySelector('#reise .mt-nav ol'), on = o.querySelector('button[aria-current="step"]'), r = o.getBoundingClientRect(), c = on.getBoundingClientRect(), s = window.__MT.state();
      return { key: s.key, mode: s.mode, name: on.textContent.replace(/\u00AD/g, '').trim(), in: c.left >= r.left - 2 && c.right <= r.right + 2 && c.width > 0, l: Math.round(c.left - r.left), r: Math.round(c.right - r.left), w: Math.round(r.width), snap: getComputedStyle(o).scrollSnapType }; });
    const res = [], bad = [];
    for (const i of [5, 7, 0]) { await p.evaluate(i => window.__MT.show(i), i); await p.waitForTimeout(700);
      for (const [n, vw, vh] of [['hoch', w, h], ['quer', h, w], ['wieder hoch', w, h], ['quer', h, w], ['wieder hoch', w, h]]) { await p.setViewportSize({ width: vw, height: vh }); await p.waitForTimeout(650); const q = await bar();
        const good = q.key === KEYS[i] && q.in && /^none/.test(q.snap); res.push(good); if (!good) bad.push(`Station ${pad(i + 1)} ${n} ${vw}×${vh}: aktiv «${q.name}» (${q.key}) bei ${q.l}..${q.r} von ${q.w} px, Einrasten ${q.snap}`); } }
    ok(bad.length === 0, `${w}×${h} px: aktive Station bleibt nach jedem Drehen ganz in der Stationsleiste (${res.length} Zustände: Stationen 06, 08, 01 je hoch – quer – hoch – quer – hoch)` + (bad.length ? ' – ' + bad.slice(0, 4).join(' · ') : ''));
    if (w === 390) { await p.setViewportSize({ width: w, height: h }); await p.waitForTimeout(500);
      const hy = await p.evaluate(async () => { const out = []; const scan = pg => [...document.querySelectorAll('[data-page="' + pg + '"] h1, [data-page="' + pg + '"] h2, [data-page="' + pg + '"] h3, [data-page="' + pg + '"] h4')].forEach(e => { const cs = getComputedStyle(e), v = cs.hyphens || cs.webkitHyphens; if (v !== 'manual') out.push(pg + ' ' + e.tagName + ' «' + e.textContent.trim().slice(0, 30) + '»: ' + v); });
        let n = 0; for (const pg of ['start', 'leistungen', 'ueber', 'verwaltungen', 'offerte', 'impressum']) { location.hash = '#' + pg; await new Promise(r => setTimeout(r, 250)); n += document.querySelectorAll('[data-page="' + pg + '"] h1, [data-page="' + pg + '"] h2, [data-page="' + pg + '"] h3, [data-page="' + pg + '"] h4').length; scan(pg); }
        location.hash = '#technik'; await new Promise(r => setTimeout(r, 300)); const h1 = document.querySelector('[data-page="leistung"] h1'); return { out, n, soft: /Manage\u00ADment/.test(h1 ? h1.textContent : ''), t: h1 ? h1.textContent.replace(/\u00AD/g, '·').trim() : '' }; });
      ok(hy.out.length === 0 && hy.n >= 40 && hy.soft, `Überschriften trennen nur an festgelegten Stellen: ${hy.n} Überschriften auf sechs Seiten mit «hyphens: manual»${hy.out.length ? ' – abweichend: ' + hy.out.slice(0, 3).join(' · ') : ''}; weiche Trennstelle im Titel «${hy.t}»`); }
    ERR.push(...errs); await c.close(); }

  /* ============ 13 · Vorher-Nachher-Regler: Linie folgt dem Zeiger überall auf dem Bild, senkrechtes Wischen scrollt die Seite ============ */
  // (vorher ein unsichtbarer Schieberegler über dem Bild: Safari auf dem iPhone bewegt ihn nur am kleinen Griff)
  for (const [w, h, touch] of [[390, 844, true], [1440, 900, false]]) { const c = await L.ctx(b, w, h, touch), p = await c.newPage(); const errs = [];
    p.on('pageerror', e => errs.push(e.message)); await p.goto(URL + '#aufbereitung', { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(500);
    const sel = '[data-page="leistung"] .live-ba'; await p.evaluate(sel => document.querySelector(sel).scrollIntoView({ behavior: 'instant', block: 'center' }), sel); await p.waitForTimeout(400);
    const rd = () => p.evaluate(sel => { const el = document.querySelector(sel), r = el.querySelector('input[type=range]'), ln = el.querySelector('.ba-line').getBoundingClientRect(), bx = el.getBoundingClientRect();
      return { v: +r.value, line: Math.round(ln.left + ln.width / 2 - bx.left), x: bx.left, y: bx.top, w: bx.width, h: bx.height, sy: Math.round(scrollY), ta: getComputedStyle(el).touchAction }; }, sel);
    const s0 = await rd();
    if (touch) { const cdp = await c.newCDPSession(p); const T = (type, pts) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: pts });
      const y = s0.y + s0.h * 0.22, xa = s0.x + s0.w * 0.12, xb = s0.x + s0.w * 0.78; await T('touchStart', [{ x: xa, y }]); await p.waitForTimeout(40);
      for (let i = 1; i <= 12; i++) { await T('touchMove', [{ x: xa + (xb - xa) * i / 12, y: y + (i % 2) }]); await p.waitForTimeout(30); } const mid = await rd(); await T('touchEnd', []); await p.waitForTimeout(120); const s1 = await rd();
      const xs = s1.x + s1.w * 0.3, ys = s1.y + s1.h * 0.7; await T('touchStart', [{ x: xs, y: ys }]); await p.waitForTimeout(40);
      for (let i = 1; i <= 10; i++) { await T('touchMove', [{ x: xs + (i % 2), y: ys - 16 * i }]); await p.waitForTimeout(24); } await T('touchEnd', []); await p.waitForTimeout(700); const s2 = await rd();
      ok(/pan-y/.test(s0.ta) && s0.v === 50 && s1.v >= 76 && s1.v <= 80 && Math.abs(mid.line - mid.w * 0.78) <= 4 && s1.sy === s0.sy && s2.v === s1.v && s2.sy - s1.sy > 100,
        `${w} px, Vorher-Nachher-Regler mit dem Finger: waagrecht gezogen ab 12 % der Breite ${s0.v} → ${s1.v} (Linie bei ${mid.line} von ${Math.round(mid.w)} px, Seite steht); senkrecht gewischt: Seite scrollt ${s2.sy - s1.sy} px, Regler bleibt bei ${s2.v}`);
    } else { const y = s0.y + s0.h * 0.3; await p.mouse.move(s0.x + s0.w * 0.2, y);
      /* Unter der Maus vergrössert sich das Bild leicht (Hover, rund 3,5 %). Erst messen, wenn es steht, und die Linie mit dem Zeiger
         vergleichen – mit der Grösse von vorher lag «70 % der Breite» je nach Zeitpunkt bei 69 oder 70. */
      let h0 = await rd(); for (let i = 0; i < 25; i++) { await p.waitForTimeout(80); const n = await rd(); if (Math.abs(n.w - h0.w) < 0.05 && Math.abs(n.x - h0.x) < 0.05) break; h0 = n; }
      const xa = h0.x + h0.w * 0.2, xb = h0.x + h0.w * 0.7; await p.mouse.move(xa, y); await p.mouse.down(); await p.waitForTimeout(60); const a = await rd();
      await p.mouse.move(xb, y + 40, { steps: 8 }); await p.waitForTimeout(60); const m = await rd(); await p.mouse.up(); await p.waitForTimeout(60);
      await p.locator(sel + ' input[type=range]').focus(); for (let i = 0; i < 5; i++) await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(120); const k = await rd();
      ok(Math.abs(a.v - 20) <= 1 && Math.abs(a.x + a.line - xa) <= 4 && Math.abs(m.v - 70) <= 1 && Math.abs(m.x + m.line - xb) <= 4 && k.v === m.v - 5 && k.line < m.line,
        `${w} px, Vorher-Nachher-Regler: Maus drückt bei 20 % → ${a.v}, zieht bis 70 % → ${m.v} (Linie ${Math.round(Math.abs(m.x + m.line - xb))} px neben dem Zeiger, Bild unter der Maus ${Math.round(m.w)} px breit); Pfeiltasten → ${k.v}`); }
    ERR.push(...errs); await c.close(); }

  /* 14 Stark vergrösserte Schrift auf dem Handy (320 px, Textgrösse 200 %): Überschriften und Fliesstext brechen, statt die Seite breiter
        zu machen als das Fenster. Überschriften trennen sonst nur an festgelegten Stellen (hyphens:manual); passt ein Wortteil nicht in
        die Zeile, schaltet hyFit (p3b) für diese eine Überschrift die Trennung des Browsers zu (.hy-a). Bei normaler Schrift greift das nie. */
  { const c = await L.ctx(b, 320, 640, true), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.evaluate(() => document.fonts.ready);
    const look = async (pg, fs) => { await p.evaluate(f => { document.documentElement.style.fontSize = f; }, fs); await p.evaluate(h => { location.hash = '#' + h; }, pg); await p.waitForTimeout(600);
      return p.evaluate(() => { const hs = [...document.querySelectorAll('h1,h2,h3,h4')].filter(e => e.getClientRects().length > 0 && !e.classList.contains('sr')), sk = document.querySelector('.skip').getBoundingClientRect();
        return { sw: document.documentElement.scrollWidth, hy: hs.filter(e => e.classList.contains('hy-a')).length, cut: hs.filter(e => e.scrollWidth > e.clientWidth + 2).length, skip: Math.round(sk.bottom + scrollY) }; }); };
    const PG = ['start', 'verwaltungen', 'hauswartung', 'kontakt', 'offerte'], N = [], G = [];
    for (const pg of PG) N.push(await look(pg, ''));
    for (const pg of PG) G.push(await look(pg, '200%'));
    await p.evaluate(() => document.querySelector('.skip').focus()); await p.waitForTimeout(200);
    const sf = await p.evaluate(() => { const q = document.querySelector('.skip').getBoundingClientRect(); return { t: Math.round(q.top), l: Math.round(q.left), r: Math.round(q.right), h: Math.round(q.height) }; });
    await p.evaluate(() => document.activeElement.blur()); const Z = await look('verwaltungen', '');
    ok(N.every(x => x.sw <= 321 && x.hy === 0 && x.skip <= 0) && Z.hy === 0 && Z.sw <= 321,
      `320 px, normale Schrift: ${PG.length} Seiten ohne Überbreite, keine Überschrift mit Notfall-Trennung (${N.map(x => x.hy).join('/')}; nach der Rückkehr von 200 %: ${Z.hy}), Sprunglink ausserhalb des Bilds`);
    ok(G.every(x => x.sw <= 321 && x.cut === 0 && x.skip <= 0) && G.some(x => x.hy > 0),
      `320 px, Textgrösse 200 %: ${PG.length} Seiten ohne Überbreite (${G.map(x => x.sw).join('/')} px), kein Überschriftenwort ragt über seine Spalte, Notfall-Trennung an ${G.map(x => x.hy).join('/')} Überschriften, Sprunglink bleibt ausserhalb (Unterkante ${G.map(x => x.skip).join('/')} px)`);
    ok(sf.t >= 0 && sf.l >= 0 && sf.r <= 320 && sf.h > 40, `320 px, Textgrösse 200 %: Sprunglink mit Fokus ganz im Bild (oben ${sf.t} px, ${sf.l}–${sf.r} px, ${sf.h} px hoch)`);
    ERR.push(...errs); await c.close(); }

  /* 15 Fahrt bei vergrösserter Schrift (Textgrösse des Browsers, hier über die Schriftgrösse des Dokuments nachgestellt).
        Vorher: ab 115 % ragte «Tour überspringen» bei 360–390 px seitlich aus dem Bild, ab 130–150 % lagen «Zurück», «Weiter» und
        «Tour überspringen» hinter der Kontaktleiste, Knopftexte zerfielen mitten im Wort («Für Verwaltunge|n»).
        Jetzt: Die Bedienzeile bricht um; reicht die Bühne nicht, weichen zuerst Beschreibung und Überzeile (.mt-tight, Fahrt bleibt),
        dann gilt die ruhige Darstellung mit freier Höhe (.mt-flow: alles vollständig, die Seite scrollt normal).
        Entschieden wird für den engsten Zustand – den Seitenanfang mit noch hohem Kopf: Dort lag die Bedienzeile sonst bei
        360 × 640 und 375 × 667 mit 130 % Schrift 9–10 px hinter der Kontaktleiste (die Schleife unten misst direkt nach dem Laden). */
  { const c = await L.ctx(b, 360, 740, true), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500);
    const size = async f => { await p.evaluate(f => { document.documentElement.style.fontSize = f; }, f); await p.waitForTimeout(700); };
    /* je Station: Bedienelemente im freien Bereich zwischen Kopf und Kontaktleiste? Wörter in Knöpfen und Links ganz? */
    const seen = () => p.evaluate(() => { const W = innerWidth, q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), s = window.__MT.state(), sc = q('.mt-sc.on');
      const top = R(q('header')).bottom, mb = q('.mbar'), bot = mb && getComputedStyle(mb).visibility !== 'hidden' && R(mb).height ? R(mb).top : innerHeight, pin = R(q('.mt-pin'));
      const ctl = [...document.querySelectorAll('.mt-stepb'), q('.mt-skip')], acts = [...sc.querySelectorAll('.mt-acts a')], bad = [], rg = document.createRange();
      ctl.concat(acts).forEach(e => { const r = R(e), n = (e.textContent || '').replace(/\u00ad/g, '').trim().slice(0, 18);
        if (r.left < -1 || r.right > W + 1) bad.push(n + ' seitlich ' + Math.round(r.left) + '–' + Math.round(r.right));
        if (r.bottom > pin.bottom + 1) bad.push(n + ' von der Bühne abgeschnitten');
        if (!s.flow && (r.top < top - 1 || r.bottom > bot + 1)) bad.push(n + ' verdeckt (' + Math.round(r.top) + '–' + Math.round(r.bottom) + ', frei ' + Math.round(top) + '–' + Math.round(bot) + ')');
        const tw = document.createTreeWalker(e, 4); let t; while ((t = tw.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(t.data))) { let last = null;
          for (let i = 0; i < m[0].length; i++) { if (m[0][i] === '\u00ad') continue; rg.setStart(t, m.index + i); rg.setEnd(t, m.index + i + 1); const g = [...rg.getClientRects()].filter(x => x.width > 0).pop(); if (!g) continue;
            if (last !== null && g.top - last > 6 && !/[\u00ad\-]$/.test(m[0].slice(0, i))) bad.push('«' + m[0].slice(0, i) + '|' + m[0].slice(i) + '»'); last = g.top; } } } });
      const vis = x => { const e = sc.querySelector(x); return !!e && e.getClientRects().length > 0; };
      return { mode: s.mode, flow: s.flow, tight: s.tight, i: s.index, bad, sw: document.documentElement.scrollWidth, k: vis('.mt-k'), d: vis('.mt-d'), stage: Math.round(R(q('.mt-stage')).height), cls: q('#reise').className }; });
    const round = async () => { const out = []; for (const i of [0, 4, 5, 7]) { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); await p.waitForTimeout(450); out.push(await seen()); } return out; };
    const A = await round();
    ok(A.every(x => x.mode === 'scroll' && !x.flow && !x.tight && !x.bad.length && x.sw <= 361),
      `360 × 740, normale Schrift: Fahrt scrollgesteuert, weder knapp noch frei, Bedienzeile und Knöpfe an 4 Stationen im Bild ${A.map(x => x.bad.join(',')).filter(Boolean).slice(0, 3).join(' | ')}`);
    await size('130%'); const B = await round();
    ok(B.every(x => x.mode === 'scroll' && x.tight && !x.flow && !x.k && !x.d && !x.bad.length && x.sw <= 361 && x.i === [0, 4, 5, 7][B.indexOf(x)]),
      `360 × 740, Textgrösse 130 %: Fahrt bleibt scrollgesteuert in der knappen Darstellung (ohne Beschreibung und Überzeile, Bild ${B[0].stage} px), «Zurück», «Weiter», «Tour überspringen» und die Knöpfe an 4 Stationen ganz im Bild, kein Wort zerteilt ${B.map(x => x.bad.join(',')).filter(Boolean).slice(0, 3).join(' | ')}`);
    await p.evaluate(() => window.__MT.go(2, { instant: true })); await p.waitForTimeout(400);
    await size('200%'); const C0 = await seen();
    ok(C0.mode === 'static' && C0.flow && !C0.tight && C0.i === 2 && C0.k && !C0.bad.length && C0.sw <= 361,
      `360 × 740, Textgrösse 200 %: ruhige Darstellung mit freier Höhe (${C0.cls.replace('mt ', '')}), Station 03 bleibt, Text vollständig, nichts von der Bühne abgeschnitten, kein Wort zerteilt ${C0.bad.slice(0, 3).join(' | ')}`);
    /* alles erreichbar: «Tour überspringen» lässt sich über die Kontaktleiste scrollen und liegt frei; «Weiter» wechselt die Station */
    const reach = await p.evaluate(() => { const e = document.querySelector('.mt-skip'); e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(), mb = document.querySelector('.mbar').getBoundingClientRect(),
      hit = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return { top: Math.round(r.top), bot: Math.round(r.bottom), bar: Math.round(mb.top), hit: !!hit && (hit === e || e.contains(hit)) }; });
    await p.evaluate(() => { const e = document.querySelectorAll('.mt-stepb')[1]; e.scrollIntoView({ block: 'center', behavior: 'instant' }); }); await p.waitForTimeout(150);
    await p.locator('.mt-stepb').nth(1).tap({ timeout: 6000 }).catch(() => { });   /* nicht antippbar (verdeckt, ausserhalb des Bilds): als Fehlschlag melden, nicht abbrechen */
    await p.waitForTimeout(350); const C1 = await seen();
    ok(reach.hit && reach.bot <= reach.bar && C1.i === 3 && C1.mode === 'static',
      `360 × 740, Textgrösse 200 %: «Tour überspringen» frei über der Kontaktleiste erreichbar (${reach.top}–${reach.bot} px, Leiste ab ${reach.bar}), «Weiter» wechselt auf Station ${pad(C1.i + 1)}`);
    await p.evaluate(() => window.__MT.show(5)); await p.waitForTimeout(400); const C2 = await seen();
    await size(''); await p.waitForTimeout(500); const D = await seen(), ag = await agree(p);
    ok(C2.i === 5 && D.mode === 'scroll' && !D.flow && !D.tight && D.i === 5 && ag.ok && !D.bad.length,
      `360 × 740, zurück auf normale Schrift: Fahrt wieder scrollgesteuert an derselben Station (${pad(D.i + 1)} ${NAMES[D.i]}), Beschriftung und Stationsleiste stimmen überein`);
    ERR.push(...errs); await c.close(); }
  /* dazu niedrige Fenster bei normaler Schrift: iPhone SE mit eingeblendeten Browserleisten (375 × 553) behält die volle Fahrt
     (die Bedienfläche ragt dort am Seitenanfang 1,7 px in ihren eigenen unteren Abstand – das zählt nicht als «passt nicht»);
     390 × 540 fährt knapp; 390 × 500 hat keinen Platz für die stehende Bühne (vorher lag die Bedienzeile dort dauerhaft
     hinter der Kontaktleiste) */
  for (const [w, h, f, want, tight] of [[390, 844, '115%', 'scroll'], [375, 667, '130%', 'scroll'], [412, 915, '200%', 'scroll'], [320, 568, '130%', 'static'], [360, 640, '130%', 'static'],
    [375, 553, '100%', 'scroll', false], [390, 540, '100%', 'scroll', true], [390, 500, '100%', 'static']]) {
    const c = await L.ctx(b, w, h, true), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.addInitScript(f => { const s = () => { if (document.documentElement) document.documentElement.style.fontSize = f; }; s(); document.addEventListener('DOMContentLoaded', s); }, f);
    await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const W = innerWidth, q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), s = window.__MT.state(), pin = R(q('.mt-pin')), top = R(q('header')).bottom, bot = R(q('.mbar')).top, bad = [];
      [...document.querySelectorAll('.mt-stepb'), q('.mt-skip'), ...document.querySelectorAll('.mt-sc.on .mt-acts a')].forEach(e => { const r = R(e), n = (e.textContent || '').replace(/\u00ad/g, '').trim().slice(0, 18);
        if (r.left < -1 || r.right > W + 1) bad.push(n + ' seitlich'); if (r.bottom > pin.bottom + 1) bad.push(n + ' abgeschnitten'); if (!s.flow && (r.top < top - 1 || r.bottom > bot + 1)) bad.push(n + ' verdeckt'); });
      return { mode: s.mode, flow: s.flow, tight: s.tight, bad, sw: document.documentElement.scrollWidth, y: Math.round(scrollY) }; });
    ok(r.mode === want && r.flow === (want === 'static') && (tight === undefined || r.tight === tight) && !r.bad.length && r.sw <= w + 1 && r.y === 0,
      `${w} × ${h}, ${f === '100%' ? 'normale Schrift' : 'Textgrösse ' + f} von Anfang an (Seitenanfang, Kopf noch hoch, y ${r.y}): ${r.mode === 'scroll' ? 'Fahrt scrollgesteuert' + (r.tight ? ' (knapp)' : '') : 'ruhige Darstellung mit freier Höhe'}, Bedienzeile und Knöpfe im Bild bzw. vollständig, keine Überbreite ${r.bad.slice(0, 3).join(' | ')}`);
    ERR.push(...errs); await c.close(); }

  /* 16 Ruhige Darstellung und niedrige Fenster (drei Befunde des zweiten Durchgangs).
        a) «Bewegung reduzieren»: Am Seitenanfang lag die Bedienzeile auf dem Handy und bei 701–760 px Breite 46 px hinter der
           Kontaktleiste – eine spätere, gleich gewichtete Regel überschrieb die Bühnenhöhe ohne den Platz der Leiste.
        b) Handy quer (Fenster unter 430 px Höhe): Die Bühne war nur so hoch wie die sichtbare Fläche; Stationsleiste, Titel,
           Knöpfe und Bedienzeile waren abgeschnitten (300–526 px). Jetzt ist die Bühne so hoch wie ihr Inhalt.
        c) Vorschau mit Hinweisband: Das Band nahm der Bedienzeile am Seitenanfang kleiner Fenster den Platz (56–70 px hinter
           der Kontaktleiste). Jetzt gibt das Bild den Platz des Bands ab (--mt-band); öffentlich gibt es kein Band.
        Geladen wird wie öffentlich: Das Band ist schon im Dokument ausgeblendet, nicht erst nach dem Laden entfernt. */
  { const openR = async (w, h, o) => { o = o || {}; const c = await L.ctx(b, w, h, true, { reducedMotion: o.reduce ? 'reduce' : 'no-preference' }), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      if (!o.band) await p.route('**/*', async r => { if (r.request().resourceType() !== 'document') return r.continue(); const res = await r.fetch(); await r.fulfill({ response: res, body: (await res.text()).replace('</head>', '<style>.demo{display:none!important}</style></head>') }); });
      await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600); return { c, p, errs }; };
    /* Unterkante der tiefsten Schaltfläche gegen Kontaktleiste bzw. Fensterrand (under) und gegen die Bühne (cut) */
    const lage = p => p.evaluate(() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), s = window.__MT.state(), mb = q('.mbar'), bar = mb && getComputedStyle(mb).display !== 'none' && R(mb).height ? R(mb).top : innerHeight;
      const pin = R(q('.mt-pin')), ctl = [...document.querySelectorAll('.mt-stepb'), q('.mt-skip'), ...document.querySelectorAll('.mt-sc.on .mt-acts a')].filter(e => R(e).width > 0), lo = Math.max(...ctl.map(e => R(e).bottom)), d = q('.demo');
      return { mode: s.mode, flow: s.flow, i: s.index, y: Math.round(scrollY), under: +(lo - bar).toFixed(1), cut: +(lo - pin.bottom).toFixed(1), stage: Math.round(R(q('.mt-stage')).height), pinH: Math.round(pin.height),
        navOn: [...document.querySelectorAll('.mt-nav button')].findIndex(e => e.classList.contains('on')), sw: document.documentElement.scrollWidth, band: d ? Math.round(R(d).height) : 0 }; });
    const frei = (p, sel, k) => p.evaluate(([sel, k]) => { const e = document.querySelectorAll(sel)[k || 0]; if (!e) return false; e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r = e.getBoundingClientRect(), h = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2); return !!h && (h === e || e.contains(h) || h.contains(e)) && r.width > 0; }, [sel, k]);
    for (const [w, h] of [[375, 553], [390, 844], [740, 500]]) { const { c, p, errs } = await openR(w, h, { reduce: true }); const a = await lage(p);
      await p.locator('.mt-stepb').nth(1).tap({ timeout: 6000 }).catch(() => { }); await p.waitForTimeout(300); const z = await lage(p);
      ok(a.mode === 'static' && !a.flow && a.y === 0 && a.under <= 0.5 && a.cut <= 2 && a.sw <= w + 1 && z.i === 1 && z.navOn === 1 && z.under <= 0.5,
        `${w} × ${h}, «Bewegung reduzieren»: ruhige Darstellung, Bedienzeile am Seitenanfang frei über der Kontaktleiste (${-a.under} px Abstand, vorher 46 px dahinter), Bild ${a.stage} px, «Weiter» wechselt auf Station ${pad(z.i + 1)}`);
      ERR.push(...errs); await c.close(); }
    for (const [w, h] of [[667, 375], [844, 390]]) { const { c, p, errs } = await openR(w, h); const a = await lage(p);
      const vis = { Stationsleiste: await frei(p, '.mt-nav button.on'), Titel: await frei(p, '.mt-sc.on .mt-t'), Knopf: await frei(p, '.mt-sc.on .mt-acts a'), 'Tour überspringen': await frei(p, '.mt-skip'), Weiter: await frei(p, '.mt-stepb', 1) };
      await p.locator('.mt-stepb').nth(1).tap({ timeout: 6000 }).catch(() => { }); await p.waitForTimeout(300); const z = await lage(p);
      ok(a.mode === 'static' && !a.flow && a.cut <= 0.5 && a.pinH > h && a.sw <= w + 1 && Object.values(vis).every(Boolean) && z.i === 1 && z.navOn === 1 && z.cut <= 0.5,
        `${w} × ${h} (Handy quer): Bühne so hoch wie ihr Inhalt (${a.pinH} px, Bild ${a.stage} px), nichts abgeschnitten, Stationsleiste, Titel, Knöpfe und Bedienzeile lassen sich ins Bild holen, «Weiter» wechselt auf Station ${pad(z.i + 1)} ${Object.keys(vis).filter(k => !vis[k]).join(', ')}`);
      ERR.push(...errs); await c.close(); }
    { const { c, p, errs } = await openR(390, 844); await p.evaluate(() => window.__MT.go(4, { instant: true })); await rest(p, KEYS[4]); const a = await lage(p);
      await turn(p, 844, 390); const q = await lage(p), sk = await frei(p, '.mt-skip'), ti = await frei(p, '.mt-sc.on .mt-t');
      await turn(p, 390, 844); await rest(p); const z = await lage(p), ag = await agree(p);
      ok(a.mode === 'scroll' && a.i === 4 && q.mode === 'static' && q.i === 4 && q.navOn === 4 && q.cut <= 0.5 && sk && ti && z.mode === 'scroll' && z.i === 4 && ag.ok && z.under <= 0.5,
        `390 × 844 an Station 05 → quer → hochkant: quer bleibt Station ${pad(q.i + 1)} (Titel und «Tour überspringen» erreichbar, nichts abgeschnitten), zurück hochkant wieder scrollgesteuert an Station ${pad(z.i + 1)}`);
      ERR.push(...errs); await c.close(); }
    for (const [w, h, reduce] of [[375, 553, false], [320, 568, false], [375, 553, true]]) { const { c, p, errs } = await openR(w, h, { band: true, reduce }); const a = await lage(p);
      await p.evaluate(y => scrollTo({ top: y, behavior: 'instant' }), a.band + 40); await p.waitForTimeout(450); const z = await lage(p);
      ok(a.band > 40 && a.y === 0 && a.mode === (reduce ? 'static' : 'scroll') && a.under <= 0.5 && a.sw <= w + 1 && (reduce || (z.under <= 0.5 && z.stage > a.stage)),
        `${w} × ${h}, Vorschau mit Hinweisband (${a.band} px)${reduce ? ', «Bewegung reduzieren»' : ''}: Bedienzeile am Seitenanfang frei über der Kontaktleiste (${-a.under} px Abstand), das Bild gibt den Platz ab (${a.stage} px${reduce ? '' : ', nach dem Band ' + z.stage + ' px'})`);
      ERR.push(...errs); await c.close(); } }

  /* 17 Browser, die die Einheit «svh» nicht kennen (Safari vor 15.4, Chrome vor 108, Firefox vor 101).
        Vorher standen Zeilenpaare «height:calc(100vh - var(…)); height:calc(100svh - var(…))». Das wirkt nicht als Rückfall:
        Mit var() gilt die zweite Angabe beim Einlesen als gültig, die erste ist dann verworfen – und ohne «svh» bleibt gar
        keine Höhe. Nachgestellt (Einheit im Stylesheet durch eine unbekannte ersetzt): Die Bühne war bei 390 × 844 nur 501 statt
        709 px hoch, das Bild 96 statt 284 px; bei 1440 × 900 527 statt 803 px. Jetzt rechnen alle Höhen über --vh100
        (100vh, per @supports 100svh). Dazu eine Prüfung des Stylesheets selbst, damit das Muster nicht wiederkommt. */
  { const css = fs.readFileSync(path.join(SITE, 'site.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, ''), pairs = [], mixed = [];
    css.replace(/(?<![\w-])([a-z-]+):([^;{}]+);\s*\1:([^;{}]+)/g, (m, prop, a1, b1) => { if (/var\(/.test(b1)) pairs.push(prop + ':' + b1.trim().slice(0, 50)); return m; });
    css.replace(/(?<![\w-])([a-z-]+):([^;{}]+)/g, (m, prop, v) => { if (/\d(svh|dvh|lvh)\b/.test(v) && /var\(/.test(v)) mixed.push(prop + ':' + v.trim().slice(0, 50)); return m; });
    ok(!pairs.length && !mixed.length && /@supports \(height:100svh\)\{:root\{--vh100:100svh\}\}/.test(css) && /--vh100:100vh/.test(css),
      `Stylesheet: keine Rückfallzeile vor einer Angabe mit var() (dort wirkungslos), keine Höhe mit «svh» und var() in einer Angabe; --vh100 ist 100vh und nur mit @supports 100svh ${pairs.concat(mixed).slice(0, 3).join(' | ')}`);
    const pinH = async (w, h, kill) => { const c = await L.ctx(b, w, h, w < 1000), p = await c.newPage(); const errs = []; p.on('pageerror', e => errs.push(e.message));
      await p.route('**/*', async r => { const t = r.request().resourceType(); if (t !== 'document' && t !== 'stylesheet') return r.continue(); const res = await r.fetch(); let body = await res.text();
        if (t === 'document') body = body.replace('</head>', '<style>.demo{display:none!important}</style></head>'); else if (kill) body = body.replace(/svh/g, 'zzh'); await r.fulfill({ response: res, body }); });
      await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600);
      const m = await p.evaluate(() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), mb = q('.mbar'), bar = mb && getComputedStyle(mb).display !== 'none' && R(mb).height ? R(mb).top : innerHeight;
        return { mode: window.__MT.state().mode, pin: Math.round(R(q('.mt-pin')).height), stage: Math.round(R(q('.mt-stage')).height), under: +(Math.max(...[...document.querySelectorAll('.mt-stepb'), q('.mt-skip')].map(e => R(e).bottom)) - bar).toFixed(1), vh: getComputedStyle(document.documentElement).getPropertyValue('--vh100').trim() }; });
      ERR.push(...errs); await c.close(); return m; };
    for (const [w, h] of [[390, 844], [1440, 900]]) { const a = await pinH(w, h, false), z = await pinH(w, h, true);
      ok(a.vh === '100svh' && z.vh === '100vh' && z.mode === 'scroll' && Math.abs(z.pin - a.pin) <= 1 && Math.abs(z.stage - a.stage) <= 1 && z.pin > h * 0.8 && z.under <= 0.5,
        `${w} × ${h}, Einheit «svh» unbekannt (nachgestellt): Bühne ${z.pin} px wie mit «svh» (${a.pin} px), Bild ${z.stage} px, Bedienzeile frei – Höhe über --vh100 = ${z.vh}`); } }

  /* 18 Kopf mit Desktop-Menü bei vergrösserter Schrift. Vorher: Die Menüpunkte konnten nur bis zu ihrem längsten Wort
        schrumpfen, danach lief das Menü unter den Knopf «Offerte anfragen» – «Kontakt» lag bei 200 % Schrift zwischen 981 und
        1200 px ganz dahinter (130 px), bei 150 % und 981 px 31 px. Das Aufklappmenü «Leistungen» war bei 200 % 1071 px hoch,
        die untersten Einträge lagen unter dem Fensterrand und liessen sich nicht ins Bild holen. Jetzt bricht das Menü in
        eine zweite Zeile um, das Aufklappmenü liegt darüber und scrollt in sich. Bei normaler Schrift bleibt alles gleich. */
  { const openH = async (w, h, fsz) => { const c = await L.ctx(b, w, h, false), p = await c.newPage(); p.on('pageerror', e => ERR.push(e.message));
      await p.route('**/*', async r => { if (r.request().resourceType() !== 'document') return r.continue(); const res = await r.fetch();
        await r.fulfill({ response: res, body: (await res.text()).replace('</head>', '<style>.demo{display:none!important}html{font-size:' + fsz + '% !important}</style></head>') }); });
      await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); return { c, p }; };
    const kopf = p => p.evaluate(() => { const W = innerWidth, out = [];
      const box = e => { const rg = document.createRange(); rg.selectNodeContents(e); const rs = [...rg.getClientRects()].filter(q => q.width > 0 && q.height > 0), er = e.getBoundingClientRect(); if (!rs.length) return er;
        return { left: Math.min(er.left, ...rs.map(q => q.left)), right: Math.max(er.right, ...rs.map(q => q.right)), top: Math.min(er.top, ...rs.map(q => q.top)), bottom: Math.max(er.bottom, ...rs.map(q => q.bottom)) }; };
      const els = [...document.querySelectorAll('.hdr .logo, .nav>a, .nav>div>button, .hdr .btn.top')].filter(e => e.getClientRects().length), it = els.map(e => ({ n: (e.textContent || 'Logo').trim().replace(/\s+/g, ' ').slice(0, 16) || 'Logo', b: box(e) }));
      for (let i = 0; i < it.length; i++) for (let k = i + 1; k < it.length; k++) { const a = it[i].b, c = it[k].b, ox = Math.min(a.right, c.right) - Math.max(a.left, c.left), oy = Math.min(a.bottom, c.bottom) - Math.max(a.top, c.top); if (ox > 1 && oy > 1) out.push(it[i].n + ' × ' + it[k].n + ' ' + Math.round(ox) + ' px'); }
      const txt = e => { const rg = document.createRange(); rg.selectNodeContents(e); return Math.min(...[...rg.getClientRects()].filter(q => q.width > 0 && q.height > 0).map(q => q.top)); };
      const nav = [...document.querySelectorAll('.nav>a, .nav>div>button')], tops = nav.map(e => Math.round(e.getBoundingClientRect().top)), tt = nav.map(e => Math.round(txt(e)));
      return { out, n: it.length, rows: new Set(tops).size, hdr: Math.round(document.querySelector('header').getBoundingClientRect().height), sw: document.documentElement.scrollWidth, iw: W, minTop: Math.min(...tt), compact: document.body.classList.contains('hdr-compact') }; });
    for (const w of [981, 1440]) { const { c, p } = await openH(w, 800, 100), k = await kopf(p); await p.click('#ddBtn'); await p.waitForTimeout(400);
      const d = await p.evaluate(() => { const q = document.getElementById('ddLeistungen'), r = q.getBoundingClientRect(); return { open: !q.hidden, bot: Math.round(r.bottom), sc: q.scrollHeight - q.clientHeight, ih: innerHeight }; });
      ok(k.n === 6 && k.rows === 1 && k.hdr === 133 && !k.out.length && k.sw <= k.iw + 1 && d.open && d.bot <= d.ih && d.sc <= 1,
        `${w} px, normale Schrift: Desktop-Menü in einer Zeile (${k.rows}), Kopf ${k.hdr} px wie bisher, nichts überdeckt ${k.out.join(' | ')}; Aufklappmenü ganz im Fenster (bis ${d.bot} von ${d.ih} px) und ohne eigenes Scrollen (${d.sc} px)`); await c.close(); }
    for (const [w, fsz] of [[981, 150], [1024, 200], [1200, 200], [1440, 200]]) { const { c, p } = await openH(w, 800, fsz), k = await kopf(p);
      ok(k.n === 6 && !k.out.length && k.sw <= k.iw + 1, `${w} px, Textgrösse ${fsz} %: Logo, alle vier Menüpunkte und «Offerte anfragen» überdecken sich nicht (Menü in ${k.rows} Zeilen, Kopf ${k.hdr} px), Seite nicht breiter als das Fenster ${k.out.join(' | ')}`); await c.close(); }
    { const { c, p } = await openH(1024, 800, 200); await p.mouse.move(512, 500); for (let i = 0; i < 5; i++) { await p.mouse.wheel(0, 100); await p.waitForTimeout(80); } await p.waitForTimeout(700); const k = await kopf(p);
      ok(k.compact && k.minTop >= 0 && !k.out.length, `1024 px, Textgrösse 200 %, kompakter Kopf nach dem Scrollen: beide Menüzeilen ganz im sichtbaren Teil (oberster Text bei ${k.minTop} px), nichts überdeckt ${k.out.join(' | ')}`);
      await p.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(500); await p.click('#ddBtn'); await p.waitForTimeout(450);
      const d = await p.evaluate(() => { const q = document.getElementById('ddLeistungen'), r = q.getBoundingClientRect(), kt = [...document.querySelectorAll('.nav>a')].pop(), kr = kt.getBoundingClientRect(), el = document.elementFromPoint(kr.left + kr.width / 2, kr.top + kr.height / 2);
        return { open: !q.hidden, bot: Math.round(r.bottom), ih: innerHeight, sc: q.scrollHeight - q.clientHeight, over: !!el && q.contains(el), row2: kr.bottom > r.top + 10 && kr.top < r.bottom, n: q.querySelectorAll('a').length }; });
      /* Liegt der Eintrag unter dem Fensterrand (so war es vorher), lässt er sich nicht anklicken: als Befund melden, nicht abbrechen */
      const last = p.locator('#ddLeistungen a').last(), href = await last.getAttribute('href'); let reach = true; try { await last.scrollIntoViewIfNeeded({ timeout: 4000 }); } catch (e) { reach = false; } await p.waitForTimeout(250);
      const lr = await p.evaluate(() => { const q = document.getElementById('ddLeistungen'), r = q.getBoundingClientRect(), a = [...q.querySelectorAll('a')].pop().getBoundingClientRect(); return { in: a.top >= r.top - 1 && a.bottom <= r.bottom + 1 && a.bottom <= innerHeight, y: Math.round(scrollY) }; });
      try { await last.click({ timeout: 4000 }); } catch (e) { reach = false; } await p.waitForTimeout(600); const hash = await p.evaluate(() => location.hash);
      ok(d.open && d.bot <= d.ih && d.sc > 50 && d.row2 && d.over && lr.in && lr.y === 0 && reach && hash === href,
        `1024 px, Textgrösse 200 %, Aufklappmenü «Leistungen»: endet im Fenster (${d.bot} von ${d.ih} px), liegt über der zweiten Menüzeile, scrollt in sich (${d.sc} px), der letzte der ${d.n} Einträge lässt sich ins Bild holen (Seite bleibt bei y ${lr.y}) und öffnet ${hash}`); await c.close(); }
    /* Wandernde Markierung unter dem Menüpunkt (.nav-ind, hängt an der Unterkante des Menüs): einzeilig direkt unter dem Punkt wie
       bisher – mit einem Innenabstand am Menü sass sie 18 px zu tief –, im umbrochenen Menü unter der Zeile des Punkts. */
    for (const [w, fsz, zeilen] of [[1280, 100, 1], [1024, 200, 2]]) { const { c, p } = await openH(w, 800, fsz);
      const its = await p.evaluate(() => [...document.querySelectorAll('.nav>a,.nav>.dd>button')].map(a => { const r = a.getBoundingClientRect(); return { x: r.left, w: r.width, top: r.top, bot: r.bottom }; })), res = [];
      for (const it of its) { await p.mouse.move(it.x + it.w / 2, it.top + 12); await p.waitForTimeout(450);
        res.push(await p.evaluate(it => { const i = document.querySelector('.nav-ind'), r = i.getBoundingClientRect(); return { op: +getComputedStyle(i).opacity, dy: +(r.top - it.bot).toFixed(1), dx: Math.round(r.left - it.x), dw: Math.round(r.width - it.w) }; }, it)); }
      const rows = new Set(its.map(i => Math.round(i.top))).size;
      ok(res.length === 4 && rows === zeilen && res.every(r => r.op === 1 && r.dy >= 2 && r.dy <= 6 && Math.abs(r.dx) <= 1 && Math.abs(r.dw) <= 2),
        `${w} px, Textgrösse ${fsz} %: Markierung unter dem Menüpunkt, auf den die Maus zeigt – Menü in ${rows} Zeile(n), Abstand zur Unterkante des Punkts ${res.map(r => r.dy).join(' / ')} px, gleiche Lage und Breite wie der Punkt`); await c.close(); }
    /* Die Markierung folgt dem Menü, wenn es sich ohne Eingabe ändert (Schrift trifft spät ein, Schriftgrösse, Umbruch, Fensterbreite):
       Vorher wurde sie nur beim Laden, beim Seitenwechsel und unter der Maus gesetzt – nach spät eintreffender Schrift stand sie
       18 px neben dem Menüpunkt, nach einer Grössenänderung 79 px. */
    { const c = await L.ctx(b, 1280, 800, false), p = await c.newPage(); p.on('pageerror', e => ERR.push(e.message));
      await p.goto(URL + '#kontakt', { waitUntil: 'load' }); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(900);
      const mk = () => p.evaluate(() => { const i = document.querySelector('.nav-ind'), r = i.getBoundingClientRect(), a = document.querySelector('.nav a[aria-current="page"]'), q = a.getBoundingClientRect(); return { op: +getComputedStyle(i).opacity, dx: +(r.left - q.left).toFixed(1), dw: +(r.width - q.width).toFixed(1), dy: +(r.top - q.bottom).toFixed(1), w: Math.round(q.width), rows: new Set([...document.querySelectorAll('.nav>a,.nav>.dd>button')].map(e => Math.round(e.getBoundingClientRect().top))).size }; });
      const good = m => m.op === 1 && Math.abs(m.dx) <= 1 && Math.abs(m.dw) <= 2 && m.dy >= 2 && m.dy <= 6;
      const m0 = await mk(); await p.evaluate(() => { document.documentElement.style.fontSize = '125%'; }); await p.waitForTimeout(900); const m1 = await mk();
      await p.evaluate(() => { document.documentElement.style.fontSize = '200%'; }); await p.setViewportSize({ width: 1024, height: 800 }); await p.waitForTimeout(900); const m2 = await mk();
      await p.evaluate(() => { document.documentElement.style.fontSize = ''; }); await p.setViewportSize({ width: 1280, height: 800 }); await p.waitForTimeout(900); const m3 = await mk();
      ok(good(m0) && good(m1) && good(m2) && good(m3) && m1.w > m0.w && m2.rows === 2 && m3.rows === 1,
        `Markierung folgt dem Menü ohne Eingabe (Seite «Kontakt», 1280 px): nach dem Laden ${m0.dx}/${m0.dw} px neben dem Punkt, Schrift 125 % ${m1.dx}/${m1.dw} px, 200 % bei 1024 px (Menü in ${m2.rows} Zeilen) ${m2.dx}/${m2.dw} px, zurück ${m3.dx}/${m3.dw} px (Lage/Breite gegen den Menüpunkt)`); await c.close(); } }

  /* 19 Lesbarkeit der Beschriftung über dem Bild (Desktop, Tablet quer). Vorher stand die Schrift direkt auf dem Bild, nur
        mit dem Verlauf von unten: Überzeile und dünner Titel lagen je nach Station vor hellem Himmel oder heller Wand
        (1280 × 720, Station 08: Überzeile 1,05 : 1; freie Darstellung bei 200 % Schrift: Titel 0,91 : 1). Jetzt liegt
        hinter dem Textblock eine weich auslaufende Abdunkelung, die Punkte im Bild liegen darüber. Gemessen wird der
        Kontrast jeder Textzeile gegen das wirklich Gezeichnete, an der hellsten Stelle hinter der Zeile (lib.js → lesbar;
        Text-Schatten zählen nicht mit). Auf dem Handy und dem Tablet hochkant steht der Text unter dem Bild auf dunklem
        Grund – dort gibt es die Abdunkelung nicht. */
  { const openL = async (w, h, fsz, touch) => { const c = await L.ctx(b, w, h, !!touch), p = await c.newPage(), hp = await c.newPage(); p.on('pageerror', e => ERR.push(e.message));
      await p.route('**/*', async r => { if (r.request().resourceType() !== 'document') return r.continue(); const res = await r.fetch();
        await r.fulfill({ response: res, body: (await res.text()).replace('</head>', '<style>.demo{display:none!important}html{font-size:' + fsz + '% !important}</style></head>') }); });
      await p.goto(URL, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(600); await p.bringToFront(); return { c, p, hp }; };
    const scrim = p => p.evaluate(() => { const r = document.getElementById('reise'), sc = r.querySelector('.mt-sc.on'), q = getComputedStyle(sc, '::before'), s = window.__MT.state(), ui = r.querySelector('.mt-ui');
      return { has: q.content !== 'none' && q.content !== 'normal' && q.position === 'absolute', bg: q.backgroundColor, pe: q.pointerEvents, z: getComputedStyle(r.querySelector('.mt-hot')).zIndex, uiz: getComputedStyle(ui).zIndex,
        w: Math.round(sc.getBoundingClientRect().width), stage: s.flow ? 'frei' : s.tight ? 'knapp' : s.mode === 'scroll' ? 'Fahrt' : 'ruhig' }; });
    for (const [w, h, fsz, want, mk, mt, md] of [[1280, 720, 100, 'Fahrt', 3, 4, 4.5], [1024, 768, 100, 'Fahrt', 3, 4, 4.5], [1280, 720, 200, 'frei', 3, 4, 4], [1440, 900, 200, 'knapp', 3, 4, 4]]) {
      const { c, p, hp } = await openL(w, h, fsz), sc = await scrim(p), R = await L.lesbar(p, hp, 1100); const worst = {}; let hv = 0, hu = 0;
      for (const s of R) { hv += s.hots[0]; hu += s.hots[1]; for (const e of s.els) { const q = worst[e.k] || (worst[e.k] = { v: 99, st: 0 }); if (e.hell < q.v) { q.v = e.hell; q.st = s.i + 1; } } }
      const lim = { 'Überzeile': mk, 'Titel': mt, 'Text': md }, keys = Object.keys(worst), good = keys.length > 0 && keys.every(k => worst[k].v >= lim[k]);
      ok(sc.stage === want && sc.has && sc.pe === 'none' && +sc.z > +sc.uiz && R.length === 8 && good && hv > 0 && hu === hv,
        `${w} × ${h}, Textgrösse ${fsz} % (${sc.stage}): Abdunkelung hinter dem Textblock, Kontrast an der hellsten Stelle über alle ${R.length} Stationen mindestens ${keys.map(k => k + ' ' + worst[k].v.toFixed(2) + ' : 1 (Station ' + pad(worst[k].st) + ', verlangt ' + lim[k] + ')').join(' · ')}; Punkte im Bild liegen darüber (${hu} von ${hv} mit und ohne Abdunkelung gleich hell)`);
      await c.close(); }
    for (const [w, h, name] of [[390, 844, 'Handy'], [768, 1024, 'Tablet hochkant']]) { const { c, p } = await openL(w, h, 100, true), sc = await scrim(p);
      ok(sc.stage === 'Fahrt' && !sc.has, `${w} × ${h} (${name}): Text steht unter dem Bild auf dunklem Grund – keine Abdunkelung am Textblock`); await c.close(); } }

  ok(ERR.length === 0, 'keine JS-Fehler ' + ERR.slice(0, 4).join(' | '));
  await b.close(); srv.close();
  console.log(log.join('\n')); const fl = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt40: ' + (log.length - fl) + '/' + log.length + ' bestanden'); if (fl) process.exitCode = 1;
})();
