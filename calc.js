// MarginKit free fee calculator. Core fee data verified 2026-12-02, extra platforms 2026-12-06, from official pages.
const PLATFORMS = {
  etsy:      {name:"Etsy (US seller)", pct:.065, fixed:0, proc:.03, procFixed:.25, listing:.20, ads:.15, core:1},
  gumroad:   {name:"Gumroad (direct sale)", pct:.10, fixed:.50, proc:.029, procFixed:.30, listing:0, ads:0, core:1},
  gumdisc:   {name:"Gumroad Discover", pct:.30, fixed:0, proc:0, procFixed:0, listing:0, ads:0, core:1},
  payhip:    {name:"Payhip Free + Stripe", pct:.05, fixed:0, proc:.029, procFixed:.30, listing:0, ads:0, core:1},
  payhipplus:{name:"Payhip Plus + Stripe", pct:.02, fixed:0, proc:.029, procFixed:.30, listing:0, ads:0, core:1},
  shopify:   {name:"Shopify Basic", pct:0, fixed:0, proc:.029, procFixed:.30, listing:0, ads:0, core:1},
  ebay:      {name:"eBay (most categories)", pct:.136, fixed:0, proc:0, procFixed:0, listing:0, ads:0, orderFee:[10,.30,.40]},
  mercari:   {name:"Mercari (US)", pct:.10, fixed:0, proc:0, procFixed:0, listing:0, ads:0},
  kofi:      {name:"Ko-fi Free + Stripe", pct:.05, fixed:0, proc:.029, procFixed:.30, listing:0, ads:0},
  stan:      {name:"Stan Store + Stripe", pct:0, fixed:0, proc:.029, procFixed:.30, listing:0, ads:0},
};
function fees(p, price, ship, qty, ad, extraPct){
  const gross = price*qty + ship;
  const orderFee = p.orderFee ? (gross <= p.orderFee[0] ? p.orderFee[1] : p.orderFee[2]) : 0;
  const platform = gross*p.pct + p.fixed + p.listing*qty + orderFee;
  const processing = gross*p.proc + p.procFixed;
  const ads = ad ? gross*p.ads : 0;
  const extra = gross*extraPct;
  const total = platform+processing+ads+extra;
  return {gross, platform, processing, ads, extra, total, keep: gross-total};
}
// Lowest price (one item, no shipping) that leaves `margin` of the price as profit after fees and cost.
function priceFor(p, cost, margin, extraPct){
  const rate = p.pct + p.proc + extraPct + margin;
  if (rate >= 1) return NaN;
  const fixedPart = p.fixed + p.procFixed + p.listing;
  let price = (cost + fixedPart + (p.orderFee ? p.orderFee[1] : 0)) / (1 - rate);
  if (p.orderFee && price > p.orderFee[0]) price = (cost + fixedPart + p.orderFee[2]) / (1 - rate);
  return price;
}
function money(v){ return (v<0?"-":"") + "$" + Math.abs(v).toFixed(2); }
function num(id){ const el=document.getElementById(id); const v = el?parseFloat(el.value):NaN; return isNaN(v)?0:v; }
function pick(only){ const all=document.getElementById("all");
  return Object.entries(PLATFORMS).filter(([k,p])=> only ? (k===only||(all&&all.checked)) : p.core); }
function run(){
  if (document.getElementById("pricing")) return runPricing();
  const price=num("price"), ship=num("ship"), qty=Math.max(1,num("qty")), cost=num("cost"), extra=num("extra")/100;
  const adBox=document.getElementById("ad"); const ad=adBox?adBox.checked:false;
  const rows=pick(document.body.dataset.platform)
    .map(([k,p])=>{const f=fees(p,price,ship,qty,ad,extra);return {k,p,f,profit:f.keep-cost*qty};})
    .sort((a,b)=>b.profit-a.profit);
  const box=document.getElementById("results"); box.innerHTML="";
  rows.forEach((r,i)=>{
    const keepPct=r.f.gross>0?Math.max(0,Math.min(100,r.f.keep/r.f.gross*100)):0;
    const el=document.createElement("div"); el.className="res"+(i===0&&rows.length>1?" best":"");
    el.innerHTML=`<div class="res-top"><span class="res-name">${r.p.name}${i===0&&rows.length>1?' <span class="badge">Most profit</span>':''}</span><span class="res-keep">${money(r.f.keep)}</span></div>
      <div class="bar" role="img" aria-label="${keepPct.toFixed(0)}% kept"><span style="width:${keepPct}%"></span></div>
      <div class="res-sub"><span>Fees ${money(r.f.total)} · ${r.f.gross?((r.f.total/r.f.gross)*100).toFixed(1):"0.0"}%</span><span class="${r.profit<0?'neg':''}">Profit ${money(r.profit)}</span></div>`;
    box.appendChild(el);
  });
  const bd=document.getElementById("breakdown");
  if(rows.length&&bd){const r=rows[0];bd.textContent=`${r.p.name}: platform ${money(r.f.platform)} · processing ${money(r.f.processing)}`+(r.f.ads?` · ads ${money(r.f.ads)}`:"")+(r.f.extra?` · FX/payout ${money(r.f.extra)}`:"");}
}
function runPricing(){
  const cost=num("cost"), margin=num("margin")/100, extra=num("extra")/100;
  const box=document.getElementById("results"); box.innerHTML="";
  Object.entries(PLATFORMS).map(([k,p])=>({p,price:priceFor(p,cost,margin,extra)}))
    .sort((a,b)=>(isNaN(a.price)?1e9:a.price)-(isNaN(b.price)?1e9:b.price))
    .forEach((r,i)=>{
      const el=document.createElement("div"); el.className="res"+(i===0?" best":"");
      const f=isNaN(r.price)?null:fees(r.p,r.price,0,1,false,extra);
      el.innerHTML=`<div class="res-top"><span class="res-name">${r.p.name}${i===0?' <span class="badge">Lowest price</span>':''}</span><span class="res-keep">${f?money(r.price):"n/a"}</span></div>
        <div class="res-sub"><span>${f?"Fees "+money(f.total):"Margin too high"}</span><span>${f?"Profit "+money(f.keep-cost):""}</span></div>`;
      box.appendChild(el);
    });
}
if(typeof document!=="undefined"){document.addEventListener("input",run);document.addEventListener("DOMContentLoaded",run);}
if(typeof module!=="undefined") module.exports={PLATFORMS,fees,priceFor};
