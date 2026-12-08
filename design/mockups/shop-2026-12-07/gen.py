# Shop page + store branding mock-ups on the real hub shell, web-design 2026-12-07.
import os, re
R='/Users/zackbalzer/Documents/Learn Retro'; OUT=os.path.dirname(os.path.abspath(__file__))
src=open(R+'/site-preview/buy/index.html').read()
a=src.index('<main id="app" class="mz">'); b=src.index('</main>')+7
head,tail=src[:a],src[b:]
head=head.replace('<script src="/preview-gate.js?v=3"></script>','')
# live-like chrome: drop the preview-only Buy menu, add Shop
i=head.index('<div class="lrdd"><button type="button" class="lrkey" aria-expanded="false" aria-controls="lrm-buy"'); j=head.index('<a class="lrkey lrkey-pri"',i)
head=head[:i]+'<a class="lrkey" href="/shop/" data-shop>Shop</a>\n  '+head[j:]
i=head.index('<div class="lrm-hd">Buy</div>'); j=head.index('<div class="lrm-hd">Community</div>',i)
head=head[:i]+'<a href="/shop/"><span><b>Shop</b><small>Learn Retro tees, hoodies and more</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a>'+head[j:]
i=tail.index('<nav class="lrf-col lrf-buy"'); j=tail.index('</nav>',i)+6
tail=tail[:i]+'<nav class="lrf-col" aria-label="Shop"><h2>Shop</h2><a href="/shop/" data-shop>Merch</a><a href="/shop/">Tees and hoodies</a><a href="/shop/">Bags and accessories</a></nav>'+tail[j:]
head=re.sub(r'<title>.*?</title>','<title>{T}</title>',head,flags=re.S)
CSS='''<style>
.annot{position:relative;z-index:60;background:#f59e0b;color:#140a04;font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-align:center;padding:8px 12px}
[data-shop].hl{outline:3px solid #f59e0b;outline-offset:3px;border-radius:6px}
.sz{--ink:#211a15;--muted:#6f6357}
.sz h1{margin:0 0 6px}
.sz .blead{max-width:760px;color:#d9cdbd}
.sz .store{background:#fffaf1;border:1px solid #e4d8c6;border-radius:14px;padding:18px;color:#211a15;margin-top:16px}
.sz .cats{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px}
.sz .k2{font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;border:1.5px solid #d9ccb9;background:#fff;color:#211a15;border-radius:8px;padding:9px 12px;min-height:44px;display:inline-flex;align-items:center}
.sz .k2.on{background:#e8561c;border-color:#e8561c;color:#fff}
.sz .grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.sz .p{display:grid;gap:6px;text-decoration:none;color:#211a15}
.sz .ph{aspect-ratio:1;border-radius:10px;background:#efe6d8;display:grid;place-items:center;position:relative;overflow:hidden}
.sz .ph svg{width:78%;height:78%}
.sz .ph img{position:absolute;width:30%;left:35%;top:36%}
.sz .ph.wide img{width:26%;left:37%;top:33%}
.sz .ph.lc img{width:14%;left:52%;top:30%}
.sz .p b{font-size:15px}.sz .p small{color:#6f6357;font:12px "Space Mono",monospace}
.sz .sfoot{display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap;margin-top:14px;color:#6f6357;font-size:13px}
.sz .hero2{display:grid;grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);gap:22px;align-items:center;background:#16110e;border-radius:16px;padding:26px;position:relative;overflow:hidden;color:#fbfaf7}
.sz .hero2::before{content:"";position:absolute;left:0;right:0;top:0;height:8px;background:linear-gradient(#ff5b1f 0 2px,transparent 2px 4px,#f59e0b 4px 6px,transparent 6px)}
.sz .hero2 h2{font:700 44px/1.02 "Space Grotesk",sans-serif;margin:0 0 10px;letter-spacing:-.01em}.sz .hero2 h2 em{font-style:normal;color:#ff5b1f}
.sz .hero2 p{margin:0 0 16px;color:#d9cdbd;line-height:1.5;max-width:460px}
.sz .hero2 .ph{background:#3a2c22;aspect-ratio:auto;height:360px}
.sz .hero2 .ph img{width:34%;left:33%;top:34%}
.sz .row2{display:flex;gap:10px;flex-wrap:wrap}
@media(max-width:860px){.sz .grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}.sz .hero2{grid-template-columns:1fr;padding:20px}.sz .hero2 h2{font-size:34px}.sz .hero2 .ph{aspect-ratio:4/3}.sz .store{padding:14px}.sz .cats{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:none}.sz .k2{flex:none}}
</style>'''
TEE='<svg viewBox="0 0 100 100"><path d="M34 12 18 18 6 34l12 8 6-6v54h52V36l6 6 12-8-12-16-16-6c-2 6-8 10-16 10s-14-4-16-10Z" fill="{c}"/></svg>'
LONG='<svg viewBox="0 0 100 100"><path d="M34 12 18 18 8 50l-2 30h11l5-28v38h56V52l5 28h11l-2-30-10-32-16-6c-2 6-8 10-16 10s-14-4-16-10Z" fill="{c}"/></svg>'
HOOD='<svg viewBox="0 0 100 100"><path d="M36 14c2-8 26-8 28 0l16 6 10 30-2 30h-11l-5-28v38H28V52l-5 28H12l-2-30 10-30Z" fill="{c}"/><path d="M38 14c2 10 22 10 24 0" stroke="#0004" stroke-width="2" fill="none"/></svg>'
BAG='<svg viewBox="0 0 100 100"><rect x="10" y="34" width="80" height="44" rx="12" fill="{c}"/><path d="M34 34c0-12 32-12 32 0" stroke="{c}" stroke-width="6" fill="none"/></svg>'
PACK='<svg viewBox="0 0 100 100"><rect x="22" y="20" width="56" height="70" rx="16" fill="{c}"/><path d="M38 20c0-10 24-10 24 0" stroke="{c}" stroke-width="5" fill="none"/></svg>'
BEANIE='<svg viewBox="0 0 100 100"><path d="M18 66c0-30 14-44 32-44s32 14 32 44Z" fill="{c}"/><rect x="14" y="62" width="72" height="18" rx="5" fill="{c}" stroke="#0003" stroke-width="2"/></svg>'
STICK='<svg viewBox="0 0 100 100"><rect x="16" y="16" width="68" height="68" rx="14" fill="{c}" stroke="#0002" stroke-width="2"/></svg>'
KEY='<svg viewBox="0 0 100 100"><circle cx="50" cy="56" r="28" fill="{c}"/><circle cx="50" cy="20" r="8" stroke="#8a7d6e" stroke-width="4" fill="none"/></svg>'
D,L='#1f1a17','#f4efe6'
SD,SL,WD,WL,IC='/img/lr-lockup-stacked-dark.png','/img/lr-lockup-stacked-light.png','/img/lr-lockup-horizontal-dark.png','/img/lr-lockup-horizontal-light.png','/img/logo-transparent-dark-1000.png'
PRODUCTS=[('Learn Retro Stacked Tee','Tees',TEE,D,SD,''),('Learn Retro Hoodie','Hoodies',HOOD,D,SD,''),('Learn Retro Crewneck','Hoodies',LONG,D,SD,''),('Learn Retro Tee, white','Tees',TEE,L,SL,''),
 ('Wide Logo Tee','Tees',TEE,D,WD,'wide'),('Quarter Zip','Hoodies',LONG,'#2b3340',WD,'lc'),('Soft Shell Jacket','Hoodies',LONG,'#262626',WD,'lc'),('Crewneck, white','Hoodies',LONG,L,SL,''),
 ('Duffel Bag','Bags',BAG,D,SD,''),('Backpack','Bags',PACK,D,IC,''),('Patch Beanie','Accessories',BEANIE,D,IC,''),('Rewind Keychain','Accessories',KEY,D,IC,''),
 ('Sticker, stacked','Stickers',STICK,'#fff',SL,''),('Sticker, wide','Stickers',STICK,'#fff',WL,'wide')]
