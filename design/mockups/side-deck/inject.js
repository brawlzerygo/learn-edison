(()=>{
const v=window.VARIANT,d=DECKS.find(x=>x.name==='Blackwing'),side=d.side.map(i=>BYID.get(i)).filter(Boolean);
const uniq=side.filter((r,i,s)=>s.findIndex(x=>x.id===r.id)===i);
const cost=side.reduce((s,r)=>s+(buyPrice(r.id,BUY.tier)||0),0);
const st=document.createElement('style');st.textContent=`
.sda{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:12px;align-items:center;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
.sdfan{display:flex}.sdfan .artcrop{width:36px;height:36px;border-radius:8px;border:2px solid var(--surface);margin-left:-14px;box-shadow:0 1px 3px rgba(0,0,0,.25)}.sdfan .artcrop:first-child{margin-left:0}
.sda b,.sdb b{display:block;font-size:15px}.sda small,.sdb small{color:var(--muted);font-size:13px}
.sdadd{border:0;border-radius:999px;background:var(--accent,#c2410c);color:#fff;font-weight:700;padding:9px 14px;min-height:40px;white-space:nowrap;font:inherit;font-weight:700}
.sdb{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:10px 12px;border:1px solid var(--line);border-radius:12px;background:var(--bg)}
.sw{width:50px;height:30px;border-radius:999px;background:#cfc8c0;position:relative;flex:none}.sw::after{content:'';position:absolute;left:3px;top:3px;width:24px;height:24px;border-radius:50%;background:#fff;box-shadow:0 1px 3px rgba(0,0,0,.3)}
.sdc{margin-top:12px;border:2px dashed var(--line);border-radius:12px;padding:12px;display:grid;gap:10px;background:var(--bg)}
.sdc .hd{display:flex;justify-content:space-between;align-items:baseline;gap:10px}.sdc h3{margin:0}.sdc .hd small{color:var(--muted)}
.sdstrip{display:flex;gap:6px;overflow-x:auto;padding-bottom:2px}.sdstrip .artcrop{width:44px;height:44px;flex:none;border-radius:8px;position:relative}
.sdstrip .artcrop i{position:absolute;right:2px;bottom:2px;background:rgba(0,0,0,.7);color:#fff;font:700 11px/1 var(--mono,monospace);padding:2px 4px;border-radius:4px;font-style:normal}
.sdc .sdadd{justify-self:start}`;document.head.appendChild(st);
const art=r=>`<span class="artcrop"><img src="${artURL(r)}" alt=""></span>`;
const note=document.querySelector('#buyside')&&document.querySelector('#buyside').closest('p');
if(v==='a'){note.outerHTML=`<div class="sda" style="grid-column:1/-1"><span class="sdfan">${uniq.slice(0,3).map(art).join('')}</span><span><b>Side Deck</b><small>${side.length} cards · +${money(cost)}</small></span><button class="sdadd">+ Add</button></div>`}
if(v==='b'){note.outerHTML=`<label class="sdb" style="grid-column:1/-1"><span><b>Include the Side Deck</b><small>${side.length} more cards · +${money(cost)}</small></span><span class="sw"></span></label>`}
if(v==='c'){note.remove();const cnt=new Map;side.forEach(r=>cnt.set(r.id,(cnt.get(r.id)||0)+1));
  const panel=[...document.querySelectorAll('.buymain .bpanel')].pop();panel.insertAdjacentHTML('beforeend',`<div class="sdc"><div class="hd"><h3>Side Deck (${side.length})</h3><small>not in your deck yet</small></div>
  <div class="sdstrip">${uniq.map(r=>`<span class="artcrop"><img src="${artURL(r)}" alt="">${cnt.get(r.id)>1?`<i>×${cnt.get(r.id)}</i>`:''}</span>`).join('')}</div>
  <small style="color:var(--muted)">Blackwing's answers for games 2 and 3.</small><button class="sdadd">+ Add all ${side.length} · ${money(cost)}</button></div>`)}
if(v==='after'){document.getElementById('buyside').click()}
})();
;(()=>{const v=window.VARIANT;if(!v.startsWith('sum-'))return;
const S=document.querySelector('.buysum'),steps=S.querySelector('.bsteps'),tip=steps.nextElementSibling,date=tip.nextElementSibling,go=S.querySelector('#buygo'),opt=S.querySelector('.bopt');
const st=document.createElement('style');st.textContent=`
.sp{display:flex;gap:6px;flex-wrap:wrap}.sp span{display:inline-flex;align-items:center;gap:6px;padding:6px 10px;border-radius:999px;background:var(--bg);border:1px solid var(--line);font-size:13px;font-weight:600}
.sp b{display:inline-grid;place-items:center;width:20px;height:20px;border-radius:50%;background:var(--accent,#c2410c);color:#fff;font-size:12px}
.cap{margin:-6px 0 0;font-size:12.5px;color:var(--muted);text-align:center}
.hw{border:1px solid var(--line);border-radius:10px;padding:8px 12px;font-size:13.5px}.hw summary{font-weight:700;cursor:pointer}.hw ol{margin:8px 0 0;padding-left:20px;display:grid;gap:4px}`;document.head.appendChild(st);
if(v==='sum-b'){steps.outerHTML=`<div class="sp"><span><b>1</b>Send, then Add to Cart</span><span><b>2</b>Optimize</span></div>`;tip.textContent='Condition boxes on TCGplayer apply to every card. Near Mint is the usual tournament pick.'}
if(v==='sum-c'){steps.remove();tip.remove();go.textContent='1. Send to TCGplayer ↗';go.insertAdjacentHTML('afterend','<p class="cap">Tick the conditions you want, then Add to Cart.</p>');opt.textContent='2. Optimize my cart ↗';opt.insertAdjacentHTML('afterend','<p class="cap">Fewer sellers, less shipping.</p>')}
if(v==='sum-d'){steps.outerHTML=`<details class="hw"><summary>How it works</summary><ol><li>Send to TCGplayer. Tick the conditions you want, then tap Add to Cart.</li><li>Tap Optimize my cart to cut shipping.</li></ol></details>`;tip.remove()}
})();
;(()=>{const v=window.VARIANT;if(!/^opt-/.test(v))return;
const S=document.querySelector('.buysum'),note=S.querySelector('.bcapo'),go=S.querySelector('#buygo'),cap=S.querySelector('.bcapgo'),opt=S.querySelector('.bopt');
const st=document.createElement('style');st.textContent=`
.ob{margin:0;padding:10px 12px;border-radius:10px;background:#fff1e8;border:1px solid #f4c3a4;font-size:13px}.ob em{display:block;font-style:normal;font-weight:800;color:var(--accent,#c2410c);font-size:11px;letter-spacing:.08em;text-transform:uppercase;margin-bottom:2px}
.os{display:grid;gap:8px}.os div{display:grid;grid-template-columns:26px 1fr;gap:8px;align-items:start;font-size:13px}.os b.n{display:grid;place-items:center;width:24px;height:24px;border-radius:50%;background:var(--accent,#c2410c);color:#fff;font-size:12px}
.os small{display:block;color:var(--muted);font-size:12.5px}.pair{display:grid;grid-template-columns:1fr 1fr;gap:8px}.pair .btn{min-height:48px;font-size:13px;padding:8px}
.oc{border:1px solid var(--line);border-radius:12px;overflow:hidden;display:grid}.oc .row{padding:10px 12px;display:grid;gap:6px}.oc .row+.row{border-top:1px dashed var(--line)}.oc .row p{margin:0;font-size:12.5px;color:var(--muted);text-align:center}.oc .row p.hi{color:var(--ink);font-weight:600}`;document.head.appendChild(st);
if(v==='opt-b'){note.outerHTML=`<p class="ob"><em>Save on shipping</em>After Add to Cart, tap <b>Optimize my cart</b>. TCGplayer moves your cards to fewer sellers.</p>`}
if(v==='opt-c'){note.outerHTML=`<div class="os"><div><b class="n">1</b><span><b>Send to TCGplayer</b><small>Tick the conditions you want, then tap Add to Cart.</small></span></div><div><b class="n">2</b><span><b>Optimize my cart</b><small>TCGplayer moves your cards to fewer sellers, so you pay less shipping.</small></span></div></div>`;cap.remove();
  go.textContent='1. Send ↗';opt.textContent='2. Optimize ↗';const w=document.createElement('div');w.className='pair';go.before(w);w.append(go,opt)}
if(v==='opt-d'){note.remove();cap.remove();const w=document.createElement('div');w.className='oc';go.before(w);
  const r1=document.createElement('div');r1.className='row';r1.innerHTML='<p class="hi">Optimize after you add to cart: TCGplayer moves your cards to fewer sellers, so you pay less shipping.</p>';
  const r2=document.createElement('div');r2.className='row';r2.append(go);r2.insertAdjacentHTML('beforeend','<p>Tick the conditions you want, then tap Add to Cart.</p>');
  const r3=document.createElement('div');r3.className='row';r3.append(opt);w.append(r1,r2,r3)}
})();
