"""Statische SEO-Seiten der Release-Fassung: je Schwerpunktleistung eine eigene, ohne JavaScript lesbare HTML-Seite mit Titel,
Beschreibung, canonical, JSON-LD und internen Links (Cinematic, 27.11.2026: keine Standortseiten, Fokus Immobilienverwaltungen).

Die Hauptseite nutzt Hash-Adressen (#hauswartung …), die Suchmaschinen als eine einzige Seite sehen; das interaktive Gebäude ist
zusätzlich über diese Seiten und normale Links erreichbar. Inhalte nur aus belegten Angaben (Leistungstexte der Website) –
keine Preise, Bewertungen, Referenzen, Niederlassungen oder Ortslisten.

Aufruf: python3 tools/seo-pages.py <ausgabeordner>   (build.py --release ruft das selbst auf, Ordner dist-release/site)
Ausgabe: <slug>.html je Seite und sitemap-seiten.xml
"""
import html, json, os, sys

HERE = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
E = lambda s: html.escape(s, quote=True)

SERVICES = [  # Schlüssel der Hauptseite, Name, Kurztext (aus den Leistungsseiten verdichtet)
    ('hauswartung', 'Hauswartung', 'Kontrollrundgänge, Treppenhaus und allgemeine Flächen, Aussenpflege, kleinere Unterhaltsarbeiten und Mängelmeldungen mit Foto.'),
    ('technik', 'Technischer Gebäudeunterhalt & Facility Management', 'Technische Kontrollgänge, Störungsmeldungen, kleinere Arbeiten und Koordination der Servicefirmen.'),
    ('sanitaer', 'Sanitärarbeiten', 'Armaturen, Siphons, Spülkästen und kleinere Undichtigkeiten in Bad und Küche; weitergehende Facharbeiten koordiniert.'),
    ('renovation', 'Kleinreparaturen & Renovationen', 'Türen, Beschläge, Fugen, Malerarbeiten in kleinem Umfang und Koordination grösserer Renovationen.'),
    ('gartenunterhalt', 'Gartenunterhalt', 'Rasen und Rasenkanten, Hecken- und Strauchschnitt, Rabatten, Laub und Grünabfall – nach Pflegeplan oder einmalig.'),
    ('aufbereitung', 'Immobilienaufbereitung', 'Wohnungen und Häuser instand stellen und aufbereiten – bereit für Verkauf, Neuvermietung oder Fotos.'),
    ('fotografie', 'Fotografie, Drohne & 360°', 'Immobilienfotografie, Drohnenaufnahmen und 360-Grad-Rundgänge für Inserate.'),
    ('verkauf', 'Bewertung & Vermittlung', 'Einschätzung des Werts nach Besichtigung und persönliche Begleitung beim Verkauf oder der Vermittlung.'),
]

REGIONS = []  # bewusst keine Standortseiten (Auftrag 27.11.2026)
TITLES = {  # höchstens ~70 Zeichen
    'liegenschaftsbetreuung-verwaltungen': 'Liegenschaftsbetreuung für Verwaltungen | Zürich, Aargau, Zug',
    'hauswartung': 'Hauswartung für Verwaltungen | Zürich, Aargau, Zug | ImmoReady',
    'technischer-gebaeudeunterhalt': 'Technischer Gebäudeunterhalt & Facility Management | ImmoReady',
    'sanitaerarbeiten': 'Sanitärarbeiten Zürich, Aargau & Zug | ImmoReady',
    'kleinreparaturen-renovationen': 'Kleinreparaturen & Renovationen | Zürich, Aargau, Zug',
    'gartenunterhalt': 'Gartenunterhalt Zürich, Aargau & Zug | ImmoReady',
    'immobilienaufbereitung': 'Immobilienaufbereitung Zürich, Aargau & Zug | ImmoReady',
}

