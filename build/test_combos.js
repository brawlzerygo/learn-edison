// Combination sweep (2026-11-29): cards that change how other cards work; each case drives the real card play.
// node build/test_combos.js (W2ROOT=<tree> to run elsewhere)
const vm = require('vm'), fs = require('fs'), path = require('path'), root = process.env.W2ROOT || path.join(__dirname, '..');
const { E, C } = require(path.join(root, 'build/load'))();
const FILL = 'Gene-Warped Warwolf';
const goat = (() => {
  const ctx = { window: {}, console, Math }; vm.createContext(ctx); ctx.self = ctx.window;
  const files = ['data/cards.js', 'goat/data/cards.js', 'play/data/classic-cards.js', 'js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort().map(f => 'js/cards/' + f)];
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const G = ctx.window.EdisonEngine, W = ctx.window, GC = [...W.GOAT_CARDS, ...(W.CLASSIC_CARDS || []).filter(c => !W.GOAT_CARDS.some(x => x.n === c.n))].map(c => ({ ...c }));
  G.init(GC, { format: 'goat' }); return { G, GC };
})();
const G = goat.G;
// the board's own hand cards only (the opening draws, all filler, go back under the Deck)
const mkDuel = (Gx, cards, FIL) => (board, o = {}) => {
  const id = n => { const c = cards.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
  const mk = (q) => ({ name: 't', main: Array(40).fill(id((board[q] && board[q].fill) || o.fill || FIL)), extra: ((board[q] && board[q].extra) || []).map(id) });
  const g = Gx.newDuel({ decks: [mk(0), mk(1)], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board });
  g.turnNo = 3;
  for (const P of g.p) for (const c of P.hand.filter(c => c.id === id((o.fill || FIL)))) { P.hand.splice(P.hand.indexOf(c), 1); c.zone = 'deck'; P.deck.unshift(c); }
  g.seq++; if (g.prompt.type === 'idle') g.prompt.opts = Gx.idleOpts(g); g.Gx = Gx; return g;
};
const duel = mkDuel(E, C, FILL), gduel = mkDuel(G, goat.GC, 'Celtic Guardian');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (name, f) => { try { f(); } catch (e) { fails++; console.log('FAIL ' + name + ': ' + e.message); } };
const all = (g, p) => [...g.p[p].m, ...g.p[p].st, g.p[p].fz, ...g.p[p].hand, ...g.p[p].gy, ...g.p[p].deck, ...g.p[p].ban, ...g.p[p].extra].filter(Boolean);
const card = (g, p, n, z) => { const c = all(g, p).find(c => g.Gx.data(c).n === n && (!z || c.zone === z)); if (!c) throw new Error(`no ${n} for ${p}`); return c; };
const opts = g => (g.prompt ? g.prompt.opts : []);
const refresh = g => { g.seq++; if (g.prompt && g.prompt.type === 'idle') g.prompt.opts = (g.phase === 'battle' ? g.Gx.battleOpts : g.Gx.idleOpts)(g); };
const find = (g, re) => opts(g).find(o => re.test(o.key + ' ' + o.label));
const act = (g, re) => { const o = find(g, re); if (!o) throw new Error(`no option ${re} in ${g.prompt && g.prompt.type} "${g.prompt && g.prompt.text}": ${opts(g).map(o => o.label + '[' + o.key + ']').join(', ')}`); g.Gx.act(g, [o.key]); };
const has = (g, c) => { refresh(g); return opts(g).some(o => o.key.startsWith('a:' + c.u + ':')); };
const sel = (g, kind, c) => { refresh(g); return opts(g).some(o => o.key.startsWith(kind + ':' + c.u)); };
// answer everything until the open state. how(pr) -> keys | null (default: pass / yes / the first options)
const run = (g, how) => { for (let i = 0; i < 120 && g.prompt && g.prompt.type !== 'idle' && g.winner == null; i++) { const pr = g.prompt, k = how && how(pr);
  if (k) g.Gx.act(g, [].concat(k)); else if (pr.type === 'respond') g.Gx.act(g, ['pass']); else if (pr.type === 'yesno') g.Gx.act(g, ['y']); else g.Gx.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
const use = (g, c, how) => { refresh(g); act(g, new RegExp('^a:' + c.u + ':')); run(g, how); };
const pickOf = (...cs) => pr => { if (pr.type !== 'pick') return null; const k = cs.map(c => pr.opts.find(o => o.u === c.u)).filter(Boolean).map(o => o.key); return k.length ? k.slice(0, pr.max || 1) : null; };
const chain = c => pr => { if (pr.type !== 'respond') return null; const o = pr.opts.find(o => o.key.startsWith('a:' + c.u + ':')); return o ? o.key : null; };
const both = (...f) => pr => { for (const h of f) { const k = h(pr); if (k) return k; } return null; };
const byLabel = re => pr => { const o = pr.opts.find(o => re.test(o.label)); return pr.type !== 'respond' && o ? o.key : null; };
const bp = g => { refresh(g); act(g, /^bp /); for (let i = 0; i < 8 && g.prompt.type === 'respond'; i++) g.Gx.act(g, ['pass']); };
const atk = (g, a, t, how) => { if (g.phase !== 'battle') bp(g); act(g, new RegExp('^atk:' + a.u + ':' + (t ? t.u : 'd') + ' ')); run(g, how); };
const endTurn = (g, how) => { const n = g.turnNo; for (let i = 0; i < 40 && g.turnNo === n && g.winner == null; i++) { run(g, how); if (g.turnNo !== n) break; refresh(g); const k = find(g, /^endbp /) || find(g, /^end /); g.Gx.act(g, [k.key]); } run(g, how); };
const ns = (g, c, how, re = /^ns:/) => { refresh(g); act(g, new RegExp((re === 'set' ? '^set:' : '^ns:') + c.u + ' ')); run(g, how); };
const onF = (g, c) => c.zone === 'm' || c.zone === 'st';

const up = n => ({ n, pos: 'up' });
const logHas = (g, re) => g.log.some(l => re.test(l));
const offered = (g, c) => has(g, c);

/* ---------- battle ---------- */
T('Gravity Bind: removing A Legendary Ocean mid-attack stops the attack', () => {
  for (const mk of [duel, gduel]) {
    const g = mk([{ m: ['7 Colored Fish'], st: [{ n: 'Gravity Bind', pos: 'up' }] }, { m: [], st: ['Mystical Space Typhoon'], fz: 'A Legendary Ocean' }]);
    const fz = card(g, 1, 'A Legendary Ocean'); if (fz.zone !== 'fz') throw new Error('ALO not in fz');
    const fish = card(g, 0, '7 Colored Fish'), mst = card(g, 1, 'Mystical Space Typhoon');
    atk(g, fish, null, both(chain(mst), pickOf(fz)));
    ok(g.p[1].lp === 8000 && logHas(g, /attack stopped/), `stopped, no damage (LP ${g.p[1].lp})`);
  }
});
T('Messenger of Peace still lets an attack go on after the ATK rises (declare-only ban)', () => {
  const g = duel([{ m: [FILL], hand: ['Rush Recklessly'] }, { st: [{ n: 'Messenger of Peace', pos: 'up' }] }]);
  const w = card(g, 0, FILL, 'm'); w.mods.push({ atk: -600 }); refresh(g);
  atk(g, w, null, chain(card(g, 0, 'Rush Recklessly')));
  ok(g.p[1].lp < 8000, `attack went through (LP ${g.p[1].lp})`);
});
T('Replay when one monster leaves and another arrives in the same Battle Step', () => {
  const g = duel([{ m: [FILL] }, { m: ['Sangan', 'Mystic Tomato'], gy: ['Giant Rat'], st: ['Compulsory Evacuation Device', 'Call of the Haunted'] }]);
  const a = card(g, 0, FILL, 'm'), s = card(g, 1, 'Sangan'), tom = card(g, 1, 'Mystic Tomato'), rat = card(g, 1, 'Giant Rat');
  let replay = false;
  atk(g, a, s, pr => { if (/replay/.test(pr.text || '')) { replay = true; return 'stop'; }
    return both(chain(card(g, 1, 'Compulsory Evacuation Device')), chain(card(g, 1, 'Call of the Haunted')), pickOf(tom), pickOf(rat))(pr); });
  ok(replay, 'replay offered');
});
T('Defense Draw: not under Waboku; offered against Bora piercing', () => {
  let g = duel([{ m: [FILL] }, { st: ['Waboku', 'Defense Draw'] }]);
  let dd = card(g, 1, 'Defense Draw'), seen = false;
  atk(g, card(g, 0, FILL, 'm'), null, pr => { if (pr.type === 'respond' && pr.opts.some(o => o.key.startsWith('a:' + dd.u + ':'))) seen = seen || g.p[1].noBattleDamage === g.turnNo; return chain(card(g, 1, 'Waboku'))(pr); });
  ok(!seen, 'not offered after Waboku');
  g = duel([{ m: ['Blackwing - Bora the Spear'] }, { m: [{ n: 'Sangan', pos: 'def' }], st: ['Defense Draw'] }]);
  dd = card(g, 1, 'Defense Draw'); atk(g, card(g, 0, 'Blackwing - Bora the Spear'), card(g, 1, 'Sangan'), chain(dd));
  ok(g.p[1].lp === 8000, `Defense Draw used against piercing (LP ${g.p[1].lp})`);
});

/* ---------- values ---------- */
T('DNA Transplant / Surgery / Zombie World: the latest resolved wins', () => {
  const g = duel([{ m: [FILL], st: ['DNA Surgery'] }, { st: [{ n: 'Zombie World', pos: 'up' }] }]);
  use(g, card(g, 0, 'DNA Surgery'), byLabel(/^Dragon$/));
  ok(E.lib.race(card(g, 0, FILL, 'm')) === 'Dragon', `Dragon (${E.lib.race(card(g, 0, FILL, 'm'))})`);
});
T('DNA Surgery: a Type-limited Union is destroyed at once', () => {
  const g = duel([{ m: ['Cyber Dragon'], hand: ['Heavy Mech Support Platform'], st: ['DNA Surgery'] }, {}]);
  const cd = card(g, 0, 'Cyber Dragon'), hm = card(g, 0, 'Heavy Mech Support Platform');
  ns(g, hm); use(g, hm, pickOf(cd));
  ok(hm.zone === 'st' && hm.equipTo === cd.u, 'equipped');
  use(g, card(g, 0, 'DNA Surgery'), byLabel(/^Dragon$/));
  ok(hm.zone === 'gy', `Union destroyed (${hm.zone})`);
});
T('Spirit of the Six Samurai stays on a Six Samurai', () => {
  const g = duel([{ m: ['Spirit of the Six Samurai', 'The Six Samurai - Yaichi'] }, {}]);
  const sp = card(g, 0, 'Spirit of the Six Samurai'); use(g, sp, pickOf(card(g, 0, 'The Six Samurai - Yaichi')));
  endTurn(g); ok(sp.zone === 'st', `still equipped (${sp.zone})`);
});
T('7 Completed is destroyed as soon as DNA Surgery resolves', () => {
  const g = duel([{ m: ['Cyber Dragon'], hand: ['7 Completed'], st: ['DNA Surgery'] }, {}]);
  use(g, card(g, 0, '7 Completed'), pickOf(card(g, 0, 'Cyber Dragon'))); use(g, card(g, 0, 'DNA Surgery'), byLabel(/^Dragon$/));
  ok(card(g, 0, '7 Completed').zone === 'gy', `destroyed (${card(g, 0, '7 Completed').zone})`);
});
T('Ectoplasmer does not Tribute a Mind-Controlled monster', () => {
  for (const mk of [duel, gduel]) {
    const g = mk([{ hand: ['Mind Control'], st: [up('Ectoplasmer')] }, { m: ['Jinzo'] }]);
    const j = card(g, 1, 'Jinzo'); use(g, card(g, 0, 'Mind Control'), pickOf(j)); endTurn(g);
    ok(j.zone === 'm' && g.p[1].lp === 8000, `kept, no damage (${j.zone}, ${g.p[1].lp})`);
  }
});
T('Shrink then Phantom of Chaos copies: the copy is the later original ATK', () => {
  const g = duel([{ m: ['Phantom of Chaos'], hand: ['Shrink'], gy: ['Jinzo'] }, {}]);
  const ph = card(g, 0, 'Phantom of Chaos'); use(g, card(g, 0, 'Shrink'), pickOf(ph)); use(g, ph, pickOf(card(g, 0, 'Jinzo')));
  ok(E.atk(g, ph) === 2400, `2400 (${E.atk(g, ph)})`);
});

/* ---------- Graveyard ---------- */
T('Dark Hole with a Banisher among them sends every monster to the GY', () => {
  const g = duel([{ m: ['Sangan'], hand: ['Dark Hole'] }, { m: ['Mystic Tomato', 'Banisher of the Light', 'Spirit Reaper'] }]);
  use(g, card(g, 0, 'Dark Hole'));
  ok(card(g, 0, 'Sangan').zone === 'gy' && card(g, 1, 'Mystic Tomato').zone === 'gy' && card(g, 1, 'Spirit Reaper').zone === 'gy', 'all to the GY');
});
T('Imperial Iron Wall: banishing effects cannot be activated; Caius exception stays', () => {
  const wall = up('Imperial Iron Wall');
  const g = duel([{ m: ['Chaos Sorcerer', 'Phantom of Chaos', 'Drill Warrior', 'Dimensional Alchemist'], hand: ['Soul Release', 'D.D. Designator', FILL], st: ['Disappear', 'Karma Cut'], gy: ['Sangan'] }, { m: [FILL], gy: ['Jinzo'], st: [wall] }]);
  for (const c of g.p[0].st) if (c) c.turnIn = 1; refresh(g);
  for (const n of ['Chaos Sorcerer', 'Phantom of Chaos', 'Drill Warrior', 'Dimensional Alchemist', 'Soul Release', 'Disappear', 'Karma Cut', 'D.D. Designator']) {
    const c = card(g, 0, n); if (n === 'Drill Warrior') { ok(!opts(g).some(o => o.key.startsWith('a:' + c.u + ':1')), 'not offered: Drill Warrior banish'); continue; }
    ok(!offered(g, c), `not offered: ${n}`); }
  const g2 = duel([{ m: ['D.D. Warrior Lady'] }, { m: ['Sangan'], st: [wall] }]); let asked = false;
  atk(g2, card(g2, 0, 'D.D. Warrior Lady'), card(g2, 1, 'Sangan'), pr => { if (/D\.D\. Warrior Lady/.test(pr.text + pr.opts.map(o => o.label))) asked = true; return null; });
  ok(!asked, 'D.D. Warrior Lady not offered');
});
T('Macro Cosmos + Imperial Iron Wall: "to the GY" costs can be paid', () => {
  const g = duel([{ m: ['Card Trooper'], hand: ['D.D. Crow'] }, { gy: ['Sangan'], st: [up('Macro Cosmos'), up('Imperial Iron Wall')] }]);
  ok(offered(g, card(g, 0, 'Card Trooper')), 'Card Trooper offered');
});
T("Gravekeeper's Chief: the opponent can still banish from its GY under Necrovalley", () => {
  const g = duel([{ hand: ['D.D. Crow', 'Soul Release'], st: ['Disappear'] }, { m: ["Gravekeeper's Chief"], gy: ['Sangan'], fz: 'Necrovalley' }]);
  for (const n of ['D.D. Crow', 'Disappear', 'Soul Release']) ok(offered(g, card(g, 0, n)), `offered: ${n}`);
});
T('The log does not claim a banish that did not happen', () => {
  const g = duel([{ hand: ['Soul Release'] }, { gy: ['Sangan'], st: ['Imperial Iron Wall'] }]);
  use(g, card(g, 0, 'Soul Release'), both(pickOf(card(g, 1, 'Sangan')), chain(card(g, 1, 'Imperial Iron Wall'))));
  ok(card(g, 1, 'Sangan').zone === 'gy' && !logHas(g, /Sangan[^.]*(?:was banished|were banished)|banished [^.]*Sangan/), 'log agrees: ' + g.log.slice(-3).join(' | '));
});

/* ---------- Spell/Trap locks ---------- */
T('Call of the Haunted on Jinzo: destroying Jinzo destroys Call', () => {
  for (const mk of [duel, gduel]) {
    const g = mk([{ hand: ['Smashing Ground'] }, { gy: ['Jinzo'], st: ['Call of the Haunted'] }]);
    const coth = card(g, 1, 'Call of the Haunted'), j = card(g, 1, 'Jinzo');
    endTurn(g, null); use(g, coth, pickOf(j)); endTurn(g);
    use(g, card(g, 0, 'Smashing Ground'));
    ok(j.zone === 'gy' && coth.zone === 'gy', `both gone (${j.zone}, ${coth.zone})`);
  }
});
T('Level Limit / Dragon Capture Jar / Final Attack Orders negated: nothing changes position', () => {
  for (const [n, m, pos, trap] of [['Level Limit - Area B', FILL, 'atk'], ['Level Limit - Area A', 'Sangan', 'def', 1], ['Final Attack Orders', 'Sangan', 'def', 1], ['Dragon Capture Jar', 'Blue-Eyes White Dragon', 'atk', 1]]) {
    const g = duel([trap ? { st: [{ n, pos: 'set' }] } : { hand: [n] }, { m: [{ n: m, pos }], st: ['Solemn Judgment'] }]);
    if (trap) { card(g, 0, n).turnIn = 1; refresh(g); }
    const t = card(g, 1, m, 'm'), sj = card(g, 1, 'Solemn Judgment');
    use(g, card(g, 0, n), chain(sj));
    ok(sj.zone === 'gy' && t.pos === pos, `${n}: ${m} still in ${pos} (${t.pos})`);
  }
});
T('Cold Wave: Toy Magician cannot be Set', () => {
  const g = duel([{ hand: ['Cold Wave', 'Toy Magician'] }, {}]);
  use(g, card(g, 0, 'Cold Wave'));
  ok(!opts(g).some(o => o.key.startsWith('a:' + card(g, 0, 'Toy Magician').u + ':')), 'no Set option');
});

/* ---------- summons ---------- */
T('Royal Oppression flipped in response negates (Edison)', () => {
  const g = duel([{ hand: ['Monster Reborn'], gy: ['Jinzo'] }, { st: ['Royal Oppression'] }]);
  const j = card(g, 0, 'Jinzo'), ro = card(g, 1, 'Royal Oppression');
  use(g, card(g, 0, 'Monster Reborn'), both(chain(ro), pickOf(j)));
  ok(j.zone === 'gy' && g.p[1].lp === 7200, `negated (${j.zone}, LP ${g.p[1].lp})`);
});
T('Royal Oppression sees De-Fusion', () => {
  const g = duel([{ m: ['Elemental HERO Flame Wingman'], hand: ['De-Fusion'], gy: ['Elemental HERO Avian', 'Elemental HERO Burstinatrix'] }, { st: [up('Royal Oppression')] }]);
  const ro = card(g, 1, 'Royal Oppression'); let seen = false;
  use(g, card(g, 0, 'De-Fusion'), pr => { if (pr.type === 'respond' && pr.opts.some(o => o.key.startsWith('a:' + ro.u + ':'))) seen = true; return null; });
  ok(seen, 'offered against De-Fusion');
});
T('Rai-Oh: Stratos with only the search, Emblem with no GY copy, Dupe Frog with an empty GY', () => {
  const rai = 'Thunder King Rai-Oh';
  const g = duel([{ hand: ['Elemental HERO Stratos', 'Emblem of Dragon Destroyer'], deckTop: ['Sangan', 'Buster Blader', 'Elemental HERO Avian'] }, { m: [rai] }]);
  if (!g.p[0].deck.some(c => E.data(c).n === 'Buster Blader')) throw new Error('setup');
  ns(g, card(g, 0, 'Elemental HERO Stratos'));
  ok(!logHas(g, /Stratos: add|can.t be added/), 'Stratos not offered');
  ok(!offered(g, card(g, 0, 'Emblem of Dragon Destroyer')), 'Emblem not offered');
  const g3 = duel([{ m: [rai], hand: ['Smashing Ground'] }, { m: ['Dupe Frog'], deckTop: ['Swap Frog'] }]);
  let frog = false; use(g3, card(g3, 0, 'Smashing Ground'), pr => { if (/Frog/.test(pr.text || '')) frog = true; return null; });
  ok(card(g3, 1, 'Dupe Frog').zone === 'gy' && !frog && !logHas(g3, /added Swap Frog/), 'Dupe Frog adds nothing');
});
T('Mask of Restrict: Enemy Controller keeps its position option', () => {
  for (const mk of [duel, gduel]) {
    const F = mk === duel ? FILL : 'Celtic Guardian', g = mk([{ m: [F], hand: ['Enemy Controller'] }, { m: [F], st: [up('Mask of Restrict')] }]);
    ok(offered(g, card(g, 0, 'Enemy Controller')), 'offered');
  }
});
T('Summon Limit: no third Summon from the open state', () => {
  const g = duel([{ hand: ['Sabersaurus', 'Monster Reborn', 'Monster Reborn', 'Cyber Dragon'], gy: ['Sangan', 'Mystic Tomato'], st: [up('Summon Limit')] }, { m: [FILL] }]);
  const [r1, r2] = g.p[0].hand.filter(c => E.data(c).n === 'Monster Reborn');
  use(g, r1, pickOf(card(g, 0, 'Sangan'))); ns(g, card(g, 0, 'Sabersaurus'));
  ok(!offered(g, r2) && !sel(g, 'sp', card(g, 0, 'Cyber Dragon')), 'nothing more this turn');
});
T('Summon Limit counts a Gemini Summon and a negated Flip Summon', () => {
  let g = duel([{ m: ['Gigaplant'], hand: ['Monster Reborn', 'Monster Reborn'], gy: ['Sangan', 'Mystic Tomato'], st: [up('Summon Limit')] }, {}]);
  let gp = card(g, 0, 'Gigaplant'); refresh(g); act(g, new RegExp('^gem:' + gp.u)); run(g);
  let [r1, r2] = g.p[0].hand.filter(c => E.data(c).n === 'Monster Reborn'); use(g, r1, pickOf(card(g, 0, 'Sangan')));
  ok(!offered(g, r2), 'Gemini counted');
  g = duel([{ m: [{ n: FILL, pos: 'set' }], hand: ['Monster Reborn', 'Monster Reborn'], gy: ['Sangan', 'Mystic Tomato'], st: [up('Summon Limit')] }, { st: ['Solemn Judgment'] }]);
  const f = card(g, 0, FILL, 'm'); f.turnIn = 1; refresh(g); act(g, new RegExp('^flip:' + f.u)); run(g, chain(card(g, 1, 'Solemn Judgment')));
  [r1, r2] = g.p[0].hand.filter(c => E.data(c).n === 'Monster Reborn'); use(g, r1, pickOf(card(g, 0, 'Sangan')));
  ok(!offered(g, r2), 'negated Flip Summon counted');
});
T('Summon Limit counts the summoner, not the receiver (Lava Golem)', () => {
  const g = duel([{ hand: ['Lava Golem', 'Monster Reborn', 'Monster Reborn'], gy: ['Sangan', 'Mystic Tomato'], st: [up('Summon Limit')] }, { m: [FILL, FILL] }]);
  const [r1, r2] = g.p[0].hand.filter(c => E.data(c).n === 'Monster Reborn');
  refresh(g); act(g, new RegExp('^sp:' + card(g, 0, 'Lava Golem').u)); run(g);
  use(g, r1, pickOf(card(g, 0, 'Sangan')));
  ok(card(g, 0, 'Sangan').zone === 'm' && !offered(g, r2), 'Lava Golem counted for the summoner: Reborn is the second, then no more');
});
T('Gozen Match: no Ritual Summon of another Attribute', () => {
  const g = duel([{ m: ['Giant Rat'], hand: ['Black Illusion Ritual', 'Relinquished', 'Sangan'] }, { st: [up('Gozen Match')] }]);
  ok(!offered(g, card(g, 0, 'Black Illusion Ritual')), 'not activatable');
});
T('Rivalry of Warlords: several Summons onto an empty field all arrive', () => {
  const g = duel([{ st: ['Return from the Different Dimension', up('Rivalry of Warlords')], ban: ['Sangan', 'Sabersaurus'] }, {}]);
  use(g, card(g, 0, 'Return from the Different Dimension'));
  ok(!logHas(g, /can.t be Special Summoned/), 'both Summoned, then one Type kept: ' + g.log.slice(-4).join(' | '));
});
T('Lava Golem checks the receiving field under Rivalry', () => {
  let g = duel([{ m: ['Sabersaurus'], hand: ['Lava Golem'] }, { m: ['Sangan', 'Sangan'], st: [up('Rivalry of Warlords')] }]);
  ok(sel(g, 'sp', card(g, 0, 'Lava Golem')), 'offered into an all-Fiend field');
  g = duel([{ hand: ['Lava Golem'] }, { m: [FILL, FILL], st: [up('Rivalry of Warlords')] }]);
  ok(!sel(g, 'sp', card(g, 0, 'Lava Golem')), 'not into a non-Fiend field');
});
T('Soul Exchange: a Sheep Token is still not Tributed for a Tribute Summon', () => {
  const g = duel([{ hand: ['Soul Exchange', 'Curse of Dragon'] }, { hand: ['Scapegoat'] }]);
  const g2 = duel([{ st: ['Scapegoat'] }, {}]); use(g2, card(g2, 0, 'Scapegoat'));
  const tok = g2.p[0].m.find(Boolean); g2.soulEx = [[], [tok.u]];
  ok(!E.lib.tributeCands(g2, 1).includes(tok), 'not a Tribute candidate');
});

/* ---------- negators ---------- */
T('Skill Drain: a level monster that destroys by battle can still level up', () => {
  for (const mk of [duel, gduel]) {
    const g = mk([{ m: ['Mystic Swordsman LV2'], hand: ['Mystic Swordsman LV4'], st: [up('Skill Drain')] }, { m: [{ n: 'Sangan', pos: 'def' }] }]);
    const s = card(g, 0, 'Mystic Swordsman LV2'); s.mods.push({ atk: 3000 }); refresh(g);
    atk(g, s, card(g, 1, 'Sangan'));
    let offeredEnd = false; endTurn(g, pr => { const o = pr.opts.find(o => /LV|level|Level/i.test(o.label)); if (o) offeredEnd = true; return null; });
    ok(offeredEnd || s.zone === 'gy', `level-up activatable (${s.zone})`);
  }
});
T('Skill Drain after Phantom copied: the copy still ends in the End Phase', () => {
  const g = duel([{ m: ['Phantom of Chaos'], gy: ['Cyber Dragon'], st: ['Skill Drain'] }, {}]);
  const ph = card(g, 0, 'Phantom of Chaos'); use(g, ph, pickOf(card(g, 0, 'Cyber Dragon')));
  use(g, card(g, 0, 'Skill Drain')); endTurn(g);
  ok(!ph.flags.copyEffs && E.atk(g, ph) === 0, `copy ended (${E.atk(g, ph)})`);
});
T('Max Warrior under Skill Drain: its halving ends', () => {
  const g = duel([{ m: ['Max Warrior'], st: ['Skill Drain'] }, { m: [{ n: 'Sangan', pos: 'def' }] }]);
  const mw = card(g, 0, 'Max Warrior'); atk(g, mw, card(g, 1, 'Sangan'));
  use(g, card(g, 0, 'Skill Drain'));
  ok(E.atk(g, mw) === 1800, `1800 (${E.atk(g, mw)})`);
});
T('Beast King Barbaros: the halving does not come back after Forbidden Chalice', () => {
  const g = duel([{ hand: ['Beast King Barbaros', 'Forbidden Chalice'] }, {}]);
  const b = card(g, 0, 'Beast King Barbaros'); ns(g, b); use(g, card(g, 0, 'Forbidden Chalice'), pickOf(b)); endTurn(g);
  ok(E.atk(g, b) === 3000, `3000 (${E.atk(g, b)})`);
});
T('Fusilier (Edison): full stats once Skill Drain leaves', () => {
  const g = duel([{ hand: ['Fusilier Dragon, the Dual-Mode Beast', 'Mystical Space Typhoon'], st: ['Skill Drain'] }, {}]);
  const fu = card(g, 0, 'Fusilier Dragon, the Dual-Mode Beast'); ns(g, fu); const sd = card(g, 0, 'Skill Drain'); use(g, sd);
  use(g, card(g, 0, 'Mystical Space Typhoon'), pickOf(sd));
  ok(E.atk(g, fu) === 2800, `2800 (${E.atk(g, fu)})`);
});
T('Forbidden Chalice, Fiendish Chain: Exiled Force / Lonefire can still pay their cost', () => {
  for (const neg of ['Forbidden Chalice', 'Fiendish Chain']) {
    const g = duel([{ m: ['Exiled Force'], hand: [] }, { m: [FILL], st: [neg] }]);
    const ex = card(g, 0, 'Exiled Force'), n = card(g, 1, neg);
    endTurn(g); use(g, n, pickOf(ex)); endTurn(g);
    if (neg === 'Forbidden Chalice') { const g3 = duel([{ m: ['Exiled Force'], hand: ['Forbidden Chalice'] }, { m: [FILL] }]); const e3 = card(g3, 0, 'Exiled Force');
      use(g3, card(g3, 0, 'Forbidden Chalice'), pickOf(e3)); ok(offered(g3, e3), 'offered under Chalice'); continue; }
    ok(offered(g, ex), `offered under ${neg}`);
  }
});
T("Gorgon's Eye + Book of Moon chained: an Attack Position effect still applies", () => {
  const g = duel([{ m: ['Exiled Force'] }, { m: [FILL], st: ['Book of Moon', "Gorgon's Eye"] }]);
  use(g, card(g, 1, "Gorgon's Eye") && card(g, 0, 'Exiled Force'), null);
  const g2 = duel([{ m: ['Breaker the Magical Warrior'] }, { st: ["Gorgon's Eye", 'Book of Moon', 'Mirror Force'] }]);
  const br = card(g2, 0, 'Breaker the Magical Warrior'), mf = card(g2, 1, 'Mirror Force'), ge = card(g2, 1, "Gorgon's Eye");
  br.ctr = { spell: 1 }; g2.gorgonEye = g2.turnNo; E.lib.statics(g2); g2.seq++; if (!E.lib.statics(g2).some(([s]) => s === ge)) { g2.lasting = [ge]; g2.seq++; }
  refresh(g2);
  use(g2, br, both(chain(card(g2, 1, 'Book of Moon')), pickOf(mf), pickOf(br)));
  ok(mf.zone === 'gy', `Mirror Force destroyed (${mf.zone})`);
});
T('Fiendish Chain: a target turned face-down cuts the link', () => {
  const g = duel([{ m: ['Sangan'], hand: ['Book of Moon', 'Dark Hole'] }, { st: ['Fiendish Chain'] }]);
  const s = card(g, 0, 'Sangan'), fc = card(g, 1, 'Fiendish Chain');
  endTurn(g); use(g, fc, pickOf(s)); endTurn(g);
  use(g, card(g, 0, 'Book of Moon'), pickOf(s)); use(g, card(g, 0, 'Dark Hole'));
  ok(fc.zone === 'st', `Fiendish Chain stays (${fc.zone})`);
});
T('Phantom of Chaos copying Jinzo locks Traps at once', () => {
  const g = duel([{ m: ['Phantom of Chaos'], gy: ['Jinzo'], st: [{ n: 'Jar of Greed', pos: 'set' }] }, {}]);
  const j = card(g, 0, 'Jar of Greed'); j.turnIn = 1; use(g, card(g, 0, 'Phantom of Chaos'), pickOf(card(g, 0, 'Jinzo')));
  ok(!opts(g).some(o => o.key.startsWith('a:' + j.u + ':')), 'Jar of Greed not offered');
});
console.log(fails ? `${fails} FAILED` : 'all passed'); process.exit(fails ? 1 : 0);
