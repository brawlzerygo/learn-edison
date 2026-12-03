# Deck tier mock-ups on the real Edison shell (site-preview/edison/decks/blackwing/), web-design 2026-12-03.
import re, os, json, collections, datetime
R='/Users/zackbalzer/Documents/Learn Retro'; OUT=os.path.dirname(os.path.abspath(__file__))
SC='/private/tmp/claude-501/-Users-zackbalzer-Documents-Learn-Retro/cc4912eb-66b6-4fdd-9171-267deda758e1/scratchpad'
CM=json.load(open(SC+'/cardmap.json'))
DK=json.load(open(R+'/build/raw/topdeck/edison-curated.json'))['decks']
src=open(R+'/site-preview/edison/decks/blackwing/index.html').read()
a=src.index('<main id="app">'); b=src.index('</main>')+7
head=src[:a]; tail=src[b:]
head=re.sub(r'<script[^>]*src="(data|js)/[^"]*"[^>]*></script>','',head); tail=re.sub(r'<script[^>]*src="(data|js)/[^"]*"[^>]*></script>','',tail)
FACE={'Blackwing':2009101,'Vayu Turbo':72714392,'Hero Frog':40854197,'Gladiator Beasts':48156348,'Diva Hero':40044918}
def face(d):
    if d['name'] in FACE: return FACE[d['name']]
    c=collections.Counter(x for x in d['versions'][0]['main'] if CM[str(x)][1] in ('effect','normal'))
    return c.most_common(1)[0][0]
def fdate(s):
    t=datetime.date.fromisoformat(s); return t.strftime('%b ')+str(t.day)+', '+str(t.year)
