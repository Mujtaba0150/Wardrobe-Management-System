function renderSplash() {
  return `
  <div style="flex:1;background:linear-gradient(160deg,${S.sage50} 0%,${S.cream50} 100%);display:flex;flex-direction:column;align-items:center;justify-content:center;padding:28px;position:relative;overflow:hidden;">
    <div style="position:absolute;top:-70px;left:-50px;width:240px;height:240px;border-radius:50%;background:${S.sage200};opacity:0.35"></div>
    <div style="position:absolute;bottom:50px;right:-40px;width:180px;height:180px;border-radius:50%;background:${S.blush200};opacity:0.3"></div>
    <div style="z-index:1;display:flex;flex-direction:column;align-items:center;text-align:center">
      <div style="width:76px;height:76px;background:${S.sage600};border-radius:22px;display:flex;align-items:center;justify-content:center;margin-bottom:20px;box-shadow:0 12px 28px ${S.sage600}55;font-size:34px">✦</div>
      <h1 style="font-family:'DM Serif Display',serif;font-size:34px;color:${S.sage900};line-height:1.1;margin-bottom:8px">AuraWear</h1>
      <p style="font-size:15px;color:${S.grey700};line-height:1.6;margin-bottom:40px;max-width:240px">Wear what you love.<br>Waste nothing.</p>
      <button class="btn-p" style="width:260px;height:52px;border-radius:16px;font-size:16px;margin-bottom:12px" onclick="go('quiz')">Get started →</button>
      <button onclick="go('wardrobe')" style="background:none;border:none;color:${S.grey400};font-size:13px;cursor:pointer;font-family:inherit">Already have an account? Sign in</button>
      <div style="display:flex;gap:6px;margin-top:28px">${[0,1,2].map(i=>`<div style="width:${i===0?24:6}px;height:6px;border-radius:3px;background:${i===0?S.sage600:S.grey100}"></div>`).join("")}</div>
    </div>
  </div>`;
}