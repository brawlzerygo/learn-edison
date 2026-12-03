# Builds the Buy mock-ups from the live hub shell (site-preview/index.html): head, header and footer are the real ones.
import re, os
ROOT = '/Users/zackbalzer/Documents/Learn Retro'
OUT = os.path.dirname(os.path.abspath(__file__))
src = open(ROOT + '/site-preview/index.html').read()
head = src[:src.index('<main')]
foot = src[src.index('<footer'):]
# no intro on mock-ups
head = re.sub(r'<script>try\{\(function\(\)\{var n=performance.*?</script>', '', head, flags=re.S)
head = head.replace('<script src="/intro.js?v=3" defer></script>', '')
head = re.sub(r'<script src="/intro.js[^"]*" defer></script>', '', head)
head = re.sub(r'<title>.*?</title>', '<title>{TITLE}</title>', head, flags=re.S)
head = re.sub(r'<meta name="description" content="[^"]*">', '<meta name="description" content="{DESC}">', head)

E = '/edison/img/'; G = '/goat/img/'
CSS = '''<style>
.bx{color:#f3ead9}
.bx .eye{font:700 12px/1.4 "Space Mono",monospace;letter-spacing:.16em;color:#f59e0b;text-transform:uppercase}
.bx h1{font-size:clamp(30px,4.4vw,52px);line-height:1.05;letter-spacing:-.02em;margin:10px auto 10px;max-width:900px}
.bx h1 em{font-style:normal;color:#ff7a3d}
.bx .lead{color:#bcb0a0;font-size:17px;line-height:1.55;max-width:700px;margin:0 auto}
.bx .hero{text-align:center;padding:30px 0 10px}
.bx h2.sec{font-size:24px;margin:0 0 4px;letter-spacing:-.01em}
.bx .sec-sub{color:#a89c8d;margin:0 0 16px;font-size:15px}
.bx .secwrap{padding:28px 0}
.bx .stripes{height:9px;background:linear-gradient(#ff5b1f 0 3px,transparent 3px 6px,#f59e0b 6px 9px)}
.bx .steps{display:grid;grid-template-columns:repeat(3,1fr);gap:16px}
.bx .step{background:#221b16;border:1px solid #4a3c31;border-radius:10px;padding:18px}
.bx .step b{display:block;font-size:18px;margin:6px 0 4px}.bx .step p{margin:0;color:#bcb0a0;font-size:15px;line-height:1.5}
.bx .num{font:700 13px "Space Mono",monospace;color:#140a04;background:#e8561c;border-radius:6px;padding:3px 8px;color:#fff}
.bx .faq{display:grid;grid-template-columns:1fr 1fr;gap:14px}
.bx .faq div{background:#1d1713;border:1px solid #3a2f27;border-radius:10px;padding:16px 18px}
.bx .faq b{display:block;margin-bottom:6px;font-size:16px}.bx .faq p{margin:0;color:#bcb0a0;font-size:15px;line-height:1.5}
.bx .disc{color:#8f8376;font-size:13px;text-align:center;margin:18px auto 0;max-width:760px}
.bx .mocknote{font:700 11px "Space Mono",monospace;letter-spacing:.12em;color:#140a04;background:#f59e0b;display:inline-block;padding:4px 10px;border-radius:5px;margin-top:14px}
.bx .chips{display:flex;gap:8px;flex-wrap:wrap;justify-content:center;margin:16px 0 0}
.bx .k{font:700 13px "Space Mono",monospace;letter-spacing:.1em;text-transform:uppercase;border-radius:7px;padding:11px 14px;min-height:44px;border:1px solid #4a3c31;background:#221b16;color:#f3ead9;box-shadow:0 4px 0 #0b0807;display:inline-flex;align-items:center;gap:8px;text-decoration:none}
.bx .k.on,.bx .k.pri{background:#e8561c;border-color:#e8561c;color:#fff;box-shadow:0 4px 0 #7c2a08}
.bx .search{display:flex;gap:10px;max-width:640px;margin:18px auto 0}
.bx .search input{flex:1;min-width:0;font:16px "Space Grotesk",sans-serif;padding:12px 14px;border-radius:8px;border:1px solid #4a3c31;background:#120e0b;color:#f3ead9}
.bx .row{display:grid;grid-template-columns:repeat(4,1fr);gap:16px}
.bx .deck{background:#221b16;border:1px solid #4a3c31;border-radius:10px;overflow:hidden;text-decoration:none;color:inherit;display:flex;flex-direction:column}
.bx .deck .art{height:150px;background-size:136% auto;background-position:50% 27%;position:relative}
.bx .deck .art:after{content:"";position:absolute;inset:0;background:linear-gradient(transparent 40%,#221b16)}
.bx .deck .bd{padding:10px 14px 14px}
.bx .deck .fm{font:700 11px "Space Mono",monospace;letter-spacing:.12em;color:#f59e0b}
.bx .deck b{display:block;font-size:19px;margin:2px 0}
.bx .deck .pr{font:700 15px "Space Mono",monospace;color:#f3ead9}.bx .deck .pr small{color:#a89c8d;font-weight:400}
.bx .cards6{display:grid;grid-template-columns:repeat(6,1fr);gap:14px}
.bx .cc{text-decoration:none;color:inherit}
.bx .cc img{width:100%;aspect-ratio:421/614;border-radius:6px;display:block;box-shadow:0 10px 24px -12px #000}
.bx .cc b{display:block;font-size:14px;margin:8px 0 0;line-height:1.25}.bx .cc span{font:700 13px "Space Mono",monospace;color:#ff7a3d}
.bx .doors{display:grid;gap:12px}
.bx .door{display:flex;align-items:center;gap:16px;background:#221b16;border:1px solid #4a3c31;border-radius:10px;padding:14px 18px;text-decoration:none;color:inherit;min-height:64px}
.bx .door .dot{width:12px;height:12px;border-radius:50%;flex:none}
.bx .door b{font-size:18px}.bx .door small{display:block;color:#a89c8d;font-size:14px}
.bx .door .ar{margin-left:auto;font-size:22px;color:#ff7a3d}
.bx .soon{font:700 10px "Space Mono",monospace;letter-spacing:.12em;color:#f59e0b;border:1px solid #6b4a12;border-radius:5px;padding:2px 6px;margin-left:8px;vertical-align:middle}
@media(max-width:900px){.bx .row{grid-template-columns:repeat(4,72%);overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:6px}.bx .row>*{scroll-snap-align:start}
 .bx .cards6{grid-template-columns:repeat(3,1fr)}.bx .steps,.bx .faq{grid-template-columns:1fr}}
/* marketplace */
.bx.wide{max-width:1320px}.mk{display:grid;grid-template-columns:1fr 330px;gap:22px;align-items:start;padding:10px 0 30px}
.mk .bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:14px}
.mk .grid{display:grid;grid-template-columns:repeat(5,1fr);gap:16px}
.mk .it{background:#221b16;border:1px solid #4a3c31;border-radius:10px;padding:10px;display:flex;flex-direction:column;gap:6px}
.mk .it img{width:100%;aspect-ratio:421/614;border-radius:5px}
.mk .it b{font-size:14px;line-height:1.25;min-height:2.5em}
.mk .it .tag{font:700 10px "Space Mono",monospace;letter-spacing:.1em;color:#f59e0b}
.mk .it .pr{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:6px}
.mk .it .pr span{font:700 15px "Space Mono",monospace}
.mk .add{white-space:nowrap;font:700 12px "Space Mono",monospace;letter-spacing:.08em;background:#e8561c;color:#fff;border:0;border-radius:6px;padding:8px 10px;min-height:36px;box-shadow:0 3px 0 #7c2a08}
.mk .add.in{background:#221b16;border:1px solid #e8561c;color:#ff7a3d;box-shadow:none}
.mk .cart{position:sticky;top:16px;background:#1d1713;border:1px solid #4a3c31;border-radius:12px;overflow:hidden}
.mk .cart .in{padding:16px}
.mk .cart h3{margin:0 0 10px;font-size:18px}
.mk .line{display:flex;align-items:center;gap:10px;padding:8px 0;border-bottom:1px solid #2e251f;font-size:14px}
.mk .line img{width:34px;border-radius:3px}.mk .line .q{font:700 12px "Space Mono",monospace;color:#a89c8d}.mk .line .p{margin-left:auto;font:700 13px "Space Mono",monospace}
.mk .tot{display:flex;justify-content:space-between;font-size:14px;color:#bcb0a0;margin-top:10px}.mk .tot.big{font-size:18px;color:#f3ead9;font-weight:700}
.mk .cart .k{width:100%;justify-content:center;margin-top:12px}
.mk .list{display:grid;gap:8px}
.mk .lr{display:grid;grid-template-columns:44px 1fr auto auto auto;gap:14px;align-items:center;background:#221b16;border:1px solid #4a3c31;border-radius:9px;padding:8px 12px}
.mk .lr img{width:44px;border-radius:4px}.mk .lr b{font-size:15px}.mk .lr small{display:block;color:#a89c8d;font-size:13px}
.mk .lr .sh{font:700 12px "Space Mono",monospace;color:#f59e0b;white-space:nowrap}.mk .lr .p{font:700 15px "Space Mono",monospace;white-space:nowrap}
.mk .grp{font:700 12px "Space Mono",monospace;letter-spacing:.14em;color:#a89c8d;margin:14px 0 2px}
.mk .tier{display:flex;gap:0;border:1px solid #4a3c31;border-radius:8px;overflow:hidden}
.mk .tier button{font:700 12px "Space Mono",monospace;letter-spacing:.08em;background:#17120f;color:#bcb0a0;border:0;padding:10px 12px;min-height:44px}
.mk .tier button.on{background:#e8561c;color:#fff}
.mcart{display:none}
@media(max-width:900px){.mk{grid-template-columns:1fr}.mk .grid{grid-template-columns:repeat(2,1fr)}.mk .cart{display:none}
 .mcart{display:flex;position:fixed;left:0;right:0;bottom:0;z-index:50;background:#1d1713;border-top:1px solid #4a3c31;padding:10px 14px calc(10px + env(safe-area-inset-bottom));gap:12px;align-items:center}
 .mcart .t{font:700 16px "Space Mono",monospace}.mcart small{display:block;color:#a89c8d;font:12px "Space Grotesk"}.mcart .k{margin-left:auto}
 .mk .lr{grid-template-columns:40px 1fr auto;row-gap:4px}.mk .lr .sh{grid-column:2}.mk .lr .p{grid-row:1;grid-column:3}.mk .lr .add{grid-column:3}
 body{padding-bottom:76px}}
/* nav mock */
.bx .hero:has(.eye) .rw-eye{display:none}
@media(min-width:861px){.lrfoot .lrf-cols{grid-template-columns:1.4fr 1fr 1fr 1fr 1.2fr!important}.lrfoot .lrf-cols>*{grid-column:auto!important}}
.lrmenu.open{display:block!important}
.homestrip{display:flex;justify-content:center;gap:10px;flex-wrap:wrap;align-items:center;padding:0 0 34px;color:#a89c8d;font-size:15px}
.homestrip a{color:#f3ead9;text-decoration:none;border-bottom:1px solid #6b4a30}
.homestrip .lab{font:700 12px "Space Mono",monospace;letter-spacing:.14em;color:#f59e0b}
.annot{position:relative;z-index:60;background:#f59e0b;color:#140a04;font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-align:center;padding:8px 12px}
</style>'''