def ordn(n): return str(n)+('th' if 10<=n%100<=20 else {1:'st',2:'nd',3:'rd'}.get(n%10,'th'))
CSS='''<style>
.annot{position:relative;z-index:60;background:#f59e0b;color:#140a04;font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-align:center;padding:8px 12px}
.dz .crumb{font:700 12px "Space Mono",monospace;letter-spacing:.12em;text-transform:uppercase;color:var(--muted)}.dz .crumb a{color:var(--accent)}
.dz h1{margin:6px 0 6px;font-size:34px}.dz .lead{color:var(--muted);max-width:820px;line-height:1.55;margin:0}
.dz .credit{font:700 11.5px "Space Mono",monospace;letter-spacing:.1em;color:var(--muted);text-transform:uppercase;margin-top:8px}.dz .credit b{color:var(--ink)}
.dz .tabs{display:flex;gap:8px;flex-wrap:wrap;margin:18px 0 6px}
.dz .tab{font:700 12.5px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;border-radius:8px;padding:10px 14px;min-height:44px;display:inline-flex;align-items:center;gap:8px;background:#211a15;color:#f3ead9;box-shadow:0 4px 0 #0b0807}
.dz .tab small{font:inherit;opacity:.6}.dz .tab.on{background:#e8561c;color:#fff;box-shadow:0 4px 0 #7c2a08}
.dz .tabnote{color:var(--muted);font-size:14.5px;margin:10px 0 14px}
.dz .tiles{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:14px}
.dz .tile{align-content:start;border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface);text-decoration:none;color:var(--ink);display:grid;position:relative}
.dz .tile::before{content:"";position:absolute;left:0;right:0;top:0;height:6px;background:linear-gradient(#ff5b1f 0 2px,transparent 2px 4px,#f59e0b 4px 6px);z-index:1}
.dz .tile .art{aspect-ratio:1;background-size:158% auto;background-position:50% 30%}
.dz .tile .bd{padding:10px 12px 12px;display:grid;gap:4px}.dz .tile b{font-size:17px}
.dz .tile .st{font:700 12px "Space Mono",monospace;color:var(--muted)}.dz .tile .st em{font-style:normal;color:var(--accent)}
.dz .tile .vb{position:absolute;right:8px;top:14px;z-index:2;font:700 11px "Space Mono",monospace;background:#211a15;color:#f3ead9;border-radius:6px;padding:4px 7px}
.dz .rank{position:absolute;left:8px;top:14px;z-index:2;font:700 12px "Space Mono",monospace;background:#e8561c;color:#fff;border-radius:6px;padding:4px 7px}
.dz .rows{display:grid;gap:8px}
.dz .row{display:grid;grid-template-columns:44px 64px minmax(0,1.3fr) minmax(0,1.6fr) 90px 90px 110px;gap:14px;align-items:center;border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:8px 14px;text-decoration:none;color:var(--ink)}
.dz .row .n{font:700 20px "Space Mono",monospace;color:var(--accent)}.dz .row .th{width:64px;height:64px;border-radius:8px;background-size:158% auto;background-position:50% 30%}
.dz .row b{font-size:17px}.dz .row small{display:block;color:var(--muted);font-size:13px}
.dz .barc{display:grid;gap:5px}.dz .bar{height:10px;border-radius:6px;background:#eadfcd;overflow:hidden}.dz .bar i{display:block;height:100%;background:linear-gradient(90deg,#ff5b1f,#f59e0b)}
.dz .num{font:700 15px "Space Mono",monospace}.dz .num small{font:12px "Space Grotesk",sans-serif;color:var(--muted)}
.dz .rowh{display:grid;grid-template-columns:44px 64px minmax(0,1.3fr) minmax(0,1.6fr) 90px 90px 110px;gap:14px;padding:0 14px;font:700 11px "Space Mono",monospace;letter-spacing:.1em;color:var(--muted);text-transform:uppercase}
.dz .dtop{display:flex;justify-content:space-between;gap:16px;align-items:flex-start;flex-wrap:wrap}
.dz .acts{display:flex;gap:8px;flex-wrap:wrap}.dz .acts .btn{min-height:44px}
.dz .vrow{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:10px 0 4px;position:relative}
.dz .vsel{display:inline-flex;align-items:center;gap:10px;border:1.5px solid var(--line);background:var(--surface);border-radius:9px;padding:9px 12px;min-height:44px;font-size:15px;color:var(--ink)}
.dz .vsel small{font:700 11px "Space Mono",monospace;letter-spacing:.1em;color:var(--muted)}.dz .vsel i{width:8px;height:8px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg);margin:-4px 2px 0 4px}
.dz .ib{width:44px;height:44px;border-radius:50%;border:1.5px solid var(--accent);color:var(--accent);background:var(--surface);font:700 18px Georgia,serif;display:grid;place-items:center}
.dz .ib.on{background:var(--accent);color:#fff}
.dz .pop{position:absolute;top:56px;left:0;z-index:20;width:min(460px,100%);background:#211a15;color:#f3ead9;border-radius:12px;padding:16px 18px;box-shadow:0 18px 40px -12px rgba(0,0,0,.6)}
.dz .pop::before{content:"";position:absolute;left:0;right:0;top:0;height:6px;border-radius:12px 12px 0 0;background:linear-gradient(#ff5b1f 0 2px,transparent 2px 4px,#f59e0b 4px 6px)}
.dz .pop h4{margin:4px 0 10px;font-size:16px}.dz .pop dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0;font-size:14.5px}.dz .pop dt{font:700 11px "Space Mono",monospace;letter-spacing:.1em;color:#a89c8d;text-transform:uppercase;padding-top:2px}.dz .pop dd{margin:0}
.dz .pop .ms{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;border-top:1px solid #4a3c31;padding-top:12px}
.dz .ms div{text-align:center}.dz .ms b{display:block;font:700 18px "Space Mono",monospace;color:#ff7a3d}.dz .ms span{font-size:12px;color:#a89c8d}
.dz .pop .src{font-size:12px;color:#a89c8d;margin-top:10px}
.dz .chips{display:flex;gap:0;border:1.5px solid var(--line);border-radius:10px;overflow:hidden;flex-wrap:wrap}
.dz .chip{padding:10px 14px;min-height:44px;font-size:14px;background:var(--surface);border-left:1px solid var(--line);display:grid;align-content:center}.dz .chip:first-child{border-left:0}
.dz .chip b{font:700 13px "Space Mono",monospace}.dz .chip small{color:var(--muted);font-size:12px}.dz .chip.on{background:#e8561c;color:#fff}.dz .chip.on small{color:#ffe2d2}
.dz .strip{display:grid;grid-template-columns:2fr repeat(3,1fr);gap:0;border:1px solid var(--line);border-radius:12px;background:var(--surface);margin:12px 0 4px;overflow:hidden}
.dz .strip>div{padding:12px 16px;border-left:1px solid var(--line)}.dz .strip>div:first-child{border-left:0}
.dz .strip .lab{font:700 11px "Space Mono",monospace;letter-spacing:.1em;color:var(--muted);text-transform:uppercase}
.dz .strip .big{font:700 20px "Space Mono",monospace;color:var(--accent)}.dz .strip p{margin:2px 0 0;font-size:14.5px;line-height:1.45}
.dz h2.sec{font-size:22px;margin:18px 0 6px}.dz h3.sub{font-size:16px;color:var(--muted);margin:10px 0 6px}
.dz .cards{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:10px}
.dz .cd{position:relative;text-align:center;font-size:12.5px;line-height:1.25}.dz .cd img{width:100%;border-radius:4px;box-shadow:0 6px 14px -8px rgba(0,0,0,.5)}
.dz .cd .x{position:absolute;right:4px;top:4px;font:700 11px "Space Mono",monospace;background:#211a15;color:#fff;border-radius:5px;padding:2px 5px}
@media(max-width:860px){.dz h1{font-size:28px}.dz .tiles{grid-template-columns:repeat(2,minmax(0,1fr))}.dz .tabs{flex-wrap:nowrap;overflow-x:auto;padding-bottom:6px;margin-right:-16px}.dz .tab{flex:none}
 .dz .rowh{display:none}.dz .row{grid-template-columns:34px 56px minmax(0,1fr) auto;row-gap:6px}.dz .row .th{width:56px;height:56px}.dz .row .barc{grid-column:3 / 5}.dz .row .wr{grid-column:3}.dz .row .tc{display:none}.dz .row .vs{grid-column:4;grid-row:1}
 .dz .cards{grid-template-columns:repeat(4,minmax(0,1fr))}.dz .strip{grid-template-columns:repeat(3,1fr)}.dz .strip>div:first-child{grid-column:1 / -1;border-bottom:1px solid var(--line)}.dz .strip>div:nth-child(2){border-left:0}
 .dz .pop{position:relative;top:0;width:100%;margin-top:4px}.dz .chips{display:grid;grid-template-columns:1fr}.dz .chip{border-left:0;border-top:1px solid var(--line)}.dz .chip:first-child{border-top:0}.dz .vsel{width:calc(100% - 54px)}}
</style>'''
def page(name, annot, main):
    d=os.path.join(OUT,'edison',name); os.makedirs(d,exist_ok=True)
    h=head.replace('</head>',CSS+'</head>',1)
    h=h.replace('<header','<div class="annot">'+annot+'</div><header',1)
    open(os.path.join(d,'index.html'),'w').write(h+'<main id="app" class="dz">'+main+'</main>'+tail)
