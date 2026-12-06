# Locals and Partners mock-ups on the real hub shell (site-preview/buy/), web-design 2026-12-06.
import os, re
R='/Users/zackbalzer/Documents/Learn Retro'; OUT=os.path.dirname(os.path.abspath(__file__))
src=open(R+'/site-preview/buy/index.html').read()
a=src.index('<main id="app" class="mz">'); b=src.index('</main>')+7
head,tail=src[:a],src[b:]
# Community menu gets Locals and Partners
item=lambda h,t,s:'<a href="%s"><span><b>%s</b><small>%s</small></span><span class="lrm-ar" aria-hidden="true">&rarr;</span></a>'%(h,t,s)
head=head.replace('<div class="lrm-hd">Follow Learn Retro</div>', item('/locals/','Locals','Find a retro scene near you')+item('/partners/','Partners','Work with Learn Retro')+'<div class="lrm-hd">Follow Learn Retro</div>',1)
head=re.sub(r'<title>.*?</title>','<title>{T}</title>',head,flags=re.S)
CSS='''<style>
.annot{position:relative;z-index:60;background:#f59e0b;color:#140a04;font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-align:center;padding:8px 12px}
.cz h1{margin:0 0 6px}.cz .bpanel,.cz .empty,.cz .way{--ink:#211a15;--muted:#6f6357;color:#211a15}.cz .bpanel h2,.cz .bpanel .bh,.cz .empty b,.cz .way b,.cz .bhead h2{color:#211a15}.cz .bfield label{color:#6f6357}.cz select,.cz input,.cz textarea{color:#211a15}.cz input::placeholder,.cz textarea::placeholder{color:#8f8376}.cz .soc a{color:#211a15;background:#fffaf1}.cz .k2{color:#211a15}.cz .k2.on{color:#fff}.cz .st{color:#6f6357}.cz .blead{max-width:760px}
.cz .k2{font:700 12px "Space Mono",monospace;letter-spacing:.08em;text-transform:uppercase;border:1.5px solid var(--line);background:var(--surface);color:var(--ink);border-radius:8px;padding:9px 12px;min-height:44px;display:inline-flex;align-items:center}
.cz .k2.on{background:#e8561c;border-color:#e8561c;color:#fff}
.cz .srch{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr) auto;gap:10px;align-items:end}
.cz .srch .or{font:700 11px "Space Mono",monospace;color:var(--muted);align-self:center;display:none}
.cz select,.cz input,.cz textarea{width:100%;font:16px "Space Grotesk",sans-serif;min-height:44px;border:1.5px solid var(--line);border-radius:8px;background:#fffaf1;padding:9px 12px;color:var(--ink)}
.cz textarea{min-height:110px;resize:vertical}
.cz .two{display:grid;grid-template-columns:minmax(0,1.5fr) minmax(0,1fr);gap:16px;align-items:start}
.cz .empty{border:1.5px solid var(--line);border-radius:12px;background:#fffaf1;padding:26px 22px;text-align:center;display:grid;gap:8px;justify-items:center}
.cz .empty .ic{width:52px;height:52px;border-radius:50%;background:#2a201a;color:#ff7a3d;display:grid;place-items:center}
.cz .empty .ic svg{width:26px;height:26px}.cz .empty b{font-size:18px}.cz .empty p{margin:0;color:var(--muted);max-width:420px;line-height:1.5}
.cz .fgrid{display:grid;grid-template-columns:1fr 1fr;gap:10px 12px}.cz .fgrid .full{grid-column:1/-1}
.cz .chips{display:flex;gap:8px;flex-wrap:wrap}
.cz .note{color:var(--muted);font-size:13px;margin:0}
.cz .states{display:grid;grid-template-columns:repeat(10,minmax(0,1fr));gap:6px}
.cz .st{font:700 12px "Space Mono",monospace;text-align:center;border:1px solid var(--line);border-radius:7px;padding:8px 0;color:var(--muted);background:#fffaf1}
.cz .steps3{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:16px}
.cz .steps3 div{display:grid;grid-template-columns:auto 1fr;column-gap:10px;align-content:start}.cz .steps3 .n{font:700 12px "Space Mono",monospace;color:#fff;background:var(--accent);border-radius:5px;padding:3px 8px;align-self:center}
.cz .steps3 b{font-size:16px;align-self:center}.cz .steps3 p{grid-column:2;margin:3px 0 0;color:var(--muted);font-size:14.5px;line-height:1.5}
.cz .pc{display:grid;gap:14px;max-width:760px}
.cz .mail{display:flex;align-items:center;gap:12px;flex-wrap:wrap}
.cz .mail .btn{min-height:48px}
.cz .soc{display:flex;gap:10px;flex-wrap:wrap}.cz .soc a{font:700 12px "Space Mono",monospace;letter-spacing:.06em;text-decoration:none;color:var(--ink);border:1.5px solid var(--line);border-radius:8px;padding:10px 12px;min-height:44px;display:inline-flex;align-items:center;background:var(--surface)}
.cz .ways{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px}
.cz .way{border:1px solid var(--line);border-radius:12px;background:var(--surface);padding:16px;display:grid;gap:6px;position:relative;overflow:hidden}
.cz .way::before{content:"";position:absolute;left:0;right:0;top:0;height:6px;background:linear-gradient(#ff5b1f 0 2px,transparent 2px 4px,#f59e0b 4px 6px)}
.cz .way b{font-size:17px;margin-top:4px}.cz .way p{margin:0;color:var(--muted);font-size:14.5px;line-height:1.5}
.cz>section,.cz>.two,.cz>.ways{margin-top:16px}
@media(max-width:860px){.cz .srch{grid-template-columns:1fr}.cz .two,.cz .steps3,.cz .ways,.cz .fgrid{grid-template-columns:1fr}.cz .states{grid-template-columns:repeat(5,minmax(0,1fr))}}
</style>'''
PIN='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg>'
STATES=['Alabama','Alaska','Arizona','Arkansas','California','Colorado','Connecticut','Delaware','Florida','Georgia','Hawaii','Idaho','Illinois','Indiana','Iowa','Kansas','Kentucky','Louisiana','Maine','Maryland','Massachusetts','Michigan','Minnesota','Mississippi','Missouri','Montana','Nebraska','Nevada','New Hampshire','New Jersey','New Mexico','New York','North Carolina','North Dakota','Ohio','Oklahoma','Oregon','Pennsylvania','Rhode Island','South Carolina','South Dakota','Tennessee','Texas','Utah','Vermont','Virginia','Washington','West Virginia','Wisconsin','Wyoming']
AB='AL AK AZ AR CA CO CT DE FL GA HI ID IL IN IA KS KY LA ME MD MA MI MN MS MO MT NE NV NH NJ NM NY NC ND OH OK OR PA RI SC SD TN TX UT VT VA WA WV WI WY'.split()
def page(name,title,annot,main):
    d=os.path.join(OUT,name); os.makedirs(d,exist_ok=True)
    h=head.replace('{T}',title).replace('</head>',CSS+'</head>',1).replace('<header','<div class="annot">'+annot+'</div><header',1)
    open(os.path.join(d,'index.html'),'w').write(h+'<main id="app" class="mz cz">'+main+'</main>'+tail)
