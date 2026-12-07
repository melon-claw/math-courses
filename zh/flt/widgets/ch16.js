(function () {
  GRHW.register('ch16-route', (root, H) => {
    const ctl = H.el(root, 'div', 'ctl'); H.el(ctl, 'span', null, 'n = '); const inp = H.el(ctl, 'input'); inp.type = 'number'; inp.value = 2026; inp.style.width = '8em';
    const out = H.el(root, 'div', 'out');
    const fac = n => { const f = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { f.push(d); n /= d; } if (n > 1) f.push(n); return f; };
    function draw() {
      const n = Math.floor(+inp.value);
      if (!(n >= 3) || n > 1e12) { out.innerHTML = '请输入 3 到 10¹² 之间的整数（n = 1、2 有解：n = 2 就是勾股数，第 1 章）。'; return; }
      const f = fac(n); const odd = [...new Set(f.filter(p => p > 2))]; let h = `n = ${n} = ${f.join(' × ')}。<br>`;
      const routes = [];
      if (n % 4 === 0) routes.push('<b>4 | n</b>：由 n = 4 的情形（Fermat 的无穷递降，第 2 章）推出。');
      if (odd.includes(3)) routes.push('<b>3 | n</b>：由 n = 3 的情形（Euler，Z[ω] 中的递降，第 3 章）推出。');
      const big = odd.filter(p => p >= 5);
      if (big.length) { const p = big[0]; routes.push(`<b>${p} | n</b>：由 p = ${p} 的情形推出：Frey 曲线 y² = x(x − a^${p})(x + b^${p})（第 13 章）⇒ Wiles 模性（第 14–15 章）⇒ Ribet 降到水平 2（第 13 章）⇒ S₂(Γ₀(2)) = 0（第 9 章）。` + (p <= 7 ? ` 另有经典证明（p = ${p} 是正则素数，Kummer，第 4 章）。` : '')); }
      if (!routes.length) routes.push('（n 是 2 的幂且 4 ∤ n，只可能是 n = 2，但 n ≥ 3。）');
      out.innerHTML = h + routes.map(r => '• ' + r).join('<br>') + (routes.length > 1 ? '<br>任何一条路都够了。' : '');
    }
    inp.oninput = draw; draw();
  });
  const N = {
    flt: [340, 20, '费马大定理', '新', '对 n ≥ 3，xⁿ + yⁿ = zⁿ 无正整数解。', '第 16 章'],
    n4: [80, 20, 'n = 4', '旧', 'Fermat（约 1640）：无穷递降。', '第 2 章'],
    n3: [190, 20, 'n = 3', '旧', 'Euler（1770）：Z[ω] 中递降。', '第 3 章'],
    D: [560, 20, 'S₂(Γ₀(2)) = 0', '旧', 'X₀(2) 亏格 0（亏格公式）。', '第 9 章'],
    R: [470, 110, 'Ribet 降水平', '新', 'Ribet（1986 证，1990 发表）：ε 猜想。', '第 13 章'],
    W: [250, 110, '半稳定模性', '新', 'Wiles、Taylor–Wiles（1995）。', '第 14–15 章'],
    F: [620, 110, 'Frey 曲线', '新', 'Frey（1984–86）、Serre（1985–87）：半稳定，导子 rad(abc)，ρ̄ 在奇 ℓ | abc 非分歧。', '第 13 章'],
    Mz: [560, 200, 'Mazur 不可约性', '旧', 'Mazur（1977–78）：有理同源定理。', '第 7 章'],
    Tt: [660, 200, 'Tate 曲线', '旧', 'Tate（1959）：乘法型约化的单值化。', '第 13 章'],
    Sh: [540, 255, 'Shimura 曲线 / Ihara', '旧', 'Čerednik–Drinfeld 约化；Ihara 引理（1975）。', '第 13 章'],
    W1: [60, 200, '起点：L–T', '旧', 'Langlands（1980）– Tunnell（1981）：ρ̄₃ 模。', '第 14 章'],
    W2: [180, 200, 'R = T（极小）', '新', 'Taylor–Wiles 拼接（1994）。', '第 15 章'],
    W3: [300, 200, '数值判据归纳', '新', 'Wiles：Selmer 与同余模同步增长。', '第 14–15 章'],
    W4: [140, 290, '3–5 技巧', '新', 'Wiles：X(5) 扭转、Hilbert 不可约性、X₀(15)。', '第 14 章'],
    Mzd: [260, 290, 'Mazur 形变理论', '旧', 'Mazur（1989）：普遍形变环。', '第 14 章'],
    ES: [400, 300, 'Eichler–Shimura–Deligne', '旧', '新形式的 Galois 表示。', '第 10、12 章'],
    Lb: [70, 360, 'Langlands 基变换', '旧', '迹公式（1980）。', '第 14 章']
  };
  const E = [['n4', 'flt'], ['n3', 'flt'], ['D', 'flt'], ['R', 'flt'], ['W', 'flt'], ['F', 'flt'], ['F', 'R'], ['Mz', 'R'], ['Tt', 'F'], ['Sh', 'R'], ['W1', 'W'], ['W2', 'W'], ['W3', 'W'], ['W4', 'W'], ['Mzd', 'W2'], ['ES', 'W2'], ['ES', 'R'], ['Sh', 'W3'], ['Lb', 'W1'], ['W1', 'W4'], ['Mz', 'F']];
  GRHW.register('ch16-graph', (root, H) => {
    const cv = H.canvas(root, 720, 420); const out = H.el(root, 'div', 'out'); let sel = 'W';
    const anc = k => { const s = new Set([k]); let ch = true; while (ch) { ch = false; for (const [a, b] of E) if (s.has(b) && !s.has(a)) { s.add(a); ch = true; } } return s; };
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); const A = anc(sel);
      for (const [a, b] of E) { const [x1, y1] = N[a], [x2, y2] = N[b]; ctx.strokeStyle = A.has(a) && A.has(b) ? '#c2620c' : '#ccc'; ctx.lineWidth = A.has(a) && A.has(b) ? 2 : 1; ctx.beginPath(); ctx.moveTo(x1, y1 + 14); ctx.lineTo(x2, y2 + 14); ctx.stroke(); }
      ctx.lineWidth = 1;
      for (const k in N) { const [x, y, t, kind] = N[k]; ctx.font = '12px sans-serif'; const tw = ctx.measureText(t).width + 16; ctx.fillStyle = k === sel ? '#c2620c' : (kind === '新' ? '#fde3c6' : '#e8eefc'); ctx.strokeStyle = A.has(k) ? '#c2620c' : '#999'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y, tw, 28, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = k === sel ? '#fff' : '#222'; ctx.textAlign = 'center'; ctx.fillText(t, x, y + 18); ctx.textAlign = 'left'; }
      ctx.font = '11px sans-serif'; ctx.fillStyle = '#fde3c6'; ctx.fillRect(10, h - 16, 12, 10); ctx.fillStyle = '#333'; ctx.fillText('为费马新造（1984–1995）', 26, h - 7); ctx.fillStyle = '#e8eefc'; ctx.fillRect(200, h - 16, 12, 10); ctx.fillStyle = '#333'; ctx.fillText('已有的地基', 216, h - 7);
      const [, , t, kind, d, c] = N[sel]; out.innerHTML = `<b>${t}</b>（${kind === '新' ? '为费马新造' : '已有的地基'}，${c}）：${d}<br>橙色边：它依赖的全部节点（共 ${A.size - 1} 个）。`;
    }
    cv.c.addEventListener('click', ev => { const r = cv.c.getBoundingClientRect(); const x = (ev.clientX - r.left) * cv.w / r.width, y = (ev.clientY - r.top) * cv.h / r.height; let b = null, bd = 1e9; for (const k in N) { const d = Math.hypot(N[k][0] - x, N[k][1] + 14 - y); if (d < bd) { bd = d; b = k; } } if (bd < 70) { sel = b; draw(); } });
    draw();
  });
})();
