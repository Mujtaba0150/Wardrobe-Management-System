function renderWardrobe() {
  const f = state.wardFilter;
  const filtered = f==="All" ? WARDROBE : WARDROBE.filter(i=>i.tags.includes(f));
  const filters = ["All","Western","Eastern","Fitted","Casual"];
  return `
  ${sbar()}
  <div style="background:#fff;padding:8px 18px 0;flex-shrink:0">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
      <h1 style="font-size:21px;font-weight:700;color:${S.dark}">My Wardrobe</h1>
      <button onclick="go('search')" style="width:34px;height:34px;border-radius:10px;background:${S.grey50};border:0.5px solid ${S.grey100};cursor:pointer;font-size:17px">⌕</button>
    </div>
    <div style="display:flex;gap:7px;overflow-x:auto;padding-bottom:10px;scrollbar-width:none">
      ${filters.map(fl=>`<button onclick="(state.wardFilter='${fl}',render())" class="chip ${f===fl?'active':''}" style="flex-shrink:0">${fl}</button>`).join("")}
    </div>
  </div>
  <div class="screen-inner" style="background:${S.grey50};padding:14px">
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:10px">
      <div style="background:#fff;border-radius:14px;padding:11px 14px;border:0.5px solid ${S.grey100}"><div style="font-size:22px;font-weight:700;color:${S.sage600}">${WARDROBE.length}</div><div style="font-size:11px;color:${S.grey400}">Total items</div></div>
      <div style="background:#fff;border-radius:14px;padding:11px 14px;border:0.5px solid ${S.grey100}"><div style="font-size:22px;font-weight:700;color:${S.blush600}">${WARDROBE.filter(i=>i.worn<2).length}</div><div style="font-size:11px;color:${S.grey400}">Rarely worn</div></div>
    </div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
      ${filtered.map(item=>{
        const [bg,tc]=statusMap[item.status]||[S.grey50,S.grey400];
        return `<div class="card" style="cursor:pointer" onclick="(state.detailItem=WARDROBE.find(w=>w.id===${item.id}),go('detail'))">
          <div style="background:${item.bg};height:110px;display:flex;align-items:center;justify-content:center;position:relative">
            <span style="font-size:38px">${item.emoji}</span>
            <div style="position:absolute;top:7px;left:7px;background:#fff;border-radius:20px;padding:2px 7px;display:flex;align-items:center;gap:4px">
              <div style="width:5px;height:5px;border-radius:50%;background:${tc}"></div>
              <span style="font-size:9px;font-weight:500;color:${S.dark}">${item.status}</span>
            </div>
          </div>
          <div style="padding:9px 11px 11px">
            <div style="font-size:12px;font-weight:600;color:${S.dark};margin-bottom:2px;line-height:1.2">${item.name}</div>
            <div style="font-size:10px;color:${S.grey400};margin-bottom:5px">${item.tags.slice(0,2).join(" · ")}</div>
            <div style="font-size:12px;font-weight:600;color:${S.sage600}">Rs ${cpw(item)}/wear</div>
            <div style="font-size:10px;color:${S.grey400}">Worn ${item.worn}×</div>
          </div>
        </div>`;
      }).join("")}
    </div>
    <button class="btn-p" style="width:100%;height:50px;margin-top:14px;margin-bottom:8px;border-radius:14px;font-size:15px" onclick="go('additem')">+ Add clothing item</button>
  </div>
  ${bottomNav("wardrobe")}`;
}