def page(name, title, desc, main, nav_buy=False, open_buy=False, foot_buy=False, annot=None, mcart=''):
    h = head.replace('{TITLE}', title).replace('{DESC}', desc) + CSS
    if annot: h = h.replace('<header class="lrhead">', '<div class="annot">' + annot + '</div><header class="lrhead">', 1)
    if nav_buy:
        menu = ('<div class="lrdd"><button type="button" class="lrkey" aria-expanded="%s">Buy<span class="lrchev" aria-hidden="true"></span></button>'
          '<div class="lrmenu%s" id="lrm-buy"%s><div class="lrm-hd">Buy</div>'
          '<a href="/buy/"><span><b>All buying options</b><small>Decks and single cards</small></span><span class="lrm-ar">&rarr;</span></a>'
          '<a href="/edison/buy/"><span><b>Edison decks</b><small>Build &amp; buy any Edison deck</small></span><span class="lrm-ar">&rarr;</span></a>'
          '<a href="/goat/buy/"><span><b>Goat decks</b><small>Build &amp; buy any Goat deck</small></span><span class="lrm-ar">&rarr;</span></a>'
          '<a href="/buy/cards/"><span><b>Card marketplace</b><small>Staples and singles, both formats</small></span><span class="lrm-ar">&rarr;</span></a></div></div>') % (
          'true' if open_buy else 'false', ' open' if open_buy else '', '' if open_buy else ' hidden')
        h = h.replace('<a class="lrkey lrkey-pri" href="https://play.learnretro.com/">Play</a>', menu + '<a class="lrkey lrkey-pri" href="https://play.learnretro.com/">Play</a>', 1)
        ph = ('<div class="lrm-hd">Buy</div><a href="/buy/"><span><b>Decks and cards</b><small>Edison, Goat and single cards</small></span><span class="lrm-ar">&rarr;</span></a>')
        h = h.replace('<div class="lrm-hd">Community</div>', ph + '<div class="lrm-hd">Community</div>', 1)
    f = foot
    if foot_buy:
        f = f.replace('<nav class="lrf-col lrf-follow"', '<nav class="lrf-col" aria-label="Buy"><h2>Buy</h2><a href="/buy/">Decks and cards</a><a href="/edison/buy/">Edison decks</a><a href="/goat/buy/">Goat decks</a><a href="/buy/cards/">Card marketplace</a></nav><nav class="lrf-col lrf-follow"', 1)
    open(os.path.join(OUT, name), 'w').write(h + '<main class="wrap bx'+(' wide' if name.startswith('market') else '')+'">' + main + '</main>' + mcart + f)

