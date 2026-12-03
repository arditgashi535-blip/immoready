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
    f.h0 = L; L += f.bridge ? 0.14 : (i === 0 ? 0.42 : 0.62); f.h1 = L;
    if (i < F.length - 1) { var nx = F[i + 1]; f.t0 = L; L += nx.fx === 'door' ? 1.15 : (nx.bridge || f.bridge ? 0.85 : 0.95); f.t1 = L; }
  });
  /* Übergangsvideos je Stationspaar: Bereich auf der Zeitachse vom Ende des Halts A bis zum Beginn des Halts B */
  var clips = [];
  Object.keys(VIDS).forEach(function (k) { var ab = k.split('>'), a = keys.indexOf(ab[0]), b = keys.indexOf(ab[1]); if (a < 0 || b !== a + 1) return; clips.push({ k: k, src: VIDS[k], x0: F[first[a]].h1, x1: F[first[b]].h0 }); });

  var mode = 'scroll', U = 1, cur = -1, lastA = -2, lastB = -2, X = 0, raf = 0, clip = null, clipFail = {};
  function staticMode() { return (RMQ && RMQ.matches) || window.innerHeight < 430 || !window.requestAnimationFrame; }
  function origin(f) { var m = MOB.matches; return (f.el.getAttribute(m ? 'data-oxm' : 'data-ox') || '50') + '% ' + (f.el.getAttribute(m ? 'data-oym' : 'data-oy') || '55') + '%'; }
  function ensure(i) {             /* Bilder in der Nähe laden (vorheriges, aktuelles, zwei nächste) */
    for (var k = i - 1; k <= i + 2; k++) { var f = F[k]; if (!f || f.loaded) continue; f.loaded = true;
      var s = f.el.querySelector('source[data-srcset]'); if (s) { s.srcset = s.getAttribute('data-srcset'); s.removeAttribute('data-srcset'); }
      if (f.img.hasAttribute('data-src')) { f.img.src = f.img.getAttribute('data-src'); f.img.removeAttribute('data-src'); } }
  }
  /* bereit = geladen UND dekodiert (decode() vor dem ersten Einblenden vermeidet einen Ruckler mitten im Übergang) */
  function ok(f) { if (f.ready) return true; if (f.img.complete && f.img.naturalWidth > 0 && !f.dec) { f.dec = true; var fin = function () { f.ready = true; schedule(); }; if (f.img.decode) f.img.decode().then(fin, fin); else fin(); } return false; }
  function put(f, o, tr, cp) { var s = f.el.style; s.opacity = o; s.transform = tr || 'none'; s.clipPath = cp || 'none'; s.webkitClipPath = cp || 'none'; }
  function pair(a, b) {            /* nur beim Wechsel des Bildpaars: Sichtbarkeit, Reihenfolge, Drehpunkt */
    if (a === lastA && b === lastB) return; lastA = a; lastB = b;
    F.forEach(function (f, i) { var on = i === a || i === b; f.el.style.visibility = on ? 'visible' : 'hidden'; f.el.style.zIndex = i === b ? 1 : 0; f.el.style.willChange = on ? 'transform,opacity' : 'auto'; if (!on) put(f, 0); });
    F[a].el.style.transformOrigin = origin(F[a]); if (b >= 0) F[b].el.style.transformOrigin = '50% 55%';
  }
  function station(i) {
    if (i === cur) return; cur = i; root.setAttribute('data-i', i);
    texts.forEach(function (t, k) { var on = k === i; t.classList.toggle('on', on); if (on) { t.removeAttribute('aria-hidden'); t.removeAttribute('inert'); } else { t.setAttribute('aria-hidden', 'true'); t.setAttribute('inert', ''); } });
    navb.forEach(function (b, k) { b.classList.toggle('on', k === i); if (k === i) { b.setAttribute('aria-current', 'step'); var o = b.parentNode.parentNode; if (o.scrollWidth > o.clientWidth + 2) o.scrollLeft = b.offsetLeft - (o.clientWidth - b.offsetWidth) / 2; } else b.removeAttribute('aria-current'); });
    hots.forEach(function (h) { var on = +h.getAttribute('data-sc') === i; h.classList.toggle('on', on); h.tabIndex = on ? 0 : -1; if (on) h.removeAttribute('aria-hidden'); else h.setAttribute('aria-hidden', 'true'); });
    steps[0].disabled = i === 0; steps[1].disabled = i === N - 1;
    emit('station-change', { station: keys[i], index: i, progress: N > 1 ? i / (N - 1) : 0 });
  }
  /* ---- ein Bild aus dem Fortschritt x ---- */
  function render(x) {
    X = x; var i = 0; while (i < F.length - 1 && x >= F[i].t1) i++;
    var a = F[i]; ensure(i);
    if (i === F.length - 1 || x <= a.h1) {                                   /* Halt: leichtes Näherkommen, sonst ruhig */
      var k = clamp((x - a.h0) / (a.h1 - a.h0), 0, 1); pair(i, -1); put(a, 1, 'scale(' + (1 + 0.04 * k).toFixed(4) + ')');
      root.classList.remove('mt-moving'); station(a.st); showClip(x); if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')'; return;
    }
    var b = F[i + 1], u = clamp((x - a.t0) / (a.t1 - a.t0), 0, 1), fx = b.fx, e = u * u * (3 - 2 * u), rb = ok(b);
    pair(i, i + 1);
    if (!rb) { put(a, 1, 'scale(' + (1.04 + 0.5 * e).toFixed(4) + ')'); put(b, 0); }   /* Zielbild noch nicht da: gültiges Bild bleibt stehen */
    else if (fx === 'door') {      /* durch die Tür: das vordere Bild fährt auf die Tür zu, das Innere öffnet sich aus der Türmitte */
      var w = sm(u, 0.18, 0.92); put(a, 1, 'scale(' + (1.04 + 1.9 * e * e).toFixed(4) + ')');
      put(b, 1, 'scale(' + (1.22 - 0.22 * sm(u, 0.2, 1)).toFixed(4) + ')', 'inset(' + (38 * (1 - w)).toFixed(2) + '% ' + (50 * (1 - w)).toFixed(2) + '% ' + (30 * (1 - w)).toFixed(2) + '% ' + (50 * (1 - w)).toFixed(2) + '%)');
    } else if (fx === 'pan') { put(a, 1 - sm(u, 0.35, 0.8), 'translate3d(' + (-10 * e).toFixed(3) + '%,0,0) scale(' + (1.04 + 0.05 * e).toFixed(4) + ')'); put(b, sm(u, 0.2, 0.75), 'translate3d(' + (10 * (1 - e)).toFixed(3) + '%,0,0) scale(' + (1.09 - 0.09 * e).toFixed(4) + ')'); }
    else if (fx === 'down') { put(a, 1 - sm(u, 0.35, 0.8), 'translate3d(0,' + (-11 * e).toFixed(3) + '%,0) scale(' + (1.04 + 0.05 * e).toFixed(4) + ')'); put(b, sm(u, 0.2, 0.75), 'translate3d(0,' + (11 * (1 - e)).toFixed(3) + '%,0) scale(' + (1.09 - 0.09 * e).toFixed(4) + ')'); }
    else if (fx === 'out') { put(a, 1 - sm(u, 0.3, 0.8), 'scale(' + (1.04 - 0.1 * e).toFixed(4) + ')'); put(b, sm(u, 0.15, 0.7), 'scale(' + (1.3 - 0.3 * e).toFixed(4) + ')'); }
    else { put(a, 1 - sm(u, 0.5, 0.88), 'scale(' + (1.04 + 1.25 * e * e).toFixed(4) + ')'); put(b, sm(u, 0.42, 0.86), 'scale(' + (1.2 - 0.2 * sm(u, 0.35, 1)).toFixed(4) + ')'); }
    root.classList.toggle('mt-moving', u > 0.06 && u < 0.94);
    station(u < 0.5 ? a.st : b.st); showClip(x); if (bar) bar.style.transform = 'scaleX(' + (x / L).toFixed(4) + ')';
  }
  /* ---- Übergangsvideo direkt über die Scrollposition fahren (nur wenn vorhanden und bereit) ---- */
  function showClip(x) {
    if (!video) return; var c = null;
    if (mode === 'scroll' && !SAVE) for (var k = 0; k < clips.length; k++) if (x > clips[k].x0 - 0.25 && x < clips[k].x1 + 0.2 && !clipFail[clips[k].k]) { c = clips[k]; break; }
    if (c !== clip) {
      video.style.opacity = 0; video.onerror = video.onloadeddata = null; try { video.pause(); } catch (e) { }
      while (video.firstChild) video.removeChild(video.firstChild); video.removeAttribute('src'); clip = c;
      if (c) { c.ready = false; var left = c.src.length;
        c.src.forEach(function (s) { var el = document.createElement('source'); el.src = s[0]; el.type = s[1]; el.onerror = function () { if (--left <= 0) clipFail[c.k] = 1; }; video.appendChild(el); });
        video.onloadeddata = function () { c.ready = true; schedule(); }; video.onerror = function () { clipFail[c.k] = 1; }; video.preload = 'auto'; try { video.load(); } catch (e) { clipFail[c.k] = 1; } }
      else { try { video.load(); } catch (e) { } }
    }
    var inside = !!(c && c.ready && x > c.x0 && x < c.x1 && video.duration > 0);
    if (inside) { var t = clamp((x - c.x0) / (c.x1 - c.x0), 0, 1) * (video.duration - 0.04); if (!video.seeking && Math.abs(video.currentTime - t) > 0.02) { try { video.currentTime = t; } catch (e) { } } }
    video.style.opacity = inside ? 1 : 0; root.classList.toggle('mt-clip', inside);
  }
  /* ---- Scrollposition ↔ Fortschritt ---- */
  function pinTop() { return parseFloat(getComputedStyle(pin).top) || 0; }
  function layout() {
    var st = staticMode(); mode = st ? 'static' : 'scroll'; root.classList.toggle('mt-static', st); root.classList.toggle('mt-scroll', !st);
    if (st) { root.style.height = ''; lastA = lastB = -2; render(F[first[Math.max(cur, 0)]].h0); return; }
    if (!root.offsetParent) return;                     /* Seite gerade nicht sichtbar */
    /* Bühnenhöhe = sichtbare Höhe unter allem, was über dem Rundgang steht (Kopf, in der Vorschau auch das Hinweisband) */
    var off = Math.round(root.getBoundingClientRect().top + (window.pageYOffset || document.documentElement.scrollTop)); if (off > 0 && off < window.innerHeight * 0.5) root.style.setProperty('--mt-off', off + 'px');
    var h = pin.offsetHeight; if (!h) return;
    U = h * (MOB.matches ? 0.8 : 1); root.style.height = Math.round(h + L * U) + 'px'; lastA = lastB = -2; update();
  }
  function progress() { var r = root.getBoundingClientRect(); return clamp((pinTop() - r.top) / U, 0, L); }
  function update() { raf = 0; if (mode !== 'scroll' || !root.offsetParent) return; render(progress()); }
  function schedule() { if (!raf) raf = requestAnimationFrame(update); }
  function target(i) { var f = F[first[i]], r = root.getBoundingClientRect(); return Math.round(r.top + (window.pageYOffset || document.documentElement.scrollTop) - pinTop() + (i === 0 ? 0 : (f.h0 + (f.h1 - f.h0) * 0.45) * U)); }
  function go(i, opt) {
    i = clamp(i, 0, N - 1);
    if (mode === 'static') { lastA = lastB = -2; render(F[first[i]].h0); return; }
    var y = target(i), inst = (opt && opt.instant) || (RMQ && RMQ.matches);
    try { window.scrollTo({ top: y, behavior: inst ? 'instant' : 'smooth' }); } catch (e) { window.scrollTo(0, y); }   /* 'instant': html hat scroll-behavior:smooth */
    if (inst) update();
  }
  window.addEventListener('scroll', schedule, { passive: true });
  window.addEventListener('resize', layout); window.addEventListener('orientationchange', layout); window.addEventListener('hashchange', function () { setTimeout(layout, 60); });
  if (RMQ) { if (RMQ.addEventListener) RMQ.addEventListener('change', layout); else if (RMQ.addListener) RMQ.addListener(layout); }
  if (window.ResizeObserver) new ResizeObserver(function () { if (mode === 'scroll' && Math.abs(pin.offsetHeight * (MOB.matches ? 0.8 : 1) - U) > 2) layout(); }).observe(pin);
  F.forEach(function (f) { f.img.addEventListener('load', schedule); f.img.addEventListener('error', function () { f.loaded = true; }); });
  root.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g && root.contains(g)) { e.preventDefault(); go(+g.getAttribute('data-go')); return; }
    var s = e.target.closest('[data-step]'); if (s) { go(cur + (+s.getAttribute('data-step'))); return; }
    var a = e.target.closest('a[data-pre]'); if (a && root.contains(a)) emit('request-quote', { service: a.getAttribute('data-pre'), station: keys[cur], source: 'tour', version: 1 });
  });
  root.querySelector('.mt-nav').addEventListener('keydown', function (e) {       /* nur in der Stationsleiste; Seite scrollt sonst wie gewohnt */
    if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { go(cur + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { go(cur - 1); e.preventDefault(); }
  });
  F[0].loaded = true; F[0].ready = true; layout(); if (cur < 0) station(0);
  root.__mt = true;
  window.__MT = { go: go, skip: function () { }, layout: layout, target: target,
    state: function () { return { index: cur, key: keys[cur], n: N, mode: mode, x: +X.toFixed(4), length: +L.toFixed(3), progress: +(X / L).toFixed(4), moving: root.classList.contains('mt-moving'), clip: root.classList.contains('mt-clip'), playing: false, fx: null, videos: Object.keys(VIDS), frames: F.length, loaded: F.filter(function (f) { return f.ready; }).length }; } };
  window.__jrGo = function (i) { go(i); };
})();
