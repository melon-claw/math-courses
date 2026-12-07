GRHW.register('ch00-near', (root, H) => {
  let n = 3, N = 120;
  const s1 = H.slider(root, '指数 n', 3, 8, 1, 3, v => { n = v; draw(); });
  const s2 = H.slider(root, '搜索上限 N', 20, 300, 10, 120, v => { N = v; draw(); });
  const out = H.el(root, 'div', 'out');
  const cv = H.canvas(root, 700, 260);
  const list = H.el(root, 'div', 'out');
  function draw() {
    const res = [];
    for (let x = 2; x <= N; x++) for (let y = x; y <= N; y++) {
      const s = Math.pow(x, n) + Math.pow(y, n);
      const z = Math.round(Math.pow(s, 1 / n));
      const d = BigInt(x) ** BigInt(n) + BigInt(y) ** BigInt(n) - BigInt(z) ** BigInt(n);
      const q = Math.abs(Number(d)) / Math.pow(x, n);   // 误差相对于较小的那一项
      res.push({ x, y, z, d, q });
    }
    res.sort((a, b) => a.q - b.q);
    const top = res.slice(0, 8);
    const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    const zmax = Math.round(Math.pow(2, 1 / n) * N) + 1, ymin = -1, ymax = 6;
    const X = z => 40 + (w - 60) * z / zmax, Y = v => h - 30 - (h - 50) * (Math.max(ymin, Math.min(v, ymax)) - ymin) / (ymax - ymin);
    ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.moveTo(40, 10); ctx.lineTo(40, h - 30); ctx.lineTo(w - 10, h - 30); ctx.stroke();
    ctx.fillStyle = '#555'; ctx.font = '11px sans-serif';
    for (let v = ymin; v <= ymax; v += 1) ctx.fillText(v, 22, Y(v) + 4);
    ctx.fillText('z', w - 20, h - 12); ctx.fillText('纵轴：−log₁₀( |x^n+y^n−z^n| / x^n )，越高越接近', 46, 20);
    for (const r of res) {
      if (r.q === 0) continue;
      ctx.fillStyle = 'rgba(29,78,216,0.25)'; ctx.fillRect(X(r.z) - 1, Y(-Math.log10(r.q)) - 1, 2, 2);
    }
    for (const r of top) { ctx.fillStyle = '#c2620c'; ctx.beginPath(); ctx.arc(X(r.z), Y(-Math.log10(r.q)), 4, 0, 7); ctx.fill(); }
    out.innerHTML = `在 2 ≤ x ≤ y ≤ ${N} 的 ${res.length} 组 (x, y) 中，恰好使 x<sup>${n}</sup>+y<sup>${n}</sup> 成为 ${n} 次方的组数：<b>${res.filter(r => r.d === 0n).length}</b>。误差按较小的一项 x<sup>${n}</sup> 来衡量，排除“2³ + 120³ ≈ 120³”这种平凡的接近。`;
    list.innerHTML = '最接近的 8 组（橙色点）：<br>' + top.map(r => {
      const d = r.d;
      return `${r.x}<sup>${n}</sup> + ${r.y}<sup>${n}</sup> = ${r.z}<sup>${n}</sup> ${d >= 0n ? '+' : '−'} ${(d >= 0n ? d : -d).toString()}`;
    }).join('<br>');
  }
  draw(); s1.fire();
});