GEEIGNET_VW = ['Immobilienverwaltungen', 'Stockwerkeigentümergemeinschaften', 'Eigentümer von Mehrfamilienhäusern']
CORE = [  # slug, Schlüssel, H1, Beschreibung, Abschnitte
    ('liegenschaftsbetreuung-verwaltungen', 'verwaltungen', 'Liegenschaftsbetreuung für Immobilienverwaltungen in Zürich, Aargau und Zug',
     'Objektbetreuung, technischer Unterhalt und Komplettbetreuung für Verwaltungen – ein zentraler Ansprechpartner, Pauschalangebote und Rahmenverträge.',
     [('Drei Angebotskonzepte', ['Objektbetreuung: regelmässige Hauswartung und allgemeiner Liegenschaftsunterhalt',
                                 'Technische Betreuung: Gebäudetechnik, Kleinreparaturen, Sanitärkoordination, technischer Unterhalt',
                                 'Individuelle Komplettbetreuung: die passende Kombination für Ihre Liegenschaft oder Ihr Portfolio']),
      ('Ihre Vorteile', ['Ein zentraler Ansprechpartner und weniger Koordinationsaufwand', 'Planbare Unterhaltskosten als Monatspauschale',
                         'Digitale Auftragsdokumentation mit Fotos', 'Individuelle Rahmenverträge für mehrere Liegenschaften',
                         'Langfristige Werterhaltung durch regelmässigen Unterhalt'])]),
    ('hauswartung', 'hauswartung', 'Hauswartung für Verwaltungen in Zürich, Aargau und Zug',
     'Hauswartung für Mehrfamilienhäuser und Stockwerkeigentum: Kontrollrundgänge, Treppenhaus, Aussenpflege, kleiner Unterhalt – zur festen Monatspauschale.',
     [('Was wir übernehmen', ['Kontrollrundgänge in vereinbarten Abständen: Treppenhaus, Keller, Waschküche, Technikräume und Umgebung',
                              'Eingang, Treppenhaus, Lift und Nebenräume gepflegt halten', 'Aussenpflege nach Pflegeplan',
                              'Abfallcontainer bereitstellen, sofern vereinbart', 'Kleinere Unterhaltsarbeiten; grössere Arbeiten nach Rücksprache',
                              'Mängelmeldungen an Verwaltung oder Eigentümerschaft mit Foto']),
      ('Geeignet für', GEEIGNET_VW)]),
    ('technischer-gebaeudeunterhalt', 'technik', 'Technischer Gebäudeunterhalt und Facility Management in Zürich, Aargau und Zug',
     'Technischer Gebäudeunterhalt für Verwaltungen: Kontrollgänge, Störungsmeldungen, kleinere Arbeiten und Koordination der Servicefirmen.',
     [('Was wir übernehmen', ['Technische Kontrollgänge: Heizungs- und Technikraum, Keller, Lüftung, Beleuchtung, Türanlagen',
                              'Störungen erkennen, dokumentieren und melden', 'Kleinere technische Arbeiten, soweit fachlich und rechtlich zulässig',
                              'Wartungstermine mit Servicefirmen koordinieren', 'Zustandsprotokolle als Grundlage für Unterhalt und Budget']),
      ('Geeignet für', GEEIGNET_VW + ['Gewerbeliegenschaften'])]),
    ('sanitaerarbeiten', 'sanitaer', 'Sanitärarbeiten in Zürich, Aargau und Zug',
     'Tropfende Armatur, Siphon oder Spülkasten: kleinere Sanitärarbeiten in Bad und Küche, weitergehende Facharbeiten koordiniert. Kein Notdienst.',
     [('Typische Anliegen', ['Tropfende oder defekte Armaturen', 'Undichte Siphons und Dichtungen', 'Spülkästen, die nachlaufen',
                             'Kleinere Undichtigkeiten an zugänglichen Bauteilen']),
      ('Geeignet für', ['Immobilienverwaltungen', 'Eigentümer von Wohnungen und Häusern', 'Mieterinnen und Mieter in Absprache mit der Verwaltung'])]),
    ('kleinreparaturen-renovationen', 'renovation', 'Kleinreparaturen und Renovationen in Zürich, Aargau und Zug',
     'Türen, Beschläge, Fugen, Malerarbeiten in kleinem Umfang und die Koordination grösserer Renovationen – mit Pauschalofferte.',
     [('Was wir übernehmen', ['Kleinreparaturen an Türen, Beschlägen, Silikonfugen, Leuchten und Briefkästen', 'Malerarbeiten in kleinem Umfang',
                              'Kleinere Schäden an Oberflächen und Bauteilen instand stellen', 'Grössere Renovationen mit Fachbetrieben koordinieren']),
      ('Geeignet für', GEEIGNET_VW)]),
    ('gartenunterhalt', 'gartenunterhalt', 'Gartenunterhalt in Zürich, Aargau und Zug',
     'Rasen, Hecken, Sträucher und Rabatten – Gartenpflege für Wohnliegenschaften nach Pflegeplan über das Jahr oder als einzelner Einsatz.',
     [('Was wir übernehmen', ['Rasenmähen und Rasenkanten', 'Hecken- und Strauchschnitt', 'Rabatten pflegen und Unkraut entfernen',
                              'Laub entfernen', 'Grünabfall abführen']),
      ('Geeignet für', ['Mehrfamilienhäuser und Wohnüberbauungen', 'Immobilienverwaltungen', 'Private Haus- und Gartenbesitzer'])]),
    ('immobilienaufbereitung', 'aufbereitung', 'Immobilienaufbereitung in Zürich, Aargau und Zug',
     'Immobilienaufbereitung vor Verkauf oder Neuvermietung: instand stellen, aufbereiten, koordinieren – mit fester Pauschalofferte.',
     [('Was wir übernehmen', ['Zustand gemeinsam aufnehmen', 'Kleinere Reparaturen und Auffrischungen', 'Räume, Küche und Bad für die Übergabe bereit machen',
                              'Fachbetriebe für grössere Arbeiten koordinieren', 'Auf Wunsch anschliessend Fotos, Drohne oder 360°-Rundgang']),
      ('Geeignet für', ['Eigentümer vor Verkauf oder Neuvermietung', 'Immobilienverwaltungen bei Mieterwechsel', 'Erbengemeinschaften'])]),
]

