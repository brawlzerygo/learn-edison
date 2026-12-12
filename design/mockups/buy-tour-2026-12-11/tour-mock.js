/* Mock-up only (2026-12-11): guided tour coach marks for Build & buy and the card marketplace, and the home page
   Build & buy pop-up. Injected into a page to take screenshots; not shipped. */
window.LRMOCK = (function () {
  var css = ''
    + '.lrt-hole{position:fixed;z-index:9001;border-radius:12px;box-shadow:0 0 0 3px #ff5b1f,0 0 0 9999px rgba(10,7,6,.62);pointer-events:none;transition:all .2s}'
    + '.lrt{position:fixed;z-index:9002;width:min(340px,calc(100vw - 24px));background:#16110e;color:#f3ead9;border-radius:12px;overflow:hidden;box-shadow:0 18px 44px -10px rgba(0,0,0,.7);font-family:"Space Grotesk",system-ui,sans-serif}'
    + '.lrt::before{content:"";display:block;height:8px;background:linear-gradient(#ff5b1f 0 3px,transparent 3px 4px,#f59e0b 4px 7px,transparent 7px)}'
    + '.lrt-in{padding:14px 16px 14px}.lrt-k{display:flex;justify-content:space-between;font:700 10.5px "Space Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#ff5b1f}.lrt-k span{color:#a89c8d}'
    + '.lrt h3{margin:6px 0 6px;font-size:19px;line-height:1.2;color:#f3ead9}.lrt p{margin:0 0 12px;font-size:14px;line-height:1.5;color:#d8ccbb}'
    + '.lrt-dots{display:flex;gap:5px;margin-bottom:12px}.lrt-dots i{width:18px;height:4px;border-radius:2px;background:#4a3c31}.lrt-dots i.on{background:#ff5b1f}'
    + '.lrt-row{display:flex;align-items:center;gap:8px}.lrt-skip{margin-right:auto;background:none;border:0;color:#a89c8d;font:600 13px "Space Grotesk",sans-serif;min-height:36px;padding:0}'
    + '.lrt-b{min-height:38px;padding:0 14px;border-radius:8px;border:1px solid #4a3c31;background:#241b16;color:#f3ead9;font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase}'
    + '.lrt-b.pri{background:#ff5b1f;border-color:#ff5b1f;color:#140a04;box-shadow:0 3px 0 #8a2e0a}'
    + '.lrt-arrow{position:absolute;width:14px;height:14px;background:#16110e;transform:rotate(45deg)}'
    + '.lrtour-btn{display:inline-flex;align-items:center;gap:7px;min-height:34px;padding:0 12px;border-radius:8px;border:1px dashed transparent;background:#fff3e8;color:#c2410c;font:700 11px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;border:1px solid #f3c9a8}'
    + '.lrdp-scrim{position:fixed;inset:0;background:rgba(10,7,6,.62);z-index:9000;display:grid;place-items:center;padding:16px}'
    + '.lrdp{position:relative;width:min(560px,100%);background:#16110e;color:#f3ead9;border-radius:14px;overflow:hidden;box-shadow:0 24px 60px -12px rgba(0,0,0,.7);font-family:"Space Grotesk",system-ui,sans-serif;text-align:center}'
    + '.lrdp::before{content:"";display:block;height:10px;background:linear-gradient(#ff5b1f 0 4px,transparent 4px 5px,#f59e0b 5px 9px,transparent 9px)}'
    + '.lrdp-in{padding:22px 26px 22px}.lrdp-k{font:700 11px "Space Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#ff5b1f}'
    + '.lrdp h2{margin:6px 0 8px;font-size:26px;line-height:1.2;color:#f3ead9}.lrdp p{margin:0 0 16px;font-size:15px;line-height:1.5;color:#d8ccbb}'
    + '.lrdp-fan{position:relative;height:150px;margin:6px auto 22px;width:260px}.lrdp-fan img{position:absolute;bottom:0;left:50%;width:92px;border-radius:5px;box-shadow:0 8px 18px rgba(0,0,0,.5);transform-origin:50% 120%}'
    + '.lrdp-go{display:flex;align-items:center;justify-content:center;width:100%;min-height:46px;border-radius:9px;background:#ff5b1f;color:#140a04;font:700 14px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;box-shadow:0 4px 0 #8a2e0a}'
    + '.lrdp-two{display:grid;grid-template-columns:1fr 1fr;gap:10px}.lrdp-go.sec{background:#241b16;color:#f3ead9;border:1px solid #4a3c31;box-shadow:0 4px 0 #0b0807}'
    + '.lrdp-no{margin-top:12px;background:none;border:0;color:#a89c8d;font:600 13px "Space Grotesk",sans-serif;min-height:36px}'
    + '.lrdp-x{position:absolute;top:16px;right:10px;width:36px;height:36px;background:none;border:0;color:#a89c8d;font-size:24px}'
    + '.lrdp-feat{display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin:0 0 16px;text-align:left}.lrdp-feat div{background:#241b16;border-radius:8px;padding:9px 10px;font-size:12.5px;line-height:1.35;color:#d8ccbb}.lrdp-feat b{display:block;color:#f3ead9;font-size:13px;margin-bottom:2px}'
    + '.lrtoast{position:fixed;right:18px;bottom:18px;z-index:9000;width:min(380px,calc(100vw - 24px));display:grid;grid-template-columns:auto 1fr;gap:12px;align-items:center;background:#16110e;color:#f3ead9;border-radius:12px;overflow:hidden;box-shadow:0 18px 44px -10px rgba(0,0,0,.7);font-family:"Space Grotesk",system-ui,sans-serif;padding:16px 16px 14px;border-top:4px solid #ff5b1f}'
    + '.lrtoast img{width:64px;border-radius:4px;transform:rotate(-6deg);box-shadow:0 6px 14px rgba(0,0,0,.5)}.lrtoast h3{margin:2px 0 4px;font-size:17px}.lrtoast p{margin:0 0 10px;font-size:13.5px;color:#d8ccbb;line-height:1.4}'
    + '.lrtoast .lrdp-go{min-height:38px;font-size:12px;width:auto;padding:0 14px;display:inline-flex}.lrtoast .lrdp-x{top:8px;right:4px}';

  // Cream version, matching the game's menu pop-ups (play/css/skin-pop.css)
  var cream = ''
    + '.lrdp.cr{background:#f6eedd;color:#2a1c12;border:2px solid #2a1c12;border-radius:12px;box-shadow:0 8px 0 #150d08,0 20px 30px rgba(0,0,0,.45)}'
    + '.lrdp.cr::before{height:10px;background:linear-gradient(#ff5b1f 0 34%,#f59e0b 34% 67%,#fde047 67%)}'
    + '.lrdp.cr h2{color:#2a1c12}.lrdp.cr p{color:#4a3a2c}.lrdp.cr .lrdp-k{color:#b83a06}'
    + '.lrdp.cr .lrdp-go{height:50px;min-height:0;border-radius:9px;font:700 17px "Space Grotesk",sans-serif;letter-spacing:0;text-transform:none;color:#fff7ec;background:linear-gradient(#ff7a3d,#f0500f);border:2px solid #2a1c12;box-shadow:inset 0 2px 0 #ffa678,inset 0 -4px 0 #c43e08,0 5px 0 #150d08}'
    + '.lrdp.cr .lrdp-go.sec{color:#2a1c12;background:linear-gradient(#fbf4e4,#e6d8bd);box-shadow:inset 0 2px 0 #fff,inset 0 -4px 0 #cdbb98,0 5px 0 #150d08}'
    + '.lrdp.cr .lrdp-no{color:#6b5a48;margin-top:14px}.lrdp.cr .lrdp-x{color:#6b5a48}'
    + '.lrdp.cr .lrdp-fan img{box-shadow:0 6px 12px rgba(42,28,18,.35)}';
  function addCss() { if (!document.getElementById('lrmockcss')) { var s = document.createElement('style'); s.id = 'lrmockcss'; s.textContent = css + cream; document.head.appendChild(s); } }
  function clear() { document.querySelectorAll('.lrt,.lrt-hole,.lrdp-scrim,.lrtoast').forEach(function (n) { n.remove(); }); }
  function step(sel, n, total, kicker, title, text, last) {
    addCss(); clear();
    var el = document.querySelector(sel); if (!el) return 'no ' + sel;
    el.scrollIntoView({ block: 'center' });
    var r = el.getBoundingClientRect(), pad = 8;
    var hole = document.createElement('div'); hole.className = 'lrt-hole';
    hole.style.cssText = 'left:' + (r.left - pad) + 'px;top:' + (r.top - pad) + 'px;width:' + (r.width + pad * 2) + 'px;height:' + (r.height + pad * 2) + 'px';
    document.body.appendChild(hole);
    var t = document.createElement('div'); t.className = 'lrt';
    var dots = ''; for (var i = 1; i <= total; i++) dots += '<i class="' + (i <= n ? 'on' : '') + '"></i>';
    t.innerHTML = '<div class="lrt-in"><div class="lrt-k">' + kicker + '<span>' + n + ' of ' + total + '</span></div><h3>' + title + '</h3><p>' + text + '</p><div class="lrt-dots">' + dots + '</div><div class="lrt-row"><button class="lrt-skip">Skip tour</button>' + (n > 1 ? '<button class="lrt-b">Back</button>' : '') + '<button class="lrt-b pri">' + (last ? 'Got it' : 'Next') + '</button></div></div>';
    document.body.appendChild(t);
    var w = t.offsetWidth, h = t.offsetHeight, vw = innerWidth, vh = innerHeight, x, y;
    if (r.bottom + pad + 14 + h < vh) { y = r.bottom + pad + 14; } else if (r.top - pad - 14 - h > 0) { y = r.top - pad - 14 - h; } else { y = Math.max(12, vh - h - 12); }
    x = Math.min(Math.max(12, r.left + r.width / 2 - w / 2), vw - w - 12);
    if (vw > 900 && r.right + pad + 18 + w < vw && r.height > 260) { x = r.right + pad + 18; y = Math.min(Math.max(12, r.top), vh - h - 12); }
    t.style.left = x + 'px'; t.style.top = y + 'px';
    return 'ok';
  }
  function popA(cards, cr) {
    addCss(); clear();
    var fan = cards.map(function (src, i) { var a = (i - 2) * 9, dx = (i - 2) * 34; return '<img src="' + src + '" style="transform:translateX(calc(-50% + ' + dx + 'px)) rotate(' + a + 'deg)">'; }).join('');
    var s = document.createElement('div'); s.className = 'lrdp-scrim';
    s.innerHTML = '<div class="lrdp' + (cr ? ' cr' : '') + '"><button class="lrdp-x">&times;</button><div class="lrdp-in"><div class="lrdp-fan">' + fan + '</div><div class="lrdp-k">New on Learn Retro</div><h2>Build any retro deck in a few clicks</h2><p>Pick a Goat or Edison deck, choose your build, and send the whole list to your TCGplayer cart at today\'s prices.</p><div class="lrdp-two"><a class="lrdp-go" href="#">Build a deck</a><a class="lrdp-go sec" href="#">Browse cards</a></div><button class="lrdp-no">Maybe later</button></div></div>';
    document.body.appendChild(s); return 'ok';
  }
  function popB(card) {
    addCss(); clear();
    var s = document.createElement('div'); s.className = 'lrtoast';
    s.innerHTML = '<button class="lrdp-x">&times;</button><img src="' + card + '"><div><div class="lrdp-k">New: Build &amp; buy</div><h3>Your old deck, in one cart</h3><p>Any Goat or Edison deck, sent to TCGplayer at today\'s prices.</p><a class="lrdp-go" href="#">Build a deck</a></div>';
    document.body.appendChild(s); return 'ok';
  }
  return { step: step, popA: popA, popB: popB, clear: clear };
})();
