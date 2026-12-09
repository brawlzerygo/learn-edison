/* The "Rewind" look (Zack, 2026-11-29), on trial: build/assemble.mjs adds this and rewind.css to the PREVIEW pages
   only. It marks each page (format, home or not), puts arrows on the header dropdowns, and adds the few things CSS
   cannot: the hub's header keys and the rewind marks on lesson keys. */
(function () {
  var root = document.documentElement;
  var seg = location.pathname.split('/')[1];
  // /buy/ (the Buy page and the card marketplace, 2026-12-02) wears the light Build & buy look under the hub's header.
  var fmt = seg === 'goat' || seg === 'edison' ? seg : seg === 'buy' ? 'edison' : seg === 'blog' || seg === 'privacy' ? 'blog' : 'hub';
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
    hubHeader(); // the shared header's menus (hub, blog, privacy, roadmap)
    oneMenu();
    if (fmt !== 'hub') return;
    var head = document.querySelector('header .wrap'), hero = document.querySelector('.hero h1');
    if (head && hero) { // the older hub header (before 2026-11-30)
      var nav = document.createElement('nav');
      nav.className = 'rw-keys';
      nav.setAttribute('aria-label', 'Sections');
      nav.innerHTML = '<a class="on" href="/">Formats</a><a href="https://play.learnretro.com/" target="_blank" rel="noopener">Play</a><a href="/blog/">Blog</a>';
      head.insertBefore(nav, head.querySelector('.hsoc'));
    }
    if (hero && !document.querySelector('.rw-eye')) {
      var eye = document.createElement('div');
      eye.className = 'rw-eye';
      eye.textContent = '◀◀ Rewind to classic Yu-Gi-Oh!';
      hero.parentNode.insertBefore(eye, hero);
    }
  }
  // One phone menu on Edison and Goat pages (Zack, 2026-12-08: "yes merge them"). The format bar's menu button
  // (#mburger) stays, since that bar sticks to the top; the main header's own phone button is hidden there, and its
  // links (Formats, Build & buy, Blog, Community, Follow) are added under the format's sections in #mnav.
  function oneMenu() {
    var nav = document.getElementById('mnav'), src = document.getElementById('lrm-phone');
    if (!nav || !src || nav.dataset.lrOne) return;
    if (!nav.children.length) { addEventListener('load', oneMenu, { once: true }); return; }
    nav.dataset.lrOne = '1';
    var soc = nav.querySelector('.msoc'); if (soc) soc.remove();
    var out = '', open = false;
    [].forEach.call(src.children, function (el) {
      if (el.classList.contains('lrm-hd')) { out += (open ? '</section>' : '') + '<section class="mlr"><h5>' + el.textContent + '</h5>'; open = true; return; }
      if (el.tagName !== 'A') return;
      var b = el.querySelector('b'), t = (b ? b.textContent : el.textContent).trim();
      if (!open) { out += '<section class="mlr">'; open = true; }
      out += '<a href="' + el.getAttribute('href') + '"' + (el.target ? ' target="' + el.target + '" rel="noopener"' : '') + '>' + t + '</a>';
    });
    nav.insertAdjacentHTML('beforeend', out + (open ? '</section>' : ''));
  }
  // The hub header's menus (Formats, Community, and the phone menu): one open at a time; a second tap, a tap
  // elsewhere or Esc closes it. Also fills "New on the blog" from the blog's feed.
  function hubHeader() {
    var h = document.querySelector('header.lrhead');
    if (!h || h.dataset.lrReady) return;
    h.dataset.lrReady = '1';
    var btns = [].slice.call(h.querySelectorAll('.lrdd > button[aria-controls]'));
    function shut(except) {
      btns.forEach(function (b) {
        if (b === except) return;
        b.setAttribute('aria-expanded', 'false');
        var m = document.getElementById(b.getAttribute('aria-controls')); if (m) m.hidden = true;
      });
    }
    btns.forEach(function (b) {
      b.addEventListener('click', function (e) {
        e.stopPropagation();
        var open = b.getAttribute('aria-expanded') === 'true';
        shut(b);
        b.setAttribute('aria-expanded', open ? 'false' : 'true');
        var m = document.getElementById(b.getAttribute('aria-controls')); if (m) m.hidden = open;
      });
    });
    document.addEventListener('click', function (e) { if (!e.target.closest || !e.target.closest('.lrmenu')) shut(); });
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      var b = btns.filter(function (x) { return x.getAttribute('aria-expanded') === 'true'; })[0];
      shut(); if (b) b.focus();
    });
    var nw = h.querySelector('.lrh-new');
    if (nw && window.fetch && window.DOMParser) {
      fetch('/blog/feed.xml').then(function (r) { return r.ok ? r.text() : ''; }).then(function (x) {
        if (!x) return;
        var it = new DOMParser().parseFromString(x, 'application/xml').querySelector('item');
        var t = it && it.querySelector('title'), l = it && it.querySelector('link');
        if (!t) return;
        nw.querySelector('b').textContent = t.textContent.replace(/\s+in Yu-Gi-Oh! (Edison|Goat) Format$/, '');
        if (l) { try { nw.href = new URL(l.textContent).pathname; } catch (err) {} }
        nw.hidden = false;
      }).catch(function () {});
    }
  }
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', ready); else ready();
})();
