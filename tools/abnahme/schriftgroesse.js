// Fahrt bei vergrösserter Schrift (Textgrösse des Browsers, hier über die Schriftgrösse der Seite nachgestellt):
// Bleiben Titel, Knöpfe, «Zurück», «Weiter», «Tour überspringen» und die Stationsleiste an jeder Station bedienbar –
// im Bild unter dem Kopf und über der Kontaktleiste, nicht abgeschnitten, kein Wort eines Knopfs mitten im Wort zerteilt,
// die Seite nicht breiter als das Fenster? Zuerst der engste Zustand (ganz am Seitenanfang, Kopf noch hoch), dann jede Station.
// Dazu je Ansicht die Stufe der Fahrt:
//   Fahrt  – scrollgesteuert, alles sichtbar
//   knapp  – scrollgesteuert, Beschreibung und Überzeile weichen (.mt-tight)
//   frei   – ruhige Darstellung mit freier Höhe (.mt-flow): die Seite scrollt normal, Stationen über Knöpfe und Stationsleiste
// Aufruf: node tools/abnahme/schriftgroesse.js <site> [ansichten z. B. 320x568,360x640] [stufen z. B. 100,130,150] [band]
//   «band»: das Hinweisband der Vorschau bleibt stehen (sonst wird wie in der öffentlichen Fassung ohne Band gemessen)
// Simulation in Chromium. Die Textgrösse des Betriebssystems auf einem echten Gerät ist damit nicht geprüft.
const L = require('./lib.js');
const VS = (process.argv[3] || '320x568,320x800,360x640,360x740,360x800,390x844,412x915,430x932,768x1024,1280x720').split(',').map(s => s.split('x').map(Number));
const FS = (process.argv[4] || '100,115,130,150,200').split(',').map(Number), BAND = process.argv[5] === 'band';
(async () => { const { srv, url } = await L.serve(process.argv[2] || 'dist/site'); const b = await L.chromium.launch(); let bad = 0, n = 0; const tab = {}, notes = [];
  for (const [w, h] of VS) for (const fs of FS) { const c = await L.ctx(b, w, h, w < 1000), p = await c.newPage();
    await p.addInitScript(f => { const s = () => { if (document.documentElement) document.documentElement.style.fontSize = f + '%'; }; s(); document.addEventListener('DOMContentLoaded', s); }, fs);
    await p.goto(url + 'index.html', { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT);
    if (BAND) await p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); }); else await L.prep(p);
    await p.evaluate(() => document.fonts.ready); await p.waitForTimeout(500); const rows = [], modes = [], stg = [];
    const N = await p.evaluate(() => window.__MT.state().n);
    /* engster Zustand: ganz am Seitenanfang, der Kopf ist noch hoch (in der Vorschau steht darüber das Hinweisband) */
    await p.evaluate(() => scrollTo({ top: 0, behavior: 'instant' })); await p.waitForTimeout(350);
    const t0 = await p.evaluate(() => { const q = s => document.querySelector(s), R = e => e.getBoundingClientRect(), s = window.__MT.state(), mb = q('.mbar'), bot = mb && getComputedStyle(mb).display !== 'none' && getComputedStyle(mb).visibility !== 'hidden' && R(mb).height ? R(mb).top : innerHeight;
      const ctl = [...document.querySelectorAll('.mt-stepb'), q('.mt-skip'), ...document.querySelectorAll('.mt-sc.on .mt-acts a')].filter(e => e.getClientRects().length);
      /* Mit Band (Vorschau): Wo das Bild über der Beschriftung steht (Handy, Tablet hochkant), gibt es den Platz des Bands ab –
         solange das Band nicht höher ist als die Mindesthöhe des Bilds, muss die Bedienung auch dort frei bleiben. */
      const d = q('.demo'), col = getComputedStyle(q('.mt-pin')).display === 'flex';
      return { flow: !!s.flow, under: Math.round(Math.max(...ctl.map(e => R(e).bottom)) - bot), stage: Math.round(R(q('.mt-stage')).height), band: d ? Math.round(R(d).height) : 0, give: col }; });
    const top0 = !t0.flow && t0.under > 1 ? 'am Seitenanfang liegt die Bedienung ' + t0.under + ' px hinter der Kontaktleiste bzw. unter dem Rand (Bild ' + t0.stage + ' px' + (BAND ? ', Band ' + t0.band + ' px' : '') + ')' : '';
    n++; if (top0) { if (BAND && !(t0.give && t0.stage > 1)) notes.push(w + '×' + h + ' / ' + fs + ' %: ' + top0); else { bad++; rows.push('    Seitenanfang: ' + top0); } }   /* Hinweis statt Befund: das Bild hat schon alles abgegeben (Band höher als seine Mindesthöhe) oder steht hinter der Beschriftung */
    for (let i = 0; i < N; i++) { await p.evaluate(i => window.__MT.show(i), i);
      await p.waitForFunction(() => { const s = window.__MT.state(); return !s.moving && Math.abs(s.lag || 0) < .01; }, null, { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(450);
      const r = await p.evaluate(() => { const W = innerWidth, H = innerHeight, q = s => document.querySelector(s), R = e => e ? e.getBoundingClientRect() : null;
        const vis = e => { if (!e) return false; const cs = getComputedStyle(e); return e.getClientRects().length > 0 && cs.visibility !== 'hidden' && +cs.opacity > .05; };
        const hdr = q('header'), mbar = q('.mbar'), top = hdr ? R(hdr).bottom : 0, bot = vis(mbar) ? R(mbar).top : H, out = [], sc = q('.mt-sc.on'), st = window.__MT.state(), flow = !!st.flow;
        /* Titel und Text nehmen keine Zeiger an (pointer-events:none, damit die Punkte im Bild darunter klickbar bleiben) – für die
           Probe «liegt etwas darüber?» müssen sie kurz selbst treffbar sein, sonst meldet die Probe auf dem Desktop das Bild dahinter. */
        const hit = e => { const pe = e.style.pointerEvents; e.style.pointerEvents = 'auto'; const r = R(e), el = document.elementFromPoint(Math.min(W - 2, Math.max(2, r.left + r.width / 2)), r.top + r.height / 2); e.style.pointerEvents = pe;
          return !!el && (el === e || e.contains(el) || el.contains(e)); };
        const chk = (name, e, need) => { if (!e || !vis(e)) { if (need) out.push(name + ' fehlt'); return null; }
          if (flow) {   // freie Darstellung: jedes Element muss sich ins Bild holen lassen und darf weder abgeschnitten noch verdeckt sein
            e.scrollIntoView({ block: 'center', behavior: 'instant' }); const r2 = R(e), top2 = hdr ? R(hdr).bottom : 0, bot2 = vis(mbar) ? R(mbar).top : H, pr = R(q('.mt-pin'));
            if (r2.left < -1 || r2.right > W + 1) out.push(name + ' ragt seitlich hinaus (' + Math.round(r2.left) + '–' + Math.round(r2.right) + ')');
            if (r2.bottom > pr.bottom + 1 || r2.top < pr.top - 1) out.push(name + ' von der Bühne abgeschnitten');
            if (r2.height <= bot2 - top2 && (r2.top < top2 - 1 || r2.bottom > bot2 + 1)) out.push(name + ' lässt sich nicht ins Bild scrollen (' + Math.round(r2.top) + '–' + Math.round(r2.bottom) + ', frei ' + Math.round(top2) + '–' + Math.round(bot2) + ')');
            else if (r2.height <= bot2 - top2 && !hit(e)) out.push(name + ' verdeckt');
            return null; }
          const r = R(e); if (r.left < -1 || r.right > W + 1) out.push(name + ' ragt seitlich hinaus (' + Math.round(r.left) + '–' + Math.round(r.right) + ')');
          if (r.top < top - 1) out.push(name + ' unter dem Kopf (' + Math.round(r.top) + ' < ' + Math.round(top) + ')');
          if (r.bottom > bot + 1) out.push(name + ' hinter der Kontaktleiste bzw. unten hinaus (' + Math.round(r.bottom) + ' > ' + Math.round(bot) + ')'); return r; };
        const steps = [...document.querySelectorAll('.mt-steps .mt-stepb')]; const rp = chk('Zurück', steps[0], true), rn = chk('Weiter', steps[1], true), rs = chk('Tour überspringen', q('.mt-skip'), true);
        const rt = chk('Titel', sc && sc.querySelector('.mt-t'), true), rd = chk('Text', sc && sc.querySelector('.mt-d'), false); const acts = sc ? [...sc.querySelectorAll('.mt-acts a')] : []; const ra = acts.map((a, k) => chk('Knopf ' + (k + 1), a, true));
        const nav = chk('Stationsleiste', q('.mt-nav'), true); const ctlTop = flow ? 1e9 : Math.min(...[rp, rn, rs].filter(Boolean).map(r => r.top));
        if (!flow) ra.concat([rt, rd]).filter(Boolean).forEach((r, k) => { if (r.bottom > ctlTop + 1) out.push((k < ra.length ? 'Knopf ' + (k + 1) : k === ra.length ? 'Titel' : 'Text') + ' überlappt die Bedienzeile (' + Math.round(r.bottom) + ' > ' + Math.round(ctlTop) + ')'); });
        if (nav && rt && rt.top < nav.bottom - 1 && rt.bottom > nav.top + 1 && rt.left < nav.right - 1 && rt.right > nav.left + 1) out.push('Titel überlappt die Stationsleiste');   /* auf dem Desktop steht die Leiste als Tafel neben dem Text: nur wirkliche Überdeckung zählt */
        // Wörter in Knöpfen und Links: mitten im Wort auf zwei Zeilen, ohne dass dort eine Trennstelle steht
        const rg = document.createRange(); [...acts, ...steps, q('.mt-skip')].filter(Boolean).forEach(e => { const tw = document.createTreeWalker(e, 4); let nd;
          while ((nd = tw.nextNode())) { const t = nd.data, re = /[^\s]+/g; let m; while ((m = re.exec(t))) { let last = null;
            for (let i = 0; i < m[0].length; i++) { if (m[0][i] === '\u00AD') continue; rg.setStart(nd, m.index + i); rg.setEnd(nd, m.index + i + 1); const g = [...rg.getClientRects()].filter(x => x.width > 0).pop(); if (!g) continue;
              if (last !== null && g.top - last > 6 && !/[\u00AD\-]$/.test(m[0].slice(0, i))) out.push('«' + m[0].slice(0, i) + '|' + m[0].slice(i) + '» zerteilt'); last = g.top; } } } });
        const img = q('.mt-stage'); if (document.documentElement.scrollWidth > W + 1) out.push('Seite breiter als das Fenster (' + document.documentElement.scrollWidth + ')');
        return { i: st.index, out, stage: img ? Math.round(R(img).height) : 0, m: flow ? 'frei' : st.mode === 'static' ? 'ruhig' : st.tight ? 'knapp' : 'Fahrt' }; });
      n++; if (r.i !== i) r.out.unshift('aktiv ist Station ' + (r.i + 1));
      if (r.out.length) { bad++; rows.push('    Station ' + (i + 1) + ', Bild ' + r.stage + ' px: ' + r.out.join(' · ')); } modes.push(r.m); stg.push(r.stage); }
    const mm = [...new Set(modes)].join('/'); (tab[w + '×' + h] = tab[w + '×' + h] || []).push(fs + ' % ' + mm);
    console.log(w + '×' + h + ' / ' + fs + ' %' + (BAND ? ' mit Band' : '') + ' [' + mm + ', Bild ' + Math.min(...stg) + '–' + Math.max(...stg) + ' px]: ' + (rows.length ? 'FEHL ' + rows.length + ' Ansichten mit Befund\n' + rows.join('\n') : 'ok')); await c.close(); }
  console.log('\nStufe je Ansicht:'); Object.keys(tab).forEach(k => console.log('  ' + k + ': ' + tab[k].join(' · ')));
  if (notes.length) console.log('\nNur in der Vorschau (das Hinweisband nimmt am Seitenanfang mehr Platz, als das Bild abgeben kann, bzw. das Bild steht hinter der Beschriftung; die öffentliche Fassung hat kein Band) – kein Befund:\n  ' + notes.join('\n  '));
  console.log('\nSumme: ' + bad + ' von ' + n + ' Ansichten mit Befund (je Fenstergrösse und Schriftstufe: Seitenanfang und alle Stationen)'); await b.close(); srv.close(); process.exit(bad ? 1 : 0); })();
