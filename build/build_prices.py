"""Estimated TCGplayer prices for Build & buy (Zack, 2026-12-01: "i liked the price total on the budget/tourn/coll tiles,
and i liked the total price in the summary").

  python3 -I build/build_prices.py <cache folder> [edison|goat]      (download, then build)
  python3 -I build/build_prices.py <cache folder> [edison|goat] --no-download

Prices come from tcgcsv.com, a daily export of TCGplayer's own price data (TCGplayer's API is closed to new developers).
tcgcsv's rules: at most one full sync a day, a custom User-Agent, about 100 ms between requests, never from a browser.
So this runs at build time and the site ships the result as data/prices.js; run it again to refresh (weekly is plenty).
Per card (passcode), three estimates in US dollars:
  budget      the lowest English listing for sale now, any printing, any condition (tcgcsv lowPrice)
  tournament  the lowest market price for any printing (marketPrice)
  collector   the market price in the card's original set from data/sets.js, 1st Edition when there is one;
              left out when that set has no price (the page then uses the tournament price)
TCGplayer's market price is an estimate from recent sales; the page labels every price as an estimate with its date.
"""
import json, re, sys, time, urllib.request
from pathlib import Path

cache = Path(sys.argv[1]); cache.mkdir(parents=True, exist_ok=True)
fmt = sys.argv[2] if len(sys.argv) > 2 and not sys.argv[2].startswith('--') else 'edison'
root = Path(__file__).resolve().parent.parent
UA = {'User-Agent': 'LearnRetroBuild/1.0'}

def get(url, path):
    if path.exists() and '--no-download' in sys.argv:
        return json.loads(path.read_text())
    if not path.exists() or path.stat().st_mtime < time.time() - 20 * 3600:
        with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
            path.write_bytes(r.read())
        time.sleep(0.15)
    return json.loads(path.read_text())

groups = get('https://tcgcsv.com/tcgplayer/2/groups', cache / 'groups.json')['results']
# the date of tcgcsv's data, kept in the cache so a --no-download rebuild keeps the true date
if '--no-download' not in sys.argv:
    (cache / 'last-updated.txt').write_bytes(urllib.request.urlopen(urllib.request.Request('https://tcgcsv.com/last-updated.txt', headers=UA), timeout=30).read())
updated = (cache / 'last-updated.txt').read_text()[:10]
byname = {}   # card name -> list of (groupAbbr, subTypeName, lowPrice, marketPrice)
prints = {}   # card name -> {(product name, set code): [set name, rarity, unlimited, 1st edition, low]}
for i, g in enumerate(groups):
    gid = g['groupId']
    P = get(f'https://tcgcsv.com/tcgplayer/2/{gid}/products', cache / f'p{gid}.json').get('results', [])
    R = get(f'https://tcgcsv.com/tcgplayer/2/{gid}/prices', cache / f'r{gid}.json').get('results', [])
    names = {p['productId']: p['name'] for p in P}
    rar = {p['productId']: {e['name']: e['value'] for e in p.get('extendedData', [])} for p in P}
    for r in R:
        n = names.get(r['productId'])
        if not n:
            continue
        base = re.sub(r'\s*\((?:[^)]*Rare|[^)]*Parallel|Alternate Art|Duel Terminal|Starfoil|Shatterfoil|Mosaic|UTR|PCR|PUR|UR|[A-Z0-9]{2,5}-EN[A-Z0-9]+)\)(?:\s*\([^)]*\))?\s*$', '', n)
        ab = (g.get('abbreviation') or '').upper()
        num = rar[r['productId']].get('Number', '')
        if '-EN' not in num and not num.startswith('EN') and not re.match(r'^[A-Z0-9]+-\d+$', num):
            continue   # English prints only (early English sets have no EN in the number: LOB-001, MRD-000) (a cheap foreign print made Budget too low; checked against a real cart 2026-12-01)
        if not re.fullmatch(r'[A-Z0-9]+', ab):
            continue   # a set with no plain TCGplayer code (none, or "MRD-EN", "DPCT/DPC5") can't be trusted in Mass Entry as "[CODE]" ("Torrential Tribute []" failed, 2026-12-02)
        byname.setdefault(base, []).append((ab, r.get('subTypeName'), r.get('lowPrice'), r.get('marketPrice')))
        k = (n, ab)
        e = prints.setdefault(base, {}).setdefault(k, [g['name'], rar[r['productId']].get('Rarity', ''), None, None, None])
        mp = r.get('marketPrice')
        if r.get('subTypeName') == '1st Edition': e[3] = mp
        elif mp is not None: e[2] = mp if e[2] is None else min(e[2], mp)
        if r.get('lowPrice') is not None: e[4] = r['lowPrice'] if e[4] is None else min(e[4], r['lowPrice'])
    if i % 100 == 0:
        print(f'  {i} of {len(groups)} sets', flush=True)

