
function renderHome() {
  const recent = WARDROBE.slice(0,3);
  return `
  ${sbar()}
  <div class="screen-inner" style="background:${S.grey50}">
    <div style="background:linear-gradient(135deg,${S.sage600} 0%,${S.sage900} 100%);padding:18px 20px 28px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:18px">
        <div><div style="font-size:13px;color:${S.sage50}cc;margin-bottom:3px">Good morning,</div><div style="font-size:21px;font-weight:700;color:#fff">Aleena ✦</div></div>
        <div style="background:rgba(255,255,255,0.18);border-radius:12px;padding:5px 11px;font-size:13px;color:#fff">☀ 28°C</div>
      </div>
      <div style="background:rgba(255,255,255,0.12);border-radius:14px;padding:13px 15px">
        <div style="font-size:12px;color:${S.sage50}cc;margin-bottom:7px">Today's AI suggestion</div>
        <div style="font-size:14px;font-weight:600;color:#fff;margin-bottom:7px">Try your Blue Oxford + Black Chinos</div>
        <div style="display:flex;gap:6px;flex-wrap:wrap">${["Hot weather ✓","Cotton · breathable","Classic combo"].map(t=>`<div style="background:rgba(255,255,255,0.15);border-radius:20px;padding:3px 8px;font-size:11px;color:#fff">${t}</div>`).join("")}</div>
      </div>
    </div>
    <div style="padding:14px 14px 0">
      <div style="display:grid;grid-template-columns:1fr 1fr 1fr;gap:8px;margin-bottom:18px">
        ${[{n:WARDROBE.length,l:"Items"},{n:WARDROBE.filter(i=>i.worn<2).length,l:"Unworn"},{n:"Rs "+(Math.round(WARDROBE.reduce((a,i)=>a+cpw(i),0)/WARDROBE.length)),l:"Avg CPW"}].map(s=>`<div style="background:#fff;border-radius:14px;padding:11px 8px;border:0.5px solid ${S.grey100};text-align:center"><div style="font-size:17px;font-weight:700;color:${S.dark}">${s.n}</div><div style="font-size:10px;color:${S.grey400}">${s.l}</div></div>`).join("")}
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px">
        <button onclick="go('outfit')" style="background:${S.sage600};border:none;border-radius:16px;padding:13px 14px;cursor:pointer;text-align:left"><div style="font-size:20px;margin-bottom:3px">✦</div><div style="font-size:13px;font-weight:600;color:#fff">Pick today's outfit</div><div style="font-size:11px;color:${S.sage50}cc">Swipe to decide</div></button>
        <button onclick="go('additem')" style="background:${S.cream50};border:0.5px solid ${S.grey100};border-radius:16px;padding:13px 14px;cursor:pointer;text-align:left"><div style="font-size:20px;margin-bottom:3px">📷</div><div style="font-size:13px;font-weight:600;color:${S.dark}">Add new item</div><div style="font-size:11px;color:${S.grey400}">Photo + AI tagging</div></button>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px">
        <div style="font-size:15px;font-weight:700;color:${S.dark}">Recently worn</div>
        <button onclick="go('wardrobe')" style="background:none;border:none;color:${S.sage600};font-size:12px;cursor:pointer;font-family:inherit;font-weight:500">See all</button>
      </div>
      ${recent.map(item=>`<div onclick="(state.detailItem=WARDROBE.find(w=>w.id===${item.id}),go('detail'))" style="display:flex;align-items:center;gap:11px;background:#fff;border-radius:14px;padding:9px 13px;margin-bottom:7px;border:0.5px solid ${S.grey100};cursor:pointer">
        <div style="width:44px;height:44px;background:${item.bg};border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0">${item.emoji}</div>
        <div style="flex:1"><div style="font-size:13px;font-weight:600;color:${S.dark}">${item.name}</div><div style="font-size:11px;color:${S.grey400}">${item.tags.slice(0,2).join(" · ")}</div></div>
        <div style="text-align:right"><div style="font-size:12px;font-weight:600;color:${S.sage600}">Rs ${cpw(item)}/w</div><div style="font-size:11px;color:${S.grey400}">${item.worn}× worn</div></div>
      </div>`).join("")}
      <div style="background:${S.blush50};border-radius:16px;padding:13px 15px;margin-top:6px;margin-bottom:22px;border:0.5px solid ${S.blush200}">
        <div style="font-size:13px;font-weight:600;color:${S.blush600};margin-bottom:4px">💡 Sustainability insight</div>
        <div style="font-size:12px;color:${S.grey700}">${WARDROBE.filter(i=>i.worn<2).length} items haven't been worn in 6+ months. Consider listing on Thrift Store.</div>
        <button onclick="go('thrift')" style="background:none;border:none;color:${S.blush600};font-size:12px;cursor:pointer;font-family:inherit;font-weight:600;margin-top:5px">Browse thrift store →</button>
      </div>
    </div>
  </div>
  ${bottomNav("home")}`;
}