// MarginKit free fee calculator. Fee data verified 2026-12-02 from official pages.
const PLATFORMS = {
  etsy:      {name:"Etsy (US seller)", pct:.065, fixed:0, proc:.03, procFixed:.25, listing:.20, ads:.15},
  gumroad:   {name:"Gumroad (direct sale)", pct:.10, fixed:.50, proc:.029, procFixed:.30, listing:0, ads:0},
  gumdisc:   {name:"Gumroad Discover", pct:.30, fixed:0, proc:0, procFixed:0, listing:0, ads:0},
  payhip:    {name:"Payhip Free + Stripe", pct:.05, fixed:0, proc:.029, procFixed:.30, listing:0, ads:0},
  payhipplus:{name:"Payhip Plus + Stripe", pct:.02, fixed:0, proc:.029, procFixed:.30, listing:0, ads:0},
  shopify:   {name:"Shopify Basic", pct:0, fixed:0, proc:.029, procFixed:.30, listing:0, ads:0},
};
function fees(p, price, ship, qty, ad, extraPct){
  const gross = price*qty + ship;
  const platform = gross*p.pct + p.fixed + p.listing*qty;
  const processing = gross*p.proc + p.procFixed;
  const ads = ad ? gross*p.ads : 0;
  const extra = gross*extraPct;
  const total = platform+processing+ads+extra;
  return {gross, platform, processing, ads, extra, total, keep: gross-total};
}
function money(v){ return (v<0?"-":"") + "$" + Math.abs(v).toFixed(2); }
function num(id){ const v = parseFloat(document.getElementById(id).value); return isNaN(v)?0:v; }
function run(){
  const price=num("price"), ship=num("ship"), qty=Math.max(1,num("qty")), cost=num("cost"), extra=num("extra")/100;
  const ad=document.getElementById("ad").checked;
  const only=document.body.dataset.platform; const all=document.getElementById("all");
  const rows=Object.entries(PLATFORMS).filter(([k])=>!only||k===only||(all&&all.checked))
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
if(typeof document!=="undefined"){document.addEventListener("input",run);document.addEventListener("DOMContentLoaded",run);}
if(typeof module!=="undefined") module.exports={PLATFORMS,fees};
