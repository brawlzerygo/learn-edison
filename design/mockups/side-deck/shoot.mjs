// Side Deck control mock-ups for Build & buy (Zack, 2026-12-01: "make the 'from deck add its side deck' prettier... 3 mockups").
// Loads the real page from build/serve.mjs, loads Blackwing, injects each variant, screenshots phone and desktop.
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const { serve } = await import(path.join(ROOT, 'build/serve.mjs'));
const srv = await serve(0); const port = srv.address().port;
const BIN = [path.join(ROOT, 'video/node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(b => fs.existsSync(b));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
const proc = spawn(BIN, ['--headless', '--remote-debugging-port=0', '--no-first-run', '--mute-audio', `--user-data-dir=${dir}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((res, rej) => { let b = ''; proc.stderr.on('data', d => { b += d; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); setTimeout(() => rej(new Error('no chrome')), 20000); });
const ws = new WebSocket(wsUrl); await new Promise(r => ws.addEventListener('open', r));
let id = 0; const wait = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && wait.has(m.id)) { const [a, b] = wait.get(m.id); wait.delete(m.id); m.error ? b(new Error(JSON.stringify(m.error))) : a(m.result); } });
const send = (method, params = {}, sessionId) => new Promise((a, b) => { const i = ++id; wait.set(i, [a, b]); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const ev = async x => { const r = await send('Runtime.evaluate', { expression: x, awaitPromise: true, returnByValue: true }, sessionId); if (r.exceptionDetails) throw new Error(JSON.stringify(r.exceptionDetails).slice(0, 400)); return r.result.value; };
const inject = fs.readFileSync(path.join(HERE, 'inject.js'), 'utf8');
for (const [w, h, sc, tag] of [[390, 844, 2, 'phone'], [1100, 800, 1, 'desktop']]) for (const v of (process.argv[2] ? process.argv[2].split(',') : ['a', 'b', 'c', 'after'])) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: sc, mobile: tag === 'phone' }, sessionId);
  await send('Page.navigate', { url: `http://localhost:${port}/edison/buy/` }, sessionId);
  await new Promise(r => setTimeout(r, 2500));
  await ev(`document.documentElement.style.scrollBehavior='auto';localStorage.setItem('lr:consent','no');const cb=document.getElementById('lrconsent');cb&&cb.remove();`);
  await ev(`(async()=>{const d=DECKS.find(x=>x.name==='Blackwing');buyLoad([...d.main,...d.extra],d.name);renderBuy();await new Promise(r=>setTimeout(r,1200));renderBuy()})()`);
  await ev(`window.VARIANT='${v}';` + inject);
  await new Promise(r => setTimeout(r, 1500));
  const y = await ev(`(()=>{const el=document.querySelector('${v === 'c' ? '.sdc' : v === 'after' ? '.bsidehd' : ((v.startsWith('sum')||v.startsWith('opt'))?'.buysum':'.bstart')}');const r=el.getBoundingClientRect();window.scrollTo(0,Math.max(0,scrollY+r.top-${v === 'c' || v === 'after' ? 160 : 70}));return scrollY})()`);
  await new Promise(r => setTimeout(r, 600));
  const { data } = await send('Page.captureScreenshot', { format: 'jpeg', quality: 85 }, sessionId);
  fs.writeFileSync(path.join(HERE, `side-${v}-${tag}.jpg`), Buffer.from(data, 'base64')); console.log('shot', v, tag, y);
}
ws.close(); proc.kill(); srv.close();
