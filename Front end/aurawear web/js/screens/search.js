function renderSearch() {
  const q = state.searchQ;
  const at = state.activeTags;
  const tgs = [
    {g:"Style",tags:["Western","Eastern","Fusion","Formal","Casual"]},
    {g:"Fit",tags:["Loose","Relaxed","Fitted"]},
    {g:"Color",tags:["Blue","White","Black","Beige","Green"]},
    {g:"Material",tags:["Cotton","Linen","Silk","Denim"]},
    {g:"Status",tags:["Clean","Dirty","At cleaner","Unavailable"]},
  ];
  const results = WARDROBE.filter(item=>{
    const mq=!q||item.name.toLowerCase().includes(q.toLowerCase());
    const mt=at.length===0||at.every(t=>item.tags.includes(t)||item.status===t);
    return mq&&mt;
  });
  return `
  ${sbar()}
  ${backHeader("Search wardrobe","go('wardrobe')")}
  <div class="screen-inner" style="padding:0 18px 22px">
    <div style="position:relative;margin-bottom:18px">
      <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);font-size:15px;color:${S.grey400}">⌕</span>
      <input type="text" oninput="(state.searchQ=this.value,render())" value="${q}" placeholder="Search items, tags, notes…" style="width:100%;background:${S.grey50};border:0.5px solid ${S.grey100};border-radius:10px;padding:10px 13px 10px 32px;font-family:inherit;font-size:13px;color:${S.dark};outline:none">
    </div>
    <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:12px">Filter by tag</div>
    ${tgs.map(tg=>`<div style="margin-bottom:12px"><div style="font-size:11px;font-weight:600;color:${S.grey400};margin-bottom:6px">${tg.g}</div><div style="display:flex;flex-wrap:wrap;gap:6px">${tg.tags.map(t=>`<button onclick="(state.activeTags.includes('${t}')?state.activeTags=state.activeTags.filter(x=>x!=='${t}'):state.activeTags.push('${t}'),render())" class="chip ${at.includes(t)?'active':''}">${t}</button>`).join("")}</div></div>`).join("")}
    <div style="border-top:0.5px solid ${S.grey100};padding-top:14px;margin-top:4px">
      <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:10px">${results.length} results</div>
      ${results.map(item=>`<div onclick="(state.detailItem=WARDROBE.find(w=>w.id===${item.id}),go('detail'))" style="display:flex;align-items:center;gap:10px;background:#fff;border-radius:12px;padding:9px 13px;margin-bottom:7px;border:0.5px solid ${S.grey100};cursor:pointer">
        <div style="width:40px;height:40px;background:${item.bg};border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px;flex-shrink:0">${item.emoji}</div>
        <div><div style="font-size:13px;font-weight:500;color:${S.dark}">${item.name}</div><div style="font-size:10px;color:${S.grey400}">${item.tags.slice(0,3).join(" · ")}</div></div>
      </div>`).join("")}
      ${results.length===0?`<div style="text-align:center;color:${S.grey400};padding-top:18px">No items match your filters</div>`:""}
    </div>
  </div>`;
}
