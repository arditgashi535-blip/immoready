// Kleine Fernsteuerung für zwei weitere Browser-Engines neben Chromium – ohne «playwright install»:
//   exports.webkit()  WebKit (WebKitGTK, «MiniBrowser» über WebKitWebDriver). Braucht einen Bildschirm:
//                     apt-get install -y --no-install-recommends webkit2gtk-driver gstreamer1.0-libav gstreamer1.0-plugins-good gstreamer1.0-plugins-bad
//                     xvfb-run -a -s "-screen 0 1600x1200x24" node tools/abnahme/engines.js webkit dist/site
//   exports.firefox() Firefox (Gecko) über sein eingebautes Marionette-Protokoll, ohne geckodriver, ohne Bildschirm (--headless):
//                     firefox-esr aus dem Paketverzeichnis von Mozilla (packages.mozilla.org/apt)
// WebKitGTK ist dieselbe Engine wie Safari, aber NICHT Safari auf dem iPhone: anderer Bildaufbau, andere Videotechnik,
// keine Finger-Eingabe, keine ein- und ausfahrende Browserleiste. Die schmalste Fensterbreite ist 447 px (Firefox: 500 px).
const http = require('http'), net = require('net'), fs = require('fs'), os = require('os'), path = require('path'); const { spawn } = require('child_process');
const moveActs = (x, y) => [{ type: 'pointer', id: 'm', parameters: { pointerType: 'mouse' }, actions: [{ type: 'pointerMove', duration: 0, x: Math.round(x), y: Math.round(y) }] }];
const dragActs = (pts, kind, ms) => [{ type: 'pointer', id: kind === 'touch' ? 'f' : 'm', parameters: { pointerType: kind || 'mouse' }, actions: [{ type: 'pointerMove', duration: 0, x: Math.round(pts[0][0]), y: Math.round(pts[0][1]) }, { type: 'pointerDown', button: 0 }].concat(pts.slice(1).map(q => ({ type: 'pointerMove', duration: ms || 60, x: Math.round(q[0]), y: Math.round(q[1]) })), [{ type: 'pause', duration: 80 }, { type: 'pointerUp', button: 0 }]) }];   /* Zeiger drücken, über die Punkte führen, loslassen (kind: 'mouse' oder 'touch') */
exports.start = exports.webkit = async port => { port = port || 4477; const sleep = ms => new Promise(r => setTimeout(r, ms));
  const rq = (m, p, b) => new Promise((res, rej) => { const d = b ? JSON.stringify(b) : null; const r = http.request({ host: '127.0.0.1', port, path: p, method: m, headers: d ? { 'Content-Type': 'application/json', 'Content-Length': Buffer.byteLength(d) } : {} }, x => { let s = ''; x.on('data', c => s += c); x.on('end', () => { try { res(JSON.parse(s)); } catch (e) { res({ raw: s }); } }); }); r.on('error', rej); if (d) r.write(d); r.end(); });
  /* Der Sandkasten der Engine braucht Rechte, die es im Container nicht gibt; Grafik ohne Grafikkarte */
  const env = Object.assign({}, process.env, { WEBKIT_DISABLE_SANDBOX_THIS_IS_DANGEROUS: '1', WEBKIT_DISABLE_DMABUF_RENDERER: '1', LIBGL_ALWAYS_SOFTWARE: '1' });
  const drv = spawn('WebKitWebDriver', ['--port=' + port, '--host=127.0.0.1'], { env, stdio: ['ignore', 'pipe', 'pipe'] }); let log = ''; drv.stdout.on('data', d => log += d); drv.stderr.on('data', d => log += d);
  let fail = null; drv.on('error', e => { fail = e; }); await sleep(1500); if (fail) throw new Error('WebKitWebDriver fehlt (apt-get install webkit2gtk-driver): ' + fail.message);
  const s = await rq('POST', '/session', { capabilities: { alwaysMatch: { browserName: 'MiniBrowser', 'webkitgtk:browserOptions': { binary: '/usr/lib/x86_64-linux-gnu/webkit2gtk-4.1/MiniBrowser', args: ['--automation'] } } } });
  if (!s.value || !s.value.sessionId) { drv.kill(); throw new Error('keine Sitzung: ' + JSON.stringify(s).slice(0, 300) + ' ' + log.slice(0, 300)); }
  const S = '/session/' + s.value.sessionId;
  const val = r => { if (r && r.value && r.value.error) throw new Error(r.value.error + ': ' + String(r.value.message).slice(0, 300)); return r ? r.value : undefined; };
  const el = async sel => { const e = val(await rq('POST', S + '/element', { using: 'css selector', value: sel })); return e[Object.keys(e)[0]]; };
  return { sleep, version: s.value.capabilities.browserVersion,
    ex: (script, args) => rq('POST', S + '/execute/sync', { script, args: args || [] }).then(val),      /* Funktionsrumpf, Ergebnis mit return */
    exa: (script, args) => rq('POST', S + '/execute/async', { script, args: args || [] }).then(val),    /* letztes Argument = Rückruf */
    go: url => rq('POST', S + '/url', { url }).then(val), back: () => rq('POST', S + '/back', {}).then(val), forward: () => rq('POST', S + '/forward', {}).then(val),
    size: (w, h) => rq('POST', S + '/window/rect', { width: w, height: h }).then(val),
    shot: async file => { const r = await rq('GET', S + '/screenshot'); require('fs').writeFileSync(file, Buffer.from(val(r), 'base64')); },
    move: (x, y) => rq('POST', S + '/actions', { actions: moveActs(x, y) }).then(val),   /* Maus an eine Stelle des Fensters, ohne Taste */
    drag: (pts, kind, ms) => rq('POST', S + '/actions', { actions: dragActs(pts, kind, ms) }).then(val),
    wheel: (x, y, dy, ms) => rq('POST', S + '/actions', { actions: [{ type: 'wheel', id: 'w', actions: [{ type: 'scroll', x, y, deltaX: 0, deltaY: Math.round(dy), duration: ms || 0 }] }] }).then(val),   /* Mausrad an einer Stelle des Fensters */
    /* echter Klick. Vorher ohne Gleiten ins Bild holen: Die Seite scrollt weich (scroll-behavior), der Treiber misst sonst zu früh und meldet «not interactable» */
    click: async sel => { val(await rq('POST', S + '/execute/sync', { script: "var e=document.querySelector(arguments[0]);if(e){var r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)e.scrollIntoView({behavior:'instant',block:'center'});}return 1", args: [sel] })); await sleep(150); return val(await rq('POST', S + '/element/' + (await el(sel)) + '/click', {})); },
    key: k => rq('POST', S + '/actions', { actions: [{ type: 'key', id: 'k', actions: [{ type: 'keyDown', value: k }, { type: 'keyUp', value: k }] }] }).then(val),   /* Taste, z. B. '\uE00C' = Escape */
    keys: async (sel, text) => val(await rq('POST', S + '/element/' + (await el(sel)) + '/value', { text })),
    quit: async () => { try { await rq('DELETE', S); } catch (e) { } drv.kill(); }, log: () => log }; };

