// Assemble learnretro.com: the hub at the root, each format in its own folder (Zack, 2026-11-23: one domain,
// learnretro.com/edison/ and learnretro.com/goat/). Run by build/publish.sh.
//
//   node build/assemble.mjs --preview   -> site-preview/ (repo learn-retro-preview, preview.learnretro.com): noindex on
//                                          every page, robots.txt blocking crawlers, no sitemaps, a Preview badge
//   node build/assemble.mjs --live      -> hub/edison/ and hub/goat/ inside the hub repo (learn-retro, learnretro.com)
//
// Each part is copied from the files its git repo would commit (tracked plus untracked-but-not-ignored), minus the
// build tooling, research and notes that never belong on the web. The root 404.html sends any unknown address inside
// a format folder to that format's app, which routes it (a lesson or card that has no pre-rendered page still opens).
import fs from 'fs'; import path from 'path'; import { execFileSync } from 'child_process'; import { fileURLToPath } from 'url';
import { addBuy } from './rewind/site-chrome.mjs';
const ED = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const HUB = path.join(ED, 'hub'), GOAT = path.join(ED, 'goat');
const mode = process.argv[2];
if (!['--preview', '--live', '--live-buy'].includes(mode)) { console.error('Use --preview, --live or --live-buy'); process.exit(1); }
const PREVIEW = mode === '--preview';
const files = (root, skip) => execFileSync('git', ['ls-files', '-co', '--exclude-standard'], { cwd: root, encoding: 'utf8' })
  .split('\n').filter(f => f && fs.existsSync(path.join(root, f)) && !skip.some(s => s.endsWith('/') ? f.startsWith(s) : f === s || f.startsWith(s)));
