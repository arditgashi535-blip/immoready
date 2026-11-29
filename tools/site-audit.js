// Gesamtprüfung der gebauten Website (node tools/site-audit.js [ordner] [bericht.json]) – Standard: dist-release/site
// Startet einen kleinen Webserver und prüft jede Seite in mehreren Breiten: Konsolenfehler, fehlgeschlagene Anfragen, defekte Bilder,
// waagrechter Überlauf, Ziele aller Links (Hash-Seiten, Anker, Dateien), externe Links (rel=noopener), axe-core (schwere Befunde),
// zu kleine Bedienelemente, sichtbares «KI» ausserhalb von Impressum/Datenschutz. Exitcode 1 bei Befunden.
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '../dist-release/site'));
const OUT = process.argv[3];
const AXE = fs.readFileSync(require.resolve('axe-core/axe.min.js'), 'utf8');
const MIME = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'application/javascript', '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.svg': 'image/svg+xml', '.xml': 'application/xml', '.webm': 'video/webm', '.mp4': 'video/mp4', '.txt': 'text/plain' };
const srv = http.createServer((q, r) => { let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html'; const f = path.join(ROOT, p);
  if (!f.startsWith(ROOT)) { r.writeHead(403); return r.end(); }
  fs.readFile(f, (e, b) => { if (e) { r.writeHead(404); return r.end('404'); } r.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream' }); r.end(b); }); });
const WIDTHS = [[320, 640], [390, 844], [768, 1024], [1024, 768], [1440, 900]];
(async () => {
  await new Promise(r => srv.listen(0, '127.0.0.1', r)); const base = 'http://127.0.0.1:' + srv.address().port + '/';
  const index = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
  const svc = [...new Set([...(fs.readFileSync(path.join(ROOT, 'site.js'), 'utf8').match(/var ORDER=\[[^\]]*\]/) || [''])[0].matchAll(/'([a-z]+)'/g)].map(m => m[1]))];
  const hashes = ['', '#leistungen', ...svc.map(s => '#' + s), '#verwaltungen', '#ueber', '#offerte', '#kontakt', '#impressum', '#datenschutz'];
  const files = fs.readdirSync(ROOT).filter(f => f.endsWith('.html') && f !== 'index.html');
  const pages = [...hashes.map(h => ({ name: h || '#start', url: base + h })), ...files.map(f => ({ name: f, url: base + f }))];
  const b = await chromium.launch(); const findings = [], stats = { pages: pages.length, views: 0, links: 0, images: 0, axeRuns: 0 };
  const add = (page, w, kind, text) => findings.push({ page, width: w, kind, text: String(text).slice(0, 300) });
  for (const pg of pages) {
    for (const [w, h] of WIDTHS) {
      const ctx = await b.newContext({ viewport: { width: w, height: h }, isMobile: w < 700, hasTouch: w < 700 }); const p = await ctx.newPage();
      p.on('pageerror', e => add(pg.name, w, 'JS-Fehler', e.message));
      p.on('console', m => { if (m.type() === 'error') add(pg.name, w, 'Konsole', m.text()); });
      p.on('requestfailed', q => { if (!/fonts\.g(oogleapis|static)\.com/.test(q.url())) add(pg.name, w, 'Anfrage fehlgeschlagen', q.url().replace(base, '') + ' ' + (q.failure() || {}).errorText); });
      p.on('response', r => { if (r.status() >= 400 && !/fonts\.g(oogleapis|static)\.com/.test(r.url())) add(pg.name, w, 'HTTP ' + r.status(), r.url().replace(base, '')); });
      await p.goto(pg.url, { waitUntil: 'load' }); await p.waitForTimeout(500);
      // ganze Seite einmal durchscrollen (lazy Bilder, Reveal)
      await p.evaluate(async () => { const H = document.documentElement.scrollHeight; for (let y = 0; y < H; y += innerHeight) { scrollTo(0, y); await new Promise(r => setTimeout(r, 60)); } scrollTo(0, 0); });
      await p.waitForTimeout(350); stats.views++;
      const r = await p.evaluate(() => { const vis = e => { const s = getComputedStyle(e), b = e.getBoundingClientRect(); return s.display !== 'none' && s.visibility !== 'hidden' && b.width > 0 && b.height > 0 && !e.closest('[hidden]'); };
        const cur = [...document.querySelectorAll('main [data-page]')].find(e => !e.hidden) || document.body;
        const imgs = [...document.querySelectorAll('img')].filter(vis);
        const txt = cur.innerText || '';
        return { ov: document.documentElement.scrollWidth - innerWidth, h1: [...document.querySelectorAll('h1')].filter(vis).length, title: document.title,
          broken: imgs.filter(i => i.complete && i.naturalWidth === 0).map(i => i.getAttribute('src').slice(0, 80)), noalt: imgs.filter(i => !i.hasAttribute('alt')).map(i => i.getAttribute('src').slice(0, 80)), nimg: imgs.length,
          ki: /\bKI\b/.test(txt) ? (txt.match(/[^\n]{0,40}\bKI\b[^\n]{0,40}/) || [''])[0] : '', page: cur.getAttribute && cur.getAttribute('data-page'),
          small: [...document.querySelectorAll('a.btn,button,.mt-hot,input[type=submit]')].filter(vis).filter(e => !e.disabled).map(e => [e, e.getBoundingClientRect()]).filter(x => x[1].height < 43.5 && !x[0].closest('.faq,.mnav,.demo')).map(x => (x[0].textContent || x[0].className).trim().slice(0, 30) + ' ' + Math.round(x[1].height) + 'px'),
          links: [...document.querySelectorAll('a[href]')].map(a => ({ href: a.getAttribute('href'), target: a.target, rel: a.rel, text: (a.textContent || a.getAttribute('aria-label') || '').trim().slice(0, 40) })),
          pages: [...document.querySelectorAll('[data-page]')].map(e => e.getAttribute('data-page')), ids: [...document.querySelectorAll('[id]')].map(e => e.id) }; });
      stats.images += r.nimg;
      if (r.ov > 0) add(pg.name, w, 'Überlauf', r.ov + ' px breiter als der Bildschirm');
      if (r.h1 !== 1) add(pg.name, w, 'Überschrift', r.h1 + ' sichtbare h1 (erwartet 1)');
      if (!r.title || r.title.length < 10) add(pg.name, w, 'Titel', 'Seitentitel fehlt oder zu kurz: ' + r.title);
      r.broken.forEach(x => add(pg.name, w, 'Bild defekt', x)); r.noalt.forEach(x => add(pg.name, w, 'Bild ohne alt', x));
      if (r.ki && !['impressum', 'datenschutz'].includes(r.page) && !/impressum|datenschutz/.test(pg.name)) add(pg.name, w, 'KI sichtbar', r.ki);
      if (w <= 390) r.small.slice(0, 5).forEach(x => add(pg.name, w, 'Bedienelement < 44 px', x));
      if (w === 1440) {   // Links einmal je Seite
        const known = new Set([...r.pages, ...r.ids, ...svc, 'start', 'top']);
        for (const l of r.links) { stats.links++; const hf = l.href;
          if (/^(mailto:|tel:)/.test(hf)) { if (hf.length < 10) add(pg.name, w, 'Link leer', l.text + ' → ' + hf); continue; }
          if (/^https?:/.test(hf)) { if (l.target === '_blank' && !/noopener/.test(l.rel)) add(pg.name, w, 'rel=noopener fehlt', hf); if (/^http:/.test(hf)) add(pg.name, w, 'unverschlüsselter Link', hf); continue; }
          if (hf.startsWith('#')) { const k = hf.slice(1).split('?')[0]; if (k && !known.has(k)) add(pg.name, w, 'Link-Ziel fehlt', l.text + ' → ' + hf); continue; }
          const [f, anchor] = hf.split('#'); const fp = path.join(ROOT, f.split('?')[0] || 'index.html'); if (!fs.existsSync(fp) || fs.statSync(fp).isDirectory() && !fs.existsSync(path.join(fp, 'index.html'))) add(pg.name, w, 'Datei fehlt', l.text + ' → ' + hf); }
      }
      if (w === 390 || w === 1440) { await p.evaluate(AXE); const ax = await p.evaluate(async () => { const res = await window.axe.run(document, { resultTypes: ['violations'] }); return res.violations.filter(v => ['serious', 'critical'].includes(v.impact)).map(v => v.id + ': ' + v.nodes.length + '× ' + (v.nodes[0].html || '').slice(0, 110)); }); stats.axeRuns++; ax.forEach(x => add(pg.name, w, 'axe', x)); }
      await ctx.close();
    }
  }
  await b.close(); srv.close();
  const uniq = []; const seen = new Set(); for (const f of findings) { const k = f.kind + '|' + f.text + '|' + f.page; if (!seen.has(k)) { seen.add(k); uniq.push(f); } }
  const by = {}; uniq.forEach(f => (by[f.kind] = by[f.kind] || []).push(f));
  console.log('Geprüft: %d Seiten × %d Breiten = %d Ansichten, %d Links, %d Bilder, %d axe-Läufe', stats.pages, WIDTHS.length, stats.views, stats.links, stats.images, stats.axeRuns);
  Object.keys(by).forEach(k => { console.log('\n' + k + ' (' + by[k].length + ')'); by[k].slice(0, 12).forEach(f => console.log('  [' + f.page + ' @' + f.width + '] ' + f.text)); });
  console.log('\nBefunde: ' + uniq.length);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ stats, findings: uniq }, null, 1));
  process.exitCode = uniq.length ? 1 : 0;
})();
