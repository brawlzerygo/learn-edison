// Posts game release notes to the Learn Retro Discord (Zack, 2026-12-03).
// A new version goes to #announcements and pings the Game Updates role; a hotfix (new lines added to the
// current version) goes to #hotfixes with no ping. Reads the LIVE notes (play-site/js/notes.js), so nothing
// unreleased is ever posted. Each line carries its picture from play-site/shots/ when it has one.
// It remembers what it already posted in marketing/discord/updates-posted.json and only posts what's new.
//
//   node build/discord-update.mjs --dry    show what would be posted, post nothing
//   node build/discord-update.mjs          post it (duel-simulator runs this after every live release)
//   node build/discord-update.mjs --seed   mark everything live now as posted, post nothing
//
// Webhook addresses live in .env only: DISCORD_ANNOUNCEMENTS_WEBHOOK, DISCORD_HOTFIXES_WEBHOOK.
// DISCORD_TEST_WEBHOOK, if set, receives every post instead (for testing in a private channel).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const SITE = path.join(ROOT, 'play-site');
const STATE = process.env.DISCORD_STATE || path.join(ROOT, 'marketing/discord/updates-posted.json');
const ROLE = '1578127171334176949'; // Game Updates
const NAME = 'Learn Retro Updates';
const args = new Set(process.argv.slice(2));
const DRY = args.has('--dry'), SEED = args.has('--seed');
// Every posted message id goes in marketing/discord/message-ids.log, so a post can be fixed later with
// DELETE or PATCH <webhook>/messages/<id> (the webhook may change its own posts).
const logId = (r, what) => { try { fs.appendFileSync(path.join(ROOT, 'marketing/discord/message-ids.log'), `${new Date().toISOString()} ${what} ${r?.id}\n`); } catch {} };

function env() {
  const out = {};
  const f = path.join(ROOT, '.env');
  if (fs.existsSync(f)) for (const l of fs.readFileSync(f, 'utf8').split('\n')) {
    const m = l.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*?)\s*$/);
    if (m) out[m[1]] = m[2].replace(/^["']|["']$/g, '');
  }
  return { ...out, ...process.env };
}

// DC_BUILD names the hotfix when quick follow-ups keep its number (Zack, 2026-12-08: "we should still be on like 766")
const BUILD = process.env.DC_BUILD || (fs.readFileSync(path.join(SITE, 'index.html'), 'utf8').match(/\?v=(\d+)/) || [])[1];
const verLabel = v => Number.isInteger(v) ? 'v' + (v / 100).toFixed(2) : 'v' + (Math.floor(v) / 100).toFixed(2) + '.' + Math.round((v % 1) * 10);   // 192.1 -> v1.92.1, like notes.js
const text = it => typeof it === 'string' ? it : it.t;
function shotFile(it) {
  if (typeof it === 'string' || !it.shot) return null;
  const order = it.has === 'phone' ? ['phone'] : it.has === 'web' ? ['web'] : ['web', 'phone'];
  for (const k of order) {
    const f = path.join(SITE, 'shots', `${it.shot}-${k}.webp`);
    if (fs.existsSync(f)) return f;
  }
  return null;
}

// Split bullet lines into messages under Discord's 2000-character limit.
function chunks(head, lines) {
  const out = []; let cur = head;
  for (const l of lines) {
    if ((cur + '\n' + l).length > 1900) { out.push(cur); cur = l; } else cur += '\n' + l;
  }
  out.push(cur);
  return out;
}

function announcement(n) {
  const head = `<@&${ROLE}> **Learn Retro ${verLabel(n.v)}${BUILD ? ` v${BUILD}` : ''} is live!**\nPlay free at <https://play.learnretro.com>`;
  const lines = [];
  if (n.pop?.length) lines.push('', '**Highlights**', ...n.pop.map(p => `- ${Array.isArray(p) ? `**${p[0]}** ${p[1]}` : p}`));
  lines.push('', '**Everything new**', ...n.items.map(it => `- ${text(it)}`));
  return { kind: 'announcement', v: n.v, parts: chunks(head, lines), files: n.items.map(shotFile).filter(Boolean), ping: true };
}