TABS=[('Top 5',5),('Competitive',5),('Rogue',9),('Casual',None),('Starter',55)]
def tabs(on): return '<div class="tabs">'+''.join('<span class="tab%s">%s</span>'%(' on' if t==on else '',t) for t,n in TABS)+'</div>'
INTRO='<div class="crumb">Decks</div><h1>All Decks</h1><p class="lead">Edison decks that are winning tournaments right now, sorted by how many players use them. Open one to see its best lists, then draw a test hand or copy it into the Deck Builder.</p><div class="credit">Deck lists from <b>TopDeck.gg</b> · last 30 days, 831 decks</div>'
top=[d for d in DK if d['tier']=='Top 5']
def pct(x): return ('%g%%'%x) if x is not None else '–'
A=INTRO+tabs('Top 5')+'<p class="tabnote">The five most played decks this month.</p><div class="tiles">'+''.join(
 '<a class="tile" href="#"><span class="rank">#%d</span>%s<span class="art" style="background-image:url(img/%d.webp)"></span><span class="bd"><b>%s</b><span class="st"><em>%s</em> of decks · %s wins</span></span></a>'%(i+1,('<span class="vb">%d lists</span>'%len(d['versions'])) if len(d['versions'])>1 else '',face(d),d['name'],pct(d['share']),pct(d['winRate'])) for i,d in enumerate(top))+'</div>'
