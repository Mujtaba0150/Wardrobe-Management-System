function sbar(dark=false) {

  const c = dark ? "#fff" : S.dark;

  return `
  <div class="sbar" style="color:${c};background:transparent;">
    <span>9:41</span>
    <span style="font-size:12px">●●●● 100%</span>
  </div>`;
}
function bottomNav(active) {
  const items = [{k:"home",i:"⌂",l:"Home"},{k:"wardrobe",i:"▣",l:"Wardrobe"},{k:"outfit",i:"✦",l:"Outfit"},{k:"thrift",i:"🏷",l:"Thrift"},{k:"profile",i:"◯",l:"Profile"}];
  return `<nav class="nav">${items.map(it=>`<div class="ni" onclick="go('${it.k}')"><span class="ni-icon" style="color:${active===it.k?S.sage600:S.grey400}">${it.i}</span><span class="ni-label" style="color:${active===it.k?S.sage600:S.grey400}">${it.l}</span>${active===it.k?`<div style="width:4px;height:4px;border-radius:2px;background:${S.sage600}"></div>`:""}</div>`).join("")}</nav>`;
}

function backHeader(title, onBack, extra="") {
  return `<div style="display:flex;align-items:center;padding:6px 20px 12px;gap:12px;flex-shrink:0;background:#fff"><button class="back-btn" onclick="${onBack}">←</button><span style="flex:1;font-size:17px;font-weight:600;color:${S.dark}">${title}</span>${extra}</div>`;
}

function tagPills(tags) {
  return tags.map(t=>`<span class="tpill">${t}</span>`).join("");
}