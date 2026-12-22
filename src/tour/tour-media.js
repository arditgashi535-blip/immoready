/* ===================== Scrollfahrt durchs Gebäude (Medienrundgang) =====================
   Ein einziger Fortschrittswert x (aus der Scrollposition) steuert Bild, Kamerabewegung, aktive Station, Beschriftung und
   Navigation. Die Bühne (.mt-pin) bleibt stehen (position: sticky), der Abschnitt ist um die Länge der Fahrt höher. Vorwärts =
   rückwärts; beim Anhalten steht das Bild. Klicks, Tasten und Stationssprünge scrollen nur an die passende Stelle – es gibt
   keinen zweiten Zustand. Nichts fängt das Mausrad oder Touch ab.
   Bilder: Standbilder je Station plus optionale Zwischenbilder (rise.json → tour.media.scenes[].bridge). Übergänge werden aus x
   gerechnet (zoom: auf den Blickpunkt zu, door: Tür öffnet sich, pan: Seitenschritt, down: Abstieg, out: hinaus). Liegt für ein
   Stationspaar ein Übergangsvideo vor, wird es stattdessen direkt über currentTime gefahren (seekbar); bis es bereit ist und bei
   Fehlern bleiben die Bilder sichtbar. Bilder ausser dem ersten laden erst in der Nähe ihrer Verwendung.
   Ruhige Darstellung (kein Scroll-Antrieb): «Bewegung reduzieren» und sehr niedrige Bildschirme – Stationen wechseln dort per
   Knopf ohne Bewegung. Markup: tools/rise.py → media_markup. Ereignisse wie beim 3D-Rundgang: station-change, request-quote. */