page('decks-A','OPTION A: TILES · All Decks, Top 5 tab',A)
mx=max(d['share'] for d in top)
B=INTRO+tabs('Top 5')+'<p class="tabnote">The five most played decks this month.</p><div class="rowh"><span>#</span><span></span><span>Deck</span><span>Share of decks</span><span>Wins</span><span>Top cut</span><span>Lists</span></div><div class="rows">'+''.join(
 '<a class="row" href="#"><span class="n">%d</span><span class="th" style="background-image:url(img/%d.webp)"></span><span><b>%s</b><small>Best: %s</small></span><span class="barc"><span class="num">%s <small>of decks</small></span><span class="bar"><i style="width:%d%%"></i></span></span><span class="num wr">%s <small>wins</small></span><span class="num tc">%s <small>top cut</small></span><span class="num vs">%d <small>list%s</small></span></a>'%(i+1,face(d),d['name'],d['versions'][0]['label'].split(' at ')[0]+' at '+d['versions'][0]['label'].split(' at ',1)[1].split(',')[0],pct(d['share']),round(100*d['share']/mx),pct(d['winRate']),pct(d['topCut']),len(d['versions']),'s' if len(d['versions'])>1 else '') for i,d in enumerate(top))+'</div>'
page('decks-B','OPTION B: RANKED LIST · All Decks, Top 5 tab',B)
# deck page: Hero Frog (3 versions)
hf=[d for d in DK if d['name']=='Hero Frog'][0]; v=hf['versions'][0]
def grp(ids,title,kinds):
    c=collections.Counter(i for i in ids if CM[str(i)][1] in kinds); 
    if not c: return ''
    return '<h3 class="sub">%s (%d)</h3><div class="cards">'%(title,sum(c.values()))+''.join('<div class="cd"><img src="img/%d.webp" alt="">%s<div>%s</div></div>'%(i,('<span class="x">×%d</span>'%n) if n>1 else '',CM[str(i)][0]) for i,n in c.items())+'</div>'
LIST='<h2 class="sec">Main Deck (%d)</h2>'%len(v['main'])+grp(v['main'],'Monsters',('effect','normal'))+grp(v['main'],'Spells',('spell',))+grp(v['main'],'Traps',('trap',))+'<h2 class="sec">Extra Deck (%d)</h2>'%len(v['extra'])+grp(v['extra'],'',('synchro','fusion','effect','normal')).replace('<h3 class="sub"> (%d)</h3>'%len(v['extra']),'')
ACTS='<div class="acts"><span class="btn primary">Open in Deck Builder</span><span class="btn">Test hand</span><span class="btn">Download .ydk</span><span class="btn">Build &amp; buy</span></div>'
INFO=('<div class="pop"><h4>%s</h4><dl><dt>Player</dt><dd>%s</dd><dt>Event</dt><dd>%s</dd><dt>Placed</dt><dd>%s</dd><dt>Record</dt><dd>%s (wins-losses-draws)</dd><dt>Date</dt><dd>%s</dd></dl>'
 '<div class="ms"><div><b>%s</b><span>of decks</span></div><div><b>%s</b><span>win rate</span></div><div><b>%s</b><span>top cut</span></div></div><div class="src">Hero Frog, last 30 days · TopDeck.gg</div></div>')%(v['label'],v['player'],v['event'],ordn(v['standing']),v['record'],fdate(v['date']),pct(hf['share']),pct(hf['winRate']),pct(hf['topCut']))