FAQ = '''<section class="secwrap"><h2 class="sec">Questions about buying</h2><p class="sec-sub">How prices and the TCGplayer cart work.</p><div class="faq">
<div><b>Does Learn Retro sell cards?</b><p>No. We build the list and send it to TCGplayer, where real sellers fill your order. TCGplayer sets the final prices and shipping.</p></div>
<div><b>Where do the prices come from?</b><p>TCGplayer's price data, refreshed every day. The date is on every price we show.</p></div>
<div><b>Which printings do I get?</b><p>By default, each card's cheapest English print. Pick Collector to get each card's first printing instead.</p></div>
<div><b>How do I pay less for shipping?</b><p>After your cards are in the TCGplayer cart, press Optimize. It groups your cards with fewer sellers.</p></div>
</div><p class="disc">Learn Retro may earn a small commission from TCGplayer when you buy through these links, at no extra cost to you.</p></section>'''

FAN_E = [73580471, 44508094, 65192027, 50321796, 9748752]
FAN_G = [71413901, 9596126, 72989439, 73915051, 63519819]
def fan(ids, base): return '<div class="fan">' + ''.join('<div class="card"><img src="%s%d.webp" alt="" width="421" height="614"></div>' % (base, i) for i in ids) + '</div>'

# ---------- Buy A: three doors ----------
A = '''<section class="hero"><div class="eye">&#9664;&#9664; Build it in real life</div>
<h1>Buy retro Yu-Gi-Oh! decks and cards</h1>
<p class="lead">Pick any Goat or Edison deck, choose your budget, and send the whole list to TCGplayer in one click. Or shop single cards from each format's staples.</p></section>
<section class="formats" aria-label="Buy">
<a class="fmt edison" href="/edison/buy/">''' + fan(FAN_E, E) + '''<div class="meta"><h2>Edison decks</h2><span class="chip">from $71</span></div>
<p class="sub">Build &amp; buy</p><p>Any of the 55 Edison decks, or one you built, as a TCGplayer cart.</p>
<ul><li>Budget, Tournament or Collector prices</li><li>See the deck's total before you buy</li></ul><div class="go"><span class="btn">Buy an Edison deck <span>&rarr;</span></span></div></a>
<a class="fmt goat" href="/goat/buy/">''' + fan(FAN_G, G) + '''<div class="meta"><h2>Goat decks</h2><span class="chip">from $36</span></div>
<p class="sub">Build &amp; buy</p><p>Goat Control, Chaos Turbo and every other Goat deck, ready to buy.</p>
<ul><li>Budget, Tournament or Collector prices</li><li>See the deck's total before you buy</li></ul><div class="go"><span class="btn">Buy a Goat deck <span>&rarr;</span></span></div></a>
<a class="fmt play" href="/buy/cards/">''' + fan([63519819, 73580471, 44095762, 44508094, 9596126], E).replace(E+'63519819', G+'63519819').replace(E+'9596126', G+'9596126') + '''<div class="meta"><h2>Card marketplace</h2><span class="chip">Goat &amp; Edison</span></div>
<p class="sub">Single cards</p><p>Fill the gaps in your deck: staples and popular cards with today's prices.</p>
<ul><li>Add cards from both formats to one cart</li><li>Send it to TCGplayer when you're done</li></ul><div class="go"><span class="btn">Shop cards <span>&rarr;</span></span></div></a>
</section>
<section class="secwrap"><h2 class="sec">How it works</h2><p class="sec-sub">Three steps from a deck list to cards at your door.</p><div class="steps">
<div class="step"><span class="num">1</span><b>Pick a deck or cards</b><p>Start from a prebuilt deck, one you saved in the Deck Builder, or single cards.</p></div>
<div class="step"><span class="num">2</span><b>Choose your prices</b><p>Budget finds the cheapest copies, Tournament the cheapest good ones, Collector the first printings.</p></div>
<div class="step"><span class="num">3</span><b>Send it to TCGplayer</b><p>Your whole list lands in a TCGplayer cart. Press Optimize to cut shipping, then check out.</p></div>
</div></section>''' + FAQ + '<div style="text-align:center"><span class="mocknote">MOCK-UP · PRICES ARE TCGPLAYER TOURNAMENT TOTALS, 2026-12-01</span></div><div style="height:30px"></div>'
TITLE = 'Buy Retro Yu-Gi-Oh! Decks and Cards: Goat and Edison | Learn Retro'
DESC = 'Buy any Goat or Edison Yu-Gi-Oh! deck or single card at TCGplayer prices. Pick a budget, see the total, and send the whole list to your TCGplayer cart in one click.'
page('buy-a.html', TITLE, DESC, A, nav_buy=True, foot_buy=True, annot='OPTION A: THREE DOORS · learnretro.com/buy/')

