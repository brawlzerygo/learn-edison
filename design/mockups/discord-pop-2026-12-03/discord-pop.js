/* "Discord is live" pop-up for the learnretro.com home page (Zack, 2026-12-03, mock-up). Shows once per visitor, after
   the intro has finished: on their first visit, or their next one if they've been before. Join or close, and it never
   shows again in that browser (lr:dcpop). */
(function () {
  var KEY = 'lr:dcpop', URL = 'https://discord.gg/tftPbNRSFX';
  try { if (localStorage.getItem(KEY)) return; } catch (e) {}
  var DC = '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M20.317 4.37a19.79 19.79 0 0 0-4.885-1.515.074.074 0 0 0-.079.037c-.21.375-.444.865-.608 1.25a18.27 18.27 0 0 0-5.487 0 12.64 12.64 0 0 0-.617-1.25.077.077 0 0 0-.079-.037A19.74 19.74 0 0 0 3.677 4.37a.07.07 0 0 0-.032.027C.533 9.046-.32 13.58.099 18.057a.082.082 0 0 0 .031.057 19.9 19.9 0 0 0 5.993 3.03.078.078 0 0 0 .084-.028c.462-.63.874-1.295 1.226-1.994a.076.076 0 0 0-.041-.106 13.1 13.1 0 0 1-1.872-.892.077.077 0 0 1-.008-.128c.126-.094.252-.192.372-.291a.074.074 0 0 1 .078-.01c3.928 1.793 8.18 1.793 12.062 0a.074.074 0 0 1 .078.009c.12.1.246.198.373.292a.077.077 0 0 1-.007.128 12.3 12.3 0 0 1-1.873.891.077.077 0 0 0-.041.107c.36.698.772 1.363 1.225 1.993a.076.076 0 0 0 .084.029 19.84 19.84 0 0 0 6.002-3.03.077.077 0 0 0 .032-.054c.5-5.177-.838-9.674-3.549-13.66a.061.061 0 0 0-.031-.03zM8.02 15.33c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.332-.955 2.418-2.157 2.418zm7.975 0c-1.183 0-2.157-1.086-2.157-2.419 0-1.333.955-2.419 2.157-2.419 1.21 0 2.176 1.096 2.157 2.42 0 1.332-.946 2.418-2.157 2.418z"/></svg>';
  var css = '.lrdp-scrim{position:fixed;inset:0;background:rgba(10,7,6,.62);z-index:9000;display:grid;place-items:center;padding:16px;animation:lrdpf .18s ease-out}'
    + '.lrdp{position:relative;width:min(420px,100%);background:#16110e;color:#f3ead9;border-radius:14px;overflow:hidden;box-shadow:0 24px 60px -12px rgba(0,0,0,.7);font-family:"Space Grotesk",system-ui,sans-serif;text-align:center}'
    + '.lrdp::before{content:"";display:block;height:10px;background:linear-gradient(#ff5b1f 0 4px,transparent 4px 5px,#f59e0b 5px 9px,transparent 9px)}'
    + '.lrdp-in{padding:22px 24px 22px}.lrdp-ic{width:58px;height:58px;margin:4px auto 12px;border-radius:16px;background:#5865f2;color:#fff;display:grid;place-items:center}.lrdp-ic svg{width:34px;height:34px}'
    + '.lrdp-k{font:700 11px "Space Mono",monospace;letter-spacing:.14em;text-transform:uppercase;color:#ff5b1f}'
    + '.lrdp h2{margin:6px 0 8px;font-size:24px;line-height:1.2;color:#f3ead9}.lrdp p{margin:0 0 18px;font-size:15px;line-height:1.5;color:#d8ccbb}'
    + '.lrdp-go{display:flex;align-items:center;justify-content:center;gap:9px;width:100%;min-height:46px;border-radius:9px;background:#ff5b1f;color:#140a04;font:700 14px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;text-decoration:none;box-shadow:0 4px 0 #8a2e0a}'
    + '.lrdp-go svg{width:20px;height:20px}.lrdp-go:hover{background:#ff7a3d}'
    + '.lrdp-no{margin-top:12px;background:none;border:0;color:#a89c8d;font:600 13px "Space Grotesk",sans-serif;cursor:pointer;min-height:36px;padding:0 10px}.lrdp-no:hover{color:#f3ead9}'
    + '.lrdp-x{position:absolute;top:16px;right:10px;width:36px;height:36px;background:none;border:0;color:#a89c8d;font-size:24px;cursor:pointer}.lrdp-x:hover{color:#f3ead9}'
    + '.lrdp :focus-visible{outline:3px solid #f59e0b;outline-offset:2px}'
    + '@media(min-width:861px){.lrdp{width:min(560px,100%)}.lrdp::before{height:12px}.lrdp-in{padding:34px 44px 30px}.lrdp-ic{width:76px;height:76px;border-radius:20px;margin-bottom:16px}.lrdp-ic svg{width:44px;height:44px}.lrdp h2{font-size:32px;margin:6px 0 12px}.lrdp p{font-size:18px;margin-bottom:24px}.lrdp-go{min-height:56px;font-size:16px}.lrdp-go svg{width:24px;height:24px}.lrdp-no{font-size:15px;margin-top:14px}.lrdp-x{top:20px;right:14px;font-size:28px}}'
    + '@keyframes lrdpf{from{opacity:0}to{opacity:1}}@media(prefers-reduced-motion:reduce){.lrdp-scrim{animation:none}}';
  function show() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var s = document.createElement('div'); s.className = 'lrdp-scrim';
    s.innerHTML = '<div class="lrdp" role="dialog" aria-modal="true" aria-labelledby="lrdp-t"><button type="button" class="lrdp-x" aria-label="Close">&times;</button><div class="lrdp-in">'
      + '<div class="lrdp-ic">' + DC + '</div><h2 id="lrdp-t">Discord is live!</h2>'
      + '<p>Join the Learn Retro Discord to talk retro Yu-Gi-Oh! formats, share decks, and tell us what to build next.</p>'
      + '<a class="lrdp-go" href="' + URL + '" target="_blank" rel="noopener">' + DC + 'Join the Discord</a>'
      + '<button type="button" class="lrdp-no">Maybe later</button></div></div>';
    document.body.appendChild(s);
    function close() { try { localStorage.setItem(KEY, '1'); } catch (e) {} s.remove(); document.removeEventListener('keydown', esc); }
    function esc(e) { if (e.key === 'Escape') close(); }
    s.querySelector('.lrdp-x').onclick = close; s.querySelector('.lrdp-no').onclick = close;
    s.querySelector('.lrdp-go').addEventListener('click', function () { try { localStorage.setItem(KEY, '1'); } catch (e) {} setTimeout(close, 50); });
    s.addEventListener('click', function (e) { if (e.target === s) close(); });
    document.addEventListener('keydown', esc); s.querySelector('.lrdp-go').focus({ preventScroll: true });
  }
  // wait for the intro (html.lr-intro) to finish so the two never overlap
  function ready() { if (document.documentElement.classList.contains('lr-intro')) return setTimeout(ready, 200); setTimeout(show, 600); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', ready); else ready();
})();