A2=('<div class="crumb"><a href="#">All Decks</a> · Top 5</div><div class="dtop"><h1>Hero Frog</h1>'+ACTS+'</div>'
 '<div class="vrow"><span class="vsel"><small>LIST</small>%s<i></i></span><span class="ib on" aria-label="About this list">i</span>'%v['label']+INFO+'</div><div class="credit">Deck lists from <b>TopDeck.gg</b></div>'+LIST)
page('deck-A','OPTION A: DROPDOWN + INFO BUTTON (open) · deck page, Hero Frog',A2)
chips='<div class="chips">'+''.join('<span class="chip%s"><b>%s</b><small>%s</small></span>'%(' on' if i==0 else '',x['label'].split(' at ')[0],x['label'].split(' at ',1)[1]) for i,x in enumerate(hf['versions']))+'</div>'
strip=('<div class="strip"><div><span class="lab">This list</span><p>%s · %s · record %s · %s <span class="ib" style="width:30px;height:30px;font-size:14px;display:inline-grid;vertical-align:middle;margin-left:4px" aria-label="Player">i</span></p></div><div><span class="lab">Of decks</span><div class="big">%s</div></div><div><span class="lab">Win rate</span><div class="big">%s</div></div><div><span class="lab">Top cut</span><div class="big">%s</div></div></div>')%(ordn(v['standing']),v['event'],v['record'],fdate(v['date']),pct(hf['share']),pct(hf['winRate']),pct(hf['topCut']))
B2=('<div class="crumb"><a href="#">All Decks</a> · Top 5</div><div class="dtop"><h1>Hero Frog</h1>'+ACTS+'</div>'+chips+strip+'<div class="credit">Deck lists from <b>TopDeck.gg</b></div>'+LIST)
page('deck-B','OPTION B: LIST TABS + STATS STRIP (always shown) · deck page, Hero Frog',B2)
print('ok')

# ---- Round 3: one poster card per deck, art only (Zack, 2026-12-03) ----
POSTER={'Blackwing':'Blackwing - Gale the Whirlwind','Vayu Turbo':'Blackwing - Vayu the Emblem of Honor','Hero Frog':'Elemental HERO Absolute Zero','Gladiator Beasts':'Gladiator Beast Gyzarus','Diva Hero':'Elemental HERO Stratos',
 'Lightsworn':'Judgment Dragon','Machina Jinzo':'Jinzo','Twilightsworn':'Lyla, Lightsworn Sorceress','Machina Gadget':'Green Gadget','KristyaSworn':'Archlord Kristya',
 'Ancient Gear Machina':'Ancient Gear Gadjiltron Dragon','Frog Monarch':'Raiza the Storm Monarch','Poly Frogs':'Des Frog','Zombie Tele-DAD':'Dark Armed Dragon',
 'Quickdraw Machina Hero':'Quickdraw Synchron','Hero':'Elemental HERO Ocean','Plants':'Lonefire Blossom','Disaster Dragon':'Red-Eyes Darkness Metal Dragon','Quickdraw Machina':'Machina Fortress','GK':"Gravekeeper's Commandant"}

# ---- Round 2: match the game's row A (play/mockups/deck-tiers/BUILD_SPEC.md sections 2-4), 2026-12-03 ----
def short_ev(e):
    e=re.sub(r'\s*-\s*Day \d+ Edison','',e); e=e.replace(', Edison World Championship Qualifier',' (WCQ)'); return e
