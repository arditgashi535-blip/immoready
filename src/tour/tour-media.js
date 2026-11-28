/* ===================== Medienrundgang (Cinematic Final) =====================
   Fotorealistische Bilder je Bereich, dazwischen Übergangsvideos oder – ohne Videodatei – programmierte Effekte (Hineinzoomen, Tür, Seitenschritt), Hotspots, Vor/Zurück, direkte Raumwahl, Wischen.
   Markup: tools/rise.py → media_markup (aus rise.json → tour.media). Aktiv nur, wenn alle Szenenbilder vorliegen – sonst
   bleibt der 3D-Rundgang (tour-core.js). Videos laden erst bei Bedarf; ohne Video, bei «Bewegung reduzieren» oder im
   Datensparmodus wird überblendet. Ereignisse wie beim 3D-Rundgang: station-change, request-quote. */
(function () {
  var root = document.querySelector('section.mt#reise'); if (!root || root.__mt) return;
  var pics = [].slice.call(root.querySelectorAll('.mt-pic')), texts = [].slice.call(root.querySelectorAll('.mt-sc')),
    navb = [].slice.call(root.querySelectorAll('.mt-nav button')), hots = [].slice.call(root.querySelectorAll('.mt-hot')),
    video = root.querySelector('.mt-video'), skipv = root.querySelector('.mt-skipv'), load = root.querySelector('.mt-load'),
    steps = [].slice.call(root.querySelectorAll('.mt-stepb')), stage = root.querySelector('.mt-stage');
  var keys = pics.map(function (p) { return p.getAttribute('data-k'); }), N = keys.length, cur = 0, busy = null, VIDS = {};
  try { VIDS = JSON.parse(root.getAttribute('data-v') || '{}'); } catch (e) { }
  var RM = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var SAVE = !!(navigator.connection && navigator.connection.saveData);
  function emit(name, detail) { try { root.dispatchEvent(new CustomEvent(name, { detail: detail, bubbles: true })); } catch (e) { } }
  function show(i) {
    cur = i; root.setAttribute('data-i', i);
    pics.forEach(function (p, k) { p.classList.toggle('on', k === i); var im = p.querySelector('img'); if (Math.abs(k - i) <= 1 && im.loading === 'lazy') im.loading = 'eager'; });
    texts.forEach(function (t, k) { t.classList.toggle('on', k === i); t.hidden = k !== i; });
    navb.forEach(function (b, k) { b.classList.toggle('on', k === i); if (k === i) { b.setAttribute('aria-current', 'step'); if (b.scrollIntoView && b.offsetParent) { var o = b.parentNode.parentNode; if (o.scrollWidth > o.clientWidth) o.scrollTo({ left: b.offsetLeft - (o.clientWidth - b.offsetWidth) / 2, behavior: RM ? 'auto' : 'smooth' }); } } else b.removeAttribute('aria-current'); });
    hots.forEach(function (h) { var on = +h.getAttribute('data-sc') === i; h.classList.toggle('on', on); h.tabIndex = on ? 0 : -1; if (on) h.removeAttribute('aria-hidden'); else h.setAttribute('aria-hidden', 'true'); });
    steps[0].disabled = i === 0; steps[1].disabled = i === N - 1;
    emit('station-change', { station: keys[i], index: i, progress: N > 1 ? i / (N - 1) : 0 });
  }
  /* Betreten ohne Video: die alte Szene zoomt auf den Hotspot (oder die Tür geht auf, Seitenschritt, Abstieg – data-fx der Zielszene),
     die neue erscheint dahinter. Rückwärts wird herausgezoomt. Reine CSS-Animation, jederzeit durch die nächste Eingabe ablösbar. */
  var fxT = 0, FXC = ['fx-enter', 'fx-leave', 'fx-zoom', 'fx-door', 'fx-pan', 'fx-down', 'fx-back'];
  function fxClear() { clearTimeout(fxT); pics.forEach(function (p) { FXC.forEach(function (c) { p.classList.remove(c); }); }); root.classList.remove('mt-fx'); }
  function enter(from, to, el) {
    fxClear(); var a = pics[from], b = pics[to], fx = to > from ? (b.getAttribute('data-fx') || 'zoom') : 'back';
    var h = el && el.classList && el.classList.contains('mt-hot') ? el : hots.filter(function (x) { return +x.getAttribute('data-sc') === from && x.getAttribute('data-go') === String(to); })[0];
    var ox = '50%', oy = '55%';
    if (h && to > from) { var s = stage.getBoundingClientRect(), r = h.getBoundingClientRect(); if (s.width && r.width) { ox = ((r.left + 22 - s.left) / s.width * 100).toFixed(1) + '%'; oy = ((r.top + 22 - s.top) / s.height * 100).toFixed(1) + '%'; } }
    a.style.setProperty('--ox', ox); a.style.setProperty('--oy', oy); b.style.setProperty('--ox', '50%'); b.style.setProperty('--oy', '55%');
    a.classList.add('fx-leave', 'fx-' + fx); b.classList.add('fx-enter', 'fx-' + fx); root.classList.add('mt-fx'); root.setAttribute('data-fx', fx);
    fxT = setTimeout(fxClear, 1100);
  }
  function endVideo() {
    if (!busy) return; var to = busy.to; clearTimeout(busy.timer); busy = null;
    video.onended = video.oncanplay = video.onerror = null; try { video.pause(); } catch (e) { }
    show(to); video.hidden = true; skipv.hidden = true; load.hidden = true; root.classList.remove('mt-playing');
    video.removeAttribute('src'); while (video.firstChild) video.removeChild(video.firstChild); try { video.load(); } catch (e) { }
  }
  function go(i, opt) {
    i = Math.max(0, Math.min(N - 1, i)); if (busy) endVideo(); if (i === cur) return;
    var src = VIDS[keys[cur] + '>' + keys[i]];
    if (!src || RM || SAVE || (opt && opt.instant)) { if (!RM && !(opt && opt.instant)) enter(cur, i, opt && opt.from); show(i); return; }
    busy = { to: i, timer: 0 }; root.classList.add('mt-playing'); skipv.hidden = false;
    src.forEach(function (s) { var e = document.createElement('source'); e.src = s[0]; e.type = s[1]; video.appendChild(e); });
    var lt = setTimeout(function () { if (busy) load.hidden = false; }, 400);
    video.oncanplay = function () { clearTimeout(lt); load.hidden = true; video.hidden = false; };
    video.onended = endVideo; video.onerror = endVideo;
    busy.timer = setTimeout(endVideo, 12000);          /* Sicherheitsnetz: nie im Übergang hängen bleiben */
    try { video.load(); var pr = video.play(); if (pr && pr.catch) pr.catch(endVideo); } catch (e) { endVideo(); }
  }
  root.addEventListener('click', function (e) {
    var g = e.target.closest('[data-go]'); if (g && root.contains(g)) { e.preventDefault(); go(+g.getAttribute('data-go'), { from: g }); return; }
    var s = e.target.closest('[data-step]'); if (s) { go(cur + (+s.getAttribute('data-step'))); return; }
    if (e.target.closest('.mt-skipv') || (busy && e.target.closest('.mt-video'))) { endVideo(); return; }
    var q = e.target.closest('a[data-pre]'); if (q && root.contains(q)) emit('request-quote', { service: q.getAttribute('data-pre'), station: keys[cur], source: 'tour', version: 1 });
  });
  root.addEventListener('keydown', function (e) {
    if (e.target.closest('input,textarea,select')) return;
    if (e.key === 'ArrowRight') { go(cur + 1); e.preventDefault(); } else if (e.key === 'ArrowLeft') { go(cur - 1); e.preventDefault(); }
  });
  /* Esc überspringt den Übergang auch dann, wenn der Fokus nicht mehr im Rundgang liegt (der angeklickte Hotspot wird ausgeblendet) */
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && busy) endVideo(); });
  /* Wischen auf der Bildfläche (waagrecht, deutlich mehr als senkrecht) – normales Scrollen bleibt unberührt */
  var tx = 0, ty = 0, tt = 0;
  stage.addEventListener('touchstart', function (e) { var t = e.changedTouches[0]; tx = t.clientX; ty = t.clientY; tt = Date.now(); }, { passive: true });
  stage.addEventListener('touchend', function (e) { var t = e.changedTouches[0], dx = t.clientX - tx, dy = t.clientY - ty; if (Date.now() - tt < 800 && Math.abs(dx) > 56 && Math.abs(dx) > Math.abs(dy) * 1.6) go(cur + (dx < 0 ? 1 : -1)); }, { passive: true });
  show(0);
  root.__mt = true;
  window.__MT = { go: go, skip: endVideo, state: function () { return { index: cur, key: keys[cur], n: N, playing: !!busy, videos: Object.keys(VIDS), fx: root.classList.contains('mt-fx') ? root.getAttribute('data-fx') : null }; } };
  window.__jrGo = function (i) { go(i); };
})();
