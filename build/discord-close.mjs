// Closes Discord forum threads once their Design Queue card ships (Zack, 2026-12-05: "once something is addressed in an update,
// that it like tags that and then moves it out of the like the main suggestions log and then puts that into something like completed").
// A card in the Shipped column that carries `dt` (Discord threads, set by the report checker's board-intake.mjs) gets, per thread:
//   #bug-reports  -> tag Fixed (Open removed), then closed
//   #suggestions  -> tag Added (Planned / Not now removed), then closed
// Closed posts drop below the open ones, and the Fixed / Added tag is the "completed" list. A player reply reopens a post.
// It posts nothing: the Watcher's own "Now in the game as of version 1.90 v729: ..." reply comes from feature-requests
// (discord-reply.mjs), which closes the thread again after posting when this script has closed it.
// `dtr` ([thread, message]: an extra ask inside someone else's thread) is left open. Each thread is handled once
// (marketing/discord/threads-closed.json). ship.mjs runs this after every live game push.
//   node build/discord-close.mjs --dry       show what would happen
//   node build/discord-close.mjs             do it
//   node build/discord-close.mjs --only <thread id>   just that thread (testing)
//   node build/discord-close.mjs --seed      mark every shipped card's threads as handled, change nothing (first run)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const QF = path.join(ROOT, 'notes/sessions/game-design/design-queue/index.html');
const STATE = process.env.DISCORD_CLOSED || path.join(ROOT, 'marketing/discord/threads-closed.json');
const args = new Set(process.argv.slice(2));
const DRY = args.has('--dry'), SEED = args.has('--seed');
const API = 'https://discord.com/api/v10';
const FORUM = { '1576759350687436801': 'bug-reports', '1576759365657169961': 'suggestions' };
const DONE = { 'bug-reports': 'Fixed', suggestions: 'Added' };
const DROP = { 'bug-reports': ['Open'], suggestions: ['Planned', 'Not now'] };

const env = fs.readFileSync(path.join(ROOT, '.env'), 'utf8');
const TOKEN = (env.match(/^DISCORD_WATCHER_TOKEN=(.+)$/m) || [])[1]?.trim().replace(/^["']|["']$/g, '');
const H = { Authorization: 'Bot ' + TOKEN, 'Content-Type': 'application/json', 'User-Agent': 'DiscordBot (learnretro.com, 1.0)' };
async function api(p, opt = {}) {
  for (let i = 0; i < 4; i++) {
    const r = await fetch(API + p, { ...opt, headers: H });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await new Promise(s => setTimeout(s, ((j.retry_after || 2) + 0.5) * 1000)); continue; }
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error(`Discord ${r.status} on ${p}: ${JSON.stringify(j).slice(0, 200)}`);
    return j;
  }
  throw new Error('Discord kept rate-limiting');
}

const q = fs.readFileSync(QF, 'utf8');
const A = q.indexOf('// ITEMS:BEGIN'), B = q.indexOf('// ITEMS:END');
const items = q.slice(A, B).split('\n').map(l => l.trim().replace(/,$/, '')).filter(l => l.startsWith('{')).map(l => { try { return JSON.parse(l); } catch { return null; } }).filter(Boolean);
const shipped = items.filter(x => x.lane === 'shipped' && x.dt && x.dt.length);
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : {};
const save = () => { if (!DRY) { fs.mkdirSync(path.dirname(STATE), { recursive: true }); fs.writeFileSync(STATE, JSON.stringify(state, null, 1) + '\n'); } };

if (SEED) {
  for (const c of shipped) for (const t of c.dt || []) state[t] ||= 'seeded';
  save(); console.log('Marked the threads of ' + shipped.length + ' shipped cards as handled. Nothing was sent.'); process.exit(0);
}

const today = new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'America/Chicago' });
const todo = new Map();   // one entry per thread, even when two shipped cards share it
const ONLY = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null;   // test on one thread
for (const c of shipped) for (const t of c.dt || []) if ((!ONLY || t === ONLY) && !state[t] && !todo.has(t)) todo.set(t, c);
if (!todo.size) { console.log('Discord: no shipped threads to close.'); process.exit(0); }

let n = 0;
for (const [thread, c] of todo) {
  let ch;
  try { ch = await api(`/channels/${thread}`); } catch (e) { console.log(`  skip ${thread} ("${c.t}"): ${e.message}`); if (/ 404 /.test(e.message) && !DRY) { state[thread] = 'gone'; save(); } continue; }
  const forum = FORUM[ch.parent_id];
  if (!forum) { console.log(`  skip "${ch.name}": not in #bug-reports or #suggestions`); continue; }
  const parent = await api(`/channels/${ch.parent_id}`);
  const tagId = name => (parent.available_tags.find(t => t.name.toLowerCase() === name.toLowerCase()) || {}).id;
  const done = tagId(DONE[forum]), drop = DROP[forum].map(tagId).filter(Boolean);
  if (!done) { console.log(`  stop: #${forum} has no ${DONE[forum]} tag`); process.exit(1); }
  const tags = [...new Set([...(ch.applied_tags || []).filter(t => !drop.includes(t)), done])].slice(0, 5);
  console.log(`  ${DRY ? 'would tag' : 'tagged'} ${DONE[forum]} + close #${forum} "${ch.name}"  [card: ${c.t}]`);
  if (DRY) continue;
  await api(`/channels/${thread}`, { method: 'PATCH', body: JSON.stringify({ applied_tags: tags, archived: true }) });
  state[thread] = today; save(); n++;
}
console.log(DRY ? 'Dry run: nothing was sent.' : `Discord: ${n} thread${n === 1 ? '' : 's'} handled.`);