# ---------- Buy B: shop front ----------
def deck(name, fmt, img, price, href):
    return '<a class="deck" href="%s"><div class="art" style="background-image:url(%s)"></div><div class="bd"><span class="fm">%s</span><b>%s</b><span class="pr">$%s <small>est.</small></span></div></a>' % (href, img, fmt, name, price)
def cc(img, name, price):
    return '<a class="cc" href="/buy/cards/"><img src="%s" alt=""><b>%s</b><span>$%s</span></a>' % (img, name, price)
B = '''<section class="hero"><div class="eye">&#9664;&#9664; Build it in real life</div>
<h1>Buy retro Yu-Gi-Oh! <em>decks and cards</em></h1>
<p class="lead">Every Goat and Edison deck and their staple cards, priced from TCGplayer and sent to your cart in one click.</p>
<form class="search" onsubmit="return false"><input type="search" placeholder="Search a deck or card, like Blackwing or Scapegoat" aria-label="Search decks and cards"><button class="k pri">Search</button></form>
<div class="chips"><a class="k" href="/edison/buy/">Edison decks</a><a class="k" href="/goat/buy/">Goat decks</a><a class="k" href="/buy/cards/">Single cards</a></div></section>
<section class="secwrap"><h2 class="sec">Popular decks</h2><p class="sec-sub">Tournament prices for the whole deck, Extra Deck included.</p><div class="row">''' + \
  deck('Blackwing', 'EDISON', E + '2009101.webp', '104.87', '/edison/buy/') + deck('Junk Frog', 'EDISON', E + '63977008.webp', '76.64', '/edison/buy/') + \
  deck('Goat Control', 'GOAT', G + '73915051.webp', '45.84', '/goat/buy/') + deck('Chaos Turbo', 'GOAT', G + '9596126.webp', '37.84', '/goat/buy/') + '''</div></section>
<section class="secwrap"><h2 class="sec">Popular singles</h2><p class="sec-sub">Staples most decks run, at today's tournament price.</p><div class="cards6">''' + \
  cc(E + '44508094.webp', 'Stardust Dragon', '0.78') + cc(E + '73580471.webp', 'Black Rose Dragon', '0.12') + cc(E + '44095762.webp', 'Mirror Force', '1.22') + \
  cc(G + '63519819.webp', 'Thousand-Eyes Restrict', '3.61') + cc(G + '9596126.webp', 'Chaos Sorcerer', '0.34') + cc(E + '9748752.webp', 'Caius the Shadow Monarch', '8.09') + '''</div></section>
<section class="secwrap"><h2 class="sec">Where to start</h2><div class="doors">
<a class="door" href="/edison/buy/"><span class="dot" style="background:#e8561c"></span><span><b>Edison decks</b><small>55 decks from April 2010, from $71</small></span><span class="ar">&rarr;</span></a>
<a class="door" href="/goat/buy/"><span class="dot" style="background:#1c8f47"></span><span><b>Goat decks</b><small>Every Goat deck from April 2005, from $36</small></span><span class="ar">&rarr;</span></a>
<a class="door" href="/buy/cards/"><span class="dot" style="background:#f59e0b"></span><span><b>Card marketplace</b><small>Single cards from both formats in one cart</small></span><span class="ar">&rarr;</span></a>
</div></section>''' + FAQ + '<div style="text-align:center"><span class="mocknote">MOCK-UP · PRICES ARE TCGPLAYER TOURNAMENT PRICES, 2026-12-01</span></div><div style="height:30px"></div>'
page('buy-b.html', TITLE, DESC, B, nav_buy=True, foot_buy=True, annot='OPTION B: SHOP FRONT · learnretro.com/buy/')

