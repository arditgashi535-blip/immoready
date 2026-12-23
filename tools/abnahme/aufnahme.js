// Bildschirmaufnahme eines festen Wisch-Ablaufs auf dem Handy (Simulation 390×844, Touch, Prozessor 4× gedrosselt) –
// für den Vergleich vorher/nachher mit genau denselben Gesten und Zeiten:
//   1 langsam vom Eingang in die Tür, Stopp · 2 dreimal vor und zurück · 3 weiter ins Treppenhaus ·
//   4 schnell vom Garten bis ins Bad und sofort zurück
// Der helle Punkt zeigt den Finger. Die Aufnahme hat rund 25 Bilder/s: Sie zeigt, ob Bild, Text und Stationsanzeige dem Finger
// folgen – nicht die Bildrate (dafür: fall-b.js). Simulation, kein echtes Gerät.
// Aufruf: node tools/abnahme/aufnahme.js <site> <ziel.mp4> [beschriftung]
const L = require('./lib.js'); const fs = require('fs'), path = require('path'), os = require('os'); const { execFileSync } = require('child_process');
const SITE = process.argv[2], OUT = process.argv[3], LABEL = process.argv[4] || ''; const W = 390, H = 844;
(async () => { const { srv, url } = await L.serve(SITE); const b = await L.chromium.launch(); const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'ir-aufnahme-'));
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  const c = await L.ctx(b, W, H, true, { recordVideo: { dir, size: { width: W, height: H } } }), p = await c.newPage(), tVideo = Date.now();
  const at = async i => { await p.evaluate(i => window.__MT.go(i, { instant: true }), i); for (let k = 0; k < 60; k++) { await p.waitForTimeout(100); if (await p.evaluate(() => { const s = window.__MT.state(); return !(s.lag > 0.003); })) break; } await p.waitForTimeout(300); };
  await p.addInitScript(label => { addEventListener('DOMContentLoaded', () => {
    const d = document.createElement('div'); d.style.cssText = 'position:fixed;left:0;top:0;width:34px;height:34px;margin:-17px 0 0 -17px;border-radius:50%;background:rgba(255,255,255,.55);border:2px solid rgba(40,36,33,.7);z-index:99999;pointer-events:none;opacity:0;transition:opacity .12s';
    document.documentElement.appendChild(d); const mv = e => { const t = e.touches[0]; if (t) { d.style.transform = 'translate(' + t.clientX + 'px,' + t.clientY + 'px)'; d.style.opacity = '1'; } };
    addEventListener('touchstart', mv, { passive: true, capture: true }); addEventListener('touchmove', mv, { passive: true, capture: true }); addEventListener('touchend', () => { d.style.opacity = '0'; }, { passive: true, capture: true });
    if (label) { const l = document.createElement('div'); l.textContent = label; l.style.cssText = 'position:fixed;right:8px;bottom:8px;z-index:99999;pointer-events:none;font:600 13px/1 Archivo,system-ui,sans-serif;color:#252321;background:rgba(252,248,245,.92);padding:7px 10px;border-radius:6px'; document.documentElement.appendChild(l); } }); }, LABEL);
  const cdp = await c.newCDPSession(p); await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p);
  /* Vorlauf (wird aus der Aufnahme geschnitten): jede Station einmal besuchen, damit die Medien der Fahrt geladen sind; Lage der Stationen messen */
  const Y = []; for (let i = 0; i < 8; i++) { await at(i); Y.push(await p.evaluate(() => Math.round(scrollY))); await p.waitForTimeout(1500); }
  await at(4); await p.waitForTimeout(5000); await at(2); await p.waitForTimeout(3000); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await sleep(600);
  const cut = Math.max(0, (Date.now() - tVideo) / 1000 - 1);
  const X0 = Math.round(W * 0.5), top = Math.round(H * 0.24), bot = Math.round(H * 0.78), span = bot - top;
  /* Wisch über dist Pixel mit speed px/s; fling = Finger hebt in der Bewegung ab (Nachlauf des Browsers) */
  const swipe = async (dist, speed, fling) => { let rest = Math.abs(dist); const sg = Math.sign(dist);
    while (rest > 0.5) { let d = Math.min(span, rest); if (rest - d > 0.5 && rest - d < 30) d = rest - 30; const n = Math.max(2, Math.round(d / speed * 60)), y0 = sg > 0 ? bot : top; rest -= d;
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: X0, y: y0 }] });
      for (let i = 1; i <= n; i++) { const t = Date.now(); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X0, y: y0 - sg * d * i / n }] }); await sleep(Math.max(0, 16.7 - (Date.now() - t))); }
      if (!fling || rest > 0.5) { await sleep(60); await cdp.send('Input.dispatchTouchEvent', { type: 'touchMove', touchPoints: [{ x: X0, y: y0 - sg * d }] }); await sleep(40); }
      await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); if (rest > 0.5) await sleep(30); } };
  const U = (Y[3] - Y[2]), t0 = Date.now(), marks = []; const mark = n => marks.push([n, ((Date.now() - t0) / 1000).toFixed(1)]);
  mark('1 langsam in die Tür'); await swipe(U * 0.5, 260); await sleep(1400);
  mark('2 vor und zurück'); for (let i = 0; i < 3; i++) { await swipe(-U * 0.16, 520); await sleep(120); await swipe(U * 0.16, 520); await sleep(120); } await sleep(1000);
  mark('3 weiter ins Treppenhaus'); await swipe(U * 0.5 + 12, 300); await sleep(1800);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 }); await at(1); await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 }); await sleep(1500);
  mark('4 schnell Garten → Bad und zurück'); await swipe(Y[5] - Y[1], 5200); await sleep(150); await swipe(-(Y[5] - Y[1]), 5200); await sleep(2600);
  const end = await p.evaluate(() => { const s = window.__MT.state(); return s.key + ' x ' + s.x; }); mark('Ende ' + end);
  const v = p.video(); await c.close(); const webm = await v.path(); await b.close(); srv.close();
  fs.mkdirSync(path.dirname(path.resolve(OUT)), { recursive: true });
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', webm, '-ss', cut.toFixed(2), '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '24', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', OUT]);
  fs.rmSync(dir, { recursive: true, force: true });
  console.log(OUT + ' · ' + Math.round(fs.statSync(OUT).size / 1024) + ' kB · Abschnitte (Sekunde im Film): ' + marks.map(m => m[0] + ' @ ' + (+m[1] + 1).toFixed(1)).join(' · ')); })();