def mon(s): t=datetime.date.fromisoformat(s); return t.strftime('%b ')+str(t.day)
def pname(n): return n.title() if n==n.lower() else n
CSS2='''<style>
.dz .rrows{display:grid;gap:8px}
.dz .rr{display:grid;grid-template-columns:64px minmax(0,1fr) auto 44px 44px;gap:14px;align-items:center;border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:8px 12px 8px 8px;color:var(--ink);text-decoration:none;position:relative}
.dz .rr .strip{width:64px;height:64px;border-radius:8px;display:flex;overflow:hidden;box-shadow:0 0 0 1px rgba(0,0,0,.15)}.dz .rr .strip span{flex:1;background-size:142% auto;background-position:50% 36.5%}
.dz .rr b{font:700 19px "Space Grotesk",sans-serif;letter-spacing:.06em;text-transform:uppercase;display:block}
.dz .vch{display:inline-flex;align-items:center;gap:8px;margin-top:6px;border:1px solid var(--line);border-radius:7px;padding:4px 9px;font-size:13.5px;max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;background:#fffaf1}
.dz .vch .pl{font:700 13px "Space Mono",monospace;color:var(--accent)}.dz .vch i{width:7px;height:7px;border-right:2px solid var(--muted);border-bottom:2px solid var(--muted);transform:rotate(45deg);margin:-3px 1px 0 2px;flex:none}
.dz .vch small{font:12px "Space Mono",monospace;color:var(--muted)}
.dz .tt{font:700 11px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;border-radius:6px;padding:5px 9px;white-space:nowrap}.dz .tt.t5{background:#e8561c;color:#fff}.dz .tt.o{border:1.5px solid var(--line);color:var(--muted)}
.dz .ibtn{width:40px;height:40px;border-radius:50%;border:1.5px solid var(--line);display:grid;place-items:center;color:var(--ink);background:var(--surface)}
.dz .ibtn svg,.dz .star svg{width:20px;height:20px}.dz .star{width:40px;height:40px;display:grid;place-items:center;color:var(--muted)}
.dz .hdr{display:flex;align-items:center;gap:12px;flex-wrap:wrap}.dz .hdr h1{margin:0}
.dz .vwrap{position:relative;display:flex;align-items:center;gap:10px;margin:10px 0 4px;flex-wrap:wrap}
.dz .vwrap .vch{font-size:15px;padding:8px 12px;margin:0;min-height:44px}.dz .vwrap .ibtn{width:44px;height:44px}
.dz .vlist{position:absolute;top:54px;left:0;z-index:20;width:440px;max-width:100%;background:#211a15;color:#f3ead9;border-radius:12px;padding:10px;box-shadow:0 18px 40px -12px rgba(0,0,0,.6)}
.dz .vlist .k,.dz .ipan .k{font:700 11px "Space Mono",monospace;letter-spacing:.12em;color:#f59e0b;text-transform:uppercase;padding:4px 8px 8px}
.dz .vo{display:grid;grid-template-columns:minmax(0,1fr) 20px;gap:2px 10px;padding:10px 12px;border-radius:8px;position:relative}
.dz .vo.on{background:#2e241d}.dz .vo.on::before{content:"";position:absolute;left:0;top:8px;bottom:8px;width:3px;border-radius:2px;background:#ff5b1f}
.dz .vo b{font-size:15px;letter-spacing:0;text-transform:none}.dz .vo span{font-size:13.5px;color:#d8ccbb}.dz .vo small{font:12px "Space Mono",monospace;color:#a89c8d}.dz .vo .ck{grid-row:1 / 4;grid-column:2;align-self:center;color:#ff7a3d}
.dz .ipan{position:absolute;top:54px;left:0;z-index:20;width:470px;max-width:100%;background:#211a15;color:#f3ead9;border-radius:12px;padding:12px 16px 14px;box-shadow:0 18px 40px -12px rgba(0,0,0,.6)}
.dz .ipan .x{position:absolute;right:12px;top:10px;color:#a89c8d;font-size:20px}
.dz .ipan h4{margin:0 0 10px;font-size:17px;padding:0 24px 0 0}.dz .ipan dl{display:grid;grid-template-columns:auto 1fr;gap:6px 14px;margin:0;font-size:14.5px}.dz .ipan dt{font:700 11px "Space Mono",monospace;letter-spacing:.1em;color:#a89c8d;text-transform:uppercase;padding-top:2px}.dz .ipan dd{margin:0}
.dz .ipan .ibx{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px;margin-top:4px}.dz .ipan .ibx div{background:#2e241d;border-radius:8px;padding:10px;text-align:center}.dz .ipan .ibx b{display:block;font:700 19px "Space Mono",monospace;color:#ff7a3d}.dz .ipan .ibx span{display:block;font-size:12px;color:#a89c8d;line-height:1.3}
.dz .ipan .fn{font-size:12px;color:#a89c8d;margin-top:10px}.dz .ipan .fn a{color:#f3ead9}
.dz .ipan .sep{border-top:1px solid #4a3c31;margin:12px 0 6px}
.dz .credit a{color:var(--accent)}
@media(max-width:860px){.dz .rr{grid-template-columns:64px minmax(0,1fr) 40px 40px;gap:10px}.dz .rr .strip{width:64px;height:64px}.dz .rr b{font-size:16px}.dz .rr .tagd{display:none}.dz .rr .tagm{display:inline-block;margin-right:6px}
 .dz .vlist,.dz .ipan{position:fixed;left:0;right:0;top:auto;bottom:0;width:auto;border-radius:16px 16px 0 0;padding-top:20px;max-height:86vh;overflow:auto}.dz .ipan dl{grid-template-columns:76px 1fr}.dz .ipan .ibx b{font-size:17px}.dz .vlist::before,.dz .ipan::before{content:"";position:absolute;left:50%;top:8px;width:40px;height:4px;border-radius:2px;background:#6b5a4b;transform:translateX(-50%)}
 .dz .scrim{position:fixed;inset:0;background:rgba(0,0,0,.45);z-index:19}}
@media(min-width:861px){.dz .rr .tagm{display:none}.dz .scrim{display:none}}
</style>'''
INFO_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>'
STAR_SVG='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M12 2l3.1 6.3 6.9 1-5 4.9 1.2 6.8L12 17.8 5.8 21l1.2-6.8-5-4.9 6.9-1z"/></svg>'
PIDS=json.load(open(SC+'/posters.json'))
def poster(d):
    return PIDS[POSTER[d['name']]]