STEPS = ['Anfrage', 'Prüfung', 'Besichtigung', 'Pauschalofferte', 'Auftrag', 'Ausführung', 'Rechnung', 'Betreuung']

CSS = (':root{--ivory:#FCF8F5;--paper:#F3EDE6;--ink:#3B3A39;--graphit:#302E2C;--sand:#DCC5A8;--accent:#7E6343;--line:#E2D9CE}'
       '*{box-sizing:border-box}body{margin:0;background:var(--ivory);color:var(--ink);font:17px/1.6 Archivo,system-ui,sans-serif;hyphens:auto;overflow-wrap:break-word}'
       'a{color:var(--accent)}a:focus-visible{outline:3px solid var(--graphit);outline-offset:2px}'
       '.w{max-width:1100px;margin:0 auto;padding:0 16px}header{background:var(--ivory);border-bottom:1px solid var(--line)}'
       'header .w{display:flex;align-items:center;justify-content:space-between;gap:16px;min-height:88px}header img{display:block;width:96px;height:auto}'
       '.btn{display:inline-flex;align-items:center;min-height:48px;padding:12px 22px;border-radius:999px;background:var(--graphit);color:#fff;text-decoration:none;font-weight:600}'
       '.btn.l{background:var(--sand);color:var(--graphit)}h1{font-size:clamp(2rem,5vw,3.2rem);line-height:1.1;font-weight:700;margin:56px 0 16px;max-width:20ch}'
       'h2{font-size:1.5rem;margin:48px 0 12px}.lead{font-size:1.15rem;max-width:62ch}ul{padding-left:1.2em}li{margin:6px 0}'
       '.grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:16px;padding:0;list-style:none}'
       '.grid li{margin:0;padding:20px;background:#fff;border:1px solid var(--line);border-radius:12px}.grid b{display:block;margin-bottom:6px}'
       'ol.steps{display:flex;flex-wrap:wrap;gap:8px;padding:0;list-style:none;counter-reset:s}ol.steps li{margin:0;padding:8px 14px;border:1px solid var(--line);border-radius:999px;background:#fff;counter-increment:s}'
       'ol.steps li::before{content:counter(s) ". ";color:var(--accent);font-weight:600}.box{margin:48px 0;padding:28px;background:var(--paper);border-radius:14px}'
       '.box p{margin:0 0 16px}footer{margin-top:64px;padding:32px 0;border-top:1px solid var(--line);font-size:.95rem}footer nav{display:flex;flex-wrap:wrap;gap:8px 20px;margin-bottom:12px}'
       '.crumb{font-size:.9rem;margin-top:24px}')


