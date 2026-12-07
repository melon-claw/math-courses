(function () {
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const mod = (a, p) => ((a % p) + p) % p;
  function count(c, p) {
    const [a1, a2, a3, a4, a6] = c; let n = 1;
    if (p === 2 || p === 3) { for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y * y + a1 * x * y + a3 * y - (x * x * x + a2 * x * x + a4 * x + a6), p) === 0) n++; return n; }
    const sq = new Int8Array(p).fill(-1); sq[0] = 0; for (let y = 1; y < p; y++) sq[(y * y) % p] = 1;
    for (let x = 0; x < p; x++) { const x2 = (x * x) % p, x3 = (x2 * x) % p; const r = mod(4 * mod(x3 + a2 * x2 + a4 * x + a6, p) + mod(a1 * x + a3, p) ** 2, p); n += 1 + sq[r]; }
    return n;
  }
  function eta(spec, M) {
    let s = 0; for (const [m, e] of spec) s += m * e; s /= 24;
    const P = new Array(M + 1).fill(0); P[0] = 1;
    for (const [m, e] of spec) for (let n = 1; m * n <= M; n++) for (let r = 0; r < e; r++) for (let i = M; i >= m * n; i--) P[i] -= P[i - m * n];
    const c = new Array(M + 1).fill(0); for (let i = 0; i + s <= M; i++) c[i + s] = P[i]; return c;
  }
  const CUR = [
    [11, 'y² + y = x³ − x²', [0, -1, 1, 0, 0], [[1, 2], [11, 2]]],
    [14, 'y² + xy + y = x³ + 4x − 6', [1, 0, 1, 4, -6], [[1, 1], [2, 1], [7, 1], [14, 1]]],
    [15, 'y² + xy + y = x³ + x² − 10x − 10', [1, 1, 1, -10, -10], [[1, 1], [3, 1], [5, 1], [15, 1]]],
    [20, 'y² = x³ + x² + 4x + 4', [0, 1, 0, 4, 4], [[2, 2], [10, 2]]],
    [24, 'y² = x³ − x² − 4x + 4', [0, -1, 0, -4, 4], [[2, 1], [4, 1], [6, 1], [12, 1]]],
    [27, 'y² + y = x³ − 7', [0, 0, 1, 0, -7], [[3, 2], [9, 2]]],
    [32, 'y² = x³ − x', [0, 0, 0, -1, 0], [[4, 2], [8, 2]]],
    [36, 'y² = x³ + 1', [0, 0, 0, 0, 1], [[6, 4]]]
  ];
  GRHW.register('ch10-table', (root, H) => {
    let ci = 0, P = 200;
    const ctl = H.el(root, 'div', 'ctl'); const sel = H.el(ctl, 'select'); CUR.forEach((c, i) => { const o = H.el(sel, 'option', null, `conductor ${c[0]}: ${c[1]}`); o.value = i; }); sel.onchange = () => { ci = +sel.value; draw(); };
    const s = H.slider(root, 'compare up to p ≤', 50, 2000, 50, 200, v => { P = v; draw(); });
    const out = H.el(root, 'div', 'out'); const box = H.el(root, 'div'); box.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin-top:.4em';
    function draw() {
      const [N, name, c, spec] = CUR[ci]; const e = eta(spec, P); let ok = 0, tot = 0; box.innerHTML = '';
      for (let p = 2; p <= P; p++) {
        if (!isP(p)) continue; if (N % p === 0) continue; tot++;
        const ae = p + 1 - count(c, p), af = e[p]; if (ae === af) ok++;
        const d = H.el(box, 'span'); d.style.cssText = `font:11px sans-serif;padding:2px 4px;border-radius:4px;background:${ae === af ? '#e7f3ea' : '#fde2e2'}`; d.textContent = `a${p}=${ae}`;
      }
      out.innerHTML = `The curve ${name} of conductor ${N}: of the ${tot} good primes p ≤ ${P}, the a<sub>p</sub> from point counting equal the modular form coefficients for <b>${ok}</b>.` + (N === 32 ? ' This is the curve of Fermat’s n = 4 (Chapter 2).' : '');
    }
    s.fire();
  });

  GRHW.register('ch10-bsd', (root, H) => {
    const C = [['11a: y² + y = x³ − x² (rank 0)', [0, -1, 1, 0, 0], 11, '#2f8f46'], ['37a: y² + y = x³ − x (rank 1)', [0, 0, 1, -1, 0], 37, '#1d4ed8'], ['389a: y² + y = x³ + x² − 2x (rank 2)', [0, 1, 1, -2, 0], 389, '#c2620c'], ['5077a: y² + y = x³ − 7x + 6 (rank 3)', [0, 0, 1, -7, 6], 5077, '#8a3b12']];
    let X = 6000;
    const s = H.slider(root, 'prime limit X', 1000, 30000, 1000, 6000, v => { X = v; draw(); });
    const cv = H.canvas(root, 680, 320); const out = H.el(root, 'div', 'out');
    function draw() {
      const series = C.map(([n, c, N, col]) => { let L = 0; const pts = []; for (let p = 2; p <= X; p++) { if (!isP(p) || N % p === 0) continue; L += Math.log(count(c, p) / p); pts.push([Math.log(Math.log(p)), L]); } return { pts, col, n }; });
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      const xs = series.flatMap(s => s.pts.map(p => p[0])), ys = series.flatMap(s => s.pts.map(p => p[1]));
      const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys, 0), y1 = Math.max(...ys);
      const Xp = x => 50 + (w - 70) * (x - x0) / (x1 - x0), Yp = y => h - 30 - (h - 50) * (y - y0) / (y1 - y0);
      ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.moveTo(50, 10); ctx.lineTo(50, h - 30); ctx.lineTo(w - 10, h - 30); ctx.stroke();
      ctx.font = '11px sans-serif'; ctx.fillStyle = '#555'; ctx.fillText('ln ∏ #E(F_p)/p', 56, 16); ctx.fillText('ln ln p', w - 50, h - 12);
      series.forEach((s, i) => { ctx.strokeStyle = s.col; ctx.lineWidth = 1.6; ctx.beginPath(); s.pts.forEach((p, j) => j ? ctx.lineTo(Xp(p[0]), Yp(p[1])) : ctx.moveTo(Xp(p[0]), Yp(p[1]))); ctx.stroke(); ctx.fillStyle = s.col; ctx.fillText(s.n, 60, 32 + 14 * i); });
      ctx.lineWidth = 1;
      // slopes over last half
      const sl = series.map(s => { const n = s.pts.length, a = s.pts[Math.floor(n / 2)], b = s.pts[n - 1]; return ((b[1] - a[1]) / (b[0] - a[0])).toFixed(2); });
      out.innerHTML = `The picture Birch and Swinnerton-Dyer saw on EDSAC: ∏ #E(F<sub>p</sub>)/p behaves roughly like C·(ln X)<sup>r</sup>, so plotted against ln ln p the slope of the second half should approach the rank r. Current slopes: ${sl.join(', ')} (convergence is slow; try a larger X).`;
    }
    s.fire();
  });
})();
