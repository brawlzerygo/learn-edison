# Light Buy and marketplace mock-ups on the real Build & buy shell (site-preview/edison/buy), with the hub header and footer.
import re, os
ROOT='/Users/zackbalzer/Documents/Learn Retro'; OUT=os.path.dirname(os.path.abspath(__file__))
s=open(ROOT+'/site-preview/edison/buy/index.html').read()
hub=open(ROOT+'/site-preview/index.html').read()
hub_header=hub[hub.index('<header class="lrhead">'):hub.index('</header>')+9]
hub_footer=hub[hub.index('<footer'):hub.index('</footer>')+9]
# insert Buy key into the hub nav
buy_key=('<div class="lrdd"><button type="button" class="lrkey" aria-expanded="false">Buy<span class="lrchev" aria-hidden="true"></span></button></div>')
hub_header=hub_header.replace('<a class="lrkey lrkey-pri" href="https://play.learnretro.com/">Play</a>', buy_key+'<a class="lrkey lrkey-pri" href="https://play.learnretro.com/">Play</a>',1)
hub_footer=hub_footer.replace('<nav class="lrf-col lrf-follow"','<nav class="lrf-col" aria-label="Buy"><h2>Buy</h2><a href="/buy/">Decks and cards</a><a href="/edison/buy/">Edison decks</a><a href="/goat/buy/">Goat decks</a><a href="/buy/cards/">Card marketplace</a></nav><nav class="lrf-col lrf-follow"',1)
head=s[:s.index('<header')]
head=re.sub(r'<script[^>]*src="(data|js)/[^"]*"[^>]*></script>','',head)
body_tail=s[s.index('</main>')+7:]
body_tail=re.sub(r'<script[^>]*src="(data|js)/[^"]*"[^>]*></script>','',body_tail)
body_tail=re.sub(r'<footer.*?</footer>',lambda m:hub_footer,body_tail,count=1,flags=re.S)
head=re.sub(r'<title>.*?</title>','<title>{T}</title>',head,flags=re.S)
CSS='''<style>
.lrf-cols{grid-template-columns:1.4fr 1fr 1fr 1fr 1.2fr!important}@media(max-width:860px){.lrf-cols{grid-template-columns:1fr 1fr!important}}
.annot{position:relative;z-index:60;background:#f59e0b;color:#140a04;font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-align:center;padding:8px 12px}
.mz>section,.mz>.doors,.mz>.rows,.mz>.mock{margin-top:16px}.mz>.mock{display:inline-block}
.mz .doors{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px}
.mz .door{text-decoration:none;cursor:pointer;padding-top:0}.mz .door::before{opacity:1!important}
.mz .door .fan{display:flex;justify-content:center;gap:0;height:150px;align-items:flex-end;margin:16px 0 4px}
.mz .door .fan img{width:78px;border-radius:5px;box-shadow:0 8px 18px -8px rgba(0,0,0,.45);margin:0 -16px;transform:rotate(var(--r))}
.mz .door .fan img:nth-child(1){--r:-14deg;margin-bottom:-6px}.mz .door .fan img:nth-child(2){--r:-6deg}.mz .door .fan img:nth-child(3){--r:0deg;z-index:2;width:90px}.mz .door .fan img:nth-child(4){--r:7deg}.mz .door .fan img:nth-child(5){--r:14deg;margin-bottom:-6px}
.mz .door .from{font:700 15px "Space Mono",monospace;color:var(--ink)}
.mz .door .btn{justify-content:center;margin-top:6px}
.mz .steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.mz .steps div{display:grid;gap:4px}.mz .steps b{font-size:16px}.mz .steps p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.5}
.mz .num{font:700 12px "Space Mono",monospace;color:#fff;background:var(--accent);border-radius:5px;padding:2px 7px;justify-self:start}
.mz .faq{display:grid;grid-template-columns:1fr 1fr;gap:10px 22px}.mz .faq b{display:block;font-size:15.5px;margin-bottom:3px}.mz .faq p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.5}
.mz .disc{color:var(--muted);font-size:12.5px;margin:0}
.mz .mock{font:700 11px "Space Mono",monospace;letter-spacing:.1em;background:#f59e0b;color:#140a04;border-radius:5px;padding:3px 8px;justify-self:start}
.mz .search{display:flex;gap:10px}.mz .search input{flex:1;min-width:0}
.mz .chips{display:flex;gap:8px;flex-wrap:wrap}
.mz .decks{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:12px}
.mz .deck{display:grid;gap:6px;text-decoration:none;color:var(--ink);border:1px solid var(--line);border-radius:12px;overflow:hidden;background:var(--surface)}
.mz .deck .art{height:120px;background-size:150% auto;background-position:50% 25%}
.mz .deck div{padding:2px 12px 12px;display:grid;gap:2px}.mz .deck small{font:700 11px "Space Mono",monospace;letter-spacing:.12em;color:var(--muted)}.mz .deck b{font-size:17px}.mz .deck span{font:700 14px "Space Mono",monospace}
.mz .six{display:grid;grid-template-columns:repeat(6,minmax(0,1fr));gap:12px}
.mz .six a{text-decoration:none;color:var(--ink);display:grid;gap:4px}.mz .six img{width:100%;border-radius:6px;box-shadow:0 8px 18px -10px rgba(0,0,0,.4)}.mz .six b{font-size:13.5px;line-height:1.25}.mz .six span{font:700 13px "Space Mono",monospace;color:var(--accent)}
.mz .rows{display:grid;gap:8px}.mz .rowl{display:flex;align-items:center;gap:12px;border:1px solid var(--line);border-radius:10px;padding:12px 14px;text-decoration:none;color:var(--ink);background:var(--surface);min-height:56px}
.mz .rowl i{width:10px;height:10px;border-radius:50%;flex:none}.mz .rowl b{font-size:16px}.mz .rowl small{display:block;color:var(--muted);font-size:13.5px}.mz .rowl em{margin-left:auto;font-style:normal;color:var(--accent);font-size:20px}
.mz .grid5{display:grid;grid-template-columns:repeat(5,minmax(0,1fr));gap:12px}
.mz .it{border:1px solid var(--line);border-radius:12px;padding:8px;display:grid;gap:5px;background:var(--surface);align-content:start}
.mz .it img{width:100%;border-radius:5px}.mz .it small{font:700 10.5px "Space Mono",monospace;letter-spacing:.08em;color:var(--muted)}.mz .it b{font-size:13.5px;line-height:1.25;min-height:2.5em}
.mz .it .pr{display:flex;align-items:center;justify-content:space-between;gap:6px}.mz .it .pr span{font:700 14px "Space Mono",monospace}
.mz .add{white-space:nowrap;font:700 11.5px "Space Mono",monospace;letter-spacing:.06em;padding:7px 10px;min-height:34px}
.mz .add.in{background:transparent!important;color:var(--accent)!important;border:1.5px solid var(--accent)!important;box-shadow:none!important}
.mz .lrow{display:grid;grid-template-columns:40px minmax(0,1fr) auto auto auto;gap:12px;align-items:center;border-top:1px solid var(--line);padding:8px 0}
.mz .lrow img{width:40px;border-radius:3px}.mz .lrow b{font-size:14.5px}.mz .lrow small{display:block;color:var(--muted);font-size:12.5px}.mz .lrow .sh{font:700 11.5px "Space Mono",monospace;color:var(--muted);white-space:nowrap}.mz .lrow .p{font:700 14px "Space Mono",monospace}
.mz .cl{display:flex;align-items:center;gap:10px;font-size:14px;border-bottom:1px solid var(--line);padding:6px 0}.mz .cl img{width:30px;border-radius:3px}.mz .cl .p{margin-left:auto;font:700 13px "Space Mono",monospace}
.mz .k2{font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:8px;padding:9px 12px;min-height:40px}
.mz .k2.on{background:var(--accent);border-color:var(--accent);color:#fff}
@media(max-width:860px){.mz .door{display:grid!important;grid-template-columns:minmax(0,1fr)!important;grid-template-rows:none!important}.mz .door>*{grid-column:1!important;grid-row:auto!important}.mz .door .fan{height:130px}.mz .doors,.mz .steps,.mz .faq{grid-template-columns:1fr}.mz .decks{grid-template-columns:repeat(4,74%);overflow-x:auto}.mz .six{grid-template-columns:repeat(3,1fr)}.mz .grid5{grid-template-columns:repeat(2,1fr)}
 .mz .lrow{grid-template-columns:40px minmax(0,1fr) auto}.mz .lrow .sh{grid-column:2}.mz .lrow .p{grid-row:1;grid-column:3}.mz .lrow .add{grid-column:3}}
</style>'''
E='img/'; G='/goat/img/'
def fan(ids,base): return '<div class="fan">'+''.join('<img src="%s%d.webp" alt="">'%(base,i) for i in ids)+'</div>'
def write(name,title,annot,main,buybar=''):
    h=head.replace('{T}',title)+CSS
    html=h+'<div class="annot">'+annot+'</div>'+hub_header+'<main id="app" class="mz">'+main+'</main>'+buybar+body_tail
    d=os.path.join(OUT,'edison',name); os.makedirs(d,exist_ok=True); open(os.path.join(d,'index.html'),'w').write(html)
