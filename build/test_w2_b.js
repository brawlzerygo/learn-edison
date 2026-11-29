// Guards for pool wave 2, card group B (2026-11-29; cards of full-10 to full-17). node build/test_w2_b.js
// W2ROOT=<other tree> runs them against a copy (to see them fail before the fixes).
const vm = require('vm'), fs = require('fs'), path = require('path');
const root = process.env.W2ROOT || path.join(__dirname, '..');
function engine(fmt) {
  const ctx = { window: {}, console, Math }; vm.createContext(ctx);
  const files = ['data/cards.js', 'goat/data/cards.js', 'js/engine.js', ...fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort().map(f => 'js/cards/' + f)];
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  const E = ctx.window.EdisonEngine, C = fmt === 'goat' ? ctx.window.GOAT_CARDS : ctx.window.EDISON_CARDS;
  E.init(C, fmt === 'goat' ? { format: 'goat' } : undefined);
  const id = n => { const c = C.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
  const FILL = 'Gene-Warped Warwolf' ;
  const fill = C.some(x => x.n === FILL) ? FILL : 'Sangan';
  const duel = (board, ex = []) => E.newDuel({ decks: [{ name: 't', main: Array(40).fill(id(fill)), extra: ex.map(id) }, { name: 't', main: Array(40).fill(id(fill)), extra: [] }], first: 0, seed: 1, noShuffle: true, names: ['A', 'B'], board });
  return { E, id, duel, fill };
}
const ED = engine('edison'), GT = engine('goat');
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (name, f) => { try { f(); } catch (e) { fails++; console.log('FAIL ' + name + ': ' + e.message); } };
const kit = X => {
  const { E } = X;
  const find = (g, p, n) => [...E.fieldOf(g, p), ...g.p[p].hand, ...g.p[p].gy, ...g.p[p].ban].find(c => E.name(c) === n);
  const fld = (g, p, n) => E.fieldOf(g, p).find(c => E.name(c) === n);
  const idle = g => { g.prompt.opts = E.idleOpts(g); return g; };
  const opt = (g, re) => g.prompt && g.prompt.opts.find(o => re.test(o.label + ' [' + o.key + ']'));
  const has = (g, c) => !!(g.prompt && g.prompt.opts.some(o => o.key.startsWith('a:' + c.u + ':')));
  const act = (g, re) => { const o = opt(g, re); if (!o) throw new Error(`no option ${re} in ${g.prompt && g.prompt.type} "${g.prompt && g.prompt.text}": ${g.prompt && g.prompt.opts.map(o => o.label + '[' + o.key + ']').join(', ')}`); E.act(g, [o.key]); };
  const use = (g, c) => act(g, new RegExp('\\[a:' + c.u + ':'));
  // answer prompts up to the next free action: resp(pr) picks a response, pk(pr) the keys, yes: the yes/no answer
  const drive = (g, o = {}) => { for (let i = 0; i < 80 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'respond') E.act(g, [(o.resp && o.resp(pr)) || 'pass']); else if (pr.type === 'yesno') E.act(g, [o.no ? 'n' : 'y']);
    else E.act(g, (o.pk && o.pk(pr)) || pr.opts.slice(0, pr.min || 1).map(x => x.key)); } };
  const respondWith = c => pr => (pr.opts.find(o => o.key.startsWith('a:' + c.u + ':')) || {}).key;
  const pickName = re => pr => { const o = pr.opts.find(x => re.test(x.label)); return o ? [o.key] : null; };
  const attack = (g, a, t) => { act(g, /\[bp\]/); drive(g); act(g, new RegExp('atk:' + a.u + ':' + (t ? t.u : 'd'))); };
  // play to player who's next free action of a later turn
  const toTurn = (g, who) => { const t0 = g.turnNo; for (let i = 0; i < 80 && g.prompt; i++) { const pr = g.prompt; if (pr.type === 'idle' && pr.p === who && g.turnNo !== t0) return;
    if (pr.type === 'idle') E.act(g, [(pr.opts.find(o => o.key === 'end') || pr.opts[pr.opts.length - 1]).key]); else if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'yesno') E.act(g, ['n']); else E.act(g, pr.opts.slice(0, pr.min || 1).map(o => o.key)); } };
  return { ...X, find, fld, idle, opt, has, act, use, drive, respondWith, pickName, attack, toTurn };
};
const e = kit(ED), q = kit(GT);

