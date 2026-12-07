(function () {
  const F = [[1637, 'Fermat writes his margin note'], [1770, 'Euler: n = 3'], [1847, 'Kummer: regular primes'], [1984, 'Frey curve'], [1986, 'Ribet’s theorem'], [1993, 'Cambridge lectures; the gap'], [1994, 'Taylor–Wiles repair'], [1995, 'Published in the Annals'], [2024, 'Mathlib n = 3; Imperial project begins'], [2026.68, 'Claude completes the Lean formalization in 11 days']];
  const G = [[1859, 'Riemann’s paper'], [1896, 'Prime number theorem (Hadamard, de la Vallée Poussin)'], [1914, 'Hardy: infinitely many zeros on the critical line'], [1942, 'Selberg: a positive proportion of zeros on the line'], [1974, 'Levinson: at least 1/3'], [2026.89, 'Alpöge–Claude: a Lean-verified proof'], [2026.9, 'grh-lean readable version (community)']];
  GRHW.register('ch18-timelines', (root, H) => {
    const cv = H.canvas(root, 680, 190); const out = H.el(root, 'div', 'out'); let sel = ['F', F.length - 1];
    const X = y => { const t = y < 1980 ? (y - 1630) / 350 * 0.55 : 0.55 + (y - 1980) / 50 * 0.43; return 20 + t * 640; };
    const pts = [];
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); pts.length = 0;
      [['F', F, 55, '#c2620c', 'Fermat'], ['G', G, 135, '#3b5fae', 'GRH']].forEach(([k, L, y, col, name]) => {
        ctx.strokeStyle = '#bbb'; ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(w - 20, y); ctx.stroke();
        ctx.fillStyle = col; ctx.font = 'bold 12px sans-serif'; ctx.fillText(name, 20, y - 28);
        L.forEach((e, i) => { const x = X(e[0]); const s = sel[0] === k && sel[1] === i; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, s ? 8 : 5, 0, 7); ctx.fill(); pts.push([x, y, k, i]); });
      });
      ctx.strokeStyle = '#ddd'; ctx.setLineDash([4, 4]); const xb = X(1980); ctx.beginPath(); ctx.moveTo(xb, 15); ctx.lineTo(xb, 170); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#888'; ctx.font = '10px sans-serif'; [1650, 1750, 1850, 1950].forEach(y => ctx.fillText(y, X(y) - 12, 180)); [1990, 2000, 2010, 2020].forEach(y => ctx.fillText(y, X(y) - 12, 180)); ctx.fillText('← zoomed in after 1980 →', xb - 62, 14);
      const L = sel[0] === 'F' ? F : G; const e = L[sel[1]]; out.innerHTML = `<b>${Math.floor(e[0])}</b> ${e[1]} (${sel[0] === 'F' ? 'Fermat' : 'GRH'})`;
    }
    cv.c.addEventListener('click', ev => { const r = cv.c.getBoundingClientRect(); const x = (ev.clientX - r.left) * cv.w / r.width, y = (ev.clientY - r.top) * cv.h / r.height; let b = null, bd = 1e9; for (const p of pts) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = p; } } if (b && bd < 30) { sel = [b[2], b[3]]; draw(); } });
    draw();
  });
  const D = {
    'Time': ['Posed 1637, proved 1994 (357 years), machine-verified 2026 (31 years later).', 'The ζ case posed in 1859; proof announced November 2026, Lean-verified from the moment it appeared.'],
    'Length': ['129 pages in the Annals; thousands of pages with all foundations, by estimate; about 13 million lines of Lean.', 'Original Lean about 17.4 million lines; community compact version about 76,000 lines, readable version about 300,000.'],
    'Method': ['Structural: Frey–Serre–Ribet reduce the problem to semistable modularity; R = T (upper and lower bounds meet).', 'Quantitative squeeze [inference]: one-sided criterion ← main inequality ← Theorems A, B (upper bounds) and C (lower bound: integrality).'],
    'Verification': ['Six referees found a gap, repaired a year later; thirty years of generalization and teaching; machine-checked in 2026.', 'The Lean kernel and #print axioms; Statements.lean depends only on Mathlib; humans then tidy it up and write guides.'],
    'Who did what': ['Proved by humans (Wiles, seven years alone, + Taylor); in 2026 a machine wrote the proof out in full (humans set the direction).', 'Alpöge and Claude produced the proof together; the community (Sernau and others) produced a readable version, and tutorials and videos help humans understand it.'],
    'Shared tools': ['Modular forms, Hecke operators, Galois representations, Ribet’s methods, p-adic numbers, integrality (p ∤ v₂(Δ)).', 'Modular forms and theta series, Hecke matrices, Galois representations and Selmer groups, the product formula, integrality (a nonzero integer is ≥ 1).']
  };
  GRHW.register('ch18-compare', (root, H) => {
    const bar = H.el(root, 'div'); bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:.4em 0'; let sel = 'Method'; const btns = {};
    const grid = H.el(root, 'div'); grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
    const a = H.el(grid, 'div', 'out'), b = H.el(grid, 'div', 'out');
    a.style.cssText = b.style.cssText = 'padding:10px;border-radius:8px;min-height:5em';
    a.style.background = '#fde3c6'; b.style.background = '#e8eefc';
    Object.keys(D).forEach(k => { const x = H.el(bar, 'button', null, k); x.style.cssText = 'padding:4px 10px;border-radius:6px;border:1px solid #888;cursor:pointer;font-size:13px'; x.onclick = () => { sel = k; draw(); }; btns[k] = x; });
    function draw() { for (const k in btns) { btns[k].style.background = k === sel ? '#333' : '#fff'; btns[k].style.color = k === sel ? '#fff' : '#333'; } a.innerHTML = '<b>Fermat’s Last Theorem</b><br>' + D[sel][0]; b.innerHTML = '<b>GRH</b><br>' + D[sel][1]; }
    draw();
  });
})();
