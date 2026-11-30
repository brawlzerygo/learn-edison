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

async function shot(name, url, w, h, where, before) {
  await cmd('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: 2, mobile: w < 700 });
  await cmd('Page.navigate', { url: BASE + url });
  for (let i = 0; i < 60; i++) { await sleep(250); if (await evalJS('document.readyState') === 'complete') break; }
  await evalJS(`localStorage.setItem('lr:previewgate','f6da76970546ded2eea9a32489ddb715eb860b328f27acb6c4819e0df15bae6b');document.cookie='lr_consent=no; path=/';1`);
  await cmd('Page.navigate', { url: BASE + url });
  for (let i = 0; i < 60; i++) { await sleep(250); if (await evalJS('document.readyState') === 'complete') break; }
  await sleep(2200);
  await evalJS(`Promise.all(['400 16px "Space Grotesk"','700 16px "Space Grotesk"','700 12px "Space Mono"'].map(f=>document.fonts.load(f))).then(()=>1)`);
  if (before) await evalJS(before);
  await sleep(500);
  let clip;
  if (where === 'top') clip = { x: 0, y: 0, width: w, height: h, scale: 1 };
  else {
    const r = await evalJS(`(function(){var f=document.querySelector('footer.lrfoot');var b=f.getBoundingClientRect();return {top:b.top+scrollY,h:b.height,doc:document.documentElement.scrollHeight}})()`);
    const above = w < 700 ? 120 : 140, y = Math.max(0, r.top - above);
    clip = { x: 0, y, width: w, height: Math.min(r.doc - y, r.h + above), scale: 1 };
  }
  const { result } = await cmd('Page.captureScreenshot', { format: 'jpeg', quality: 88, clip, captureBeyondViewport: true });
  fs.writeFileSync(path.join(OUT, name + '.jpg'), Buffer.from(result.data, 'base64'));
  console.log('wrote', name);
}
const PH = [390, 844], DK = [1280, 800];
const OPEN = id => `document.querySelector('button[aria-controls=${id}]').click();1`;
await shot('hub-header-phone', '/', PH[0], PH[1], 'top');
await shot('hub-header-phone-menu', '/', PH[0], PH[1], 'top', OPEN('lrm-phone'));
await shot('hub-header-desktop', '/', DK[0], DK[1], 'top');
await shot('hub-header-desktop-community', '/', DK[0], DK[1], 'top', OPEN('lrm-community'));
await shot('hub-header-desktop-formats', '/', DK[0], DK[1], 'top', OPEN('lrm-formats'));
await shot('footer-hub-desktop', '/', DK[0], DK[1], 'bottom');
await shot('footer-hub-phone', '/', PH[0], PH[1], 'bottom');
await shot('footer-edison-phone', '/edison/course/', PH[0], PH[1], 'bottom');
await shot('footer-edison-desktop', '/edison/', DK[0], DK[1], 'bottom');
await shot('footer-goat-phone', '/goat/', PH[0], PH[1], 'bottom');
await shot('footer-blog-phone', '/privacy/', PH[0], PH[1], 'bottom');
ws.close(); proc.kill(); try { fs.rmSync(prof, { recursive: true, force: true }); } catch {}