def page(d, base, slug, title, desc, h1, body, ld_extra, crumb):
    k, c = d['contact'], d['firm']['company']
    url = base + slug + '.html'
    biz = {'@type': 'HomeAndConstructionBusiness', '@id': base + '#betrieb', 'name': d['firm']['brand'], 'url': base,
           'telephone': k['phone'].replace(' ', ''), 'email': k['email'],
           'areaServed': [{'@type': 'AdministrativeArea', 'name': a} for a in d['seo'].get('areaServed', [])]}
    if '[UNSPECIFIED]' not in c.get('address', '[UNSPECIFIED]'):
        street, place = [x.strip() for x in c['address'].split(',', 1)]
        plz, ort = (place.split(' ', 1) + [''])[:2]
        biz['address'] = {'@type': 'PostalAddress', 'streetAddress': street, 'postalCode': plz, 'addressLocality': ort, 'addressCountry': 'CH'}
    graph = [biz, {'@type': 'BreadcrumbList', 'itemListElement': [
        {'@type': 'ListItem', 'position': 1, 'name': 'Startseite', 'item': base},
        {'@type': 'ListItem', 'position': 2, 'name': crumb, 'item': url}]}] + ld_extra
    ld = json.dumps({'@context': 'https://schema.org', '@graph': graph}, ensure_ascii=False, separators=(',', ':')).replace('</', '<\\/')
    others = ''.join('<a href="%s.html">%s</a>' % (s, E(h.split(' in ')[0].replace(' für Immobilienverwaltungen', ' für Verwaltungen'))) for s, _, h, _, _ in CORE)
    return '''<!doctype html><html lang="de-CH"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>%(t)s</title><meta name="description" content="%(d)s"><link rel="canonical" href="%(u)s">
<meta property="og:type" content="website"><meta property="og:locale" content="de_CH"><meta property="og:site_name" content="ImmoReady">
<meta property="og:title" content="%(t)s"><meta property="og:description" content="%(d)s"><meta property="og:url" content="%(u)s"><meta property="og:image" content="%(img)s">
<link rel="icon" type="image/png" href="assets/fav.png">
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Archivo:wght@400;600;700&display=swap" rel="stylesheet">
<style>%(css)s</style><script type="application/ld+json">%(ld)s</script></head><body>
<header><div class="w"><a href="./#start" aria-label="ImmoReady – zur Startseite"><img src="assets/logo_orig.png" alt="ImmoReady" width="96" height="73"></a>
<a class="btn" href="./#offerte">Offerte anfragen</a></div></header>
<main class="w"><p class="crumb"><a href="./">Startseite</a> › %(c)s</p><h1>%(h1)s</h1>%(body)s
<div class="box"><h2 style="margin-top:0">Unverbindliche Offerte anfragen</h2><p>Beschreiben Sie kurz Objekt und Anliegen. Sie erhalten eine Pauschalofferte mit klar vereinbartem Leistungsumfang.</p>
<p><a class="btn" href="./#offerte">Offerte anfragen</a> &nbsp; <a class="btn l" href="tel:%(tel)s">%(telD)s</a></p></div>
<p>Möchten Sie das Gebäude erkunden? <a href="./#reise">Zum interaktiven Mehrfamilienhaus</a> · <a href="./#verwaltungen">Für Verwaltungen</a></p></main>
<footer><div class="w"><nav aria-label="Regionen und Leistungen">%(nav)s</nav>
<p>%(brand)s · Digitaler Technologiepartner: <a href="https://readystudio.ch" rel="noopener">ReadyStudio</a> · <a href="tel:%(tel)s">%(telD)s</a> · <a href="mailto:%(mail)s">%(mail)s</a> · <a href="./#impressum">Impressum</a> · <a href="./#datenschutz">Datenschutz</a></p></div></footer>
</body></html>
''' % {'t': E(title), 'd': E(desc), 'u': E(url), 'img': E(base + d['seo'].get('ogImage', 'assets/img/hero.jpg')), 'css': CSS, 'ld': ld,
       'c': E(crumb), 'h1': E(h1), 'body': body, 'tel': k['phone'].replace(' ', ''), 'telD': E(k['phoneDisplay']), 'mail': E(k['email']),
       'nav': others, 'brand': E(d['firm']['brand'])}


