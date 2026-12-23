/* ===================== Scrollfahrt durchs Gebäude (Medienrundgang) =====================
   Ein einziger Fortschrittswert x (aus der Scrollposition) steuert Bild, Kamerabewegung, aktive Station, Beschriftung und
   Navigation. Die Bühne (.mt-pin) bleibt stehen (position: sticky), der Abschnitt ist um die Länge der Fahrt höher. Vorwärts =
   rückwärts; beim Anhalten steht das Bild. Klicks, Tasten und Stationssprünge scrollen nur an die passende Stelle – es gibt
   keinen zweiten Zustand. Nichts fängt das Mausrad oder Touch ab.
   Bilder: Standbilder je Station plus optionale Zwischenbilder (rise.json → tour.media.scenes[].bridge). Übergänge werden aus x
   gerechnet (zoom: auf den Blickpunkt zu, door: Tür öffnet sich, pan: Seitenschritt, down: Abstieg, out: hinaus). Liegt für ein
   Stationspaar ein Übergangsfilm vor, wird er als Bildfolge gezeichnet: Jede Scrollposition hat ihr Bild, vorwärts wie rückwärts
   ohne Verzögerung (kein <video>, kein Suchen, kein Abspielen). Bis die Bildfolge bereit ist und bei Fehlern bleiben die
   Standbilder sichtbar. Bilder und Bildfolgen laden erst in der Nähe ihrer Verwendung.
   Ruhige Darstellung (kein Scroll-Antrieb): «Bewegung reduzieren» und sehr niedrige Bildschirme – Stationen wechseln dort per
   Knopf ohne Bewegung. Markup: tools/rise.py → media_markup. Ereignisse wie beim 3D-Rundgang: station-change, request-quote. */