/* Firefox: Marionette spricht über einen TCP-Anschluss, jede Nachricht als «Länge:JSON»; Befehl [0, Nr, Name, Angaben], Antwort [1, Nr, Fehler, Ergebnis] */
exports.firefox = async port => { port = port || 2828; const sleep = ms => new Promise(r => setTimeout(r, ms));
  const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'ff-abnahme-'));
  fs.writeFileSync(path.join(prof, 'user.js'), ['marionette.port', port, 'browser.shell.checkDefaultBrowser', false, 'browser.aboutwelcome.enabled', false, 'datareporting.policy.dataSubmissionEnabled', false, 'datareporting.healthreport.uploadEnabled', false, 'toolkit.telemetry.reportingpolicy.firstRun', false, 'app.update.enabled', false, 'app.update.auto', false, 'browser.startup.homepage_override.mstone', 'ignore', 'browser.tabs.warnOnClose', false, 'browser.sessionstore.resume_from_crash', false, 'extensions.update.enabled', false, 'network.captive-portal-service.enabled', false, 'remote.prefs.recommended', true]
    .reduce((a, v, i, l) => i % 2 ? a : a + `user_pref(${JSON.stringify(v)}, ${JSON.stringify(l[i + 1])});\n`, ''));
  const ff = spawn('firefox-esr', ['--headless', '--marionette', '--no-remote', '--profile', prof, '--width', '1440', '--height', '900'], { env: Object.assign({}, process.env, { MOZ_HEADLESS: '1' }), stdio: ['ignore', 'pipe', 'pipe'] }); let log = ''; ff.stdout.on('data', d => log += d); ff.stderr.on('data', d => log += d);
  let fail = null; ff.on('error', e => { fail = e; });
  let sock = null; for (let i = 0; i < 80 && !sock && !fail; i++) { await sleep(250); sock = await new Promise(res => { const c = net.connect(port, '127.0.0.1'); c.once('connect', () => res(c)); c.once('error', () => res(null)); }); }
  if (!sock) { ff.kill(); throw new Error('Firefox/Marionette nicht erreichbar (firefox-esr installiert?): ' + (fail ? fail.message : log.slice(0, 300))); }
  let buf = Buffer.alloc(0), id = 0; const wait = {}; let hello = null;
  sock.on('data', d => { buf = Buffer.concat([buf, d]); for (;;) { const c = buf.indexOf(58); if (c < 0) break; const n = +buf.slice(0, c).toString(); if (buf.length < c + 1 + n) break; const msg = JSON.parse(buf.slice(c + 1, c + 1 + n).toString('utf8')); buf = buf.slice(c + 1 + n);
    if (!Array.isArray(msg)) { hello = msg; continue; } const w = wait[msg[1]]; if (w) { delete wait[msg[1]]; if (msg[2]) w[1](new Error(msg[2].error + ': ' + String(msg[2].message).slice(0, 300))); else w[0](msg[3]); } } });
  const cmd = (name, params) => new Promise((res, rej) => { const n = ++id; wait[n] = [res, rej]; const j = Buffer.from(JSON.stringify([0, n, name, params || {}]), 'utf8'); sock.write(Buffer.concat([Buffer.from(j.length + ':'), j])); });
  const ses = await cmd('WebDriver:NewSession', { capabilities: { alwaysMatch: { pageLoadStrategy: 'normal' } } });
  const val = r => (r && typeof r === 'object' && 'value' in r) ? r.value : r;
  const el = async sel => { const e = val(await cmd('WebDriver:FindElement', { using: 'css selector', value: sel })); return e[Object.keys(e)[0]]; };
  const ex = (script, args) => cmd('WebDriver:ExecuteScript', { script, args: args || [] })   /* ohne benannte Sandbox: nur so sieht das Skript die Variablen der Seite (window.__MT) */.then(val);
  let dw = 0, dh = 0;   /* Fensterrahmen: Vorgabe wie bei WebKit = äussere Grösse; hier wird die Breite der Seite genau getroffen */
  return { sleep, version: (ses.capabilities || {}).browserVersion, ex,
    exa: (script, args) => cmd('WebDriver:ExecuteAsyncScript', { script, args: args || [], scriptTimeout: 60000 }).then(val),
    go: url => cmd('WebDriver:Navigate', { url }), back: () => cmd('WebDriver:Back'), forward: () => cmd('WebDriver:Forward'),
    size: async (w, h) => { await cmd('WebDriver:SetWindowRect', { width: w + dw, height: h + dh }); await sleep(250); const d = await ex('return [window.innerWidth, window.outerWidth, window.innerHeight, window.outerHeight]');
      if (d[0] !== w) { dw = d[1] - d[0]; await cmd('WebDriver:SetWindowRect', { width: w + dw, height: h + dh }); await sleep(250); } },
    shot: async file => { fs.writeFileSync(file, Buffer.from(val(await cmd('WebDriver:TakeScreenshot', { full: false, hash: false })), 'base64')); },
    move: (x, y) => cmd('WebDriver:PerformActions', { actions: moveActs(x, y) }),
    drag: (pts, kind, ms) => cmd('WebDriver:PerformActions', { actions: dragActs(pts, kind, ms) }),
    wheel: (x, y, dy, ms) => cmd('WebDriver:PerformActions', { actions: [{ type: 'wheel', id: 'w', actions: [{ type: 'scroll', x, y, deltaX: 0, deltaY: Math.round(dy), duration: ms || 0 }] }] }),
    click: async sel => { await ex("var e=document.querySelector(arguments[0]);if(e){var r=e.getBoundingClientRect();if(r.top<0||r.bottom>window.innerHeight)e.scrollIntoView({behavior:'instant',block:'center'});}return 1", [sel]); await sleep(150); return cmd('WebDriver:ElementClick', { id: await el(sel) }); },
    key: k => cmd('WebDriver:PerformActions', { actions: [{ type: 'key', id: 'k', actions: [{ type: 'keyDown', value: k }, { type: 'keyUp', value: k }] }] }),
    keys: async (sel, text) => cmd('WebDriver:ElementSendKeys', { id: await el(sel), text }),
    quit: async () => { try { await Promise.race([cmd('Marionette:Quit', { flags: ['eForceQuit'] }), sleep(3000)]); } catch (e) { } try { sock.destroy(); } catch (e) { } await sleep(400); try { ff.kill(); } catch (e) { } try { fs.rmSync(prof, { recursive: true, force: true }); } catch (e) { } },
    log: () => log }; };
