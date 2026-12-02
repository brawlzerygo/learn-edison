// Full-length screenshots of each mock-up at phone and desktop width (headless Chrome over CDP, like build/prerender.mjs).
import fs from 'fs'; import os from 'os'; import path from 'path'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const BIN = [path.join(ROOT, 'video/node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell'), '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(b => fs.existsSync(b));
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
const proc = spawn(BIN, ['--headless', '--remote-debugging-port=0', '--no-first-run', `--user-data-dir=${dir}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const wsUrl = await new Promise((res, rej) => { let b = ''; proc.stderr.on('data', d => { b += d; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); setTimeout(() => rej(new Error('no chrome')), 20000); });
const ws = new WebSocket(wsUrl); await new Promise(r => ws.addEventListener('open', r));
let id = 0; const wait = new Map();
ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && wait.has(m.id)) { const [a, b] = wait.get(m.id); wait.delete(m.id); m.error ? b(new Error(JSON.stringify(m.error))) : a(m.result); } });
const send = (method, params = {}, sessionId) => new Promise((a, b) => { const i = ++id; wait.set(i, [a, b]); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
const ev = async e => (await send('Runtime.evaluate', { expression: e, returnByValue: true }, sessionId)).result.value;
fs.mkdirSync(path.join(HERE, 'shots'), { recursive: true });
for (const [w, scale, tag] of [[390, 2, 'phone'], [1366, 1, 'desktop']]) for (const v of (process.argv[2] || 'abcd').split('')) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: 900, deviceScaleFactor: scale, mobile: tag === 'phone' }, sessionId);
  await send('Page.navigate', { url: `http://localhost:8812/tcgplayer-cart/variant.html?v=${v}&shot=1` }, sessionId);
  await new Promise(r => setTimeout(r, 2500));
  const h = await ev('Math.ceil(document.querySelector(".sheet").getBoundingClientRect().bottom+window.scrollY+16)');
  const { data } = await send('Page.captureScreenshot', { format: 'png', captureBeyondViewport: true, clip: { x: 0, y: 0, width: w, height: h, scale: 1 } }, sessionId);
  fs.writeFileSync(path.join(HERE, 'shots', `${v}-${tag}.png`), Buffer.from(data, 'base64')); console.log(v, tag, h);
}
ws.close(); proc.kill();
