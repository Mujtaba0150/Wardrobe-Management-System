function renderOutfit() {
  const ov = state.outfitView;
  const item = WARDROBE[state.swipeIdx % WARDROBE.length];
  const tod = state.todayOutfit;
  return `
  ${sbar()}
  <div style="background:#fff;padding:8px 18px 0;flex-shrink:0">
    <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:10px">
      <h1 style="font-size:21px;font-weight:700;color:${S.dark}">Today's outfit</h1>
      <div style="background:${S.sage50};border-radius:20px;padding:5px 11px;font-size:12px;font-weight:500;color:${S.sage900}">☀ 28°C</div>
    </div>
    <div style="display:flex;gap:8px;margin-bottom:10px">
      <button onclick="(state.outfitView='picker',render())" class="chip ${ov==='picker'?'active':''}">Swipe to pick</button>
      <button onclick="(state.outfitView='saved',render())" class="chip ${ov==='saved'?'active':''}">Saved outfits</button>
    </div>
  </div>
  ${ov==="picker"?`
  <div class="screen-inner" style="background:${S.grey50};padding:14px">
    <p style="font-size:12px;color:${S.grey400};margin-bottom:12px;text-align:center">Sunday, 27 April · Hot & humid</p>
    <div style="position:relative;display:flex;justify-content:center;margin-bottom:14px">
      <div style="position:absolute;top:8px;width:310px;height:350px;background:${S.grey100};border-radius:20px"></div>
      <div style="position:absolute;top:4px;width:330px;height:350px;background:${S.grey50};border-radius:20px"></div>
      <div class="card pop" style="width:340px;position:relative;z-index:1">
        <div style="background:${item.bg};height:220px;display:flex;align-items:center;justify-content:center;position:relative">
          <span style="font-size:72px">${item.emoji}</span>
          <div style="position:absolute;top:10px;right:10px;background:#fff;border-radius:20px;padding:4px 10px;font-size:11px;font-weight:500;color:${S.success}">Weather match ✓</div>
        </div>
        <div style="padding:11px 14px 14px">
          <div style="font-size:16px;font-weight:700;color:${S.dark};margin-bottom:5px">${item.name}</div>
          <div style="display:flex;flex-wrap:wrap;gap:5px;margin-bottom:7px">${tagPills(item.tags.slice(0,4))}</div>
          <div style="font-size:12px;color:${S.sage600};font-weight:500">Cost per wear: Rs ${cpw(item)}</div>
        </div>
      </div>
    </div>
    <div style="display:flex;justify-content:center;align-items:center;gap:20px;margin-bottom:14px">
      <button onclick="(state.swipeIdx++,render())" style="width:66px;height:66px;border-radius:50%;background:#fff;border:0.5px solid ${S.grey100};font-size:26px;cursor:pointer;display:flex;align-items:center;justify-content:center">✕</button>
      <button style="width:46px;height:46px;border-radius:50%;background:#fff;border:0.5px solid ${S.grey100};font-size:16px;cursor:pointer">⋯</button>
      <button onclick="(!state.todayOutfit.includes(${item.id})&&state.todayOutfit.push(${item.id}),state.swipeIdx++,render())" style="width:66px;height:66px;border-radius:50%;background:${S.sage50};border:1.5px solid ${S.sage600};font-size:26px;cursor:pointer;display:flex;align-items:center;justify-content:center">♥</button>
    </div>
    <p style="text-align:center;font-size:11px;color:${S.grey400};margin-bottom:12px">← Skip · ♥ Add to today's look</p>
    ${tod.length>0?`<div style="background:#fff;border-radius:16px;padding:11px 14px;border:0.5px solid ${S.grey100}">
      <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:9px">Today's look (${tod.length} items)</div>
      <div style="display:flex;gap:7px;margin-bottom:10px">
        ${tod.map(id=>{const it=WARDROBE.find(w=>w.id===id);return it?`<div style="width:50px;height:50px;background:${it.bg};border-radius:11px;display:flex;align-items:center;justify-content:center;font-size:22px">${it.emoji}</div>`:""}).join("")}
        <div style="width:50px;height:50px;background:${S.grey50};border-radius:11px;border:0.5px dashed ${S.grey100};display:flex;align-items:center;justify-content:center;font-size:20px;color:${S.grey400}">+</div>
      </div>
      <button class="btn-p" style="width:100%;height:42px;border-radius:12px;font-size:13px" onclick="(state.savedOutfits.push({name:'Outfit '+(state.savedOutfits.length+1),items:[...state.todayOutfit],date:'Today'}),state.todayOutfit=[],render())">Save outfit ✓</button>
    </div>`:""}
  </div>`:`
  <div class="screen-inner" style="padding:14px;background:${S.grey50}">
    ${[...state.savedOutfits].map((o,i)=>`<div class="card" style="padding:13px 15px;margin-bottom:9px">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:9px"><div style="font-size:14px;font-weight:600;color:${S.dark}">${o.name}</div><div style="font-size:11px;color:${S.grey400}">${o.date}</div></div>
      <div style="display:flex;gap:7px">${o.items.map(id=>{const it=WARDROBE.find(w=>w.id===id);return it?`<div style="width:48px;height:48px;background:${it.bg};border-radius:10px;display:flex;align-items:center;justify-content:center;font-size:20px">${it.emoji}</div>`:""}).join("")}</div>
    </div>`).join("")}
    ${state.savedOutfits.length===0?`<p style="text-align:center;color:${S.grey400};padding-top:40px">No saved outfits yet</p>`:""}
  </div>`}
  ${bottomNav("outfit")}`;
}
