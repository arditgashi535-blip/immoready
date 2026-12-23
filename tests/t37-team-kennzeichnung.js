// t37 – Auftrag 29.11.2026: Team-Bereich auf «Über ImmoReady», Kennzeichnung ohne «KI», Gesamtprüfung der Website.
const { chromium } = require('playwright');
const { execFileSync, spawnSync } = require('child_process');
const fs = require('fs'), os = require('os'), path = require('path');
const ROOT = path.resolve(__dirname, '..');
const url = 'file://' + path.join(ROOT, 'dist/immoready-vorschau.html');
const log = []; const ok = (c, m) => log.push((c ? 'PASS ' : 'FAIL ') + m);
(async () => {
  const RISE = JSON.parse(fs.readFileSync(path.join(ROOT, 'rise.json'), 'utf8'));
  ok(RISE.team.members.length === 1 && RISE.team.members[0].name === 'Ardit Gashi' && RISE.team.members[0].role === 'Geschäftsführer und Inhaber' && RISE.team.members[0].photo === '[UNSPECIFIED]', 'rise.json: nur der Inhaber als Geschäftsführer und Inhaber (Angabe des Inhabers), kein Foto erfunden');
  const b = await chromium.launch(); const errs = [];
  for (const [w, h, cols] of [[1440, 900, 1], [768, 1024, 1], [390, 844, 1], [320, 640, 1]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', e => errs.push(e.message));
    await p.goto(url + '#ueber'); await p.waitForTimeout(600);
    const r = await p.evaluate(() => { const t = document.getElementById('team'), g = t.querySelector('.team-grid'), cs = [...g.children];
      const rs = cs.map(c => c.getBoundingClientRect()); const cta = document.querySelector('[data-page="ueber"] .cta-band').getBoundingClientRect();
      return { vis: getComputedStyle(t).display !== 'none', n: cs.length, cols: getComputedStyle(g).gridTemplateColumns.split(' ').length, ov: document.documentElement.scrollWidth - innerWidth,
        inside: rs.every(x => x.left >= 0 && x.right <= innerWidth + 1 && x.width > 120), before: t.getBoundingClientRect().bottom <= cta.top + 1,
        txt: cs.map(c => c.querySelector('.team-n').textContent).join('|'), img: t.querySelectorAll('img').length, h2: t.querySelector('h2').textContent.replace(/­/g, '') }; });
    ok(r.vis && r.n === 1 && r.cols === cols && r.ov <= 0 && r.inside && r.before, w + ' px: Bereich «Geschäftsführung» mit einer Karte, ohne Überlauf, vor dem Abschluss der Seite');
    if (w === 1440) {
      ok(r.txt === 'Ardit Gashi' && r.img === 0 && /Ihr Ansprechpartner/.test(r.h2), 'eine Karte: Ardit Gashi, ohne Foto (neutrale Silhouette, kein KI-Porträt)');
      await p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c.checked) c.click(); }); await p.waitForTimeout(150);
      ok(await p.evaluate(() => getComputedStyle(document.getElementById('team')).display !== 'none' && /Regensdorf/.test(document.getElementById('standorte').innerText) && /Würenlos/.test(document.getElementById('standorte').innerText) && /Suhr/.test(document.getElementById('standorte').innerText) && /Cham/.test(document.getElementById('standorte').innerText)), 'ohne Prüfhinweise (wie öffentlich): Geschäftsführung sichtbar, Standorte Regensdorf, Würenlos, Suhr, Cham');
    }
    await p.close();
  }
  /* Release ohne ausgefüllte Plätze: kein Abschnitt im Dokument */
  const rel = path.join(ROOT, 'dist-release/site/index.html');
  if (fs.existsSync(rel)) { const s = fs.readFileSync(rel, 'utf8'); ok(/id="team"/.test(s) && /Ardit Gashi/.test(s) && !/Platz 1 · frei/.test(s), 'Release-Kandidat: Geschäftsführung mit dem Inhaber, keine Platzhalter im Dokument'); }
  /* Ausgefüllter Platz erscheint öffentlich; halbe Angaben werden abgelehnt */
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'ir-team-'));
  const r2 = JSON.parse(JSON.stringify(RISE)); r2.team.members[0] = { name: 'Prüfname Eins', role: 'Prüffunktion', text: 'Kurztext nur für diese Prüfung.', photo: '[UNSPECIFIED]', photoAlt: '[UNSPECIFIED]' };
  fs.writeFileSync(path.join(tmp, 'r.json'), JSON.stringify(r2));
  execFileSync('python3', ['build.py', '--release'], { cwd: ROOT, env: { ...process.env, IR_RISE: path.join(tmp, 'r.json'), IR_DIST: path.join(tmp, 'rel') }, stdio: 'ignore' });
  const s2 = fs.readFileSync(path.join(tmp, 'rel/site/index.html'), 'utf8');
  ok(/id="team"/.test(s2) && /Prüfname Eins/.test(s2) && /Prüffunktion/.test(s2) && (s2.match(/class="team-c/g) || []).length === 1 && !/frei/.test(s2.slice(s2.indexOf('id="team"'), s2.indexOf('id="team"') + 3000).split('</section>')[0]), 'ein ausgefüllter Platz: öffentlich genau eine Karte mit Name, Funktion und neutraler Silhouette');
  const r3 = JSON.parse(JSON.stringify(RISE)); r3.team.members.push({ name: 'Nur Name', role: '[UNSPECIFIED]', text: '[UNSPECIFIED]', photo: '[UNSPECIFIED]', photoAlt: '[UNSPECIFIED]' }); fs.writeFileSync(path.join(tmp, 'r3.json'), JSON.stringify(r3));
  const chk = spawnSync('python3', ['build.py'], { cwd: ROOT, env: { ...process.env, IR_RISE: path.join(tmp, 'r3.json'), IR_DIST: path.join(tmp, 'x3') }, encoding: 'utf8' });
  ok(chk.status !== 0 && /Team Platz 2/.test(chk.stdout + chk.stderr), 'Name ohne Funktion: Build bricht mit Hinweis ab');
  const r4 = JSON.parse(JSON.stringify(r2)); r4.team.members[0].photo = 'assets/photos/hero.jpg'; fs.writeFileSync(path.join(tmp, 'r4.json'), JSON.stringify(r4));
  const chk4 = spawnSync('python3', ['build.py'], { cwd: ROOT, env: { ...process.env, IR_RISE: path.join(tmp, 'r4.json'), IR_DIST: path.join(tmp, 'x4') }, encoding: 'utf8' });
  ok(chk4.status !== 0 && /assets\/team\//.test(chk4.stdout + chk4.stderr), 'Teamfoto ausserhalb von assets/team/ (z. B. ein Symbolbild): Build bricht mit Hinweis ab');
  fs.rmSync(tmp, { recursive: true, force: true });
  /* Kennzeichnung ohne «KI» */
  let p = await b.newPage({ viewport: { width: 1440, height: 900 } }); p.on('pageerror', e => errs.push(e.message));
  await p.goto(url); await p.waitForTimeout(700); await p.evaluate(() => { const c = document.getElementById('reviewToggle'); if (c.checked) c.click(); });
  const tags = await p.evaluate(async () => { const out = []; for (const h of ['', '#sanitaer', '#aufbereitung', '#technik', '#fotografie', '#ueber', '#verwaltungen']) { location.hash = h; await new Promise(r => setTimeout(r, 450));
      const cur = [...document.querySelectorAll('main [data-page]')].find(e => !e.hidden); out.push(...[...cur.querySelectorAll('.ph-tag,.live-tag,.mt-tag')].map(e => e.textContent.trim()), ...[...cur.querySelectorAll('img')].map(i => i.alt)); } return out; });
  ok(tags.length > 20 && !tags.some(t => /\bKI\b|Symbolbild|Symbolvideo|kein Referenzobjekt|kein Kundenergebnis/.test(t)), 'keine Schildchen auf Bildern, Bildbeschreibungen ohne «KI»/«Symbolbild» (Entscheid des Inhabers 21.12.2026)');
  await p.evaluate(() => { location.hash = '#impressum'; }); await p.waitForTimeout(400);
  ok(await p.evaluate(() => /KI-generiert/.test(document.querySelector('[data-page="impressum"]').innerText) && /keine realen Objekte/.test(document.querySelector('[data-page="impressum"]').innerText) && /kein Kundenergebnis/.test(document.querySelector('[data-page="impressum"]').innerText) && /kein Referenzobjekt/.test(document.querySelector('[data-page="impressum"]').innerText)), 'Impressum nennt: Symbolbilder KI-generiert, keine realen Objekte, kein Referenzobjekt, kein Kundenergebnis');
  /* Leistungsbühne: verdeckte Ebenen nicht fokussierbar */
  await p.evaluate(() => { location.hash = '#start'; }); await p.waitForTimeout(500);
  const sx = await p.evaluate(() => { const ls = [...document.querySelectorAll('.sx-layer')]; return { n: ls.length, bad: ls.filter(l => l.classList.contains('on') ? (l.hasAttribute('inert') || l.hasAttribute('aria-hidden')) : !(l.hasAttribute('inert') && l.getAttribute('aria-hidden') === 'true')).length }; });
  ok(sx.n >= 8 && sx.bad === 0, 'Leistungsbühne: nur die sichtbare Ebene ist bedienbar, verdeckte sind inaktiv (inert)');
  await p.close(); await b.close();
  ok(errs.length === 0, 'keine JS-Fehler ' + errs.join(' | '));
  /* Gesamtprüfung der Produktionsform */
  if (fs.existsSync(rel)) { const a = spawnSync('node', ['tools/site-audit.js', 'dist-release/site'], { cwd: ROOT, encoding: 'utf8', timeout: 900000 });
    const head = (a.stdout.match(/Geprüft:[^\n]*/) || [''])[0];
    ok(a.status === 0 && /Befunde: 0/.test(a.stdout), 'Gesamtprüfung Release-Kandidat ohne Befund – ' + head + (a.status ? ' :: ' + a.stdout.slice(-600).replace(/\n/g, ' / ') : '')); }
  console.log(log.join('\n')); const fl = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt37: ' + (log.length - fl) + '/' + log.length + ' bestanden'); if (fl) process.exitCode = 1;
})();