T('Inferno Fire Blast: Imperial Order negates it, Red-Eyes still can\'t attack', () => {
  const { E, duel, idle, use, drive, find, fld } = e;
  const g = duel([{ hand: ['Inferno Fire Blast'], m: ['Red-Eyes Black Dragon'], turn: 3 }, { st: [{ n: 'Imperial Order', pos: 'set' }] }]); idle(g);
  const io = g.p[1].st[0]; use(g, find(g, 0, 'Inferno Fire Blast')); drive(g, { resp: e.respondWith(io) });
  ok(g.p[1].lp === 8000 && E.lib.forbid(g, { type: 'attack', c: fld(g, 0, 'Red-Eyes Black Dragon') }), 'negated, and the attack lock stays');
});
T('King of the Skull Servants: original ATK from its effect', () => {
  const { E, duel, fld } = e;
  const g = duel([{ m: ['King of the Skull Servants'], gy: ['Skull Servant', 'Skull Servant'] }, {}]); const k = fld(g, 0, 'King of the Skull Servants');
  ok(E.lib.baseAtk(k) === 2000 && E.atk(g, k) === 2000, `original 2000 (${E.lib.baseAtk(k)}/${E.atk(g, k)})`);
});
T('King of the Swamp: usable with no Polymerization in the Deck', () => {
  const g = e.duel([{ hand: ['King of the Swamp'] }, {}]); e.idle(g);
  ok(e.has(g, g.p[0].hand[0]), 'offered');
});
T('Last Will: activated first, the Summon comes after a monster goes to the GY', () => {
  const { E, duel, idle, use, drive, find, has } = e;
  const g = duel([{ hand: ['Last Will', 'Dark Hole'], m: ['Gene-Warped Warwolf'], deckTop: ['Sangan', 'Sangan'], turn: 3 }, {}]); idle(g);
  use(g, find(g, 0, 'Last Will')); drive(g); const lw = g.p[0].gy.find(c => E.name(c) === 'Last Will');
  ok(!!lw && !has(g, lw), 'nothing yet');
  use(g, find(g, 0, 'Dark Hole')); drive(g); idle(g);
  ok(has(g, lw), 'offered from the GY after the monster was destroyed');
});
T('Level Warrior: Level 2 is a choice', () => {
  const g = e.duel([{ hand: ['Level Warrior'] }, {}]); e.idle(g);
  e.act(g, /\[ns:/); e.drive(g, { no: true });
  ok(e.E.lib.lv(e.fld(g, 0, 'Level Warrior')) === 3, 'stays Level 3 when declined');
});
T('Levia-Dragon - Daedalus (Goat): Book of Moon chained, it destroys itself', () => {
  const { E, duel, idle, act, drive, fld } = q;
  const g = duel([{ m: ['Levia-Dragon - Daedalus'], st: [{ n: 'A Legendary Ocean', pos: 'up' }], turn: 3 }, { st: [{ n: 'Book of Moon', pos: 'set' }] }]); idle(g);
  const d = fld(g, 0, 'Levia-Dragon - Daedalus'), bom = g.p[1].st[0]; q.use(g, d); drive(g, { resp: q.respondWith(bom), pk: q.pickName(/Levia/) });
  ok(g.p[0].gy.some(c => E.name(c) === 'Levia-Dragon - Daedalus'), 'destroyed itself');
});
T('Light End Dragon: not offered attacking a face-down monster', () => {
  const { E, duel, idle, attack, fld } = e;
  const g = duel([{ m: ['Light End Dragon'], turn: 3 }, { m: [{ n: 'Sangan', pos: 'set' }] }]); idle(g);
  const l = fld(g, 0, 'Light End Dragon'); attack(g, l, g.p[1].m.find(Boolean));
  ok(!(g.prompt && /Light End/.test((g.prompt.text || '') + g.prompt.opts.map(o => o.label).join())), 'no prompt');
});
T('Magical Blast: the draw is given up before it is seen, one copy', () => {
  const { E, duel, drive } = e;
  const g = duel([{ gy: ['Magical Blast', 'Magical Blast'], turn: 2 }, {}]); drive(g);
  ok(!g.log.some(l => /^A drew/.test(l)) && g.p[0].hand.filter(c => E.name(c) === 'Magical Blast').length === 1 && g.p[0].gy.filter(c => E.name(c) === 'Magical Blast').length === 1, 'one Blast added, no card drawn');
});
T('Magical Dimension: a monster unaffected by Spells can\'t be Tributed', () => {
  const g = e.duel([{ hand: ['Magical Dimension', 'Dark Magician Girl'], m: ['Skilled Dark Magician', 'Deepsea Warrior'], fz: 'Umi', turn: 3 }, {}]); e.idle(g);
  e.use(g, e.find(g, 0, 'Magical Dimension')); const labels = g.prompt.type === 'pick' ? g.prompt.opts.map(o => o.label) : [];
  ok(!labels.includes('Deepsea Warrior') && !g.log.some(l => /Tributed Deepsea/.test(l)), 'Deepsea Warrior not offered: ' + labels.join(', '));
});
T('Malice Dispersion needs a face-up Continuous Trap', () => {
  const g = e.duel([{ hand: ['Malice Dispersion', 'Sangan'], turn: 3 }, {}]); e.idle(g);
  ok(!e.has(g, e.find(g, 0, 'Malice Dispersion')), 'not offered');
});
T('Miracle Jurassic Egg can\'t be banished, but a destroyed one under Macro Cosmos is', () => {
  const { E, duel, fld } = e;
  const g = duel([{ m: ['Miracle Jurassic Egg'] }, {}]); const egg = fld(g, 0, 'Miracle Jurassic Egg'); E.lib.move(g, egg, 'ban', { reason: 'effect', by: 1 });
  ok(egg.zone === 'm', 'stayed');
  const h = duel([{ m: ['Miracle Jurassic Egg'] }, { st: [{ n: 'Macro Cosmos', pos: 'up' }] }]); const e2 = fld(h, 0, 'Miracle Jurassic Egg'); E.lib.destroy(h, [e2], { by: 1 });
  ok(e2.zone === 'ban', 'destroyed: banished by Macro Cosmos');
});
T('Mirage Knight (Goat): a negated attack does not banish it', () => {
  const { E, duel, idle, attack, drive, fld, toTurn } = q;
  const g = duel([{ m: ['Mirage Knight'], turn: 3 }, { m: ['Sangan'], st: [{ n: 'Magic Cylinder', pos: 'set' }] }]); idle(g);
  const na = g.p[1].st[0]; attack(g, fld(g, 0, 'Mirage Knight'), fld(g, 1, 'Sangan')); drive(g, { resp: q.respondWith(na) }); toTurn(g, 1);
  ok(!!fld(g, 0, 'Mirage Knight'), 'still on the field');
});
T('Mirage of Nightmare: a missed Standby discard is not made later', () => {
  const { E, duel, toTurn } = e;
  const g = duel([{ st: [{ n: 'Mirage of Nightmare', pos: 'up' }], turn: 3 }, {}]); const m = g.p[0].st.find(Boolean);
  m.flags.monDrew = 2; m.flags.monTurn = 0; toTurn(g, 1); toTurn(g, 0);
  ok(!g.log.some(l => /at random/.test(l)), 'no late discard');
});
T('Mirror of Oaths only takes the opponent\'s monsters', () => {
  const g = e.duel([{ st: [{ n: 'Mirror of Oaths', pos: 'set' }] }, {}]);
  const mo = g.p[0].st[0], x = g.p[0].deck[g.p[0].deck.length - 1], y = g.p[1].deck[g.p[1].deck.length - 1];
  e.E.lib.ss(g, 0, x, 'atk'); e.E.lib.ss(g, 1, y, 'atk'); g.sw = { ...g.sw, cs: [x, y], by: { 0: [x], 1: [y] } };
  const L2 = { data: {} }; e.E.lib.SC(mo).effs[0].target(g, mo, 0, L2).next();
  ok(L2.data.cs.length === 1 && L2.data.cs[0] === y, `only the opponent's (${(L2.data.cs || []).length})`);
});
T('Monster Gate (Edison): needs a summonable monster in the Deck', () => {
  const g = e.duel([{ hand: ['Monster Gate'], m: ['Sangan'], turn: 3 }, {}]); for (const c of g.p[0].deck) c.id = e.id('Pot of Greed'); g.seq++; e.idle(g);
  ok(!e.has(g, g.p[0].hand[0]), 'not offered');
});
T('Mysterious Guard: the second returns only if the first did ("then")', () => {
  const { duel, idle, act, drive, fld } = e;
  const g = duel([{ m: [{ n: 'Mysterious Guard', pos: 'set' }, 'Marauding Captain'], turn: 3 }, { m: ['Sangan', 'Cyber Dragon'], st: [{ n: 'Book of Moon', pos: 'set' }] }]); idle(g);
  const bom = g.p[1].st[0], s = fld(g, 1, 'Sangan'); act(g, /Flip/);
  drive(g, { pk: pr => /top of the Deck/.test(pr.text) ? pr.opts.filter(o => o.label === 'Sangan').map(o => o.key) : /to the hand/.test(pr.text) ? pr.opts.filter(o => o.label === 'Cyber Dragon').map(o => o.key) : /Book of Moon/.test(pr.text) || pr.opts.some(o => o.u === s.u) ? [pr.opts.find(o => o.u === s.u).key] : null,
    resp: pr => g.chain.length ? e.respondWith(bom)(pr) : null });
  ok(s.pos === 'set' && !!fld(g, 1, 'Cyber Dragon'), 'Sangan turned face-down, Cyber Dragon stays');
});
T('Mystic Swordsman LV2 stops Adhesive Explosive', () => {
  const { E, duel, idle, attack, drive, fld } = e;
  const g = duel([{ m: ['Mystic Swordsman LV2'], turn: 3 }, { m: [{ n: 'Adhesive Explosive', pos: 'set' }] }]); idle(g);
  attack(g, fld(g, 0, 'Mystic Swordsman LV2'), g.p[1].m.find(Boolean)); drive(g);
  ok(!g.p[0].st.some(c => c && E.name(c) === 'Adhesive Explosive') && g.p[1].gy.some(c => E.name(c) === 'Adhesive Explosive'), 'destroyed, never equipped');
});
T('Rainbow Dark Dragon does not banish a face-down DARK', () => {
  const g = e.duel([{ m: ['Rainbow Dark Dragon', { n: 'Sangan', pos: 'set' }], gy: ['Sangan'], turn: 3 }, {}]); e.idle(g);
  e.use(g, e.fld(g, 0, 'Rainbow Dark Dragon')); e.drive(g);
  ok(g.p[0].m.filter(Boolean).length === 2, 'the Set monster stayed');
});
T('Ritual Cage: monster effects can\'t target your Ritual Monsters', () => {
  const g = e.duel([{ st: [{ n: 'Ritual Cage', pos: 'up' }], m: ['Relinquished'] }, { m: ['Caius the Shadow Monarch'] }]);
  ok(!e.E.lib.canTarget(g, e.fld(g, 0, 'Relinquished'), { c: e.fld(g, 1, 'Caius the Shadow Monarch'), p: 1 }), 'not targetable');
});
T('Ryu Kokki still applies when it was banished by the battle', () => {
  const g = e.duel([{ m: ['Ryu Kokki'] }, { m: ['Dark Magician'] }]); const k = e.fld(g, 0, 'Ryu Kokki'), dm = e.fld(g, 1, 'Dark Magician');
  e.E.lib.move(g, k, 'ban', { reason: 'battle', destroyed: true, battle: true, killer: dm });
  const eff = e.E.lib.SC(k).effs[0];
  ok(eff.on(g, { type: 'dsEnd', a: k, t: dm }, k), 'triggers from the banished pile');
});
T('Silent Swordsman LV7: Spells can be activated and resolve negated', () => {
  const { E, duel, idle, use, drive, has } = e;
  const g = duel([{ hand: ['Pot of Greed'], turn: 3 }, { m: ['Silent Swordsman LV7'] }]); idle(g);
  ok(has(g, g.p[0].hand[0]), 'Pot of Greed offered');
  const h0 = g.p[0].hand.length, d0 = g.p[0].deck.length; use(g, g.p[0].hand[0]); drive(g); ok(g.p[0].deck.length === d0, `no draw (${g.p[0].hand.length})`);
});
T('Skull Lair: Main Phase only, picks at resolution (Edison); no "can\'t be targeted" safety', () => {
  const g = e.duel([{ st: [{ n: 'Skull Lair', pos: 'up' }], gy: ['Sangan'] }, { m: ['Sangan'] }]);
  const eff = e.E.lib.SC(g.p[0].st.find(Boolean)).effs[1];
  ok(eff.type === 'ign' && !eff.target, 'Ignition, no target');
});
T('Soul of Fire: not after you attacked, even with the attacker gone', () => {
  const { E, duel, idle, attack, drive, fld, act, has } = e;
  const g = duel([{ hand: ['Soul of Fire'], m: ['Sangan'], turn: 3 }, { m: ['Blue-Eyes White Dragon'] }]); for (const c of g.p[0].deck) c.id = e.id('Blazing Inpachi'); g.seq++; idle(g);
  attack(g, fld(g, 0, 'Sangan'), fld(g, 1, 'Blue-Eyes White Dragon')); drive(g); act(g, /endbp/); drive(g); idle(g);
  ok(g.p[0].deck.some(c => E.lib.race(c) === 'Pyro') && !has(g, g.p[0].hand.find(c => E.name(c) === 'Soul of Fire')), 'not offered');
});
T('Spell Gear: nothing summoned, nothing destroyed', () => {
  const { E, duel, idle, use, drive, find } = e;
  const g = duel([{ hand: ['Spell Gear'], m: ['Ancient Gear Soldier', 'Ancient Gear Soldier', 'Ancient Gear Soldier', 'Sangan'], deckTop: ['Ancient Gear Golem', 'Ancient Gear Golem'], turn: 3 }, {}]); idle(g);
  use(g, find(g, 0, 'Spell Gear')); drive(g, { no: true });
  ok(!!e.fld(g, 0, 'Sangan'), 'Sangan survives when the summon is declined');
});
T('Spell Shattering Arrow also destroys a monster equipped as an Equip Card', () => {
  const { E, duel, idle, use, drive, fld, find } = e;
  const g = duel([{ hand: ['Spell Shattering Arrow'], turn: 3 }, { m: ['X-Head Cannon'], st: ['Y-Dragon Head'] }]);
  const y = g.p[1].st[0], x = fld(g, 1, 'X-Head Cannon'); y.pos = 'up'; y.equipTo = x.u; y.flags.union = true; g.seq++; idle(g);
  use(g, find(g, 0, 'Spell Shattering Arrow')); drive(g);
  ok(y.zone === 'gy' && g.p[1].lp === 7500, 'destroyed for 500');
});
T('Spell Reactor RE and Trap Reactor Y FI work in the Damage Step', () => {
  const g = e.duel([{ m: ['Spell Reactor RE', 'Trap Reactor Y FI'] }, {}]);
  ok(['Spell Reactor RE', 'Trap Reactor Y FI'].every(n => e.E.lib.SC(e.fld(g, 0, n)).effs[0].ds), 'ds');
});
T('Super Conductor Tyranno: not after it attacked', () => {
  const g = e.duel([{ m: ['Super Conductor Tyranno', 'Sangan'] }, {}]); const t = e.fld(g, 0, 'Super Conductor Tyranno'); t.declared = true;
  ok(!e.E.lib.SC(t).effs[0].cond(g, t, 0), 'not usable');
});
T('Super Junior Confrontation is not a destroy effect', () => {
  const g = e.duel([{ hand: ['Super Junior Confrontation'] }, {}]);
  ok(!(e.E.lib.SC(g.p[0].hand[0]).effs[0].tags || {}).destroy, 'no destroy tag');
});
T('Super Solar Nutrient needs a Plant to summon', () => {
  const g = e.duel([{ hand: ['Super Solar Nutrient'], m: ['Copy Plant'], turn: 3 }, {}]); e.idle(g);
  ok(!e.has(g, g.p[0].hand[0]), 'not offered with no Plant in hand or Deck');
});
T('Super-Ancient Dinobeast: a revived Dinosaur of yours only', () => {
  const g = e.duel([{ m: ['Super-Ancient Dinobeast'], hand: ['Monster Reborn'], turn: 3 }, { gy: ['Sabersaurus'] }]); e.idle(g);
  e.use(g, e.find(g, 0, 'Monster Reborn')); e.drive(g);
  ok(!g.log.some(l => /Super-Ancient Dinobeast's effect/.test(l)), 'no draw for the opponent\'s Dinosaur');
});
T('Sword Master comes out when your attacking Warrior dies', () => {
  const { E, duel, idle, attack, drive, fld } = e;
  const g = duel([{ hand: ['Sword Master'], m: ['Marauding Captain'], turn: 3 }, { m: ['Blue-Eyes White Dragon'] }]); idle(g);
  attack(g, fld(g, 0, 'Marauding Captain'), fld(g, 1, 'Blue-Eyes White Dragon')); drive(g, { resp: pr => (pr.opts.find(o => /Sword Master/.test(o.label)) || {}).key });
  ok(!!fld(g, 0, 'Sword Master'), 'Special Summoned');
});
T('Sword of Dragon\'s Soul: the Dragon still dies with the Sword gone', () => {
  const { E, duel, idle, use, attack, drive, fld, find, act } = e;
  const g = duel([{ hand: ["Sword of Dragon's Soul"], m: ['Marauding Captain'], turn: 3 }, { m: ['Blue-Eyes White Dragon'] }]); idle(g);
  use(g, find(g, 0, "Sword of Dragon's Soul")); drive(g, { pk: e.pickName(/Marauding/) });
  attack(g, fld(g, 0, 'Marauding Captain'), fld(g, 1, 'Blue-Eyes White Dragon')); drive(g); if (e.opt(g, /endbp/)) act(g, /endbp/); drive(g);
  ok(g.p[1].gy.some(c => E.name(c) === 'Blue-Eyes White Dragon'), 'destroyed at the end of the Battle Phase');
});
T('The First Sarcophagus: one leaving sends every copy\'s', () => {
  const { E, duel, fld } = e;
  const g = duel([{ st: [{ n: 'The First Sarcophagus', pos: 'up' }, { n: 'The First Sarcophagus', pos: 'up' }, { n: 'The Second Sarcophagus', pos: 'up' }] }, {}]);
  const [a] = g.p[0].st.filter(Boolean); a.f16sarc = []; E.lib.destroy(g, [a], { by: 1 }); e.idle(g);
  ok(!g.p[0].st.some(Boolean), 'the other First and the Second went too');
});
T('The Flute of Summoning Dragon summons Rare Metal Dragon', () => {
  const g = e.duel([{ hand: ['The Flute of Summoning Dragon', 'Rare Metal Dragon'], m: ['Lord of D.'], turn: 3 }, {}]); e.idle(g);
  ok(e.has(g, e.find(g, 0, 'The Flute of Summoning Dragon')), 'offered');
});
T('The Forgiving Maiden (Goat): only with a monster already destroyed by battle', () => {
  const g = q.duel([{ m: ['The Forgiving Maiden'], turn: 3 }, {}]); q.idle(g);
  ok(!q.has(g, q.fld(g, 0, 'The Forgiving Maiden')), 'not offered');
});
T('The Grave of Enkindling needs a monster in both GYs', () => {
  const { duel, idle, attack, fld } = e;
  const g = duel([{ m: ['Blue-Eyes White Dragon'], turn: 3 }, { m: ['Sangan'], st: [{ n: 'The Grave of Enkindling', pos: 'set' }], gy: ['Mystical Elf'] }]); idle(g);
  attack(g, fld(g, 0, 'Blue-Eyes White Dragon'), fld(g, 1, 'Sangan')); let asked = false;
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt; if (/Enkindling/.test(pr.text + pr.opts.map(o => o.label).join())) { asked = true; break; } e.E.act(g, pr.type === 'respond' ? ['pass'] : pr.type === 'yesno' ? ['n'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(!asked, 'not offered');
});
T('The Law of the Normal destroys face-down Normal Monsters', () => {
  const { E, duel, idle, use, drive, find } = e;
  const g = duel([{ hand: ['The Law of the Normal'], m: ['Skull Servant', 'Skull Servant', 'Skull Servant', 'Skull Servant', 'Skull Servant'], turn: 3 }, { m: [{ n: 'Skull Servant', pos: 'set' }] }]); idle(g);
  use(g, find(g, 0, 'The Law of the Normal')); drive(g);
  ok(g.p[1].gy.some(c => E.name(c) === 'Skull Servant'), 'the Set one went');
});
T('The Unhappy Girl: a monster that left and came back is free', () => {
  const { E, duel, idle, attack, drive, fld } = e;
  const g = duel([{ m: ['Luster Dragon'], turn: 3 }, { m: ['The Unhappy Girl'] }]); idle(g);
  const l = fld(g, 0, 'Luster Dragon'); attack(g, l, fld(g, 1, 'The Unhappy Girl')); drive(g);
  ok(E.lib.forbid(g, { type: 'pos', c: l }), 'locked after the battle');
  E.lib.move(g, l, 'hand', { reason: 'effect' }); E.lib.ss(g, 0, l, 'atk'); g.seq++;
  ok(!E.lib.forbid(g, { type: 'attack', c: l }), 'free after it came back');
});
T('The Wicked Eraser: destroyed in the hand, it still destroys the field', () => {
  const { E, duel, find, drive } = e;
  const g = duel([{ hand: ['The Wicked Eraser'], m: ['Sangan'] }, { m: ['Cyber Dragon'] }]);
  E.lib.move(g, find(g, 0, 'The Wicked Eraser'), 'gy', { reason: 'effect', destroyed: true, by: 1 }); e.idle(g); e.act(g, /\[end\]/); drive(g);
  ok(g.p[1].gy.some(c => E.name(c) === 'Cyber Dragon'), 'the field was destroyed');
});
T('Rainbow Path: no search when the attack is not negated', () => {
  const g = e.duel([{ st: [{ n: 'Rainbow Path', pos: 'set' }] }, {}]);
  ok(/if \(!negateAttack\(g\)\) return/.test(String(e.E.lib.SC(g.p[0].st[0]).effs[0].res)), 'checks the negation');
});
T('Poison of the Old Man: the LP gain is not a damage effect', () => {
  const g = e.duel([{ hand: ['Poison of the Old Man'] }, {}]);
  const b = e.E.lib.SC(g.p[0].hand[0]).effs[0].burn;
  ok(typeof b === 'function' && !b(g, { data: { i: 0 } }) && b(g, { data: { i: 1 } }), 'damage mode only');
});

console.log(fails ? `\n${fails} failed` : '\nAll group B guards passed.');
process.exit(fails ? 1 : 0);
