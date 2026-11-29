// Guards for "Pool wave 2, cards group E" (play/.audit/FIXES.md): the card bugs of full-35 to full-40 and Wolf in Sheep's Clothing.
// node build/test_w2_e.js
const { E, C } = require('./load')();
const id = n => { const c = C.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
const FILL = 'Gene-Warped Warwolf';
function duel(board) {
  const mk = () => ({ name: 't', main: Array(40).fill(id(FILL)), extra: [] });
  const g = E.newDuel({ decks: [mk(), mk()], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board });
  idle(g); return g;
}
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (name, f) => { try { console.log('-- ' + name); f(); } catch (e) { fails++; console.log('FAIL ' + name + ': ' + e.message); } };
const idle = g => { if (g.prompt && g.prompt.type === 'idle') g.prompt.opts = E.idleOpts(g); };
const opt = (g, re) => g.prompt && g.prompt.opts.find(o => re.test(o.label + ' ' + o.key));
const act = (g, re) => { const o = opt(g, re); if (!o) throw new Error(`no option ${re} in ${g.prompt && g.prompt.type} "${g.prompt && g.prompt.text}": ${g.prompt && g.prompt.opts.map(o => o.label + '[' + o.key + ']').join(', ')}`); E.act(g, [o.key]); };
const A = c => new RegExp('a:' + c.u + ':');
const has = (g, c) => !!(g.prompt && g.prompt.opts.some(o => o.key.startsWith('a:' + c.u + ':')));
const hand = (g, n, p = 0) => g.p[p].hand.find(c => E.data(c).n === n);
const on = (g, p, n) => E.fieldOf(g, p).find(c => E.data(c).n === n);
// answer prompts until an idle one: respond(pr) may return a key; yes/no answered yes unless o.no; picks take o.pick(pr) or the first
function drive(g, o = {}) { const seen = []; for (let i = 0; i < 80 && g.prompt && g.prompt.type !== 'idle' && g.winner == null; i++) { const pr = g.prompt; seen.push(pr);
  if (pr.type === 'respond') { const a = o.respond && o.respond(pr); E.act(g, [a || 'pass']); }
  else if (pr.type === 'yesno') E.act(g, [o.no && o.no(pr) ? 'n' : 'y']);
  else { const k = o.pick && o.pick(pr); E.act(g, k ? [].concat(k) : pr.opts.slice(0, pr.min || 1).map(x => x.key)); } } return seen; }
const respondWith = (g, p, n) => pr => { const c = on(g, p, n); if (!c || pr.p !== p) return null; const o = pr.opts.find(x => x.key.startsWith('a:' + c.u + ':')); return o && o.key; };
// end turns until player who has an idle prompt on a later turn
function toTurnOf(g, who) { const t0 = g.turnNo; for (let i = 0; i < 120 && g.prompt; i++) { const pr = g.prompt; if (pr.type === 'idle' && pr.p === who && g.turnNo !== t0) { idle(g); return; }
  if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'idle') { idle(g); act(g, /\bend\b/); } else if (pr.type === 'yesno') E.act(g, ['n']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } }
const atkWith = (g, a, t) => { idle(g); act(g, / bp$/); act(g, new RegExp('atk:' + a.u + ':' + (t ? t.u : 'd'))); };
const eff = (n, i) => E.lib.scByName(n).effs[i];
const run = gen => { let r = gen.next(); while (!r.done) r = gen.next([]); return r.value; };

T('Alchemy Cycle: the original ATK becomes 0', () => {
  const g = duel([{ m: ['Blue-Eyes White Dragon'], st: ['Alchemy Cycle'] }, {}]);
  act(g, A(g.p[0].st[0])); drive(g);
  ok(E.lib.origStat(g, g.p[0].m[0], 'atk') === 0, `original ATK ${E.lib.origStat(g, g.p[0].m[0], 'atk')}`);
});

T('Amphibious Bugroth: Ground Attacker Bugroth + Sentinel of the Seas', () => {
  const g = duel([{ hand: ['Polymerization', 'Ground Attacker Bugroth', 'Sentinel of the Seas'], extra: ['Amphibious Bugroth'] }, {}]);
  ok(has(g, hand(g, 'Polymerization')), 'Polymerization can make it');
});

T('Anteatereatingant: no attack after its effect, even under Skill Drain; not usable under Gravity Bind', () => {
  let g = duel([{ turn: 3, m: ['Anteatereatingant'] }, { st: ['Mirror Force', 'Skill Drain'] }]);
  const ant = g.p[0].m[0]; act(g, A(ant)); drive(g, { respond: respondWith(g, 1, 'Skill Drain'), pick: pr => /Destroy which/.test(pr.text) && pr.opts.find(o => o.label.includes('down') || true).key });
  ok(on(g, 1, 'Skill Drain'), 'Skill Drain is up');
  idle(g); act(g, / bp$/); ok(!opt(g, new RegExp('atk:' + ant.u + ':')), 'Anteatereatingant can\'t attack');
  g = duel([{ turn: 3, m: ['Anteatereatingant'] }, { st: [{ n: 'Gravity Bind', pos: 'up' }] }]);
  ok(!has(g, g.p[0].m[0]), 'not offered while it already can\'t attack');
});

T('At One With the Sword: draws when the destroyed monster is banished instead', () => {
  const g = duel([{ turn: 3, m: ['X-Saber Airbellum'], st: ['At One With the Sword'] }, { m: ['Mystical Elf'], st: [{ n: 'Macro Cosmos', pos: 'up' }] }]);
  act(g, A(g.p[0].st[0])); drive(g); const h = g.p[0].hand.length;
  atkWith(g, g.p[0].m[0], g.p[1].m[0]); drive(g);
  ok(g.p[0].hand.length === h + 1, `drew (${g.p[0].hand.length - h})`);
});

T('Automatic Laser: only the opponent\'s summoned monsters', () => {
  const g = duel([{ m: ['Blue-Eyes White Dragon'], st: ['Automatic Laser'] }, { m: ['Blue-Eyes White Dragon'] }]);
  const mine = g.p[0].m[0], theirs = g.p[1].m[0];
  g.sw = { cs: [mine, theirs], by: { 0: [mine], 1: [theirs] }, p: 0, how: 'special' };
  const L2 = { data: {}, t: [] }; run(eff('Automatic Laser', 0).target(g, g.p[0].st[0], 0, L2));
  ok(L2.data.cs.length === 1 && L2.data.cs[0] === theirs, 'only theirs');
});

T('Bountiful Artemis: draws for a Counter Trap that is banished instead', () => {
  const g3 = duel([{ hand: ['Pot of Greed'], m: [], st: [] }, { m: ['Bountiful Artemis'], st: ['Magic Jammer', { n: 'Macro Cosmos', pos: 'up' }], hand: [FILL] }]);
  const art = g3.p[1].hand.length;
  act(g3, A(hand(g3, 'Pot of Greed'))); drive(g3, { respond: respondWith(g3, 1, 'Magic Jammer') });
  ok(g3.p[1].ban.some(c => E.data(c).n === 'Magic Jammer'), 'Magic Jammer was banished');
  ok(g3.p[1].hand.length === art, `discarded 1, drew 1 (${g3.p[1].hand.length} vs ${art})`);
});

T('Break! Draw!: destroyed on the 3rd End Phase even while negated', () => {
  const g = duel([{ hand: ['Break! Draw!'], m: ['Cyber Dragon'] }, { m: ['Spell Canceller'] }]);
  const bd = hand(g, 'Break! Draw!');
  // equip before the Canceller matters: put it on directly
  E.lib.move(g, bd, 'st', { ctrl: 0, pos: 'up', reason: 'activate' }); E.lib.equip(g, bd, g.p[0].m[0]); bd.flags.f35n = 0;
  for (let i = 0; i < 6 && bd.zone === 'st'; i++) { toTurnOf(g, 1 - g.tp); }
  ok(bd.zone === 'gy', `destroyed (${bd.zone})`);
});

T('Broken Blocker: Harpie Lady 2 brings Harpie Lady from the Deck', () => {
  const g = duel([{ turn: 3, m: [{ n: 'Harpie Lady 2', pos: 'def' }], st: ['Broken Blocker'], deckTop: ['Harpie Lady', 'Harpie Lady'] }, { m: ['Blue-Eyes White Dragon'] }]);
  toTurnOf(g, 1); atkWith(g, g.p[1].m[0], g.p[0].m[0]); drive(g, { respond: respondWith(g, 0, 'Broken Blocker') });
  ok(!!on(g, 0, 'Harpie Lady'), 'Harpie Lady summoned');
});

T('Clock Tower Prison: no Dreadmaster when only sent; counters removed while negated', () => {
  let g = duel([{ fz: 'Clock Tower Prison', hand: [], st: ['Emergency Provisions'], deckTop: ['Destiny HERO - Dreadmaster'] }, {}]);
  const ct = g.p[0].fz; E.lib.addCtr(g, ct, 'clock', 4); ct.flags.clock = 4;
  act(g, A(g.p[0].st[0])); drive(g);
  ok(ct.zone === 'gy' && !on(g, 0, 'Destiny HERO - Dreadmaster'), 'no Dreadmaster');
  g = duel([{ fz: 'Clock Tower Prison' }, { m: ['Spell Canceller'] }]);
  const c2 = g.p[0].fz; E.lib.addCtr(g, c2, 'clock', 3); c2.flags.clock = 3; toTurnOf(g, 1);
  ok(!(c2.ctr.clock > 0) && !c2.flags.clock, 'counters removed');
});

T('Common Charity: not under Imperial Iron Wall', () => {
  const g = duel([{ st: ['Common Charity'] }, { st: [{ n: 'Imperial Iron Wall', pos: 'up' }] }]);
  ok(!has(g, g.p[0].st[0]), 'not offered');
});

T('Common Soul: the boost is lost once the monster leaves', () => {
  const g = duel([{ hand: ['Common Soul', 'Neo-Spacian Grand Mole'], m: [FILL] }, {}]);
  const w = g.p[0].m[0]; act(g, A(hand(g, 'Common Soul'))); drive(g, { pick: pr => /face-up monster/.test(pr.text) && String(pr.opts.find(o => o.u === w.u || /Warwolf/.test(o.label)).key) });
  ok(E.atk(g, w) > 2000, `boosted ${E.atk(g, w)}`);
  E.lib.move(g, w, 'hand'); E.lib.move(g, w, 'm', { ctrl: 0, pos: 'atk', reason: 'summon' });
  ok(E.atk(g, w) === 2000, `no boost after returning (${E.atk(g, w)})`);
});

T('Conscription: Special Summon tag, not after Scapegoat', () => {
  ok(!!eff('Conscription', 0).tags && eff('Conscription', 0).tags.ss, 'ss tag');
  const g = duel([{ st: ['Scapegoat', 'Conscription'] }, {}]);
  const [sg, cn] = g.p[0].st; act(g, A(sg)); drive(g); idle(g);
  ok(!has(g, cn), 'Conscription not offered');
});

T('Cyclone Boomerang: a returned and re-Set copy doesn\'t trigger', () => {
  const g = duel([{ hand: ['Cyclone Boomerang', 'Giant Trunade', 'Dark Hole'], m: ['Elemental HERO Wildheart'] }, {}]);
  const b = hand(g, 'Cyclone Boomerang'); act(g, A(b)); drive(g);
  idle(g); act(g, A(hand(g, 'Giant Trunade'))); drive(g);
  idle(g); act(g, new RegExp('setst:' + b.u)); drive(g);
  idle(g); act(g, A(hand(g, 'Dark Hole'))); drive(g);
  ok(b.zone === 'st' && b.pos === 'set' && g.p[1].lp === 8000, `Boomerang stays Set (${b.zone} ${b.pos})`);
});

T('Darkblaze Dragon: Shrink gives 600 ATK', () => {
  const g = duel([{ hand: ['Monster Reborn', 'Shrink'], gy: ['Darkblaze Dragon'] }, {}]);
  act(g, A(hand(g, 'Monster Reborn'))); drive(g);
  const d = on(g, 0, 'Darkblaze Dragon');
  ok(E.atk(g, d) === 2400 && E.def(g, d) === 2000, `doubled ${E.atk(g, d)}/${E.def(g, d)}`);
  idle(g); act(g, A(hand(g, 'Shrink'))); drive(g);
  ok(E.atk(g, d) === 600 && E.def(g, d) === 2000, `Shrink ${E.atk(g, d)}/${E.def(g, d)}`);
});

T('Depth Amulet: targets the attacker (Spirit Reaper is destroyed)', () => {
  const g = duel([{ turn: 3, st: [{ n: 'Depth Amulet', pos: 'up' }], hand: [FILL] }, { m: ['Spirit Reaper'] }]);
  toTurnOf(g, 1); const r = g.p[1].m[0]; atkWith(g, r, null);
  drive(g, { respond: respondWith(g, 0, 'Depth Amulet') });
  ok(r.zone === 'gy' && g.p[0].lp === 8000, `Reaper ${r.zone}, LP ${g.p[0].lp}`);
});

T('Doppelganger: flipped and used after a monster effect damages you', () => {
  const g = duel([{ st: ['Doppelganger'] }, { m: ['Cannon Soldier', FILL] }]);
  toTurnOf(g, 1); idle(g); const cs = on(g, 1, 'Cannon Soldier');
  act(g, A(cs)); drive(g, { respond: pr => g.p[0].lp < 8000 ? respondWith(g, 0, 'Doppelganger')(pr) : null, pick: pr => /Tribute/.test(pr.text) && String(pr.opts.find(o => !/Cannon/.test(o.label)).key) });
  ok(g.p[0].lp === 7500 && g.p[1].lp === 7500, `LP ${g.p[0].lp} / ${g.p[1].lp}`);
});

T('Eccentric Boy: a Synchro Summon without a chain, from the hand only', () => {
  let g = duel([{ m: ['Eccentric Boy'], hand: ['Breaker the Magical Warrior'], extra: ['Arcanite Magician', 'Black Rose Dragon'] }, {}]);
  const arc = g.p[0].extra.find(c => E.data(c).n === 'Arcanite Magician');
  ok(!has(g, g.p[0].m[0]), 'no activated effect');
  ok(!!opt(g, new RegExp('syn:' + arc.u + '$')), 'Arcanite Magician with a Spellcaster from the hand');
  act(g, new RegExp('syn:' + arc.u + '$')); drive(g);
  ok(arc.zone === 'm' && arc.flags.negated && g.p[0].gy.some(c => E.data(c).n === 'Eccentric Boy'), `summoned and negated (${arc.zone})`);
  g = duel([{ m: ['Eccentric Boy', 'Breaker the Magical Warrior'], extra: ['Arcanite Magician'] }, {}]);
  ok(!opt(g, /syn:/), 'no Synchro with a field non-Tuner');
});

T('Emperor Sem: both cards are chosen as targets at activation', () => {
  const g = duel([{ hand: ['Summoned Skull (Archfiend)'], m: ['Gene-Warped Warwolf', 'Emperor Sem'], gy: ['Pot of Greed'], st: ['Mirror Force'] }, { gy: ['Dark Hole'], st: ['Mystical Space Typhoon'] }]);
  act(g, new RegExp('ns:' + hand(g, 'Summoned Skull (Archfiend)').u));
  let t = null;
  for (let i = 0; i < 40 && g.prompt && g.prompt.type !== 'idle'; i++) { const L = g.chain.find(x => E.data(x.c).n === 'Emperor Sem'); if (L && g.prompt.type === 'respond') { t = L.t.map(c => E.data(c).n); }
    const pr = g.prompt; if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'yesno') E.act(g, ['y']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(t && t.includes('Pot of Greed') && t.includes('Dark Hole'), `targets ${t}`);
});

T('Endymion: a procedure from the GY too; the Spell add is mandatory', () => {
  const g = duel([{ fz: 'Magical Citadel of Endymion', gy: ['Endymion, the Master Magician', 'Pot of Greed'] }, {}]);
  E.lib.addCtr(g, g.p[0].fz, 'spell', 6); const e = g.p[0].gy[0]; idle(g);
  ok(!!opt(g, new RegExp('sp:' + e.u)) && !has(g, e), 'summon procedure, not an effect');
  act(g, new RegExp('sp:' + e.u)); const seen = drive(g, { no: () => true });
  ok(e.zone === 'm' && g.p[0].hand.some(c => E.data(c).n === 'Pot of Greed'), 'added Pot of Greed without asking');
});

T('Everliving Underworld Cannon: a face-down Zombie doesn\'t count', () => {
  const g = duel([{ st: [{ n: 'Everliving Underworld Cannon', pos: 'up' }], m: [{ n: 'Ryu Kokki', pos: 'set' }] }, {}]);
  ok(!eff('Everliving Underworld Cannon', 1).on(g, { type: 'summon', how: 'special', cs: [g.p[0].m[0]], p: 0 }, g.p[0].st[0]), 'not triggered');
});

T('Exxod: a face-down Sphinx can be Tributed', () => {
  const g = duel([{ hand: ['Exxod, Master of The Guard'], m: [{ n: 'Guardian Sphinx', pos: 'set' }] }, {}]);
  ok(!!opt(g, new RegExp('sp:' + hand(g, 'Exxod, Master of The Guard').u)), 'offered');
});

T('Flying Fortress SKY FIRE: not on a Flip Summon; also on a monster turned face-down', () => {
  const g = duel([{ m: ['Flying Fortress SKY FIRE'] }, { m: [FILL] }]); toTurnOf(g, 1);
  const s = g.p[0].m[0], m = g.p[1].m[0];
  g.sw = { cs: [m], p: 1, how: 'flip' };
  ok(!eff('Flying Fortress SKY FIRE', 2).cond(g, s, 0), 'not on a Flip Summon');
  m.pos = 'set';
  ok(eff('Flying Fortress SKY FIRE', 3).on(g, { type: 'faceDown', c: m, from: 'atk' }, s), 'a monster turned face-down');
});

T('Flying Fortress SKY FIRE: Summon Reactor SK can summon it from the GY', () => {
  const g = duel([{ gy: ['Flying Fortress SKY FIRE'], m: ['Summon Reactor SK'] }, {}]);
  ok(E.lib.canSS(g, 0, g.p[0].gy[0], { src: g.p[0].m[0] }) && !E.lib.canSS(g, 0, g.p[0].gy[0]), 'only by SK');
});

T('Fortune Lady Earth: a Level reduction ending deals no damage', () => {
  const g = duel([{ m: ['Fortune Lady Earth'] }, {}]);
  const f = g.p[0].m[0]; toTurnOf(g, 1); toTurnOf(g, 0); const lp = g.p[1].lp;
  E.lib.addMod(g, f, { lvd: -1, end: true }); g.seq++; const L = E.lv(f);
  toTurnOf(g, 1);
  ok(E.lv(f) === L + 1 && g.p[1].lp === lp, `Level ${E.lv(f)}, LP ${g.p[1].lp} (was ${lp})`);
});

T('Fragrance Storm: the draw from an empty Deck loses', () => {
  const g = duel([{ hand: ['Fragrance Storm'] }, { m: ['Botanical Lion'] }]);
  g.p[0].deck.length = 0;
  act(g, A(hand(g, 'Fragrance Storm'))); drive(g);
  ok(g.winner === 1, `winner ${g.winner}`);
});

T('Gandora: not under Imperial Iron Wall; remembers a summon made while negated', () => {
  let g = duel([{ m: ['Gandora the Dragon of Destruction'] }, { st: [{ n: 'Imperial Iron Wall', pos: 'up' }] }]);
  ok(!has(g, g.p[0].m[0]), 'not offered under Iron Wall');
  g = duel([{ hand: ['Gandora the Dragon of Destruction'], m: [FILL, FILL] }, { st: [{ n: 'Skill Drain', pos: 'up' }] }]);
  const gd = hand(g, 'Gandora the Dragon of Destruction'); act(g, new RegExp('ns:' + gd.u)); drive(g);
  ok(gd.flags.f38gand === g.turnNo, 'memory kept under Skill Drain');
});

T('Gigastone Omega: not when sent as a cost', () => {
  const g = duel([{ m: ['Gigastone Omega'] }, {}]); const c = g.p[0].m[0];
  const ev = { type: 'move', c, wasField: true, from: 'm', to: 'gy', snap: { faceUp: true }, prevCtrl: 0, reason: 'cost' };
  const e = E.lib.scByName('Gigastone Omega').effs.find(x => x.label === 'Destroy their Spells/Traps');
  ok(!e.on(g, ev, c) && e.on(g, { ...ev, reason: 'effect' }, c), 'effect only');
});

T('Green Baboon: only 1 effect per chain', () => {
  const g3 = duel([{ gy: ['Green Baboon, Defender of the Forest', 'Green Baboon, Defender of the Forest'], m: ['Silver Fang'], hand: ['Dark Hole'] }, {}]);
  act(g3, A(hand(g3, 'Dark Hole'))); drive(g3);
  ok(g3.p[0].lp === 7000 && g3.p[0].m.filter(c => c && /Baboon/.test(E.data(c).n)).length === 1, `LP ${g3.p[0].lp}`);
});

T('Ice Master: its destruction can be answered (wouldDestroy)', () => {
  const g = duel([{ m: ['Ice Master'] }, { m: ['Stardust Dragon'] }]);
  E.lib.addCtr(g, g.p[1].m[0], 'ice', 1);
  const e = E.lib.scByName('Ice Master').effs[1];
  const w = E.lib.wouldDestroy(g, { c: g.p[0].m[0], eff: e, p: 0, t: [], data: {}, tags: e.tags });
  ok(w.includes(g.p[1].m[0]), `wouldDestroy ${w.length}`);
});

T('Iris: no draw when it arrived during the chain', () => {
  const g = duel([{ st: ['Call of the Haunted', 'Dust Tornado'], gy: ['Iris, the Earth Mother'] }, { st: ['Mystical Space Typhoon', 'Mirror Force'] }]);
  const [call, dust] = g.p[0].st; const h = g.p[0].hand.length;
  act(g, A(call));
  drive(g, { respond: pr => { if (pr.p === 1 && g.chain.length === 1) { const m = on(g, 1, 'Mystical Space Typhoon'); const o = m && pr.opts.find(x => x.key.startsWith('a:' + m.u + ':')); return o && o.key; }
    if (pr.p === 0 && g.chain.length === 2) { const o = pr.opts.find(x => x.key.startsWith('a:' + dust.u + ':')); return o && o.key; } return null; },
    no: () => true, pick: pr => { if (/Typhoon|Destroy which|Spell or Trap/i.test(pr.text)) { const mf = on(g, 1, 'Mirror Force'); const o = pr.opts.find(x => x.u === mf?.u) ; return o && o.key; } return null; } });
  ok(!!on(g, 0, 'Iris, the Earth Mother'), 'Iris was revived');
  ok(g.p[0].hand.length === h, `no draw (${g.p[0].hand.length - h})`);
});

T('Lightsworn Barrier: not for a face-down monster', () => {
  const g = duel([{ turn: 3, m: [{ n: 'Lumina, Lightsworn Summoner', pos: 'set' }], st: [{ n: 'Lightsworn Barrier', pos: 'up' }] }, { m: [FILL] }]);
  toTurnOf(g, 1); atkWith(g, g.p[1].m[0], g.p[0].m[0]); let offered = false;
  drive(g, { respond: pr => { if (has(g, on(g, 0, 'Lightsworn Barrier') || {})) offered = true; return null; } });
  ok(!offered, 'not offered');
});

T('Limiter Overload: no activation of its own', () => {
  const g = duel([{ st: ['Limiter Overload'] }, {}]);
  ok(!has(g, g.p[0].st[0]), 'not offered');
});

T('Wolf in Sheep\'s Clothing: with 1 zone, choose which to summon', () => {
  const g = duel([{ st: ['Wolf in Sheep\'s Clothing'], hand: ['Kuriboh'], deckTop: ['Kuriboh', 'Kuriboh'], m: [] }, { m: [FILL] }]);
  // fill 4 zones with monsters that can't be attacked through: use the direct attacker's own permission instead
  toTurnOf(g, 1); const P = g.p[0];
  const extra = P.deck.splice(0, 4); extra.forEach((c, i) => { c.zone = 'm'; c.pos = 'def'; P.m[i] = c; });
  const h = P.hand.find(c => E.data(c).n === 'Kuriboh'), d = P.deck.find(c => E.data(c).n === 'Kuriboh');
  g.sw = null; const L2 = { data: { x: h }, t: [] };
  let asked = false; const gen = E.lib.scByName('Wolf in Sheep\'s Clothing').effs[0];
  ok(!!gen, 'script there');
  const it = E.lib.scByName('Wolf in Sheep\'s Clothing').effs[0].res(g, P.st[0], 0, L2);
  P.st[0].pos = 'up';
  let r = it.next(); while (!r.done) { const v = r.value; if (v && v.opts && v.opts.length === 2) { asked = true; r = it.next([v.opts[1].key]); } else r = it.next([]); }
  ok(asked && d.zone === 'm' && h.zone === 'gy', `asked ${asked}, deck copy ${d.zone}, hand copy ${h.zone}`);
});

console.log(fails ? `\n${fails} failed` : '\nAll group E guards passed.');
process.exit(fails ? 1 : 0);
