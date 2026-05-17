function renderQuiz() {
  const st = state.quizStep; const cur = QUIZ[st]; const sel = state.quizSel;
  return `
  ${sbar()}
  <div style="padding:0 20px 14px;flex-shrink:0;background:#fff">
    <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
      <button class="back-btn" onclick="${st===0?"go('splash')":"(state.quizStep--,state.quizSel=[],render())"}">←</button>
      <span style="flex:1;font-size:16px;font-weight:600;color:${S.dark}">Style quiz</span>
      <button onclick="go('home')" style="background:none;border:none;color:${S.grey400};font-size:13px;cursor:pointer;font-family:inherit">Skip</button>
    </div>
    <div style="height:4px;background:${S.grey50};border-radius:2px;overflow:hidden;margin-bottom:4px"><div style="height:100%;width:${((st+1)/QUIZ.length)*100}%;background:${S.sage600};border-radius:2px;transition:width .3s"></div></div>
    <span style="font-size:11px;color:${S.grey400};font-weight:500">Step ${st+1} of ${QUIZ.length}</span>
  </div>
  <div class="screen-inner" style="padding:0 20px">
    <h2 style="font-family:'DM Serif Display',serif;font-size:26px;color:${S.dark};line-height:1.15;white-space:pre-line;margin-bottom:5px">${cur.q}</h2>
    <p style="font-size:13px;color:${S.grey400};margin-bottom:16px">${cur.sub}</p>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:9px;margin-bottom:20px">
      ${cur.opts.map(opt=>{
        const isSel=sel.includes(opt.l);
        return `<div onclick="(state.quizSel.includes('${opt.l}')?state.quizSel=state.quizSel.filter(x=>x!=='${opt.l}'):state.quizSel.push('${opt.l}'),render())" style="background:${opt.bg};border:${isSel?`2px solid ${S.sage600}`:`0.5px solid ${S.grey100}`};border-radius:14px;padding:13px 11px;cursor:pointer;position:relative;transform:${isSel?"scale(1.02)":"none"};transition:all .15s">
          ${isSel?`<div style="position:absolute;top:8px;right:8px;width:18px;height:18px;background:${S.sage600};border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;color:#fff;font-weight:700">✓</div>`:""}
          <div style="font-size:14px;font-weight:600;color:${isSel?S.sage900:S.dark};margin-bottom:3px">${opt.l}</div>
          <div style="font-size:11px;color:${S.grey400}">${opt.s}</div>
        </div>`;
      }).join("")}
    </div>
    <button class="btn-p" style="width:100%;height:50px;border-radius:14px;font-size:15px;margin-bottom:14px;opacity:${sel.length>0?1:0.5}" onclick="${sel.length>0?(st<QUIZ.length-1?"(state.quizStep++,state.quizSel=[],render())":"go('home')"):"null"}">${st<QUIZ.length-1?"Continue →":"Finish setup ✓"}</button>
    <p style="text-align:center;font-size:12px;color:${S.grey400};margin-bottom:20px">You can change this anytime in Settings</p>
  </div>`;
}
