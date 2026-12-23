// Tablet (Scrollfahrt in beiden Lagen): bleibt die Stelle der Fahrt beim Drehen genau erhalten – auch nach vielen Drehungen?
const L = require('./lib.js'); const W = +(process.argv[3] || 768), HH = +(process.argv[4] || 1024); const ST = +(process.argv[5] || 4); const MID = process.argv[6] === 'mitte';
(async () => { const { srv, url } = await L.serve(process.argv[2]); const b = await L.chromium.launch(); const c = await L.ctx(b, W, HH, true), p = await c.newPage();
  await p.goto(url, { waitUntil: 'load' }); await p.waitForFunction(() => window.__MT); await L.prep(p); await p.waitForTimeout(900);
  await p.evaluate((i) => document.querySelectorAll('.mt-nav button')[i].click(), ST); await p.waitForFunction((i) => window.__MT.state().index === i && !window.__MT.state().moving, ST, { timeout: 30000 }); await p.waitForTimeout(1500);
  if (MID) { await p.evaluate(() => window.scrollBy({ top: Math.round(innerHeight * 0.55), behavior: 'instant' })); await p.waitForTimeout(900); }
  const s = () => p.evaluate(() => { const t = window.__MT.state(), pin = document.querySelector('.mt-pin'); return 'x ' + t.x.toFixed(4) + ' ' + t.key + ' ' + t.mode + (t.moving ? ' (im Übergang)' : '') + ' y ' + Math.round(scrollY) + ' Kopf ' + Math.round(document.querySelector('header').getBoundingClientRect().height) + ' pinTop ' + getComputedStyle(pin).top + ' Bühne ' + pin.offsetHeight + ' ' + innerWidth + '×' + innerHeight; });
  console.log('Start    ', await s());
  for (let r = 1; r <= 5; r++) { await p.setViewportSize({ width: HH, height: W }); await p.waitForTimeout(1200); console.log('quer ' + r + '   ', await s()); await p.setViewportSize({ width: W, height: HH }); await p.waitForTimeout(1200); console.log('hoch ' + r + '   ', await s()); }
  await b.close(); srv.close(); })();
