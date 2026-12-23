// Kleiner WebDriver-Client für die WebKit-Engine (WebKitGTK, «MiniBrowser» über WebKitWebDriver). Braucht einen Bildschirm:
//   apt-get install -y --no-install-recommends webkit2gtk-driver        (einmalig; kein «playwright install»)
//   xvfb-run -a -s "-screen 0 1600x1200x24" node tools/abnahme/webkit.js dist/site
// WebKitGTK ist dieselbe Engine wie Safari, aber NICHT Safari auf dem iPhone: anderer Bildaufbau, andere Videotechnik,
// keine Finger-Eingabe, keine ein- und ausfahrende Browserleiste. Die schmalste Fensterbreite ist 447 px.
const http = require('http'); const { spawn } = require('child_process');
exports.start = async port => { port = port || 4477; const sleep = ms => new Promise(r => setTimeout(r, ms));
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
    wheel: (x, y, dy, ms) => rq('POST', S + '/actions', { actions: [{ type: 'wheel', id: 'w', actions: [{ type: 'scroll', x, y, deltaX: 0, deltaY: Math.round(dy), duration: ms || 0 }] }] }).then(val),   /* Mausrad an einer Stelle des Fensters */
    /* echter Klick. Vorher ohne Gleiten ins Bild holen: Die Seite scrollt weich (scroll-behavior), der Treiber misst sonst zu früh und meldet «not interactable» */
    click: async sel => { val(await rq('POST', S + '/execute/sync', { script: "var e=document.querySelector(arguments[0]);if(e){var r=e.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)e.scrollIntoView({behavior:'instant',block:'center'});}return 1", args: [sel] })); await sleep(150); return val(await rq('POST', S + '/element/' + (await el(sel)) + '/click', {})); },
    key: k => rq('POST', S + '/actions', { actions: [{ type: 'key', id: 'k', actions: [{ type: 'keyDown', value: k }, { type: 'keyUp', value: k }] }] }).then(val),   /* Taste, z. B. '\uE00C' = Escape */
    keys: async (sel, text) => val(await rq('POST', S + '/element/' + (await el(sel)) + '/value', { text })),
    quit: async () => { try { await rq('DELETE', S); } catch (e) { } drv.kill(); }, log: () => log }; };
