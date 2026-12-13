// t39 – Echte Referenzen (rise.json → references.items): Bericht auf der Leistungsseite, Link in der Scrollfahrt, Karte auf der
// Startseite. Geprüft mit einem deutlich als Prüfung beschrifteten Eintrag in einer temporären Kopie – im Projekt selbst bleibt
// die Liste leer, bis echte, freigegebene Fotos und Angaben vorliegen.
const { chromium } = require('playwright');
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const log = []; const ok = (c, m) => log.push((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const RISE = JSON.parse(fs.readFileSync(path.join(ROOT, 'rise.json'), 'utf8'));
  ok(RISE.references.items.length === 0, 'Projektstand: keine Referenz eingetragen (nichts erfunden)');
  const base = fs.readFileSync(path.join(ROOT, 'dist/site/index.html'), 'utf8');
  ok(!/id="referenzen"/.test(base) && !/data-ref=/.test(base) && !/Ausgeführtes Projekt ansehen/.test(base), 'ohne Referenz: kein Abschnitt, kein Bericht, kein Link in der Fahrt');
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ir-ref-')), A = path.join(ROOT, 'assets/referenzen/_pruef-nachher.jpg'), B = path.join(ROOT, 'assets/referenzen/_pruef-vorher.jpg');
  try {
    fs.copyFileSync(path.join(ROOT, 'tests/fixtures/tour-media/garten.jpg'), A); fs.copyFileSync(path.join(ROOT, 'tests/fixtures/tour-media/aussen.jpg'), B);
    const item = { title: 'Prüfeintrag Gartenpflege', service: 'gartenunterhalt', place: 'Prüfort ZH', year: 2026, text: 'Nur für die automatische Prüfung – kein echter Auftrag.', situation: 'Prüftext zur Ausgangslage des Auftrags.', work: 'Prüftext zur ausgeführten Arbeit vor Ort.', result: 'Prüftext zum Ergebnis nach der Arbeit.',
      customerApproval: true, approvalDate: '2026-12-01', credit: 'Prüfbild', photo: { file: 'assets/referenzen/_pruef-nachher.jpg', status: 'eigen', alt: 'Prüfbild nachher' }, photoBefore: { file: 'assets/referenzen/_pruef-vorher.jpg', status: 'eigen', alt: 'Prüfbild vorher' } };
    const mk = (name, it) => { const r = JSON.parse(JSON.stringify(RISE)); r.references.items = [it]; const f = path.join(tmp, name + '.json'); fs.writeFileSync(f, JSON.stringify(r)); return f; };
    const build = (f, d) => spawnSync('python3', ['build.py'], { cwd: ROOT, env: { ...process.env, IR_RISE: f, IR_DIST: path.join(tmp, d) }, encoding: 'utf8' });
    const g = build(mk('gut', item), 'gut');
    ok(g.status === 0, 'Build mit vollständiger Referenz läuft' + (g.status ? ': ' + (g.stdout + g.stderr).slice(-300) : ''));
    const no = build(mk('ohne', { ...item, customerApproval: false }), 'x1'); ok(no.status !== 0, 'ohne Kundenfreigabe bricht der Build ab');
    const wo = build(mk('ort', { ...item, photo: { ...item.photo, file: 'assets/photos/garten.jpg' } }), 'x2'); ok(wo.status !== 0 && /assets\/referenzen/.test(wo.stdout + wo.stderr), 'Symbolbild als Referenzfoto wird abgelehnt (nur assets/referenzen/)');
    const na = build(mk('alt', { ...item, photo: { file: item.photo.file, status: 'eigen' } }), 'x3'); ok(na.status !== 0 && /alt/.test(na.stdout + na.stderr), 'Referenzfoto ohne Bildbeschreibung wird abgelehnt');
    const site = path.join(tmp, 'gut/site'), html = fs.readFileSync(path.join(site, 'index.html'), 'utf8');
    ok(fs.existsSync(path.join(site, 'assets/referenzen/_pruef-nachher.jpg')) && fs.existsSync(path.join(site, 'assets/referenzen/_pruef-vorher.jpg')) && !/data:image[^"]{200,}_pruef/.test(html), 'Produktionsform: Referenzfotos als Dateien');
    const b = await chromium.launch(); const errs = []; const p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(tmp, 'gut/immoready-vorschau.html')); await p.waitForTimeout(700);
    await p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c && c.checked) c.click(); const d = document.querySelector('.demo'); if (d) d.remove(); window.__MT.layout(); window.__MT.go(1, { instant: true }); }); await p.waitForTimeout(400);
    const st = await p.evaluate(() => [...document.querySelectorAll('.mt-sc.on .mt-acts a')].map(a => a.textContent.replace(/­/g, '').trim() + '→' + a.getAttribute('href')));
    ok(st.some(x => /^Ausgeführtes Projekt ansehen→#gartenunterhalt$/.test(x)) && st.length === 3, 'Station «Garten»: Link «Ausgeführtes Projekt ansehen» erscheint (' + st.join(' · ') + ')');
    const other = await p.evaluate(() => [...document.querySelectorAll('.mt-sc:not(.on) .mt-acts a')].filter(a => /Ausgeführtes Projekt/.test(a.textContent)).length);
    ok(other === 0, 'an den übrigen Stationen kein Referenzlink');
    await p.click('.mt-sc.on .mt-acts a[href="#gartenunterhalt"]:last-child'); await p.waitForTimeout(800);
    const rp = await p.evaluate(() => { const s = document.querySelector('[data-page="leistung"] .refrep-sec'); if (!s) return null; const r = s.querySelector('input[type=range]'); r.value = 25; r.dispatchEvent(new Event('input', { bubbles: true })); const ims = [...s.querySelectorAll('img')];
      return { h: s.querySelector('h2').textContent.replace(/­/g, ''), dt: [...s.querySelectorAll('dt')].map(x => x.textContent).join('|'), eye: s.querySelector('.eyebrow').textContent, alts: ims.map(i => i.alt).join('|'), pos: s.querySelector('.live-ba').style.getPropertyValue('--pos'), bah: s.querySelector('.live-ba').getBoundingClientRect().height, cred: s.querySelector('.refrep-c').textContent, btn: !!document.querySelector('[data-page="leistung"] .phead a[href="#referenz-gartenunterhalt"]'), ki: /\bKI\b|Symbolbild/.test(s.innerText), ov: document.documentElement.scrollWidth - innerWidth }; });
    ok(rp && rp.h === 'Prüfeintrag Gartenpflege' && rp.dt === 'Ausgangslage|Ausgeführte Arbeit|Ergebnis' && /Prüfort ZH · 2026/.test(rp.eye) && rp.alts === 'Prüfbild vorher|Prüfbild nachher' && rp.pos === '25%' && rp.bah > 200 && /Prüfbild/.test(rp.cred) && rp.btn && !rp.ki && rp.ov <= 0, 'Gartenunterhalt-Seite: Referenzbericht mit Ausgangslage, Arbeit, Ergebnis, Bildnachweis, Alt-Texten und bedienbarem Vorher-Nachher' + (rp ? '' : ' – Bericht fehlt'));
    await p.setViewportSize({ width: 390, height: 844 }); await p.waitForTimeout(300);
    ok(await p.evaluate(() => { const a = document.querySelector('.refrep'); return getComputedStyle(a).gridTemplateColumns.split(' ').length === 1 && document.documentElement.scrollWidth - innerWidth <= 0; }), '390 px: Bericht einspaltig, kein Überlauf');
    await p.evaluate(() => { location.hash = '#start'; }); await p.waitForTimeout(500);
    ok(await p.evaluate(() => { const c = document.querySelector('#referenzen .ref'); return !!c && /Gartenunterhalt · Prüfort ZH · 2026/i.test(c.textContent.replace(/­/g, '')) && c.querySelector('a').getAttribute('href') === '#gartenunterhalt'; }), 'Startseite: Karte «Ausgewählte Aufträge» mit Link zum Bericht');
    ok(errs.length === 0, 'keine JS-Fehler ' + errs.join(' | ')); await b.close();
  } finally { for (const f of [A, B]) if (fs.existsSync(f)) fs.unlinkSync(f); fs.rmSync(tmp, { recursive: true, force: true }); }
  console.log(log.join('\n')); const fl = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt39: ' + (log.length - fl) + '/' + log.length + ' bestanden'); if (fl) process.exitCode = 1;
})();