SEARCH=('<div class="srch"><div class="bfield"><label>State</label><select><option>Illinois</option></select></div>'
        '<div class="bfield"><label>Or zip code</label><input value="60601" inputmode="numeric"></div><span class="btn primary" style="min-height:44px;display:inline-flex;align-items:center;justify-content:center">Find locals</span></div>')
EMPTY=('<div class="empty"><span class="ic">'+PIN+'</span><b>No retro locals listed near 60601 yet</b>'
       '<p>We\'re just getting started. Know a shop near you that runs Goat, Edison or other retro events? Add it and help players find it.</p>'
       '<span class="btn primary">Submit a local</span></div>')
FORM=('<section class="bpanel"><h2 class="bh" style="margin:0">List your local</h2><p class="note">Run a store or a playgroup with a retro scene? Tell us about it and we\'ll add it to the list.</p>'
      '<div class="fgrid"><div class="bfield full"><label>Store or group name</label><input placeholder="Store name"></div>'
      '<div class="bfield full"><label>Website or social page</label><input placeholder="https://"></div>'
      '<div class="bfield"><label>City</label><input></div><div class="bfield"><label>State and zip</label><input placeholder="IL 60601"></div>'
      '<div class="bfield full"><label>Formats you run</label><div class="chips"><span class="k2 on">Goat</span><span class="k2 on">Edison</span><span class="k2">Other retro</span></div></div>'
      '<div class="bfield full"><label>When you play</label><input placeholder="Example: Thursdays at 6 pm"></div>'
      '<div class="bfield full"><label>Your email</label><input placeholder="So we can confirm the listing"></div></div>'
      '<span class="btn primary" style="justify-content:center;display:flex">Send for review</span><p class="note">We check every listing before it goes up.</p></section>')