FAQ='''<section class="bpanel"><h2 class="bh" style="margin:0">Questions about buying</h2><div class="faq">
<div><b>Does Learn Retro sell cards?</b><p>No. We build the list and send it to TCGplayer, where real sellers fill your order. TCGplayer sets the final prices and shipping.</p></div>
<div><b>Where do the prices come from?</b><p>TCGplayer's price data, refreshed every day. The date is on every price we show.</p></div>
<div><b>Which printings do I get?</b><p>By default, each card's best-priced print. Pick Collector for the original print of every card.</p></div>
<div><b>How do I pay less for shipping?</b><p>After Add to Cart, tap Optimize my cart. TCGplayer moves your cards to fewer sellers.</p></div></div>
<p class="disc">Learn Retro may earn a small commission from TCGplayer when you buy through these links, at no extra cost to you.</p></section>'''
TIT='Buy Retro Yu-Gi-Oh! Decks and Cards: Goat and Edison | Learn Retro'
A='''<div class="pagehead"><div><h1>Buy retro <span style="white-space:nowrap">Yu-Gi-Oh!</span> decks and cards</h1><p class="blead">Your deck, in your hands. Pick any Goat or Edison deck, choose your build, and send the whole list to TCGplayer in one tap. Or fill the gaps with single cards.</p></div></div>
<div class="doors">
<a class="btier door" href="/edison/buy/">'''+fan([73580471,44508094,65192027,50321796,9748752],E)+'''<span class="bn">Edison decks</span><span class="bp"><span class="from">From $71</span><em>55 decks from April 2010</em></span><ul><li>Budget, Tournament or Collector</li><li>The whole deck's price before you buy</li></ul><span class="btn primary">Build &amp; buy an Edison deck</span></a>
<a class="btier door" style="--c:#1c8f47;--c2:#7bd39a" href="/goat/buy/">'''+fan([71413901,9596126,72989439,73915051,63519819],G)+'''<span class="bn">Goat decks</span><span class="bp"><span class="from">From $36</span><em>Every deck from April 2005</em></span><ul><li>Budget, Tournament or Collector</li><li>The whole deck's price before you buy</li></ul><span class="btn primary">Build &amp; buy a Goat deck</span></a>
<a class="btier door" style="--c:#f59e0b;--c2:#ffd56b" href="/buy/cards/">'''+fan([44095762,63519819,44508094,9596126,5318639],E).replace(E+'63519819',G+'63519819').replace(E+'9596126',G+'9596126')+'''<span class="bn">Card marketplace</span><span class="bp"><span class="from">Goat &amp; Edison</span><em>Staples and single cards</em></span><ul><li>Cards from both formats in one cart</li><li>Today's TCGplayer prices</li></ul><span class="btn primary">Shop single cards</span></a>
</div>
<section class="bpanel"><h2 class="bh" style="margin:0">How it works</h2><div class="steps">
<div><span class="num">1</span><b>Pick a deck or cards</b><p>Start from a prebuilt deck, one you saved in the Deck Builder, or single cards.</p></div>
<div><span class="num">2</span><b>Choose your build</b><p>Budget plays it for less, Tournament is Near Mint and ready to sleeve, Collector is the original prints.</p></div>
<div><span class="num">3</span><b>Send it to TCGplayer</b><p>Every card lands in your TCGplayer cart. Tap Optimize my cart to save on shipping, then check out.</p></div></div></section>
'''+FAQ+'<span class="mock">MOCK-UP · "FROM" = CHEAPEST DECK AT TOURNAMENT PRICES, 2026-12-01</span>'
write('mock-buy-a',TIT,'OPTION A: THREE DOORS · learnretro.com/buy/',A)
def deck(n,f,img,p): return '<a class="deck" href="#"><span class="art" style="background-image:url(%s)"></span><div><small>%s</small><b>%s</b><span>$%s</span></div></a>'%(img,f,n,p)
def six(img,n,p): return '<a href="#"><img src="%s" alt=""><b>%s</b><span>$%s</span></a>'%(img,n,p)
B='''<div class="pagehead"><div><h1>Buy retro <span style="white-space:nowrap">Yu-Gi-Oh!</span> decks and cards</h1><p class="blead">Every Goat and Edison deck and their staple cards, priced from TCGplayer and sent to your cart in one tap.</p></div></div>
<section class="bpanel"><div class="bfield"><label>Find a deck or card</label><div class="search"><input type="search" placeholder="Blackwing, Goat Control, Scapegoat..."><button class="btn primary">Search</button></div></div>
<div class="chips"><a class="k2" href="/edison/buy/">Edison decks</a><a class="k2" href="/goat/buy/">Goat decks</a><a class="k2" href="/buy/cards/">Single cards</a></div></section>
<section class="bpanel"><div class="bhead"><h2>Popular decks <span>Tournament build, whole deck</span></h2></div><div class="decks">'''+deck('Blackwing','EDISON',E+'2009101.webp','104.87')+deck('Junk Frog','EDISON',E+'63977008.webp','76.64')+deck('Goat Control','GOAT',G+'73915051.webp','45.84')+deck('Chaos Turbo','GOAT',G+'9596126.webp','37.84')+'''</div></section>
<section class="bpanel"><div class="bhead"><h2>Popular singles <span>Tournament price</span></h2></div><div class="six">'''+six(E+'44508094.webp','Stardust Dragon','0.78')+six(E+'73580471.webp','Black Rose Dragon','0.12')+six(E+'44095762.webp','Mirror Force','1.22')+six(G+'63519819.webp','Thousand-Eyes Restrict','3.61')+six(G+'9596126.webp','Chaos Sorcerer','0.34')+six(E+'9748752.webp','Caius the Shadow Monarch','8.09')+'''</div></section>
<section class="rows"><a class="rowl" href="/edison/buy/"><i style="background:#e8561c"></i><span><b>Edison decks</b><small>55 decks from April 2010, from $71</small></span><em>&rarr;</em></a>
<a class="rowl" href="/goat/buy/"><i style="background:#1c8f47"></i><span><b>Goat decks</b><small>Every deck from April 2005, from $36</small></span><em>&rarr;</em></a>
<a class="rowl" href="/buy/cards/"><i style="background:#f59e0b"></i><span><b>Card marketplace</b><small>Single cards from both formats in one cart</small></span><em>&rarr;</em></a></section>
'''+FAQ+'<span class="mock">MOCK-UP · TCGPLAYER TOURNAMENT PRICES, 2026-12-01</span>'
write('mock-buy-b',TIT,'OPTION B: SHOP FRONT · learnretro.com/buy/',B)
EC=[(44508094,'Stardust Dragon','0.78','SYNCHRO','100%',1),(5318639,'Mystical Space Typhoon','0.24','SPELL','98%',0),(73580471,'Black Rose Dragon','0.12','SYNCHRO','89%',1),(50321796,'Brionac, Dragon of the Ice Barrier','0.99','SYNCHRO','89%',0),(44095762,'Mirror Force','1.22','TRAP','78%',1),
    (70095154,'Cyber Dragon','0.20','MONSTER','76%',0),(41420027,'Solemn Judgment','1.16','TRAP','73%',0),(87910978,'Brain Control','0.30','SPELL','67%',0),(53582587,'Torrential Tribute','0.19','TRAP','65%',0),(29401950,'Bottomless Trap Hole','0.20','TRAP','65%',0)]