(function () {
  var root = document.querySelector('section.mt#reise'); if (!root || root.__mt) return;
  var q = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var pin = root.querySelector('.mt-pin'), pics = q('.mt-pic'), texts = q('.mt-sc'), navb = q('.mt-nav button'),
    hots = q('.mt-hot'), steps = q('.mt-stepb'), film = root.querySelector('.mt-film'), bar = root.querySelector('.mt-prog i');
  var keys = texts.map(function (t) { return t.getAttribute('data-k'); }), N = keys.length, SEQS = {};
  try { SEQS = JSON.parse(root.getAttribute('data-q') || '{}'); } catch (e) { }
  var RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null;
  var MOB = window.matchMedia ? matchMedia('(max-width:700px)') : { matches: false };
  function emit(name, detail) { try { root.dispatchEvent(new CustomEvent(name, { detail: detail, bubbles: true })); } catch (e) { } }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var sm = function (v, a, b) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  /* ---- Zeitachse: je Bild ein ruhiger Abschnitt (Halt) und ein Übergang zum nächsten; Einheit = Höhe der Bühne ---- */
  /* Je Bild gibt es zwei Dateien: Hochformat (bis 700 px Breite) und Querformat. Das <picture> wählt beim Laden die passende.
     Beim Drehen des Geräts wird aber NICHT im selben Element umgeschaltet: Es kommt ein zweites <img> daneben (einmal geladen,
     danach nur ein- und ausgeblendet), und die Wahl des <picture> wird festgehalten. Grund: Bei jedem Umschalten im selben
     Element behielt Chromium die dekodierten Bilder des vorherigen Zustands – gemessen rund 11 MB je Drehung und sichtbarem
     Bild, auch auf einer leeren Testseite mit einem einzigen <picture> (tools/abnahme/speicher-bild.js). So wächst nichts.
     f.v = { m: Hochformat, d: Querformat }, je Variante { img, k, loaded, dec, ready, bad }. */
  var F = pics.map(function (p, i) { var im = p.querySelector('img'), so = p.querySelector('source');
    return { el: p, img0: im, v: {}, url: { m: so ? (so.getAttribute('srcset') || so.getAttribute('data-srcset')) : null, d: im.getAttribute('src') || im.getAttribute('data-src') }, dw: +im.getAttribute('width') || 1920, dh: +im.getAttribute('height') || 1080,
      st: +p.getAttribute('data-st'), bridge: p.hasAttribute('data-bridge'), fx: p.getAttribute('data-fx') || 'zoom', i: i }; });
  var L = 0, first = [];           /* first[s] = Index des Hauptbilds der Station s */
  F.forEach(function (f, i) {
    if (!f.bridge) first[f.st] = i;
    f.cap = f.bridge && i > 0 ? F[i - 1].st : f.st;   /* Station der Beschriftung: ein Zwischenbild zählt noch zur vorherigen */
    f.h0 = L; L += f.bridge ? 0.14 : (i === 0 ? 0.42 : 0.62); f.h1 = L;
    if (i < F.length - 1) { var nx = F[i + 1]; f.t0 = L; L += nx.fx === 'door' ? 1.15 : (nx.bridge || f.bridge ? 0.85 : 0.95); f.t1 = L; }
  });
  /* Übergangsfilme je Stationspaar: Bereich auf der Zeitachse vom Ende des Halts A bis zum Beginn des Halts B */
  var clips = [];
  Object.keys(SEQS).forEach(function (k) { var ab = k.split('>'), a = keys.indexOf(ab[0]), b = keys.indexOf(ab[1]); if (a < 0 || b !== a + 1) return; clips.push({ k: k, q: SEQS[k], a: a, b: b, x0: F[first[a]].h1, x1: F[first[b]].h0, s: null }); });
  clips.sort(function (p, r) { return p.a - r.a; }); clips.forEach(function (c, i) { c.i = i; });

  var mode = 'scroll', U = 1, cur = -1, lastA = -2, lastB = -2, X = 0, raf = 0, held = 0, goal = -1, goalT = 0, lastY = 0, snap = true, lastT = 0, gl = 0, glT = 0, idleT = 0, touchT = 0, wheelT = 0, qCur = -2;
  function staticMode() { return (RMQ && RMQ.matches) || window.innerHeight < 430 || !window.requestAnimationFrame || FLOW; }
  /* ---- Passt die Bedienung in die stehende Bühne? ----
     Die Bühne der Fahrt hat eine feste Höhe (die sichtbare Fläche unter dem Kopf). Bei vergrösserter Schrift – auf dem Handy je
     nach Gerät ab 115–150 % – oder in sehr kleinen Fenstern haben Stationsleiste, Text, Knöpfe und Bedienzeile darin keinen
     Platz mehr: Was unten überstand, war abgeschnitten bzw. lag hinter der Kontaktleiste («Tour überspringen» und «Weiter»
     waren nicht zu erreichen). Zwei Stufen:
     1. knapp (.mt-tight): Beschreibung und Überzeile der Station weichen – die Fahrt bleibt scrollgesteuert;
     2. frei (.mt-flow, zusammen mit der ruhigen Darstellung): Die Bühne ist so hoch wie ihr Inhalt, Bild oben, alles andere
        darunter und vollständig; die Seite scrollt normal, Stationen wechseln über Knöpfe und Stationsleiste.
     Gemessen wird im Zustand der Fahrt am Seitenanfang, wo am wenigsten Platz ist: Der Kopf ist dort noch nicht kompakt, die
     Bedienfläche um diese Differenz angehoben (--mt-lift = HG, 26 bzw. 36 px). Das Hinweisband der Vorschau zählt nicht mit
     (es scrollt als Erstes weg und fehlt in der öffentlichen Fassung). Verglichen wird die Unterkante der Bedienfläche mit der
     Unterkante der Bühne (mit kleiner Toleranz, siehe over()). Alle Stationstexte liegen in derselben Rasterzelle – das Ergebnis gilt für jede Station. Steht die
     Fahrt gerade so am Seitenanfang, ist das eine einzige Messung. Sonst werden Abstand und Klassen kurz umgestellt und wieder
     zurückgesetzt (dazwischen wird nichts gezeichnet); die Höhe des Abschnitts ist so lange festgehalten und die
     Scroll-Verankerung aus, damit die Seite dabei nicht rückt.
     Das Ergebnis hängt nur von Fenster und Schrift ab, nicht vom Zustand davor – es kann nicht hin- und herkippen. */
  var FLOW = false, TIGHT = false, uiEl = root.querySelector('.mt-ui'), hdEl = document.querySelector('.hdr');
  function headGap() { return hdEl ? Math.max(0, Math.min(60, Math.ceil(hdEl.getBoundingClientRect().height) - Math.round(pinTop()))) : 0; }   /* nur bei haftender Bühne gültig (.mt-scroll) */
  function fitCheck() {
    if (!uiEl || !root.offsetParent) return;                               /* Seite gerade nicht sichtbar: letzter Stand gilt */
    if (window.innerHeight < 430) { FLOW = TIGHT = false; return; }        /* niedriges Fenster: eigene Darstellung im CSS, ohne feste Höhe */
    var cl = root.classList, s = cl.contains('mt-static'), f = cl.contains('mt-flow'), sc = cl.contains('mt-scroll'), t = cl.contains('mt-tight'), norm = sc && !s && !f && !t;
    /* Die Bedienfläche endet mit einem festen unteren Abstand (10–22 px) plus der Anhebung. Ragt sie um weniger als diesen Abstand
       über die Bühne, steht die Bedienzeile immer noch frei über der Kontaktleiste bzw. dem Fensterrand – nur der Abstand ist
       kleiner. Bis 8 px davon (mindestens 2 px bleiben) gilt deshalb noch als passend: Sonst verlor z. B. ein iPhone SE mit
       eingeblendeten Browserleisten (375 × 553) bei normaler Schrift die Überzeile wegen 0,2 px, und sehr niedrige Fenster
       (390 × 540) verloren die Fahrt wegen 16 px, die nur am Seitenanfang fehlen. */
    var over = function () { var pb = parseFloat(getComputedStyle(uiEl).paddingBottom) || 0, lf = parseFloat(root.style.getPropertyValue('--mt-lift')) || 0;
      return uiEl.getBoundingClientRect().bottom - pin.getBoundingClientRect().bottom > 1.5 + Math.max(0, Math.min(pb - lf - 2, 8)); };
    if (norm && LIFT >= headGap() - 1 && !over()) { FLOW = TIGHT = false; return; }   /* passt schon bei gleich viel oder mehr Abstand */
    var de = document.documentElement, oa = de.style.overflowAnchor, lv = root.style.getPropertyValue('--mt-lift'), bv = root.style.getPropertyValue('--mt-band'), mh = root.style.minHeight;
    root.style.minHeight = root.offsetHeight + 'px'; de.style.overflowAnchor = 'none';
    cl.remove('mt-static'); cl.remove('mt-flow'); cl.remove('mt-tight'); cl.add('mt-scroll'); root.style.setProperty('--mt-lift', headGap() + 'px'); root.style.removeProperty('--mt-band');
    if (!over()) FLOW = TIGHT = false;
    else { cl.add('mt-tight'); FLOW = over(); TIGHT = !FLOW; }
    cl.toggle('mt-static', s); cl.toggle('mt-flow', f); cl.toggle('mt-scroll', sc); cl.toggle('mt-tight', t);
    if (lv) root.style.setProperty('--mt-lift', lv); else root.style.removeProperty('--mt-lift');
    if (bv) root.style.setProperty('--mt-band', bv);
    root.style.minHeight = mh; de.style.overflowAnchor = oa;
  }
  /* Textgrösse ohne Grössenänderung des Fensters verändert (Einstellung des Browsers, nachgeladene Schrift): neu entscheiden */
  function refitMode() { var f = FLOW, t = TIGHT; fitCheck(); if (f !== FLOW || t !== TIGHT) layout(); }
  function origin(f) { var m = MOB.matches; return (f.el.getAttribute(m ? 'data-oxm' : 'data-ox') || '50') + '% ' + (f.el.getAttribute(m ? 'data-oym' : 'data-oy') || '55') + '%'; }
  /* Variante des Bilds für die aktuelle Breite; beim ersten Mal das <img> des <picture>, für das andere Format ein zweites <img> */
  function vr(f) { var k = f.url.m && MOB.matches ? 'm' : 'd', v = f.v[k]; if (v) return v;
    var im = f.img0; if (f.v.m || f.v.d) { im = document.createElement('img'); im.alt = f.img0.alt; im.decoding = 'async'; im.hidden = true; f.el.appendChild(im); }
    v = f.v[k] = { img: im, k: k, loaded: false, dec: false, ready: false, bad: false };
    im.addEventListener('load', schedule); im.addEventListener('error', function () { v.bad = true; pick(f); schedule(); });
    return v; }
  function rdy(f) { return (f.v.m && f.v.m.ready) || (f.v.d && f.v.d.ready) || false; }
  /* sichtbar ist die Variante der aktuellen Breite, sobald sie bereit ist – bis dahin bleibt die andere stehen (nie eine leere Bühne) */
  function pick(f) { var w = f.v[f.url.m && MOB.matches ? 'm' : 'd'], o = w === f.v.m ? f.v.d : f.v.m, use = w && w.ready ? w : (o && o.ready ? o : w);
    if (f.v.m) f.v.m.img.hidden = f.v.m !== use; if (f.v.d) f.v.d.img.hidden = f.v.d !== use;
    f.el.classList.toggle('mt-bad', !!(w && w.bad) && !rdy(f)); }
  function ensure(i) {             /* Bilder in der Nähe laden (vorheriges, aktuelles, zwei nächste) */
    for (var k = i - 1; k <= i + 2; k++) { var f = F[k]; if (!f) continue; var v = vr(f); if (v.loaded) continue; v.loaded = true;
      if (v.img === f.img0) {      /* Wahl des <picture> festhalten: dieselbe Datei als src, die Quelle mit der Medienabfrage entfällt (kein Neuladen – die Datei bleibt dieselbe) */
        var s = f.el.querySelector('source'), u = f.url[v.k]; if (v.img.getAttribute('src') !== u) v.img.src = u; v.img.removeAttribute('data-src'); if (s) s.parentNode.removeChild(s); }
      else v.img.src = f.url[v.k];
      pick(f); }
  }
  /* bereit = geladen UND dekodiert (decode() vor dem ersten Einblenden vermeidet einen Ruckler mitten im Übergang). Nach einem
     Wechsel der Breite gilt ein Bild als zeigbar, solange die Variante der alten Breite bereit ist – die neue löst sie ab, sobald sie da ist. */
  function ok(f) { var v = vr(f); if (v.ready) return true;
    if (!v.bad && v.loaded && v.img.complete && v.img.naturalWidth > 0 && !v.dec) { v.dec = true; var fin = function () { v.ready = true; pick(f); schedule(); }; if (v.img.decode) v.img.decode().then(fin, fin); else fin(); }
    return rdy(f); }
  /* Ersatz, wenn das Bild der Position (noch) nicht bereit ist oder ausgefallen ist: zuletzt gezeigtes, sonst nächstgelegenes
     bereites Bild – die Bühne ist nie leer, die Beschriftung passt trotzdem zur Position */
  function fallback(i) { if (F[held] && rdy(F[held])) return held; for (var d = 1; d < F.length; d++) { if (F[i - d] && rdy(F[i - d])) return i - d; if (F[i + d] && rdy(F[i + d])) return i + d; } return 0; }
  function alone(i) { pair(i, -1); put(F[i], 1, 'scale(1)'); }
  function put(f, o, tr, cp) { var s = f.el.style; s.opacity = o; s.transform = tr || 'none'; s.clipPath = cp || 'none'; s.webkitClipPath = cp || 'none'; }
  function pair(a, b) {            /* nur beim Wechsel des Bildpaars: Sichtbarkeit, Reihenfolge, Drehpunkt */
    if (a === lastA && b === lastB) return; lastA = a; lastB = b;
    F.forEach(function (f, i) { var on = i === a || i === b; f.el.style.visibility = on ? 'visible' : 'hidden'; f.el.style.zIndex = i === b ? 1 : 0; f.el.style.willChange = on ? 'transform,opacity' : 'auto'; if (!on) put(f, 0); });
    F[a].el.style.transformOrigin = origin(F[a]); if (b >= 0) F[b].el.style.transformOrigin = '50% 55%';
  }
  /* Stationsleiste (Handy, niedrige Fenster: waagrecht scrollbar): die aktive Station steht in der Mitte – auch nach jeder
     Breitenänderung (Handy gedreht, Fenster verändert). Vorher blieb die Leiste dort stehen, wo sie für die alte Breite stand; die
     aktive Station war danach angeschnitten oder gar nicht mehr zu sehen. Gemessen wird am Bildschirm (nicht über offsetLeft:
     dessen Bezugselement ist nicht die Leiste). Ohne Einrasten (scroll-snap) im CSS: WebKit rastete die Leiste nach jedem
     Umbruch selbst neu ein und landete dabei auf einer fremden Station. */
  var navO = navb.length ? navb[0].parentNode.parentNode : null;
  function navPut() { var b = navb[cur]; if (!b || !navO || navO.scrollWidth <= navO.clientWidth + 2) return;
    var r = navO.getBoundingClientRect(), c = b.getBoundingClientRect(), d = c.left + c.width / 2 - (r.left + navO.clientLeft + navO.clientWidth / 2); if (Math.abs(d) > 1) navO.scrollLeft += d; }
  function station(i) {
    if (i === cur) return; var af = document.activeElement, inOld = cur >= 0 && af && (texts[cur].contains(af) || (af.classList && af.classList.contains('mt-hot') && root.contains(af)));
    cur = i; root.setAttribute('data-i', i);
    texts.forEach(function (t, k) { var on = k === i; t.classList.toggle('on', on); if (on) { t.removeAttribute('aria-hidden'); t.removeAttribute('inert'); } else { t.setAttribute('aria-hidden', 'true'); t.setAttribute('inert', ''); } });
    navb.forEach(function (b, k) { b.classList.toggle('on', k === i); if (k === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); }); navPut();
    hots.forEach(function (h) { var on = +h.getAttribute('data-sc') === i; h.classList.toggle('on', on); h.tabIndex = on ? 0 : -1; if (on) h.removeAttribute('aria-hidden'); else h.setAttribute('aria-hidden', 'true'); });
    steps[0].disabled = i === 0; steps[1].disabled = i === N - 1;
    /* lag der Fokus in der bisherigen Beschriftung, geht er nicht verloren, sondern auf die aktive Station der Leiste */
    if (inOld) { try { navb[i].focus({ preventScroll: true }); } catch (e) { } }
    fitHots();
    emit('station-change', { station: keys[i], index: i, progress: N > 1 ? i / (N - 1) : 0 });
  }
  /* Beschriftete Punkte einpassen: stösst ein Etikett an Navigation, Text, Schildchen oder den Bildrand, wandert es auf die
     linke Seite des Punkts; reicht das nicht, bleibt nur der Punkt (Name bleibt für Hilfstechnik erhalten) */
  /* Punkte folgen dem Bildausschnitt. Ihre Koordinaten (x, y) sind Prozent des Querformatbilds (16:9). Das Bild füllt die
     Bühne beschnitten (object-fit:cover, mittig): Ist die Bühne nicht 16:9 – Tablet, fast quadratisches Fenster, sehr breiter
     Bildschirm –, lägen Prozent der Bühne neben dem Motiv (bei 768 × 1024 bis zu 150 px). Darum werden sie hier in Bühnenpixel
     umgerechnet; was im Beschnitt liegt, blendet fitHots() aus. Handy: xm/ym gelten für die Bühne des Hochformatbilds (CSS).
     Geschrieben wird nur beim Stationswechsel und bei Grössenänderungen, nie während der Fahrt. */
  function placeHots(stg) {
    if (MOB.matches) { hots.forEach(function (h) { if (h.style.left) { h.style.left = ''; h.style.top = ''; } }); return; }
    var fr = F[first[Math.max(cur, 0)]], iw = fr.dw, ih = fr.dh, sc = Math.max(stg.width / iw, stg.height / ih), ox = (stg.width - iw * sc) / 2, oy = (stg.height - ih * sc) / 2;
    hots.forEach(function (h) { if (!h.classList.contains('on')) return; var x = parseFloat(h.style.getPropertyValue('--x')), y = parseFloat(h.style.getPropertyValue('--y')); if (isNaN(x) || isNaN(y)) return;
      /* Motiv knapp im Beschnitt (bis 60 px): Der Punkt bleibt am Rand stehen statt zu verschwinden (z. B. «Technikraum» ganz links) */
      var px = ox + x / 100 * iw * sc, py = oy + y / 100 * ih * sc, m = 26;
      if (px < m && px > -60) px = m; else if (px > stg.width - m && px < stg.width + 60) px = stg.width - m;
      if (py < m && py > -60) py = m; else if (py > stg.height - m && py < stg.height + 60) py = stg.height - m;
      h.style.left = px.toFixed(1) + 'px'; h.style.top = py.toFixed(1) + 'px'; });
  }
  function fitHots() {
    var stg = root.querySelector('.mt-stage').getBoundingClientRect(); if (!stg.width) return; placeHots(stg);
    /* Hindernisse: Stationsleiste, Bedienzeile und die Beschriftung – von ihr die wirklich beschriebene Fläche (Textzeilen, einzelne
       Knöpfe), nicht die Blockbreite: Ein Absatz von 300 px in einer 660 px breiten Spalte verdeckte sonst Punkte neben dem Text
       (1280 × 720 und 1366 × 768: «Garten» an der ersten Station ausgeblendet, obwohl dort nichts stand). */
    var obs = [root.querySelector('.mt-nav ol').getBoundingClientRect()];
    [].forEach.call(root.querySelector('.mt-steps').children, function (c) { obs.push(c.getBoundingClientRect()); });   /* die einzelnen Knöpfe, nicht die ganze Zeile */
    [].forEach.call((texts[cur] || root).children, function (e) {
      if (e.classList.contains('mt-acts')) { [].forEach.call(e.children, function (c) { obs.push(c.getBoundingClientRect()); }); return; }
      var n0 = obs.length; try { var rg = document.createRange(), tw = document.createTreeWalker(e, 4, null, false), tn;   /* 4 = Textknoten: ihre Zeilen, nicht die Kästen von Blockelementen (<b> im Titel ist ein Block über die ganze Spalte) */
        while ((tn = tw.nextNode())) { if (!/\S/.test(tn.nodeValue)) continue; rg.selectNodeContents(tn); [].forEach.call(rg.getClientRects(), function (r) { obs.push(r); }); } } catch (x) { }
      if (obs.length === n0) obs.push(e.getBoundingClientRect()); });
    obs = obs.filter(function (r) { return r.width > 0 && r.height > 0; });
    var act = hots.filter(function (h) { return h.classList.contains('on'); }), done = [];
    var hit = function (a, r) { return a.left < r.right - 1 && a.right > r.left + 1 && a.top < r.bottom - 1 && a.bottom > r.top + 1; };
    var bad = function (h) { var r = h.getBoundingClientRect(); return r.left < stg.left || r.right > stg.right || r.top < stg.top || r.bottom > stg.bottom || obs.some(function (o) { return hit(r, o); }) || done.some(function (o) { return hit(r, o); }); };
    act.forEach(function (h) { h.classList.remove('flip', 'dot', 'off'); if (bad(h)) { h.classList.add('flip'); if (bad(h)) { h.classList.remove('flip'); h.classList.add('dot'); if (bad(h)) { h.classList.add('off'); h.tabIndex = -1; return; } } } h.tabIndex = 0; done.push(h.getBoundingClientRect()); });   /* passt auch der Punkt nicht (sehr kleine Fenster): ausblenden – Leiste und Knöpfe führen an dieselben Ziele */
  }
  /* ---- ein Bild aus dem Fortschritt x ---- */
  function render(x) {
    X = x; var fc = clipIn(x);
    if (!fc) seqC = stillC = null;
    else if (seqC !== fc && stillC !== fc) {       /* Film oder Standbilder? Entscheid beim Eintritt, er gilt bis zum Verlassen des Übergangs – nichts springt mittendrin um */
      var fs = fc.s, fu = (x - fc.x0) / (fc.x1 - fc.x0);
      if (fs && fs.l0 && !SEQOFF && near(fc, Math.round(fu * (fs.n - 1)), 2)) { seqC = fc; stillC = null; }
      else { seqC = null; if (fu > 0.06 && fu < 0.94) stillC = fc; } }
    if (fc && seqC === fc) { renderClip(fc, x); return; } hideFilm();
    var i = 0; while (i < F.length - 1 && x >= F[i].t1) i++;
    var a = F[i]; ensure(i);
    if (i === F.length - 1 || x <= a.h1) {                                   /* Halt: leichtes Näherkommen, sonst ruhig */
      var k = clamp((x - a.h0) / (a.h1 - a.h0), 0, 1);
      if (ok(a)) { held = i; pair(i, -1); put(a, 1, 'scale(' + (1 + 0.04 * k).toFixed(4) + ')'); } else alone(fallback(i));
      root.classList.toggle('mt-moving', a.bridge); station(a.cap);   /* Zwischenbild: Punkte noch ausgeblendet */ if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')'; return;
    }
    var b = F[i + 1], u = clamp((x - a.t0) / (a.t1 - a.t0), 0, 1), fx = b.fx, e = u * u * (3 - 2 * u), rb = ok(b), ra = ok(a), th = fx === 'zoom' ? 0.68 : 0.5;
    if (!ra) { alone(rb ? i + 1 : fallback(i)); root.classList.toggle('mt-moving', u > 0.06 && u < 0.94); station(u < th ? a.cap : b.cap); if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')'; return; }
    held = i; pair(i, i + 1);
    if (!rb) { put(a, 1, 'scale(' + (1.04 + 0.5 * e).toFixed(4) + ')'); put(b, 0); }   /* Zielbild noch nicht da: gültiges Bild bleibt stehen */
    else if (fx === 'door') {      /* durch die Tür: das vordere Bild fährt auf die Tür zu, das Innere öffnet sich aus der Türmitte */
      var w = sm(u, 0.18, 0.92); put(a, 1, 'scale(' + (1.04 + 1.9 * e * e).toFixed(4) + ')');
      put(b, 1, 'scale(' + (1.22 - 0.22 * sm(u, 0.2, 1)).toFixed(4) + ')', 'inset(' + (38 * (1 - w)).toFixed(2) + '% ' + (50 * (1 - w)).toFixed(2) + '% ' + (30 * (1 - w)).toFixed(2) + '% ' + (50 * (1 - w)).toFixed(2) + '%)');
    } else if (fx === 'pan') { put(a, 1 - sm(u, 0.35, 0.8), 'translate3d(' + (-10 * e).toFixed(3) + '%,0,0) scale(' + (1.04 + 0.05 * e).toFixed(4) + ')'); put(b, sm(u, 0.2, 0.75), 'translate3d(' + (10 * (1 - e)).toFixed(3) + '%,0,0) scale(' + (1.09 - 0.09 * e).toFixed(4) + ')'); }
    else if (fx === 'down') { put(a, 1 - sm(u, 0.35, 0.8), 'translate3d(0,' + (-11 * e).toFixed(3) + '%,0) scale(' + (1.04 + 0.05 * e).toFixed(4) + ')'); put(b, sm(u, 0.2, 0.75), 'translate3d(0,' + (11 * (1 - e)).toFixed(3) + '%,0) scale(' + (1.09 - 0.09 * e).toFixed(4) + ')'); }
    else if (fx === 'out') { put(a, 1 - sm(u, 0.3, 0.8), 'scale(' + (1.04 - 0.1 * e).toFixed(4) + ')'); put(b, sm(u, 0.15, 0.7), 'scale(' + (1.3 - 0.3 * e).toFixed(4) + ')'); }
    else { put(a, 1 - sm(u, 0.6, 0.86), 'scale(' + (1.04 + 1.45 * e * e).toFixed(4) + ')'); put(b, sm(u, 0.56, 0.84), 'scale(' + (1.2 - 0.2 * sm(u, 0.45, 1)).toFixed(4) + ')'); }   /* kurze Überblendung, wenn das Ziel fast bildfüllend ist */
    root.classList.toggle('mt-moving', u > 0.06 && u < 0.94);
    station(u < th ? a.cap : b.cap);   /* Beschriftung wechselt, wenn das neue Bild überwiegt */ if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')';
  }
  /* ---- Übergangsfilm als Bildfolge (nur wenn vorhanden und bereit) ----
     Je Übergang zwei Dateien mit Einzelbildern (tools/fahrt-sequenzen.py; Handy: 720×648 im Ausschnitt der Hochformatbilder,
     sonst 1280×720): Teil 1 enthält jedes 4. Bild (zuerst jedes 8.) – damit ist der Film schon lückenlos fahrbar –, Teil 2 die
     Bilder dazwischen. Geladen wird nur, was als Nächstes gebraucht wird: der Übergang aus der aktuellen Station und der zurück
     in die vorherige ganz, vom übernächsten bei guter Verbindung Teil 1. Vor dem Start der Fahrt nur Teil 1 des ersten
     Übergangs. Bei langsamer Verbindung bleibt es bei Teil 1; im Datensparmodus, mit 2G und bei lokal geöffneter Datei wird
     nichts geladen – dann fährt die Tour mit den Standbildern. Dekodiert wird ein kleines Fenster um die aktuelle Stelle in
     Fahrtrichtung; gezeichnet wird das nächstliegende fertige Bild. Verspätet eintreffende Daten ändern nie Position oder Station. */
  var fctx = null, SEQOFF = !film || !film.getContext || !window.fetch || !window.Blob || !window.URL || !window.Uint8Array || !/^https?:$/.test(location.protocol);
  var BM = {}, bmN = 0, pend = {}, pendN = 0, wantSet = {}, tick = 0, shown = null, draws = 0, decFail = 0, seqC = null, stillC = null, started = false, loaded = false, active = 0, ferr = -1, NOW = 0, fadeT = 0, moveT = 0;
  function form() { return MOB.matches ? 'm' : 'd'; }
  /* 0 = nichts laden (Datensparmodus, 2G), 1 = nur Teil 1 (3G oder gemessen langsam: unter rund 0,6 Mbit/s), 2 = alles */
  var slowNet = false;
  function net() { var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection; if (c && c.saveData) return 0; var t = c && c.effectiveType; return t === 'slow-2g' || t === '2g' ? 0 : (t === '3g' || slowNet) ? 1 : 2; }
  function lvl(i, n) { return (i % 8 === 0 || i === n - 1) ? 0 : i % 8 === 4 ? 1 : i % 4 === 2 ? 2 : 3; }
  /* dekodierte Bilder freigeben: gesammelt und in kleinen Portionen ausserhalb der Bildberechnung (das Freigeben kostet Zeit) */
  var trash = [], trashT = 0;
  function flush() { trashT = 0; for (var i = 0; i < 6 && trash.length; i++) { var bm = trash.shift(); try { if (bm.close) bm.close(); if (bm.__u) URL.revokeObjectURL(bm.__u); } catch (e) { } } if (trash.length) trashT = setTimeout(flush, 40); }
  function close(bm) { if (!bm) return; trash.push(bm); if (!trashT) trashT = setTimeout(flush, 90); }
  function drop(c) { var s = c.s; if (!s) return; c.s = null; s.ctl.forEach(function (x, p) { if (x && s.ps[p] === 1) { try { x.abort(); } catch (e) { } } }); if (seqC === c) seqC = null;
    Object.keys(BM).forEach(function (k) { if (BM[k].c === c.i) { if (shown === BM[k]) shown = null; close(BM[k].bm); delete BM[k]; bmN--; } }); }
  function seq(c) {                /* Bildfolge in der passenden Grösse (Handy/Desktop); nach einem Wechsel (Drehen) wird die andere geholt */
    var q = c.q[form()]; if (!q) { drop(c); return null; }
    if (!c.s || c.s.u[0] !== q[0]) { drop(c); var n = q[2], n0 = 0; for (var i = 0; i < n; i++) if (lvl(i, n) === 0) n0++;
      c.s = { u: [q[0], q[1]], n: n, w: q[3], h: q[4], ps: [0, 0], ctl: [null, null], stop: [0, 0], fail: [0, 0], blob: [], got: 0, g0: 0, n0: n0, l0: false }; }   /* ps je Teil: 0 offen, 1 lädt, 2 da, -1 gescheitert */
    return c.s;
  }
  function load(c, p) {
    var s = seq(c); if (!s || s.ps[p] !== 0) return; s.ps[p] = 1; active++;
    var chunks = [], base = 0, have = 0, tab = null, ni = 0, pos = 0, t0 = Date.now(), ctl = window.AbortController ? new AbortController() : null; s.ctl[p] = ctl; s.stop[p] = 0;
    /* Hängender Abruf (Verbindung offen, aber 15 s lang kein Byte): abbrechen. Sonst blieb einer der zwei Ladeplätze für immer
       belegt – zwei hängende Dateien, und keine weitere Bildfolge wurde mehr geholt. Danach gilt er als gescheitert (neuer Versuch später). */
    var tl = Date.now(), wd = ctl ? setInterval(function () { if (Date.now() - tl > 15000) { clearInterval(wd); wd = 0; try { ctl.abort(); } catch (e) { } } }, 2500) : 0;
    var cut = function (a, z, flat) { var o = flat ? new Uint8Array(z - a) : [], off = base, w = 0; for (var i = 0; i < chunks.length && off < z; i++) { var ch = chunks[i], e = off + ch.length; if (e > a) { var pc = ch.subarray(Math.max(0, a - off), Math.min(ch.length, z - off)); if (flat) { o.set(pc, w); w += pc.length; } else o.push(pc); } off = e; } return o; };
    var feed = function (u8) {       /* Daten laufend zerlegen: jedes vollständig angekommene Bild ist sofort verwendbar */
      if (c.s !== s) return; chunks.push(u8); have += u8.length; tl = Date.now();
      if (!tab) { if (have < 14) return; var h = cut(0, 14, true); if (h[0] !== 73 || h[1] !== 82 || h[2] !== 83 || h[3] !== 81 || h[4] !== 1) throw new Error('irsq');
        var n = h[6] | (h[7] << 8); if (have < 14 + 6 * n) return;
        var t = cut(14, 14 + 6 * n, true), dv = new DataView(t.buffer); tab = []; for (var i = 0; i < n; i++) tab.push([dv.getUint16(i * 6, true), dv.getUint32(i * 6 + 2, true)]); pos = 14 + 6 * n; }
      while (ni < tab.length && have >= pos + tab[ni][1]) { var e = tab[ni], f = e[0];
        if (f < s.n && !s.blob[f]) { s.blob[f] = cut(pos, pos + e[1]); s.got++; if (lvl(f, s.n) === 0) s.g0++; }   /* Ausschnitte der geladenen Daten (keine Kopie) */
        pos += e[1]; ni++; }
      while (chunks.length && base + chunks[0].length <= pos) { base += chunks[0].length; chunks.shift(); }
      if (!s.l0 && s.g0 >= s.n0) s.l0 = true;
      var el = Date.now() - t0; if (el > 2500) slowNet = have / el < 75;                     /* Bytes je ms: unter 75 kB/s gilt die Verbindung als langsam */
      schedule();
    };
    var end = function (err) { active--; if (wd) { clearInterval(wd); wd = 0; }
      if (c.s === s) { chunks = [];
        if (s.stop[p]) { s.stop[p] = 0; s.ps[p] = 0; }                      /* von der Warteschlange zurückgestellt: später neu holen */
        else if (tab && ni >= tab.length) s.ps[p] = 2;
        else { s.ps[p] = -1;                                              /* Abruf gescheitert: zweimal später erneut versuchen, bis dahin Standbilder */
          if (++s.fail[p] < 3) setTimeout(function () { if (c.s === s && s.ps[p] === -1) { s.ps[p] = 0; queue(); } }, 6000 * s.fail[p]); } }
      schedule(); queue(); };
    try { fetch(s.u[p], ctl ? { signal: ctl.signal } : {}).then(function (r) { if (!r.ok) throw new Error('http');
      if (r.body && r.body.getReader) { var rd = r.body.getReader(); return (function next() { return rd.read().then(function (x) { if (x.done) return; feed(x.value); return next(); }); })(); }
      return r.arrayBuffer().then(function (b) { feed(new Uint8Array(b)); }); }).then(function () { end(); }, end); } catch (e) { end(e); }
  }
  function clipK(x) { var k = 0; while (k < clips.length - 1 && clips[k].x1 <= x + 1e-6) k++; return k; }   /* Übergang, in dem die Fahrt steht oder der als nächster kommt */
  /* Was wird als Nächstes gebraucht? [Übergang, Anzahl Teile] in der Reihenfolge der Dringlichkeit. Höchstens zwei Abrufe
     gleichzeitig; muss ein gebrauchter warten, wird ein nicht mehr gebrauchter zurückgestellt. */
  function wants() { var n = net(), k = clipK(X); if (!n) return [];
    return (started ? [[clips[k], n], [clips[k - 1], n], n === 2 ? [clips[k + 1], 1] : null] : n === 2 ? [[clips[0], 1]] : []).filter(function (w) { return w && w[0]; }); }
  function queue() {
    if (SEQOFF || mode !== 'scroll' || !loaded || !clips.length || !root.offsetParent) return;
    var w = wants(), need = function (o, p) { return w.some(function (x) { return x[0] === o && p < x[1]; }); };
    for (var i = 0; i < w.length; i++) { var c = w[i][0], s = seq(c); if (!s) continue;
      var p = s.ps[0] === 0 ? 0 : (s.ps[0] === 2 && w[i][1] > 1 && s.ps[1] === 0) ? 1 : -1; if (p < 0) continue;      /* Teil 2 erst, wenn Teil 1 da ist */
      if (active < 2) { load(c, p); continue; }
      var old = null; clips.forEach(function (o) { if (o.s) o.s.ps.forEach(function (st, pp) { if (!old && st === 1 && !o.s.stop[pp] && o.s.ctl[pp] && !need(o, pp)) old = [o, pp]; }); });
      if (old) { old[0].s.stop[old[1]] = 1; try { old[0].s.ctl[old[1]].abort(); } catch (e) { } } break; }
  }
  function decode(c, f) {
    var s = c.s, k = c.i * 1000 + f; if (BM[k]) { BM[k].t = ++tick; return; } if (pend[k] || !s.blob[f] || pendN >= (MOB.matches ? 3 : 4)) return;
    pend[k] = 1; pendN++;
    var fin = function (bm) { delete pend[k]; pendN--;
      if (!bm) { if (++decFail >= 4) { SEQOFF = true; seqC = null; } schedule(); return; }      /* Bildformat nicht lesbar: Standbilder */
      if (c.s !== s) { close(bm); return; }
      BM[k] = { bm: bm, t: ++tick, c: c.i, f: f }; bmN++; evict(); schedule(); };
    var blob = new Blob(s.blob[f], { type: 'image/webp' });
    var img = function () { var im = new Image(), u = URL.createObjectURL(blob), ok2 = function () { im.__u = u; fin(im); }; im.onload = function () { if (im.decode) im.decode().then(ok2, ok2); else ok2(); }; im.onerror = function () { URL.revokeObjectURL(u); fin(null); }; im.src = u; };
    if (window.createImageBitmap) { try { createImageBitmap(blob).then(fin, img); } catch (e) { img(); } } else img();
  }
  var CAP = (navigator.deviceMemory && navigator.deviceMemory <= 2) ? 16 : 24;   /* dekodierte Bilder im Speicher: Handy rund 1,3 MB, sonst 3,7 MB je Bild */
  function evict() { var cap = CAP; if (bmN <= cap) return;
    var ks = Object.keys(BM).filter(function (k) { return !wantSet[k] && BM[k] !== shown; }).sort(function (a, b) { return BM[a].t - BM[b].t; });
    for (var i = 0; i < ks.length && bmN > cap; i++) { close(BM[ks[i]].bm); delete BM[ks[i]]; bmN--; } }
  /* Welche Bilder werden als Nächstes gebraucht? Im Übergang: das aktuelle, dann in Fahrtrichtung voraus, dazu zwei dahinter.
     Bei schneller Fahrt nur jedes 2., 4. oder 8. Bild – immer auf demselben Raster, damit schon dekodierte Bilder wieder
     verwendet werden (das Raster 8 ist zugleich das, was von jeder Datei zuerst ankommt). Im Halt davor/danach: die ersten bzw.
     letzten Bilder – der Einstieg ist sofort da. */
  function plan(x, dx) {
    wantSet = {}; if (SEQOFF || mode !== 'scroll' || !clips.length) return; var list = [], dir = dx < 0 ? -1 : 1;
    var add = function (c, f) { var s = c.s; f = clamp(f, 0, s.n - 1); if (!s.blob[f]) { for (var d = 1; d <= 4; d++) { if (s.blob[f + d]) { f += d; break; } if (s.blob[f - d]) { f -= d; break; } } if (!s.blob[f]) return; }
      var k = c.i * 1000 + f; if (!wantSet[k]) { wantSet[k] = 1; list.push([c, f]); } };
    for (var m = 0; m < clips.length; m++) { var c = clips[dir > 0 ? clips.length - 1 - m : m], s = c.s, j; if (!s || !s.l0 || x < c.x0 - 0.5 || x > c.x1 + 0.5) continue;
      if (x <= c.x0) { for (j = 0; j < 6; j++) add(c, j); add(c, 8); add(c, 16); }
      else if (x >= c.x1) { for (j = 0; j < 6; j++) add(c, s.n - 1 - j); add(c, s.n - 9); add(c, s.n - 17); }
      else { var per = Math.abs(dx) / (c.x1 - c.x0) * (s.n - 1), st = per > 5 ? 8 : per > 2.5 ? 4 : per > 1.3 ? 2 : 1, f = Math.round((x - c.x0) / (c.x1 - c.x0) * (s.n - 1) / st) * st, ah = CAP > 16 ? 10 : 6;
        add(c, f); for (j = 1; j <= ah; j++) add(c, f + dir * j * st); add(c, f - dir * st); add(c, f - 2 * dir * st); } }
    for (var i = 0; i < list.length; i++) decode(list[i][0], list[i][1]);
  }
  function clipIn(x) { for (var k = 0; k < clips.length; k++) if (x > clips[k].x0 + 1e-6 && x < clips[k].x1 - 1e-6) return clips[k]; return null; }
  function near(c, f, r) { for (var d = 0; d <= r; d++) { var e = BM[c.i * 1000 + f + d] || (f - d >= 0 ? BM[c.i * 1000 + f - d] : null); if (e) return e; } return null; }
  function hideFilm() { if (film && film.style.opacity !== '0') film.style.opacity = 0; root.classList.remove('mt-clip'); }
  function renderClip(c, x) {
    var s = c.s, u = clamp((x - c.x0) / (c.x1 - c.x0), 0, 1), ia = first[c.a], ib = first[c.b], A = F[ia], B = F[ib]; ensure(ia); ensure(ib);
    /* darunter: bis zur Mitte das Bild der Station A (Stand am Ende ihres Halts), danach das Bild der Station B */
    var rb = ok(B), sb = u >= 0.5 && rb;   /* Beschriftung wechselt erst, wenn auch das Standbild der Station B bereit ist */
    if (NOW < fadeT) { }                   /* Film blendet gerade nachträglich ein: die Standbilder darunter bleiben so lange stehen */
    else if (!sb) { if (ok(A)) { held = ia; pair(ia, -1); put(A, 1, 'scale(1.04)'); } else alone(fallback(ia)); }
    else { held = ib; pair(ib, -1); put(B, 1, 'scale(1)'); }
    /* nächstliegendes fertiges Bild zeichnen; fehlt es kurz (sehr schnelle Fahrt), bleibt das zuletzt gezeichnete stehen */
    var fi = Math.round(u * (s.n - 1)), e = near(c, fi, 12) || (shown && shown.c === c.i && Math.abs(shown.f - fi) <= 40 ? shown : null);   /* nie ein weit entferntes, früher gezeichnetes Bild */
    if (e && e !== shown) { try { if (film.width !== s.w || film.height !== s.h) { film.width = s.w; film.height = s.h; fctx = null; } if (!fctx) fctx = film.getContext('2d');
      fctx.drawImage(e.bm, 0, 0, s.w, s.h); shown = e; draws++; } catch (x2) { e = null; } }
    if (e) e.t = ++tick; ferr = e ? Math.abs(e.f - fi) : -1;
    film.style.transformOrigin = origin(A); film.style.transform = 'scale(' + (1 + 0.04 * (1 - sm(u, 0, 0.3))).toFixed(4) + ')';
    film.style.opacity = e ? clamp(Math.min(u, 1 - u) / 0.01, 0, 1).toFixed(3) : 0;   /* erstes/letztes Bild der Folge = Standbild: sofort deckend, keine lange Überblendung (sonst Doppelbild bei Filmen, die sofort losfahren) */
    root.classList.add('mt-clip'); root.classList.toggle('mt-moving', u > 0.06 && u < 0.94); station(sb ? c.b : c.a);
    if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')';
  }
  /* ---- Scrollposition ↔ Fortschritt ---- */
  function pinTop() { return parseFloat(getComputedStyle(pin).top) || 0; }
  /* Am Seitenanfang steht die Bühne noch unter dem hohen Kopf (in der Vorschau auch unter dem Hinweisband) und ragt um GAP unter
     den Rand; mit jedem gescrollten Pixel wird es einer weniger, bis sie unter dem Kopf haftet. Die Bedienzeile ist um genau
     diesen Rest angehoben (--mt-lift) und bleibt so auf dem Bildschirm stehen – kein Sprung, wenn der Kopf kompakt wird.
     Geschrieben wird nur, wenn sich der Wert ändert: also während der ersten GAP Pixel, danach nie mehr. */
  var GAP = 0, LIFT = -1, liftT = 0, HG = 0, BAND = 0, SB = 0;
  /* Was vom Abstand über den noch hohen Kopf (HG) hinausgeht, gehört dem Hinweisband der Vorschau, das über dem Kopf steht und als
     Erstes wegscrollt (--mt-band; öffentlich gibt es kein Band, der Wert ist dort immer 0). Um diesen Anteil darf das Bild auf
     Handy und Tablet hochkant unter seine Mindesthöhe schrumpfen (CSS): Die Platzprüfung (fitCheck) rechnet ohne Band, damit
     sich die Vorschau wie die öffentliche Seite verhält – ohne diesen Ausgleich lag die Bedienzeile in der Vorschau auf kleinen
     Handy-Fenstern am Seitenanfang hinter der Kontaktleiste, bis das Band weggescrollt war (375 × 553: 70 px).
     In der ruhigen Darstellung steht die Bühne nicht; dort gilt die ganze Höhe des Bands (SB, aus offStatic()). */
  function band(b) { b = Math.max(0, b); if (b !== BAND) { BAND = b; if (b) root.style.setProperty('--mt-band', b + 'px'); else root.style.removeProperty('--mt-band'); } }
  function lift() { var sc = mode === 'scroll', v = sc ? Math.max(0, GAP - Math.round(window.pageYOffset || document.documentElement.scrollTop || 0)) : 0; band(sc ? v - HG : SB); if (v !== LIFT) { LIFT = v; root.style.setProperty('--mt-lift', v + 'px');
    /* Die Bedienzeile steht jetzt anders zum Bild: Punkte neu einpassen – an den Endlagen sofort, dazwischen erst, wenn die Seite ruht */
    clearTimeout(liftT); if (v === 0 || v === GAP) refit(); else liftT = setTimeout(refit, 140); } }
  function refit() { clearTimeout(liftT); if (cur >= 0 && root.offsetParent) fitHots(); }
  /* ruhige Darstellung: Höhe von allem, was über dem Rundgang steht (--mt-off), und der Anteil des Hinweisbands daran (SB) */
  function offStatic() { if (!root.offsetParent) return; var so = Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop)), ok = so > 0 && so < window.innerHeight * 0.5;
    if (ok) root.style.setProperty('--mt-off', so + 'px');
    SB = ok && !FLOW && hdEl && window.innerHeight >= 430 ? Math.max(0, so - Math.ceil(hdEl.getBoundingClientRect().height)) : 0; }
  function layout() {
    fitCheck(); root.classList.toggle('mt-tight', TIGHT);
    var st = staticMode(), same = !st && mode === 'scroll' && root.classList.contains('mt-scroll') && root.offsetParent && Math.abs(pin.offsetHeight * (MOB.matches ? 0.8 : 1) - U) < 1.5;
    /* nur die Browserleiste hat sich bewegt (Handy) oder ein Ereignis ohne Grössenwechsel: Masse gelten weiter, eine laufende Fahrt läuft weiter */
    if (same && !clips.some(function (c) { var q = c.q[form()]; return c.s && (!q || c.s.u[0] !== q[0]); })) { var o2 = Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop));
      if (o2 > 0 && o2 < window.innerHeight * 0.5) root.style.setProperty('--mt-off', o2 + 'px'); measure(); fitHots(); snap = true; schedule(); return; }
    jumpY = -1; var gg = gl ? goal : -1; if (gl) { cancelAnimationFrame(gl); gl = 0; goal = -1; }   /* laufende Gleitfahrt: ihre Pixelziele gelten nach dem Grössenwechsel nicht mehr – direkt ans Ziel */
    /* Wer schon unterhalb der Fahrt liest (z. B. «Tour überspringen» noch während des Ladens, Handy gedreht), behält seine Stelle:
       Der Abschnitt wird gleich höher oder niedriger – der folgende Abschnitt bleibt an seinem Platz auf dem Bildschirm.
       Die Scroll-Verankerung des Browsers ist dafür kurz aus (nicht jeder Browser hat sie; so gleicht nur eine Stelle aus). */
    var nx = root.nextElementSibling; while (nx && !nx.getClientRects().length) nx = nx.nextElementSibling;   /* der nächste Abschnitt mit Fläche (kein Skript, nichts Verborgenes) */
    var de = document.documentElement, vh = window.innerHeight, y0 = window.pageYOffset || de.scrollTop, nt = nx && root.offsetParent ? nx.getBoundingClientRect().top : 1e9;
    /* «unterhalb der Fahrt»: Hat sich das Fenster geändert (Handy gedreht), hat der Browser die Seite schon neu umbrochen – dann
       gilt, was vor der Änderung zu sehen war (seenPast, beim Scrollen aus den gemerkten Massen gerechnet), nicht die neue Lage. */
    var vsame = !gH || (gW === window.innerWidth && gVH === vh);
    var past = vsame ? y0 > 2 && (nt < vh * 0.5 || (mode === 'scroll' && U > 1 && X >= L - 0.001 && nt < vh)) : seenPast, oa = de.style.overflowAnchor;
    /* nach einer Drehung, kurz unterhalb der Fahrt: der folgende Abschnitt kommt wieder dorthin, wo er vor der Drehung stand
       (der Browser hat die Bühne schon in neuer Höhe umbrochen); weiter unten auf der Seite wird nur die eigene Änderung ausgeglichen */
    if (!vsame && past && seenNt > -vh && seenNt < 2 * vh) nt = Math.min(seenNt, vh * 0.5);
    if (past) de.style.overflowAnchor = 'none';
    var ua = !vsame && past && anc && document.documentElement.contains(anc.el) && anc.el.getClientRects().length ? anc : null;   /* gemerkte Lesestelle (nur nach einer Grössenänderung, nur wenn die Seite seither ruhte) */
    var hold = function () { if (!past || !nx) return; var d = ua ? ua.el.getBoundingClientRect().top - (hb() + ua.dy) : nx.getBoundingClientRect().top - nt; if (Math.abs(d) > 1) { try { window.scrollBy({ top: d, behavior: 'instant' }); } catch (e) { window.scrollBy(0, d); } } de.style.overflowAnchor = oa; };
    F.forEach(pick);   /* andere Breite (Gerät gedreht): je Bild die passende, schon geladene Variante zeigen */
    st = staticMode(); var wasStatic = mode === 'static' && root.classList.contains('mt-static'); mode = st ? 'static' : 'scroll'; root.classList.toggle('mt-static', st); root.classList.toggle('mt-scroll', !st); root.classList.toggle('mt-flow', st && FLOW);
    if (st) { var keepTop = !past && !wasStatic && root.offsetParent && X > 0.02;
      /* Auch hier gilt die sichtbare Höhe unter allem, was über dem Rundgang steht: nachführen (offStatic, auch aus measure():
         das Hinweisband der Vorschau bricht nach dem Drehen oder mit geladener Schrift anders um; vorher blieb der Wert vom
         Laden stehen). Der Anteil des Bands geht auf Handy und Tablet hochkant vom Bild ab – nicht in der freien Darstellung
         und nicht in niedrigen Fenstern, wo die Bühne ohnehin so hoch ist wie ihr Inhalt. */
      root.style.height = ''; offStatic(); lift();
      lastA = lastB = -2; render(F[first[gg >= 0 ? gg : Math.max(cur, 0)]].h0); fitHots(); hold();
      if (keepTop) { try { window.scrollTo({ top: Math.max(0, Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop())), behavior: 'instant' }); } catch (e) { } }   /* Abschnitt ist jetzt kurz: an seinen Anfang */
      measure(); navPut(); return; }
    clips.forEach(function (c) { var q = c.q[form()]; if (c.s && (!q || c.s.u[0] !== q[0])) drop(c); });   /* andere Bildgrösse (Handy gedreht, Fenster verändert): Bildfolgen der neuen Grösse holen */
    if (!root.offsetParent) { hold(); return; }         /* Seite gerade nicht sichtbar */
    /* Bühnenhöhe = sichtbare Höhe unter allem, was über dem Rundgang steht (Kopf, in der Vorschau auch das Hinweisband) */
    var off = Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop)); if (off > 0 && off < window.innerHeight * 0.5) root.style.setProperty('--mt-off', off + 'px');
    /* solange der Kopf noch nicht kompakt ist, ragt die Bühne um diese Differenz unter den Bildschirmrand: Bedienzeile entsprechend anheben */
    GAP = Math.max(0, Math.round(off - pinTop())); HG = headGap(); root.style.setProperty('--mt-gap', GAP + 'px'); lift();   /* vor der Messung der Bühnenhöhe: der Abstand bestimmt auf dem Handy die Bildhöhe */
    var h = pin.offsetHeight; if (!h) { hold(); return; }
    /* Stelle der Fahrt merken: mitten in der Fahrt der genaue Fortschritt; kommt die Seite aus der ruhigen Darstellung zurück
       (Handy wieder hochkant), die Station, die dort zu sehen war – in ihrer Ruhelage, nicht am Ende des Übergangs davor */
    /* Eine Grössenänderung kommt selten allein: Nach dem Drehen fährt der Kopf über mehrere Bilder auf seine neue Höhe, mit ihm
       ändert sich die Bühnenhöhe, und layout() läuft mehrmals hintereinander. Nahm jeder Durchgang den gerade gerechneten
       Fortschritt als Ausgangswert, summierten sich die Reste (gemessen auf dem Tablet: 0,05–0,1 Stationslängen je Drehung, nach
       fünf Drehungen stand die Fahrt nicht mehr an der Station). Darum gilt für alle Durchgänge einer Änderung der Fortschritt
       von VOR dem ersten – aber nur, wenn die Seite dabei ruhte (gedreht wird im Stand). Scrollt jemand, während z. B. die
       Browserleiste ein- oder ausfährt, bleibt es beim laufenden Wert: Eine Eingabe wird nie zurückgestellt. */
    var tn = (window.performance && performance.now) ? performance.now() : Date.now(), kept = keepX >= 0 && tn - keepT < 800;
    var was = past || wasStatic ? -1 : kept ? keepX : U > 1 && X > 0.02 ? Math.min(X, L) : -1, backTo = !past && wasStatic && cur > 0 ? cur : -1;
    if (was >= 0 && (kept || tn - scT > 200)) { keepX = was; keepT = tn; } else keepX = -1;
    U = h * (MOB.matches ? 0.8 : 1); root.style.height = Math.round(h + L * U) + 'px'; lastA = lastB = -2; hold(); measure();
    if (backTo >= 0) { geoT = 0; try { window.scrollTo({ top: target(backTo), behavior: 'instant' }); } catch (e) { } }
    else if (was >= 0 && Math.abs(progress() - was) > (keepX >= 0 ? 0.002 : 0.03)) { geoT = 0; try { window.scrollTo({ top: Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop() + was * U), behavior: 'instant' }); } catch (e) { } }
    snap = true; update(); fitHots(); if (gg >= 0) { go(gg, { instant: true }); keepX = progress(); keepT = tn; }   /* Gleitfahrt lief: ihr Ziel gilt, auch für die folgenden Durchgänge */
    navPut(); queue();
  }
  /* Lage des Abschnitts auf der Seite: nicht in jedem Bild gemessen (das erzwingt Layoutberechnungen), sondern beim Aufbau,
     bei Grössenänderungen und während der Bewegung höchstens viermal je Sekunde; je Bild wird nur die Scrollposition gelesen */
  var gTop = 0, gPin = 0, geoT = 0, gH = 0, gW = 0, gVH = 0, seenPast = false, seenNt = 0;
  function measure() { gPin = pinTop(); gTop = root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop); gH = root.offsetParent ? root.offsetHeight : 0; gW = window.innerWidth; gVH = window.innerHeight;
    geoT = (window.performance && performance.now) ? performance.now() : Date.now(); see();
    /* Was über dem Rundgang steht, kann seine Höhe ändern (Schrift geladen, Hinweisband der Vorschau bricht anders um): GAP nachführen */
    if (root.offsetParent) { if (mode === 'static') offStatic(); else { var g = Math.max(0, Math.round(gTop - gPin)); if (g !== GAP) { GAP = g; HG = headGap(); root.style.setProperty('--mt-gap', g + 'px'); } } lift(); } }
  /* Liest die Leserin schon unterhalb der Fahrt? Aus den gemerkten Massen gerechnet (keine Layoutmessung), bei jedem Scroll-Ereignis;
     gilt nur, solange das Fenster so gross ist wie bei der letzten Messung. layout() braucht den Stand von VOR einer Drehung. */
  function see() { if (!gH || gW !== window.innerWidth || gVH !== window.innerHeight) return; var y = window.pageYOffset || document.documentElement.scrollTop, n = gTop + gH - y;
    seenNt = n; seenPast = y > 2 && (n < gVH * 0.5 || (mode === 'scroll' && U > 1 && X >= L - 0.001 && n < gVH)); }
  function progress() { return clamp(((window.pageYOffset || document.documentElement.scrollTop) + gPin - gTop) / U, 0, L); }
  function update() { raf = 0; if (!root.offsetParent) return; if (mode !== 'scroll') { lastA = lastB = -2; render(F[first[Math.max(cur, 0)]].h0); return; }   /* ruhige Darstellung: nachgeladenes Bild einsetzen */
    /* Das Bild folgt der Scrollposition; die Seite selbst scrollt unverändert (kein Abfangen von Rad oder Finger). Mit dem
       Finger und während einer Gleitfahrt gilt die Position unmittelbar – das Scrollen des Browsers ist dort schon gleichmässig;
       beim Mausrad (Stufen) wird kurz geglättet. Ein grosser Sprung zeigt direkt das Ziel. */
    var now = (window.performance && performance.now) ? performance.now() : Date.now(); if (now - geoT > 250) measure();
    lift();
    var T = progress(), dt = Math.min(120, Math.max(8, now - lastT)), d = T - X, ox = X; lastT = now;
    NOW = now;
    if (snap || Math.abs(d) > 1.8) { snap = false; if (Math.abs(d) > 0.3) seqC = stillC = null; moveT = now; render(T); ox = X; }   /* grosser Sprung: direkt das Ziel */
    else if (Math.abs(d) < 0.0015) {
      /* Die Fahrt steht in einem Übergang, der mit Standbildern begonnen hat (Film war noch nicht da), und das passende
         Filmbild ist inzwischen bereit: weich einblenden. Position und Station ändern sich dadurch nicht. */
      if (stillC && !SEQOFF && now - moveT > 300) { var us = stillC.s, uu = (T - stillC.x0) / (stillC.x1 - stillC.x0);
        if (us && us.l0 && near(stillC, Math.round(uu * (us.n - 1)), 1)) { seqC = stillC; stillC = null; fadeT = now + 300; film.style.transition = 'opacity .28s linear';
          setTimeout(function () { film.style.transition = ''; fadeT = 0; schedule(); }, 320); } }
      render(T); if (now < idleT) schedule(); }   /* kurz weiterprüfen: der Kopf ändert seine Höhe ohne Scroll-Ereignis; fertig dekodierte Bilder melden sich selbst (schedule) */
    else { moveT = now; render(X + d * ((gl || touchT > wheelT) ? 1 : 1 - Math.exp(-dt / 70))); idleT = now + 600; schedule(); }
    if (!started && X > 0.02) started = true;
    plan(X, X - ox); var kq = clipK(X) + (started ? 100 : 0); if (qCur !== kq) { qCur = kq; queue(); }
    lastY = window.pageYOffset || document.documentElement.scrollTop; }
  function schedule() { if (!raf) raf = requestAnimationFrame(update); }
  function target(i) { var f = F[first[i]], r = root.getBoundingClientRect(); return Math.round(r.top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop() + (i === 0 ? 0 : (f.h0 + (f.h1 - f.h0) * 0.45) * U)); }
  function go(i, opt) {
    i = clamp(i, 0, N - 1);
    if (mode === 'static') { lastA = lastB = -2; render(F[first[i]].h0); return; }
    stopGlide(); keepX = -1; goal = i; clearTimeout(goalT); goalT = setTimeout(function () { goal = -1; }, 1400);
    var y = target(i), inst = (opt && opt.instant) || (RMQ && RMQ.matches);
    try { window.scrollTo({ top: y, behavior: inst ? 'instant' : 'smooth' }); } catch (e) { window.scrollTo(0, y); }   /* 'instant': html hat scroll-behavior:smooth */
    if (inst) { snap = true; update(); jumpY = y; jumpN = 4; requestAnimationFrame(settle); }
  }
  /* Sofortsprung: Die Seite muss genau am Ziel stehen bleiben. In Chromium (Handybreite, Fingertipp) verschob der Browser die
     Seite im Bild nach dem Sprung einmal um 12–13 px, ohne dass ein Skript scrollte (gemessen: 9 von 10 Sprüngen aus «Im
     Rundgang ansehen»). Darum wird die Lage in den nächsten Bildern nachgeprüft und einmal richtiggestellt. Jede Eingabe der
     Leserin (Finger, Rad, Taste, Maus) und jede Grössenänderung beendet die Nachprüfung sofort – sie hat immer Vorrang. */
  var jumpY = -1, jumpN = 0, keepX = -1, keepT = 0, scT = 0;
  function settle() { if (jumpY < 0) return; var cy = window.pageYOffset || document.documentElement.scrollTop, d = cy - jumpY;
    if (Math.abs(d) > 1 && Math.abs(d) < 120 && mode === 'scroll') { try { window.scrollTo({ top: jumpY, behavior: 'instant' }); } catch (e) { } snap = true; update(); }
    if (--jumpN > 0) requestAnimationFrame(settle); else jumpY = -1; }
  /* Gleitfahrt: ruhige, gleichmässige Fahrt an eine Station (Knöpfe «Gebäude betreten», Weiter/Zurück, Punkte im Bild) – die
     Übergangsvideos laufen dabei sichtbar ab statt in einem Sekundenbruchteil. Jede Eingabe (Mausrad, Finger, Taste, Klick)
     beendet sie sofort; es wird nur gescrollt, nichts abgefangen. */
  function stopGlide(e) { if (e && e.type) { jumpY = -1; keepX = -1; } if (gl && !(e && e.type && performance.now() - glT < 120)) { cancelAnimationFrame(gl); gl = 0; clearTimeout(goalT); if (e && e.type) goalT = setTimeout(function () { goal = -1; }, 400); else goal = -1; } }   /* Ziel kurz merken: ein Klick auf «Weiter» während der Fahrt zählt von dort weiter */   /* die Eingabe, die die Fahrt gerade ausgelöst hat, zählt nicht */
  function glide(i, cap) {
    i = clamp(i, 0, N - 1);
    if (mode === 'static' || (RMQ && RMQ.matches) || !window.performance) { go(i); return; }
    stopGlide(); keepX = -1; clearTimeout(goalT); goal = i; glT = performance.now(); if (!started) { started = true; queue(); }
    var y0 = window.pageYOffset || document.documentElement.scrollTop, y1 = target(i), ms = clamp(Math.abs(y1 - y0) / U * 2500, 700, cap || 15000), t0 = performance.now(), ra = Math.min(0.16, 700 / ms), vm = 1 / (1 - ra);   /* An- und Auslauf höchstens 0,7 s: Bei der langen Fahrt «Gebäude betreten» (rund 14 s) dauerte der Anlauf 2,3 s – nach 0,3 s hatte sich das Bild erst 4 px bewegt, der Knopf wirkte träge */
    if (Math.abs(y1 - y0) < 2) { goal = -1; return; }
    (function step() { var k = clamp((performance.now() - t0) / ms, 0, 1), e = k < ra ? vm * k * k / (2 * ra) : k > 1 - ra ? 1 - vm * (1 - k) * (1 - k) / (2 * ra) : vm * (k - ra / 2);   /* gleichmässiges Tempo, sanft an und aus */
      try { window.scrollTo({ top: Math.round(y0 + (y1 - y0) * e), behavior: 'instant' }); } catch (x) { window.scrollTo(0, y0 + (y1 - y0) * e); }
      if (k < 1) gl = requestAnimationFrame(step); else { gl = 0; goalT = setTimeout(function () { goal = -1; }, 260); } })();
  }
  /* direkt an eine Station (Links ausserhalb der Fahrt, z. B. «Im Rundgang ansehen»): ohne Fahrt durch die Stationen davor,
     Fokus auf die Station in der Leiste */
  function show(i) { i = clamp(i, 0, N - 1); stopGlide();
    if (mode === 'static') { go(i); try { root.scrollIntoView({ behavior: 'instant', block: 'start' }); } catch (e) { root.scrollIntoView(); } }
    else { if (!started) { started = true; } go(i, { instant: true }); queue(); }
    try { navb[i].focus({ preventScroll: true }); } catch (e) { } }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, stopGlide, { passive: true }); });
  window.addEventListener('touchmove', function () { keepX = -1; }, { passive: true });   /* Finger bewegt sich: nichts festhalten */
  ['touchstart', 'touchmove'].forEach(function (ev) { window.addEventListener(ev, function () { touchT = Date.now(); }, { passive: true }); });
  ['wheel', 'keydown'].forEach(function (ev) { window.addEventListener(ev, function () { wheelT = Date.now(); }, { passive: true }); });
  /* zurück im Tab oder aus dem Seitenspeicher: Stelle der Fahrt bleibt, Bild wird frisch gezeichnet */
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { snap = true; schedule(); } });
  window.addEventListener('pageshow', function (e) { if (e.persisted) layout(); });
  /* ---- Lesestelle unterhalb der Fahrt beim Drehen des Geräts ----
     Wer weiter unten auf der Seite liest und das Gerät dreht, behält seine Stelle. Der Abschnitt des Rundgangs ändert dabei
     zweimal seine Höhe (der Browser bricht ihn in der neuen Breite um, danach setzt layout() die Länge der Fahrt), und die Texte
     dazwischen umbrechen neu. Mit dem Ausgleich am Folgeabschnitt allein wanderte die Stelle je Drehung um rund 450 px
     (gemessen in der Chromium-Simulation). Deshalb merkt sich die Seite, sobald sie ruht, das Element unter dem Kopf und seinen
     Abstand zur Kopfkante; layout() stellt nach einer Grössenänderung genau dieses Element wieder dorthin. Hält ein Browser die
     Stelle beim Drehen schon selbst, ist der Ausgleich null. Scrollt jemand, wird der Merker verworfen – während einer Scrollbewegung
     (auch wenn dabei die Browserleiste ein- oder ausfährt) wird nie zurückgestellt. */
  var anc = null, ancT = 0, hdrEl = document.querySelector('header');
  function hb() { var r = hdrEl ? hdrEl.getBoundingClientRect() : null; return r && r.bottom > 0 && r.bottom < window.innerHeight * 0.6 ? r.bottom : 0; }   /* Unterkante des feststehenden Kopfs */
  function ancRec() { ancT = 0; if (anc) return; if (!seenPast || !root.offsetParent) return;
    /* Tastpunkte unter dem Kopf (Mitte, links, rechts; drei Höhen): das kleinste getroffene Element nahe der Kopfkante. Ein Treffer
       auf einen ganzen Abschnitt (Punkt in einer Lücke) wäre ein schlechter Merker – sein Inhalt bricht nach dem Drehen anders um. */
    var top = hb(), vw = window.innerWidth, vh = window.innerHeight, xs = [0.5, 0.25, 0.75], ys = [28, 80, 140], best = null, bh = 1e9;
    for (var j = 0; j < ys.length; j++) { for (var i = 0; i < xs.length; i++) {
        var e = document.elementFromPoint(vw * xs[i], top + ys[j]), o, fix = false; if (!e || root.contains(e) || e === document.body || e === document.documentElement) continue;
        while (e.parentElement && getComputedStyle(e).display.indexOf('inline') === 0) e = e.parentElement;      /* Textstück → sein Absatz */
        for (o = e; o && o !== document.body; o = o.parentElement) { var ps = getComputedStyle(o).position; if (ps === 'fixed' || ps === 'sticky') { fix = true; break; } }   /* Kopf, Menü, Kontaktleiste: stehen fest, taugen nicht als Merker */
        if (fix) continue; var r = e.getBoundingClientRect(); if (r.height < 4 || r.height >= bh) continue; bh = r.height; best = { el: e, dy: r.top - top }; }
      if (best && bh < vh * 0.9) break; }   /* nahe der Kopfkante und klein genug: nicht weiter unten suchen */
    anc = best; }
  window.addEventListener('scroll', function () { see(); schedule(); if (goal >= 0) { clearTimeout(goalT); goalT = setTimeout(function () { goal = -1; }, 260); }
    if (keepX < 0) scT = (window.performance && performance.now) ? performance.now() : Date.now();   /* eigene Korrekturen während des Festhaltens zählen nicht als Bewegung */
    /* wirklich gescrollt (das gemerkte Element steht nicht mehr an seinem Platz): Merker verwerfen und neu setzen, sobald die Seite
       ruht. Die eigenen Ausgleichsschritte nach dem Drehen lassen ihn stehen – so führt Hin- und Zurückdrehen an dieselbe Stelle. */
    if (anc && Math.abs(anc.el.getBoundingClientRect().top - (hb() + anc.dy)) > 40) anc = null;
    if (!anc) { clearTimeout(ancT); ancT = setTimeout(ancRec, 160); } }, { passive: true });
  window.addEventListener('resize', layout); window.addEventListener('orientationchange', layout); 
  /* Seitenwechsel und Sprungziele (Router in p3b):
     – jede laufende Gleitfahrt endet;
     – ein Sprungziel ausserhalb der Fahrt («Tour überspringen» → Leistungen, Menü → Kontakt …) wird direkt angesprungen, die
       Fahrt läuft nicht im Zeitraffer durch;
     – zurück von einer Leistungsseite oder vom Formular (Browser-Zurück): an dieselbe Stelle der Startseite, nicht an den
       Seitenanfang, und der Fokus steht wieder auf dem Link, über den die Seite verlassen wurde. */
  var page = root.closest ? root.closest('[data-page]') : null, lastLink = null, away = !root.offsetParent, hn = 0;
  /* Zurück/Vor oder neuer Seitenaufruf? Ein Klick auf einen Link legt einen neuen Verlaufseintrag ohne Zustand an; jeder
     besuchte Eintrag bekommt hier eine Marke. Trägt der Eintrag beim Wechsel schon eine, ist es eine Bewegung im Verlauf.
     (popstate taugt dafür nicht: es kommt auch bei Klicks auf Sprungziele.) */
  function seen() { try { var st = history.state; if (st && st.irN !== undefined) { hn = Math.max(hn, st.irN); return true; }
    var o = {}; if (st && typeof st === 'object') for (var k in st) o[k] = st[k]; o.irN = ++hn; history.replaceState(o, ''); } catch (e) { } return false; }
  seen();
  document.addEventListener('click', function (e) { var a = e.target && e.target.closest ? e.target.closest('a[href^="#"]') : null; if (a && page && page.contains(a)) lastLink = a; }, true);
  window.addEventListener('hashchange', function () {
    var back = seen() && away, y = lastY, id = (location.hash || '').slice(1), el = id ? document.getElementById(id) : null; stopGlide(); goal = -1;   /* back: im Verlauf zurück auf die Startseite, von einer anderen Seite aus */
    if (!back && el && el !== root && !root.contains(el) && root.offsetParent && el.offsetParent) { try { el.scrollIntoView({ behavior: 'instant', block: 'start' }); } catch (e) { } snap = true; }
    setTimeout(function () { layout(); away = !root.offsetParent; if (!back || away) return;
      var put2 = function () { if (!root.offsetParent) return; if (mode === 'scroll' && y > 4) { try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { } snap = true; update(); }
        var a = lastLink; if (a && document.contains(a) && a.offsetParent && !(a.closest && a.closest('[inert]')) && a.tabIndex >= 0) { try { a.focus({ preventScroll: true }); } catch (e) { } }
        else if (cur >= 0 && X > 0.02 && X < L - 0.02) { try { navb[cur].focus({ preventScroll: true }); } catch (e) { } } };
      put2(); setTimeout(put2, 220); }, 80);   /* zweimal: der Browser stellt seine eigene (oft falsche) Position teils verspätet her */
  });
  if (RMQ) { if (RMQ.addEventListener) RMQ.addEventListener('change', layout); else if (RMQ.addListener) RMQ.addListener(layout); }
  if (window.ResizeObserver) { var ro3 = new ResizeObserver(refitMode); ['.mt-texts', '.mt-steps'].forEach(function (q2) { var e = root.querySelector(q2); if (e) ro3.observe(e); }); }
  if (window.ResizeObserver && navO) new ResizeObserver(navPut).observe(navO);   /* Leiste ist breiter oder schmaler geworden: aktive Station wieder in die Mitte */
  if (window.ResizeObserver) new ResizeObserver(function () { if (mode === 'scroll' && Math.abs(pin.offsetHeight * (MOB.matches ? 0.8 : 1) - U) > 2) layout(); else { geoT = 0; schedule(); } }).observe(pin);
  /* Kopf und (in der Vorschau) Hinweisband stehen über dem Rundgang: Ändert sich ihre Höhe ohne Scroll-Ereignis (Schrift nachgeladen,
     Kopf wird kompakt), verschiebt sich der Abschnitt – Lage neu messen, sonst stimmt der Abstand der Bedienzeile am Seitenanfang nicht. */
  var above = []; (function () { for (var e = root; e && e !== document.body; e = e.parentNode) for (var q = e.previousElementSibling; q; q = q.previousElementSibling) above.push(q); })();
  var regeo = function () { if (!root.offsetParent) return; measure(); schedule(); };
  if (window.ResizeObserver && above.length) { var ro2 = new ResizeObserver(regeo); above.forEach(function (e) { ro2.observe(e); }); }
  if (document.fonts && document.fonts.ready && document.fonts.ready.then) document.fonts.ready.then(function () { refitMode(); regeo(); });
  root.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g && root.contains(g)) { e.preventDefault(); glide(+g.getAttribute('data-go'), g.closest('.mt-nav') ? 2600 : 0); return; }
    var s = e.target.closest('[data-step]'); if (s) { glide((goal >= 0 ? goal : cur) + (+s.getAttribute('data-step'))); return; }
    var a = e.target.closest('a[data-pre]'); if (a && root.contains(a)) emit('request-quote', { service: a.getAttribute('data-pre'), station: keys[cur], source: 'tour', version: 1 });
  });
  root.querySelector('.mt-nav').addEventListener('keydown', function (e) {       /* nur in der Stationsleiste; Seite scrollt sonst wie gewohnt */
    var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0; if (!d) return;
    var n = clamp((goal >= 0 ? goal : cur) + d, 0, N - 1); glide(n, 2600); e.preventDefault(); try { navb[n].focus({ preventScroll: true }); } catch (x) { }   /* Fokus wandert mit */
  });
  vr(F[0]).ready = true; layout(); if (cur < 0) station(0);   /* das erste Bild steht schon im Dokument (vom Browser geladen) */
  if (clips.length) { var pf = function () { setTimeout(function () { loaded = true; queue(); schedule(); }, 400); }; if (document.readyState === 'complete') pf(); else window.addEventListener('load', pf); }   /* Bildfolgen erst nach dem Laden der Seite */
  root.__mt = true;
  window.__MT = { go: go, glide: glide, show: show, stop: stopGlide, layout: layout, target: target,
    state: function () { return { index: cur, key: keys[cur], n: N, mode: mode, flow: FLOW && mode === 'static', tight: TIGHT, x: +X.toFixed(4), length: +L.toFixed(3), progress: +(X / L).toFixed(4), lag: mode === 'scroll' && root.offsetParent ? +Math.abs(progress() - X).toFixed(4) : 0, moving: root.classList.contains('mt-moving'), clip: !!seqC && root.classList.contains('mt-clip') && +film.style.opacity > 0, playing: false, draws: draws, film: shown ? [shown.c, shown.f] : null, ferr: seqC ? ferr : -1, still: !!stillC, spans: clips.map(function (c) { return [+c.x0.toFixed(3), +c.x1.toFixed(3)]; }), started: started, cache: bmN, seqs: clips.map(function (c) { return c.s ? [c.k, c.s.ps[0], c.s.ps[1], c.s.got, c.s.n, c.s.l0 ? 1 : 0] : [c.k, 0, 0, 0, c.q[form()] ? c.q[form()][2] : 0, 0]; }), seqOff: SEQOFF, net: net(), fx: null, frames: F.length, loaded: F.filter(rdy).length, imgs: root.querySelectorAll('.mt-pic img').length }; } };
  window.__jrGo = function (i) { go(i); };
})();
