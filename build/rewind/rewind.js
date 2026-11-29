/* The "Rewind" look (Zack, 2026-11-29), on trial: build/assemble.mjs adds this and rewind.css to the PREVIEW pages
   only. It marks each page (format, home or not), puts arrows on the header dropdowns, and adds the few things CSS
   cannot: the hub's header keys and the rewind marks on lesson keys. */
(function () {
  var root = document.documentElement;
  var seg = location.pathname.split('/')[1];
  var fmt = seg === 'goat' || seg === 'edison' ? seg : seg === 'blog' || seg === 'privacy' ? 'blog' : 'hub';
  root.setAttribute('data-rw', fmt);
  function mark() {
    var p = location.pathname, home = p === '/' || p === '/' + fmt + '/';
    if (home) root.setAttribute('data-rw-home', ''); else root.removeAttribute('data-rw-home');
  }
  mark();
  if (fmt === 'blog') root.setAttribute('data-rw-sec', seg);
  ['pushState', 'replaceState'].forEach(function (m) {
    var was = history[m];
    history[m] = function () { var r = was.apply(this, arguments); mark(); return r; };
  });
  addEventListener('popstate', mark);

  var chevron = '<svg class="rw-chev" width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
  function lessonKeys() {
    document.querySelectorAll('.hero-btns a.btn').forEach(function (a) {
      var h = a.textContent, m = h.replace(/\s*→$/, '');
      if (m !== h) a.textContent = m;
    });
    document.querySelectorAll('.lesson-foot a.btn').forEach(function (a) {
      var t = a.textContent, n = t.replace(/^←\s*/, '◀◀  ').replace(/\s*→$/, '  ▶▶');
      if (n !== t) a.textContent = n;
    });
  }
  function ready() {
    document.querySelectorAll('.ndrop-btn').forEach(function (b) {
      b.innerHTML = b.textContent.replace(/\s*▾\s*$/, '') + chevron;
    });
    var app = document.getElementById('app');
    if (app) { lessonKeys(); new MutationObserver(lessonKeys).observe(app, { childList: true, subtree: true }); }
    if (fmt !== 'hub') return;
    var head = document.querySelector('header .wrap'), hero = document.querySelector('.hero h1');
    if (head && hero) {
      var nav = document.createElement('nav');
      nav.className = 'rw-keys';
      nav.setAttribute('aria-label', 'Sections');
      nav.innerHTML = '<a class="on" href="/">Formats</a><a href="https://play.learnretro.com/" target="_blank" rel="noopener">Play</a><a href="/blog/">Blog</a>';
      head.insertBefore(nav, head.querySelector('.hsoc'));
      var eye = document.createElement('div');
      eye.className = 'rw-eye';
      eye.textContent = '◀◀ Rewind to 2005 and 2010';
      hero.parentNode.insertBefore(eye, hero);
    }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', ready); else ready();
})();