cards_js = root / ('goat/data/cards.js' if fmt == 'goat' else 'data/cards.js')
sets_js = root / ('goat/data/sets.js' if fmt == 'goat' else 'data/sets.js')
cards = json.loads(re.search(r'=\s*(\[.*\])\s*;?\s*$', cards_js.read_text(), re.S).group(1))
sets = json.loads(re.search(r'=\s*(\{.*\})\s*;?\s*$', sets_js.read_text(), re.S).group(1)) if sets_js.exists() else {}
# TCGplayer spells a few names differently (the same list as TCGNAME in js/app.js)
TCGNAME = {'Stardust Dragon Assault Mode': 'Stardust Dragon/Assault Mode', 'B. Skull Dragon (Archfiend)': 'B. Skull Dragon', 'Flying Kamakiri 1': 'Flying Kamakiri #1'}
# Match names loosely too (2026-12-02: 122 cards had no price because TCGplayer writes the name differently: quotes in
# "A" Cell, "Summoned Skull" without "(Archfiend)", "Flying Kamakiri #1", accents, Greek letters, Assault Mode with a slash).
import unicodedata
def norm(n):
    n = n.replace('α', 'Alpha').replace('β', 'Beta').replace('γ', 'Gamma').replace('&', 'and')
    n = unicodedata.normalize('NFKD', n).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]', '', n.lower())
bynorm = {}
for k in byname:
    bynorm.setdefault(norm(k), k)
def tcg_name(n):
    if n in TCGNAME: return TCGNAME[n]
    if n in byname: return n
    tries = [n, re.sub(r'\s*\([^)]*\)\s*$', '', n)]
    m = re.search(r'\(([^)]*)\)\s*$', n)
    if m: tries.append(m.group(1))
    for t in tries:
        k = bynorm.get(norm(t))
        if k: return k
    return n
# TCGplayer spells one card differently between sets ("Elemental HERO Bubbleman", "Elemental Hero Bubbleman"), so rows
# and prints are merged by the loose name: otherwise a card's original set could be missing from its prints (2026-12-02)
mrows, mprints = {}, {}
for k, v in byname.items(): mrows.setdefault(norm(k), []).extend(v)
for k, v in prints.items(): mprints.setdefault(norm(k), {}).update(v)
names = {}
out, missing = {}, 0
for c in cards:
    if c.get('k') == 'token':
        continue
    tn = tcg_name(c['n'])
    if tn != c['n']: names[c['id']] = tn
    rows = mrows.get(norm(tn), [])
    lows = [r[2] for r in rows if r[2]]
    mkts = [r[3] for r in rows if r[3]]
    if not mkts and not lows:
        missing += 1
        continue
    tour = min(mkts) if mkts else min(lows)
    # Not the bare market price either: a print with no copies left can
    # keep an old market price of $0.10 (Heavy Storm), which no cart can match.
    # Budget leaves out Heavily Played and Damaged (Zack, 2026-12-02): halfway between the cheapest copy and the market
    # price, per print (the same rule as prPrice in js/app.js; checked against a real optimized cart)
    halves = []
    for v in mprints.get(norm(tn), {}).values():
        mk = [x for x in v[2:4] if x is not None]
        if mk and v[4] is not None: halves.append((min(mk) + v[4]) / 2)   # per print, exactly like prPrice in js/app.js
    bud = min(halves) if halves else (min(lows) if lows else tour)
    col = None
    s = sets.get(str(c['id']))
    if s:
        here = [r for r in rows if r[0] == s[0].upper() and r[3]]
        first = [r[3] for r in here if r[1] == '1st Edition']
        if first: col = min(first)
        elif here: col = min(r[3] for r in here)
    out[c['id']] = [round(bud, 2), round(tour, 2)] + ([round(col, 2)] if col else [])
# Every English print per card, for Build & buy's per-card print menu, in 64 small files (data/prints/<id % 64>.json) so
# the page only fetches the ones it needs: {id: [[product name, set code, set name, rarity, unlimited, 1st edition, lowest], ...]}
pdir = root / ('goat/data/prints' if fmt == 'goat' else 'data/prints'); pdir.mkdir(exist_ok=True)
buckets = {}
for c in cards:
    if c.get('k') == 'token':
        continue
    ps = mprints.get(norm(tcg_name(c['n'])), {})
    rows = [[k[0], k[1], v[0], v[1]] + [round(x, 2) if x is not None else None for x in v[2:]] for k, v in ps.items() if any(x is not None for x in v[2:])]
    rows.sort(key=lambda r: min([x for x in r[4:6] if x is not None] or [9e9]))
    if rows:
        buckets.setdefault(c['id'] % 64, {})[c['id']] = rows
for b in range(64):
    (pdir / f'{b}.json').write_text(json.dumps(buckets.get(b, {}), separators=(',', ':')))
var = 'GOAT_PRICES' if fmt == 'goat' else 'EDISON_PRICES'
dest = root / ('goat/data/prices.js' if fmt == 'goat' else 'data/prices.js')
dest.write_text(f'/* Built by build/build_prices.py from tcgcsv.com (TCGplayer price data of {updated}). Per card: [budget, tournament, collector?] in USD. */\n'
                f'window.{var}={{date:{json.dumps(updated)},p:' + json.dumps(out, separators=(',', ':')) + ',n:' + json.dumps(names, separators=(',', ':')) + '};\n')
print(f'{dest.relative_to(root)}: prices for {len(out)} cards ({missing} with none), data of {updated}.')
