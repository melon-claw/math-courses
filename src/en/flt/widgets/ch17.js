(function () {
  const STEPS = [
    ['1. Reduce to p ≥ 5', 'FLT.fermatLastTheorem ← FermatLastTheorem.of_odd_primes (n = 4) + fermatLastTheoremThree + FreyPackage.fermatLastTheoremFor_of_five_le', 'Chapters 2, 3, 16', 'Same as the human proof; n = 3 and 4 use theorems already in Mathlib.'],
    ['2. Frey package', 'FreyPackage.of_counterexample; FreyPackage.no_frey_package : False', 'Chapter 13', 'Normalized so that gcd(a,b) = 1, a ≡ 3 (mod 4), 2 | b; the Frey curve is written as the integral model y² + xy = x³ + ((bᵖ − 1 − aᵖ)/4)x² − (aᵖbᵖ/16)x.'],
    ['3. Irreducibility', 'FreyPackage.Mazur_Frey (p ≥ 17: frey_no_cofixed_large; p = 5: descent; p = 7, 11, 13: flt_regular)', 'Chapters 7, 4', 'Proved only for Frey curves. For p ≥ 17 it uses Mazur’s Eisenstein quotient argument (X₀(N), Jacobians, Néron models), the largest single piece of the whole proof; for small primes FLT itself is settled directly by Kummer or by descent.'],
    ['4. Modularity', 'WeierstrassCurve.modularity_of_semistableModel (with modThreeOrFiveIrreducible, Langlands–Tunnell, two R = T theorems, threeFiveSwitchCurve)', 'Chapters 14–15', '“Modular” means the a_ℓ match a weight-2 eigenform for some Γ₀(N). Langlands–Tunnell is proved only in the octahedral case; R = T uses Diamond’s form of Taylor–Wiles patching; the auxiliary curves of the 3–5 trick come from the explicit Rubin–Silverberg family.'],
    ['5. Level lowering', 'FreyPackage.level_lowering_to_two (level_lowering_odd_prime_of_conductorLevel: Čerednik–Drinfeld; level_lowering_at_p_of_conductorLevel: Mazur–Ribet)', 'Chapter 13', 'Stated as “traces congruent modulo some prime ideal above p”; this step re-derives modularity itself, so the conclusion of step 4 is formally unused.'],
    ['6. S₂(Γ₀(2)) = 0', 'ModularForm.S2_Gamma0_2_eq_zero', 'Chapter 9', 'Proved using Mathlib alone.']
  ];
  GRHW.register('ch17-path', (root, H) => {
    const bar = H.el(root, 'div'); bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:.4em 0';
    const out = H.el(root, 'div', 'out'); let sel = 3; const btns = [];
    STEPS.forEach((s, i) => { const b = H.el(bar, 'button', null, s[0]); b.style.cssText = 'padding:4px 10px;border-radius:6px;border:1px solid #c2620c;cursor:pointer;font-size:13px'; b.onclick = () => { sel = i; draw(); }; btns.push(b); });
    function draw() {
      btns.forEach((b, i) => { b.style.background = i === sel ? '#c2620c' : '#fff'; b.style.color = i === sel ? '#fff' : '#c2620c'; });
      const s = STEPS[sel];
      out.innerHTML = `<b>${s[0]}</b> (this book: ${s[2]})<br><span style="font-family:monospace;font-size:12px;background:#f3f0e8;padding:2px 4px;border-radius:4px;line-height:1.8">${s[1]}</span><br>${s[3]}`;
    }
    draw();
  });
  const DATA = [
    ['Wiles + Taylor–Wiles papers (129 pp × 50)', 6450, '#7a94c9'],
    ['DDT survey (100+ pp, taken as 150 × 50)', 7500, '#7a94c9'],
    ['grh-lean, compact version', 76000, '#3b5fae'],
    ['grh-lean, readable version', 300000, '#3b5fae'],
    ['Mathlib (Oct 2025, about 1.25 M lines)', 1250000, '#999'],
    ['Fermat Lean proof (Anthropic, Sep 2026)', 13400000, '#c2620c'],
    ['GRH Lean proof (Alpöge–Claude, Nov 2026)', 17400000, '#3b5fae']
  ];
  GRHW.register('ch17-scale', (root, H) => {
    const cv = H.canvas(root, 680, 260); const { ctx, w } = cv;
    const L = 270, R = w - 20, lo = 3, hi = 8; const X = v => L + (Math.log10(v) - lo) / (hi - lo) * (R - L);
    ctx.font = '11px sans-serif'; ctx.strokeStyle = '#ddd'; ctx.fillStyle = '#666';
    for (let e = lo; e <= hi; e++) { const x = X(10 ** e); ctx.beginPath(); ctx.moveTo(x, 10); ctx.lineTo(x, 230); ctx.stroke(); ctx.fillText('10' + '⁰¹²³⁴⁵⁶⁷⁸'[e], x - 8, 248); }
    DATA.forEach((d, i) => { const y = 16 + i * 31; ctx.fillStyle = d[2]; ctx.fillRect(L, y, X(d[1]) - L, 20); ctx.fillStyle = '#333'; ctx.textAlign = 'right'; ctx.fillText(d[0], L - 6, y + 14); ctx.textAlign = 'left'; const t = d[1] >= 1e6 ? (d[1] / 1e6).toFixed(d[1] >= 1e7 ? 1 : 2) + ' M lines' : d[1] >= 1e4 ? Math.round(d[1] / 1e3) + 'k lines' : d[1] + ' lines'; const tx = X(d[1]) + 4; if (tx < R - 60) { ctx.fillText(t, tx, y + 14); } else { ctx.fillStyle = '#fff'; ctx.fillText(t, X(d[1]) - 70, y + 14); } });
    ctx.fillStyle = '#666'; ctx.fillText('Lines (log scale)', R - 90, 258);
  });
})();
