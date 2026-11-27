"""Prüft, dass alle Veröffentlichungsdateien denselben aktuellen Stand enthalten (python3 tools/release-check.py).

- dist-release/site ist die einzige Quelle; ein vorhandener dist-release/cdn muss inhaltlich daraus stammen
  (gleiche Dateien, Unterschiede nur die absoluten jsDelivr-Adressen).
- Startseite: Gebäude als Einstieg, keine alten Abschnitte, keine gestrichenen Leistungen, keine persönlichen Angaben
  ausserhalb von Impressum/Datenschutz.
- Leistungsseiten und Sitemap stimmen mit tools/seo-pages.py überein, alle referenzierten Dateien existieren.
- Schreibt dist-release/site/release-manifest.json (SHA-256 je Datei, Release-ID, Freigabestand).
Exitcode 1 bei Abweichungen.
"""
import hashlib, importlib.util, json, os, re, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SITE = os.path.join(HERE, 'dist-release/site')
CDN = os.path.join(HERE, 'dist-release/cdn')
err = []


def read(p):
    with open(p, encoding='utf-8') as f:
        return f.read()


def sha(p):
    with open(p, 'rb') as f:
        return hashlib.sha256(f.read()).hexdigest()


def main():
    if not os.path.exists(os.path.join(SITE, 'index.html')):
        sys.exit('dist-release/site fehlt – zuerst python3 build.py --release')
    rise = json.loads(read(os.path.join(HERE, 'rise.json')))
    spec = importlib.util.spec_from_file_location('seo', os.path.join(HERE, 'tools/seo-pages.py'))
    seo = importlib.util.module_from_spec(spec); spec.loader.exec_module(seo)
    pages = [c[0] for c in seo.CORE]
    idx = read(os.path.join(SITE, 'index.html'))
    # 1 Startseite
    for bad, why in (('id="einstieg"', 'alter Foto-Einstieg'), ('id="familienbetrieb"', 'Familienbetrieb-Abschnitt'), ('class="hero3"', 'alter Hero')):
        if bad in idx:
            err.append('index.html enthält ' + why)
    start = idx[idx.index('data-page="start"'):idx.index('data-page="leistung"')]
    if start.find('id="reise"') < 0 or start.find('id="reise"') > start.find('id="leistungswelt"'):
        err.append('index.html: Gebäude ist nicht der erste Abschnitt')
    marketing = re.sub(r'<div data-page="(impressum|datenschutz)".*?(?=<div data-page=|</main>)', '', idx, flags=re.S)
    marketing = re.sub(r'<script.*?</script>', '', marketing, flags=re.S)  # Skripte/Konfiguration sind kein sichtbarer Text
    text = re.sub(r'<[^>]+>', ' ', marketing)
    for pat, why in ((r'Ardit|Gashi', 'Name des Inhabers'), (r'Haftpflicht|CHF 5 Mio', 'Versicherung'), (r'Familienbetrieb', 'Familienbetrieb'),
                     (r'Leerstand|Räumung|(?<![a-zä])Reinigung', 'gestrichene Leistung'), (r'GmbH', 'GmbH')):
        m = re.search(pat, text)
        if m:
            err.append('Marketingbereich enthält %s («%s»)' % (why, text[max(0, m.start() - 30):m.end() + 20].strip()))
    js = read(os.path.join(SITE, 'site.js'))
    for k in ("reinigung:{nr", "leerstand:{nr", "raeumung:{nr"):
        if k in js:
            err.append('site.js enthält gestrichene Leistung ' + k)
    # 2 Leistungsseiten und Sitemap
    base = rise['seo']['canonical'].rstrip('/') + '/'
    sm = read(os.path.join(SITE, 'sitemap-seiten.xml')) if os.path.exists(os.path.join(SITE, 'sitemap-seiten.xml')) else ''
    html = sorted(f[:-5] for f in os.listdir(SITE) if f.endswith('.html') and f != 'index.html')
    if html != sorted(pages):
        err.append('Leistungsseiten weichen ab: vorhanden %s, erwartet %s' % (html, sorted(pages)))
    for s in pages:
        if base + s + '.html</loc>' not in sm:
            err.append('Sitemap ohne ' + s)
        if 'href="%s.html"' % s not in idx:
            err.append('Startseite verlinkt %s.html nicht' % s)
    if sm.count('<loc>') != len(pages) + 1:
        err.append('Sitemap: %d Adressen, erwartet %d' % (sm.count('<loc>'), len(pages) + 1))
    # 3 referenzierte Dateien
    refs = set()
    for f in ['index.html', 'site.js', 'site.css'] + [p + '.html' for p in html]:
        refs |= set(re.findall(r'(?<=["\'(,\s])(assets/[A-Za-z0-9_./-]+\.[a-z0-9]+)', read(os.path.join(SITE, f))))
    miss = sorted(r for r in refs if not os.path.exists(os.path.join(SITE, r)))
    if miss:
        err.append('referenzierte Dateien fehlen: %s' % miss[:6])
    # 4 CDN-Fassung, falls vorhanden
    if os.path.isdir(CDN):
        strip = lambda t: re.sub(r'https://cdn\.jsdelivr\.net/gh/[^/]+/[^@]+@[0-9a-f]{40}/', '', t)
        for f in ['index.html', 'site.js', 'site.css'] + [p + '.html' for p in pages]:
            a, b = os.path.join(SITE, f), os.path.join(CDN, f)
            if not os.path.exists(b):
                err.append('cdn/%s fehlt' % f)
            elif strip(read(b)) != read(a):
                err.append('cdn/%s stammt nicht aus dem aktuellen site-Stand' % f)
    # 5 Manifest
    files = {}
    for r, _, fs in os.walk(SITE):
        for f in sorted(fs):
            if f != 'release-manifest.json':
                p = os.path.join(r, f)
                files[os.path.relpath(p, SITE)] = sha(p)
    rel = rise.get('release', {})
    man = {'release': rel.get('id'), 'approved': bool(rel.get('approved')), 'files': len(files), 'pages': ['index'] + pages,
           'digest': hashlib.sha256(json.dumps(files, sort_keys=True).encode()).hexdigest(), 'sha256': files}
    with open(os.path.join(SITE, 'release-manifest.json'), 'w', encoding='utf-8') as f:
        json.dump(man, f, ensure_ascii=False, indent=1)
    if err:
        print('Release-Prüfung: %d Abweichungen' % len(err)); [print('  - ' + e) for e in err]; sys.exit(1)
    print('Release-Prüfung bestanden: %d Dateien, %d Seiten, Stand %s, Release «%s» %s%s' % (
        len(files), len(pages) + 1, man['digest'][:12], man['release'], 'freigegeben' if man['approved'] else 'NICHT freigegeben',
        '' if not os.path.isdir(CDN) else ', cdn/ identisch'))


if __name__ == '__main__':
    main()
