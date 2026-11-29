// Pool wave 2, card audit group F (full-41 to full-46): node build/test_w2_f.js
const { E, C } = require('./load')();
const id = n => { const c = C.find(x => x.n === n); if (!c) throw new Error('no card ' + n); return c.id; };
const FILL = 'Gene-Warped Warwolf';
function duel(o = {}) {
  const mk = (main, ex) => ({ name: 't', main: main ? main.map(id) : Array(40).fill(id(FILL)), extra: (ex || []).map(id) });
  return E.newDuel({ decks: [mk(o.main0, o.ex0), mk(o.main1, o.ex1)], first: o.first || 0, seed: 1, noShuffle: true, names: ['A', 'B'], board: o.board });
}
let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };
const T = (name, f) => { try { f(); } catch (e) { fails++; console.log('FAIL ' + name + ': ' + e.message); } };
const has = (g, text) => !!g.prompt && g.prompt.opts.some(x => (x.label + ' ' + x.key).toLowerCase().includes(text.toLowerCase()));
function choose(g, text) {
  const pr = g.prompt; const o = pr && pr.opts.find(x => (x.label + ' ' + x.key).toLowerCase().includes(text.toLowerCase()));
  if (!o) throw new Error(`no option "${text}" in ${pr && pr.type} p${pr && pr.p} "${pr && pr.text}": ${pr && pr.opts.map(x => x.label + '[' + x.key + ']').join(', ')}`);
  E.act(g, [o.key]);
}
const all = g => g.p.flatMap(P => [...P.hand, ...P.m, ...P.st, ...P.gy, ...P.ban, P.fz]).filter(Boolean);
const on = (g, p, n) => g.p[p].m.find(c => c && E.name(c) === n);
const find = (g, p, n) => [...g.p[p].hand, ...g.p[p].st, ...g.p[p].m, ...g.p[p].gy].find(c => c && E.data(c).n === n);
const inZ = (g, p, z, n) => g.p[p][z].some(c => c && E.data(c).n === n);
const act = (g, p, n) => choose(g, 'a:' + find(g, p, n).u + ':');
const passAll = g => { for (let i = 0; i < 30 && g.prompt && g.prompt.type === 'respond'; i++) E.act(g, ['pass']); };
// pass windows, say yes, answer picks with the first options, until an idle prompt
const run = (g, o = {}) => { for (let i = 0; i < 60 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
  if (o.stop && o.stop(pr)) return;
  if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'yesno') E.act(g, [o.no ? 'n' : 'y']);
  else E.act(g, pr.opts.slice(0, Math.max(pr.min || 1, 1)).map(x => x.key)); } };
const endTurn = g => { if (has(g, 'endbp')) { choose(g, 'endbp'); run(g); } choose(g, 'end'); run(g); };
const atkKey = (g, a, t) => 'atk:' + a.u + ':' + (t ? t.u : 'd');
const declare = (g, a, t) => { if (has(g, '[bp]') || has(g, 'Battle Phase bp')) { choose(g, 'Battle Phase'); passAll(g); } E.act(g, [atkKey(g, a, t)]); };

