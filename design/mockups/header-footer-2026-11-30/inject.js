// Mockup injector (2026-11-30): swaps the real page's header (hub only) and footer for one of the mockup options.
// Run in the page with window.MOCK = {h: 'A'|'B'|'C'|null, f: '1'|'2'|'3'|null}. Screenshot use only.
(function () {
  var M = window.MOCK || {};
  var site = /^\/edison\//.test(location.pathname) ? 'edison' : /^\/goat\//.test(location.pathname) ? 'goat' : 'hub';
  var ACC = { hub: '#ff5b1f', edison: '#ff7a3d', goat: '#5fc98a' }[site];
  var css = `
#mk *{box-sizing:border-box}
.mk{--panel:#221b16;--line:#4a3c31;--cream:#f3ead9;--muted:#a89c8d;--or:#ff5b1f;--key:#e8561c;--keysh:#7c2a08;--amb:#f59e0b;--acc:${ACC};font-family:"Space Grotesk",Verdana,sans-serif;color:#f3ead9;-webkit-font-smoothing:antialiased}
.mk a{color:inherit;text-decoration:none}
.mk,.mk *{font-family:"Space Grotesk",Verdana,sans-serif}
.mk .logo,.mk .logo b{color:#f3ead9!important;font-weight:700!important}
.mk .logo{font-size:24px!important}.mk .logo img{width:1.02em!important;height:1.02em!important;max-width:none!important}
@media (max-width:700px){.mk .logo{font-size:22px!important}}
.mk .logo em{color:#ff5b1f!important}
.mk .w{max-width:1240px;margin:0 auto;padding:0 24px}
.mk .stripes{height:9px;background:linear-gradient(#ff5b1f 0 3px,transparent 3px 6px,#f59e0b 6px 9px)}
.mk .logo{display:inline-flex;align-items:center;gap:.26em;font-weight:700;font-size:24px;letter-spacing:.01em;white-space:nowrap;line-height:1}
.mk .logo img{width:1.02em;height:1.02em}
.mk .logo em{font-style:normal;color:#ff5b1f}
.mk .key,.mk .key *{font-family:"Space Mono",monospace}
.mk .key{display:inline-flex;align-items:center;gap:7px;min-height:42px;padding:0 15px;border-radius:7px;border:1px solid var(--line);background:var(--panel);color:var(--cream);font:700 12px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;box-shadow:0 4px 0 #0b0807;white-space:nowrap}
.mk .key.pri{background:var(--key);border-color:var(--key);color:#fff;box-shadow:0 4px 0 var(--keysh)}
.mk .chev{width:8px;height:8px;border-right:2px solid currentColor;border-bottom:2px solid currentColor;transform:rotate(45deg) translateY(-3px);margin-left:2px}
.mk .ibtn{width:44px;height:44px;display:inline-grid;place-items:center;border-radius:7px;border:1px solid var(--line);background:var(--panel);box-shadow:0 4px 0 #0b0807;flex:none;color:var(--cream)}
.mk .ibtn svg{width:20px;height:20px}
.mk .soon,.mk .fbot,.mk .fbot *,.mk h4,.mk .t,.mk .hd,.mk .menu small,.mk .lead,.mk .fpill,.hB .rail a{font-family:"Space Mono",monospace!important}
.mk .soon{font:700 9px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:#f59e0b;background:#3a2a12;border:1px solid #6b4b15;border-radius:4px;padding:2px 5px;margin-left:6px}
.mk .dim{opacity:.55}
.mk svg.i{width:18px;height:18px;flex:none}
.mk .nav{display:flex;gap:10px;margin-left:auto;align-items:center}
.mk .ph{display:none}
/* header A */
.hA .fb{background:#0e0a08;border-bottom:1px solid #2a211b}
.hA .fbin{display:flex;align-items:center;gap:2px;height:40px}
.hA .fbin .t{font:700 10.5px "Space Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#f59e0b;margin-right:10px}
.hA .fbin a{display:inline-flex;align-items:center;gap:6px;padding:0 10px;height:40px;color:var(--muted);font-size:13px;font-weight:500}
.hA .fbin .sp{flex:1}
.hA .fbin .new{font-size:12.5px;color:var(--muted)} .hA .fbin .new b{color:var(--cream);font-weight:500}
.mk .main{background:#17120f;display:flex;align-items:center;gap:12px;padding-top:16px;padding-bottom:18px}
/* header B */
.hB .rail{background:#1d1612;border-bottom:1px solid #2a211b}
.hB .rail .w{display:flex;overflow-x:auto;scrollbar-width:none;padding:0 14px}
.hB .rail a{display:inline-flex;align-items:center;gap:7px;height:46px;padding:0 14px;font:700 11.5px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;color:var(--muted);border-bottom:3px solid transparent;white-space:nowrap}
.hB .rail a.on{color:var(--cream);border-bottom-color:#ff5b1f}
.hB .rail .lead{color:#f59e0b}
/* header C */
.hC{position:relative;z-index:60}
.hC .key.open{border-color:#ff5b1f}
.hC .menu{position:absolute;right:max(24px,calc(50% - 620px + 24px));top:78px;width:380px;background:var(--panel);border:1px solid var(--line);border-radius:10px;overflow:hidden;box-shadow:0 18px 40px #000a}
.hC .menu .hd{padding:13px 16px 9px;font:700 10.5px "Space Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#f59e0b}
.hC .menu a{display:flex;align-items:center;gap:12px;padding:10px 16px;border-top:1px solid #30261f;min-height:56px}
.hC .menu a b{display:block;font-size:15px}
.hC .menu a small{display:block;color:var(--muted);font:12px "Space Mono",monospace}
.hC .menu .ic{width:36px;height:36px;border-radius:8px;background:#17120f;border:1px solid var(--line);display:grid;place-items:center;flex:none}
.hC .menu .ar{margin-left:auto;color:var(--muted)}
.hC .menu .grp{display:none}
/* footers */
.mk.ft{background:#120d0b;margin-top:0}
.mk .legal{font-size:12px;line-height:1.55;color:#8c8072;max-width:920px}
.mk .legal p{margin:0 0 6px}
.mk .flinks{display:flex;flex-wrap:wrap;gap:4px 20px;font-size:14px}
.mk .flinks a{color:var(--muted);min-height:34px;display:inline-flex;align-items:center}
.mk .fbot{display:flex;flex-wrap:wrap;align-items:center;gap:6px 18px;font:12px "Space Mono",monospace;color:var(--muted)}
.mk .fbot a{text-decoration:underline;text-underline-offset:3px}
.mk .fpill{display:inline-flex;align-items:center;margin-left:10px;font:700 11px "Space Mono",monospace;letter-spacing:.12em;text-transform:uppercase;padding:4px 9px;border-radius:5px;border:1px solid var(--acc);color:var(--acc)}
.f1 .cols{display:grid;grid-template-columns:1.4fr 1fr 1fr 1.2fr;gap:28px;padding-top:30px;padding-bottom:24px}
.f1 h4{margin:0 0 10px;font:700 10.5px "Space Mono",monospace;letter-spacing:.16em;text-transform:uppercase;color:#f59e0b}
.f1 .col a{display:flex;align-items:center;gap:9px;color:var(--muted);font-size:14.5px;min-height:34px}
.f1 .tag{color:var(--muted);font-size:14px;margin:12px 0 0;max-width:290px;line-height:1.5}
.f1 .base{border-top:1px solid #2a211b}
.f1 .base .w{padding-top:16px;padding-bottom:24px;display:grid;gap:10px}
.f2 .w{padding-top:24px;padding-bottom:24px}
.f2 .row{display:flex;align-items:center;gap:24px;flex-wrap:wrap;padding-bottom:16px;border-bottom:1px solid #2a211b;margin-bottom:14px}
.f2 .icons{display:flex;gap:8px;margin-left:auto}
.f2 .icons a{width:42px;height:42px;display:grid;place-items:center;border-radius:8px;border:1px solid var(--line);background:var(--panel)}
.f2 .icons a.dim{border-style:dashed}
.f3 .band{border-bottom:1px solid #2a211b}
.f3 .band .w{padding-top:28px;padding-bottom:24px;display:flex;align-items:center;gap:20px;flex-wrap:wrap}
.f3 .band h3{margin:0;font-size:24px;line-height:1.2;font-weight:700}
.f3 .band h3 small{display:block;font:13px "Space Grotesk",Verdana,sans-serif;color:var(--muted);margin-top:5px;font-weight:400}
.f3 .keys{display:flex;flex-wrap:wrap;gap:10px;margin-left:auto}
.f3 .keys .key{min-height:44px;font-size:11.5px}
.f3 .rest .w{padding-top:18px;padding-bottom:24px;display:grid;gap:12px}
.f3 .top2{display:flex;align-items:center;gap:22px;flex-wrap:wrap}
@media (max-width:700px){
 .mk .w{padding-left:14px;padding-right:14px}
 .mk .dk{display:none!important} .mk .ph{display:inline-grid}
 .mk .logo{font-size:22px}
 .hA .fbin{justify-content:space-between;padding:0}
 .hA .fbin .t,.hA .fbin a span,.hA .fbin .sp,.hA .fbin .new{display:none}
 .hA .fbin a{width:46px;justify-content:center;padding:0}
 .mk .main{padding-top:12px;padding-bottom:14px}
 .hB .rail .w{padding:0 4px} .hB .rail a{padding:0 11px}
 .hC .menu{position:static;width:auto;border-radius:0;border-left:0;border-right:0;box-shadow:none}
 .hC .menu .grp{display:flex;gap:8px;padding:12px 14px 14px;border-top:1px solid #30261f}
 .hC .menu .grp .key{flex:1;justify-content:center}
 .f1 .cols{grid-template-columns:1fr 1fr;gap:22px 16px;padding-top:24px;padding-bottom:18px}
 .f1 .brandc,.f1 .follow{grid-column:1/-1}
 .f1 .follow .list{display:flex;flex-wrap:wrap;gap:8px}
 .f1 .follow .list a{width:46px;height:46px;justify-content:center;border:1px solid var(--line);border-radius:8px;background:var(--panel)}
 .f1 .follow .list a span{display:none}
 .f2 .w{text-align:center}
 .f2 .row{flex-direction:column;gap:14px}
 .f2 .icons{margin:0;flex-wrap:wrap;justify-content:center}
 .f2 .icons a{width:46px;height:46px}
 .f2 .flinks,.f2 .fbot{justify-content:center}
 .f3 .keys{margin:0;display:grid;grid-template-columns:1fr 1fr;width:100%}
}`;
  var I = {
    yt: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><rect x="1.5" y="4.5" width="21" height="15" rx="4.5" fill="currentColor"/><path d="M10 8.8v6.4l5.6-3.2z" fill="#17120f"/></svg>',
    ig: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.4" cy="6.6" r="1.1" fill="currentColor" stroke="none"/></svg>',
    tt: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M14 3.5v11a3.6 3.6 0 1 1-3.6-3.6"/><path d="M14 3.5c.4 2.6 2.1 4.2 4.6 4.4"/></svg>',
    fb: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10" fill="currentColor"/><path d="M13.2 21.8v-7.2h2.3l.4-2.7h-2.7v-1.7c0-.8.3-1.3 1.4-1.3H16V6.5a17 17 0 0 0-2.1-.1c-2.1 0-3.4 1.2-3.4 3.5v2h-2.3v2.7h2.3v7.2z" fill="#17120f"/></svg>',
    x: '<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4.5 4.5l15 15M19.5 4.5l-15 15"/></svg>',
    dc: '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="M7.5 6.2c1.4-.6 2.9-1 4.5-1s3.1.4 4.5 1c1.9 2.8 2.8 5.8 2.6 9.2-1.4 1.1-2.9 1.9-4.6 2.4l-1-1.6c.6-.2 1.2-.5 1.7-.8-2.1.9-4.3.9-6.4 0 .5.3 1.1.6 1.7.8l-1 1.6c-1.7-.5-3.2-1.3-4.6-2.4-.2-3.4.7-6.4 2.6-9.2z" fill="currentColor"/><circle cx="9.4" cy="12.2" r="1.4" fill="#17120f"/><circle cx="14.6" cy="12.2" r="1.4" fill="#17120f"/></svg>',
    search: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>',
    menu: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>'
  };
  var S = [['yt', 'YouTube', '@LearnRetro'], ['ig', 'Instagram', '@learnretroygo'], ['tt', 'TikTok', '@learnretro'], ['fb', 'Facebook', '/LearnRetro'], ['x', 'X', '@LearnRetro']];
  var logoSrc = (site === 'hub' ? '' : '/') + 'img/icon-t3-512.png';
  var logo = '<a class="logo" href="#"><img src="/img/icon-t3-512.png" alt=""><b>LEARN<em>RETRO</em></b></a>';
  var flogo = '<span style="display:inline-flex;align-items:center">' + logo + (site !== 'hub' ? '<span class="fpill">' + site + '</span>' : '') + '</span>';
  var nav = '<span class="key dk">Formats<span class="chev"></span></span><span class="key dk">Blog</span><span class="key pri">Play</span>';
  var H = {
    A: '<div class="mk hA"><div class="fb"><div class="w fbin"><span class="t">Follow</span>' + S.map(function (s) { return '<a href="#">' + I[s[0]] + '<span>' + s[1] + '</span></a>'; }).join('') + '<a href="#" class="dim">' + I.dc + '<span>Discord</span></a><span class="sp"></span><span class="new">New on the blog: <b>How Synchro Summoning Works</b></span></div></div><div class="stripes"></div><div class="main"><div class="w" style="display:flex;align-items:center;width:100%">' + logo + '<div class="nav">' + nav + '<span class="ibtn ph">' + I.menu + '</span></div></div></div></div>',
    B: '<div class="mk hB"><div class="stripes"></div><div class="main"><div class="w" style="display:flex;align-items:center;width:100%">' + logo + '<div class="nav">' + nav + '<span class="ibtn ph">' + I.menu + '</span></div></div></div><nav class="rail"><div class="w"><a class="lead">Follow</a>' + S.map(function (s) { return '<a href="#">' + I[s[0]] + s[1] + '</a>'; }).join('') + '<a href="#" class="dim">' + I.dc + 'Discord<span class="soon">Soon</span></a></div></nav></div>',
    C: '<div class="mk hC"><div class="stripes"></div><div class="main"><div class="w" style="display:flex;align-items:center;width:100%">' + logo + '<div class="nav"><span class="key dk">Formats<span class="chev"></span></span><span class="key dk">Blog</span><span class="key open dk">Community<span class="chev"></span></span><span class="key pri">Play</span><span class="ibtn dk">' + I.search + '</span><span class="ibtn ph" style="border-color:#ff5b1f">' + I.menu + '</span></div></div></div><div class="menu"><div class="grp"><span class="key">Formats<span class="chev"></span></span><span class="key">Blog</span><span class="key">' + '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/></svg>' + 'Search</span></div><div class="hd">Follow Learn Retro</div>' + S.map(function (s) { return '<a href="#"><span class="ic">' + I[s[0]] + '</span><span><b>' + s[1] + '</b><small>' + s[2] + '</small></span><span class="ar">&rarr;</span></a>'; }).join('') + '<a href="#" class="dim"><span class="ic">' + I.dc + '</span><span><b>Discord <span class="soon">Soon</span></b><small>Server opening soon</small></span></a></div></div>'
  };
  var legal = '<div class="legal"><p>The literal and graphical information presented on this site about Yu-Gi-Oh!, including Card images, Attribute, Level, Rank, Type Symbols, is copyright 4K Media Inc, a subsidiary of Konami Digital Entertainment (KDE), Inc.</p><p>This website is not produced by, endorsed by, supported by, or affiliated with 4k Media, Studio Dice, or KDE.</p></div>';
  var fbot = '<div class="fbot"><a href="#">Privacy</a><a href="#">Cookie settings</a><span>Free, fan-made, no ads.</span></div>';
  var F = {
    1: '<footer class="mk ft f1"><div class="stripes"></div><div class="w cols"><div class="col brandc">' + flogo + '<p class="tag">Free courses for retro Yu-Gi-Oh! formats, from your first duel to a tournament deck.</p></div><div class="col"><h4>Learn</h4><a href="#">Goat course</a><a href="#">Edison course</a><a href="#">Blog</a></div><div class="col"><h4>Play</h4><a href="#">Duel the computer</a><a href="#">Practice board</a></div><div class="col follow"><h4>Follow</h4><div class="list">' + S.map(function (s) { return '<a href="#">' + I[s[0]] + '<span>' + s[1] + '</span></a>'; }).join('') + '<a href="#" class="dim">' + I.dc + '<span>Discord <span class="soon">Soon</span></span></a></div></div></div><div class="base"><div class="w">' + fbot + legal + '</div></div></footer>',
    2: '<footer class="mk ft f2"><div class="stripes"></div><div class="w"><div class="row">' + flogo + '<nav class="flinks"><a href="#">Goat</a><a href="#">Edison</a><a href="#">Play</a><a href="#">Blog</a></nav><div class="icons">' + S.map(function (s) { return '<a href="#">' + I[s[0]] + '</a>'; }).join('') + '<a href="#" class="dim">' + I.dc + '</a></div></div>' + fbot + '<div style="height:10px"></div>' + legal + '</div></footer>',
    3: '<footer class="mk ft f3"><div class="stripes"></div><div class="band"><div class="w"><h3>Follow Learn Retro<small>Lessons, decks and retro prices.</small></h3><div class="keys">' + S.map(function (s) { return '<a class="key" href="#">' + I[s[0]] + s[1] + '</a>'; }).join('') + '<a class="key dim" href="#">' + I.dc + 'Discord<span class="soon">Soon</span></a></div></div></div><div class="rest"><div class="w"><div class="top2">' + flogo + '<nav class="flinks"><a href="#">Goat course</a><a href="#">Edison course</a><a href="#">Play</a><a href="#">Blog</a></nav></div>' + fbot + legal + '</div></div></footer>'
  };
  var fl = document.createElement('link'); fl.rel = 'stylesheet'; fl.href = 'https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=Space+Mono:wght@400;700&display=swap'; document.head.appendChild(fl);
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var cb = document.getElementById('lr-consent'); if (cb) cb.remove();
  if (M.h && site === 'hub') {
    var old = document.querySelector('body > header');
    var d = document.createElement('div'); d.innerHTML = H[M.h];
    old.parentNode.insertBefore(d.firstChild, old); old.remove();
  }
  if (M.f) {
    var of = document.querySelector('footer.sitefoot') || document.querySelector('body > footer') || document.querySelector('footer');
    var e = document.createElement('div'); e.innerHTML = F[M.f];
    of.parentNode.insertBefore(e.firstChild, of); of.remove();
  }
})();