(function () {
  var root = document.querySelector('section.mt#reise'); if (!root || root.__mt) return;
  var q = function (s) { return [].slice.call(root.querySelectorAll(s)); };
  var pin = root.querySelector('.mt-pin'), pics = q('.mt-pic'), texts = q('.mt-sc'), navb = q('.mt-nav button'),
    hots = q('.mt-hot'), steps = q('.mt-stepb'), video = root.querySelector('.mt-video'), bar = root.querySelector('.mt-prog i');
  var keys = texts.map(function (t) { return t.getAttribute('data-k'); }), N = keys.length, VIDS = {};
  try { VIDS = JSON.parse(root.getAttribute('data-v') || '{}'); } catch (e) { }
  var RMQ = window.matchMedia ? matchMedia('(prefers-reduced-motion: reduce)') : null, SAVE = !!(navigator.connection && navigator.connection.saveData);
  var MOB = window.matchMedia ? matchMedia('(max-width:700px)') : { matches: false };
  function emit(name, detail) { try { root.dispatchEvent(new CustomEvent(name, { detail: detail, bubbles: true })); } catch (e) { } }
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var sm = function (v, a, b) { v = clamp((v - a) / (b - a), 0, 1); return v * v * (3 - 2 * v); };

  /* ---- Zeitachse: je Bild ein ruhiger Abschnitt (Halt) und ein Übergang zum nächsten; Einheit = Höhe der Bühne ---- */
  var F = pics.map(function (p, i) { return { el: p, img: p.querySelector('img'), st: +p.getAttribute('data-st'), bridge: p.hasAttribute('data-bridge'), fx: p.getAttribute('data-fx') || 'zoom', i: i }; });
  var L = 0, first = [];           /* first[s] = Index des Hauptbilds der Station s */
  F.forEach(function (f, i) {
    if (!f.bridge) first[f.st] = i;
    f.cap = f.bridge && i > 0 ? F[i - 1].st : f.st;   /* Station der Beschriftung: ein Zwischenbild zählt noch zur vorherigen */
    f.h0 = L; L += f.bridge ? 0.14 : (i === 0 ? 0.42 : 0.62); f.h1 = L;
    if (i < F.length - 1) { var nx = F[i + 1]; f.t0 = L; L += nx.fx === 'door' ? 1.15 : (nx.bridge || f.bridge ? 0.85 : 0.95); f.t1 = L; }
  });
  /* Übergangsvideos je Stationspaar: Bereich auf der Zeitachse vom Ende des Halts A bis zum Beginn des Halts B */
  var clips = [];
  Object.keys(VIDS).forEach(function (k) { var ab = k.split('>'), a = keys.indexOf(ab[0]), b = keys.indexOf(ab[1]); if (a < 0 || b !== a + 1) return; clips.push({ k: k, src: VIDS[k], a: a, b: b, x0: F[first[a]].h1, x1: F[first[b]].h0 }); });

  var mode = 'scroll', U = 1, cur = -1, lastA = -2, lastB = -2, X = 0, raf = 0, clip = null, clipFail = {}, held = 0, goal = -1, goalT = 0, lastY = 0, pop = false, snap = true, lastT = 0, gl = 0, glT = 0, DT = 0, vT = -1, vS = 0, vC = null, noPlay = 0, idleT = 0;
  function staticMode() { return (RMQ && RMQ.matches) || window.innerHeight < 430 || !window.requestAnimationFrame; }
  function origin(f) { var m = MOB.matches; return (f.el.getAttribute(m ? 'data-oxm' : 'data-ox') || '50') + '% ' + (f.el.getAttribute(m ? 'data-oym' : 'data-oy') || '55') + '%'; }
  function ensure(i) {             /* Bilder in der Nähe laden (vorheriges, aktuelles, zwei nächste) */
    for (var k = i - 1; k <= i + 2; k++) { var f = F[k]; if (!f || f.loaded) continue; f.loaded = true;
      var s = f.el.querySelector('source[data-srcset]'); if (s) { s.srcset = s.getAttribute('data-srcset'); s.removeAttribute('data-srcset'); }
      if (f.img.hasAttribute('data-src')) { f.img.src = f.img.getAttribute('data-src'); f.img.removeAttribute('data-src'); } }
  }
  /* bereit = geladen UND dekodiert (decode() vor dem ersten Einblenden vermeidet einen Ruckler mitten im Übergang) */
  function ok(f) { if (f.ready) return true; if (f.bad) return false; if (f.img.complete && f.img.naturalWidth > 0 && !f.dec) { f.dec = true; var fin = function () { f.ready = true; schedule(); }; if (f.img.decode) f.img.decode().then(fin, fin); else fin(); } return false; }
  /* Ersatz, wenn das Bild der Position (noch) nicht bereit ist oder ausgefallen ist: zuletzt gezeigtes, sonst nächstgelegenes
     bereites Bild – die Bühne ist nie leer, die Beschriftung passt trotzdem zur Position */
  function fallback(i) { if (F[held] && F[held].ready) return held; for (var d = 1; d < F.length; d++) { if (F[i - d] && F[i - d].ready) return i - d; if (F[i + d] && F[i + d].ready) return i + d; } return 0; }
  function alone(i) { pair(i, -1); put(F[i], 1, 'scale(1)'); }
  function put(f, o, tr, cp) { var s = f.el.style; s.opacity = o; s.transform = tr || 'none'; s.clipPath = cp || 'none'; s.webkitClipPath = cp || 'none'; }
  function pair(a, b) {            /* nur beim Wechsel des Bildpaars: Sichtbarkeit, Reihenfolge, Drehpunkt */
    if (a === lastA && b === lastB) return; lastA = a; lastB = b;
    F.forEach(function (f, i) { var on = i === a || i === b; f.el.style.visibility = on ? 'visible' : 'hidden'; f.el.style.zIndex = i === b ? 1 : 0; f.el.style.willChange = on ? 'transform,opacity' : 'auto'; if (!on) put(f, 0); });
    F[a].el.style.transformOrigin = origin(F[a]); if (b >= 0) F[b].el.style.transformOrigin = '50% 55%';
  }
  function station(i) {
    if (i === cur) return; var af = document.activeElement, inOld = cur >= 0 && af && (texts[cur].contains(af) || (af.classList && af.classList.contains('mt-hot') && root.contains(af)));
    cur = i; root.setAttribute('data-i', i);
    texts.forEach(function (t, k) { var on = k === i; t.classList.toggle('on', on); if (on) { t.removeAttribute('aria-hidden'); t.removeAttribute('inert'); } else { t.setAttribute('aria-hidden', 'true'); t.setAttribute('inert', ''); } });
    navb.forEach(function (b, k) { b.classList.toggle('on', k === i); if (k === i) { b.setAttribute('aria-current', 'step'); var o = b.parentNode.parentNode; if (o.scrollWidth > o.clientWidth + 2) o.scrollLeft = b.offsetLeft - (o.clientWidth - b.offsetWidth) / 2; } else b.removeAttribute('aria-current'); });
    hots.forEach(function (h) { var on = +h.getAttribute('data-sc') === i; h.classList.toggle('on', on); h.tabIndex = on ? 0 : -1; if (on) h.removeAttribute('aria-hidden'); else h.setAttribute('aria-hidden', 'true'); });
    steps[0].disabled = i === 0; steps[1].disabled = i === N - 1;
    /* lag der Fokus in der bisherigen Beschriftung, geht er nicht verloren, sondern auf die aktive Station der Leiste */
    if (inOld) { try { navb[i].focus({ preventScroll: true }); } catch (e) { } }
    fitHots();
    emit('station-change', { station: keys[i], index: i, progress: N > 1 ? i / (N - 1) : 0 });
  }
  /* Beschriftete Punkte einpassen: stösst ein Etikett an Navigation, Text, Schildchen oder den Bildrand, wandert es auf die
     linke Seite des Punkts; reicht das nicht, bleibt nur der Punkt (Name bleibt für Hilfstechnik erhalten) */
  function fitHots() {
    var stg = root.querySelector('.mt-stage').getBoundingClientRect(); if (!stg.width) return;
    var obs = [root.querySelector('.mt-nav ol'), root.querySelector('.mt-steps')].concat([].slice.call((texts[cur] || root).children)).map(function (e) { return e.getBoundingClientRect(); }).filter(function (r) { return r.width > 0; });
    var act = hots.filter(function (h) { return h.classList.contains('on'); }), done = [];
    var hit = function (a, r) { return a.left < r.right - 1 && a.right > r.left + 1 && a.top < r.bottom - 1 && a.bottom > r.top + 1; };
    var bad = function (h) { var r = h.getBoundingClientRect(); return r.left < stg.left || r.right > stg.right || r.top < stg.top || r.bottom > stg.bottom || obs.some(function (o) { return hit(r, o); }) || done.some(function (o) { return hit(r, o); }); };
    act.forEach(function (h) { h.classList.remove('flip', 'dot', 'off'); if (bad(h)) { h.classList.add('flip'); if (bad(h)) { h.classList.remove('flip'); h.classList.add('dot'); if (bad(h)) { h.classList.add('off'); h.tabIndex = -1; return; } } } h.tabIndex = 0; done.push(h.getBoundingClientRect()); });   /* passt auch der Punkt nicht (sehr kleine Fenster): ausblenden – Leiste und Knöpfe führen an dieselben Ziele */
  }
  /* ---- ein Bild aus dem Fortschritt x ---- */
  function render(x) {
    X = x; var cl = showClip(x); if (cl) { renderClip(cl, x); return; }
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
  /* ---- Übergangsvideo direkt über die Scrollposition fahren (nur wenn vorhanden und bereit) ----
     Die Clips werden nach dem Laden der Seite der Reihe nach vorab geholt (als Blob: vollständig im Speicher, Sprünge an jede
     Stelle ohne Nachladen). Jeder Clip beginnt auf dem Bild der Station A und endet auf dem Bild der Station B; darunter liegt
     immer das passende Standbild, an den Rändern wird kurz überblendet. */
  var canV = function (m) { try { return !!document.createElement('video').canPlayType(m); } catch (e) { return false; } };
  function fetchClip(c) {
    if (c.req) return c.req; var s = null; for (var k = 0; k < c.src.length; k++) if (canV(c.src[k][1])) { s = c.src[k]; break; }
    if (SAVE || !window.fetch || !window.URL || !s || /^data:|^blob:/.test(s[0])) { c.direct = 1; return (c.req = Promise.resolve()); }   /* eingebettete Clips: direkt */
    return (c.req = fetch(s[0]).then(function (r) { if (!r.ok) throw 0; return r.blob(); }).then(function (b) { c.blob = [[URL.createObjectURL(b), s[1]]]; schedule(); }, function () { c.direct = 1; schedule(); }));   /* kein Abruf möglich (z. B. Datei lokal geöffnet): Adresse direkt */
  }
  function prefetch() { var k = 0; (function next() { if (k >= clips.length || mode !== 'scroll') return; fetchClip(clips[k++]).then(next, next); })(); }
  function showClip(x) {
    if (!video) return null; var c = null;
    if (mode === 'scroll' && !SAVE) for (var k = 0; k < clips.length; k++) if (x > clips[k].x0 - 0.7 && x < clips[k].x1 + 0.2 && !clipFail[clips[k].k]) { c = clips[k]; break; }
    if (c && !c.blob && !c.direct) { fetchClip(c); c = null; }   /* erst zeigen, wenn der Clip vollständig geladen ist */
    if (c !== clip) {
      video.style.opacity = 0; video.onerror = video.onloadeddata = null; try { video.pause(); } catch (e) { }
      while (video.firstChild) video.removeChild(video.firstChild); video.removeAttribute('src'); clip = c;
      if (c) { c.ready = false; var srcs = c.blob || c.src, left = srcs.length;
        srcs.forEach(function (s) { var el = document.createElement('source'); el.src = s[0]; el.type = s[1]; el.onerror = function () { if (--left <= 0) clipFail[c.k] = 1; }; video.appendChild(el); });
        video.onloadeddata = function () { c.ready = true; schedule(); }; video.onerror = function () { clipFail[c.k] = 1; }; video.preload = 'auto'; try { video.load(); } catch (e) { clipFail[c.k] = 1; } }
      else { try { video.load(); } catch (e) { } }
    }
    var inside = !!(c && c.ready && x > c.x0 && x < c.x1 && video.duration > 0);
    if (!inside) { video.style.opacity = 0; root.classList.remove('mt-clip'); return null; }
    return c;
  }
  /* Lage des Videos auf schmalen Bildschirmen: die Hochformatbilder sind ein Ausschnitt (10:9) des Querformats – das Video
     (16:9, object-fit: cover) zeigt denselben Ausschnitt, damit an den Rändern des Clips nichts springt */
  function vpos(f) { if (!MOB.matches) return 50; var hx = parseFloat(f.el.getAttribute('data-hx')); if (isNaN(hx)) hx = 0.5;
    var st = pin.getBoundingClientRect(), w = Math.min(1, (st.width / Math.max(1, st.height)) / (16 / 9)), cx = hx * 0.375 + 0.3125; return w >= 0.999 ? 50 : clamp((cx - w / 2) / (1 - w), 0, 1) * 100; }
  function renderClip(c, x) {
    var u = clamp((x - c.x0) / (c.x1 - c.x0), 0, 1), ia = first[c.a], ib = first[c.b], A = F[ia], B = F[ib]; ensure(ia); ensure(ib);
    var dur = video.duration, t = u * (dur - 0.04), ct = video.currentTime, er = t - ct;
    /* vorwärts läuft das Video selbst (jedes Bild, gleichmässig) und wird über die Abspielgeschwindigkeit an der Position gehalten;
       rückwärts, im Stand und nach Sprüngen wird die Stelle direkt gesetzt */
    var v = (vC === c && vT >= 0 && DT > 0) ? (t - vT) / (DT / 1000) : 0; vS = vC === c ? vS * 0.6 + v * 0.4 : 0; vT = t; vC = c;
    if (!noPlay && DT > 0 && vS > 0.15 && er > -0.1 && er < 1.4 && ct < dur - 0.08) {
      var r = clamp(vS + er * 5, 0.25, 8);
      if (video.paused) { try { video.playbackRate = r; var pr = video.play(); if (pr && pr.catch) pr.catch(function (e) { if (e && e.name === 'NotAllowedError') noPlay = 1; }); } catch (e) { noPlay = 1; } }
      else if (Math.abs(video.playbackRate - r) > 0.06 * r) { try { video.playbackRate = r; } catch (e) { } }
    } else { if (!video.paused) { try { video.pause(); } catch (e) { } } if (!video.seeking && Math.abs(er) > 0.012) { try { video.currentTime = t; } catch (e) { } } }
    /* darunter: bis zur Mitte das Bild der Station A (Stand am Ende ihres Halts), danach das Bild der Station B */
    var rb = ok(B), sb = u >= 0.5 && rb;   /* Beschriftung wechselt erst, wenn auch das Standbild der Station B bereit ist */
    if (!sb) { if (ok(A)) { held = ia; pair(ia, -1); put(A, 1, 'scale(1.04)'); } else alone(fallback(ia)); }
    else { held = ib; pair(ib, -1); put(B, 1, 'scale(1)'); }
    var pa = vpos(A), pb = vpos(B); video.style.objectPosition = (pa + (pb - pa) * u).toFixed(2) + '% 50%';
    video.style.transformOrigin = origin(A); video.style.transform = 'scale(' + (1 + 0.04 * (1 - sm(u, 0, 0.3))).toFixed(4) + ')';
    video.style.opacity = clamp(Math.min(u / 0.045, (1 - u) / 0.045), 0, 1).toFixed(3);
    root.classList.add('mt-clip'); root.classList.toggle('mt-moving', u > 0.06 && u < 0.94); station(sb ? c.b : c.a);
    if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')';
  }
  /* ---- Scrollposition ↔ Fortschritt ---- */
  function pinTop() { return parseFloat(getComputedStyle(pin).top) || 0; }
  function layout() {
    var gg = gl ? goal : -1; if (gl) { cancelAnimationFrame(gl); gl = 0; goal = -1; }   /* laufende Gleitfahrt: ihre Pixelziele gelten nach dem Grössenwechsel nicht mehr – direkt ans Ziel */
    var st = staticMode(), wasStatic = mode === 'static' && root.classList.contains('mt-static'); mode = st ? 'static' : 'scroll'; root.classList.toggle('mt-static', st); root.classList.toggle('mt-scroll', !st);
    if (st) { var keepTop = !wasStatic && root.offsetParent && X > 0.02;
      root.style.height = ''; lastA = lastB = -2; render(F[first[gg >= 0 ? gg : Math.max(cur, 0)]].h0); fitHots();
      if (keepTop) { try { window.scrollTo({ top: Math.max(0, Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop())), behavior: 'instant' }); } catch (e) { } }   /* Abschnitt ist jetzt kurz: an seinen Anfang */
      return; }
    if (!root.offsetParent) return;                     /* Seite gerade nicht sichtbar */
    /* Bühnenhöhe = sichtbare Höhe unter allem, was über dem Rundgang steht (Kopf, in der Vorschau auch das Hinweisband) */
    var off = Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop)); if (off > 0 && off < window.innerHeight * 0.5) root.style.setProperty('--mt-off', off + 'px');
    /* solange der Kopf noch nicht kompakt ist, ragt die Bühne um diese Differenz unter den Bildschirmrand: Bedienzeile entsprechend anheben */
    root.style.setProperty('--mt-gap', Math.max(0, Math.round(off - pinTop())) + 'px');
    var h = pin.offsetHeight; if (!h) return;
    var was = mode === 'scroll' && U > 1 && X > 0.02 && X < L ? X : (wasStatic && cur > 0 ? F[first[cur]].h0 + 0.25 : -1);   /* Stelle der Fahrt merken */
    U = h * (MOB.matches ? 0.8 : 1); root.style.height = Math.round(h + L * U) + 'px'; lastA = lastB = -2;
    if (was >= 0 && Math.abs(progress() - was) > 0.03) { try { window.scrollTo({ top: Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop() + was * U), behavior: 'instant' }); } catch (e) { } }
    snap = true; update(); fitHots(); if (gg >= 0) go(gg, { instant: true });
  }
  function progress() { var r = root.getBoundingClientRect(); return clamp((pinTop() - r.top) / U, 0, L); }
  function update() { raf = 0; if (!root.offsetParent) return; if (mode !== 'scroll') { lastA = lastB = -2; render(F[first[Math.max(cur, 0)]].h0); return; }   /* ruhige Darstellung: nachgeladenes Bild einsetzen */
    /* weiche Nachführung: das Bild folgt der Scrollposition ohne Stufen (Mausrad), die Seite selbst scrollt unverändert */
    var t = progress(), now = (window.performance && performance.now) ? performance.now() : Date.now(), dt = Math.min(120, Math.max(8, now - lastT)), d = t - X; lastT = now;
    if (snap || Math.abs(d) > 1.8) { snap = false; DT = 0; vT = -1; render(t); }
    else if (Math.abs(d) < 0.002) { DT = dt; render(t); if ((clip && video && !video.paused) || now < idleT) schedule(); }   /* kurz weiterprüfen: der Kopf ändert seine Höhe ohne Scroll-Ereignis */
    else { var st = d * (1 - Math.exp(-dt / 90)), lim = limit(d) * dt; if (Math.abs(st) > lim) st = d < 0 ? -lim : lim; DT = dt; idleT = now + 600; render(X + st); schedule(); }
    lastY = window.pageYOffset || document.documentElement.scrollTop; }
  /* Tempogrenze im Übergangsvideo: das Bild folgt der Scrollposition höchstens mit 2,5-facher Abspielgeschwindigkeit (bei
     Rückstand schneller, bei schnellem Scrollen ohne Grenze) – ein Mausrad-Schritt oder eine Gleitfahrt ergibt eine gleichmässige Fahrt statt eines Sprungs. Die Seite
     scrollt unverändert; nur das Bild holt auf. */
  function limit(d) { var c = clip; if (!c || !c.ready || !video || !(video.duration > 0) || X < c.x0 - 0.01 || X > c.x1 + 0.01) return Infinity;
    var ad = Math.abs(d); if (ad > 0.9) return Infinity;   /* schnelles Scrollen: das Bild folgt direkt, nichts hängt nach */
    return (c.x1 - c.x0) / (video.duration * 1000) * clamp(2.5 + (ad - 0.15) * 40, 2.5, 24); }
  function schedule() { if (!raf) raf = requestAnimationFrame(update); }
  function target(i) { var f = F[first[i]], r = root.getBoundingClientRect(); return Math.round(r.top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop() + (i === 0 ? 0 : (f.h0 + (f.h1 - f.h0) * 0.45) * U)); }
  function go(i, opt) {
    i = clamp(i, 0, N - 1);
    if (mode === 'static') { lastA = lastB = -2; render(F[first[i]].h0); return; }
    stopGlide(); goal = i; clearTimeout(goalT); goalT = setTimeout(function () { goal = -1; }, 1400);
    var y = target(i), inst = (opt && opt.instant) || (RMQ && RMQ.matches);
    try { window.scrollTo({ top: y, behavior: inst ? 'instant' : 'smooth' }); } catch (e) { window.scrollTo(0, y); }   /* 'instant': html hat scroll-behavior:smooth */
    if (inst) { snap = true; update(); }
  }
  /* Gleitfahrt: ruhige, gleichmässige Fahrt an eine Station (Knöpfe «Gebäude betreten», Weiter/Zurück, Punkte im Bild) – die
     Übergangsvideos laufen dabei sichtbar ab statt in einem Sekundenbruchteil. Jede Eingabe (Mausrad, Finger, Taste, Klick)
     beendet sie sofort; es wird nur gescrollt, nichts abgefangen. */
  function stopGlide(e) { if (gl && !(e && e.type && performance.now() - glT < 120)) { cancelAnimationFrame(gl); gl = 0; clearTimeout(goalT); if (e && e.type) goalT = setTimeout(function () { goal = -1; }, 400); else goal = -1; } }   /* Ziel kurz merken: ein Klick auf «Weiter» während der Fahrt zählt von dort weiter */   /* die Eingabe, die die Fahrt gerade ausgelöst hat, zählt nicht */
  function glide(i, cap) {
    i = clamp(i, 0, N - 1);
    if (mode === 'static' || (RMQ && RMQ.matches) || !window.performance) { go(i); return; }
    stopGlide(); clearTimeout(goalT); goal = i; glT = performance.now();
    var y0 = window.pageYOffset || document.documentElement.scrollTop, y1 = target(i), ms = clamp(Math.abs(y1 - y0) / U * 2500, 700, cap || 15000), t0 = performance.now(), ra = 0.16, vm = 1 / (1 - ra);
    if (Math.abs(y1 - y0) < 2) { goal = -1; return; }
    (function step() { var k = clamp((performance.now() - t0) / ms, 0, 1), e = k < ra ? vm * k * k / (2 * ra) : k > 1 - ra ? 1 - vm * (1 - k) * (1 - k) / (2 * ra) : vm * (k - ra / 2);   /* gleichmässiges Tempo, sanft an und aus */
      try { window.scrollTo({ top: Math.round(y0 + (y1 - y0) * e), behavior: 'instant' }); } catch (x) { window.scrollTo(0, y0 + (y1 - y0) * e); }
      if (k < 1) gl = requestAnimationFrame(step); else { gl = 0; goalT = setTimeout(function () { goal = -1; }, 260); } })();
  }
  ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (ev) { window.addEventListener(ev, stopGlide, { passive: true }); });
  window.addEventListener('scroll', function () { schedule(); if (goal >= 0) { clearTimeout(goalT); goalT = setTimeout(function () { goal = -1; }, 260); } }, { passive: true });
  window.addEventListener('resize', layout); window.addEventListener('orientationchange', layout); window.addEventListener('popstate', function () { pop = true; });
  /* zurück von einer Leistungsseite oder vom Formular (Browser-Zurück): an dieselbe Stelle der Fahrt, nicht an den Seitenanfang */
  window.addEventListener('hashchange', function () { var back = pop, y = lastY; pop = false; setTimeout(function () { layout(); if (back && mode === 'scroll' && root.offsetParent && y > 4) { var put2 = function () { if (!root.offsetParent) return; try { window.scrollTo({ top: y, behavior: 'instant' }); } catch (e) { } update(); }; put2(); setTimeout(put2, 220); } }, 80); });   /* zweimal: der Browser stellt seine eigene (oft falsche) Position teils verspätet her */
  if (RMQ) { if (RMQ.addEventListener) RMQ.addEventListener('change', layout); else if (RMQ.addListener) RMQ.addListener(layout); }
  if (window.ResizeObserver) new ResizeObserver(function () { if (mode === 'scroll' && Math.abs(pin.offsetHeight * (MOB.matches ? 0.8 : 1) - U) > 2) layout(); }).observe(pin);
  F.forEach(function (f) { f.img.addEventListener('load', schedule); f.img.addEventListener('error', function () { f.loaded = true; f.bad = true; f.el.classList.add('mt-bad'); schedule(); }); });
  root.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g && root.contains(g)) { e.preventDefault(); glide(+g.getAttribute('data-go'), g.closest('.mt-nav') ? 2600 : 0); return; }
    var s = e.target.closest('[data-step]'); if (s) { glide((goal >= 0 ? goal : cur) + (+s.getAttribute('data-step'))); return; }
    var a = e.target.closest('a[data-pre]'); if (a && root.contains(a)) emit('request-quote', { service: a.getAttribute('data-pre'), station: keys[cur], source: 'tour', version: 1 });
  });
  root.querySelector('.mt-nav').addEventListener('keydown', function (e) {       /* nur in der Stationsleiste; Seite scrollt sonst wie gewohnt */
    var d = (e.key === 'ArrowRight' || e.key === 'ArrowDown') ? 1 : (e.key === 'ArrowLeft' || e.key === 'ArrowUp') ? -1 : 0; if (!d) return;
    var n = clamp((goal >= 0 ? goal : cur) + d, 0, N - 1); glide(n, 2600); e.preventDefault(); try { navb[n].focus({ preventScroll: true }); } catch (x) { }   /* Fokus wandert mit */
  });
  F[0].loaded = true; F[0].ready = true; layout(); if (cur < 0) station(0);
  if (clips.length) { var pf = function () { setTimeout(prefetch, 500); }; if (document.readyState === 'complete') pf(); else window.addEventListener('load', pf); }
  root.__mt = true;
  window.__MT = { go: go, glide: glide, skip: function () { }, layout: layout, target: target,
    state: function () { return { index: cur, key: keys[cur], n: N, mode: mode, x: +X.toFixed(4), length: +L.toFixed(3), progress: +(X / L).toFixed(4), lag: mode === 'scroll' && root.offsetParent ? +Math.abs(progress() - X).toFixed(4) : 0, moving: root.classList.contains('mt-moving'), clip: root.classList.contains('mt-clip'), playing: false, fx: null, videos: Object.keys(VIDS), frames: F.length, loaded: F.filter(function (f) { return f.ready; }).length }; } };
  window.__jrGo = function (i) { go(i); };
})();
