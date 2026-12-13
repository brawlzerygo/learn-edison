"""Build Learn Edison's data files from edisonformat.net and the mikaRulings repo.

Sources (downloaded into build/raw/ and build/rulings/ first, see README in this folder):
  raw/EdisonCards.json   https://edisonformat.net/data/json/EdisonCards.json  (cards, stats, banlist)
  raw/decks.json         https://edisonformat.net/data/json/decks.json        (starter deck names and tiers)
  raw/ydk/<name>.ydk     https://edisonformat.net/data/ydk/structure/<name>.ydk
  rulings/cards/<id>.json  git clone --depth 1 https://github.com/MikaMikaDE/mikaRulings
                           (Edison-accurate card text "PSCT.Edison", Edison rulings, general rulings)

Writes (loaded by index.html with <script> tags, so the page also works opened as a local file):
  ../data/cards.js   window.EDISON_CARDS = [...]
  ../data/decks.js   window.EDISON_DECKS = [...]
  ../data/meta.js    window.EDISON_META = {...}   (sources and build date)

With --images it also downloads card art for every card in a starter deck or a lesson into ../img/<id>.webp,
paced and skipping files already there. Other cards load their art from img.edisonformat.net when viewed.
"""
import re
import json, os, re, sys, time, glob, datetime, urllib.request, urllib.parse

# monster type labels in edisonformat.net's data -> our kind (see the check in main())
# Printed "?" ATK/DEF (2026-11-28 audit, pass2 edison-05): the source stores them as "0", which let Sangan and Mystic Tomato add Gren Maju
# Da Eiza ("Monsters with '?' ATK cannot be added", archive). Kept as "?" here (Goat's data has "-1"); num() reads both as 0.
Q_STATS = {  # name: (ATK is ?, DEF is ?)
    'Gren Maju Da Eiza': (1, 1), 'Maju Garzett': (1, 0), 'Megarock Dragon': (1, 1), "Gradius' Option": (1, 1), 'Lost Guardian': (0, 1),
    'King of the Skull Servants': (1, 0), 'Doomsday Horror': (1, 1), 'Evil Dragon Ananta': (1, 1), 'Greed Quasar': (1, 1),
    'Helios - The Primordial Sun': (1, 1), 'Helios Duo Megistus': (1, 1), 'Helios Trice Megistus': (1, 1), 'Montage Dragon': (1, 0),
    'Cyber Eltanin': (1, 1), 'Copycat': (1, 1), 'Fortune Lady Dark': (1, 1), 'Fortune Lady Earth': (1, 1), 'Fortune Lady Fire': (1, 1),
    'Fortune Lady Light': (1, 1), 'Fortune Lady Water': (1, 1), 'Fortune Lady Wind': (1, 1),
}
KIND_OF = {'Normal': 'normal', 'Normal Tuner': 'normal', 'Effect': 'effect', 'Flip Effect': 'effect', 'Effect Tuner': 'effect',
           'Effect Gemini': 'effect', 'Effect Union': 'effect', 'Effect Spirit': 'effect', 'Effect Toon': 'effect',
           'Synchro': 'synchro', 'Fusion': 'fusion', 'Ritual': 'ritual'}

# Hand corrections to edisonformat.net's errata.json (typos in its text), applied to data/errata.js on every build
ERRATA_FIXES = [
    ('Goyo Guardian', 'what', 'Sumchro Summon', 'Synchro Summon'),
    ('Goyo Guardian', 'what', 'You no not have', 'You do not have'),
    ('Mausoleum of the Emperor', 'text', 'can pay choose 1 or 2', 'can choose 1 or 2'),
    ('Mausoleum of the Emperor', 'text', 'during th resolution', 'during the resolution'),
]

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
UA = {'User-Agent': 'Mozilla/5.0 (personal study tool)'}
ALIAS = {83011277: 83011278}  # alt-art passcode in two starter decks -> Mystic Tomato

def clean(s, empty_prefixes):
    if not s:
        return ''
    s = s.replace('\\n', '\n').strip()
    if any(s.lstrip('●• ').startswith(p) for p in empty_prefixes):
        return ''
    return s