INTRO=('<div class="pagehead"><div><h1>Retro locals</h1><p class="blead">Find a local game store or playgroup with a retro Yu-Gi-Oh! scene. Search by state or zip code to see who plays Goat, Edison and other retro formats near you.</p></div></div>')
A=INTRO+'<div class="two"><div style="display:grid;gap:16px"><section class="bpanel">'+SEARCH+'</section>'+EMPTY+'</div>'+FORM+'</div>'
page('locals-A','Retro Yu-Gi-Oh! Locals Near You | Learn Retro','LOCALS A: SEARCH + FORM SIDE BY SIDE · learnretro.com/locals/',A)
STEPS=('<section class="bpanel"><h2 class="bh" style="margin:0">How it works</h2><div class="steps3">'
       '<div><span class="n">1</span><b>Search</b><p>Pick your state or type your zip code.</p></div>'
       '<div><span class="n">2</span><b>Find a scene</b><p>See stores and groups near you that run retro events, and when they play.</p></div>'
       '<div><span class="n">3</span><b>Get listed</b><p>Run a retro night? Submit your store, and we\'ll add it after a quick check.</p></div></div></section>')
GRID='<section class="bpanel"><div class="bhead"><h2>Browse by state <span>0 locals listed so far</span></h2></div><div class="states">'+''.join('<span class="st">%s</span>'%x for x in AB)+'</div></section>'
B=INTRO+'<section class="bpanel">'+SEARCH+'</section>'+EMPTY.replace('<div class="empty">','<div class="empty" style="margin-top:16px">')+GRID+STEPS+FORM
page('locals-B','Retro Yu-Gi-Oh! Locals Near You | Learn Retro','LOCALS B: SEARCH, STATE GRID, HOW IT WORKS, FORM BELOW · learnretro.com/locals/',B)
SOC=('<div class="soc"><a href="#">YouTube</a><a href="#">Instagram</a><a href="#">TikTok</a><a href="#">Facebook</a><a href="#">X</a><a href="#">Discord</a></div>')
PI=('<div class="pagehead"><div><h1>Partner with Learn Retro</h1><p class="blead">Interested in working together? We\'re open to partnerships with stores, creators, events and brands in the retro Yu-Gi-Oh! community. Reach out and tell us what you have in mind.</p></div></div>')
PA=PI+('<section class="bpanel pc"><h2 class="bh" style="margin:0">Get in touch</h2><div class="mail"><span class="btn primary">Email zack@learnretro.com</span><span class="note">We reply to every message.</span></div>'
       '<div class="bfield"><label>Or find us on</label>'+SOC+'</div></section>')
page('partners-A','Partner with Learn Retro | Learn Retro','PARTNERS A: SHORT PITCH + EMAIL + SOCIALS · learnretro.com/partners/',PA)
WAYS=('<div class="ways"><div class="way"><b>Stores and locals</b><p>Get your retro nights in front of players looking for a place to play.</p></div>'
      '<div class="way"><b>Creators</b><p>Videos, decks and guides. Let\'s team up on content for retro players.</p></div>'
      '<div class="way"><b>Events and brands</b><p>Tournaments, sponsorships and products for the retro scene.</p></div></div>')
PFORM=('<section class="bpanel"><h2 class="bh" style="margin:0">Send us a message</h2><div class="fgrid"><div class="bfield"><label>Your name</label><input></div><div class="bfield"><label>Email</label><input></div>'
       '<div class="bfield full"><label>What would you like to do together?</label><textarea></textarea></div></div><span class="btn primary" style="justify-content:center;display:flex">Send</span>'
       '<p class="note">Or email zack@learnretro.com directly.</p></section>')
PB=PI+WAYS+'<div class="two">'+PFORM+'<section class="bpanel"><h2 class="bh" style="margin:0">Find us</h2>'+SOC+'</section></div>'
page('partners-B','Partner with Learn Retro | Learn Retro','PARTNERS B: WAYS TO PARTNER + CONTACT FORM · learnretro.com/partners/',PB)
print('ok')
