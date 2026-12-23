"""Private Vorschau als Claude-Artefakt: erzeugt die dafür nötige Fassung von dist/site/index.html.

Dieselbe Seite wie dist/site/index.html, ergänzt um zwei Dinge, die nur das Artefakt braucht:
  1. die Kurzbeschreibung für die Suche (<meta name="claude:search">, direkt nach <title>),
  2. das Skript, das Formulareingaben wiederherstellt, wenn eine neue Fassung die offene Seite neu lädt
     (Vorgabe für Artefakt-Seiten mit Formularfeldern; ausserhalb des Artefakts tut es nichts).
Alle übrigen Dateien (site.css, site.js, robots.txt, assets/) gehen unverändert aus dist/site/ ins Artefakt.
Das Artefakt ist privat (nur der Inhaber sieht es) – das ist keine Veröffentlichung der Website.

Aufruf: python3 tools/artefakt-vorschau.py [ziel.html]     (Standard: shots/artefakt/index.html)
"""
import os, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, 'dist', 'site', 'index.html')
OUT = sys.argv[1] if len(sys.argv) > 1 else os.path.join(ROOT, 'shots', 'artefakt', 'index.html')

SEARCH = ('Private Vorschau der neuen ImmoReady-Website. Man scrollt durch einen Rundgang aus Bildern und kurzen Filmen durch ein '
          'Mehrfamilienhaus mit acht Stationen und findet darunter Leistungen, Ablauf, Karriere, häufige Fragen und ein Offertformular '
          'im Demo-Modus. Helle Sandtöne, Schrift Archivo.')

# Unverändert aus der Anleitung für Artefakt-Seiten (Formularfelder nach dem Neuladen wiederherstellen)
RESTORE = r"""<script type="module">const h=self.claude?.hot,$=i=>document.getElementById(i),v=e=>/checkbox|radio/.test(e.type)?e.checked:e.value,was={},t={},L=new Promise(r=>addEventListener('DOMContentLoaded',r)).then(()=>document.querySelectorAll('input,textarea,select').forEach(e=>{if(/^[cr]|-o/.test(e.type)||!/[^a-z](file|select-m.*|pass(wd|words?|code|phrase|port)?|pwd|[a-z]*(secret|token)|(api|private)[\W_]*keys?|cc(n.*)?|(credit|debit)?card(n.*)?|cv[vc]|security[\W_]*(code|num.*)|ssn|iban|pin(code)?|t?otp|(account|routing)[\W_]*n(um(ber)?|o)|one-time)[^a-z]/i.test(['',e.type,e.id,e.name,e.autocomplete,e.ariaLabel,e.placeholder,e.labels?.[0]?.textContent,''].join().replace(/[A-Z]+/g,c=>' '+c)))was[e.id]=v(e)}));let n=0;for(const x of['keydown','pointerdown'])addEventListener(x,e=>e.isTrusted&&(n=0),true);addEventListener('input',e=>{t[e.target.id]=1;h?.snapshot(()=>({_:Object.keys(t).filter(i=>i in was&&$(i)).map(i=>[i,was[i],v($(i))]),n:n+1}))},true);h?.ready(async d=>{await L;if((n=d.n|0)<9)d._?.forEach(([i,a,b])=>{const e=$(i),c=e&&v(e);if(e&&was[i]===a&&c!==b)if(b===!!b)e.click();else if(e.value=b,e.value!==b)e.value=c;else for(const x of['input','change'])e.dispatchEvent(new Event(x,{bubbles:true}))})})</script>"""

html = open(SRC, encoding='utf-8').read()
if html.count('</title>') != 1 or html.count('</body>') != 1:
    sys.exit('dist/site/index.html: <title> oder </body> nicht eindeutig – zuerst python3 build.py')
if len(SEARCH) >= 600 or '"' in SEARCH:
    sys.exit('Beschreibung für die Suche: höchstens 600 Zeichen, ohne Anführungszeichen')
html = html.replace('</title>', '</title><meta name="claude:search" content="%s">' % SEARCH)
html = html.replace('</body>', RESTORE + '</body>')
os.makedirs(os.path.dirname(OUT), exist_ok=True)
open(OUT, 'w', encoding='utf-8').write(html)
print('%s geschrieben (%d Bytes) – dazu aus dist/site/: site.css, site.js, robots.txt, assets/' % (os.path.relpath(OUT, ROOT), len(html.encode('utf-8'))))
