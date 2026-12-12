/* The card marketplace, learnretro.com/buy/cards/. Layout (Zack, 2026-12-08: "the layout of B with the filters on the left
   but like the cart from A"; mock-ups in design/mockups/market-layout-2026-12-08/): edge to edge, filters in a left column
   (format, build, card type, rarity, condition), search and sort above the cards, a slim cart column on the right. Every card
   has a print menu with all its rarities and prices, and shows the condition. Handwritten; its data, market.js, is built by
   build/build_market.mjs with Build & buy's own print and price rules. Cards from both formats can share one cart. */
(function () {
  var M = window.LR_MARKET, host = document.getElementById('mkt');
  if (!M || !host) return;
  // One cart shared with Build & buy, or this page's own (still Zack's call, 2026-12-02). Flip this one switch:
  // false keeps the marketplace's own cart; true uses the shared key 'lr:cart', which Build & buy has to read and write
  // too before the switch means anything there.
  var SHARED_CART = false;
  var KEY = SHARED_CART ? 'lr:cart' : 'lr:mkt';
  // TCGplayer affiliate link (Impact, approved 2026-12-08), as tcgOut in js/app.js: only the live site sends buyers through
  // it, so the preview and our own tests never click it (TCGplayer's affiliate terms)
  var TCG_AFF = 'https://partner.tcgplayer.com/c/8365168/1780961/21018';
  var tcgOut = function (u) { return /^(www\.)?learnretro\.com$/.test(location.hostname) ? TCG_AFF + '?u=' + encodeURIComponent(u) : u; };
  var AFF_NOTE = 'Affiliate link: Learn Retro may earn a commission on TCGplayer orders, at no extra cost to you.';
  var TIERS = [
    { id: 'budget', name: 'Budget', hint: 'cheapest copy', cond: 'lp' },
    { id: 'tournament', name: 'Tournament', hint: 'flashiest print', cond: 'nm' },
    { id: 'collector', name: 'Collector', hint: 'original prints', cond: 'nm' },
    { id: 'all', name: 'All builds', hint: 'cheapest of any print', cond: 'any' }];
  var TORDER = [3, 0, 1, 2]; // menu order: All builds first
  var KINDS = [['m', 'Monsters'], ['s', 'Spells'], ['t', 'Traps'], ['x', 'Extra Deck']];
  // Rarity groups, the same bits as rgrp in build/build_market.mjs (card.rb)
  var RGRP = ['Common', 'Rare', 'Super Rare', 'Ultra Rare', 'Secret Rare', 'Quarter Century', 'Starlight', 'Other rarities'];
  var rgrp = function (r) { return /Starlight/i.test(r) ? 6 : /Quarter Century/i.test(r) ? 5 : /Secret/i.test(r) ? 4 : /Ultra/i.test(r) && !/Ultimate/i.test(r) ? 3 : /Super/i.test(r) ? 2 : /Common|Short Print/i.test(r) ? 0 : /Gold|Ghost|Ultimate|Collector|Platinum Rare/i.test(r) ? 7 : 1; };
  // Condition: TCGplayer's Mass Entry takes one set of conditions for the whole cart (ticked on its page), so the
  // condition is picked once here and shown on every card
  var CONDS = [['nm', 'Near Mint'], ['lp', 'Lightly Played'], ['mp', 'Moderately Played'], ['any', 'Any condition']];
  // Sort and format defaults (Zack, 2026-12-08: format dropdown with All as default; sort defaults to Most played)
  var SORTS = [['played', 'Most played'], ['name', 'Name: A to Z'], ['plo', 'Price: low to high'], ['phi', 'Price: high to low'], ['rise', 'Price went up'], ['drop', 'Price went down']];
  var FMTS = [['all', 'All formats'], ['goat', 'Goat'], ['edison', 'Edison']];
  // Cards a page (Zack, 2026-12-08: pages instead of Show more): about 48, rounded to whole rows of the grid so a page's
  // last row is always full ("fill the last row"); fit() measures the columns after each render and on resize
  var PAGE = 48;
  function fit() {
    var g = host.querySelector('.mcards'); if (!g) return;
    var n = getComputedStyle(g).gridTemplateColumns.split(' ').length || 1, p = n * Math.ceil(48 / n);
    if (p !== PAGE) { var first = S.pg * PAGE; PAGE = p; S.pg = Math.floor(first / PAGE); render(); }
  }
  var rz; window.addEventListener('resize', function () { clearTimeout(rz); rz = setTimeout(fit, 150); });
  var CAPS = [5, 10, 15, 20, 25, 30, 0];
  var get = function () { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } };
  var saved = get();
  var S = { fmt: 'all', staples: saved.staples !== false, kinds: [], rar: [], q: '', sort: 'played',
    // Defaults (Zack, 2026-12-08): All builds, Any condition. Saves from before that (no v: 3) keep only the cart
    // Every visit starts on All builds (Zack, 2026-12-11: "marketplace default build should be all builds"); the build
    // picked on an earlier visit is not restored
    tier: 'all',
    cond: saved.v === 3 && CONDS.some(function (c) { return c[0] === saved.cond; }) ? saved.cond : 'any',
    items: Array.isArray(saved.items) ? saved.items.filter(function (x) { return x && M[x.f] && x.q > 0; }) : [], pg: 0, sent: null, bar: !/[?&]side=1/.test(location.search), pop: null,
    cap: CAPS.indexOf(saved.cap) > -1 ? saved.cap : 10, pick: {}, menu: null, side: false, deck: null, dq: '', view: null, copied: false };
  var save = function () { try { localStorage.setItem(KEY, JSON.stringify({ v: 3, fmt: S.fmt, tier: S.tier, cap: S.cap, cond: S.cond, staples: S.staples, items: S.items })); } catch (e) {} };
  // Shared cart (Zack, 2026-12-08: "share my cart sure"): ?cart=e73580471x2,g44095762x1 rebuilds a cart; it replaces this
  // browser's cart, the address is cleaned, and a line says where it came from
  (function () { var m = /[?&]cart=([^&#]+)/.exec(location.search); if (!m) return;
    var its = decodeURIComponent(m[1]).split(',').map(function (t) { var x = /^([eg])(\d+)x(\d)$/.exec(t); return x ? { f: x[1] === 'e' ? 'edison' : 'goat', i: +x[2], q: +x[3] } : null; }).filter(function (x) { return x && x.q > 0; });
    if (its.length) { S.items = its; S.shared = true; save(); }
    try { history.replaceState(null, '', location.pathname); } catch (e) {} })();
  var shareUrl = function () { return location.origin + '/buy/cards/?cart=' + S.items.map(function (x) { return (x.f === 'edison' ? 'e' : 'g') + x.i + 'x' + x.q; }).join(','); };
  // Card text for the preview, one file per format, loaded the first time a card is opened
  var TX = {};
  var text = function (f, id) { if (!TX[f]) { TX[f] = fetch('/buy/cards/text-' + f + '.json?v=' + M.date).then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (j) { TX[f] = j; render(); }); return null; } return TX[f].then ? null : (TX[f][id] || ['', '']); };
  var BY = { edison: {}, goat: {} };
  ['edison', 'goat'].forEach(function (f) { M[f].cards.forEach(function (c) { c.f = f; BY[f][c.i] = c; }); });
  var ALL = M.edison.cards.map(function (c) { var g = BY.goat[c.i]; return g && g.s > c.s ? Object.assign({}, c, { s: g.s }) : c; })
    .concat(M.goat.cards.filter(function (c) { return !BY.edison[c.i]; }));
  var cardsOf = function () { return S.fmt === 'all' ? ALL : M[S.fmt].cards; };
  var fmtName = function (f) { return f === 'all' ? 'Goat and Edison' : f === 'edison' ? 'Edison' : 'Goat'; };
  var ti = function () { return TIERS.findIndex(function (t) { return t.id === S.tier; }); };
  var cond = function () { return S.cond || TIERS[ti()].cond; };
  var condName = function () { var c = cond(); return c === 'lp' && !S.cond ? 'Lightly or Moderately Played' : CONDS.find(function (x) { return x[0] === c; })[1]; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var money = function (n) { return '$' + n.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ','); };
  var fmtDate = function (d) { return new Date(d + 'T12:00:00').toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }); };
  var img = function (f, id) { return '/' + f + '/img/' + id + '.webp'; };
  // Same as prPrice in js/app.js and build/build_market.mjs (keep in step)
  var prPrice = function (pr, tier) { var m = [pr[4], pr[5]].filter(function (x) { return x != null; }); var best = m.length ? Math.min.apply(null, m) : pr[6];
    if (tier === 'all') { var xs = [pr[4], pr[5], pr[6]].filter(function (x) { return x != null; }); return xs.length ? Math.min.apply(null, xs) : null; }
    return tier === 'budget' ? (pr[6] != null && best != null ? (pr[6] + best) / 2 : (pr[6] != null ? pr[6] : best)) : tier === 'collector' ? (pr[5] != null ? pr[5] : pr[4] != null ? pr[4] : pr[6]) : (best != null && pr[6] != null ? Math.max(best, pr[6]) : best != null ? best : pr[6]); };
  // Every print of a card, loaded per 64th of the card list when its menu opens (data/prints/<id % 64>.json, as Build & buy)
  var PR = { edison: {}, goat: {} };
  var prints = function (f, id) { var b = PR[f][id % 64]; return b && b.then ? null : b ? (b[id] || []) : null; };
  var need = function (f, id) { var k = id % 64; if (PR[f][k]) return; PR[f][k] = fetch('/' + f + '/data/prints/' + k + '.json?v=6').then(function (r) { return r.json(); }).catch(function () { return {}; }).then(function (j) { PR[f][k] = j; render(); }); };
  // The print a card goes in as: one the buyer picked, else the build's default
  var pk = function (f, id) { return S.pick[f + ':' + id]; };
  var price = function (f, c, row) { var k = ti(); if (row) return prPrice(row, S.tier); return k === 1 ? c.t[CAPS.indexOf(S.cap)][0] : c.p[k]; };
  var label = function (c, row) { var k = ti(); if (row) return row[3] + ' · ' + row[1]; return (k === 1 ? c.t[CAPS.indexOf(S.cap)][2] : c.d[k]) || 'Best price, any print'; };
  var line = function (c, row) { var k = ti(); if (row) return row[0] + ' [' + row[1] + ']'; return k === 1 ? c.t[CAPS.indexOf(S.cap)][1] : c.l[k]; };
  // Same estimate as Build & buy (buyShip in js/app.js)
  var ship = function (its, v) { var k = its.length; if (!k) return 0; var p = Math.max(1, Math.round(k * 0.65)), avg = v / p; return p * (avg < 5 ? 1.02 : avg < 8 ? 0.6 : 0.34); };
  var lines = function () { return S.items.map(function (x) { return { x: x, c: BY[x.f][x.i] }; }).filter(function (o) { return o.c; }); };
  var inCart = function (f, id) { return S.items.find(function (x) { return x.f === f && x.i === id; }); };
  function totals() {
    var t = 0, n = 0, miss = 0, its = lines();
    its.forEach(function (o) { var p = price(o.x.f, o.c, o.x.pr); n += o.x.q; if (p == null) miss += o.x.q; else t += p * o.x.q; });
    return { t: t, n: n, miss: miss, ship: ship(its, t), its: its };
  }
  function url() {
    var m = new Map();
    lines().forEach(function (o) { var l = line(o.c, o.x.pr); m.set(l, (m.get(l) || 0) + o.x.q); });
    return tcgOut('https://www.tcgplayer.com/massentry?productline=YuGiOh&c=' + Array.from(m).map(function (e) { return encodeURIComponent(e[1] + ' ' + e[0]); }).join('||'));
  }
  var searching = function () { return S.q.trim().length >= 2; };
  var DECKS = ['goat', 'edison'].reduce(function (a, f) { return a.concat(M[f].dl.map(function (d) { return { f: f, n: d.n, t: d.t, c: d.c }; })); }, []);
  var deckOf = function () { return S.deck && DECKS.find(function (d) { return d.f + ':' + d.n === S.deck; }); };
  function base() {
    var q = S.q.trim().toLowerCase(), dk = deckOf();
    if (dk) return dk.c.map(function (e) { return BY[dk.f][e[0]]; }).filter(function (c) { return c && (!searching() || c.n.toLowerCase().indexOf(q) > -1); });
    return cardsOf().filter(function (c) { return searching() ? c.n.toLowerCase().indexOf(q) > -1 : !S.staples || c.s >= 25; });
  }
  // Numbered pages: Prev, 1 … 4 5 6 … 76, Next
  function pager(n) {
    if (n < 2) return '';
    if (S.pg > n - 1) S.pg = n - 1;
    var cur = S.pg, b = function (i, t, lab) { return '<button type="button" class="mpg' + (i === cur && !t ? ' on' : '') + '" data-pg="' + i + '"' + (i === cur && !t ? ' aria-current="page"' : '') + (lab ? ' aria-label="' + lab + '"' : '') + '>' + (t || (i + 1)) + '</button>'; };
    var out = cur > 0 ? b(cur - 1, '&lsaquo; Prev', 'Previous page') : '', last = -1;
    for (var i = 0; i < n; i++) {
      var w0 = Math.max(0, Math.min(cur - 2, n - 5));
      if (i === 0 || i === n - 1 || (i >= w0 && i < w0 + 5)) { if (last > -1 && i - last > 1) out += '<span class="mpgx">…</span>'; out += b(i); last = i; }
    }
    if (cur < n - 1) out += b(cur + 1, 'Next &rsaquo;', 'Next page');
    return '<nav class="mpager" aria-label="Pages">' + out + '</nav>';
  }
  function shown() {
    var list = base().filter(function (c) {
      if (S.kinds.length && S.kinds.indexOf(c.k) < 0) return false;
      if (S.rar.length && !S.rar.some(function (g) { return c.rb & (1 << g); })) return false;
      return true;
    });
    var pf = function (c) { var p = price(c.f, c, pk(c.f, c.i)); return p == null ? null : p; };
    if (S.sort === 'name') list.sort(function (a, b) { return a.n.localeCompare(b.n); });
    else if (S.sort === 'plo' || S.sort === 'phi') { var d = S.sort === 'plo' ? 1 : -1; list.sort(function (a, b) { var x = pf(a), y = pf(b); return x == null ? 1 : y == null ? -1 : d * (x - y); }); }
    else if (S.sort === 'rise' || S.sort === 'drop') { var dd = S.sort === 'rise' ? -1 : 1; list = list.filter(function (c) { return S.sort === 'rise' ? c.ch > 0 : c.ch < 0; }).sort(function (a, b) { return dd * (a.ch - b.ch); }); }
    else list = list.slice().sort(function (a, b) { return b.s - a.s || a.n.localeCompare(b.n); });
    return list;
  }
  function render() {
    var k = ti(), T = TIERS[k], tot = totals(), list = shown(), pages = Math.max(1, Math.ceil(list.length / PAGE)), fname = fmtName(S.fmt);
    var all = base(), count = function (fn) { return all.filter(fn).length; };
    var focus = document.activeElement && document.activeElement.id;
    var menu = function (c) {
      var ps = prints(c.f, c.i), cur = pk(c.f, c.i);
      if (!ps) { need(c.f, c.i); return '<div class="mmenu" role="listbox"><p class="note">Loading prints…</p></div>'; }
      var rows = ps.map(function (r) { return { r: r, p: prPrice(r, S.tier) }; }).filter(function (o) { return o.p != null; }).sort(function (a, b) { return a.p - b.p; });
      var ct = '<em class="mct">' + esc(condName()) + '</em>';
      return '<div class="mmenu" role="listbox" aria-label="Prints of ' + esc(c.n) + '">'
        + '<p class="mmh">Prices for ' + esc(condName()) + ' copies</p>'
        + '<button type="button" class="mopt' + (cur ? '' : ' on') + '" data-print="' + c.f + ':' + c.i + ':-1"><span>' + esc(T.name) + ' pick <small>' + esc(label(c)) + '</small></span>' + ct + '<b>' + money(price(c.f, c) || 0) + '</b></button>'
        + rows.map(function (o, j) { var on = cur && cur[1] === o.r[1] && cur[3] === o.r[3] && cur[0] === o.r[0]; return '<button type="button" class="mopt' + (on ? ' on' : '') + '" data-print="' + c.f + ':' + c.i + ':' + ps.indexOf(o.r) + '"><span>' + esc(o.r[3]) + ' <small>' + esc(o.r[1]) + '</small></span>' + ct + '<b>' + money(o.p) + '</b></button>'; }).join('') + '</div>';
    };
    var since = function (c) { var d = M[c.f].since; return d ? fmtDate(d).replace(/, \d{4}$/, '') : 'last week'; };
    var chg = function (c) { return c.ch ? '<em class="mchg ' + (c.ch > 0 ? 'up' : 'dn') + '" title="Cheapest copy, ' + (c.ch > 0 ? 'up' : 'down') + ' ' + Math.abs(c.ch) + '% since ' + since(c) + '">' + (c.ch > 0 ? '&#9650;' : '&#9660;') + Math.abs(c.ch) + '%</em>' : ''; };
    var stepper = function (c, on) { return on ? '<div class="tq" role="group" aria-label="Copies of ' + esc(c.n) + '"><button type="button" data-minus="' + c.f + ':' + c.i + '" aria-label="One fewer">&minus;</button><b>' + on.q + ' in cart</b><button type="button" data-plus="' + c.f + ':' + c.i + '" aria-label="One more">+</button></div>'
      : '<button type="button" class="btn primary add" data-add="' + c.f + ':' + c.i + '">+ Add to cart</button>'; };
    // Card preview (Zack, 2026-12-08: "add preview to read card and add to cart from it"): the art large, its text, price and copies
    var viewer = function () {
      if (!S.view) return '';
      var v = S.view.split(':'), c = BY[v[0]][+v[1]]; if (!c) return '';
      var row = pk(c.f, c.i), p = price(c.f, c, row), t = text(c.f, c.i), on = inCart(c.f, c.i);
      return '<div class="mvov" role="dialog" aria-modal="true" aria-label="' + esc(c.n) + '"><div class="mvbox"><button type="button" class="mvx" id="mvx" aria-label="Close">&times;</button>'
        + '<img src="' + img(c.f, c.i) + '" alt="' + esc(c.n) + '">'
        + '<div class="mvtx"><small>' + (c.f === 'edison' ? 'EDISON' : 'GOAT') + ' · IN ' + c.s + '% OF DECKS</small><h2>' + esc(c.n) + '</h2>'
        + (t ? '<p class="mvk">' + esc(t[1]) + '</p><p class="mvd">' + esc(t[0]).replace(/\n/g, '<br>') + '</p>' : '<p class="note">Loading card text…</p>')
        + '<div class="mvp"><span>' + esc(label(c, row)) + ' · ' + esc(condName()) + '</span><b>' + chg(c) + (p == null ? '–' : money(p)) + '</b></div>'
        + stepper(c, on) + '</div></div></div>';
    };
    var tile = function (c) {
      var row = pk(c.f, c.i), p = price(c.f, c, row), on = inCart(c.f, c.i), open = S.menu === c.f + ':' + c.i;
      return '<div class="it"><button type="button" class="mview" data-view="' + c.f + ':' + c.i + '" aria-label="Open ' + esc(c.n) + '"><img loading="lazy" src="' + img(c.f, c.i) + '" alt=""></button><small>IN ' + c.s + '% OF DECKS</small><b title="' + esc(c.n) + '">' + esc(c.n) + '</b>'
        + '<div class="mprint"><button type="button" class="msel" data-menu="' + c.f + ':' + c.i + '" aria-haspopup="listbox" aria-expanded="' + open + '">' + esc(label(c, row)) + '</button>' + (open ? menu(c) : '') + '</div>'
        + '<div class="pr"><span class="mcond" title="Condition, set once for the whole cart">' + esc(condName()) + '</span><span>' + chg(c) + (p == null ? '–' : money(p)) + '</span></div>'
        // Copies (Zack, 2026-12-08: "need to be able to add multiple copies"): once in the cart, the button becomes a - N + stepper
        + stepper(c, on) + '</div>';
    };
    var cl = function (o) {
      var p = price(o.x.f, o.c, o.x.pr);
      return '<div class="cl"><span class="cn">' + esc(o.c.n) + '<small>' + (o.x.f === 'edison' ? 'EDISON' : 'GOAT') + ' · ' + esc(label(o.c, o.x.pr)) + '</small></span>'
        + '<span class="qty"><button type="button" data-minus="' + o.x.f + ':' + o.c.i + '" aria-label="One fewer">&minus;</button><b>' + o.x.q + '</b><button type="button" data-plus="' + o.x.f + ':' + o.c.i + '" aria-label="One more">+</button></span>'
        + '<span class="p">' + (p == null ? '–' : money(p * o.x.q)) + '</span></div>';
    };
    var chk = function (on, data, text, n) { return '<button type="button" class="mchk' + (on ? ' on' : '') + '" ' + data + ' aria-pressed="' + on + '"><i></i>' + text + (n != null ? '<small>' + n + '</small>' : '') + '</button>'; };
    var side = '<aside class="bpanel mside' + (S.side ? ' open' : '') + '" id="mside">'
      + '<div class="mf"><label>Format</label><div class="mseg">' + FMTS.map(function (f) { return '<button type="button" class="' + (S.fmt === f[0] ? 'on' : '') + '" data-fmt="' + f[0] + '" aria-pressed="' + (S.fmt === f[0]) + '">' + (f[0] === 'all' ? 'All' : f[1]) + '</button>'; }).join('') + '</div></div>'
      + '<div class="mf"><label>Build</label>' + TORDER.map(function (i) { return TIERS[i]; }).map(function (t) { var on = t.id === S.tier; return '<button type="button" class="mrad' + (on ? ' on' : '') + '" data-tier="' + t.id + '" aria-pressed="' + on + '"><i></i>' + t.name + '<small>' + (t.id === 'tournament' ? (S.cap ? 'up to $' + S.cap : 'no cap') : t.hint) + '</small></button>'; }).join('')
      + (S.tier === 'tournament' ? '<select id="mcap" aria-label="Tournament: highest rarity up to">' + CAPS.map(function (c) { return '<option value="' + c + '"' + (c === S.cap ? ' selected' : '') + '>' + (c ? 'Up to $' + c + ' each' : 'No price cap') + '</option>'; }).join('') + '</select>' : '') + '</div>'
      + '<div class="mf mchips"><label>Show</label>' + chk(!S.staples && !S.kinds.length && !searching(), 'data-all="1"', 'All cards', cardsOf().length) + chk(S.staples && !searching(), 'data-staples="1"', 'Staples only', cardsOf().filter(function (c) { return c.s >= 25; }).length)
      + KINDS.map(function (x) { return chk(S.kinds.indexOf(x[0]) > -1, 'data-kind="' + x[0] + '"', x[1], count(function (c) { return c.k === x[0]; })); }).join('') + '</div>'
      + '<div class="mf mchips"><label>Rarity</label>' + RGRP.map(function (g, i) { return chk(S.rar.indexOf(i) > -1, 'data-rar="' + i + '"', g, count(function (c) { return c.rb & (1 << i); })); }).join('') + '</div>'
      + '<div class="mf"><label for="mcond">Condition · whole cart</label><select id="mcond">' + CONDS.map(function (c) { return '<option value="' + c[0] + '"' + (c[0] === cond() ? ' selected' : '') + '>' + c[1] + '</option>'; }).join('') + '</select><small class="note">For the whole cart.</small></div>'
      + ((S.kinds.length || S.rar.length) ? '<button type="button" class="linkish" id="mreset">Clear filters</button>' : '')
      + '</aside>';
    var cartIn = '<div class="mch"><h2>Your cart</h2><small>' + tot.n + ' ' + (tot.n === 1 ? 'CARD' : 'CARDS') + '</small></div>'
      + (tot.its.length ? '<div class="mcl">' + tot.its.map(cl).join('') + '</div><div class="mshare"><button type="button" class="linkish" id="mclr">Clear cart</button><button type="button" class="linkish" id="mshare">' + (S.copied ? '&#10003; Link copied' : 'Copy a link to this cart') + '</button></div>' : '<p class="note" style="margin:0">Your cart is empty. Tap + Add on any card.</p>')
      + (tot.n ? '<div class="bline"><span>Card prices</span><b>' + money(tot.t) + '</b></div><div class="bline"><span>Shipping (est.)</span><b>' + money(tot.ship) + '</b></div><div class="btot"><span>Estimated total</span><b>' + money(tot.t + tot.ship) + '</b></div>' : '')
      + '<button type="button" class="btn primary bgo" id="mgo"' + (tot.n ? '' : ' disabled') + '>Send to TCGplayer &#8599;</button>'
      // Estimate line right under the Send button (Zack, 2026-12-08)
      + '<p class="note" style="margin:0;font-size:12.5px"><b>Estimate only.</b> TCGplayer prices from ' + fmtDate(M.date) + '. Your cart may differ.</p>'
      + '<p class="note" style="margin:0;font-size:12.5px">On TCGplayer, tick ' + esc(condName()) + ', then Add to Cart.</p>'
      + '<p class="note" style="margin:0;font-size:12.5px">' + AFF_NOTE + '</p>';
    // Top-bar layout (Zack picked it 2026-12-08: the default; ?side=1 shows the old side filters): filters as dropdown buttons across the
    // top like TCGplayer's search page, the cart at the right end of the same bar, cards full width underneath.
    if (S.bar) {
      var nf = S.kinds.length + S.rar.length + (S.staples ? 1 : 0);
      var pop = function (id, label, on, body, right) { var open = S.pop === id; return '<div class="mpw' + (right ? ' r' : '') + '"><button type="button" class="mpill' + (on ? ' act' : '') + (open ? ' open' : '') + '" data-pop="' + id + '" aria-expanded="' + open + '">' + label + '<i class="mchev" aria-hidden="true"></i></button>' + (open ? '<div class="mpop' + (id === 'cart' ? ' mpcart' : '') + '">' + body + '</div>' : '') + '</div>'; };
      var showLab = S.staples ? 'Staples' : S.kinds.length ? KINDS.filter(function (x) { return S.kinds.indexOf(x[0]) > -1; }).map(function (x) { return x[1]; }).join(', ') : 'All cards';
      var rarLab = S.rar.length === 1 ? RGRP[S.rar[0]] : S.rar.length ? 'Rarity · ' + S.rar.length : 'Rarity';
      var mf = side.replace(/^<aside[^>]*>/, '').replace(/<\/aside>$/, '').split('<div class="mf');
      var sec = function (n) { return '<div class="mf' + mf[n]; };
      var deckMenu = function () {
        var q = S.dq.trim().toLowerCase(), fs = S.fmt === 'all' ? ['goat', 'edison'] : [S.fmt];
        return '<div class="mdeck"><input type="search" id="mdq" placeholder="Find a deck" autocomplete="off" value="' + esc(S.dq) + '">'
          + '<div class="mdl"><button type="button" class="mrad' + (S.deck ? '' : ' on') + '" data-deck=""><i></i>Any deck</button>'
          + fs.map(function (f) { var ds = DECKS.filter(function (d) { return d.f === f && (!q || d.n.toLowerCase().indexOf(q) > -1); }); return ds.length ? '<p class="mdh">' + (f === 'edison' ? 'Edison' : 'Goat') + ' decks</p>' + ds.map(function (d) { var id = d.f + ':' + d.n, on = S.deck === id; return '<button type="button" class="mrad' + (on ? ' on' : '') + '" data-deck="' + esc(id) + '"><i></i>' + esc(d.n) + '<small>' + esc(d.t) + '</small></button>'; }).join('') : ''; }).join('') + '</div></div>';
      };
      var opts = function (list, cur, attr) { return '<div class="mf mchips">' + list.map(function (x) { var on = x[0] === cur; return '<button type="button" class="mrad' + (on ? ' on' : '') + '" ' + attr + '="' + x[0] + '" aria-pressed="' + on + '"><i></i>' + x[1] + '</button>'; }).join('') + '</div>'; };
      var barH = '<div class="mbar"><div class="mbrow"><div class="mbf">'
        + pop('fmt', '<small>Format</small>' + (S.fmt === 'all' ? 'All' : fmtName(S.fmt)), S.fmt !== 'all', opts(FMTS, S.fmt, 'data-fmt'))
        + pop('deck', '<small>Deck</small><span class="mdk">' + (deckOf() ? esc(deckOf().n) : 'Any') + '</span>', !!deckOf(), deckMenu())
        + pop('build', '<small>Build</small>' + T.name + (S.tier === 'tournament' ? (S.cap ? ' · up to $' + S.cap : ' · no cap') : ''), true, sec(2))
        + pop('show', '<small>Show</small>' + esc(showLab), S.staples || S.kinds.length, sec(3))
        + pop('rar', esc(rarLab), S.rar.length, sec(4))
        + pop('cond', '<small>Condition</small>' + esc(condName()), true, sec(5).replace(/<small class="note">[^<]*<\/small>/, '').replace(/<button[^>]*id="mreset"[^>]*>[^<]*<\/button>/, ''))
        + pop('sort', '<small>Sort</small>' + SORTS.find(function (x) { return x[0] === S.sort; })[1].replace('Name: ', '').replace('Price: ', 'Price '), S.sort !== 'played', opts(SORTS, S.sort, 'data-sort'))
        + '</div>'
        + pop('cart', '<span class="mbcart"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M3 4h2l2.4 11.2a2 2 0 0 0 2 1.6h7.7a2 2 0 0 0 2-1.5L21 8H6"/><circle cx="10" cy="20" r="1.4"/><circle cx="17" cy="20" r="1.4"/></svg>Cart <b>' + tot.n + '</b>' + (tot.n ? ' · ' + money(tot.t + tot.ship) : '') + '</span>', tot.n, '<div class="bpanel buysum mcart">' + cartIn + '</div>', true)
        + '</div></div>';
      var dk = deckOf();
      var head2 = dk ? list.length + ' cards in ' + dk.n + ' (' + (dk.f === 'edison' ? 'Edison' : 'Goat') + ')' : searching() ? list.length + ' matching ' + fname + ' cards' : list.length + ' ' + fname + (S.staples ? ' staples' : ' cards') + (pages > 1 ? ' · page ' + (S.pg + 1) + ' of ' + pages : '');
      host.innerHTML = '<div class="mkt mkbar">' + barH
        + (S.shared ? '<p class="mshared">This cart came from a shared link. <button type="button" class="linkish" id="mshok">OK</button></p>' : '') + '<div class="mrow2"><p class="mcount">' + esc(head2) + '<span class="mbdate" title="TCGplayer prices, refreshed every day">Prices updated ' + fmtDate(M.date).replace(/, \d{4}$/, '') + '</span>' + (S.kinds.length || S.rar.length || S.staples || S.deck ? ' <button type="button" class="linkish mbclr" id="mreset">Clear filters</button>' : '') + '</p><input type="search" id="mq" placeholder="Search a card name" autocomplete="off" value="' + esc(S.q) + '">' + (dk ? '<button type="button" class="btn primary mdeckadd" id="mdeckadd">+ Add the whole deck</button>' : '') + '</div>'
        + '<section class="mgrid">' + (list.length ? '<div class="mcards">' + list.slice(S.pg * PAGE, S.pg * PAGE + PAGE).map(tile).join('') + '</div>' + pager(pages) : '<p class="note">No ' + fname + ' card matches. Try clearing a filter.</p>') + '</section></div>' + viewer();
      if (focus === 'mq') { var q0 = document.getElementById('mq'); if (q0) { q0.focus(); try { q0.setSelectionRange(q0.value.length, q0.value.length); } catch (er) {} } }
      banner(); fit(); return;
    }
    var heading = searching() ? list.length + ' matching ' + fname + ' cards' : list.length + ' ' + fname + (S.staples ? ' staples' : ' cards') + (pages > 1 ? ' · page ' + (S.pg + 1) + ' of ' + pages : '');
    host.innerHTML = '<div class="mkt">' + side
      + '<section class="mgrid"><div class="mtools"><input type="search" id="mq" placeholder="Search a card name" autocomplete="off" value="' + esc(S.q) + '">'
      + '<button type="button" class="btn mfbtn" id="mfbtn" aria-controls="mside" aria-expanded="' + S.side + '">Filters · ' + T.name + (S.kinds.length + S.rar.length ? ' · ' + (S.kinds.length + S.rar.length) : '') + '</button>'
      + '<select id="msort" aria-label="Sort">' + SORTS.map(function (s) { return '<option value="' + s[0] + '"' + (s[0] === S.sort ? ' selected' : '') + '>' + s[1] + '</option>'; }).join('') + '</select></div>'
      + '<p class="mcount">' + esc(heading) + '</p>'
      + (list.length ? '<div class="mcards">' + list.slice(S.pg * PAGE, S.pg * PAGE + PAGE).map(tile).join('') + '</div>' + pager(pages)
        : '<p class="note">No ' + fname + ' card matches. Try clearing a filter.</p>')
      + '</section>'
      + '<aside class="bpanel buysum mcart">' + cartIn + '</aside></div>'
      + '<div class="buybar"><div><b>' + (tot.n ? money(tot.t + tot.ship) : tot.n + ' cards') + '</b><small>' + (tot.n ? 'est. · ' + tot.n + ' cards · ' + T.name : T.name) + '</small></div><button type="button" class="btn primary" id="mgo2"' + (tot.n ? '' : ' disabled') + '>Send to TCGplayer &#8599;</button></div>';
    if (focus === 'mq') { var q = document.getElementById('mq'); if (q) { q.focus(); try { q.setSelectionRange(q.value.length, q.value.length); } catch (er) {} } }
    banner(); fit();
  }
  var toggle = function (a, v) { var i = a.indexOf(v); if (i > -1) a.splice(i, 1); else a.push(v); };
  host.addEventListener('click', function (e) {
    var b = e.target.closest('button');
    if (!b && S.view && e.target.classList.contains('mvov')) { S.view = null; render(); return; }
    if (!b) { if ((S.menu && !e.target.closest('.mmenu')) || (S.pop && !e.target.closest('.mpop'))) { if (!e.target.closest('.mmenu')) S.menu = null; if (!e.target.closest('.mpop')) S.pop = null; render(); } return; }
    if (S.pop && !b.closest('.mpop') && !b.dataset.pop) S.pop = null;
    if (b.dataset.pop) { S.pop = S.pop === b.dataset.pop ? null : b.dataset.pop; render(); return; }
    if (b.dataset.menu) { var key = b.dataset.menu; S.menu = S.menu === key ? null : key; render(); return; }
    if (b.dataset.print) {
      var a = b.dataset.print.split(':'), pf0 = a[0], id = +a[1], j = +a[2], ps = prints(pf0, id) || [], row = j < 0 ? null : ps[j], kk = pf0 + ':' + id;
      if (row) S.pick[kk] = row; else delete S.pick[kk];
      var it = inCart(pf0, id); if (it) { if (row) it.pr = row; else delete it.pr; save(); }
      S.menu = null; render(); return;
    }
    if (S.menu) S.menu = null;
    if (b.dataset.fmt) { S.fmt = b.dataset.fmt; S.pg = 0; S.pop = null; save(); render(); return; }
    if (b.dataset.deck != null) { S.deck = b.dataset.deck || null; S.pg = 0; S.pop = null; render(); return; }
    if (b.id === 'mdeckadd') { var dk2 = deckOf(); if (dk2) { dk2.c.forEach(function (e) { var x = inCart(dk2.f, e[0]); if (x) x.q = Math.max(x.q, e[1]); else { var o2 = { f: dk2.f, i: e[0], q: e[1] }, r2 = pk(dk2.f, e[0]); if (r2) o2.pr = r2; S.items.push(o2); } }); save(); S.pop = 'cart'; render(); } return; }
    if (b.dataset.sort) { S.sort = b.dataset.sort; S.pg = 0; S.pop = null; render(); return; }
    if (b.dataset.tier) { S.tier = b.dataset.tier; S.pick = {}; S.pop = null; save(); render(); return; }
    if (b.dataset.view) { S.view = b.dataset.view; S.menu = null; S.pop = null; render(); var x0 = document.getElementById('mvx'); if (x0) x0.focus(); return; }
    if (b.id === 'mvx') { S.view = null; render(); return; }
    if (b.id === 'mshok') { S.shared = false; render(); return; }
    if (b.id === 'mshare') { var u = shareUrl(), done = function () { S.copied = true; render(); setTimeout(function () { S.copied = false; render(); }, 2500); };
      if (navigator.clipboard) navigator.clipboard.writeText(u).then(done, function () { prompt('Copy this link', u); }); else prompt('Copy this link', u); return; }
    if (b.dataset.staples) { S.staples = !S.staples; S.q = ''; S.pg = 0; save(); render(); return; }
    if (b.dataset.kind) { toggle(S.kinds, b.dataset.kind); S.pg = 0; render(); return; }
    if (b.dataset.rar) { toggle(S.rar, +b.dataset.rar); S.pg = 0; render(); return; }
    if (b.dataset.add) { var ad = b.dataset.add.split(':'), af = ad[0], id2 = +ad[1], it2 = inCart(af, id2); if (it2) S.items = S.items.filter(function (x) { return x !== it2; }); else { var o = { f: af, i: id2, q: 1 }, r = pk(af, id2); if (r) o.pr = r; S.items.push(o); } save(); render(); return; }
    var pm = b.dataset.plus || b.dataset.minus;
    if (pm) { var p2 = pm.split(':'), x = inCart(p2[0], +p2[1]); if (x) { x.q = Math.max(0, Math.min(9, x.q + (b.dataset.plus ? 1 : -1))); S.items = S.items.filter(function (y) { return y.q > 0; }); save(); render(); } return; }
    if (b.id === 'mfbtn') { S.side = !S.side; render(); return; }
    if (b.id === 'mreset') { S.kinds = []; S.rar = []; S.deck = null; if (S.bar) S.staples = false; S.pg = 0; render(); return; }
    if (b.dataset.pg != null) { S.pg = +b.dataset.pg; render(); var g = document.querySelector('.mgrid'); if (g && g.getBoundingClientRect().top < 0) g.scrollIntoView({ block: 'start' }); return; }
    if (b.dataset.all) { S.staples = false; S.kinds = []; S.q = ''; S.pg = 0; save(); render(); return; }
    if (b.id === 'mclr') { S.items = []; save(); render(); return; }
    if (b.id === 'mgo' || b.id === 'mgo2') { if (totals().n) nudge(); return; }
    render();
  });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && (S.menu || S.pop || S.view)) { S.menu = null; S.pop = null; S.view = null; render(); } });
  document.addEventListener('click', function (e) { if (S.pop && e.target.isConnected && !host.contains(e.target)) { S.pop = null; render(); } });
  host.addEventListener('change', function (e) {
    var t = e.target;
    if (t.id === 'mcap') { S.cap = +t.value; save(); render(); }
    if (t.id === 'mcond') { S.cond = t.value; save(); render(); }
    if (t.id === 'msort') { S.sort = t.value; render(); }
  });
  var qt;
  host.addEventListener('input', function (e) {
    if (e.target.id === 'mdq') { S.dq = e.target.value; render(); var d0 = document.getElementById('mdq'); if (d0) { d0.focus(); d0.setSelectionRange(d0.value.length, d0.value.length); } return; }
    if (e.target.id !== 'mq') return;
    S.q = e.target.value; S.pg = 0; clearTimeout(qt); qt = setTimeout(render, 150);
  });
  // The two-step pop-up and the return banner, the same as Build & buy (Zack, 2026-12-02, option A)
  function nudge() {
    var t = totals(), tot = money(t.t + t.ship);
    var o = document.createElement('div'); o.className = 'bkov'; o.setAttribute('role', 'dialog'); o.setAttribute('aria-modal', 'true'); o.setAttribute('aria-labelledby', 'bkh');
    o.innerHTML = '<div class="bkbox"><h2 id="bkh">Two steps on TCGplayer</h2><p class="bksub">Your cart opens in a new tab.</p>'
      + '<div class="bkstep"><i>1</i><div><b>Tick ' + esc(condName()) + ', then tap Add to Cart</b><span>The condition applies to every card.</span></div></div>'
      + '<div class="bkstep"><i>2</i><div><b>Tap Optimize my cart</b><span>It moves your cards to fewer sellers.</span></div></div>'
      + '<p class="bkwarn"><b>Don\'t skip step 2.</b> Before Optimize, shipping alone can cost more than our whole ' + esc(tot) + ' estimate.</p>'
      + '<p class="bksub bkfine">Our total is an estimate. Your optimized cart can still come out higher or lower.</p>'
      + '<button type="button" class="btn primary" id="bkgo">Got it, open TCGplayer &#8599;</button><button type="button" class="linkish bkno" id="bkno">Cancel</button></div>';
    document.body.appendChild(o);
    var onKey = function (e) { if (e.key === 'Escape') shut(); }, shut = function () { o.remove(); document.removeEventListener('keydown', onKey); };
    document.addEventListener('keydown', onKey); o.onclick = function (e) { if (e.target === o) shut(); };
    document.getElementById('bkno').onclick = shut;
    document.getElementById('bkgo').onclick = function () { window.open(url(), '_blank', 'noopener'); S.sent = tot; shut(); banner(); scrollTo(0, 0); };
    document.getElementById('bkgo').focus();
  }
  function banner() {
    if (!S.sent || document.getElementById('bkban')) return; var h = host.querySelector('.mkt'); if (!h) return;
    var b = document.createElement('div'); b.id = 'bkban'; b.className = 'bkban'; b.setAttribute('role', 'status');
    b.innerHTML = '<div><b>Step 2: Optimize your cart</b><span>Back from TCGplayer? Tap Optimize to get close to our ' + esc(S.sent) + ' estimate. Skipping it can double what you pay.</span></div><a data-out href="' + tcgOut('https://www.tcgplayer.com/cart/optimizer') + '" target="_blank" rel="noopener sponsored">Optimize my cart &#8599;</a><button type="button" aria-label="Close">&times;</button>';
    h.before(b); b.querySelector('button').onclick = function () { S.sent = null; b.remove(); };
  }
  render();
  // Guided tour (Zack, 2026-12-11: "we should do a guided tour of both marketplace and deck pages"): once per browser
  // (/tour.js, lr:tour:mkt); the Tour button by the heading runs it again
  if (window.LRTour) {
    var K = 'Marketplace tour', steps = [
      { el: '.mbar', kicker: K, title: 'Find your cards', text: 'Pick a format, a build and the rarity you want. Staples is on by default; turn it off to see every legal card.' },
      { el: '.mcards > .it', kicker: K, title: 'Pick a print and add it', text: 'Each card shows its cheapest print for the build. Open the menu to pick another print, then tap Add to cart.' },
      { el: '.mbcart', kicker: K, title: 'Send your cart', text: 'Your cart stays here while you shop. When you&#39;re done, send it to TCGplayer in one tap.' }];
    var h1 = document.querySelector('.pagehead h1');
    if (h1 && !document.getElementById('mktour')) { var tb = document.createElement('button'); tb.type = 'button'; tb.id = 'mktour'; tb.className = 'lrtour-btn'; tb.textContent = 'Tour'; tb.setAttribute('aria-label', 'Take the marketplace tour'); tb.style.marginLeft = '12px'; tb.onclick = function () { LRTour.start('mkt', steps); }; h1.appendChild(tb); }
    LRTour.auto('mkt', steps);
  }
})();
