/* Rebuild a position dumped by build/ai_audit.js --log (a <fmt>-<game>-<n>-<blunder>.json file) and show how each AI scores it.
 node build/ai_replay.js <dump.json> [level] [runs]
 Runs on the YGOPro engine, the one players run since 1.84 (2026-12-01); OLD_ENGINE=1 replays a dump made on the old engine. */
const path = require('path'), fs = require('fs'), vm = require('vm');
const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8')); const lv = process.argv[3] || D.lv || 'tournament', RUNS = +process.argv[4] || 3;
const root = path.join(__dirname, '..');
async function loadOld() {
  const ctx = { window: {}, console, Math, Date }; vm.createContext(ctx);
  const files = ['data/cards.js', 'data/decks.js', 'goat/data/cards.js', 'goat/data/decks.js', 'js/engine.js'];
  for (const f of fs.readdirSync(path.join(root, 'js/cards')).filter(f => f.endsWith('.js')).sort()) files.push('js/cards/' + f);
  for (const f of files) vm.runInContext(fs.readFileSync(path.join(root, f), 'utf8'), ctx, { filename: f });
  let OLD = null; if (fs.existsSync(path.join(root, 'build/ai_old.js'))) { vm.runInContext(fs.readFileSync(path.join(root, 'build/ai_old.js'), 'utf8'), ctx); OLD = ctx.window.EdisonAI; }
  vm.runInContext(fs.readFileSync(path.join(root, 'js/ai.js'), 'utf8'), ctx); const E = ctx.window.EdisonEngine;
  if (D.fmt === 'goat') E.init(ctx.window.GOAT_CARDS, { format: 'goat' }); else E.init(ctx.window.EDISON_CARDS);
  return { E, AI: ctx.window.EdisonAI, OLD };
}
async function loadYgo() {
  const ctx = await (await import(path.join(root, 'play/engine-ygo/test.mjs'))).load(), E = ctx.EdisonEngine, AI = ctx.EdisonAI; let OLD = null;
  if (fs.existsSync(path.join(root, 'build/ai_old.js'))) { vm.runInContext(fs.readFileSync(path.join(root, 'build/ai_old.js'), 'utf8'), ctx); OLD = ctx.EdisonAI; ctx.EdisonAI = AI; }
  E.init(ctx.FORMATS[D.fmt || 'edison'].cards, { format: D.fmt || 'edison' }); return { E, AI, OLD };
}
(async () => {
  const { E, AI, OLD } = process.env.OLD_ENGINE ? await loadOld() : await loadYgo();
  const g = E.newDuel({ ...D.cfg, quiet: true }); D.history.forEach((k, i) => E.act(g, k, D.pzs[i]));
  console.log('found', D.found, 'picked', D.keys, 'by', D.who, '\n' + g.prompt.text, g.prompt.opts.map(o => o.key + '=' + o.label).join('; '));
  for (const [nm, A] of [['old', OLD], ['new', AI]]) if (A) for (let r = 0; r < RUNS; r++) {
    const t = Date.now(); const sc = A.scoreMoves(g, D.me, lv);
    console.log(nm, (Date.now() - t) + 'ms', sc.map(s => s.k.join(',') + ' ' + s.v.toFixed(0)).join(' | '));
  }
})();