// a hotfix post carries the new What's new lines and the new Bug fixes lines (Zack, 2026-12-04: the v675 hotfix had only Bug fixes
// lines and never reached Discord)
const lead = f => (f.cards || []).length ? `${f.cards.join(', ')}: ` : '';
const fixText = f => `${lead(f)}${f.bug} ${f.fix}`;
// Zack, 2026-12-04: "add the version in the noti... same category things can be grouped together so theyre not too long".
// The header names the build (v677); fixes that share a group (bugfixes.js `group`, e.g. 'Phone layouts') become one line,
// each fix shown short (`dc` if set, else its cards and the fix line).
const fixLines = fixes => {
  const out = [], groups = new Map();
  for (const f of fixes) if (f.group) { if (!groups.has(f.group)) { groups.set(f.group, []); out.push(f.group); } groups.get(f.group).push(f); } else out.push(f);
  return out.map(x => typeof x === 'string' ? `- ${x}: ${groups.get(x).map(f => f.dc || `${lead(f)}${f.fix.replace(/\.$/, '')}`).join('; ')}.` : `- ${lead(x)}${x.dc || x.bug + ' ' + x.fix}`);
};
function hotfix(n, items, fixes = []) {
  const head = `**${verLabel(n.v)} update${BUILD ? ` v${BUILD}` : ''}**\nNow live at <https://play.learnretro.com>`;
  const lines = [];
  if (items.length) lines.push('', '**New**', ...items.map(it => `- ${text(it)}`));
  if (fixes.length) lines.push('', '**Bug fixes**', ...fixLines(fixes));
  return { kind: 'hotfix', v: n.v, parts: chunks(head, lines), files: items.map(shotFile).filter(Boolean), ping: false };
}

async function send(url, content, files, ping) {
  const payload = {
    content, username: NAME, // the picture is each webhook's own (our logo)
    allowed_mentions: ping ? { roles: [ROLE] } : { parse: [] },
  };
  const fd = new FormData();
  fd.append('payload_json', JSON.stringify(payload));
  files.forEach((f, i) => fd.append(`files[${i}]`, new Blob([fs.readFileSync(f)], { type: 'image/webp' }), path.basename(f)));
  for (let tries = 0; tries < 3; tries++) {
    const r = await fetch(url + (url.includes('?') ? '&' : '?') + 'wait=true', { method: 'POST', body: fd });
    if (r.status === 429) { const j = await r.json().catch(() => ({})); await new Promise(s => setTimeout(s, ((j.retry_after || 2) + 0.5) * 1000)); continue; }
    if (!r.ok) throw new Error(`Discord said ${r.status}: ${(await r.text()).slice(0, 300)}`);
    return r.json();
  }
  throw new Error('Discord kept rate-limiting the post');
}

const NM = await import(pathToFileURL(path.join(SITE, 'js/notes.js')).href), { NOTES } = NM;
// versions game.js adds on top of NOTES at load (1.92 N192, 1.92.1 N1921): add them here too, or a point version posts as a hotfix (2026-12-10)
for (const k of ['N192', 'N1921', 'N193', 'N1931', 'N194', 'N1951']) if (NM[k] && NOTES[0].v < NM[k].v) NOTES.unshift(NM[k]);
const { BUGFIXES } = await import(pathToFileURL(path.join(SITE, 'js/bugfixes.js')).href);
const fixesOf = v => (BUGFIXES.find(b => b.v === v) || { items: [] }).items;
const state = fs.existsSync(STATE) ? JSON.parse(fs.readFileSync(STATE, 'utf8')) : { versions: {} };
const posted = state.versions;
state.fixes = state.fixes || {};
const postedFixes = state.fixes;   // a version's Bug fixes lines already posted (or live when it was announced)

if (SEED) {
  for (const n of NOTES) { posted[n.v] = n.items.map(text); postedFixes[n.v] = fixesOf(n.v).map(fixText); }
  fs.mkdirSync(path.dirname(STATE), { recursive: true });
  fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
  console.log(`Marked ${NOTES.length} versions as posted (newest ${verLabel(NOTES[0].v)}). Nothing was sent.`);
  process.exit(0);
}

// Only versions at or above the newest one already posted; older history is never announced.
const top = Math.max(0, ...Object.keys(posted).map(Number));
const posts = [];
for (const n of [...NOTES].reverse()) {
  if (n.v < top) continue;
  // a new version's own Bug fixes go to #hotfixes right after its announcement (Zack, 2026-12-08: "i dont see hotfix msg" after 1.92, whose
  // announcement carried only the new features)
  if (!posted[n.v]) { posts.push(announcement(n)); if (fixesOf(n.v).length) posts.push(hotfix(n, [], fixesOf(n.v))); }
  else {
    const seen = new Set(posted[n.v]);
    const fresh = n.items.filter(it => !seen.has(text(it)));
    const seenF = new Set(postedFixes[n.v] || []), freshF = fixesOf(n.v).filter(f => !seenF.has(fixText(f)));
    if (fresh.length || freshF.length) posts.push(hotfix(n, fresh, freshF));
  }
}

