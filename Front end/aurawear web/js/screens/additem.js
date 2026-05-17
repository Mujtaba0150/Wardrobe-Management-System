function renderAddItem() {
  const up = state.uploadDone;
  const at = state.autoTags;
  const confirmed = state.quizNote ? state.quizNote.split(",") : [];
  return `
  ${sbar()}
  ${backHeader("Add clothing item","go('wardrobe')")}
  <div class="screen-inner" style="padding:0 18px 22px">
    <div onclick="(state.uploadDone=true,setTimeout(()=>{state.autoTags=['Shirt','Cotton','Western','Fitted','Blue'];render();},700),render())" style="border:1.5px dashed ${up?S.sage600:S.grey100};border-radius:16px;height:168px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:7px;cursor:pointer;background:${up?S.sage50:S.grey50};margin-bottom:14px;transition:all .2s">
      ${up?`<span style="font-size:40px">👔</span><span style="font-size:13px;font-weight:500;color:${S.sage600}">Photo uploaded ✓</span><span style="font-size:11px;color:${S.grey400}">AI is analysing your item…</span>`:`<span style="font-size:32px">📷</span><span style="font-size:13px;font-weight:500;color:${S.grey400}">Tap to upload photo</span><span style="font-size:11px;color:${S.grey400}">or take with camera</span>`}
    </div>
    ${at.length>0?`<div style="background:${S.sage50};border-radius:12px;padding:10px 13px;margin-bottom:14px;border:1px solid ${S.sage200}">
      <div style="font-size:12px;font-weight:600;color:${S.sage900};margin-bottom:4px">✦ AI auto-tagged your item</div>
      <div style="font-size:11px;color:${S.sage600};margin-bottom:9px">Tap to confirm each tag</div>
      <div style="display:flex;flex-wrap:wrap;gap:5px">${at.map(tag=>`<span class="tpill" style="cursor:pointer;border:1px solid ${S.sage200}">${tag} <span style="opacity:0.7;font-size:10px">✓</span></span>`).join("")}</div>
    </div>`:""}
    <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:7px">Item name</div>
    <input type="text" placeholder="e.g. Blue Oxford Shirt" style="width:100%;background:${S.grey50};border:0.5px solid ${S.grey100};border-radius:10px;padding:11px 13px;font-family:inherit;font-size:13px;color:${S.dark};outline:none;margin-bottom:13px">
    <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:7px">Purchase price <span style="font-weight:400;color:${S.grey400}">(optional)</span></div>
    <input type="text" placeholder="Rs 0" style="width:160px;background:${S.grey50};border:0.5px solid ${S.grey100};border-radius:10px;padding:11px 13px;font-family:inherit;font-size:13px;color:${S.dark};outline:none;margin-bottom:13px">
    <div style="font-size:13px;font-weight:600;color:${S.dark};margin-bottom:7px">Special notes <span style="font-weight:400;color:${S.grey400}">(optional)</span></div>
    <textarea rows="2" placeholder="At dry cleaner, hand-wash only…" style="width:100%;background:${S.grey50};border:0.5px solid ${S.grey100};border-radius:10px;padding:10px 13px;font-family:inherit;font-size:13px;color:${S.dark};resize:none;height:50px;margin-bottom:18px;outline:none"></textarea>
    <button class="btn-p" style="width:100%;height:50px;border-radius:14px;font-size:15px" onclick="go('wardrobe')">Save to wardrobe ✓</button>
    <p style="text-align:center;font-size:11px;color:${S.grey400};margin-top:10px">Your item will be categorised using AI tags</p>
  </div>`;
}