SOURCE_MISSING = [
    {'id': 54343893, 'Name': 'Vice Dragon', 'Extra': 'Effect',
     'Text': 'If your opponent controls a monster and you control no monsters, you can Special Summon this card (from your hand), but its original ATK and DEF become halved.',
     'Atk': '2000', 'Def': '2400', 'Level': 5, 'Type': 'Dragon', 'Attribute': 'DARK'},
]

# Cards whose source text is a later errata: the English text in force at the March 2010 banlist (pre-errata audit, 2026-12-13,
# Zack: "all cards in all formats are pre errata/whatever they were at that time of the banlist"). From Yugipedia's Card Errata pages.
PERIOD_TX = {
    10979723: "You can only have 1 \"Amazoness Tiger\" on your side of the field. Increase the ATK of this card by 400 points for each monster on your side of the field that includes \"Amazoness\" in its name, or is named \"Amazon Archer\". As long as this card remains face-up on the field, your opponent cannot attack another monster that includes \"Amazoness\" in its name, or is named \"Amazon Archer\".",  # Amazoness Tiger; Dark Revelation Volume 1 (DR1-EN118), NA March 19, 2005
    40737112: "When this card is Normal or Special Summoned, you can select and add 1 Spell Card from your Graveyard to your hand. Monsters this card destroys by battle are removed from play instead of going to the Graveyard. If this face-up card is destroyed or removed from the field, it is removed from play.",  # Dark Magician of Chaos; Gold Series (GLD1-EN016), NA April 2, 2008
    32646477: "1 Tuner + 1 or more non-Tuner monsters\nYou can Tribute 1 monster to inflict damage to your opponent equal to its Level x 200.",  # Dark Strike Fighter; Crimson Crisis (CRMS-EN040), NA March 3, 2009
    56570271: "When this card is Special Summoned from the Graveyard, draw 2 cards.",  # Destiny HERO - Disk Commander; Yu-Gi-Oh! World Championship 2007 promotional cards (WC07-EN003), March 20, 2007
    17484499: "Activate only while there are 15 or more cards in your Graveyard. Pay 1000 Life Points. Both players swap the card(s) in their Graveyard with the card(s) in their Deck. Then, both players shuffle their Decks.",  # Exchange of the Spirit; Dark Legends (DLG1-EN100), NA November 21, 2008
    35984222: "You cannot Summon monsters. You can only control 1 \"Ido the Supreme Magical Force\". If this card is destroyed by a card effect and sent to the Graveyard, Special Summon it from your Graveyard during the next turn's Standby Phase and destroy all other monsters you control.",  # Ido the Supreme Magical Force; Crimson Crisis (CRMS-EN096), NA March 3, 2009
    21593977: "During the turn this card is sent to the Graveyard, the owner of this card can activate Trap Card(s) from his/her hand.",  # Makyura the Destructor; Dark Beginning 1 (DB1-EN169), NA October 12, 2004
    83555666: "Destroy 1 face-up monster and inflict damage to both players equal to its ATK.",  # Ring of Destruction; Champion Pack: Game Two (CP02-EN008), February 6, 2007
    36562627: "As long as this card remains face-up on the field, you can negate the effects of a card requiring a coin toss once per turn and redo the coin toss.",  # Second Coin Toss; Legacy of Darkness (LOD-EN083), English reprint December 1, 2004
    8131171: "During your Standby Phase, if a \"Sinister Serpent\" exists in your Graveyard, you can return the \"Sinister Serpent\" to your hand.",  # Sinister Serpent; Yu-Gi-Oh! Worldwide Edition: Stairway to the Destined Duel promotional cards (SDD-002), NA April 15, 2003
    43586926: "If this card is destroyed and sent from the field to the Graveyard, Special Summon it during the End Phase of this turn with 1000 ATK and 1000 DEF. You can only use this effect once per Duel.",  # Twin-Headed Behemoth; Rise of the Dragon Lords Structure Deck (SDRL-EN010), NA October 24, 2007
    33776734: "You can Special Summon this card from your hand as part of a Chain of 2 or more Links. If Spell Cards are activated, remove them from play instead of sending them to the Graveyard. The ATK and DEF of this card are each equal to the number of Spell Cards in your opponent's Graveyard x 500. You can only control 1 \"Winged Kuriboh LV9\".",  # Winged Kuriboh LV9; Yu-Gi-Oh! GX manga promotional cards (YG03-EN001), pre-2010
    78010363: "When this card is sent from the field to the Graveyard, select 1 monster with a DEF of 1500 or less from your Deck, show it to your opponent, and add it to your hand. Then shuffle your Deck.",  # Witch of the Black Forest; Starter Deck: Kaiba Evolution (SKE-020), March 1, 2004
    41006930: "You can remove this card from play until the End Phase of this turn by removing from play 2 DARK monsters in your Graveyard. You can use this effect during either player's turn. You can only use this effect once per turn.",  # Strike Ninja; Dark Revelation Volume 2 (DR2-EN007), October 20, 2005
    96782886: "You can pay 800 Life Points and Tribute 1 Psychic-Type monster, except \"Mind Master\", to Special Summon 1 Level 4 or lower Psychic-Type monster from your Deck in face-up Attack Position.",  # Mind Master; The Duelist Genesis (TDGS-EN016), September 2, 2008
    25862681: "1 Tuner + 1 or more non-Tuner monsters\nOnce per turn, you can Special Summon 1 Level 4 or lower monster from your hand. You cannot conduct your Battle Phase the turn you activate this effect. Once per turn, you can destroy a Field Spell Card. If you do, gain 1000 Life Points, and you can add 1 Field Spell Card from your Deck to your hand.",  # Ancient Fairy Dragon; Collectible Tins 2009 Wave 1 (CT06-EN002), August 18, 2009
}

