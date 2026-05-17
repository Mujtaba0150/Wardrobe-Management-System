function renderThriftDetail() {
  const item = state.thriftItem;
  return `
  ${sbar()}
  ${backHeader("Item listing","go('thrift')")}
  <div class="screen-inner">
    <div style="background:${item.bg};height:220px;display:flex;align-items:center;justify-content:center"><span style="font-size:76px">${item.emoji}</span></div>
    <div style="padding:15px 20px 24px">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:9px">
        <h2 style="font-size:21px;font-weight:700;color:${S.dark}">${item.name}</h2>
        <div style="font-size:21px;font-weight:700;color:${S.sage600}">Rs ${item.price.toLocaleString()}</div>
      </div>
      <div style="background:${S.sage50};border-radius:10px;padding:5px 11px;display:inline-flex;align-items:center;margin-bottom:13px"><span style="font-size:11px;font-weight:500;color:${S.sage900}">Condition: ${item.cond}</span></div>
      <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:18px">${tagPills(item.tags)}</div>
      <div style="background:${S.grey50};border-radius:14px;padding:11px 14px;margin-bottom:18px">
        <div style="font-size:12px;font-weight:600;color:${S.dark};margin-bottom:7px">Seller</div>
        <div style="display:flex;align-items:center;gap:9px">
          <div style="width:34px;height:34px;border-radius:50%;background:${S.sage200};display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:600;color:${S.sage900}">S</div>
          <div><div style="font-size:13px;font-weight:500;color:${S.dark}">${item.seller}</div><div style="font-size:11px;color:${S.grey400}">4.9 ★ · 12 sales</div></div>
        </div>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:8px">
        <button class="btn-p" style="height:50px;border-radius:14px;font-size:14px">Buy now</button>
        <button class="btn-o" style="height:50px;border-radius:14px;font-size:14px">💬 Chat</button>
      </div>
      <button style="width:100%;height:42px;border-radius:14px;background:none;border:0.5px solid ${S.grey100};color:${S.grey400};font-size:13px;cursor:pointer;font-family:inherit">♡ Save to wishlist</button>
    </div>
  </div>`;
}