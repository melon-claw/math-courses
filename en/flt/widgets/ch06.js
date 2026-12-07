(function () {
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  const PR = []; for (let n = 2; n < 5000; n++) if (isP(n)) PR.push(n);
  const mod = (a, p) => ((a % p) + p) % p;
  // count points (affine + O) on y^2 + a1xy + a3y = x^3 + a2x^2 + a4x + a6 over F_p
  function count(c, p) {
    const [a1, a2, a3, a4, a6] = c; let n = 1;
    if (p === 2 || p === 3) { for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y * y + a1 * x * y + a3 * y - (x * x * x + a2 * x * x + a4 * x + a6), p) === 0) n++; return n; }
    const sq = new Int8Array(p).fill(-1); sq[0] = 0; for (let y = 1; y < p; y++) sq[(y * y) % p] = 1;
    for (let x = 0; x < p; x++) { // (2y + a1x + a3)^2 = 4(x^3+a2x^2+a4x+a6) + (a1x+a3)^2
      const xm = x % p; const r = mod(4 * mod(((xm * xm) % p * xm) % p + a2 * ((xm * xm) % p) + a4 * xm + a6, p) + mod(a1 * xm + a3, p) ** 2, p);
      n += 1 + sq[r];
    }
    return n;
  }
  function disc(c) { const [a1, a2, a3, a4, a6] = c; const b2 = a1 * a1 + 4 * a2, b4 = 2 * a4 + a1 * a3, b6 = a3 * a3 + 4 * a6, b8 = a1 * a1 * a6 + 4 * a2 * a6 - a1 * a3 * a4 + a2 * a3 * a3 - a4 * a4; return -b2 * b2 * b8 - 8 * b4 ** 3 - 27 * b6 * b6 + 9 * b2 * b4 * b6; }

  GRHW.register('ch06-grid', (root, H) => {
    const ps = PR.filter(p => p >= 5 && p < 60); let p = 17, a = 2, b = 2;
    const s0 = H.slider(root, 'p', 0, ps.length - 1, 1, ps.indexOf(17), v => { p = ps[v]; draw(); });
    const s1 = H.slider(root, 'a', 0, 12, 1, 2, v => { a = v; draw(); });
    const s2 = H.slider(root, 'b', 0, 12, 1, 2, v => { b = v; draw(); });
    const cv = H.canvas(root, 480, 480); const out = H.el(root, 'div', 'out');
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); const S = (w - 40) / p; let n = 0;
      const sing = mod(-16 * (4 * a ** 3 + 27 * b * b), p) === 0;
      for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) {
        const on = mod(y * y - x * x * x - a * x - b, p) === 0; if (on) n++;
        ctx.fillStyle = on ? (sing ? '#c53030' : '#c2620c') : '#f0ede4'; ctx.fillRect(30 + x * S + 1, h - 30 - (y + 1) * S + 1, S - 2, S - 2);
      }
      ctx.strokeStyle = 'rgba(29,78,216,.4)'; ctx.setLineDash([3, 3]); ctx.beginPath(); ctx.moveTo(30, h - 30 - p * S / 2); ctx.lineTo(w - 10, h - 30 - p * S / 2); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle = '#555'; ctx.font = '11px sans-serif'; ctx.fillText('x →', w - 30, h - 12); ctx.fillText('y', 10, 20);
      const N = n + 1, ap = p + 1 - N;
      out.innerHTML = sing ? `p = ${p} divides the discriminant Δ = ${-16 * (4 * a ** 3 + 27 * b * b)}: bad reduction; the curve mod ${p} has a singular point (red).` :
        `#E(F<sub>${p}</sub>) = ${n} affine points + O = <b>${N}</b>; a<sub>p</sub> = p + 1 − ${N} = <b>${ap}</b>; Hasse bound 2√p ≈ ${(2 * Math.sqrt(p)).toFixed(2)}. The points are symmetric about the dashed line (y = p/2), because (x, y) and (x, −y) come in pairs.`;
    }
    s0.fire(); s1.fire(); s2.fire();
  });

  const CURVES = [
    ['y² + y = x³ − x² (conductor 11, non-CM)', [0, -1, 1, 0, 0]],
    ['y² = x³ + x + 1 (non-CM)', [0, 0, 0, 1, 1]],
    ['y² = x³ − x (CM, Z[i])', [0, 0, 0, -1, 0]],
    ['y² = x³ + 17 (CM, Z[ω])', [0, 0, 0, 0, 17]],
    ['y² = x(x − 1)(x + 8) (Frey type)', [0, 7, 0, -8, 0]]
  ];
  GRHW.register('ch06-hasse', (root, H) => {
    let ci = 0, P = 2000;
    const ctl = H.el(root, 'div', 'ctl'); const sel = H.el(ctl, 'select'); CURVES.forEach((c, i) => { const o = H.el(sel, 'option', null, c[0]); o.value = i; });
    sel.onchange = () => { ci = +sel.value; draw(); };
    const s = H.slider(root, 'prime limit', 200, 4900, 100, 2000, v => { P = v; draw(); });
    const cv = H.canvas(root, 680, 300), hv = H.canvas(root, 680, 200); const out = H.el(root, 'div', 'out');
    function draw() {
      const c = CURVES[ci][1], D = disc(c); const data = [];
      for (const p of PR) { if (p > P) break; if (D % p === 0) continue; data.push([p, p + 1 - count(c, p)]); }
      let { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      const ym = 2 * Math.sqrt(P), X = p => 40 + (w - 50) * p / P, Y = v => h / 2 - (h / 2 - 15) * v / ym;
      ctx.strokeStyle = '#ccc'; ctx.beginPath(); ctx.moveTo(40, h / 2); ctx.lineTo(w, h / 2); ctx.stroke();
      ctx.strokeStyle = '#c53030'; for (const sg of [1, -1]) { ctx.beginPath(); for (let p = 0; p <= P; p += P / 200) { const v = sg * 2 * Math.sqrt(p); p === 0 ? ctx.moveTo(X(p), Y(v)) : ctx.lineTo(X(p), Y(v)); } ctx.stroke(); }
      ctx.fillStyle = '#1d4ed8'; for (const [p, a] of data) ctx.fillRect(X(p) - 1, Y(a) - 1, 2.4, 2.4);
      ctx.fillStyle = '#555'; ctx.font = '11px sans-serif'; ctx.fillText('a_p (blue dots) and ±2√p (red lines)', 46, 14); ctx.fillText('p', w - 14, h / 2 - 4);
      // histogram of x = a_p/(2√p)
      ({ ctx, w, h } = hv); ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      const B = 24, cnt = new Array(B).fill(0); let zeros = 0;
      for (const [p, a] of data) { const x = a / (2 * Math.sqrt(p)); if (a === 0) zeros++; cnt[Math.min(B - 1, Math.floor((x + 1) / 2 * B))]++; }
      const n = data.length, cm = Math.max(...cnt) / n * B / 2;
      // Sato-Tate density in x: (2/π) sqrt(1-x^2)
      const ymax = Math.max(cm, 0.7);
      const XH = x => 40 + (w - 60) * (x + 1) / 2, YH = d => h - 25 - (h - 40) * d / ymax;
      cnt.forEach((k, i) => { const d = k / n * B / 2; ctx.fillStyle = 'rgba(29,78,216,.45)'; ctx.fillRect(XH(-1 + 2 * i / B) + 1, YH(d), (w - 60) / B - 2, h - 25 - YH(d)); });
      ctx.strokeStyle = '#c2620c'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -1; x <= 1.0001; x += 0.01) { const d = 2 / Math.PI * Math.sqrt(Math.max(0, 1 - x * x)); x === -1 ? ctx.moveTo(XH(x), YH(d)) : ctx.lineTo(XH(x), YH(d)); } ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = '#555'; ctx.fillText('−1', XH(-1) - 6, h - 8); ctx.fillText('0', XH(0) - 3, h - 8); ctx.fillText('1', XH(1) - 3, h - 8); ctx.fillText('histogram of a_p/(2√p); orange = Sato–Tate density (2/π)√(1−x²)', 46, 14);
      out.innerHTML = `${CURVES[ci][0]}: discriminant ${D}, ${n} good primes counted. Proportion with a<sub>p</sub> = 0: ${(100 * zeros / n).toFixed(1)}%. ` + (ci === 2 || ci === 3 ? 'This is a CM curve: about half of the a<sub>p</sub> are exactly 0 (the tall middle bar), so it does not follow Sato–Tate.' : 'A non-CM curve: the histogram hugs the semicircular Sato–Tate curve.');
    }
    s.fire();
  });

  GRHW.register('ch06-eta', (root, H) => {
    let P = 100;
    const s = H.slider(root, 'compare up to p ≤', 40, 1000, 10, 100, v => { P = v; draw(); });
    const out = H.el(root, 'div', 'out'); const box = H.el(root, 'div'); box.style.cssText = 'max-height:320px;overflow:auto;font:13px sans-serif';
    function draw() {
      const N = P; const poly = new Array(N + 1).fill(0); poly[0] = 1;
      for (let n = 1; n <= N; n++) for (const e of [n, n, 11 * n, 11 * n]) { if (e > N) continue; for (let i = N; i >= e; i--) poly[i] -= poly[i - e]; }
      const c = [0, -1, 1, 0, 0]; let rows = [], ok = 0, tot = 0;
      for (const p of PR) { if (p > P) break; const ae = p + 1 - count(c, p), af = poly[p - 1]; tot++; if (ae === af) ok++; rows.push(`<tr><td style="text-align:right;padding:0 .8em">${p}</td><td style="text-align:right;padding:0 .8em">${ae}</td><td style="text-align:right;padding:0 .8em">${af}</td><td>${ae === af ? '✓' : '✗'}</td></tr>`); }
      out.innerHTML = `Of the ${tot} primes p ≤ ${P}, the two sides agree for <b>${ok}</b>. (p = 11 is a bad prime; on the curve side we take the multiplicative-reduction value a<sub>11</sub> = 1, which also agrees.)`;
      box.innerHTML = `<table><tr><th>p</th><th>a_p (point count)</th><th>coefficient of q^p</th><th></th></tr>${rows.join('')}</table>`;
    }
    s.fire();
  });
})();