def keys(d):
    c=collections.Counter(x for x in d['versions'][0]['main'] if CM[str(x)][1] in ('effect','normal'))
    k=[i for i,_ in c.most_common(3)]
    if d['name'] in FACE and FACE[d['name']] in k: k.remove(FACE[d['name']])
    if d['name'] in FACE: k=[FACE[d['name']]]+k
    return k[:3]
def tier(d,cls=''): return '<span class="tt %s %s">%s</span>'%('t5' if d['tier']=='Top 5' else 'o',cls,d['tier'])
def chip(d,full=True,menu=False):
    v=d['versions'][0]; n=len(d['versions'])
    return '<span class="vch"><span class="pl">%s</span> %s%s%s</span>'%(ordn(v['standing']),(short_ev(v['event'])+' · '+mon(v['date'])) if full else mon(v['date']),'<i></i>' if n>1 else '',(' <small>1 of %d</small>'%n) if (n>1 and full) else '')
INTRO2='<div class="crumb">Decks</div><h1>All Decks</h1><p class="lead">Edison decks that are winning tournaments right now, sorted by how many players use them. Open one to see its best lists, then draw a test hand or copy it into the Deck Builder.</p><div class="credit">Deck lists from <a href="#">TopDeck.gg</a> · last 30 days</div>'
rowsA=''.join('<a class="rr" href="#"><span class="strip">%s</span><span><b>%s</b><span>%s%s</span></span>%s<span class="ibtn">%s</span><span class="star">%s</span></a>'%('<span style="background-image:url(img/%d.webp)"></span>'%poster(d),d['name'],tier(d,'tagm'),chip(d),tier(d,'tagd'),INFO_SVG,STAR_SVG) for d in DK if d['tier']=='Top 5')
def page2(name,annot,main):
    d=os.path.join(OUT,'edison',name); os.makedirs(d,exist_ok=True)
    h=head.replace('</head>',CSS+CSS2+'</head>',1).replace('<header','<div class="annot">'+annot+'</div><header',1)
    open(os.path.join(d,'index.html'),'w').write(h+'<main id="app" class="dz">'+main+'</main>'+tail)