T('Makiu leaves face-down monsters', () => {
  const g = duel({ board: [{ hand: ['Makiu, the Magical Mist'], m: ['Zaborg the Thunder Monarch'], turn: 2 }, { m: ['Cyber Dragon', { n: 'Kuriboh', pos: 'set' }] }] });
  act(g, 0, 'Makiu, the Magical Mist'); run(g);
  ok(inZ(g, 1, 'gy', 'Cyber Dragon') && !!find(g, 1, 'Kuriboh') && !inZ(g, 1, 'gy', 'Kuriboh'), 'Cyber Dragon destroyed, the face-down Kuriboh stays');
});
T('Minefieldriller flipped by battle and destroyed does not search', () => {
  const g = duel({ board: [{ m: ['Cyber Dragon'], turn: 2 }, { m: [{ n: 'Minefieldriller', pos: 'set' }], gy: ['Sogen'] }] });
  declare(g, on(g, 0, 'Cyber Dragon'), g.p[1].m.find(Boolean)); run(g);
  ok(inZ(g, 1, 'gy', 'Minefieldriller') && inZ(g, 1, 'gy', 'Sogen'), 'Sogen stays in the GY');
});
T('Montage Dragon stays at 0 after Skill Drain leaves', () => {
  const g = duel({ board: [{ hand: ['Montage Dragon', FILL, FILL, FILL], turn: 2 }, { st: [{ n: 'Skill Drain', pos: 'set' }] }] });
  choose(g, 'Special Summon (send'); run(g, { stop: pr => pr.p === 1 && pr.type === 'respond' });
  const sd = g.p[1].st.find(Boolean);
  for (let i = 0; i < 20 && sd.pos === 'set'; i++) { const pr = g.prompt; if (!pr) break; const k = pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + sd.u + ':'));
    if (k) E.act(g, [k.key]); else if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'idle' && pr.p === 0) choose(g, 'end'); else E.act(g, [pr.opts[0].key]); }
  run(g); const m = on(g, 0, 'Montage Dragon');
  ok(m && E.atk(g, m) === 0, `0 ATK under Skill Drain (${m && E.atk(g, m)})`);
  E.lib.move(g, sd, 'gy', { reason: 'rule' });
  ok(m && E.atk(g, m) === 0, `still 0 after Skill Drain leaves (${m && E.atk(g, m)})`);
});
T('Morphing Jar 2 shuffles itself too and counts it', () => {
  const g = duel({ board: [{ m: [{ n: 'Morphing Jar 2', pos: 'set' }], turn: 2 }, {}] });
  choose(g, 'Flip Summon'); run(g);
  const ms = g.p[0].m.filter(Boolean);
  ok(ms.length === 1 && ms[0].pos === 'set' && E.data(ms[0]).n === FILL, `the Jar went back and 1 monster was summoned (${ms.map(x => E.data(x).n)})`);
});
const mantiSet = () => { const g = duel({ board: [{ hand: ['Mosaic Manticore'], m: [FILL, 'Cyber Dragon'], turn: 2 }, { m: ['Sangan'] }] });
  choose(g, 'set:' + g.p[0].hand[0].u); run(g); return g; };
