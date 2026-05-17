function renderDetail() {
  const item = state.detailItem;
  const st = state.itemStatus[item.id] || item.status;
  const sts = ["Clean","Dirty","Wash","At cleaner","Away","Unavailable"];
  const isFav = state.favs.includes(item.id);
  return `
  ${sbar()}
  ${backHeader("Item detail","go('wardrobe')",`<button onclick="(state.favs.includes(${item.id})?state.favs=state.favs.filter(x=>x!==${item.id}):state.favs.push(${item.id}),render())" style="width:34px;height:34px;border-radius:10px;background:${S.blush50};border:none;cursor:pointer;font-size:19px;color:${isFav?S.blush600:S.grey400}">${isFav?"♥":"♡"}</button>`)}
  <div class="screen-inner">
    <div style="background:${item.bg};height:220px;display:flex;align-items:center;justify-content:center;position:relative">
      <span style="font-size:76px">${item.emoji}</span>
      <div style="position:absolute;bottom:14px;right:14px;background:#fff;border-radius:9px;padding:5px 11px;font-size:11px;font-weight:500;color:${S.dark};border:0.5px solid ${S.grey100}">Photo placeholder</div>
    </div>
    <div style="padding:15px 20px 24px">
      <h2 style="font-size:21px;font-weight:700;color:${S.dark};margin-bottom:9px">${item.name}</h2>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:15px">${tagPills(item.tags)}</div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:18px">
        <div style="background:${S.sage50};border-radius:14px;padding:11px 13px"><div style="font-size:10px;color:${S.grey400};margin-bottom:3px">Cost per wear</div><div style="font-size:21px;font-weight:700;color:${S.sage600}">Rs ${cpw(item)}</div><div style="font-size:10px;color:${S.grey400}">${item.worn} wears · Rs ${item.price} paid</div></div>
        <div style="background:${S.cream50};border-radius:14px;padding:11px 13px"><div style="font-size:10px;color:${S.grey400};margin-bottom:3px">Times worn</div><div style="font-size:21px;font-weight:700;color:${S.grey700}">${item.worn}×</div><div style="font-size:10px;color:${S.grey400}">Last worn recently</div></div>
      </div>
      <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:9px">Item status</div>
      <div style="display:flex;flex-wrap:wrap;gap:7px;margin-bottom:18px">
        ${sts.map(s=>{const [bg,tc]=statusMap[s]||[S.grey50,S.grey400];const sel=st===s;return `<button onclick="(state.itemStatus[${item.id}]='${s}',render())" class="chip" style="background:${sel?bg:"#fff"};color:${sel?tc:S.grey700};border:${sel?`1.5px solid ${tc}`:`0.5px solid ${S.grey100}`};font-weight:${sel?600:400}">${s}</button>`;}).join("")}
      </div>
      <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:7px">Notes</div>
      <textarea rows="2" placeholder="e.g. dry clean only, missing button…" style="width:100%;background:${S.grey50};border:0.5px solid ${S.grey100};border-radius:10px;padding:10px 13px;font-family:inherit;font-size:13px;color:${S.dark};resize:none;height:52px;margin-bottom:18px;outline:none"></textarea>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px">
        <button class="btn-p" style="height:46px;border-radius:14px;font-size:13px">Mark as worn</button>
        <button class="btn-o" style="height:46px;border-radius:14px;font-size:13px" onclick="go('listitem')">List for sale</button>
      </div>
    </div>
  </div>`;
}