page2('decks-R','MATCHES THE GAME (row A) · All Decks, Top 5 tab',INTRO2+tabs('Top 5')+'<p class="tabnote">The five most played decks this month.</p><div class="rrows">'+rowsA+'</div>')
hf=[d for d in DK if d['name']=='Hero Frog'][0]; v=hf['versions'][0]
vlist='<div class="vlist"><div class="k">Hero Frog · versions</div>'+''.join('<div class="vo%s"><b>%s</b><span>%s</span><small>%s · %s</small>%s</div>'%(' on' if i==0 else '',ordn(x['standing']),x['event'].replace(' - Day 2 Edison',''),mon(x['date']),x['record'],'<span class="ck">&#10003;</span>' if i==0 else '') for i,x in enumerate(hf['versions']))+'</div>'
full=datetime.date.fromisoformat(v['date']); fulld=full.strftime('%B ')+str(full.day)+', '+str(full.year)
ipan=('<div class="ipan"><span class="x">&times;</span><div class="k">About this version</div><h4>Hero Frog · %s at %s</h4><dl><dt>Player</dt><dd>%s</dd><dt>Event</dt><dd>%s</dd><dt>Placing</dt><dd>%s</dd><dt>Record</dt><dd>%s</dd><dt>Date</dt><dd>%s</dd></dl><div class="sep"></div><div class="k" style="padding-left:0">Hero Frog this month</div>'
 '<div class="ibx"><div><b>%s</b><span>of the meta</span></div><div><b>%s</b><span>win rate</span></div><div><b>%s</b><span>make top cut</span></div></div><div class="fn">831 decks at 30 events, Nov 3 to Dec 1. Deck lists from <a href="#">TopDeck.gg</a></div></div>')%(ordn(v['standing']),short_ev(v['event']),pname(v['player']),v['event'],ordn(v['standing']),v['record'],fulld,pct(hf['share']),pct(hf['winRate']),pct(hf['topCut']))
def deckpage(extra,annot,name):
    m=('<div class="crumb"><a href="#">All Decks</a> · Top 5</div><div class="dtop"><div class="hdr"><h1>Hero Frog</h1>'+tier(hf)+'</div>'+ACTS+'</div>'
       '<div class="vwrap">'+chip(hf)+'<span class="ibtn">'+INFO_SVG+'</span>'+extra+'</div><div class="credit">Deck lists from <a href="#">TopDeck.gg</a></div>'+LIST)
    page2(name,annot,m)
deckpage('','MATCHES THE GAME · deck page, Hero Frog','deck-R')
deckpage('<span class="scrim"></span>'+vlist,'MATCHES THE GAME · deck page, version list open','deck-R-versions')
deckpage('<span class="scrim"></span>'+ipan,'MATCHES THE GAME · deck page, About this version open','deck-R-info')
print('round2 ok')