if (!posts.length) { console.log('Nothing new to post.'); process.exit(0); }

const E = env();
for (const p of posts) {
  const url = E.DISCORD_TEST_WEBHOOK || (p.kind === 'announcement' ? E.DISCORD_ANNOUNCEMENTS_WEBHOOK : E.DISCORD_HOTFIXES_WEBHOOK);
  const where = E.DISCORD_TEST_WEBHOOK ? 'the test channel' : p.kind === 'announcement' ? '#announcements' : '#hotfixes';
  console.log(`\n=== ${p.kind} for ${verLabel(p.v)} -> ${where}${p.ping ? ' (pings Game Updates)' : ''} ===`);
  p.parts.forEach(t => console.log(t + '\n---'));
  console.log(`pictures (${p.files.length}): ${p.files.map(f => path.relative(SITE, f)).join(', ') || 'none'}`);
  if (DRY) continue;
  if (!url) throw new Error(`No webhook in .env for ${where}`);
  // Text first (the ping rides the first message), then pictures in groups of 10.
  let first;
  for (let i = 0; i < p.parts.length; i++) {
    const r = await send(url, p.parts[i], [], p.ping && i === 0);
    if (i === 0) first = r;
    logId(r, `${where} v${p.v} text ${i + 1}`);
  }
  for (let i = 0; i < p.files.length; i += 10) logId(await send(url, '', p.files.slice(i, i + 10), false), `${where} v${p.v} pictures ${p.files.slice(i, i + 10).map(f => path.basename(f)).join(' ')}`);
  console.log(`posted; pinged roles: ${JSON.stringify(first?.mention_roles || [])}`);
  // every live push wakes feature-requests (Scout) the same moment, so players who asked for or reported what just shipped get their
  // "it's live" follow-up right away (Zack, 2026-12-09: "right when the update/hotfix goes out ... scout needs to send the follow up")
  if (!E.DISCORD_TEST_WEBHOOK) try {
    const it = { at: new Date().toISOString(), check: 'live', from: 'duel-simulator', build: 'v' + BUILD, ask: `Game build v${BUILD} just went live (${where}). Send Scout's "it's live" or "fixed" Discord replies now to every player whose request or bug report shipped in it, bug reports included (the Shipped cards for this push, What's new and Bug fixes lines). Then wait.mjs feature-requests --done.` };
    fs.appendFileSync(path.join(ROOT, 'notes/sessions/checks/pending/feature-requests.jsonl'), JSON.stringify(it) + '\n');
    // bug reporters too: bug-fixes answers the bug reports that shipped (v781's phase-trigger reporters were missed, Dec 9)
    fs.appendFileSync(path.join(ROOT, 'notes/sessions/checks/pending/bug-fixes.jsonl'), JSON.stringify({ ...it, ask: `Game build v${BUILD} just went live (${where}). Send the "fixed in version ${verLabel(NOTES[0].v).slice(1)} v${BUILD}, refresh the game" replies now in My reports in the game (feature-requests posts every Discord reply) to every player whose bug report shipped in it (Shipped cards and Bug fixes lines for this push). Then wait.mjs bug-fixes --done.` }) + '\n');
    console.log('feature-requests and bug-fixes woken for player follow-ups');
    // an agent on Idle never wakes for this: its replies go straight to duel-simulator (Zack, 2026-12-18, after v842's replies sat unsent)
    try { const { replyGuard } = await import(pathToFileURL(path.join(ROOT, 'notes/sessions/checks/replyguard.mjs')).href); const m = replyGuard(); if (m.length) console.log('replies handed to duel-simulator (agent idle): ' + m.join(', ')); } catch (e) { console.log('reply guard failed: ' + e.message); }
  } catch (e) { console.log('could not wake feature-requests: ' + e.message); }
  if (!E.DISCORD_TEST_WEBHOOK) {
    const n = NOTES.find(x => x.v === p.v);
    posted[p.v] = n.items.map(text); postedFixes[p.v] = fixesOf(p.v).map(fixText);
    fs.mkdirSync(path.dirname(STATE), { recursive: true });
    fs.writeFileSync(STATE, JSON.stringify(state, null, 2) + '\n');
  }
}
if (DRY) console.log('\nDry run: nothing was sent.');
