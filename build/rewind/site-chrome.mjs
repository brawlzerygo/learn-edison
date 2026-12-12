// The shared site footer and the hub header (Zack, 2026-11-30: picked footer 1 "Columns" for the hub, blog, Edison and
// Goat, and header A "Follow bar" for the hub home page with the Community dropdown added; Discord shows "Coming soon").
// Roadmap link (Zack, 2026-11-30): first item in the Community menu ("put it in the community dropdown"; it had felt out of
// place as its own header key) and the footer's Play column. Blog left the header keys; it stays in the phone menu and footer.
// One source for every site. `node build/rewind/site-chrome.mjs` writes the footer into index.html (Edison),
// goat/index.html and hub/index.html, the header into hub/index.html, and hub/tools/footer.html and hub/tools/header.html
// for the blog builder and the roadmap page (the shared header is the same on the hub, blog, privacy and roadmap pages).
// Styles live in build/rewind/rewind.css (.lrfoot, .lrhead); the menus' behavior in build/rewind/rewind.js.
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

export const SOCIALS = [
  { key: 'yt', name: 'YouTube', handle: '@LearnRetro', url: 'https://www.youtube.com/@LearnRetro' },
  { key: 'ig', name: 'Instagram', handle: '@LearnRetroYGO', url: 'https://www.instagram.com/learnretroygo/' },
  { key: 'tt', name: 'TikTok', handle: '@LearnRetro', url: 'https://www.tiktok.com/@learnretro' },
  { key: 'fb', name: 'Facebook', handle: '/LearnRetro', url: 'https://www.facebook.com/LearnRetro' },
  { key: 'x', name: 'X', handle: '@LearnRetro', url: 'https://x.com/LearnRetro' },
];
// Instagram, TikTok and Discord use the brands' official marks (Simple Icons, CC0), the same as the game (Zack, 2026-11-30:
// "we need to use the actual discord icon").
// Discord: live since 2026-12-03 (Zack: "let's go ahead and launch our Discord"): the permanent invite (never expires, lands
// in #welcome). Set url to null and soon to true to show "Coming soon" again.
export const DISCORD = { key: 'dc', name: 'Discord', handle: 'Join the server', url: 'https://discord.gg/tftPbNRSFX', soon: false };