def addb(inc): return '<button class="btn primary add%s">%s</button>'%(' in' if inc else '','&#10003; In cart' if inc else '+ Add')
SUM='''<aside class="bpanel buysum"><h2>Your cart</h2>
<div class="cl"><img src="img/44508094.webp" alt=""><span>Stardust Dragon</span><span class="p">$0.78</span></div>
<div class="cl"><img src="img/73580471.webp" alt=""><span>Black Rose Dragon</span><span class="p">$0.12</span></div>
<div class="cl"><img src="img/44095762.webp" alt=""><span>Mirror Force</span><span class="p">$1.22</span></div>
<div class="bline"><span>Cards</span><b>3</b></div><div class="bline"><span>Build</span><b>Tournament</b></div><div class="bline"><span>Estimated total with shipping</span><b>$3.96</b></div>
<p class="bcapo"><em>Save on shipping</em>After Add to Cart, tap <b>Optimize my cart</b>. TCGplayer moves your cards to fewer sellers.</p>
<button type="button" class="btn primary bgo" style="display:flex;justify-content:center">1. Send to TCGplayer &#8599;</button>
<p class="note" style="margin:0;font-size:12.5px"><b>Estimate only.</b> TCGplayer prices from Dec 1, 2026.</p></aside>'''
BAR='<div class="buybar"><div><b>3 cards · $3.96</b><small>Tournament</small></div><button type="button" class="btn primary">1. Send to TCGplayer &#8599;</button></div>'
TIERS='''<div class="btiers"><button type="button" class="btier"><span class="bn">Budget</span><span class="bp"><em>Play it for less</em></span></button><button type="button" class="btier on"><span class="bn">Tournament</span><span class="bp"><em>Sleeve up and compete</em></span></button><button type="button" class="btier"><span class="bn">Collector</span><span class="bp"><em>The original prints</em></span></button></div>'''
MT='Buy Goat and Edison Yu-Gi-Oh! Singles and Staples | Learn Retro'
MA='''<div class="pagehead"><div><h1>Card marketplace</h1><p class="blead">Staples and single cards for Goat and Edison at today's TCGplayer prices. Add what you need, then send your cart to TCGplayer in one tap.</p></div></div>
<div class="buy"><div class="buymain">
<section class="bpanel"><div class="bfield"><label>Format</label><div class="chips"><span class="k2 on">Edison</span><span class="k2">Goat</span></div></div>
<div class="bfield"><label>Show</label><div class="chips"><span class="k2 on">Staples</span><span class="k2">Monsters</span><span class="k2">Spells</span><span class="k2">Traps</span><span class="k2">Extra Deck</span></div></div>
<div class="bfield"><label>Find a card</label><input type="search" placeholder="Search a card name"></div></section>
<h2 class="bh">Pick your build</h2>'''+TIERS+'''<section class="bpanel"><div class="bhead"><h2>Edison staples <span>most-played first</span></h2></div><div class="grid5">'''+''.join('<div class="it"><img src="img/%d.webp" alt=""><small>IN %s OF DECKS</small><b>%s</b><div class="pr"><span>$%s</span>%s</div></div>'%(i,sh,n,p,addb(inc)) for i,n,p,k,sh,inc in EC)+'''</div></section>
<span class="mock">MOCK-UP · "IN X% OF DECKS" = SHARE OF THE 55 EDISON DECKS THAT RUN THE CARD</span></div>'''+SUM+'</div>'
write('mock-market-a',MT,'MARKETPLACE OPTION A: CARD GRID · learnretro.com/buy/cards/',MA,BAR)
grp=[('Extra Deck',[c for c in EC if c[3]=='SYNCHRO']),('Monsters',[c for c in EC if c[3]=='MONSTER']),('Spells',[c for c in EC if c[3]=='SPELL']),('Traps',[c for c in EC if c[3]=='TRAP'])]
MB='''<div class="pagehead"><div><h1>Card marketplace</h1><p class="blead">Every Goat and Edison staple in one list, with how many decks run it and today's TCGplayer price.</p></div></div>
<div class="buy"><div class="buymain">
<section class="bpanel"><div class="chips"><span class="k2 on">Edison</span><span class="k2">Goat</span></div><div class="bfield"><label>Find a card</label><input type="search" placeholder="Search a card name"></div></section>
<h2 class="bh">Pick your build</h2>'''+TIERS+''.join('<section class="bpanel"><h3>%s</h3>'%g+''.join('<div class="lrow"><img src="img/%d.webp" alt=""><span><b>%s</b><small>%s</small></span><span class="sh">IN %s OF DECKS</span><span class="p">$%s</span>%s</div>'%(i,n,k.title(),sh,p,addb(inc)) for i,n,p,k,sh,inc in cs)+'</section>' for g,cs in grp)+'''
<span class="mock">MOCK-UP · "IN X% OF DECKS" = SHARE OF THE 55 EDISON DECKS THAT RUN THE CARD</span></div>'''+SUM+'</div>'
write('mock-market-b',MT,'MARKETPLACE OPTION B: STAPLES LIST · learnretro.com/buy/cards/',MB,BAR)
print('ok')