const FORMATS = [
  { dir: 'edison', root: ED, skip: ['hub/', 'redirect/', 'preview/', 'site-preview/', 'goat/', 'docs/', 'build/', 'design/', 'CNAME', 'README.md', 'LICENSE', 'robots.txt', 'ideas.md', '.gitignore'] },
  { dir: 'goat', root: GOAT, skip: ['preview/', 'build/', 'research/', 'NOTE-', 'CNAME', 'README.md', 'LICENSE', 'robots.txt', '.gitignore'] },
];
const badge = '<a href="https://learnretro.com/" title="This is the preview site. Open the live site." style="position:fixed;right:12px;bottom:12px;z-index:9999;background:#c2410c;color:#fff;font:700 12px/1 Verdana,sans-serif;letter-spacing:.06em;text-transform:uppercase;padding:7px 10px;border-radius:6px;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25)">Preview</a>';
// The "Rewind" look (Zack, 2026-11-29, live the same day): build/rewind/ is added to every Edison and Goat page and
// copied to the site's root. The hub's index.html carries the same two tags itself. The blog keeps the older look.
const rewind = '<link rel="stylesheet" href="/rewind.css?v=20">\n<script src="/rewind.js?v=9"></script>\n</head>';
const addRewind = s => s.includes('/rewind.js') ? s : s.replace('</head>', () => rewind);
// The preview's password screen (Zack, 2026-11-29): build/preview-gate/gate.js, copied to /preview-gate.js and loaded
// first in every preview page. Live builds never get it. The build stops if the password's hash isn't set.
const GATE_SRC = path.join(ED, 'build/preview-gate/gate.js');
if (PREVIEW && !/var HASH = '[0-9a-f]{64}';/.test(fs.readFileSync(GATE_SRC, 'utf8'))) {
  console.error('The preview password hash is not set in build/preview-gate/gate.js. Not building the preview.'); process.exit(1);
}
const gateTag = '<script src="/preview-gate.js?v=3"></script>';
// Build & buy (live since 2026-12-11, Zack: "yes push it live, separate carts"): the menu, footer column and the
// marketplace link in Edison's and Goat's Decks menu are added here, and build/buy-site/ (the /buy/ pages, written by
// build/build_market.mjs) is copied in below, for the preview and the live site alike.
const buyHTML = s => addBuy(s).replace(/(<a href="buy\/" role="menuitem">Build &amp; buy<\/a>)(?![\s\S]{0,40}buy\/cards)/g, '$1\n    <a href="/buy/cards/" role="menuitem">Card marketplace</a>');
const previewHTML0 = (s, rw) => (rw ? addRewind(s) : s).replace(/<meta name="robots"[^>]*>\n?/g, '').replace('<head>', '<head>\n<meta name="robots" content="noindex, nofollow">\n' + gateTag).replace(/<body([^>]*)>/, m => m + '\n' + badge);
const previewHTML = (s, rw) => buyHTML(previewHTML0(s, rw));
function copyTree(root, list, outDir, rw) {
  let html = 0;
  for (const f of list) {
    const src = path.join(root, f), dst = path.join(outDir, f);
    fs.mkdirSync(path.dirname(dst), { recursive: true });
    if (PREVIEW && f.endsWith('.html')) { fs.writeFileSync(dst, previewHTML(fs.readFileSync(src, 'utf8'), !/^(blog|privacy)\//.test(f))); html++; }
    else if (rw && f.endsWith('.html')) fs.writeFileSync(dst, buyHTML(addRewind(fs.readFileSync(src, 'utf8'))));
    else fs.copyFileSync(src, dst);
  }
  return html;
}
const clean = dir => { fs.mkdirSync(dir, { recursive: true }); for (const e of fs.readdirSync(dir)) if (e !== '.git') fs.rmSync(path.join(dir, e), { recursive: true, force: true }); };

// --live-buy: only rebuild hub/buy/ from build/buy-site/ (the daily price refresh, build/price-refresh.sh).
if (mode === '--live-buy') {
  const src = path.join(ED, 'build/buy-site'), dst = path.join(HUB, 'buy');
  fs.rmSync(dst, { recursive: true, force: true }); copyTree(src, files(src, []), dst, true);
  console.log('Rebuilt hub/buy/ from build/buy-site/.'); process.exit(0);
}
let OUT;
if (PREVIEW) {
  OUT = path.join(ED, 'site-preview'); clean(OUT);
  copyTree(HUB, files(HUB, ['tools/', 'README.md', 'CNAME', 'robots.txt', 'Icon', '.gitignore', 'edison/', 'goat/']), OUT);
} else {
  OUT = HUB;
  for (const f of FORMATS) fs.rmSync(path.join(HUB, f.dir), { recursive: true, force: true });
}
for (const f of ['rewind.css', 'rewind.js']) fs.copyFileSync(path.join(ED, 'build/rewind', f), path.join(OUT, f));
// Site publishes never ship the game (Zack, 2026-11-30: "our visual web updates should be pushed independently from the
// game"). The duel engine, the computer and the card scripts are copied from what is live now (the hub repo's last
// commit), not from this folder; the game's own release ships them, with LR_WITH_GAME=1.
const WITH_GAME = process.env.LR_WITH_GAME === '1';
const GAME = { edison: f => f === 'js/engine.js' || f === 'js/ai.js' || f.startsWith('js/cards/') };
function liveGame(dir, isGame) {
  const names = execFileSync('git', ['ls-tree', '-r', '--name-only', 'HEAD', '--', dir + '/js'], { cwd: HUB, encoding: 'utf8' })
    .split('\n').filter(Boolean).map(n => n.slice(dir.length + 1)).filter(isGame);
  return names.map(n => [n, execFileSync('git', ['show', `HEAD:${dir}/${n}`], { cwd: HUB, maxBuffer: 64 << 20 })]);
}
const counts = [];
for (const f of FORMATS) {
  let list = files(f.root, f.skip);
  const isGame = GAME[f.dir];
  const keep = isGame && !WITH_GAME ? liveGame(f.dir, isGame) : null;
  if (keep) {
    const here = list.filter(isGame), live = new Set(keep.map(k => k[0]));
    list = list.filter(x => !isGame(x));
    const notLive = here.filter(x => !live.has(x));
    if (notLive.length) console.warn(`Game files in ${f.dir} that aren't live yet stay out of this publish: ${notLive.join(', ')}`);
  }
  copyTree(f.root, list, path.join(OUT, f.dir), true);
  // The pre-rendered home page (build/prerender.mjs writes it to build/home.html) replaces the bare shell as index.html.
  const home = path.join(f.root, 'build/home.html');
  if (fs.existsSync(home)) { const h = fs.readFileSync(home, 'utf8'); fs.writeFileSync(path.join(OUT, f.dir, 'index.html'), PREVIEW ? previewHTML(h, true) : buyHTML(addRewind(h))); }
  if (keep) for (const [n, buf] of keep) { const d = path.join(OUT, f.dir, n); fs.mkdirSync(path.dirname(d), { recursive: true }); fs.writeFileSync(d, buf); }
  counts.push(`${f.dir}: ${list.length} files${keep ? `, plus ${keep.length} live game files kept as they are` : ''}`);
}
// One 404 for the whole domain: inside a format folder, load that format's app (it routes by address); otherwise
// send the visitor to the hub.
fs.writeFileSync(path.join(OUT, '404.html'), `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex">${PREVIEW ? gateTag : ''}<title>Learn Retro</title>
<script>(function(){var f=location.pathname.split('/')[1];if(${JSON.stringify(FORMATS.map(f => f.dir))}.indexOf(f)>-1){
fetch('/'+f+'/index.html').then(function(r){return r.text()}).then(function(h){document.open();document.write(h);document.close()})
.catch(function(){location.replace('/'+f+'/')})}else location.replace('/')})();</script></head><body></body></html>
`);
const BUYSRC = path.join(ED, 'build/buy-site');
if (fs.existsSync(BUYSRC)) { if (!PREVIEW) fs.rmSync(path.join(OUT, 'buy'), { recursive: true, force: true }); copyTree(BUYSRC, files(BUYSRC, []), path.join(OUT, 'buy'), !PREVIEW); }
if (PREVIEW) {
  fs.writeFileSync(path.join(OUT, 'CNAME'), 'preview.learnretro.com\n');
  fs.writeFileSync(path.join(OUT, 'robots.txt'), 'User-agent: *\nDisallow: /\n');
  fs.copyFileSync(GATE_SRC, path.join(OUT, 'preview-gate.js'));
  for (const s of ['sitemap.xml', 'edison/sitemap.xml', 'goat/sitemap.xml']) fs.rmSync(path.join(OUT, s), { force: true });
  fs.writeFileSync(path.join(OUT, 'README.md'), '# Learn Retro: preview\n\nThe preview copy of https://learnretro.com/ (hub, /edison/, /goat/), at https://preview.learnretro.com/. Built by learn-edison/build/assemble.mjs; not indexed by search engines.\n');
}
console.log(`Assembled ${PREVIEW ? 'the preview in site-preview/' : 'the live site in hub/'}: ${counts.join(', ')}.`);
