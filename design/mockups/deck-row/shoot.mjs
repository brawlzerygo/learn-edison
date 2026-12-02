// Phone screenshots of the deck picker mock-ups: serves the repo root on a free port, headless Chrome over CDP.
import fs from 'fs'; import os from 'os'; import path from 'path'; import http from 'http'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url)), ROOT = path.resolve(HERE, '../../..');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.png': 'image/png' };
const srv = http.createServer((q, s) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { s.writeHead(404); return s.end(); } s.writeHead(200, { 'Content-Type': T[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(s); }).listen(0);
const port = srv.address().port;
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
for (const [w, h, sc, tag] of [[390, 844, 2, 'phone'], [1100, 760, 1, 'desktop']]) for (const v of ['a', 'b', 'c']) {
  await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: sc, mobile: tag === 'phone' }, sessionId);
  await send('Page.navigate', { url: `http://localhost:${port}/design/mockups/deck-row/index.html?v=${v}` }, sessionId);
  await new Promise(r => setTimeout(r, 3500));
  const { data } = await send('Page.captureScreenshot', { format: 'png', clip: { x: 0, y: 0, width: w, height: h, scale: 1 } }, sessionId);
  fs.writeFileSync(path.join(HERE, `row-${v}-${tag}.png`), Buffer.from(data, 'base64')); console.log('shot', v, tag);
}
ws.close(); proc.kill(); srv.close();
