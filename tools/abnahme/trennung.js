// Silbentrennung und Wortumbrüche in Firefox. Mit «hyphens:auto» trennte Firefox Überschriften auch in breiten Fenstern nach
// seinem deutschen Wörterbuch («Un-sere Verantwortung.»). Chromium in dieser Umgebung hat ebenfalls ein Wörterbuch, trennt im
// ausgeglichenen Umbruch (text-wrap:balance) aber zurückhaltender und zeigte es nur bei 320 px – der Fehler fiel erst hier auf.
// Gemeldet wird jeder Umbruch mitten in einem Wort, an dem weder eine weiche Trennstelle (Wörterbuch HY in src/p3b.html) noch
// ein Bindestrich steht: automatische Trennung («Un-sere») oder Notumbruch ohne Trennstrich («Management» / «.»).
// Dazu je Ansicht: Ist die Seite breiter als das Fenster (waagrechtes Scrollen)?
// Die Seite läuft dafür in einem Rahmen der gewünschten Breite (Firefox-Fenster sind mindestens 500 px breit).
// Aufruf: node tools/abnahme/trennung.js [site] [breiten]      (braucht firefox-esr, siehe tools/abnahme/webdriver.js)
const L = require('./lib.js'), WD = require('./webdriver.js');
const SITE = process.argv[2] || 'dist/site'; const widths = (process.argv[3] || '320,360,390,500,768,1024,1440').split(',').map(Number);
const PAGES = ['start', 'leistungen', 'hauswartung', 'technik', 'sanitaer', 'renovation', 'gartenunterhalt', 'aufbereitung', 'fotografie', 'verkauf', 'verwaltungen', 'ueber', 'kontakt', 'offerte', 'impressum', 'datenschutz'];
const SCAN = `var cw=document.getElementById('f').contentWindow,d=cw.document,out=[],seen={};
  function vis(e){for(var x=e;x&&x.nodeType===1;x=x.parentNode){var c=cw.getComputedStyle(x);if(c.display==='none'||c.visibility==='hidden')return false;}return e.getClientRects().length>0;}
  var tw=d.createTreeWalker(d.body,4,null),n,r=d.createRange();
  while((n=tw.nextNode())){var p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEMPLATE|NOSCRIPT)$/.test(p.tagName))continue;var t=n.nodeValue;if(!/\\S{4,}/.test(t))continue;if(!vis(p))continue;
    var cs=cw.getComputedStyle(p),hy=cs.hyphens||cs.webkitHyphens,re=/\\S+/g,m;
    while((m=re.exec(t))){var w=m[0];if(w.length<4)continue;var prevTop=null;
      for(var i=0;i<w.length;i++){var ch=w[i];if(ch==='\\u00AD')continue;r.setStart(n,m.index+i);r.setEnd(n,m.index+i+1);var b=r.getClientRects()[0];if(!b||!b.width)continue;
        if(prevTop!==null&&Math.abs(b.top-prevTop)>4){var before=w[i-1];if(!/[-\\u00AD\\u2010\\u2011\\u2013\\/·@.]/.test(before)){var h=p.closest('h1,h2,h3,h4,.display,button,a,label,li,p,dt,dd,span')||p;var key=w+'|'+h.tagName;if(!seen[key]){seen[key]=1;out.push({at:w.slice(0,i).replace(/\\u00AD/g,'')+'|'+w.slice(i).replace(/\\u00AD/g,''),el:h.tagName.toLowerCase()+(h.className?'.'+String(h.className).split(' ')[0]:''),hy:hy,txt:(h.textContent||'').trim().replace(/\\s+/g,' ').replace(/\\u00AD/g,'').slice(0,60)});}}}
        prevTop=b.top;}}}
  return out;`;
(async () => { const hook = (p, rq, rs) => { const m = /^\/rahmen-(\d+)\.html$/.exec(p); if (!m) return false; rs.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); rs.end(`<!doctype html><html lang="de"><meta charset="utf-8"><body style="margin:0;background:#888"><iframe id="f" src="/index.html" style="width:${m[1]}px;height:820px;border:0;display:block"></iframe></body></html>`); return true; };
  const { srv, url } = await L.serve(SITE, hook); const W = await WD.firefox(); let total = 0, views = 0;
  try { await W.size(1500, 950); console.log(`Firefox ${W.version} (Gecko, mit deutschem Trennwörterbuch) · Seite im Rahmen`);
    for (const w of widths) { await W.go(url + 'rahmen-' + w + '.html'); await W.sleep(2500);
      const iw = await W.ex(`var cw=document.getElementById('f').contentWindow;var c=cw.document.getElementById('reviewToggle');if(c&&c.checked)c.click();return cw.innerWidth`); const found = [];
      for (const pg of PAGES) { await W.ex(`document.getElementById('f').contentWindow.location.hash='#${pg}';return 1`); await W.sleep(700);
        /* verzögert eingeblendete Abschnitte und zugeklappte Antworten sichtbar machen */
        await W.ex(`var cw=document.getElementById('f').contentWindow;cw.document.querySelectorAll('.reveal').forEach(function(e){e.classList.add('in')});cw.document.querySelectorAll('details').forEach(function(e){e.open=true});return 1`); await W.sleep(300);
        const steps = pg === 'start' ? [0, 1, 2, 3, 4, 5, 6, 7] : [-1];
        for (const i of steps) { if (i > 0) { await W.ex(`document.getElementById('f').contentWindow.__MT.show(${i});return 1`); await W.sleep(600); }
          const ov = await W.ex(`var cw=document.getElementById('f').contentWindow,de=cw.document.documentElement;return de.scrollWidth-cw.innerWidth`); if (ov > 1 && !found.some(y => y.k === pg + '|breit')) found.push({ k: pg + '|breit', t: `${pg}: Seite ist ${ov} px breiter als das Fenster` });
          const r = await W.ex(SCAN); views++; r.forEach(x => { const k = pg + '|' + x.at; if (!found.some(y => y.k === k)) found.push({ k, t: `${pg}${i > 0 ? ' (Station ' + (i + 1) + ')' : ''}: ${x.at} <${x.el}, hyphens ${x.hy}> «${x.txt}»` }); }); } }
      total += found.length; console.log((found.length ? '  FEHL ' : '  ok   ') + `${w} px (Rahmen ${iw} px breit): ${found.length ? found.length + ' Befunde (Umbruch mitten im Wort ohne Trennstelle oder Überbreite)' : 'kein Umbruch mitten im Wort ohne Trennstelle, keine Überbreite'}`); found.forEach(x => console.log('         ' + x.t)); }
  } catch (e) { total++; console.log('  FEHL Abbruch: ' + String(e.message || e).slice(0, 300)); }
  await W.quit(); srv.close(); console.log(total ? `\n${total} Befund(e) in ${views} Ansichten` : `\nalle ${views} Ansichten in Ordnung`); process.exit(total ? 1 : 0); })();