# ---------- Marketplace ----------
EC = [(44508094,'Stardust Dragon','0.78','Synchro · 100% of decks',1),(5318639,'Mystical Space Typhoon','0.24','Spell · 98%',0),(73580471,'Black Rose Dragon','0.12','Synchro · 89%',1),(50321796,'Brionac, Dragon of the Ice Barrier','0.99','Synchro · 89%',0),
      (44095762,'Mirror Force','1.22','Trap · 78%',1),(70095154,'Cyber Dragon','0.20','Monster · 76%',0),(41420027,'Solemn Judgment','1.16','Trap · 73%',0),(87910978,'Brain Control','0.30','Spell · 67%',0),
      (53582587,'Torrential Tribute','0.19','Trap · 65%',0),(29401950,'Bottomless Trap Hole','0.20','Trap · 65%',0)]
def item(i,n,p,t,inc):
    return '<div class="it"><img src="%s%d.webp" alt=""><span class="tag">%s</span><b>%s</b><div class="pr"><span>$%s</span><button class="add%s">%s</button></div></div>' % (E,i,'IN '+t.split(' · ')[1].replace('% of decks','%')+' OF DECKS',n,p,' in' if inc else '','&#10003; IN CART' if inc else '+ ADD')
cart = '''<aside class="cart"><div class="stripes"></div><div class="in"><h3>Your cart <small style="color:#a89c8d;font-weight:400">3 cards</small></h3>
<div class="line"><img src="%s44508094.webp" alt=""><span>Stardust Dragon</span><span class="q">x1</span><span class="p">$0.78</span></div>
<div class="line"><img src="%s73580471.webp" alt=""><span>Black Rose Dragon</span><span class="q">x1</span><span class="p">$0.12</span></div>
<div class="line"><img src="%s44095762.webp" alt=""><span>Mirror Force</span><span class="q">x1</span><span class="p">$1.22</span></div>
<div class="tot"><span>Cards</span><span>$2.12</span></div><div class="tot"><span>Shipping (est.)</span><span>$1.84</span></div><div class="tot big"><span>Total (est.)</span><span>$3.96</span></div>
<a class="k pri" href="#">Send to TCGplayer &rarr;</a><a class="k" href="#">Step 2: Optimize my cart</a>
<p style="color:#8f8376;font-size:12px;margin:10px 0 0">TCGplayer sets the final price. Prices from 2026-12-01.</p></div></aside>''' % (E,E,E)
mcart = '<div class="mcart bx"><div><span class="t">$3.96</span><small>3 cards · est. with shipping</small></div><a class="k pri" href="#">Send to TCGplayer &rarr;</a></div>'
MA = '''<section class="hero" style="padding-bottom:6px"><div class="eye">&#9664;&#9664; Card marketplace</div><h1>Buy retro Yu-Gi-Oh! singles</h1>
<p class="lead">Staples and popular cards from Goat and Edison, with today's TCGplayer prices. Add what you need, then send your cart to TCGplayer.</p></section>
<div class="mk"><div><div class="bar"><span class="k on">Edison</span><span class="k">Goat</span><span style="width:8px"></span><span class="k on">Staples</span><span class="k">Monsters</span><span class="k">Spells</span><span class="k">Traps</span><span class="k">Extra Deck</span>
<div class="tier" style="margin-left:auto"><button>Budget</button><button class="on">Tournament</button><button>Collector</button></div></div>
<div class="grid">''' + ''.join(item(*c) for c in EC) + '</div></div>' + cart + '</div><div style="text-align:center"><span class="mocknote">MOCK-UP · STAPLE SHARE = SHARE OF THE 55 EDISON DECKS THAT RUN THE CARD</span></div><div style="height:30px"></div>'
MTITLE = 'Buy Goat and Edison Yu-Gi-Oh! Singles and Staples | Learn Retro'
MDESC = 'Shop single cards and staples for Goat and Edison format with daily TCGplayer prices. Add cards to one cart and send it to TCGplayer.'
page('market-a.html', MTITLE, MDESC, MA, nav_buy=True, foot_buy=True, annot='MARKETPLACE OPTION A: CARD GRID · learnretro.com/buy/cards/', mcart=mcart)

