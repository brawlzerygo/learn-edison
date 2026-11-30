// Screenshots of the header and footer mockups on the real pages (2026-11-30).
// Usage: node design/mockups/header-footer-2026-11-30/shoot.mjs <base url, e.g. http://localhost:8793> <out dir>
import fs from 'fs'; import path from 'path'; import os from 'os'; import { spawn } from 'child_process'; import { fileURLToPath } from 'url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(HERE, '../../..');
const [BASE, OUT] = process.argv.slice(2);
fs.mkdirSync(OUT, { recursive: true });
const INJECT = fs.readFileSync(path.join(HERE, 'inject.js'), 'utf8');
const BIN = [path.join(ROOT, 'video/node_modules/.remotion/chrome-headless-shell/mac-arm64/chrome-headless-shell-mac-arm64/chrome-headless-shell'),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(b => fs.existsSync(b));
const prof = fs.mkdtempSync(path.join(os.tmpdir(), 'lrshot-'));
const proc = spawn(BIN, ['--headless=new', '--remote-debugging-port=0', '--user-data-dir=' + prof, '--hide-scrollbars', '--no-first-run', 'about:blank']);
const wsUrl = await new Promise((res, rej) => { let b = ''; proc.stderr.on('data', d => { b += d; const m = b.match(/DevTools listening on (ws:\/\/\S+)/); if (m) res(m[1]); }); setTimeout(() => rej(new Error('no chrome')), 20000); });
const ws = new WebSocket(wsUrl); await new Promise(r => ws.addEventListener('open', r));
let id = 0; const wait = new Map(); const evs = [];
ws.addEventListener('message', e => { const m = JSON.parse(e.data); if (m.id && wait.has(m.id)) { wait.get(m.id)(m); wait.delete(m.id); } else evs.push(m); });
const send = (method, params = {}, sessionId) => new Promise(r => { const i = ++id; wait.set(i, r); ws.send(JSON.stringify({ id: i, method, params, sessionId })); });
const { result: { targetId } } = await send('Target.createTarget', { url: 'about:blank' });
const { result: { sessionId: S } } = await send('Target.attachToTarget', { targetId, flatten: true });
const cmd = (m, p) => send(m, p, S);
await cmd('Page.enable'); await cmd('Runtime.enable');
const sleep = ms => new Promise(r => setTimeout(r, ms));
const evalJS = async expr => (await cmd('Runtime.evaluate', { expression: expr, awaitPromise: true, returnByValue: true })).result?.result?.value;

async function shot(name, url, w, h, mock, where) {
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 700 });
  await cmd('Emulation.setUserAgentOverride', { userAgent: w < 700 ? 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1' : 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131 Safari/537.36' });
  await cmd('Page.navigate', { url: BASE + url });
  for (let i = 0; i < 60; i++) { await sleep(250); if (await evalJS('document.readyState') === 'complete') break; }
  await sleep(1800);
  await evalJS(`document.cookie='lr_consent=no; path=/'; window.MOCK=${JSON.stringify(mock)}; ${INJECT}; 1`);
  await sleep(1500);
  await evalJS(`Promise.all(['400 16px "Space Grotesk"','700 16px "Space Grotesk"','700 12px "Space Mono"','400 12px "Space Mono"'].map(f=>document.fonts.load(f))).then(()=>document.fonts.ready).then(()=>1)`);
  await sleep(400);
  let clip;
  if (where === 'top') clip = { x: 0, y: 0, width: w, height: h, scale: 1 };
  else {
    const r = await evalJS(`(function(){var f=document.querySelector('footer.mk');var b=f.getBoundingClientRect();return {top:b.top+scrollY,h:b.height,doc:document.documentElement.scrollHeight}})()`);
    const above = w < 700 ? 140 : 160;
    const y = Math.max(0, r.top - above);
    clip = { x: 0, y, width: w, height: Math.min(r.doc - y, r.h + above), scale: 1 };
  }
  const { result } = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip, captureBeyondViewport: true });
  fs.writeFileSync(path.join(OUT, name + '.jpg'), Buffer.from(result.data, 'base64'));
  console.log('wrote', name);
}

const PH = [390, 844], DK = [1280, 800];
for (const h of ['A', 'B', 'C']) {
  await shot(`header-${h}-phone`, '/', PH[0], PH[1], { h }, 'top');
  await shot(`header-${h}-desktop`, '/', DK[0], DK[1], { h }, 'top');
}
await shot('header-now-phone', '/', PH[0], PH[1], {}, 'top');
await shot('header-now-desktop', '/', DK[0], DK[1], {}, 'top');
for (const f of ['1', '2', '3']) {
  await shot(`footer-${f}-hub-desktop`, '/', DK[0], DK[1], { f }, 'bottom');
  await shot(`footer-${f}-hub-phone`, '/', PH[0], PH[1], { f }, 'bottom');
  await shot(`footer-${f}-edison-phone`, '/edison/course/', PH[0], PH[1], { f }, 'bottom');
  await shot(`footer-${f}-goat-desktop`, '/goat/course/', DK[0], DK[1], { f }, 'bottom');
}
ws.close(); proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
