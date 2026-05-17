function renderListItem() {
  const sel = state.listingItem;
  const c = state.cond;
  return `
  ${sbar()}
  ${backHeader("List for sale","go('thrift')")}
  <div class="screen-inner" style="padding:0 18px 22px">
    <div style="background:${S.sage50};border-radius:12px;padding:11px 13px;margin-bottom:18px;border:1px solid ${S.sage200}">
      <div style="font-size:12px;font-weight:600;color:${S.sage900};margin-bottom:3px">✦ Quick listing from wardrobe</div>
      <div style="font-size:11px;color:${S.sage600}">Tags are auto-populated from your item data. Listing takes under 30 seconds.</div>
    </div>
    <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:9px">Select item</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:7px;margin-bottom:16px">
      ${WARDROBE.map(w=>`<div onclick="(state.listingItem=${w.id},render())" style="background:${sel===w.id?S.sage50:"#fff"};border-radius:12px;padding:9px 11px;border:${sel===w.id?`1.5px solid ${S.sage600}`:`0.5px solid ${S.grey100}`};cursor:pointer;display:flex;align-items:center;gap:9px">
        <span style="font-size:22px">${w.emoji}</span>
        <div><div style="font-size:11px;font-weight:600;color:${S.dark};line-height:1.2">${w.name}</div><div style="font-size:10px;color:${S.grey400}">${w.tags[0]}</div></div>
      </div>`).join("")}
    </div>
    ${sel?`<div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:7px">Auto-populated tags</div>
    <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:14px">${tagPills(WARDROBE.find(w=>w.id===sel).tags)}</div>`:""}
    <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:7px">Asking price</div>
    <input type="text" placeholder="Rs 0" style="width:150px;background:${S.grey50};border:0.5px solid ${S.grey100};border-radius:10px;padding:10px 13px;font-family:inherit;font-size:13px;color:${S.dark};outline:none;margin-bottom:13px">
    <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:7px">Condition</div>
    <div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:20px">
      ${["Like new","Excellent","Good","Fair"].map(cd=>`<button onclick="(state.cond='${cd}',render())" class="chip ${c===cd?'active':''}">${cd}</button>`).join("")}
    </div>
    <button class="btn-p" style="width:100%;height:50px;border-radius:14px;font-size:15px" onclick="go('thrift')">Publish listing</button>
    <p style="text-align:center;font-size:11px;color:${S.grey400};margin-top:9px">Set price Rs 0 to donate or dispose responsibly</p>
  </div>`;
}