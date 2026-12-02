"""Original prints for Buy a deck (Zack, 2026-12-01): the first TCG set each Edison card came out in.

  python3 -I build/build_sets.py <folder with cardinfo.json and cardsets.json>

Download the two files first into their own folder (scratchpad), from YGOPRODeck's API:
  https://db.ygoprodeck.com/api/v7/cardinfo.php  and  https://db.ygoprodeck.com/api/v7/cardsets.php
Writes data/sets.js: window.EDISON_SETS = {passcode: [set code, set name, rarity, TCG date]}: the first print from the
format's own time (to April 2010; Goat to August 2005), booster sets before starter decks, tins and promos, never prize cards.
A card with no such print is left out, and Buy a deck asks for any print. The Collector option on
Buy a deck puts the set code in brackets after each card in the TCGplayer Mass Entry list ("1 Black Rose Dragon [CSOC]"),
which TCGplayer matches to that set (tested 2026-12-01). Goat runs the same script with its own card list.
"""
import json, re, sys, os
from pathlib import Path

src = Path(sys.argv[1])
root = Path(__file__).resolve().parent.parent
fmt = sys.argv[2] if len(sys.argv) > 2 else 'edison'
cards_js = root / ('goat/data/cards.js' if fmt == 'goat' else 'data/cards.js')
out = root / ('goat/data/sets.js' if fmt == 'goat' else 'data/sets.js')
var = 'GOAT_SETS' if fmt == 'goat' else 'EDISON_SETS'

text = cards_js.read_text()
ids = set(int(x) for x in re.findall(r'"id":(\d+)', text))
SETS = json.loads((src / 'cardsets.json').read_text())
dates = {s['set_name']: s.get('tcg_date') for s in SETS}
# Full sets first (60+ cards, not tins, promos or special editions), since collectors mean the booster print; else the earliest print.
size = {s['set_name']: s.get('num_of_cards') or 0 for s in SETS}
minor = lambda n: size.get(n, 0) < 60 or re.search(r'Tin|Promo|Special Edition|Sneak Peek|Jump|Gift', n)
# Prize and participation cards are rare on purpose: never asked for. Only prints from the format's own time count.
prize = lambda n: re.search(r'Prize|Champion|Participation|Duelist League|Tournament Pack|Turbo Pack', n)
CUTOFF = '2005-08-31' if fmt == 'goat' else '2010-04-30'
info = json.loads((src / 'cardinfo.json').read_text())['data']
# TCGplayer's own names and codes (build/tcgplayer_sets.tsv). YGOPRODeck names a few sets differently.
TCG = {}
for line in (root / 'build/tcgplayer_sets.tsv').read_text().splitlines():
    if line and not line.startswith('#'):
        n, c = line.split('\t'); TCG[n.lower()] = c
ALIAS = {'legend of blue eyes white dragon': 'the legend of blue eyes white dragon', 'magic ruler': 'spell ruler',
         'premium pack (tcg)': 'premium pack 1', 'premium pack 2 (tcg)': 'premium pack 2',
         "starter deck: yu-gi-oh! 5d's": "5d's 2008 starter deck", "starter deck: yu-gi-oh! 5d's 2009": "5d's starter deck 2009"}
ALIAS.update({'gold series': 'gold series 2008', "mcdonald's promotional cards": "mcdonald's promo", "mcdonald's promotional cards 2": "mcdonald's promo series 2"})
DP = {'duelist pack: jaden yuki': 'duelist pack 1: jaden yuki', 'duelist pack: chazz princeton': 'duelist pack 2: chazz princeton',
      'duelist pack: jaden yuki 2': 'duelist pack 3: jaden yuki 2', 'duelist pack: zane truesdale': 'duelist pack 4: zane truesdale',
      'duelist pack: aster phoenix': 'duelist pack 5: aster phoenix', 'duelist pack: jaden yuki 3': 'duelist pack 6: jaden yuki 3',
      'duelist pack: jesse anderson': 'duelist pack 7: jesse anderson', 'duelist pack: yusei': 'duelist pack 8: yusei fudo',
      'duelist pack: yusei 2': 'duelist pack 9: yusei 2'}
def tcg_code(name):
    n = name.lower()
    n = ALIAS.get(n, n)
    m = re.match(r'collectible tins (\d{4})', n)
    if m: n = f'{m.group(1)} collectors tin' + ('s' if m.group(1) == '2010' else '')
    if n.startswith('shonen jump') and 'promo' in n: n = 'shonen jump magazine promos'
    m = re.match(r'(.+) structure deck$', n)
    if m: n = 'structure deck: ' + m.group(1)
    if n.startswith('duel terminal - preview'): n = 'duel terminal - preview'
    n = DP.get(n, n)
    return TCG.get(n)
unmatched = {}

res, missing = {}, 0
for c in info:
    pcs = {c['id']} | {im['id'] for im in c.get('card_images', [])}
    hit = pcs & ids
    if not hit:
        continue
    best = None
    for s in c.get('card_sets') or []:
        d = dates.get(s['set_name'])
        code = s['set_code'].split('-')[0]
        if not d or not code or d > CUTOFF or prize(s['set_name']):
            continue
        code = tcg_code(s['set_name'])
        if not code:
            unmatched[s['set_name']] = unmatched.get(s['set_name'], 0) + 1
            continue
        key = (1 if minor(s['set_name']) else 0, d, s['set_code'])
        if best is None or key < best[0]:
            best = (key, [code, s['set_name'], s.get('set_rarity', ''), d])
    for pid in hit:
        if best:
            res[pid] = best[1]
        else:
            missing += 1

out.write_text(f'/* Built by build/build_sets.py from YGOPRODeck: first TCG set per card. */\nwindow.{var}=' +
               json.dumps(res, separators=(',', ':')) + ';\n')
print(f'{out.relative_to(root)}: {len(res)} of {len(ids)} cards have an original set; {missing} have none from the time (any print).')
if unmatched: print('Sets TCGplayer has no code for (skipped):', ', '.join(f'{k} ({v})' for k, v in sorted(unmatched.items(), key=lambda x: -x[1])[:25]))
