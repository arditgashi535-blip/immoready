// t35 – Medienrundgang (Cinematic Final): fotorealistische Bilder + Übergangsvideos statt 3D, sobald alle Szenenbilder vorliegen.
// Baut eine Prüffassung mit Prüfbildern (tests/fixtures/tour-media, deutlich als Prüfbild beschriftet) in einen temporären Ordner
// und prüft echtes Verhalten im Browser: Einstieg, Video-Übergang abspielen und überspringen, Vor/Zurück, Raumwahl, Hotspots,
// Technikraum, Ereignisse, Handy ohne Scrollen, Wischen, «Bewegung reduzieren». Ohne Medien: 3D-Rundgang bleibt (Rückfall).
const { chromium } = require('playwright');
const { execFileSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const log = []; const ok = (c, m) => log.push((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ir-mt-'));
  execFileSync('python3', ['build.py'], { cwd: ROOT, env: { ...process.env, IR_MEDIA: path.join(ROOT, 'tests/fixtures/tour-media'), IR_LIVEMEDIA: path.join(ROOT, 'tests/fixtures/live-media'), IR_DIST: path.join(tmp, 'dist') }, stdio: 'pipe' });
  const url = 'file://' + path.join(tmp, 'dist/immoready-vorschau.html');
  const site = fs.readFileSync(path.join(tmp, 'dist/site/index.html'), 'utf8');
  ok(/<section class="mt" id="reise"/.test(site) && !/class="jr"/.test(site) && fs.existsSync(path.join(tmp, 'dist/site/assets/tour-media/technik.jpg')), 'Produktionsform: Medienrundgang statt 3D, Bilder als Dateien');
  ok(/data-v="[^"]*aussen&gt;eingang[^"]*assets\/tour-media\/aussen-eingang\.webm/.test(site), 'Übergangsvideos als Dateien verknüpft (nicht eingebettet)');
  const b = await chromium.launch();
  const errs = [];
  let p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(700);
  const s0 = await p.evaluate(() => { const r = document.getElementById('reise'), sc = r.querySelector('.mt-sc.on'), im = r.querySelector('.mt-pic.on img');
    return { first: document.querySelector('[data-page="start"]').firstElementChild === r, k: sc.querySelector('.mt-k').textContent.replace(/\u00ad/g, ''), h1: sc.querySelector('h1').textContent.replace(/­/g, '').replace(/\s+/g, ' ').trim(), d: sc.querySelector('.mt-d').textContent.replace(/\u00ad/g, ''),
      a: [...sc.querySelectorAll('.mt-acts a')].map(x => [x.textContent.trim(), x.getAttribute('href'), x.getAttribute('data-go')]), img: im.complete && im.naturalWidth > 0, tag: r.querySelector('.mt-tag').textContent,
      h1n: document.querySelectorAll('[data-page="start"] h1').length, nav: [...r.querySelectorAll('.mt-nav button')].map(x => x.textContent.replace(/\u00ad/g, '')), tools: r.querySelectorAll('[data-demo],[data-light],[data-view]').length, vsrc: r.querySelector('.mt-video').getAttribute('src'), vkids: r.querySelector('.mt-video').children.length }; });
  ok(s0.first && s0.img && s0.h1n === 1, 'Medienrundgang ist der erste Bildschirm, Bild geladen, genau eine h1');
  ok(s0.k === 'Professionelle Liegenschaftsbetreuung' && s0.h1 === 'Ihre Liegenschaft. Unsere Verantwortung.' && s0.d === 'Entdecken Sie unsere Dienstleistungen direkt im Gebäude.', 'Einstiegstexte wie vorgegeben');
  ok(s0.a.length === 2 && s0.a[0][0] === 'Gebäude betreten' && s0.a[0][2] === '2' && s0.a[1][0] === 'Für Verwaltungen' && s0.a[1][1] === '#verwaltungen', 'Buttons «Gebäude betreten» (→ Eingang) und «Für Verwaltungen»');
  ok(s0.nav.join('|') === 'Gebäude|Garten|Eingang|Treppenhaus|Wohnung|Bad|Technikraum', 'direkte Raumwahl mit 7 Bereichen inkl. Treppenhaus und Technikraum');
  ok(/Illustrative Visualisierung/.test(s0.tag) && !/KI/.test(s0.tag) && /kein Referenzobjekt/.test(s0.tag) && s0.tools === 0, 'als illustrative Visualisierung gekennzeichnet (ohne «KI»); keine Demo-/Licht-/Detail-Werkzeuge');
  ok(!s0.vsrc && s0.vkids === 0, 'kein Video beim Laden der Seite angefordert');
  /* Übergang: «Gebäude betreten» spielt das Video, danach Szene Eingang */
  const ev = []; await p.exposeFunction('__ev', (n, d) => ev.push([n, d]));
  await p.evaluate(() => ['station-change', 'request-quote'].forEach(n => document.getElementById('reise').addEventListener(n, e => window.__ev(n, e.detail))));
  await p.click('.mt-sc.on .mt-acts a[data-go="2"]');
  await p.waitForFunction(() => window.__MT.state().playing && !document.querySelector('.mt-video').hidden && document.querySelector('.mt-video').currentTime > 0, null, { timeout: 15000 }).catch(() => {});
  const pl = await p.evaluate(() => ({ st: window.__MT.state(), vid: !document.querySelector('.mt-video').hidden, t: document.querySelector('.mt-video').currentTime, skip: !document.querySelector('.mt-skipv').hidden, hot: [...document.querySelectorAll('.mt-hot')].filter(h => getComputedStyle(h).display !== 'none').length }));
  ok(pl.st.playing && pl.vid && pl.t > 0 && pl.skip && pl.hot === 0, 'Übergangsvideo läuft tatsächlich (Zeit ' + pl.t.toFixed(2) + ' s), «Übergang überspringen» sichtbar, Hotspots ausgeblendet');
  await p.waitForFunction(() => !window.__MT.state().playing, null, { timeout: 20000 }).catch(() => {});
  let st = await p.evaluate(() => ({ s: window.__MT.state(), vid: document.querySelector('.mt-video').hidden, on: document.querySelector('.mt-pic.on').dataset.k, h2: document.querySelector('.mt-sc.on h2').textContent }));
  ok(!st.s.playing && st.s.key === 'eingang' && st.vid && st.on === 'eingang', 'nach dem Video: Szene «Eingang» (' + st.h2 + ')');
  /* überspringen: Hotspot «Eintreten» → Video, sofort Esc */
  await p.click('.mt-hot.on[data-go="3"]'); await p.waitForFunction(() => window.__MT.state().playing, null, { timeout: 5000 }).catch(() => {});
  await p.keyboard.press('Escape'); await p.waitForTimeout(200);
  st = await p.evaluate(() => window.__MT.state());
  ok(!st.playing && st.key === 'treppenhaus', 'Hotspot «Eintreten» startet den Übergang, Esc überspringt ihn → Treppenhaus');
  /* Vor/Zurück, Raumwahl, Tastatur */
  await p.click('.mt-stepb[data-step="1"]'); await p.waitForTimeout(150);
  const w = await p.evaluate(() => window.__MT.state().key);
  await p.click('.mt-stepb[data-step="-1"]'); await p.waitForTimeout(150);
  const z = await p.evaluate(() => window.__MT.state().key);
  ok(w === 'wohnung' && z === 'treppenhaus', 'Weiter → Wohnung, Zurück → Treppenhaus (ohne Video: Überblendung)');
  await p.click('.mt-nav button[data-go="6"]'); await p.waitForTimeout(200);
  const tk = await p.evaluate(() => { const sc = document.querySelector('.mt-sc.on'); return { k: window.__MT.state().key, h: sc.querySelector('h2').textContent, pre: [...sc.querySelectorAll('[data-pre]')].map(a => a.dataset.pre), next: document.querySelector('.mt-stepb[data-step="1"]').disabled, cur: document.querySelector('.mt-nav button.on').getAttribute('aria-current'), hid: [...document.querySelectorAll('.mt-sc')].filter(x => !x.hidden).length }; });
  ok(tk.k === 'technik' && tk.pre.includes('technik') && tk.next && tk.cur === 'step' && tk.hid === 1, 'Technikraum direkt wählbar, mit Anfrage «Technischer Gebäudeunterhalt»; letzte Station: «Weiter» deaktiviert');
  await p.focus('.mt-nav button.on'); await p.keyboard.press('ArrowLeft'); await p.waitForTimeout(150);
  ok(await p.evaluate(() => window.__MT.state().key) === 'bad', 'Tastatur: Pfeil links → Bad');
  /* Hotspot mit Leistung → Formular mit Vorauswahl + Ereignis */
  await p.click('.mt-hot.on[data-pre="sanitaer"]'); await p.waitForTimeout(600);
  const f = await p.evaluate(() => ({ h: location.hash, v: (document.querySelector('#formRoot input[name="leistung"]:checked') || {}).value }));
  ok(f.h === '#offerte' && f.v === 'sanitaer' && ev.some(e => e[0] === 'request-quote' && e[1].service === 'sanitaer' && e[1].station === 'bad' && e[1].source === 'tour'), 'Hotspot «Sanitärarbeiten» → Offertformular mit Vorauswahl, Ereignis request-quote');
  ok(ev.filter(e => e[0] === 'station-change').map(e => e[1].station).join('>').includes('eingang>treppenhaus>wohnung>treppenhaus>technik>bad'), 'station-change für jeden Wechsel');
  ok(errs.length === 0, 'keine JS-Fehler ' + errs.join(' | '));
  await p.close();
  /* Handy: beide Buttons ohne Scrollen, Wischen, Stationsleiste */
  for (const [w2, h2] of [[390, 844], [360, 640]]) {
    p = await b.newPage({ viewport: { width: w2, height: h2 }, isMobile: true, hasTouch: true }); await p.goto(url); await p.waitForTimeout(600);
    await p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); const d = document.querySelector('.demo'); if (d) d.remove(); scrollTo(0, 0); }); await p.waitForTimeout(250);
    const m = await p.evaluate(() => { const bar = document.querySelector('.mbar'), lim = innerHeight - (bar && getComputedStyle(bar).display !== 'none' ? bar.getBoundingClientRect().height : 0);
      const bs = [...document.querySelectorAll('.mt-sc.on .mt-acts a')].map(a => a.getBoundingClientRect()); return { vis: bs.every(r => r.top >= 0 && r.bottom <= lim + 1), hgt: bs.every(r => r.height >= 47.5), ov: document.documentElement.scrollWidth - innerWidth, img: document.querySelector('.mt-stage').getBoundingClientRect().height }; });
    ok(m.vis && m.hgt && m.ov <= 0 && m.img > 200, w2 + '×' + h2 + ': Bild oben, beide Buttons ohne Scrollen sichtbar und mind. 48 px hoch, kein Überlauf');
    if (w2 === 390) {
      const bx = await p.locator('.mt-stage').boundingBox();
      await p.evaluate(([x, y]) => { const st = document.querySelector('.mt-stage'), mk = (t, cx) => st.dispatchEvent(new TouchEvent(t, { bubbles: true, changedTouches: [new Touch({ identifier: 1, target: st, clientX: cx, clientY: y })] })); mk('touchstart', x + 280); mk('touchend', x + 80); }, [bx.x, bx.y + bx.height / 2]);
      await p.waitForTimeout(300); await p.evaluate(() => window.__MT.skip()); await p.waitForTimeout(100);
      ok(await p.evaluate(() => window.__MT.state().key) === 'garten', 'Wischen nach links → nächster Bereich (Garten)');
    }
    await p.close();
  }
  /* Wasserhahn als Video: keine zusätzliche programmierte Tropfenanimation; «Nach der Reparatur» zeigt das zweite Bild */
  p = await b.newPage({ viewport: { width: 1280, height: 900 } }); await p.goto(url + '#sanitaer'); await p.waitForTimeout(600);
  await p.waitForFunction(() => { const v = document.querySelector('[data-page="leistung"] .live-dripv video'); return v && !v.paused && v.currentTime > 0; }, null, { timeout: 15000 }).catch(() => {});
  const dv = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-dripv'), v = el && el.querySelector('video'); return { el: !!el, play: v && !v.paused && v.currentTime > 0, loop: v && v.loop, muted: v && v.muted, canvas: document.querySelectorAll('[data-page="leistung"] .live canvas').length, old: document.querySelectorAll('[data-page="leistung"] .live-drip').length, tag: el && el.querySelector('.live-tag').textContent }; });
  ok(dv.el && dv.play && dv.loop && dv.muted && dv.canvas === 0 && dv.old === 0 && /^Symbolvideo$/.test(dv.tag.trim()), 'Sanitär: Video läuft in Schleife (stumm), keine doppelte Tropfenanimation, als Symbolvideo gekennzeichnet');
  await p.click('[data-page="leistung"] .live-dripv .live-btn'); await p.waitForTimeout(300);
  const dfix = await p.evaluate(() => { const el = document.querySelector('[data-page="leistung"] .live-dripv'); return { img: !el.querySelector('.dv-fixed').hidden, paused: el.querySelector('video').paused, st: el.querySelector('.live-state').textContent, pr: el.querySelector('.live-btn').getAttribute('aria-pressed') }; });
  ok(dfix.img && dfix.paused && /Dicht/.test(dfix.st) && dfix.pr === 'true', '«Nach der Reparatur»: zweites Bild ohne Tropfen, Video angehalten');
  await p.goto(url + '#technik'); await p.waitForTimeout(600);
  await p.waitForFunction(() => { const v = document.querySelector('[data-page="leistung"] .live-techv video'); return v && !v.paused; }, null, { timeout: 15000 }).catch(() => {});
  ok(await p.evaluate(() => { const v = document.querySelector('[data-page="leistung"] .live-techv video'); return !!v && !v.paused && !document.querySelector('[data-page="leistung"] .live-tech svg'); }), 'Technischer Gebäudeunterhalt: Video des Technikraums statt Schema');
  await p.close();
  /* Bewegung reduzieren: kein Video, direkter Wechsel */
  p = await b.newPage({ viewport: { width: 1280, height: 800 }, reducedMotion: 'reduce' }); await p.goto(url); await p.waitForTimeout(500);
  await p.click('.mt-sc.on .mt-acts a[data-go="2"]'); await p.waitForTimeout(200);
  const rm = await p.evaluate(() => ({ s: window.__MT.state(), kids: document.querySelector('.mt-video').children.length }));
  ok(rm.s.key === 'eingang' && !rm.s.playing && rm.kids === 0, 'Bewegung reduzieren: Wechsel ohne Video');
  await p.close(); await b.close();
  /* Rückfall: ohne Medien bleibt der 3D-Rundgang */
  const base = fs.readFileSync(path.join(ROOT, 'dist/site/index.html'), 'utf8');
  const has = fs.existsSync(path.join(ROOT, 'assets/tour-media/aussen.jpg')) || fs.existsSync(path.join(ROOT, 'assets/tour-media/aussen.webp'));
  ok(has ? /class="mt"/.test(base) : /<section class="jr" id="reise"/.test(base), has ? 'Projektstand: Medien vorhanden → Medienrundgang' : 'Projektstand: Higgsfield-Medien fehlen noch → 3D-Rundgang als Rückfall');
  fs.rmSync(tmp, { recursive: true, force: true });
  console.log(log.join('\n')); const fl = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt35: ' + (log.length - fl) + '/' + log.length + ' bestanden'); if (fl) process.exitCode = 1;
})();
