// The shared site footer and the hub header (Zack, 2026-11-30: picked footer 1 "Columns" for the hub, blog, Edison and
// Goat, and header A "Follow bar" for the hub home page with the Community dropdown added; Discord shows "Coming soon").
// One source for every site. `node build/rewind/site-chrome.mjs` writes the footer into index.html (Edison),
// goat/index.html and hub/index.html, the header into hub/index.html, and hub/tools/footer.html for the blog builder.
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
// Discord: no link until the server opens. Give it a url here and drop `soon` to switch it on everywhere.
export const DISCORD = { key: 'dc', name: 'Discord', handle: 'Coming soon', url: null, soon: true };

const ICON = {
  yt: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="currentColor"/><path d="M10 8.8v6.4l5.6-3.2z" fill="var(--lri-bg,#120d0b)"/></svg>',
  ig: '<svg class="lri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
  tt: '<svg class="lri" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M14 3.5v11a3.6 3.6 0 1 1-3.6-3.6"/><path d="M14 3.5c.4 2.6 2.1 4.2 4.6 4.4"/></svg>',
  fb: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M13.2 21.8v-7.2h2.3l.4-2.7h-2.7v-1.7c0-.8.3-1.3 1.4-1.3H16V6.5a17 17 0 0 0-2.1-.1c-2.1 0-3.4 1.2-3.4 3.5v2h-2.3v2.7h2.3v7.2z" fill="var(--lri-bg,#120d0b)"/></svg>',
  x: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.3L5.3 21H2.2l7.3-8.3L2 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z" fill="currentColor"/></svg>',
  dc: '<svg class="lri" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 6.2c1.4-.6 2.9-1 4.5-1s3.1.4 4.5 1c1.9 2.8 2.8 5.8 2.6 9.2-1.4 1.1-2.9 1.9-4.6 2.4l-1-1.6c.6-.2 1.2-.5 1.7-.8-2.1.9-4.3.9-6.4 0 .5.3 1.1.6 1.7.8l-1 1.6c-1.7-.5-3.2-1.3-4.6-2.4-.2-3.4.7-6.4 2.6-9.2z" fill="currentColor"/><circle cx="9.4" cy="12.2" r="1.4" fill="var(--lri-bg,#120d0b)"/><circle cx="14.6" cy="12.2" r="1.4" fill="var(--lri-bg,#120d0b)"/></svg>',
};
export const icon = k => ICON[k];
const ext = s => `href="${s.url}" target="_blank" rel="noopener" aria-label="Learn Retro on ${s.name}"`;
const soon = '<span class="lrsoon">Coming soon</span>';
const discordItem = (inner) => `<span class="lrdc" aria-disabled="true" title="Discord: coming soon">${inner}</span>`;
const logo = (href = '/') => `<a class="lrlogo" href="${href}" aria-label="Learn Retro home"><img src="/img/icon-t3-512.png" alt="" width="30" height="30"><span>LEARN<em>RETRO</em></span></a>`;

const LEGAL = '<p>The literal and graphical information presented on this site about Yu-Gi-Oh!, including Card images, Attribute, Level, Rank, Type Symbols, is copyright 4K Media Inc, a subsidiary of Konami Digital Entertainment (KDE), Inc.</p>\n  <p>This website is not produced by, endorsed by, supported by, or affiliated with 4k Media, Studio Dice, or KDE.</p>';

export function footer(site) {
  const pill = site === 'edison' ? '<span class="lrpill lrpill-edison">Edison</span>' : site === 'goat' ? '<span class="lrpill lrpill-goat">Goat</span>' : '';
  const learn = site === 'goat'
    ? [['/goat/course/', 'Goat course'], ['/edison/', 'Edison course'], ['/blog/', 'Blog']]
    : site === 'edison'
      ? [['/edison/course/', 'Edison course'], ['/goat/', 'Goat course'], ['/blog/', 'Blog']]
      : [['/goat/', 'Goat course'], ['/edison/', 'Edison course'], ['/blog/', 'Blog']];
  const play = site === 'hub'
    ? [['https://play.learnretro.com/', 'Duel the computer'], ['/edison/simulator/', 'Edison practice board'], ['/goat/simulator/', 'Goat practice board']]
    : [['https://play.learnretro.com/', 'Duel the computer'], [`/${site}/simulator/`, 'Practice board']];
  return `<footer class="lrfoot lrfoot-${site}"><div class="lrstripes"></div>
<div class="lrf-cols lrw">
  <div class="lrf-brand"><div class="lrf-logo">${logo('/')}${pill}</div><p>Free courses for retro Yu-Gi-Oh! formats, from your first duel to a tournament deck.</p></div>
  <nav class="lrf-col" aria-label="Learn"><h2>Learn</h2>${learn.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <nav class="lrf-col" aria-label="Play"><h2>Play</h2>${play.map(([h, t]) => `<a href="${h}">${t}</a>`).join('')}</nav>
  <nav class="lrf-col lrf-follow" aria-label="Follow Learn Retro"><h2>Follow</h2><div class="lrf-soc">${SOCIALS.map(s => `<a ${ext(s)}>${ICON[s.key]}<span>${s.name}</span></a>`).join('')}${discordItem(`${ICON.dc}<span class="lrdc-name">Discord</span>${soon}`)}</div></nav>
</div>
<div class="lrf-base"><div class="lrw">
  <p class="lrf-links"><a href="/privacy/">Privacy</a><a class="lr-cookie-link" href="/privacy/#cookie-settings">Cookie settings</a><span>Free, fan-made, no ads.</span></p>
  ${LEGAL}
</div></div>
</footer>`;
}

const chev = '<span class="lrchev" aria-hidden="true"></span>';
export function hubHeader() {
  const community = SOCIALS.map(s => `<a ${ext(s)}><span class="lrm-ic">${ICON[s.key]}</span><span><b>${s.name}</b><small>${s.handle}</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a>`).join('')
    + discordItem(`<span class="lrm-ic">${ICON.dc}</span><span><b>Discord</b><small>Coming soon</small></span>`);
  const formats = '<a href="/goat/"><span><b>Goat</b><small>April 2005 · Original Yu-Gi-Oh!</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a><a href="/edison/"><span><b>Edison</b><small>April 2010 · Synchro Origins</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a>';
  return `<header class="lrhead">
<div class="lrh-bar"><div class="lrw lrh-barin"><span class="lrh-t">Follow</span>${SOCIALS.map(s => `<a ${ext(s)}>${ICON[s.key]}<span>${s.name}</span></a>`).join('')}${discordItem(`${ICON.dc}<span class="lrdc-name">Discord</span>${soon}`)}<span class="lrh-sp"></span><a class="lrh-new" href="/blog/" hidden>New on the blog: <b></b></a></div></div>
<div class="lrstripes"></div>
<div class="lrh-main"><div class="lrw lrh-mainin">${logo('/')}
<nav class="lrh-keys" aria-label="Main">
  <div class="lrdd"><button type="button" class="lrkey" aria-expanded="false" aria-controls="lrm-formats">Formats${chev}</button><div class="lrmenu" id="lrm-formats" hidden><div class="lrm-hd">Formats</div>${formats}</div></div>
  <a class="lrkey" href="/blog/">Blog</a>
  <div class="lrdd"><button type="button" class="lrkey" aria-expanded="false" aria-controls="lrm-community">Community${chev}</button><div class="lrmenu" id="lrm-community" hidden><div class="lrm-hd">Follow Learn Retro</div>${community}</div></div>
  <a class="lrkey lrkey-pri" href="https://play.learnretro.com/">Play</a>
  <div class="lrdd lrdd-phone"><button type="button" class="lrkey lrkey-icon" aria-expanded="false" aria-controls="lrm-phone" aria-label="Menu"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg></button><div class="lrmenu lrmenu-phone" id="lrm-phone" hidden><div class="lrm-hd">Formats</div>${formats}<a href="/blog/"><span><b>Blog</b><small>News and guides</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a><div class="lrm-hd">Follow Learn Retro</div>${community}</div></div>
</nav></div></div>
</header>`;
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
  put('index.html', FOOT, footer('edison'), 'footer');
  put('goat/index.html', FOOT, footer('goat'), 'footer');
  put('hub/index.html', FOOT, footer('hub'), 'footer');
  put('hub/index.html', /<header[\s\S]*?<\/header>/, hubHeader(), 'header');
  fs.writeFileSync(path.join(ROOT, 'hub/tools/footer.html'), footer('hub') + '\n'); console.log('hub/tools/footer.html');
}