def tile(p,big=False):
    n,cat,svg,c,img,cls=p
    return '<a class="p"><span class="ph %s">%s<img src="%s" alt=""></span><b>%s</b><small>%s</small></a>'%(cls,svg.replace('{c}',c),img,n,cat)
CATS='<div class="cats">'+''.join('<span class="k2%s">%s</span>'%(' on' if i==0 else '',x) for i,x in enumerate(['All','Tees','Hoodies','Bags','Accessories','Stickers']))+'</div>'
def store(items,label):
    return ('<section class="store">'+CATS+'<div class="grid">'+''.join(tile(p) for p in items)+'</div>'
            '<div class="sfoot"><span>'+label+'</span><span>Checkout, shipping and returns by Spreadshop</span></div></section>')
def page(name,title,annot,main,hl=False):
    d=os.path.join(OUT,name); os.makedirs(d,exist_ok=True)
    h=head.replace('{T}',title).replace('</head>',CSS+'</head>',1).replace('<header','<div class="annot">'+annot+'</div><header',1)
    t=tail
    if hl: h=h.replace('data-shop>','data-shop class="hl">'); t=t.replace('data-shop>','data-shop class="hl">')
    open(os.path.join(d,'index.html'),'w').write(h+'<main id="app" class="mz sz">'+main+'</main>'+t)
