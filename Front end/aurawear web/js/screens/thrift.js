function renderThrift() {
  const tab = state.thriftTab;
  const q = state.searchQ;
  const filtered = THRIFT.filter(i=>!q||i.name.toLowerCase().includes(q.toLowerCase())||i.tags.some(t=>t.toLowerCase().includes(q.toLowerCase())));
  return `
  ${sbar()}
  <div style="background:#fff;padding:8px 18px 0;flex-shrink:0">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
      <h1 style="font-size:21px;font-weight:700;color:${S.dark}">Thrift Store</h1>
      <button class="btn-p" style="padding:6px 13px;border-radius:20px;font-size:12px;height:auto" onclick="go('listitem')">+ List item</button>
    </div>
    <div style="display:flex;gap:7px;margin-bottom:10px">
      ${["browse","my listings","sold"].map(t=>`<button onclick="(state.thriftTab='${t}',render())" class="chip ${tab===t?'active':''}" style="text-transform:capitalize">${t}</button>`).join("")}
    </div>
    <div style="position:relative;margin-bottom:10px">
      <span style="position:absolute;left:11px;top:50%;transform:translateY(-50%);font-size:15px;color:${S.grey400}">⌕</span>
      <input type="text" oninput="(state.searchQ=this.value,render())" value="${q}" placeholder="Search by tag, category, size…" style="width:100%;background:${S.grey50};border:0.5px solid ${S.grey100};border-radius:10px;padding:10px 13px 10px 32px;font-family:inherit;font-size:13px;color:${S.dark};outline:none">
    </div>
  </div>
  <div class="screen-inner" style="background:${S.grey50};padding:14px">
    ${tab==="browse"?`
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
      ${filtered.map(item=>`<div class="card" style="cursor:pointer" onclick="(state.thriftItem=THRIFT.find(t=>t.id===${item.id}),go('thriftdetail'))">
        <div style="background:${item.bg};height:108px;display:flex;align-items:center;justify-content:center;position:relative">
          <span style="font-size:36px">${item.emoji}</span>
          <div style="position:absolute;top:7px;left:7px;background:#fff;border-radius:20px;padding:2px 7px;font-size:9px;font-weight:500;color:${S.dark}">${item.cond}</div>
        </div>
        <div style="padding:9px 11px 11px">
          <div style="font-size:12px;font-weight:600;color:${S.dark};margin-bottom:2px;line-height:1.2">${item.name}</div>
          <div style="font-size:10px;color:${S.grey400};margin-bottom:5px">${item.tags.join(" · ")}</div>
          <div style="font-size:14px;font-weight:700;color:${S.sage600}">Rs ${item.price.toLocaleString()}</div>
          <div style="font-size:10px;color:${S.grey400}">${item.seller}</div>
        </div>
      </div>`).join("")}
    </div>`:`
    <div style="text-align:center;padding-top:50px">
      <div style="font-size:44px;margin-bottom:10px">${tab==="sold"?"✓":"📦"}</div>
      <div style="font-size:15px;font-weight:600;color:${S.dark};margin-bottom:5px">${tab==="sold"?"No sold items yet":"No active listings"}</div>
      <div style="font-size:13px;color:${S.grey400};margin-bottom:18px">${tab==="sold"?"Completed sales appear here":"Items you list will appear here"}</div>
      ${tab!=="sold"?`<button class="btn-p" style="padding:11px 22px;border-radius:14px;font-size:14px" onclick="go('listitem')">+ List your first item</button>`:""}
    </div>`}
  </div>
  ${bottomNav("thrift")}`;
}