GRHW.register('ch00-timeline', (root, H) => {
  const ev = [
    [1637, '费马页边注', '费马断言 n ≥ 3 无解，只留下“页边太窄”。', []],
    [1640, '费马：n = 4', '用无穷递降证明 x⁴ + y⁴ = z² 无解，从而 n = 4（以及所有 4 的倍数）成立。（第 2 章）', [4]],
    [1770, 'Euler：n = 3', 'Euler 在《代数》中给出 n = 3 的证明，用到 a² + 3b² 形式数的分解。（第 3 章）', [3, 4]],
    [1825, 'Dirichlet、Legendre：n = 5', '两人独立完成 n = 5。', [3, 4, 5]],
    [1839, 'Lamé：n = 7', 'Lamé 完成 n = 7。之后他尝试用分圆整数一次解决所有 p。', [3, 4, 5, 7]],
    [1847, 'Kummer：正则素数', 'Lamé 在巴黎科学院宣布“一般证明”；Liouville 指出唯一分解未必成立；Kummer 已经发现它确实会失败，并引入“理想数”，对所有正则素数证明了定理。100 以内的非正则素数只有 37、59、67。（第 4 章）', 'regular'],
    [1857, 'Kummer：p < 100', 'Kummer 进一步处理了 37、59、67（后人补了一些细节），至此 100 以内所有素数成立。', 'all100'],
    [1993, '计算机：p < 4×10⁶', 'Buhler、Crandall、Ernvall、Metsänkylä 用 Kummer 型判据在计算机上验证了 400 万以内的全部素数。但这仍然只是有限个。', 'all100'],
    [1994, 'Wiles：全部 n', 'Wiles（及 Taylor–Wiles）完成证明：对所有 n ≥ 3 成立。（第 13–16 章）', 'everything'],
    [2026, 'Claude：Lean 验证', '9 月 4 日，Anthropic 发布由 Claude 智能体在 11 天内写出的完整 Lean 证明，约 1300 万行，只用 Lean 的三条标准公理。（第 17 章）', 'everything']
  ];
  const irregular = [37, 59, 67];
  const primes = []; for (let p = 3; p < 100; p++) { let ok = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) ok = false; if (ok) primes.push(p); }
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 720 110'); svg.style.width = '100%';
  root.appendChild(svg);
  const X = i => 40 + i * 640 / (ev.length - 1);
  const line = document.createElementNS(NS, 'line'); line.setAttribute('x1', 20); line.setAttribute('x2', 700); line.setAttribute('y1', 60); line.setAttribute('y2', 60); line.setAttribute('stroke', '#999'); svg.appendChild(line);
  const info = H.el(root, 'div', 'out'); info.style.minHeight = '3.2em';
  const grid = H.el(root, 'div'); grid.style.display = 'flex'; grid.style.flexWrap = 'wrap'; grid.style.gap = '4px'; grid.style.marginTop = '.5em';
  const cells = {};
  const c4 = H.el(grid, 'span', null, '4'); cells[4] = c4;
  primes.forEach(p => cells[p] = H.el(grid, 'span', null, String(p)));
  Object.values(cells).forEach(c => { c.style.cssText = 'display:inline-block;width:2.2em;text-align:center;border-radius:4px;font:12px sans-serif;padding:2px 0'; });
  const legend = H.el(root, 'div', 'out', '方块：n = 4 与 100 以内的奇素数。橙色 = 已证明。最后一格代表“其余无穷多个”。');
  const rest = H.el(grid, 'span', null, '…∞'); rest.style.cssText = 'display:inline-block;width:3em;text-align:center;border-radius:4px;font:12px sans-serif;padding:2px 0';
  const dots = [];
  function sel(i) {
    const [y, t, d, k] = ev[i];
    info.innerHTML = `<b>${y} 年 · ${t}</b><br>${d}`;
    dots.forEach((c, j) => { c.setAttribute('fill', j === i ? '#8a3b12' : (j < i ? '#c2620c' : '#ddd')); c.setAttribute('r', j === i ? 8 : 6); });
    for (const n in cells) {
      const p = +n;
      let on = Array.isArray(k) ? k.includes(p) : (k === 'regular' ? (p === 4 || !irregular.includes(p)) : true);
      cells[n].style.background = on ? '#c2620c' : '#eee'; cells[n].style.color = on ? '#fff' : '#555';
    }
    rest.style.background = k === 'everything' ? '#c2620c' : '#eee'; rest.style.color = k === 'everything' ? '#fff' : '#555';
  }
  ev.forEach(([y, t], i) => {
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', X(i)); c.setAttribute('cy', 60); c.setAttribute('r', 6); c.style.cursor = 'pointer';
    c.addEventListener('click', () => sel(i)); svg.appendChild(c); dots.push(c);
    const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', X(i)); tx.setAttribute('y', i % 2 ? 90 : 40); tx.setAttribute('text-anchor', 'middle');
    tx.setAttribute('font-size', '11'); tx.setAttribute('font-family', 'sans-serif'); tx.textContent = y; tx.style.cursor = 'pointer'; tx.addEventListener('click', () => sel(i)); svg.appendChild(tx);
  });
  const ctl = H.el(root, 'div', 'ctl');
  let cur = 0;
  const b1 = H.el(ctl, 'button', null, '← 上一个'); const b2 = H.el(ctl, 'button', null, '下一个 →');
  b1.onclick = () => { cur = Math.max(0, cur - 1); sel(cur); }; b2.onclick = () => { cur = Math.min(ev.length - 1, cur + 1); sel(cur); };
  dots.forEach((d, i) => d.addEventListener('click', () => cur = i));
  sel(0);
});
