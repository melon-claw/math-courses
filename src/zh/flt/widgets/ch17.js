(function () {
  const STEPS = [
    ['1. 约化到 p ≥ 5', 'FLT.fermatLastTheorem ← FermatLastTheorem.of_odd_primes（n = 4）+ fermatLastTheoremThree + FreyPackage.fermatLastTheoremFor_of_five_le', '第 2、3、16 章', '与人类证明相同；n = 3、4 直接用 Mathlib 已有的定理。'],
    ['2. Frey 包', 'FreyPackage.of_counterexample；FreyPackage.no_frey_package : False', '第 13 章', '规范化 gcd(a,b) = 1、a ≡ 3 (mod 4)、2 | b；Frey 曲线写成整系数模型 y² + xy = x³ + ((bᵖ − 1 − aᵖ)/4)x² − (aᵖbᵖ/16)x。'],
    ['3. 不可约性', 'FreyPackage.Mazur_Frey（p ≥ 17：frey_no_cofixed_large；p = 5：descent；p = 7、11、13：flt_regular）', '第 7、4 章', '只对 Frey 曲线证明。p ≥ 17 用 Mazur 的 Eisenstein 商论证（X₀(N)、Jacobian、Néron 模型），是全证明最大的一块；小素数直接用 Kummer 或递降解决 FLT 本身。'],
    ['4. 模性', 'WeierstrassCurve.modularity_of_semistableModel（含 modThreeOrFiveIrreducible、Langlands–Tunnell、两个 R = T、threeFiveSwitchCurve）', '第 14–15 章', '“模的”指 a_ℓ 与某个 Γ₀(N) 权 2 特征形式匹配。Langlands–Tunnell 只证八面体情形；R = T 用 Diamond 形式的 Taylor–Wiles 拼接；3–5 技巧的辅助曲线取自 Rubin–Silverberg 显式族。'],
    ['5. 降水平', 'FreyPackage.level_lowering_to_two（level_lowering_odd_prime_of_conductorLevel：Čerednik–Drinfeld；level_lowering_at_p_of_conductorLevel：Mazur–Ribet）', '第 13 章', '以“迹模 p 之上某素理想同余”的形式陈述；这一步自己重新推导了模性，所以第 4 步的结论形式上未被使用。'],
    ['6. S₂(Γ₀(2)) = 0', 'ModularForm.S2_Gamma0_2_eq_zero', '第 9 章', '只用 Mathlib 证明。']
  ];
  GRHW.register('ch17-path', (root, H) => {
    const bar = H.el(root, 'div'); bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:.4em 0';
    const out = H.el(root, 'div', 'out'); let sel = 3; const btns = [];
    STEPS.forEach((s, i) => { const b = H.el(bar, 'button', null, s[0]); b.style.cssText = 'padding:4px 10px;border-radius:6px;border:1px solid #c2620c;cursor:pointer;font-size:13px'; b.onclick = () => { sel = i; draw(); }; btns.push(b); });
    function draw() {
      btns.forEach((b, i) => { b.style.background = i === sel ? '#c2620c' : '#fff'; b.style.color = i === sel ? '#fff' : '#c2620c'; });
      const s = STEPS[sel];
      out.innerHTML = `<b>${s[0]}</b>（本书${s[2]}）<br><span style="font-family:monospace;font-size:12px;background:#f3f0e8;padding:2px 4px;border-radius:4px;line-height:1.8">${s[1]}</span><br>${s[3]}`;
    }
    draw();
  });
  const DATA = [
    ['Wiles + Taylor–Wiles 论文（129 页 × 50）', 6450, '#7a94c9'],
    ['DDT 综述（一百多页，按 150 页 × 50）', 7500, '#7a94c9'],
    ['grh-lean 紧凑版', 76000, '#3b5fae'],
    ['grh-lean 可读版', 300000, '#3b5fae'],
    ['Mathlib（2025 年 10 月，代码约 125 万行）', 1250000, '#999'],
    ['费马 Lean 证明（Anthropic，2026.9）', 13400000, '#c2620c'],
    ['GRH 原始 Lean 证明（Alpöge–Claude，2026.11）', 17400000, '#3b5fae']
  ];
  GRHW.register('ch17-scale', (root, H) => {
    const cv = H.canvas(root, 680, 260); const { ctx, w } = cv;
    const L = 270, R = w - 20, lo = 3, hi = 8; const X = v => L + (Math.log10(v) - lo) / (hi - lo) * (R - L);
    ctx.font = '11px sans-serif'; ctx.strokeStyle = '#ddd'; ctx.fillStyle = '#666';
    for (let e = lo; e <= hi; e++) { const x = X(10 ** e); ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, 230); ctx.stroke(); ctx.fillText('10' + '⁰¹²³⁴⁵⁶⁷⁸'[e], x - 8, 248); }
    DATA.forEach((d, i) => { const y = 16 + i * 31; ctx.fillStyle = d[2]; ctx.fillRect(L, y, X(d[1]) - L, 20); ctx.fillStyle = '#333'; ctx.textAlign = 'right'; ctx.fillText(d[0], L - 6, y + 14); ctx.textAlign = 'left'; const t = d[1] >= 1e6 ? (d[1] / 1e6).toFixed(d[1] >= 1e7 ? 1 : 2) + ' 百万行' : d[1] >= 1e4 ? (d[1] / 1e4).toFixed(1) + ' 万行' : d[1] + ' 行'; const tx = X(d[1]) + 4; if (tx < R - 60) { ctx.fillText(t, tx, y + 14); } else { ctx.fillStyle = '#fff'; ctx.fillText(t, X(d[1]) - 70, y + 14); } });
    ctx.fillStyle = '#666'; ctx.fillText('行数（对数刻度）', R - 90, 258);
  });
})();