def check_kinds(cards):
    """Every card's kind must agree with its own text, so an Extra Deck monster can never be filed as a Main Deck one (or the
    reverse) again (2026-11-27, Gaia Knight). A Synchro's first line names a Tuner and non-Tuners; a Fusion's names its materials."""
    bad = []
    for r in cards:
        if r.get('k') in ('spell', 'trap'):
            continue
        first = (r.get('tx') or '').split('\n')[0]
        syn = re.search(r'\+[^\n]*\bnon-Tuner', first) is not None or re.search(r'\bTuner\s*\+', first) is not None  # "1 Tuner + 1 or more EARTH monsters" (XX-Saber Gottoms)
        fus = re.match(r'\s*"[^"]+"\s*\+\s*"', first) is not None and not syn  # Majestic Red Dragon names its Synchros but is a Synchro
        if syn and r['k'] != 'synchro': bad.append(f"{r['n']}: Synchro materials in its text but filed as {r['k']}")
        if r['k'] == 'synchro' and not syn: bad.append(f"{r['n']}: filed as a Synchro but its text names no Tuner + non-Tuner materials")
        if fus and r['k'] not in ('fusion', 'ritual'): bad.append(f"{r['n']}: Fusion materials in its text but filed as {r['k']}")
    if bad:
        raise SystemExit('build_data: card kinds disagree with card text:\n  ' + '\n  '.join(bad))


