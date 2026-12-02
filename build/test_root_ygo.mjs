// The root-cause guards (build/test_root.js) run on the YGOPro engine, the one players run since 1.84 (duel-simulator, 2026-12-01:
// "so the guards check what players actually run"). Same file, same checks; only the engine underneath changes. Guards that read
// the old engine's own card scripts or helpers have no meaning on YGOPro and are listed in OLD_ONLY below (skipped, not failed).
//   node build/test_root_ygo.mjs            all guards
import { createRequire } from 'node:module'; import Module from 'node:module'; import path from 'node:path';
const require = createRequire(import.meta.url), HERE = path.dirname(new URL(import.meta.url).pathname.replace(/%20/g, ' '));
const { load } = await import(path.join(HERE, '../play/engine-ygo/test.mjs'));
const ctx = await load(); const E = ctx.EdisonEngine, AI = ctx.EdisonAI; E.init(ctx.FORMATS.edison.cards, { format: 'edison' });
const fake = () => ({ ctx: { window: ctx }, E, AI, C: ctx.FORMATS.edison.cards, DECKS: ctx.FORMATS.edison.decks || [] });
const orig = Module._load; Module._load = function (req, parent, ...rest) { if (/(^|\/)load(\.js)?$/.test(req) && parent && /build\/test_root\.js$/.test(parent.filename)) return fake; return orig.call(this, req, parent, ...rest); };
process.env.YGO_ROOT = '1';
// the old engine's internals: a guard that reaches for them is old-engine only (it sets up or drives the duel through code YGOPro doesn't have)
const OLD = name => new Proxy(function () {}, { get(t, k) { if (k === Symbol.toPrimitive || k === 'then') return undefined; throw new Error('OLD_ONLY ' + name + '.' + String(k)); }, apply() { throw new Error('OLD_ONLY ' + name + '()'); } });
for (const k of ['lib', 'SCRIPTS', 'idleOpts', 'battleOpts', 'fieldOf', 'monsOf', 'test', 'cond', 'namesPos']) if (!(k in E)) E[k] = OLD('E.' + k);
const nd = E.newDuel; E.newDuel = cfg => { const g = nd(cfg); for (const P of g.p) if (!P.fieldOf) P.fieldOf = OLD('P.fieldOf'); return g; };
// count: a FAIL whose message is OLD_ONLY is a skip
const log = console.log; let skip = 0, fail = 0, ok = 0; const fails = [];
const skipped = [];
// a skip is only a guard that reached for one of the old engine's internals (OLD_ONLY, above); every other failure counts as a failure
console.log = (...a) => { const t = a.join(' '); if (/^FAIL /.test(t)) { const w = (t.match(/OLD_ONLY (\S+)/) || [])[1]; if (w) { skip++; skipped.push(t.replace(/^FAIL /, '').slice(0, 90) + '  [' + w + ']'); return; } fail++; fails.push(t); } else if (/^ok /.test(t)) ok++; else if (/failed$|passed\.$/.test(t)) return; log(...a); };
process.on('exit', () => { console.log = log; if (process.env.SHOW_SKIPS) log('Skipped (old-engine internals):\n' + skipped.map(x => '  ' + x).join('\n')); log(`\nOn YGOPro: ${ok} checks pass, ${fail} fail, ${skip} skipped (old-engine only; SHOW_SKIPS=1 lists them). The YGOPro ports of the failing guards are in play/engine-ygo/tests/root-ported.mjs.`); process.exitCode = fail ? 1 : 0; });
require(path.join(HERE, 'test_root.js'));
