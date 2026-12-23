// Fahrt und wichtigste Wege in zwei weiteren Browser-Engines neben Chromium:
//   webkit   WebKitGTK – dieselbe Engine wie Safari, aber nicht Safari auf dem iPhone
//   firefox  Firefox ESR (Gecko), ohne Bildschirm
// Geprüft: Laden ohne Skriptfehler, Bildfolgen (Abruf, Dekodieren, Zeichnen auf dem Canvas), langsam durch die Tür und zurück,
// Umkehr, Sprung Garten → Bad → Garten, alle acht Stationen (Bild, Text, Stationsleiste), Fenster schmaler/breiter (wie Drehen),
// «Tour überspringen», Menü, Leistung öffnen und zurück (Lage, Fokus), Einblick-Videos, «Im Rundgang ansehen», Formular.
// Gescrollt wird per Skript in Bildschritten (die Fahrt hängt nur an der Scrollposition). Einen Finger gibt es in diesen
// Desktop-Engines nicht: In der Handybreite meldet das Skript der Seite eine Berührung, damit sie – wie auf dem Handy – ohne
// Glättung folgt. Die schmalste Fensterbreite ist 447 px (WebKit) bzw. 500 px (Firefox).
// Aufruf: xvfb-run -a -s "-screen 0 1600x1200x24" node tools/abnahme/engines.js webkit [site] [breiten] [bildordner]
//         node tools/abnahme/engines.js firefox [site] [breiten] [bildordner]
// Einrichtung (einmalig, kein «playwright install»): siehe tools/abnahme/webdriver.js
const L = require('./lib.js'), WD = require('./webdriver.js'); const fs = require('fs'), path = require('path');
const ENGINE = process.argv[2] === 'firefox' ? 'firefox' : 'webkit'; const NARROW = ENGINE === 'firefox' ? 500 : 447;
const SITE = process.argv[3] || 'dist/site'; const widths = (process.argv[4] || NARROW + ',1440').split(',').map(Number); const SHOTS = process.argv[5] || '';
const H = { 447: 844, 500: 844, 768: 1024, 1440: 900 };
const CATCH = '<script>window.__ERR=[];addEventListener("error",function(e){if(e.target&&e.target.tagName==="SOURCE"&&!e.target.getAttribute("src")){window.__LAZY=(window.__LAZY||0)+1;return}var t=e.target&&e.target!==window?(e.target.tagName+" "+(e.target.currentSrc||e.target.src||e.target.href||"")):((e.message||"")+" "+(e.filename||"").split("/").pop()+":"+(e.lineno||""));__ERR.push(t.slice(0,180))},true);addEventListener("unhandledrejection",function(e){__ERR.push("abgelehnt: "+String(e.reason).slice(0,160))});(function(){var o=console.error;console.error=function(){__ERR.push("Konsole: "+[].join.call(arguments," ").slice(0,160));o.apply(console,arguments)}})();</script>';
(async () => { let FAILS = 0; const hook = (p, rq, rs) => { if (p !== '/index.html') return false; const h = fs.readFileSync(path.join(SITE, 'index.html'), 'utf8').replace('<head>', '<head>' + CATCH); rs.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' }); rs.end(h); return true; };
  const { srv, url } = await L.serve(SITE, hook);
  for (const w of widths) { const W = await WD[ENGINE](); const h = H[w] || 844, out = []; const say = (k, ok, t) => { if (!ok) FAILS++; out.push((ok ? '  ok   ' : '  FEHL ') + k + (t ? ': ' + t : '')); };
    const shot = async n => { if (SHOTS) { fs.mkdirSync(SHOTS, { recursive: true }); await W.shot(path.join(SHOTS, `${ENGINE}-${w}-${n}.png`)); } };
    try { await W.size(w, h); await W.go(url); await W.sleep(1200);
      const ST = `var s=window.__MT.state(),r=document.getElementById('reise'),tx=[].slice.call(r.querySelectorAll('.mt-sc')),nb=[].slice.call(r.querySelectorAll('.mt-nav button'));
        var t=tx.map(function(e,i){return e.classList.contains('on')?i:-1}).filter(function(i){return i>=0}),n=nb.map(function(e,i){return e.getAttribute('aria-current')==='step'?i:-1}).filter(function(i){return i>=0});
        var pics=[].slice.call(r.querySelectorAll('.mt-pic')).filter(function(e){var c=getComputedStyle(e);return c.visibility==='visible'&&+c.opacity>0.5}).map(function(e){return [].slice.call(e.querySelectorAll('img')).filter(function(i){return !i.hidden}).map(function(i){return (i.currentSrc||i.src).split('/').pop()+':'+i.naturalWidth}).join('+')});
        var ol=r.querySelector('.mt-nav ol').getBoundingClientRect(),on=n.length?nb[n[0]].getBoundingClientRect():null;
        return {i:s.index,key:s.key,x:+s.x.toFixed(3),mode:s.mode,clip:s.clip,film:s.film,draws:s.draws,ferr:s.ferr,cache:s.cache,lag:s.lag,agree:t.length===1&&n.length===1&&t[0]===s.index&&n[0]===s.index,pics:pics,y:Math.round(scrollY),iw:innerWidth,ih:innerHeight,
          navVis:!!on&&on.left>=ol.left-2&&on.right<=ol.right+2,seqs:s.seqs.map(function(q){return q[1]+''+q[2]}).join(' '),got:s.seqs.reduce(function(a,q){return a+q[3]},0),net:s.net,
          page:[].slice.call(document.querySelectorAll('[data-page]')).filter(function(e){return e.offsetParent}).map(function(e){return e.dataset.page}).join(','),hash:location.hash,errs:window.__ERR.slice(0,6)}`;
      const st = () => W.ex(ST);
      await W.ex(`var c=document.getElementById('reviewToggle');if(c&&c.checked)c.click();var d=document.querySelector('.demo');if(d)d.remove();window.__MT.layout();return 1`); await W.sleep(600);
      let s = await st(); for (let i = 0; i < 40 && !/^2/.test(s.seqs); i++) { await W.sleep(250); s = await st(); }
      const ua = await W.ex('return navigator.userAgent');
      say('Seite lädt ohne Skriptfehler', s.mode === 'scroll' && s.key === 'aussen' && s.agree && s.errs.length === 0, `Fenster ${s.iw}×${s.ih}, Darstellung ${s.mode}, Station ${s.key}, Fehler: ${s.errs.join(' / ') || 'keine'}`);
      say('Erste Bildfolge ist geladen und dekodiert', /^2/.test(s.seqs) && s.got > 0 && s.cache > 0, `Teile ${s.seqs} (2 = da), ${s.got} Bilder geladen, ${s.cache} dekodiert, Verbindung ${JSON.stringify(s.net)}`);
      await shot('1-start');
      /* Fahrt per Skript in Bildschritten; abgetastet wird nach der Aktualisierung der Seite im selben Bild.
         Handybreite: der Seite eine Berührung melden (sie folgt dann unmittelbar wie unter dem Finger); sonst wie Mausrad (kurz geglättet). */
      const FINGER = s.iw <= 700, LAGMAX = FINGER ? 4 : 60; const mark = () => W.ex(`window.dispatchEvent(new Event('${FINGER ? 'touchstart' : 'wheel'}'));return 1`);
      const drive = async (y1, ms) => { await mark(); return W.exa(`var a=arguments,y1=a[0],ms=a[1],done=a[a.length-1],y0=scrollY,t0=performance.now(),last=t0,dts=[],lag=[],xs=[],film=0,n=0,U=document.querySelector('#reise .mt-pin').getBoundingClientRect().height;
        function smp(){requestAnimationFrame(function(t){var s=window.__MT.state();lag.push(Math.round((s.lag||0)*U));xs.push(s.x);if(s.clip)film++;n++;});}
        addEventListener('scroll',smp,{passive:true});
        function step(t){var k=Math.min(1,(t-t0)/ms);dts.push(t-last);last=t;window.scrollTo({top:y0+(y1-y0)*k,behavior:'instant'});if(k<1)requestAnimationFrame(step);else setTimeout(function(){removeEventListener('scroll',smp);
          dts.shift();dts.sort(function(a,b){return a-b});lag.sort(function(a,b){return a-b});var dir=y1>y0?1:-1,back=0;for(var i=1;i<xs.length;i++)if((xs[i]-xs[i-1])*dir<-0.0005)back++;
          done({n:n,film:film,back:back,dt50:+dts[dts.length>>1].toFixed(1),dt95:+dts[Math.floor(dts.length*0.95)].toFixed(1),dtmax:+dts[dts.length-1].toFixed(1),lag95:lag.length?lag[Math.floor(lag.length*0.95)]:0,lagmax:lag.length?lag[lag.length-1]:0});},300);}
        requestAnimationFrame(step);`, [y1, ms]); };
      const T = await W.ex('return [0,1,2,3,4,5,6,7].map(function(i){return window.__MT.target(i)})');
      const pix = () => W.ex(`var c=document.querySelector('#reise canvas.mt-film'),g=c.getContext('2d');try{var d=g.getImageData(Math.round(c.width*0.25),Math.round(c.height*0.25),Math.round(c.width*0.5),Math.round(c.height*0.5)).data,mn=255,mx=0,al=0;for(var i=0;i<d.length;i+=4*37){var v=(d[i]+d[i+1]+d[i+2])/3;if(v<mn)mn=v;if(v>mx)mx=v;if(d[i+3]>250)al++;}
        return {w:c.width,h:c.height,span:Math.round(mx-mn),deckend:al>0,op:getComputedStyle(c).opacity};}catch(e){return {err:String(e).slice(0,80)}}`);
      /* langsam durch den ersten Übergang */
      const a1 = await drive(Math.round((T[0] + T[1]) / 2), 2600); await W.sleep(350); let m = await st(); const p1 = await pix();
      say('Langsam in den ersten Übergang: Film liegt auf dem Canvas', m.clip && !!m.film && p1.span > 20 && p1.deckend && a1.back === 0, `Lage ${m.x}, Bild ${m.film ? m.film[1] : '–'} der Folge, Canvas ${p1.w}×${p1.h}, Helligkeitsspanne ${p1.span}, Deckkraft ${p1.op}; ${a1.n} Bilder, davon ${a1.film} mit Film, Rücksprünge ${a1.back}`);
      say(`Bild folgt der Scrollposition (${FINGER ? 'wie unter dem Finger: unmittelbar' : 'wie mit dem Mausrad: kurz geglättet'})`, a1.lag95 <= LAGMAX, `Rückstand p95 ${a1.lag95} px (grösster ${a1.lagmax} px, Grenze ${LAGMAX} px) · Bildabstand Median ${a1.dt50} / p95 ${a1.dt95} / grösster ${a1.dtmax} ms (ohne Grafikkarte gerechnet – nur Richtwert)`);
      await shot('2-uebergang');
      /* Umkehr mitten im Übergang */
      const x1 = m.x; const a2 = await drive(Math.round(T[0] + (T[1] - T[0]) * 0.2), 900); await W.sleep(300); m = await st();
      say('Umkehr mitten im Übergang', m.x < x1 - 0.2 && a2.back === 0 && a2.lag95 <= LAGMAX && m.agree, `Lage ${x1} → ${m.x}, Rücksprünge ${a2.back}, Rückstand p95 ${a2.lag95} px`);
      /* die Tür: Eingang → Treppenhaus langsam, stoppen, zurück */
      await W.ex('window.__MT.show(2);return 1'); await W.sleep(1400); for (let i = 0; i < 30; i++) { const q = await st(); if (/^\d\d \d\d 2/.test(q.seqs)) break; await W.sleep(250); }
      const a3 = await drive(Math.round(T[2] + (T[3] - T[2]) * 0.55), 3200); await W.sleep(350); m = await st(); const p3 = await pix();
      say('Durch die Tür (Eingang → Treppenhaus): Film läuft, Text passt', m.clip && p3.span > 20 && a3.back === 0 && m.agree && a3.lag95 <= LAGMAX, `Lage ${m.x}, Station ${m.key}, Bild ${m.film ? m.film[1] : '–'}, Helligkeitsspanne ${p3.span}, ${a3.n} Bilder (${a3.film} mit Film), Rückstand p95 ${a3.lag95} px, Bildabstand p95 ${a3.dt95} ms`);
      await shot('3-tuer');
      const a4 = await drive(T[2], 2200); await W.sleep(500); m = await st();
      say('Zurück zum Eingang: Standbild der Station steht', m.key === 'eingang' && m.agree && !m.clip && /^eingang/.test(m.pics.join('')) && a4.back === 0, `Station ${m.key}, Bild ${m.pics.join(', ')}, Film sichtbar: ${m.clip}`);
      /* Sprung Garten → Bad → Garten */
      await W.ex(`window.scrollTo({top:${T[1]},behavior:'instant'});return 1`); await W.sleep(500); await W.ex(`window.scrollTo({top:${T[5]},behavior:'instant'});return 1`); await W.sleep(120); await W.ex(`window.scrollTo({top:${T[1]},behavior:'instant'});return 1`); await W.sleep(1300); m = await st();
      say('Sprung Garten → Bad → sofort zurück: Garten steht', m.key === 'garten' && m.agree && /^garten/.test(m.pics.join('')) && !(m.lag > 0.01), `Station ${m.key}, Bild ${m.pics.join(', ')}, Rückstand ${m.lag}`);
      /* alle acht Stationen */
      const KEYS = ['aussen', 'garten', 'eingang', 'treppenhaus', 'wohnung', 'bad', 'technik', 'abschluss']; const bad = [];
      for (let i = 0; i < 8; i++) { await W.ex(`window.__MT.show(${i});return 1`); await W.sleep(1000); const q = await st(); const hot = await W.ex(`var r=document.querySelector('#reise .mt-stage').getBoundingClientRect();return [].slice.call(document.querySelectorAll('#reise .mt-hot.on:not(.off)')).filter(function(e){var b=e.getBoundingClientRect();return b.width>0&&(b.left<r.left-2||b.right>r.right+2||b.top<r.top-2||b.bottom>r.bottom+2)}).length`);
        if (!(q.key === KEYS[i] && q.agree && q.navVis && q.pics.length === 1 && new RegExp('^' + (KEYS[i]) + '(-hoch)?\\.webp:[1-9]').test(q.pics[0]) && hot === 0)) bad.push(`${i + 1} ${KEYS[i]}: Station ${q.key}, stimmt ${q.agree}, Knopf im Bild ${q.navVis}, Bild ${q.pics.join('|')}, Punkte ausserhalb ${hot}`); if (i === 5) await shot('4-bad'); }
      say('Alle acht Stationen: Bild, Text und Stationsleiste passen, Standbilder sind dekodiert', bad.length === 0, bad.join(' · ') || '01–08 in Ordnung, aktiver Knopf jeweils im Bild, keine Punkte ausserhalb der Bühne');
      /* Fenster schmaler und breiter (auf dem Handy: drehen) – Station, Bild und Stationsleiste müssen stehen bleiben */
      const turns = FINGER ? [[700, 844], [844, 500], [1100, 700]] : [[NARROW, 844], [768, 1024]]; const tb = [], tl = [];
      for (const i of [5, 0, 7]) { await W.ex(`window.__MT.show(${i});return 1`); await W.sleep(1000);
        for (const [tw, th] of turns) { await W.size(tw, th); await W.sleep(1100); const q1 = await st(); await W.size(w, h); await W.sleep(1100); const q2 = await st();
          for (const [q, n] of [[q1, `${tw}×${th}`], [q2, 'zurück']]) { const ok = q.key === KEYS[i] && q.agree && q.navVis && new RegExp('^' + KEYS[i]).test(q.pics.join('')) && (q.mode === 'static' || !(q.lag > 0.01)); tl.push(`${i + 1}/${n}:${ok ? 'ok' : 'FEHLER'}`); if (!ok) tb.push(`Station ${i + 1} bei ${n} (${q.iw}×${q.ih}): Station ${q.key}, stimmt ${q.agree}, aktiver Knopf im Bild ${q.navVis}, Bild ${q.pics.join('|')}, Darstellung ${q.mode}`); } } }
      say('Fenster schmaler und breiter (wie Drehen): Station, Bild und Stationsleiste bleiben', tb.length === 0, tb.join(' · ') || `${tl.length} Zustände in Ordnung (Stationen 06, 01, 08 je ${turns.map(t => t.join('×')).join(', ')} und zurück) – aktive Station jedes Mal ganz in der Leiste`);
      /* «Tour überspringen» */
      await W.ex('window.__MT.show(1);return 1'); await W.sleep(900); await W.click('#reise a.mt-skip'); await W.sleep(900);
      const k = await W.ex(`var hd=document.querySelector('header').getBoundingClientRect().bottom,e=document.querySelector('#leistungswelt h2'),r=e.getBoundingClientRect();return {hash:location.hash,t:e.textContent.trim(),top:Math.round(r.top),hd:Math.round(hd),vh:innerHeight}`);
      say('«Tour überspringen» führt zu den Leistungen', k.hash === '#leistungswelt' && k.top >= k.hd - 2 && k.top < k.vh * 0.6, `«${k.t}» bei ${k.top} px (Kopf bis ${k.hd} px)`); await shot('5-leistungen');
      /* Menü (schmal: Klappmenü mit Escape; breit: Kopfnavigation) → «Leistungen» und im Verlauf zurück */
      const burger = await W.ex(`var b=document.getElementById('burger');return !!(b&&b.offsetParent)`); const y6 = (await st()).y;
      if (burger) { await W.click('#burger'); await W.sleep(500); const mo = await W.ex(`var b=document.getElementById('burger'),p=document.getElementById(b.getAttribute('aria-controls'));return {exp:b.getAttribute('aria-expanded'),links:p?[].slice.call(p.querySelectorAll('a')).filter(function(a){return a.offsetParent}).length:0,inside:!!(p&&document.activeElement&&(p.contains(document.activeElement)||document.activeElement===b)),id:p?p.id:''}`);
        await W.key('\uE00C'); await W.sleep(450); const mc = await W.ex(`var b=document.getElementById('burger');return {exp:b.getAttribute('aria-expanded'),foc:document.activeElement===b}`);
        say('Menü öffnet, Escape schliesst, Fokus zurück auf dem Menüknopf', mo.exp === 'true' && mo.links >= 5 && mo.inside && mc.exp === 'false' && mc.foc, `offen: ${mo.links} Links, Fokus im Menü ${mo.inside} · nach Escape: geschlossen ${mc.exp === 'false'}, Fokus auf dem Knopf ${mc.foc}`);
        await W.click('#burger'); await W.sleep(450); await W.click('#' + mo.id + ' a[href="#leistungen"]'); await W.sleep(900);
      } else { await W.click('#ddBtn'); await W.sleep(450); const d1 = await W.ex(`var p=document.getElementById('ddLeistungen');return {exp:document.getElementById('ddBtn').getAttribute('aria-expanded'),n:[].slice.call(p.querySelectorAll('a')).filter(function(a){return a.offsetParent&&getComputedStyle(a).visibility==='visible'}).length}`);
        await W.key('\uE00C'); await W.sleep(700); const d2 = await W.ex(`var p=document.getElementById('ddLeistungen'),b=document.getElementById('ddBtn');return {exp:b.getAttribute('aria-expanded'),hid:!p.offsetParent||getComputedStyle(p).visibility==='hidden'||+getComputedStyle(p).opacity<0.05,foc:document.activeElement===b}`);
        say('Aufklappmenü «Leistungen» öffnet, Escape schliesst, Fokus zurück auf dem Knopf', d1.exp === 'true' && d1.n === 9 && d2.exp === 'false' && d2.hid && d2.foc, `offen: ${d1.n} Links · nach Escape: geschlossen ${d2.exp === 'false' && d2.hid}, Fokus auf dem Knopf ${d2.foc}`);
        await W.click('#ddBtn'); await W.sleep(450); await W.click('#ddLeistungen a[href="#leistungen"]'); await W.sleep(900); }
      const d6 = await st(); const e6 = burger ? await W.ex(`return document.getElementById('burger').getAttribute('aria-expanded')`) : 'false'; await W.back(); await W.sleep(1300); const z6 = await st();
      say('Menü → «Leistungen» und zurück an dieselbe Stelle', d6.page === 'leistungen' && d6.y < 5 && e6 === 'false' && z6.page === 'start' && Math.abs(z6.y - y6) <= 3, `Seite ${d6.page} (oben bei ${d6.y} px) → zurück: ${z6.page}, Lage ${z6.y - y6 >= 0 ? '+' : ''}${z6.y - y6} px`);
      /* Leistung öffnen und zurück */
      await W.ex(`var a=[].slice.call(document.querySelectorAll('#leistungswelt a[href="#hauswartung"]')).filter(function(a){return a.offsetParent})[0];a.setAttribute('data-probe','1');a.scrollIntoView({behavior:'instant',block:'center'});return 1`); await W.sleep(600);
      const y7 = (await st()).y; await W.click('a[data-probe="1"]'); await W.sleep(900); const d7 = await st(); await W.back(); await W.sleep(1300); const z7 = await st(); const f7 = await W.ex(`var a=document.activeElement;return !!(a&&a.getAttribute&&a.getAttribute('data-probe')==='1')`);
      say('Leistung öffnen und zurück: gleiche Stelle, Fokus auf dem Link', d7.page !== 'start' && d7.y < 5 && z7.page === 'start' && Math.abs(z7.y - y7) <= 3 && f7, `Seite ${d7.page} (oben bei ${d7.y} px) → zurück: ${z7.page}, Lage ${z7.y - y7 >= 0 ? '+' : ''}${z7.y - y7} px, Fokus auf dem Link: ${f7}`);
      /* Einblick-Video und «Im Rundgang ansehen» */
      const VQ = `return [].slice.call(document.querySelectorAll('#einblicke video')).map(function(v){return {k:v.closest('figure').dataset.vid||'',run:!v.paused&&v.currentTime>0,err:v.error?v.error.code:0,rs:v.readyState,muted:v.muted,inline:!!v.playsInline||v.hasAttribute('playsinline'),t:+v.currentTime.toFixed(1)}})`;
      const vtxt = l => l.map(v => `${v.k}: ${v.err ? 'Fehler ' + v.err : v.run ? 'läuft' : 'steht'}${v.muted ? ' stumm' : ' MIT TON'}${v.inline ? ' inline' : ' NICHT inline'}`).join(' · ');
      const can = await W.ex(`return document.createElement('video').canPlayType('video/mp4; codecs="avc1.42E01E"')`);
      await W.ex(`document.querySelector('#einblicke figure[data-vid="sanitaer"]').scrollIntoView({behavior:'instant',block:'center'});return 1`); await W.sleep(800);
      let vs = await W.ex(VQ); for (let i = 0; can && i < 32 && !vs.some(v => v.k === 'sanitaer' && v.run); i++) { await W.sleep(250); vs = await W.ex(VQ); }
      if (can) { const sv = vs.find(v => v.k === 'sanitaer') || {}, runs = vs.filter(v => v.run).length;
        say('Einblick-Clip im Bild spielt stumm und inline' + (FINGER ? ', auf dem Handy nur einer gleichzeitig' : ''), !!sv.run && vs.every(v => v.muted && v.inline && !v.err) && (!FINGER || runs === 1), vtxt(vs) + ` (${runs} laufen)`);
      } else out.push('  Hinweis  Videos in dieser Installation nicht prüfbar (kein H.264-Codec): ' + vtxt(vs));
      await W.click('#einblicke figure[data-vid="sanitaer"] a[data-mt-go]'); await W.sleep(1500); m = await st(); const f8 = await W.ex(`var a=document.activeElement;return !!(a&&a.closest&&a.closest('.mt-nav'))`);
      say('«Im Rundgang ansehen» öffnet Bad 06', m.key === 'bad' && m.agree && f8 && /^bad/.test(m.pics.join('')), `Station ${m.key}, Bild ${m.pics.join(', ')}, Fokus auf dem Stationsknopf: ${f8}`);
      if (can) { vs = await W.ex(VQ); say('Zurück im Rundgang: kein Einblick-Clip läuft weiter', vs.every(v => !v.run), vtxt(vs)); }
      /* Vorher-Nachher-Regler: Linie folgt dem Zeiger überall auf dem Bild (Maus; Finger, soweit die Fernsteuerung der Engine das kann) */
      await W.ex(`location.hash='#aufbereitung';return 1`); await W.sleep(1100);
      const BQ = `var el=document.querySelector('[data-page="leistung"] .live-ba');if(!el)return null;if(arguments[0])el.scrollIntoView({behavior:'instant',block:'center'});var r=el.querySelector('input[type=range]'),ln=el.querySelector('.ba-line').getBoundingClientRect(),b=el.getBoundingClientRect();return {v:+r.value,line:Math.round(ln.left+ln.width/2-b.left),x:b.left,y:b.top,w:b.width,h:b.height,sy:Math.round(scrollY),ptr:el.classList.contains('ba-ptr'),ta:getComputedStyle(el).touchAction,foc:document.activeElement===r}`;
      let q0 = await W.ex(BQ, [1]); await W.sleep(500); q0 = await W.ex(BQ, [0]);
      if (q0) { const yy = q0.y + q0.h * 0.3;
        /* Unter der Maus vergrössert sich das Bild leicht (Hover, rund 3,5 %): Maus aufs Bild, warten bis es steht, dann messen und die
           Linie mit dem Zeiger vergleichen (die Fernsteuerung setzt den Zeiger auf ganze Bildpunkte). */
        await W.move(q0.x + q0.w * 0.2, yy); let qh = await W.ex(BQ, [0]); for (let i = 0; i < 20; i++) { await W.sleep(100); const n = await W.ex(BQ, [0]); if (Math.abs(n.w - qh.w) < 0.05 && Math.abs(n.x - qh.x) < 0.05) break; qh = n; }
        const xz = Math.round(qh.x + qh.w * 0.7); await W.drag([[qh.x + qh.w * 0.2, yy], [qh.x + qh.w * 0.45, yy + 10], [xz, yy + 20]], 'mouse', 120); await W.sleep(300); const q1 = await W.ex(BQ, [0]);
        say('Vorher-Nachher-Regler: Maus zieht die Linie überall auf dem Bild', q0.ptr && q0.v === 50 && q1.v >= 69 && q1.v <= 71 && Math.abs(q1.x + q1.line - xz) <= 4, `Wert ${q0.v} → ${q1.v}, Linie ${Math.round(Math.abs(q1.x + q1.line - xz))} px neben dem Zeiger (Bild unter der Maus ${Math.round(q1.w)} px breit), touch-action «${q0.ta}»`);
        let touchMsg = ''; try { const yt = q1.y + q1.h * 0.75; await W.drag([[q1.x + q1.w * 0.15, yt], [q1.x + q1.w * 0.22, yt + 1], [q1.x + q1.w * 0.32, yt + 2], [q1.x + q1.w * 0.4, yt + 2]], 'touch', 90); await W.sleep(300); const q2 = await W.ex(BQ, [0]);
          if (q2.v >= 39 && q2.v <= 41 && q2.sy === q1.sy) say('Vorher-Nachher-Regler: Finger zieht waagrecht (Start weit neben dem Griff)', true, `Wert ${q1.v} → ${q2.v}, Linie bei ${q2.line} von ${Math.round(q2.w)} px, Seite nicht verschoben`);
          else touchMsg = `Fernsteuerung meldet die Berührung nicht als Finger (Wert ${q1.v} → ${q2.v})`; } catch (e) { touchMsg = 'Fernsteuerung kennt keine Finger-Eingabe (' + String(e.message || e).slice(0, 80) + ')'; }
        if (touchMsg) out.push('  Hinweis Vorher-Nachher-Regler mit dem Finger: in dieser Engine nicht prüfbar – ' + touchMsg);
        await W.ex(`document.querySelector('[data-page="leistung"] .live-ba input[type=range]').focus();return 1`); const k0 = await W.ex(BQ, [0]); for (let i = 0; i < 4; i++) await W.key('\uE014'); await W.sleep(200); const k1 = await W.ex(BQ, [0]);
        say('Vorher-Nachher-Regler: Pfeiltasten', k1.v === k0.v + 4 && k1.line > k0.line, `Wert ${k0.v} → ${k1.v}, Linie ${k0.line} → ${k1.line} px`); await shot('7-regler'); }
      else say('Vorher-Nachher-Regler vorhanden', false, 'nicht gefunden');
      /* Formular */
      await W.ex(`location.hash='#offerte';return 1`); await W.sleep(900); await W.click('[data-page="offerte"] form button[type="submit"]'); await W.sleep(900);
      const f9 = await W.ex(`return {errs:document.querySelectorAll('[data-page="offerte"] [aria-invalid="true"]').length,focus:document.activeElement?(document.activeElement.id||document.activeElement.tagName):'',page:[].slice.call(document.querySelectorAll('[data-page]')).filter(function(e){return e.offsetParent}).map(function(e){return e.dataset.page}).join(','),msgs:[].slice.call(document.querySelectorAll('[data-page="offerte"] .err')).filter(function(e){return e.offsetParent&&e.textContent.trim()}).length}`);
      say('Formular: leer senden zeigt Meldungen, Fokus im ersten Fehler', f9.page === 'offerte' && f9.errs >= 1 && !!f9.focus && f9.focus !== 'BODY', `markierte Felder ${f9.errs}, sichtbare Meldungen ${f9.msgs}, Fokus ${f9.focus}`); await shot('6-formular');
      const e9 = (await st()).errs; say('Keine Skriptfehler während des ganzen Ablaufs', e9.length === 0, e9.join(' / ') || 'sauber');
      console.log(`== ${ENGINE === 'firefox' ? 'Firefox ' + W.version + ' (Gecko)' : 'WebKitGTK ' + W.version} · Fenster ${s.iw}×${s.ih}${FINGER ? ' (Handy-Darstellung; Berührung nur gemeldet, kein echter Finger)' : ''}\n  ${ua}`); out.forEach(l => console.log(l));
    } catch (e) { FAILS++; console.log(`== Fenster ${w}×${h}`); out.forEach(l => console.log(l)); console.log('  FEHL Abbruch: ' + String(e.message || e).slice(0, 400)); }
    await W.quit(); await new Promise(r => setTimeout(r, 800)); }
  srv.close(); console.log(FAILS ? `\n${FAILS} Prüfung(en) nicht bestanden` : '\nalle Prüfungen bestanden'); process.exit(FAILS ? 1 : 0); })();