def svc_list(slug_self=None):
    return '<ul class="grid">' + ''.join('<li><b><a href="./#%s">%s</a></b>%s</li>' % (k, E(n), E(t)) for k, n, t in SERVICES) + '</ul>'


def steps():
    return ('<h2>So läuft eine Zusammenarbeit</h2><ol class="steps">' + ''.join('<li>%s</li>' % s for s in STEPS) + '</ol>'
            '<p>Hauswartung, technischen Unterhalt und Gartenunterhalt bieten wir auch als Betreuungsvertrag mit fester Monatspauschale an.</p>')


def main(out):
    d = json.load(open(os.path.join(HERE, 'rise.json'), encoding='utf-8'))
    base = d['seo']['canonical'].rstrip('/') + '/'
    pages = []
    for slug, key, h1, desc, sections in CORE:
        title = TITLES.get(slug, '%s | ImmoReady' % h1)
        body = '<p class="lead">%s</p>' % E(desc)
        for h, items in sections:
            body += '<h2>%s</h2><ul>%s</ul>' % (E(h), ''.join('<li>%s</li>' % E(i) for i in items))
        body += '<p><a href="./#%s">%s</a></p>' % (key, 'Alle Vorteile und Angebotskonzepte für Verwaltungen' if key == 'verwaltungen' else 'Ausführliche Leistungsbeschreibung')
        body += steps() + '<h2>Weitere Leistungen</h2>' + svc_list()
        ld = [{'@type': 'Service', 'name': h1.split(' in ')[0], 'provider': {'@id': base + '#betrieb'},
               'areaServed': [{'@type': 'AdministrativeArea', 'name': a} for a in d['seo'].get('areaServed', [])], 'description': desc}]
        pages.append((slug, page(d, base, slug, title, desc, h1, body, ld, h1.split(' in ')[0])))
    for slug, h in pages:
        with open(os.path.join(out, slug + '.html'), 'w', encoding='utf-8') as f:
            f.write(h)
    sm = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + \
         '<url><loc>%s</loc></url>\n' % base + ''.join('<url><loc>%s%s.html</loc></url>\n' % (base, s) for s, _ in pages) + '</urlset>\n'
    with open(os.path.join(out, 'sitemap-seiten.xml'), 'w', encoding='utf-8') as f:
        f.write(sm)
    print('SEO-Seiten: %d Seiten + sitemap-seiten.xml (%s)' % (len(pages), os.path.relpath(out, HERE)))
    return [s for s, _ in pages]


if __name__ == '__main__':
    main(sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, 'dist-release/site'))
