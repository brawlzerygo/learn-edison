// Mock-up screenshots (2026-12-11): node shoot.mjs <base url> <outdir> <shots.json>
// Each shot: {name, path, w, h, mobile, js}. Headless Chrome (muted), closed on exit.
import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawn } from 'child_process';
const [BASE, OUT, LIST] = process.argv.slice(2);
const SHOTS = JSON.parse(fs.readFileSync(LIST, 'utf8'));
const BIN = ['/Users/zackbalzer/Documents/Learn Retro/video/node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(b => fs.existsSync(b));
const MOCK = fs.readFileSync(new URL('./tour-mock.js', import.meta.url), 'utf8');
const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'shoot-'));
const proc = spawn(BIN, ['--headless', '--remote-debugging-port=0', '--mute-audio', '--no-first-run', '--hide-scrollbars', `--user-data-dir=${dir}`, 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
const kill = () => { try { proc.kill(); } catch {} };
process.on('exit', kill); process.on('SIGINT', () => { kill(); process.exit(1); });
try {
  const wsUrl = await new Promise((res, rej) => { let b = ''; proc.stderr.on('data', d => { b += d; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); setTimeout(() => rej(new Error('no chrome')), 20000); });
  const ws = new WebSocket(wsUrl); await new Promise(r => ws.addEventListener('open', r));
  let id = 0; const wait = new Map();
  ws.addEventListener('message', ev => { const m = JSON.parse(ev.data); if (m.id && wait.has(m.id)) { const [a, b] = wait.get(m.id); wait.delete(m.id); m.error ? b(new Error(JSON.stringify(m.error))) : a(m.result); } });
  const send = (method, params = {}, sessionId) => new Promise((a, b) => { const i = ++id; wait.set(i, [a, b]); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
  const sleep = ms => new Promise(r => setTimeout(r, ms));
  fs.mkdirSync(OUT, { recursive: true });
  for (const s of SHOTS) {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const ev = async e => { const r = await send('Runtime.evaluate', { expression: e, awaitPromise: true, returnByValue: true }, sessionId); if (r.exceptionDetails) throw new Error(s.name + ': ' + (r.exceptionDetails.exception?.description || r.exceptionDetails.text)); return r.result.value; };
    await send('Emulation.setDeviceMetricsOverride', { width: s.w, height: s.h, deviceScaleFactor: s.mobile ? 2 : 1, mobile: !!s.mobile }, sessionId);
    await send('Page.enable', {}, sessionId);
    await send('Page.navigate', { url: BASE + '/preview-gate.js' }, sessionId); await sleep(500);
    await ev(`(async()=>{const t=document.body.innerText;const h=t.match(/HASH = '([0-9a-f]{64})'/);if(h)localStorage.setItem('lr:previewgate',h[1]);localStorage.setItem('lr:dcpop','1');localStorage.setItem('lr:intro','1');})()`);
    await send('Page.navigate', { url: BASE + s.path }, sessionId); await sleep(s.wait || 3500);
    await ev(MOCK + ';0');
    if (s.js) { const r = await ev(`(async()=>{${s.js}})()`); if (r && r !== 'ok') console.log(s.name, r); }
    await sleep(600);
    const { data } = await send('Page.captureScreenshot', { format: 'png' }, sessionId);
    fs.writeFileSync(path.join(OUT, s.name + '.png'), Buffer.from(data, 'base64')); console.log('shot', s.name);
    await send('Target.closeTarget', { targetId });
  }
  ws.close();
} finally { kill(); await new Promise(r => setTimeout(r, 300)); try { fs.rmSync(dir, { recursive: true, force: true }); } catch {} }