T('Mosaic Manticore Tribute Set, flipped up by an attack, returns its Tributes', () => {
  const g = mantiSet(); endTurn(g);
  declare(g, on(g, 1, 'Sangan'), g.p[0].m.find(Boolean)); run(g); endTurn(g);
  ok(on(g, 0, FILL) && on(g, 0, 'Cyber Dragon'), 'both Tributes back in your Standby Phase');
});
T('Mosaic Manticore only in your next Standby Phase', () => {
  const g = mantiSet(); endTurn(g); endTurn(g);
  choose(g, 'Flip Summon'); run(g); endTurn(g); endTurn(g);
  ok(!on(g, 0, FILL) && !on(g, 0, 'Cyber Dragon'), 'face-down at the first Standby Phase: nothing returns later');
});
T('Ceremonial Tokens are no Synchro Material', () => {
  const g = duel({ main1: [...Array(38).fill(FILL), 'Earthbound Immortal Uru', FILL], board: [{ m: [FILL], turn: 2 }, { lp: 3000, st: ['Offering to the Immortals'] }] });
  declare(g, on(g, 0, FILL)); choose(g, 'a:' + g.p[1].st.find(Boolean).u + ':'); run(g);
  const t = g.p[1].m.find(Boolean);
  ok(t && E.lib.forbid(g, { type: 'material', how: 'synchro', c: t, p: 1 }), 'forbidden as Synchro Material');
});
T('Pandaborg: no payment with no Level 4 Psychic in the Deck', () => {
  const g = duel({ board: [{ m: ['Cyber Dragon'], turn: 2 }, { m: ['Pandaborg'] }] });
  declare(g, on(g, 0, 'Cyber Dragon'), on(g, 1, 'Pandaborg')); run(g);
  ok(inZ(g, 1, 'gy', 'Pandaborg') && g.p[1].lp === 8000 - (2100 - 1700), `no 800 paid (${g.p[1].lp})`);
});
T('Prevention Star targets; moved by Tailor it watches the new monster', () => {
  const g = duel({ board: [{ hand: ['Prevention Star'], m: ['Patroid', FILL], turn: 3 }, { m: ['Lord of D.', 'Blue-Eyes White Dragon', 'Cyber Dragon'] }] });
  choose(g, 'pos:' + on(g, 0, 'Patroid').u); run(g);
  act(g, 0, 'Prevention Star'); let seen = null;
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'pick' && /their/.test(pr.text)) seen = pr.opts.map(o => o.label).join();
    if (pr.type === 'respond') E.act(g, ['pass']); else E.act(g, [pr.opts[0].key]); }
  ok(seen != null && !/Blue-Eyes/.test(seen), `Blue-Eyes (Lord of D.) not offered (${seen})`);
  const st = g.p[0].st.find(Boolean); E.lib.equip(g, st, on(g, 0, FILL));
  ok(st.flags.f42eq === on(g, 0, FILL).u, 'the banish watches the new equipped monster');
});
T('Rapid-Fire Magician burns when the Spell is destroyed by a chained MST', () => {
  const g = duel({ board: [{ hand: ['Pot of Greed'], m: ['Rapid-Fire Magician'], turn: 2 }, { st: [{ n: 'Mystical Space Typhoon', pos: 'set' }] }] });
  act(g, 0, 'Pot of Greed'); const mst = g.p[1].st.find(Boolean);
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    const k = pr.type === 'respond' && pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + mst.u + ':'));
    if (k) E.act(g, [k.key]); else if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'pick') choose(g, 'Pot of Greed'); else E.act(g, [pr.opts[0].key]); }
  ok(inZ(g, 1, 'gy', 'Mystical Space Typhoon') && g.p[1].lp === 7600, `400 damage (${g.p[1].lp})`);
});
T('Relinquished Spider needs a Defense monster to destroy', () => {
  const g = duel({ board: [{ m: ['Relinquished Spider'], gy: ['Pinch Hopper', 'Pinch Hopper', 'Pinch Hopper', 'Pinch Hopper'], turn: 2 }, { m: [FILL] }] });
  ok(!has(g, 'a:' + on(g, 0, 'Relinquished Spider').u + ':'), 'not offered');
});
T('Rockstone Warrior: both Tokens or none', () => {
  const g = duel({ board: [{ m: ['Rockstone Warrior', FILL, FILL, FILL, FILL], turn: 2 }, { m: ['Blue-Eyes White Dragon'] }] });
  declare(g, on(g, 0, 'Rockstone Warrior'), on(g, 1, 'Blue-Eyes White Dragon')); run(g);
  ok(inZ(g, 0, 'gy', 'Rockstone Warrior') && !g.p[0].m.some(c => c && E.data(c).n === 'Rockstone Token'), 'no Token with 1 free zone');
});
T('Sand Moth switches its original values (also under Skill Drain)', () => {
  const g = duel({ board: [{ hand: ['Dark Hole'], m: [{ n: 'Sand Moth', pos: 'set' }], st: [{ n: 'Skill Drain', pos: 'up' }], turn: 2 }, {}] });
  act(g, 0, 'Dark Hole'); run(g);
  const m = on(g, 0, 'Sand Moth');
  ok(m && E.atk(g, m) === 2000 && E.lib.baseDef(m) === 1000 && E.def(g, m) === 1000, `2000/1000 (${m && E.atk(g, m)}/${m && E.def(g, m)})`);
});
T('Savage Colosseum forces attacks; a negated attack does not count', () => {
  const g = duel({ board: [{ hand: ['Savage Colosseum'], m: [FILL], turn: 2 }, { st: [{ n: 'Negate Attack', pos: 'set' }] }] });
  act(g, 0, 'Savage Colosseum'); run(g);
  ok(!has(g, 'End turn'), 'End turn not offered while the monster must attack');
  choose(g, 'Battle Phase'); passAll(g); E.act(g, [atkKey(g, on(g, 0, FILL))]); const na = g.p[1].st.find(Boolean);
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    const k = pr.type === 'respond' && pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + na.u + ':'));
    E.act(g, [k ? k.key : pr.type === 'respond' ? 'pass' : pr.opts[0].key]); }
  endTurn(g);
  ok(inZ(g, 0, 'gy', FILL), 'destroyed in the End Phase');
});
T('Searchlightman stops effects that Set', () => {
  const g = duel({ board: [{ m: [{ n: 'Searchlightman', pos: 'set' }], turn: 2 }, { m: [FILL] }] });
  choose(g, 'Flip Summon'); run(g);
  ok(E.lib.forbid(g, { type: 'setByEffect', p: 1, c: on(g, 0, 'Searchlightman') }), 'the opponent’s effects can’t Set');
});
T('Shreddder: a raised Level does not count', () => {
  const g = duel({ board: [{ hand: ['Cyber Dragon'], m: ['Shreddder'], turn: 2 }, { m: ['Red-Eyes Black Dragon'] }] });
  g.p[0].hand[0].flags.lv = 8; g.seq++;
  E.act(g, [g.prompt.opts.find(o => /End turn/.test(o.label)).key]); run(g); endTurn(g);
  const c = g.p[0].hand.find(x => E.data(x).n === 'Cyber Dragon'); c.flags.lv = 8; g.seq++;
  E.act(g, ['bp']); passAll(g); E.act(g, ['endbp']); run(g);
  ok(!has(g, 'a:' + on(g, 0, 'Shreddder').u + ':'), 'Level 7 Red-Eyes is out of reach of a Cyber Dragon raised to 8');
});
T('Spider Egg: no Tokens when the attack can’t be negated', () => {
  const g = duel({ board: [{ m: ['Elemental HERO Wildheart'], turn: 2 }, { st: ['Spider Egg'], gy: ['Pinch Hopper', 'Pinch Hopper', 'Pinch Hopper'] }] });
  declare(g, on(g, 0, 'Elemental HERO Wildheart')); choose(g, 'a:' + g.p[1].st.find(Boolean).u + ':'); run(g);
  ok(!g.p[1].m.some(Boolean), 'no Spider Tokens');
});
T('Spiders’ Lair turns the attacker even when the Insect is destroyed', () => {
  const g = duel({ board: [{ st: [{ n: "Spiders' Lair", pos: 'up' }], m: ['Pinch Hopper'], turn: 2 }, { m: ['Cyber Dragon'] }] });
  act(g, 0, "Spiders' Lair"); run(g); endTurn(g);
  declare(g, on(g, 1, 'Cyber Dragon'), on(g, 0, 'Pinch Hopper')); run(g, { no: true });
  choose(g, 'endbp'); run(g, { no: true });
  ok(on(g, 1, 'Cyber Dragon').pos === 'def', 'Cyber Dragon changed to Defense');
});
T('Tongue Twister draws after being turned face-down', () => {
  const g = duel({ board: [{ hand: ['Tongue Twister', 'Book of Moon', 'Dark Hole'], m: [FILL], turn: 2 }, {}] });
  choose(g, 'ns:' + find(g, 0, 'Tongue Twister').u); run(g);
  act(g, 0, 'Book of Moon'); run(g);
  const h = g.p[0].hand.length; act(g, 0, 'Dark Hole'); run(g);
  ok(inZ(g, 0, 'ban', 'Tongue Twister') && g.p[0].hand.length === h - 1 + 2, `drew 2 (${g.p[0].hand.length})`);
});
T('Total Defense Shogun stays in Attack Position under Skill Drain', () => {
  const g = duel({ board: [{ hand: ['Total Defense Shogun'], m: [FILL, FILL], turn: 2 }, { st: [{ n: 'Skill Drain', pos: 'up' }] }] });
  choose(g, 'ns:' + g.p[0].hand[0].u); run(g);
  ok(on(g, 0, 'Total Defense Shogun').pos === 'atk', 'not changed');
});
T('Treasure Map can’t answer Dust Tornado', () => {
  const g = duel({ board: [{ st: [{ n: 'Treasure Map', pos: 'set' }], turn: 2 }, { st: [{ n: 'Dust Tornado', pos: 'set' }] }], first: 1 });
  const map = g.p[0].st.find(Boolean), dt = g.p[1].st.find(Boolean);
  let offered = false;
  for (let i = 0; i < 20 && g.prompt; i++) { const pr = g.prompt;
    if (pr.p === 0 && pr.opts.some(o => o.key.startsWith('a:' + map.u + ':')) && dt.pos !== 'set') { offered = true; break; }
    const k = pr.p === 1 && dt.pos === 'set' && pr.opts.find(o => o.key.startsWith('a:' + dt.u + ':'));
    if (k) E.act(g, [k.key]); else if (pr.type === 'respond') E.act(g, ['pass']); else if (pr.type === 'pick') choose(g, 'u' + map.u); else if (dt.pos !== 'set') break; else E.act(g, [pr.opts[0].key]); }
  ok(dt.pos !== 'set' || inZ(g, 1, 'gy', 'Dust Tornado'), 'Dust Tornado used');
  ok(!offered && inZ(g, 0, 'gy', 'Treasure Map') && !g.log.some(l => /activated Treasure Map/.test(l)), 'Treasure Map not offered');
});
T('Trojan Blast ignores your own Creature Swap, answers theirs', () => {
  const g = duel({ board: [{ hand: ['Creature Swap'], m: [FILL], st: [{ n: 'Trojan Blast', pos: 'set' }], turn: 3 }, { m: ['Cyber Dragon'] }] });
  act(g, 0, 'Creature Swap'); let offered = false; const tb = g.p[0].st.find(c => c && E.data(c).n === 'Trojan Blast');
  run(g, { stop: pr => { if (pr.p === 0 && (/Trojan Blast/.test(pr.text) || pr.opts.some(o => o.key.startsWith('a:' + tb.u + ':')))) offered = true; return false; }, no: true });
  ok(on(g, 1, FILL) && !offered, 'not offered for your own control switch');
  const h = duel({ first: 1, board: [{ m: [FILL], st: [{ n: 'Trojan Blast', pos: 'set' }], turn: 3 }, { hand: ['Creature Swap'], m: ['Cyber Dragon'], turn: 3 }] });
  act(h, 1, 'Creature Swap'); run(h);
  ok(inZ(h, 0, 'gy', FILL) && h.p[1].lp === 8000 - 2000, `destroyed and burned (${h.p[1].lp})`);
});
T('Trojan Gladiator Beast draws only after the Special Summon', () => {
  const g = duel({ board: [{ hand: ['Gladiator Beast Laquari'], st: [{ n: 'Trojan Gladiator Beast', pos: 'set' }], turn: 3 }, { m: [FILL], st: [{ n: 'Scapegoat', pos: 'set' }] }] });
  act(g, 0, 'Trojan Gladiator Beast'); const sg = g.p[1].st.find(Boolean); const h = g.p[0].hand.length;
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    const k = pr.type === 'respond' && pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + sg.u + ':'));
    E.act(g, [k ? k.key : pr.type === 'respond' ? 'pass' : pr.opts[0].key]); }
  ok(g.p[1].m.filter(Boolean).length === 5 && g.p[0].hand.length === h, `no draw (${g.p[0].hand.length})`);
});
T('Turret Warrior: a variable-ATK Warrior adds 0', () => {
  const g = duel({ board: [{ hand: ['Turret Warrior'], m: ['Evil HERO Dark Gaia'], turn: 2 }, {}] });
  const gaia = on(g, 0, 'Evil HERO Dark Gaia'); gaia.flags.raceTo = 'Warrior'; gaia.flags.baseAtk = 3000; gaia.flags.ownBaseAtk = true; g.seq++;
  choose(g, 'pos:' + gaia.u);   // refresh the options after the change above
  choose(g, 'Special Summon (Tribute a Warrior)'); run(g);
  const t = on(g, 0, 'Turret Warrior'); ok(t && E.atk(g, t) === 1200, `1200 ATK (${t && E.atk(g, t)})`);
});
T('UFOroid Fighter with Power Bond doubles its original ATK', () => {
  const g = duel({ ex0: ['UFOroid Fighter'], board: [{ hand: ['Power Bond', 'UFOroid', 'Marauding Captain'], turn: 2 }, {}] });
  act(g, 0, 'Power Bond'); run(g);
  const f = on(g, 0, 'UFOroid Fighter'); ok(f && E.atk(g, f) === 4800 && E.lib.baseDef(f) === 2400, `4800 ATK, 2400 original DEF (${f && E.atk(g, f)})`);
});
T('Victory Dragon: only Dragons can be Tributed', () => {
  const g = duel({ board: [{ hand: ['Victory Dragon'], m: ['Blue-Eyes White Dragon', 'Blue-Eyes White Dragon', 'Blue-Eyes White Dragon', 'Sangan'], turn: 2 }, {}] });
  choose(g, 'ns:' + g.p[0].hand[0].u);
  let seen = ''; for (let i = 0; i < 5 && g.prompt && g.prompt.type === 'pick'; i++) { seen += g.prompt.opts.map(o => o.label).join(); E.act(g, g.prompt.opts.slice(0, g.prompt.min).map(o => o.key)); }
  ok(!/Sangan/.test(seen), 'Sangan not offered');
});
T('Victory Viper: Option Token disappears when it is turned face-down', () => {
  const g = duel({ board: [{ hand: ['Book of Moon'], m: ['Victory Viper XX03'], turn: 2 }, { m: ['Sangan'] }] });
  declare(g, on(g, 0, 'Victory Viper XX03'), on(g, 1, 'Sangan'));
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    if (pr.type === 'respond') E.act(g, ['pass']); else if (has(g, 'Option Token')) choose(g, 'Option Token'); else E.act(g, [pr.opts[0].key]); }
  ok(g.p[0].m.some(c => c && E.data(c).n === 'Option Token'), 'Token summoned');
  act(g, 0, 'Book of Moon');
  for (let i = 0; i < 10 && g.prompt && g.prompt.type !== 'idle'; i++) { if (g.prompt.type === 'pick') choose(g, 'Victory Viper'); else if (g.prompt.type === 'respond') E.act(g, ['pass']); else E.act(g, [g.prompt.opts[0].key]); }
  ok(!g.p[0].m.some(c => c && E.data(c).n === 'Option Token'), 'Token gone');
});
T('Viser Des: its effect stops if the opponent takes control', () => {
  const g = duel({ board: [{ hand: ['Viser Des'], turn: 2 }, { hand: ['Change of Heart'], m: [FILL] }] });
  choose(g, 'ns:' + g.p[0].hand[0].u); run(g); const v = on(g, 0, 'Viser Des'); endTurn(g);
  act(g, 1, 'Change of Heart'); run(g); endTurn(g);
  ok(v.ctrl === 0 && !v.flags.f46vd && !E.lib.has(g, v, 'noBattleDestroy'), 'effect no longer applies after it comes back');
});
T('Voltanis: not after a paid-off Magic Drain', () => {
  const g = duel({ board: [{ hand: ['Pot of Greed', 'Dark Hole'], turn: 2 }, { hand: ['Voltanis the Adjudicator'], m: [FILL], st: [{ n: 'Magic Drain', pos: 'set' }] }] });
  act(g, 0, 'Pot of Greed'); const md = g.p[1].st.find(Boolean); let offered = false;
  for (let i = 0; i < 20 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    const k = pr.type === 'respond' && pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + md.u + ':'));
    if (pr.p === 1 && /Voltanis/.test(pr.text + pr.opts.map(o => o.label))) offered = true;
    if (k) E.act(g, [k.key]); else if (pr.type === 'yesno') E.act(g, [pr.p === 0 ? 'y' : 'n']); else E.act(g, [pr.type === 'respond' ? 'pass' : pr.opts[0].key]); }
  ok(inZ(g, 0, 'gy', 'Dark Hole') && !offered, 'Voltanis not offered');
});
T('Voltanis counts a face-down Fairy it Tributed', () => {
  const g = duel({ board: [{ hand: ['Pot of Greed'], m: ['Cyber Dragon'], turn: 2 }, { hand: ['Voltanis the Adjudicator', FILL], m: [{ n: 'Shining Angel', pos: 'set' }], st: [{ n: 'Magic Jammer', pos: 'set' }] }] });
  act(g, 0, 'Pot of Greed'); const mj = g.p[1].st.find(Boolean);
  for (let i = 0; i < 30 && g.prompt && g.prompt.type !== 'idle'; i++) { const pr = g.prompt;
    const k = pr.type === 'respond' && pr.p === 1 && pr.opts.find(o => o.key.startsWith('a:' + mj.u + ':') || /Voltanis/.test(o.label));
    if (k) E.act(g, [k.key]); else if (pr.type === 'yesno') E.act(g, ['y']); else if (pr.type === 'pick' && pr.opts.some(o => o.label.includes(FILL))) choose(g, FILL); else E.act(g, pr.type === 'respond' ? ['pass'] : pr.opts.slice(0, pr.min || 1).map(o => o.key)); }
  ok(on(g, 1, 'Voltanis the Adjudicator') && inZ(g, 0, 'gy', 'Cyber Dragon'), 'Cyber Dragon destroyed');
});
T('Wrath of Neos on a Token treated as Neos does nothing', () => {
  const g = duel({ board: [{ hand: ['Wrath of Neos', 'Scapegoat'], m: [FILL], turn: 2 }, { m: [FILL] }] });
  const tok = E.lib.token(g, 0, { n: 'Sheep Token', a: 'EARTH', r: 'Beast', lv: 1, atk: 0, def: 0 }, 'atk');
  E.lib.turnFlag(g, tok, 'prismaName', 'Elemental HERO Neos'); g.seq++;
  E.act(g, ['bp']); passAll(g); E.act(g, ['endbp']); run(g);
  act(g, 0, 'Wrath of Neos'); run(g);
  ok(on(g, 1, FILL) && g.p[0].m.includes(tok), 'nothing destroyed, the Token stays');
});
T('X-Saber Axel draws once per Saber destroyed', () => {
  const g = duel({ board: [{ m: ['X-Saber Axel', 'XX-Saber Faultroll'], turn: 2 }, { m: ['XX-Saber Faultroll'] }] });
  const h = g.p[0].hand.length;
  declare(g, on(g, 0, 'XX-Saber Faultroll'), on(g, 1, 'XX-Saber Faultroll')); run(g);
  ok(g.p[0].hand.length === h + 2, `drew 2 (${g.p[0].hand.length - h})`);
});
T('Zero Gardna protects the user’s monsters, not its owner’s', () => {
  const g = duel({ board: [{ m: ['Zero Gardna', FILL], turn: 2 }, { m: [FILL] }] });
  const z = on(g, 0, 'Zero Gardna'); z.owner = 1; g.seq++;
  act(g, 0, 'Zero Gardna'); run(g);
  ok(E.lib.has(g, on(g, 0, FILL), 'noBattleDestroy') && !E.lib.has(g, on(g, 1, FILL), 'noBattleDestroy'), 'your monsters are protected');
});

console.log(fails ? `\n${fails} failed` : '\nAll group F guards passed.');
process.exit(fails ? 1 : 0);