def main():
    cards = json.load(open(os.path.join(HERE, 'raw/EdisonCards.json')))
    # Edison-legal cards that edisonformat.net's list leaves out, by English release date (before The Shining Darkness, 2010).
    # Vice Dragon: Duel Disk - Yusei Version, 2009-06-23 (a player's report R-1644, 2026-12-13).
    have = {c['id'] for c in cards}
    for c in SOURCE_MISSING:
        if c['id'] not in have: cards.append(c)
    out = []
    for c in cards:
        if c.get('Banlist') == 'Illegal':
            continue
        rec = {'id': c['id'], 'n': c['Name'], 'tx': c.get('Text', '')}
        if c['id'] in PERIOD_TX: rec['tx'] = PERIOD_TX[c['id']]
        attr = c.get('Attribute')
        if attr in ('SPELL', 'TRAP'):
            rec['k'] = attr.lower()
            rec['sub'] = c.get('Type') or 'Normal'
        else:
            extra = c.get('Extra') or 'Normal'
            if extra == 'non-Synchro': extra = 'Synchro'   # the source's label for a Synchro with no effect (Gaia Knight); it is still a Synchro, from the Extra Deck
            # every label maps to its kind by name; a label we haven't seen stops the build instead of quietly becoming an Effect Monster
            # (2026-11-27 root cause of the Gaia Knight report: an unexpected label fell through to 'effect')
            if extra not in KIND_OF:
                raise SystemExit(f"build_data: unknown monster type label {extra!r} on {c['Name']} ({c['id']}). Add it to KIND_OF with its kind.")
            rec['k'] = KIND_OF[extra]
            rec['ab'] = extra            # e.g. "Effect Tuner", "Flip Effect", "Synchro"
            rec['a'] = attr
            rec['r'] = c.get('Type')     # race
            rec['lv'] = c.get('Level')
            rec['atk'] = c.get('Atk')
            rec['def'] = c.get('Def')
            qa, qd = Q_STATS.get(c['Name'], (0, 0))
            if qa and str(rec['atk']) == '0': rec['atk'] = '?'
            if qd and str(rec['def']) == '0': rec['def'] = '?'
            if 'Tuner' in extra:
                rec['tu'] = 1
        b = {'Forbidden': 'F', 'Limited': 'L', 'Semi-Limited': 'S'}.get(c.get('Banlist'))
        if b:
            rec['b'] = b
        p = os.path.join(HERE, 'rulings/cards/%d.json' % c['id'])
        if os.path.exists(p):
            d = json.load(open(p))
            # edisonformat.net fills empty fields with placeholder sentences ("No Edison-Accurate PSCT available for this card.");
            # those are not card text, so they count as empty and the card falls back to its printed text (Zack, 2026-12-03)
            NONE = ['No rulings found', 'No rulings available', 'No rulings currently', 'No updated text', 'No Edison-Accurate']
            ps = clean(d.get('PSCT', {}).get('Edison'), NONE)
            ru = clean(d.get('Rulings', {}).get('Edison'), NONE)
            rb = clean(d.get('Rulings', {}).get('Base'), NONE)
            if ps: rec['ps'] = ps
            if ru: rec['ru'] = re.sub(r'(?<!\n)●', '\n●', ru).strip()
            if rb: rec['rb'] = rb
        out.append(rec)
    ids = {r['id'] for r in out}

    tiers = json.load(open(os.path.join(HERE, 'raw/decks.json')))
    decks = []
    for t in tiers:
        f = os.path.join(HERE, 'raw/ydk', t['Name'] + '.ydk')
        if not os.path.exists(f):
            print('missing deck file', t['Name'])
            continue
        sec = None
        dk = {'name': t['Name'], 'tier': t['Tags'], 'main': [], 'extra': [], 'side': []}
        for line in open(f, encoding='utf-8', errors='replace'):
            line = line.strip()
            if line == '#main': sec = 'main'
            elif line == '#extra': sec = 'extra'
            elif line == '!side': sec = 'side'
            elif line.isdigit() and sec:
                i = ALIAS.get(int(line), int(line))
                if i in ids:
                    dk[sec].append(i)
                else:
                    print('unknown card', i, 'in', t['Name'])
        decks.append(dk)

    check_kinds(out.values() if isinstance(out, dict) else out)
    os.makedirs(os.path.join(ROOT, 'data'), exist_ok=True)
    with open(os.path.join(ROOT, 'data/cards.js'), 'w') as fh:
        fh.write('window.EDISON_CARDS=' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n')
    with open(os.path.join(ROOT, 'data/decks.js'), 'w') as fh:
        fh.write('window.EDISON_DECKS=' + json.dumps(decks, ensure_ascii=False, separators=(',', ':')) + ';\n')
    # Errata list (raw/errata.json from https://edisonformat.net/rules/errata.json): cards that work
    # differently in Edison, each with the change (Desc) and the Edison text (Text).
    ep = os.path.join(HERE, 'raw/errata.json')
    if os.path.exists(ep):
        byname = {r['n']: r['id'] for r in out}
        errata = [{'n': e['Name'], 'id': byname.get(e['Name']), 'what': e.get('Desc', '').replace('\\n', '\n'),
                   'text': e.get('Text', '').replace('\\n', '\n')} for e in json.load(open(ep))]
        # Typo fixes made by hand in data/errata.js, kept here so a rebuild leaves the file as it is (2026-11-28, fixer E4d).
        # Each is (card name, field, wrong text, right text); a fix whose wrong text is gone from the source is reported.
        for n, k, bad, good in ERRATA_FIXES:
            e = next((x for x in errata if x['n'] == n), None)
            if e and bad in e[k]: e[k] = e[k].replace(bad, good)
            elif not e or good not in e[k]: print('errata fix not applied:', n, k, repr(bad))
        with open(os.path.join(ROOT, 'data/errata.js'), 'w') as fh:
            fh.write('window.EDISON_ERRATA=' + json.dumps(errata, ensure_ascii=False, separators=(',', ':')) + ';\n')
        print('errata', len(errata), 'unmatched', [e['n'] for e in errata if not e['id']])

    meta = {'built': datetime.date.today().isoformat(), 'cards': len(out), 'decks': len(decks),
            'sources': ['https://edisonformat.net', 'https://github.com/MikaMikaDE/mikaRulings']}
    with open(os.path.join(ROOT, 'data/meta.js'), 'w') as fh:
        fh.write('window.EDISON_META=' + json.dumps(meta) + ';\n')
    print('cards', len(out), 'decks', len(decks))

    if '--images' in sys.argv or '--all-images' in sys.argv:
        want = set(r['id'] for r in out) if '--all-images' in sys.argv else set()
        for d in decks:
            want.update(d['main'] + d['extra'] + d['side'])
        lesson = os.path.join(HERE, 'lesson_cards.txt')   # card names the lessons use, one per line
        byname = {r['n']: r['id'] for r in out}
        if os.path.exists(lesson):
            for n in open(lesson):
                n = n.strip()
                if n in byname: want.add(byname[n])
                elif n: print('lesson card not found:', n)
        name = {r['id']: r['n'] for r in out}
        os.makedirs(os.path.join(ROOT, 'img'), exist_ok=True)
        todo = [i for i in sorted(want) if not os.path.exists(os.path.join(ROOT, 'img/%d.webp' % i))]
        print('images wanted', len(want), 'to download', len(todo))
        fails = []
        for n, i in enumerate(todo, 1):
            url = 'https://img.edisonformat.net/large/' + urllib.parse.quote(name[i]) + '.webp'
            try:
                data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
                if data[:4] != b'RIFF':
                    raise ValueError('not a webp')
                open(os.path.join(ROOT, 'img/%d.webp' % i), 'wb').write(data)
            except Exception as e:
                fails.append((name[i], str(e)))
            if n % 50 == 0:
                print('images', n, 'of', len(todo), flush=True)
            time.sleep(0.35)
        print('image failures', fails)

    # Cards edisonformat.net has no art for: take YGOPRODeck's image (by passcode, cached once, paced well
    # under its 20 requests a second) and convert it to WebP with cwebp so every card is img/<id>.webp.
    if '--fill-missing' in sys.argv:
        import subprocess, tempfile
        name = {r['id']: r['n'] for r in out}
        missing = [i for i in sorted(name) if not os.path.exists(os.path.join(ROOT, 'img/%d.webp' % i))]
        print('missing art', len(missing))
        fails = []
        for i in missing:
            url = 'https://images.ygoprodeck.com/images/cards/%d.jpg' % i
            try:
                data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
                if data[:2] != b'\xff\xd8':
                    raise ValueError('not a jpg')
                with tempfile.NamedTemporaryFile(suffix='.jpg', delete=False) as tf:
                    tf.write(data)
                subprocess.run(['cwebp', '-quiet', '-q', '88', '-resize', '421', '614', tf.name, '-o', os.path.join(ROOT, 'img/%d.webp' % i)], check=True)
                os.unlink(tf.name)
            except Exception as e:
                fails.append((name[i], str(e)))
            time.sleep(0.25)
        print('YGOPRODeck art failures', fails)

    # Which cards have local art: the page uses img/<id>.webp for these and img.edisonformat.net for the rest.
    local = sorted(int(os.path.basename(f)[:-5]) for f in glob.glob(os.path.join(ROOT, 'img/*.webp')) if os.path.basename(f)[:-5].isdigit())  # skip back.webp and other non-card art
    with open(os.path.join(ROOT, 'data/localimg.js'), 'w') as fh:
        fh.write('window.EDISON_LOCALIMG=' + json.dumps(local, separators=(',', ':')) + ';\n')
    print('local images', len(local))

if __name__ == '__main__':
    main()
