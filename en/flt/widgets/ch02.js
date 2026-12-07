(function () {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  GRHW.register('ch02-sqrt2', (root, H) => {
    const starts = [[3, 2], [7, 5], [17, 12], [41, 29], [99, 70], [239, 169], [577, 408], [1393, 985], [10, 7], [24, 17], [58, 41]];
    let k = 4;
    const s = H.slider(root, 'starting point', 0, starts.length - 1, 1, 4, v => { k = v; draw(); });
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
      ctx.fillStyle = '#555'; ctx.fillText('numbers at the bottom: p² − 2q²', w - 140, h - 6); ctx.fillText('height: q (log scale)', 50, 18);
      out.innerHTML = `Starting from (${starts[k]}), ${path.length - 1} steps lead down to (${path[path.length - 1]}). The p/q are coarser and coarser approximations of √2; the invariant p² − 2q² stays ±${Math.abs(starts[k][0] ** 2 - 2 * starts[k][1] ** 2)} and is never 0. If p² = 2q² really held, this staircase would go on forever, but a positive integer q cannot keep getting smaller.`;
    }
    s.fire();
  });

  GRHW.register('ch02-congruent', (root, H) => {
    const known = [5, 6, 7, 13, 14, 15, 21, 22, 23, 29, 30, 31, 34, 37, 38, 39, 41, 46, 47, 53, 55, 61, 62, 65, 69, 70, 71, 77, 78, 79];
    function sqf(x) { let r = 1, s = 1; for (let d = 2; d * d <= x; d++) { while (x % (d * d) === 0) { x /= d * d; s *= d; } } return [x, s]; }
    let M = 60;
    const sl = H.slider(root, 'enumerate m ≤', 5, 400, 5, 60, v => { M = v; draw(); });
    const grid = H.el(root, 'div'); grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin:.5em 0';
    const out = H.el(root, 'div', 'out'); out.style.minHeight = '4.5em';
    let found = {}, sel = 6;
    function show(N) {
      sel = N; const f = found[N];
      if (f) {
        const { m, n, s } = f; const a = m * m - n * n, b = 2 * m * n, c = m * m + n * n;
        out.innerHTML = `N = ${N}: take (m, n) = (${m}, ${n}); the triangle (${a}, ${b}, ${c}) has area ${a * b / 2} = ${N} × ${s}². Dividing all sides by ${s}: (${a}/${s}, ${b}/${s}, ${c}/${s}), with area exactly ${N}.`;
      } else if (known.includes(N)) out.innerHTML = `N = ${N} is a congruent number, but no triangle was found with m ≤ ${M}. Try a larger m. Some congruent numbers have enormous triangles: for 157, the numerator and denominator of the hypotenuse of the simplest triangle each have more than forty digits.`;
      else out.innerHTML = `N = ${N}: nothing found in the search range. ${N} is known ${[1, 2, 3, 10, 11, 17, 19, 26, 33, 35, 42, 43, 51, 57, 58, 59, 66, 67, 73, 74].includes(N) ? '<b>not</b> to be a congruent number (N = 1 is Fermat’s right-triangle theorem)' : 'to be not squarefree, or outside this table'}.`;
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
    H.el(root, 'div', 'out', 'Squares: the squarefree N below 80. Dark orange = triangle found; light orange = known congruent number but not found in the current range; grey = not a congruent number. Click a square to see the triangle.');
    sl.fire();
  });
})();