def lrow(i,n,p,t,inc,base=E):
    kind, share = t.split(' · ')
    return '<div class="lr"><img src="%s%d.webp" alt=""><span><b>%s</b><small>%s</small></span><span class="sh">IN %s</span><span class="p">$%s</span><button class="add%s">%s</button></div>' % (base,i,n,kind,share.replace(' of decks','') + ' OF DECKS' if 'of decks' not in share else share.upper(),p,' in' if inc else '','&#10003; 1' if inc else '+ ADD')
groups = [('EXTRA DECK', [c for c in EC if c[3].startswith('Synchro')]), ('MONSTERS', [c for c in EC if c[3].startswith('Monster')]), ('SPELLS', [c for c in EC if c[3].startswith('Spell')]), ('TRAPS', [c for c in EC if c[3].startswith('Trap')])]
MB = '''<section class="hero" style="padding-bottom:6px"><div class="eye">&#9664;&#9664; Card marketplace</div><h1>Buy retro Yu-Gi-Oh! singles</h1>
<p class="lead">Every staple for Goat and Edison in one list, with how many decks run it and today's TCGplayer price.</p>
<form class="search" onsubmit="return false"><input type="search" placeholder="Search a card" aria-label="Search cards"></form></section>
<div class="mk"><div><div class="bar"><span class="k on">Edison</span><span class="k">Goat</span><div class="tier" style="margin-left:auto"><button>Budget</button><button class="on">Tournament</button><button>Collector</button></div></div>
<div class="list">''' + ''.join('<div class="grp">%s</div>' % g + ''.join(lrow(*c) for c in cs) for g, cs in groups) + '</div></div>' + cart + '</div><div style="text-align:center"><span class="mocknote">MOCK-UP · STAPLE SHARE = SHARE OF THE 55 EDISON DECKS THAT RUN THE CARD</span></div><div style="height:30px"></div>'
page('market-b.html', MTITLE, MDESC, MB, nav_buy=True, foot_buy=True, annot='MARKETPLACE OPTION B: STAPLES LIST · learnretro.com/buy/cards/', mcart=mcart)

# ---------- Where Buy lives ----------
home_main = src[src.index('<main class="wrap">') + len('<main class="wrap">'):src.index('</main>')]
page('place-nav.html', 'Learn Retro', 'x', home_main, nav_buy=True, open_buy=True, foot_buy=True, annot='PLACEMENT 1: A BUY MENU IN THE NAV (OPEN) + A BUY COLUMN IN THE FOOTER · HOME PAGE UNCHANGED')
strip = '<div class="homestrip"><span class="lab">&#9664;&#9664; Build it in real life</span><a href="/edison/buy/">Edison decks</a>&middot;<a href="/goat/buy/">Goat decks</a>&middot;<a href="/buy/cards/">Single cards</a><a href="/buy/" style="color:#ff7a3d;border:0">All buying options &rarr;</a></div>'
page('place-home.html', 'Learn Retro', 'x', home_main + strip, nav_buy=False, foot_buy=True, annot='PLACEMENT 2: ONE SLIM LINE UNDER THE THREE TILES + FOOTER COLUMN · NO NAV MENU')
print('ok')
