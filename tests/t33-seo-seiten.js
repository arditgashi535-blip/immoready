// t33 – statische SEO-Seiten der Release-Fassung (tools/seo-pages.py): Titel, Beschreibung, canonical, JSON-LD, H1, interne Links,
// keine verbotenen Aussagen, kein Überlauf auf 320 px, axe ohne schwere Befunde, Links der Fussleiste der Startseite.
// Voraussetzung: python3 build.py --release. Aufruf: node tests/t33-seo-seiten.js
const { chromium } = require('playwright');
const fs = require('fs'), path = require('path');
const SITE = path.resolve(__dirname, '../dist-release/site');
const log = []; const ok = (c, m) => log.push((c ? 'PASS ' : 'FAIL ') + m);
const PAGES = ['liegenschaftsbetreuung-verwaltungen', 'hauswartung', 'technischer-gebaeudeunterhalt', 'sanitaerarbeiten', 'kleinreparaturen-renovationen', 'gartenunterhalt', 'immobilienaufbereitung'];
const BAD = /Reinigung|Räumung|Leerstand|Ardit|Haftpflicht|immobilienservice-|GmbH|Bewertung(en)? von Kunden|★|24\/7|(?<!Kein )Notdienst|Garantie|Referenzobjekt|CHF \d+\s*\/\s*h|Stundensatz|Fachmann Betriebsunterhalt WSF|ß/;
(async () => {
  const rise = JSON.parse(fs.readFileSync(path.resolve(__dirname, '../rise.json'), 'utf8'));
  const base = rise.seo.canonical.replace(/\/?$/, '/');
  const titles = new Set(), descs = new Set();
  const b = await chromium.launch();
  let axeSrc = ''; try { axeSrc = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8'); } catch (e) {}
  for (const s of PAGES) {
    const f = path.join(SITE, s + '.html');
    if (!fs.existsSync(f)) { ok(false, s + ': Datei fehlt'); continue; }
    const h = fs.readFileSync(f, 'utf8');
    const t = (/<title>([^<]+)<\/title>/.exec(h) || [])[1] || '', d = (/name="description" content="([^"]+)"/.exec(h) || [])[1] || '';
    titles.add(t); descs.add(d);
    const ld = JSON.parse((/<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(h) || [])[1] || '{}');
    const types = (ld['@graph'] || []).map(x => x['@type']);
    ok(t.length >= 30 && t.length <= 80 && d.length >= 70 && d.length <= 170, s + ': Titel ' + t.length + ' / Beschreibung ' + d.length + ' Zeichen');
    ok(h.includes('<link rel="canonical" href="' + base + s + '.html">'), s + ': canonical auf eigene Adresse');
    ok(['HomeAndConstructionBusiness', 'BreadcrumbList', 'Service'].every(x => types.includes(x)), s + ': JSON-LD ' + types.join(','));
    ok(!BAD.test(h.replace(/<script[\s\S]*?<\/script>/g, '')), s + ': keine verbotenen Aussagen (GmbH, Bewertungen, 24/7, Garantien, Stundensätze, ß)');
    const p = await b.newPage({ viewport: { width: 320, height: 800 } });
    await p.route(/^https?:\/\//, r => r.abort());
    await p.goto('file://' + f);
    const r = await p.evaluate(() => ({ h1: document.querySelectorAll('h1').length, ov: document.documentElement.scrollWidth - innerWidth,
      links: [...document.querySelectorAll('a[href]')].map(a => a.getAttribute('href')), alt: [...document.images].every(i => i.alt) }));
    const internal = r.links.filter(x => /^(\.\/|[a-z-]+\.html)/.test(x));
    const broken = internal.filter(x => /\.html$/.test(x) && !fs.existsSync(path.join(SITE, x)));
    ok(r.h1 === 1 && r.ov <= 0 && r.alt, s + ': eine H1, kein Überlauf auf 320 px, Alt-Texte');
    ok(internal.includes('./#offerte') && internal.filter(x => /\.html$/.test(x)).length >= 6 && internal.includes('./#reise') && !broken.length, s + ': interne Links (Offerte, Regionen, Leistungen) ohne tote Ziele' + (broken.length ? ' ' + broken : ''));
    if (axeSrc && s === PAGES[0]) {
      await p.addScriptTag({ content: axeSrc });
      const v = await p.evaluate(async () => (await axe.run(document, { runOnly: ['wcag2a', 'wcag2aa'] })).violations.filter(x => /serious|critical/.test(x.impact)).map(x => x.id));
      ok(!v.length, s + ': axe ohne schwere Befunde ' + v.join(','));
    }
    await p.close();
  }
  ok(titles.size === PAGES.length && descs.size === PAGES.length, 'Titel und Beschreibungen eindeutig');
  const sm = fs.readFileSync(path.join(SITE, 'sitemap-seiten.xml'), 'utf8');
  ok(PAGES.every(s => sm.includes(base + s + '.html</loc>')), 'sitemap-seiten.xml enthält alle Seiten');
  const idx = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8');
  ok(PAGES.every(x => idx.includes('href="' + x + '.html"')), 'Startseite verlinkt alle Leistungsseiten in der Fussleiste');
  ok(!/immobilienservice-(zuerich|aargau|zug)/.test(idx) && !fs.existsSync(path.join(SITE, 'immobilienservice-zug.html')), 'keine Standortseiten (Auftrag 27.11.2026)');
  /* Klick auf den Fusslink: normale Navigation, nicht vom Hash-Router abgefangen */
  const p = await b.newPage(); await p.route(/^https?:\/\//, r => r.abort());
  await p.goto('file://' + path.join(SITE, 'index.html') + '#start'); await p.waitForTimeout(700);
  await p.evaluate(() => document.querySelector('a[href="technischer-gebaeudeunterhalt.html"]').click()); await p.waitForTimeout(700);
  ok(/technischer-gebaeudeunterhalt\.html$/.test(p.url()), 'Fusslink öffnet die Leistungsseite (' + p.url().split('/').pop() + ')');
  await b.close();
  console.log(log.join('\n')); const f = log.filter(x => x.startsWith('FAIL')).length;
  console.log('\nt33: ' + (log.length - f) + '/' + log.length + ' bestanden'); if (f) process.exitCode = 1;
})();