INTRO=('<div class="pagehead"><div><h1>Learn Retro shop</h1><p class="blead">Tees, hoodies, bags and stickers with the Learn Retro logo. '
       'Printed to order and shipped by Spreadshop, so you check out right here on the page.</p></div></div>')
A=INTRO+store(PRODUCTS,'14 products · the store below is Spreadshop\'s embed, in our colors')
page('shop-A','Learn Retro Shop: Retro Yu-Gi-Oh! Merch | Learn Retro','SHOP A: SHORT INTRO + THE FULL STORE · learnretro.com/shop/',A)
HERO=('<section class="hero2"><div><h2>Wear the <em>rewind.</em></h2><p>Learn Retro tees, hoodies, bags and stickers for retro Yu-Gi-Oh! players. Printed to order and shipped by Spreadshop.</p>'
      '<div class="row2"><span class="btn primary">Shop the hoodie</span><span class="btn">See everything</span></div></div>'
      '<span class="ph">'+HOOD.replace('{c}','#1a1411')+'<img src="'+SD+'" alt=""></span></section>')
B='<div class="pagehead"><div><h1>Learn Retro shop</h1></div></div>'+HERO+store(PRODUCTS,'14 products · store below is Spreadshop\'s embed, in our colors')
page('shop-B','Learn Retro Shop: Retro Yu-Gi-Oh! Merch | Learn Retro','SHOP B: FEATURED HOODIE BANNER, THEN THE STORE · learnretro.com/shop/',B)
page('shop-nav','Learn Retro Shop | Learn Retro','SHOP LINK: "SHOP" KEY IN THE HEADER (AND PHONE MENU) + SHOP COLUMN IN THE FOOTER',A,hl=True)
print('ok')
# Store branding: the standalone Spreadshop store in Rewind colors
BR='''<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Learn Retro Shop</title>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;600;700&family=Space+Mono:wght@700&display=swap">
<style>*{box-sizing:border-box}body{margin:0;background:#16110e;font-family:"Space Grotesk",sans-serif;color:#fbfaf7}
.annot{background:#f59e0b;color:#140a04;font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-align:center;padding:8px 12px}
.url{background:#2a201a;color:#bfb2a2;font:12px "Space Mono",monospace;padding:6px 14px;text-align:center}
.top{display:flex;align-items:center;justify-content:space-between;padding:14px max(20px,calc(50% - 600px));background:#120d0b}
.top img{height:30px}.top .r{display:flex;gap:18px;font:700 12px "Space Mono",monospace;letter-spacing:.08em;color:#d9cdbd}.top .cart{background:#e8561c;color:#fff;border-radius:8px;padding:8px 12px}
.stripes{height:8px;background:linear-gradient(#ff5b1f 0 2px,transparent 2px 4px,#f59e0b 4px 6px,transparent 6px)}
.ban{display:grid;grid-template-columns:1fr auto;align-items:center;gap:20px;padding:34px max(20px,calc(50% - 600px));background:radial-gradient(circle at 80% 30%,#3a2412,#16110e 60%)}
.ban h1{font:700 52px/1 "Space Grotesk";margin:0 0 10px}.ban h1 em{font-style:normal;color:#ff5b1f}.ban p{margin:0;color:#d9cdbd;max-width:520px;line-height:1.5}.ban img{width:300px}
.nav{display:flex;gap:8px;padding:16px max(20px,calc(50% - 600px));overflow-x:auto;background:#1c1512;border-bottom:1px solid #3a2c22}
.nav span{flex:none;font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;border:1.5px solid #4a3c31;border-radius:8px;padding:10px 12px;color:#fbfaf7}.nav span.on{background:#e8561c;border-color:#e8561c}
.wrap{padding:20px max(20px,calc(50% - 600px));background:#fffaf1;color:#211a15}
.grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:14px}
.p{display:grid;gap:4px}.ph{aspect-ratio:1;border-radius:10px;background:#efe6d8;display:grid;place-items:center;position:relative;overflow:hidden}.ph svg{width:78%;height:78%}.ph img{position:absolute;width:30%;left:35%;top:36%}.ph.wide img{width:26%;left:37%;top:33%}.ph.lc img{width:14%;left:52%;top:30%}
.p b{font-size:15px}.p small{font:12px "Space Mono",monospace;color:#6f6357}.p .btn{justify-self:start;margin-top:4px;background:#e8561c;color:#fff;font:700 12px "Space Mono",monospace;letter-spacing:.06em;border-radius:8px;padding:8px 12px}
.foot{padding:18px max(20px,calc(50% - 600px));background:#120d0b;color:#9c8f80;font-size:13px}
.keys{display:grid;grid-template-columns:repeat(5,auto);gap:10px 18px;justify-content:start;padding:16px max(20px,calc(50% - 600px));background:#2a201a;font:12px "Space Mono",monospace;color:#d9cdbd}.keys i{display:inline-block;width:14px;height:14px;border-radius:3px;vertical-align:-2px;margin-right:6px;border:1px solid #0005}
@media(max-width:700px){.ban{grid-template-columns:1fr;padding:24px 20px}.ban h1{font-size:38px}.ban img{width:200px}.grid{grid-template-columns:repeat(2,minmax(0,1fr))}.top .r .t{display:none}.keys{grid-template-columns:1fr 1fr}}
</style></head><body><div class="annot">STORE BRANDING: OUR SPREADSHOP STORE IN REWIND COLORS · learn-retro.myspreadshop.com</div>
<div class="keys"><span><i style="background:#16110e"></i>Background #16110e</span><span><i style="background:#e8561c"></i>Buttons #e8561c</span><span><i style="background:#f59e0b"></i>Stripes #f59e0b</span><span><i style="background:#fffaf1"></i>Product area #fffaf1</span><span>Font: Space Grotesk</span></div>
<div class="top"><img src="/img/lr-lockup-horizontal-dark.png" alt="Learn Retro"><div class="r"><span class="t">LEARNRETRO.COM</span><span class="t">HELP</span><span class="cart">CART 0</span></div></div><div class="stripes"></div>
<div class="ban"><div><h1>Wear the <em>rewind.</em></h1><p>Official Learn Retro merch for retro Yu-Gi-Oh! players. Printed to order.</p></div><img src="/img/lr-lockup-stacked-dark.png" alt=""></div>
<div class="nav"><span class="on">All</span><span>Tees</span><span>Hoodies</span><span>Bags</span><span>Accessories</span><span>Stickers</span></div>
<div class="wrap"><div class="grid">{TILES}</div></div><div class="foot">Learn Retro · learnretro.com · Checkout, shipping and returns by Spreadshop</div></body></html>'''
tiles=''.join('<div class="p"><span class="ph %s">%s<img src="%s" alt=""></span><b>%s</b><small>%s</small></div>'%(cls,svg.replace('{c}',c),img,n,cat) for n,cat,svg,c,img,cls in PRODUCTS[:8])
os.makedirs(os.path.join(OUT,'store-brand'),exist_ok=True)
open(os.path.join(OUT,'store-brand','index.html'),'w').write(BR.replace('{TILES}',tiles))
print('brand ok')
