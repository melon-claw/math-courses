(function () {
  const F = [[1637, 'Fermat 写下页边批注'], [1770, 'Euler：n = 3'], [1847, 'Kummer：正则素数'], [1984, 'Frey 曲线'], [1986, 'Ribet 定理'], [1993, '剑桥演讲；缺口'], [1994, 'Taylor–Wiles 修补'], [1995, 'Annals 发表'], [2024, 'Mathlib n = 3；Imperial 项目启动'], [2026.68, 'Claude 11 天完成 Lean 形式化']];
  const G = [[1859, 'Riemann 的论文'], [1896, '素数定理（Hadamard、de la Vallée Poussin）'], [1914, 'Hardy：临界线上无穷多零点'], [1942, 'Selberg：正比例零点在线上'], [1974, 'Levinson：至少 1/3'], [2026.89, 'Alpöge–Claude：Lean 验证的证明'], [2026.9, 'grh-lean 可读版（社区整理）']];
  GRHW.register('ch18-timelines', (root, H) => {
    const cv = H.canvas(root, 680, 190); const out = H.el(root, 'div', 'out'); let sel = ['F', F.length - 1];
    const X = y => { const t = y < 1980 ? (y - 1630) / 350 * 0.55 : 0.55 + (y - 1980) / 50 * 0.43; return 20 + t * 640; };
    const pts = [];
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); pts.length = 0;
      [['F', F, 55, '#c2620c', '费马'], ['G', G, 135, '#3b5fae', 'GRH']].forEach(([k, L, y, col, name]) => {
        ctx.strokeStyle = '#bbb'; ctx.beginPath(); ctx.moveTo(20, y); ctx.lineTo(w - 20, y); ctx.stroke();
        ctx.fillStyle = col; ctx.font = 'bold 12px sans-serif'; ctx.fillText(name, 20, y - 28);
        L.forEach((e, i) => { const x = X(e[0]); const s = sel[0] === k && sel[1] === i; ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, s ? 8 : 5, 0, 7); ctx.fill(); pts.push([x, y, k, i]); });
      });
      ctx.strokeStyle = '#ddd'; ctx.setLineDash([4, 4]); const xb = X(1980); ctx.beginPath(); ctx.moveTo(xb, 15); ctx.lineTo(xb, 170); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#888'; ctx.font = '10px sans-serif'; [1650, 1750, 1850, 1950].forEach(y => ctx.fillText(y, X(y) - 12, 180)); [1990, 2000, 2010, 2020].forEach(y => ctx.fillText(y, X(y) - 12, 180)); ctx.fillText('← 1980 后放大 →', xb - 40, 14);
      const L = sel[0] === 'F' ? F : G; const e = L[sel[1]]; out.innerHTML = `<b>${Math.floor(e[0])}</b>　${e[1]}（${sel[0] === 'F' ? '费马' : 'GRH'}）`;
    }
    cv.c.addEventListener('click', ev => { const r = cv.c.getBoundingClientRect(); const x = (ev.clientX - r.left) * cv.w / r.width, y = (ev.clientY - r.top) * cv.h / r.height; let b = null, bd = 1e9; for (const p of pts) { const d = Math.hypot(p[0] - x, p[1] - y); if (d < bd) { bd = d; b = p; } } if (b && bd < 30) { sel = [b[2], b[3]]; draw(); } });
    draw();
  });
  const D = {
    '时间': ['1637 年提出，1994 年证明（357 年），2026 年机器验证（又 31 年）。', '1859 年提出 ζ 的情形，2026 年 11 月公布证明，证明一出现就经过 Lean 验证。'],
    '篇幅': ['Annals 129 页；完整基础估计数千页；Lean 约 1300 万行。', '原始 Lean 约 1740 万行；社区紧凑版约 7.6 万行、可读版约 30 万行。'],
    '方法': ['结构性：Frey–Serre–Ribet 把问题化为半稳定模性；R = T（上下界相遇）。', '定量夹逼【推断】：单侧判据 ← 主不等式 ← 定理 A、B（上界）与 C（下界：整性）。'],
    '验证': ['六位审稿人，发现缺口，一年后修补；三十年的推广与教学；2026 年机器检查。', 'Lean 内核与 #print axioms；Statements.lean 只依赖 Mathlib；人类随后整理与导读。'],
    '人机分工': ['人类证明（Wiles 七年独自工作 + Taylor）；机器在 2026 年把证明写全（人类给方向）。', 'Alpöge 与 Claude 合作给出证明；社区（Sernau 等）整理可读版本，教程与视频帮助人类理解。'],
    '共同工具': ['模形式、Hecke 算子、Galois 表示、Ribet 的方法、p 进数、整性（p ∤ v₂(Δ)）。', '模形式与 theta、Hecke 矩阵、Galois 表示与 Selmer 群、乘积公式、整性（非零整数 ≥ 1）。']
  };
  GRHW.register('ch18-compare', (root, H) => {
    const bar = H.el(root, 'div'); bar.style.cssText = 'display:flex;flex-wrap:wrap;gap:6px;margin:.4em 0'; let sel = '方法'; const btns = {};
    const grid = H.el(root, 'div'); grid.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:10px';
    const a = H.el(grid, 'div', 'out'), b = H.el(grid, 'div', 'out');
    a.style.cssText = b.style.cssText = 'padding:10px;border-radius:8px;min-height:5em';
    a.style.background = '#fde3c6'; b.style.background = '#e8eefc';
    Object.keys(D).forEach(k => { const x = H.el(bar, 'button', null, k); x.style.cssText = 'padding:4px 10px;border-radius:6px;border:1px solid #888;cursor:pointer;font-size:13px'; x.onclick = () => { sel = k; draw(); }; btns[k] = x; });
    function draw() { for (const k in btns) { btns[k].style.background = k === sel ? '#333' : '#fff'; btns[k].style.color = k === sel ? '#fff' : '#333'; } a.innerHTML = '<b>费马大定理</b><br>' + D[sel][0]; b.innerHTML = '<b>GRH</b><br>' + D[sel][1]; }
    draw();
  });
})();
