(function () {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  GRHW.register('ch02-sqrt2', (root, H) => {
    const starts = [[3, 2], [7, 5], [17, 12], [41, 29], [99, 70], [239, 169], [577, 408], [1393, 985], [10, 7], [24, 17], [58, 41]];
    let k = 4;
    const s = H.slider(root, '起点编号', 0, starts.length - 1, 1, 4, v => { k = v; draw(); });
    const cv = H.canvas(root, 700, 300); const out = H.el(root, 'div', 'out');
    function draw() {
      let [p, q] = starts[k]; const path = [[p, q]];
      while (q > 1 && path.length < 20) { [p, q] = [2 * q - p, p - q]; path.push([p, q]); if (q <= 0) break; }
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      const qmax = path[0][1], L = Math.log(qmax + 1);
      const X = i => 50 + i * (w - 100) / Math.max(1, path.length - 1), Y = q => h - 40 - (h - 80) * Math.log(q + 1) / L;
      ctx.strokeStyle = '#ccc'; ctx.beginPath(); ctx.moveTo(40, h - 40); ctx.lineTo(w - 20, h - 40); ctx.stroke();
      ctx.strokeStyle = '#c2620c'; ctx.lineWidth = 2; ctx.beginPath();
      path.forEach(([p, q], i) => { const x = X(i), y = Y(q); if (i) { ctx.lineTo(x, Y(path[i - 1][1])); ctx.lineTo(x, y); } else ctx.moveTo(x, y); }); ctx.stroke(); ctx.lineWidth = 1;
      ctx.font = '12px sans-serif';
      path.forEach(([p, q], i) => {
        const inv = p * p - 2 * q * q;
        ctx.fillStyle = '#8a3b12'; ctx.beginPath(); ctx.arc(X(i), Y(q), 4, 0, 7); ctx.fill();
        ctx.fillStyle = '#1f2328'; ctx.fillText(`(${p},${q})`, X(i) - 18, Y(q) - 10);
        ctx.fillStyle = inv > 0 ? '#2f8f46' : '#1d4ed8'; ctx.fillText(`${inv > 0 ? '+' : ''}${inv}`, X(i) - 8, h - 22);
      });
      ctx.fillStyle = '#555'; ctx.fillText('底部数字：p² − 2q²', w - 140, h - 6); ctx.fillText('高度：q（对数刻度）', 50, 18);
      out.innerHTML = `从 (${starts[k]}) 出发，${path.length - 1} 步降到 (${path[path.length - 1]})。p/q 依次是 √2 越来越粗糙的近似；不变量 p² − 2q² 一直是 ±${Math.abs(starts[k][0] ** 2 - 2 * starts[k][1] ** 2)}，从不为 0。如果真有 p² = 2q²，这条楼梯就会永远走下去，而正整数 q 不可能永远变小。`;
    }
    s.fire();
  });

  GRHW.register('ch02-congruent', (root, H) => {
    const known = [5, 6, 7, 13, 14, 15, 21, 22, 23, 29, 30, 31, 34, 37, 38, 39, 41, 46, 47, 53, 55, 61, 62, 65, 69, 70, 71, 77, 78, 79];
    function sqf(x) { let r = 1, s = 1; for (let d = 2; d * d <= x; d++) { while (x % (d * d) === 0) { x /= d * d; s *= d; } } return [x, s]; }
    let M = 60;
    const sl = H.slider(root, '枚举 m ≤', 5, 400, 5, 60, v => { M = v; draw(); });
    const grid = H.el(root, 'div'); grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin:.5em 0';
    const out = H.el(root, 'div', 'out'); out.style.minHeight = '4.5em';
    let found = {}, sel = 6;
    function show(N) {
      sel = N; const f = found[N];
      if (f) {
        const { m, n, s } = f; const a = m * m - n * n, b = 2 * m * n, c = m * m + n * n;
        out.innerHTML = `N = ${N}：取 (m, n) = (${m}, ${n})，三角形 (${a}, ${b}, ${c}) 的面积 = ${a * b / 2} = ${N} × ${s}²。三边同除以 ${s}：(${a}/${s}, ${b}/${s}, ${c}/${s})，面积恰为 ${N}。`;
      } else if (known.includes(N)) out.innerHTML = `N = ${N} 是同余数，但在 m ≤ ${M} 的范围里还没找到它的三角形。增大 m 试试。有些同余数的三角形非常大，比如 157 的最简三角形，斜边的分子分母都有四十多位。`;
      else out.innerHTML = `N = ${N}：在搜索范围内没找到。已知 ${N} ${[1, 2, 3, 10, 11, 17, 19, 26, 33, 35, 42, 43, 51, 57, 58, 59, 66, 67, 73, 74].includes(N) ? '<b>不是</b>同余数（N = 1 就是费马的直角三角形定理）' : '不是无平方因子数，或不在本表范围'}。`;
    }
    function draw() {
      found = {};
      for (let m = 2; m <= M; m++) for (let n = 1; n < m; n++) {
        if (gcd(m, n) !== 1 || (m - n) % 2 === 0) continue;
        const A = m * n * (m * m - n * n); if (!Number.isSafeInteger(A)) continue;
        const [N, s] = sqf(A);
        if (N <= 80 && (!found[N] || found[N].s > s)) found[N] = { m, n, s };
      }
      grid.innerHTML = '';
      for (let N = 1; N <= 80; N++) {
        if (sqf(N)[0] !== N) continue;
        const c = H.el(grid, 'span', null, String(N));
        const f = !!found[N], k = known.includes(N);
        c.style.cssText = `display:inline-block;width:2.4em;text-align:center;border-radius:4px;font:12px sans-serif;padding:3px 0;cursor:pointer;background:${f ? '#c2620c' : (k ? '#fde3c6' : '#eee')};color:${f ? '#fff' : '#333'}`;
        c.onclick = () => show(N);
      }
      show(sel);
    }
    H.el(root, 'div', 'out', '方块是 80 以内无平方因子的 N。深橙 = 已找到三角形；浅橙 = 已知是同余数但当前范围内没找到；灰 = 不是同余数。点方块看三角形。');
    sl.fire();
  });
})();
