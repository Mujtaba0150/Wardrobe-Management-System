function renderProfile() {
  const tg = state.toggles;
  const acc = [{k:"contrast",l:"High contrast mode",d:"Increased text contrast"},{k:"largeText",l:"Large text",d:"16px minimum size"},{k:"screenReader",l:"Screen reader support",d:"TalkBack & VoiceOver"},{k:"reduceMotion",l:"Reduce motion",d:"Disable swipe animations"}];
  const stats = [{n:WARDROBE.length,l:"Items"},{n:state.savedOutfits.length,l:"Outfits"},{n:1,l:"Listed"},{n:"Rs 2.4k",l:"CPW saved"}];
  return `
  ${sbar()}
  <div style="background:#fff;padding:8px 18px 0;flex-shrink:0"><h1 style="font-size:21px;font-weight:700;color:${S.dark};margin-bottom:14px">Profile</h1></div>
  <div class="screen-inner" style="background:${S.grey50}">
    <div style="background:#fff;padding:15px 18px 18px;margin-bottom:7px">
      <div style="display:flex;align-items:center;gap:13px;margin-bottom:14px">
        <div style="width:60px;height:60px;border-radius:50%;background:${S.sage200};display:flex;align-items:center;justify-content:center;font-size:20px;font-weight:700;color:${S.sage900};flex-shrink:0">AB</div>
        <div><div style="font-size:19px;font-weight:700;color:${S.dark}">Aleena Basit</div><div style="font-size:13px;color:${S.grey400}">@aleena.bw</div><button style="margin-top:5px;background:${S.sage50};border:none;border-radius:7px;padding:3px 11px;font-size:11px;font-weight:500;color:${S.sage900};cursor:pointer">Edit profile</button></div>
      </div>
      <div style="display:grid;grid-template-columns:repeat(4,1fr);gap:6px">${stats.map(s=>`<div style="text-align:center"><div style="font-size:16px;font-weight:700;color:${S.dark}">${s.n}</div><div style="font-size:10px;color:${S.grey400}">${s.l}</div></div>`).join("")}</div>
    </div>
    <div style="background:#fff;padding:15px 18px;margin-bottom:7px">
      <div style="font-size:15px;font-weight:700;color:${S.dark};margin-bottom:12px">Accessibility</div>
      ${acc.map(a=>`<div style="display:flex;align-items:center;justify-content:space-between;background:${S.grey50};border-radius:12px;padding:11px 13px;margin-bottom:7px">
        <div><div style="font-size:13px;font-weight:500;color:${S.dark}">${a.l}</div><div style="font-size:11px;color:${S.grey400}">${a.d}</div></div>
        <div class="toggle-track" style="background:${tg[a.k]?S.sage600:S.grey100}" onclick="(state.toggles['${a.k}']=!state.toggles['${a.k}'],render())">
          <div class="toggle-thumb" style="left:${tg[a.k]?20:2}px"></div>
        </div>
      </div>`).join("")}
    </div>
    <div style="background:#fff;padding:15px 18px;margin-bottom:7px">
      <div style="font-size:15px;font-weight:700;color:${S.dark};margin-bottom:12px">Preferences</div>
      ${["Dark mode","Push notifications","Privacy & data","About AuraWear"].map(p=>`<div style="display:flex;align-items:center;justify-content:space-between;padding:11px 0;border-bottom:0.5px solid ${S.grey50}"><span style="font-size:13px;color:${S.dark}">${p}</span><span style="font-size:17px;color:${S.grey100}">›</span></div>`).join("")}
    </div>
    <div style="padding:14px 18px 22px"><button style="background:none;border:none;color:${S.danger};font-size:13px;cursor:pointer;font-family:inherit">Sign out</button></div>
  </div>
  ${bottomNav("profile")}`;
}