const ICON = {
  yt: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="currentColor"/><path d="M10 8.8v6.4l5.6-3.2z" fill="var(--lri-bg,#120d0b)"/></svg>',
  ig: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.0301.084c-1.2768.0602-2.1487.264-2.911.5634-.7888.3075-1.4575.72-2.1228 1.3877-.6652.6677-1.075 1.3368-1.3802 2.127-.2954.7638-.4956 1.6365-.552 2.914-.0564 1.2775-.0689 1.6882-.0626 4.947.0062 3.2586.0206 3.6671.0825 4.9473.061 1.2765.264 2.1482.5635 2.9107.308.7889.72 1.4573 1.388 2.1228.6679.6655 1.3365 1.0743 2.1285 1.38.7632.295 1.6361.4961 2.9134.552 1.2773.056 1.6884.069 4.9462.0627 3.2578-.0062 3.668-.0207 4.9478-.0814 1.28-.0607 2.147-.2652 2.9098-.5633.7889-.3086 1.4578-.72 2.1228-1.3881.665-.6682 1.0745-1.3378 1.3795-2.1284.2957-.7632.4966-1.636.552-2.9124.056-1.2809.0692-1.6898.063-4.948-.0063-3.2583-.021-3.6668-.0817-4.9465-.0607-1.2797-.264-2.1487-.5633-2.9117-.3084-.7889-.72-1.4568-1.3876-2.1228C21.2982 1.33 20.628.9208 19.8378.6165 19.074.321 18.2017.1197 16.9244.0645 15.6471.0093 15.236-.005 11.977.0014 8.718.0076 8.31.0215 7.0301.0839m.1402 21.6932c-1.17-.0509-1.8053-.2453-2.2287-.408-.5606-.216-.96-.4771-1.3819-.895-.422-.4178-.6811-.8186-.9-1.378-.1644-.4234-.3624-1.058-.4171-2.228-.0595-1.2645-.072-1.6442-.079-4.848-.007-3.2037.0053-3.583.0607-4.848.05-1.169.2456-1.805.408-2.2282.216-.5613.4762-.96.895-1.3816.4188-.4217.8184-.6814 1.3783-.9003.423-.1651 1.0575-.3614 2.227-.4171 1.2655-.06 1.6447-.072 4.848-.079 3.2033-.007 3.5835.005 4.8495.0608 1.169.0508 1.8053.2445 2.228.408.5608.216.96.4754 1.3816.895.4217.4194.6816.8176.9005 1.3787.1653.4217.3617 1.056.4169 2.2263.0602 1.2655.0739 1.645.0796 4.848.0058 3.203-.0055 3.5834-.061 4.848-.051 1.17-.245 1.8055-.408 2.2294-.216.5604-.4763.96-.8954 1.3814-.419.4215-.8181.6811-1.3783.9-.4224.1649-1.0577.3617-2.2262.4174-1.2656.0595-1.6448.072-4.8493.079-3.2045.007-3.5825-.006-4.848-.0608M16.953 5.5864A1.44 1.44 0 1 0 18.39 4.144a1.44 1.44 0 0 0-1.437 1.4424M5.8385 12.012c.0067 3.4032 2.7706 6.1557 6.173 6.1493 3.4026-.0065 6.157-2.7701 6.1506-6.1733-.0065-3.4032-2.771-6.1565-6.174-6.1498-3.403.0067-6.156 2.771-6.1496 6.1738M8 12.0077a4 4 0 1 1 4.008 3.9921A3.9996 3.9996 0 0 1 8 12.0077" fill="currentColor" stroke="none"/></svg>',
  tt: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" fill="currentColor" stroke="none"/></svg>',
  fb: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M13.2 21.8v-7.2h2.3l.4-2.7h-2.7v-1.7c0-.8.3-1.3 1.4-1.3H16V6.5a17 17 0 0 0-2.1-.1c-2.1 0-3.4 1.2-3.4 3.5v2h-2.3v2.7h2.3v7.2z" fill="var(--lri-bg,#120d0b)"/></svg>',
  x: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" fill="currentColor"/></svg>',
  dc: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><path d="M20.317 4.3698a19.7913 19.7913 0 00-4.8851-1.5152.0741.0741 0 00-.0785.0371c-.211.3753-.4447.8648-.6083 1.2495-1.8447-.2762-3.68-.2762-5.4868 0-.1636-.3933-.4058-.8742-.6177-1.2495a.077.077 0 00-.0785-.037 19.7363 19.7363 0 00-4.8852 1.515.0699.0699 0 00-.0321.0277C.5334 9.0458-.319 13.5799.0992 18.0578a.0824.0824 0 00.0312.0561c2.0528 1.5076 4.0413 2.4228 5.9929 3.0294a.0777.0777 0 00.0842-.0276c.4616-.6304.8731-1.2952 1.226-1.9942a.076.076 0 00-.0416-.1057c-.6528-.2476-1.2743-.5495-1.8722-.8923a.077.077 0 01-.0076-.1277c.1258-.0943.2517-.1923.3718-.2914a.0743.0743 0 01.0776-.0105c3.9278 1.7933 8.18 1.7933 12.0614 0a.0739.0739 0 01.0785.0095c.1202.099.246.1981.3728.2924a.077.077 0 01-.0066.1276 12.2986 12.2986 0 01-1.873.8914.0766.0766 0 00-.0407.1067c.3604.698.7719 1.3628 1.225 1.9932a.076.076 0 00.0842.0286c1.961-.6067 3.9495-1.5219 6.0023-3.0294a.077.077 0 00.0313-.0552c.5004-5.177-.8382-9.6739-3.5485-13.6604a.061.061 0 00-.0312-.0286zM8.02 15.3312c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9555-2.4189 2.157-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.9555 2.4189-2.1569 2.4189zm7.9748 0c-1.1825 0-2.1569-1.0857-2.1569-2.419 0-1.3332.9554-2.4189 2.1569-2.4189 1.2108 0 2.1757 1.0952 2.1568 2.419 0 1.3332-.946 2.4189-2.1568 2.4189Z" fill="currentColor" stroke="none"/></svg>',
};
export const icon = k => ICON[k];
const ext = s => `href="${s.url}" target="_blank" rel="noopener" aria-label="Learn Retro on ${s.name}"`;
const soon = '<span class="lrsoon">Coming soon</span>';
const discordItem = (inner) => DISCORD.url && !DISCORD.soon ? `<a ${ext(DISCORD)}>${inner}</a>` : `<span class="lrdc" aria-disabled="true" title="Discord: coming soon">${inner}</span>`;
const dcSoon = () => DISCORD.soon ? soon : '';
const logo = (href = '/') => `<a class="lrlogo" href="${href}" aria-label="Learn Retro home"><img src="/img/icon-t4-512.png" alt="" width="30" height="30"><span>LEARN<em>RETRO</em></span></a>`;

const LEGAL = '<p>The literal and graphical information presented on this site about Yu-Gi-Oh!, including Card images, Attribute, Level, Rank, Type Symbols, is copyright 4K Media Inc, a subsidiary of Konami Digital Entertainment (KDE), Inc.</p>\n  <p>This website is not produced by, endorsed by, supported by, or affiliated with 4k Media, Studio Dice, or KDE.</p>';

export function footer(site) {
  const pill = site === 'edison' ? '<span class="lrpill lrpill-edison">Edison</span>' : site === 'goat' ? '<span class="lrpill lrpill-goat">Goat</span>' : '';
  const learn = site === 'goat'
    ? [['/goat/course/', 'Goat course'], ['/edison/', 'Edison course'], ['/blog/', 'Blog']]
    : site === 'edison'
      ? [['/edison/course/', 'Edison course'], ['/goat/', 'Goat course'], ['/blog/', 'Blog']]
      : [['/goat/', 'Goat course'], ['/edison/', 'Edison course'], ['/blog/', 'Blog']];
  const play = site === 'hub'
    ? [['https://play.learnretro.com/', 'Duel the computer'], ['/edison/simulator/', 'Edison practice board'], ['/goat/simulator/', 'Goat practice board'], ['/roadmap/', 'Roadmap']]
    : [['https://play.learnretro.com/', 'Duel the computer'], [`/${site}/simulator/`, 'Practice board'], ['/roadmap/', 'Roadmap']];
  return `<footer class="lrfoot lrfoot-${site}"><div class="lrstripes"></div>
<div class="lrf-cols lrw">
  <div class="lrf-brand"><div class="lrf-logo">${logo('/')}${pill}</div><p>Free courses for retro Yu-Gi-Oh! formats, from your first duel to a tournament deck.</p></div>
  <nav class="lrf-col" aria-label="Learn"><h2>Learn</h2>${learn.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <nav class="lrf-col" aria-label="Play"><h2>Play</h2>${play.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <nav class="lrf-col lrf-follow" aria-label="Follow Learn Retro"><h2>Follow</h2><div class="lrf-soc">${SOCIALS.map(s => `<a ${ext(s)}>${ICON[s.key]}<span>${s.name}</span></a>`).join('')}${discordItem(`${ICON.dc}<span>Discord</span>${dcSoon()}`)}</div></nav>
</div>
<div class="lrf-base"><div class="lrw">
  <p class="lrf-about">Learn Retro is a free, fan-made resource for learning and playing retro Yu-Gi-Oh! formats like Goat and Edison.</p>
  ${LEGAL}
  <p class="lrf-links"><a href="/privacy/">Privacy</a><a href="/terms/">Terms</a><a class="lr-cookie-link" href="/privacy/#cookie-settings">Cookie settings</a></p>
</div></div>
</footer>`;
}

const chev = '<span class="lrchev" aria-hidden="true"></span>';
export function hubHeader() {
  const roadmap = '<a href="/roadmap/" class="lrm-roadmap"><span class="lrm-ic"><svg class="lri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 21V4"/><path d="M4 4h12l-2 4 2 4H4"/></svg></span><span><b>Roadmap</b><small>Vote on what\'s next</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a>';
  const community = SOCIALS.map(s => `<a ${ext(s)}><span class="lrm-ic">${ICON[s.key]}</span><span><b>${s.name}</b><small>${s.handle}</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a>`).join('')
    + discordItem(`<span class="lrm-ic">${ICON.dc}</span><span><b>Discord</b><small>${DISCORD.handle}</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span>`);
  const formats = '<a href="/goat/"><span><b>Goat</b><small>April 2005 · Original Yu-Gi-Oh!</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a><a href="/edison/"><span><b>Edison</b><small>April 2010 · Synchro Origins</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a>';
  return `<header class="lrhead">
<div class="lrh-bar"><div class="lrw lrh-barin"><span class="lrh-t">Follow</span>${SOCIALS.map(s => `<a ${ext(s)}>${ICON[s.key]}<span>${s.name}</span></a>`).join('')}${discordItem(`${ICON.dc}<span>Discord</span>${dcSoon()}`)}<span class="lrh-sp"></span><a class="lrh-new" href="/blog/" hidden>New on the blog: <b></b></a></div></div>
<div class="lrstripes"></div>
<div class="lrh-main"><div class="lrw lrh-mainin">${logo('/')}
<nav class="lrh-keys" aria-label="Main">
  <div class="lrdd"><button type="button" class="lrkey" aria-expanded="false" aria-controls="lrm-formats">Formats${chev}</button><div class="lrmenu" id="lrm-formats" hidden><div class="lrm-hd">Formats</div>${formats}</div></div>
  <div class="lrdd"><button type="button" class="lrkey" aria-expanded="false" aria-controls="lrm-community">Community${chev}</button><div class="lrmenu" id="lrm-community" hidden>${roadmap}<div class="lrm-hd">Follow Learn Retro</div>${community}</div></div>
  <a class="lrkey lrkey-pri" href="https://play.learnretro.com/">Play</a>
  <div class="lrdd lrdd-phone"><button type="button" class="lrkey lrkey-icon" aria-expanded="false" aria-controls="lrm-phone" aria-label="Menu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="lrmenu lrmenu-phone" id="lrm-phone" hidden><div class="lrm-hd">Formats</div>${formats}<a href="/blog/"><span><b>Blog</b><small>News and guides</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a><div class="lrm-hd">Community</div>${roadmap}<div class="lrm-hd">Follow Learn Retro</div>${community}</div></div>
</nav></div></div>
</header>`;
}

// ---- Buy (Zack, 2026-12-02: "a drop down at the top", footer "learn, play, buy, follow", the Buy page first) ----
// Live since 2026-12-11 (Zack: "yes push it live, separate carts"): the footer and header this script writes carry them,
// and build/assemble.mjs adds them to every page it builds (preview and live).
export const BUY = [
  ['/buy/', 'Buy decks and cards', 'Goat and Edison, at TCGplayer prices'],
  ['/edison/buy/', 'Build &amp; buy an Edison deck', 'Any 2010 deck, in one click'],
  ['/goat/buy/', 'Build &amp; buy a Goat deck', 'Any 2005 deck, in one click'],
  ['/buy/cards/', 'Card marketplace', 'Single cards and staples'],
];
const BUYFOOT = ['Decks and cards', 'Edison decks', 'Goat decks', 'Card marketplace'];
const buyLinks = () => BUY.map(([h, t, sub]) => `<a href="${h}"><span><b>${t}</b><small>${sub}</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a>`).join('');
export function addBuy(html) {
  let s = html;
  const col = `<nav class="lrf-col lrf-buy" aria-label="Build and buy"><h2>Build &amp; buy</h2>${BUY.map(([h], i) => `<a href="${h}">${BUYFOOT[i]}</a>`).join('')}</nav>`;
  if (!s.includes('lrf-buy')) s = s.replace('<nav class="lrf-col lrf-follow"', () => col + '<nav class="lrf-col lrf-follow"');
  if (!s.includes('lrm-buy')) {
    s = s.replace('<a class="lrkey lrkey-pri" href="https://play.learnretro.com/">Play</a>', m => `<div class="lrdd"><button type="button" class="lrkey" aria-expanded="false" aria-controls="lrm-buy">Build &amp; buy${chev}</button><div class="lrmenu" id="lrm-buy" hidden><div class="lrm-hd">Build &amp; buy</div>${buyLinks()}</div></div>\n  ` + m);
    s = s.replace(/(<div class="lrmenu lrmenu-phone" id="lrm-phone" hidden>[\s\S]*?)<div class="lrm-hd">Community<\/div>/, (m, a) => a + `<div class="lrm-hd">Build &amp; buy</div>${buyLinks()}<div class="lrm-hd">Community</div>`);
  }
  return s;
}

// ---- write them into the pages ----
function put(file, re, html, label) {
  const p = path.join(ROOT, file); const s = fs.readFileSync(p, 'utf8');
  const out = s.replace(re, () => html);
  if (out === s && !s.includes(html)) throw new Error(`${file}: no ${label} found to replace`);
  fs.writeFileSync(p, out); console.log(`${file}: ${label}`);
}
if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const FOOT = /<footer[\s\S]*?<\/footer>/;
  put('index.html', FOOT, addBuy(footer('edison')), 'footer');
  put('goat/index.html', FOOT, addBuy(footer('goat')), 'footer');
  put('hub/index.html', FOOT, addBuy(footer('hub')), 'footer');
  put('hub/index.html', /<header[\s\S]*?<\/header>/, addBuy(hubHeader()), 'header');
  // Edison and Goat carry the same main header, with their own section bar (header.top) under it (Zack, 2026-12-08:
  // "implement a consistent header across all pages... just have the goat/edison dropdowns added on their pages").
  for (const f of ['index.html', 'goat/index.html']) {
    const p = path.join(ROOT, f); let s = fs.readFileSync(p, 'utf8');
    s = s.replace(/<header class="lrhead">[\s\S]*?<\/header>\n?/, '');
    s = s.replace('<header class="top">', () => addBuy(hubHeader()) + '\n<header class="top">');
    fs.writeFileSync(p, s); console.log(`${f}: main header`);
  }
  fs.writeFileSync(path.join(ROOT, 'hub/tools/footer.html'), addBuy(footer('hub')) + '\n'); console.log('hub/tools/footer.html');
  fs.writeFileSync(path.join(ROOT, 'hub/tools/header.html'), addBuy(hubHeader()) + '\n'); console.log('hub/tools/header.html');
}
