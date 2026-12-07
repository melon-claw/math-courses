(function () {
  function plotCurve(ctx, a, b, X, Y, x0, x1, color) {
    const f = x => x * x * x + a * x + b; ctx.strokeStyle = color || '#1f2328'; ctx.lineWidth = 1.8;
    for (const s of [1, -1]) {
      ctx.beginPath(); let on = false; const N = 1600;
      for (let i = 0; i <= N; i++) {
        const x = x0 + (x1 - x0) * i / N, v = f(x);
        if (v >= 0) { const y = s * Math.sqrt(v); if (!on) { // refine start at root
            ctx.moveTo(X(x), Y(y)); on = true; } else ctx.lineTo(X(x), Y(y)); }
        else on = false;
      }
      ctx.stroke();
    }
    // close ovals near roots: draw tiny vertical joins
    ctx.lineWidth = 1;
  }
  function axes(ctx, w, h, X, Y) { ctx.strokeStyle = '#ccc'; ctx.beginPath(); ctx.moveTo(0, Y(0)); ctx.lineTo(w, Y(0)); ctx.moveTo(X(0), 0); ctx.lineTo(X(0), h); ctx.stroke(); }

  GRHW.register('ch05-shape', (root, H) => {
    let a = -3, b = 1;
    const s1 = H.slider(root, 'a', -6, 3, 0.1, -3, v => { a = v; draw(); });
    const s2 = H.slider(root, 'b', -4, 4, 0.1, 1, v => { b = v; draw(); });
    const cv = H.canvas(root, 640, 380); const out = H.el(root, 'div', 'out');
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const X = x => w / 2 + x * 70, Y = y => h / 2 - y * 45;
      axes(ctx, w, h, X, Y); plotCurve(ctx, a, b, X, Y, -4.5, 4.5);
      const D = -16 * (4 * a ** 3 + 27 * b * b);
      // real roots count
      let roots = 0; const f = x => x ** 3 + a * x + b; let prev = f(-10); for (let x = -10; x <= 10; x += 0.001) { const v = f(x); if (prev * v <= 0 && prev !== v) roots++; prev = v; }
      out.innerHTML = `Δ = −16(4a³ + 27b²) = ${D.toFixed(2)}. ` + (Math.abs(D) < 0.5 ? '<b>Δ ≈ 0: the cubic has a repeated root; the curve has a cusp or a self-crossing and is not an elliptic curve.</b>' : D > 0 ? 'Three real roots: the curve has two components (an “egg” and an infinite branch).' : 'One real root: a single component.');
    }
    s1.fire(); s2.fire();
  });

  GRHW.register('ch05-add', (root, H) => {
    let a = -2, b = 2, P = null, Q = null, turn = 0;
    const s1 = H.slider(root, 'a', -5, 2, 1, -2, v => { a = v; P = Q = null; draw(); });
    const s2 = H.slider(root, 'b', -3, 4, 1, 2, v => { b = v; P = Q = null; draw(); });
    const ctl = H.el(root, 'div', 'ctl'); const bt = H.el(ctl, 'button', null, 'set Q = P (tangent, compute 2P)'); const bc = H.el(ctl, 'button', null, 'clear');
    H.el(ctl, 'span', 'out', 'Click near the curve: first click chooses P, second chooses Q.');
    const cv = H.canvas(root, 640, 420); const out = H.el(root, 'div', 'out');
    const S = 60; const X = x => cv.w / 2 - 40 + x * S, Y = y => cv.h / 2 - y * S * 0.6;
    const f = x => x ** 3 + a * x + b;
    function add(P, Q) {
      if (!P) return Q; if (!Q) return P;
      const [x1, y1] = P, [x2, y2] = Q;
      if (Math.abs(x1 - x2) < 1e-9 && Math.abs(y1 + y2) < 1e-9) return null;
      const l = Math.abs(x1 - x2) < 1e-9 ? (3 * x1 * x1 + a) / (2 * y1) : (y2 - y1) / (x2 - x1);
      const x3 = l * l - x1 - x2; return [x3, l * (x1 - x3) - y1, l];
    }
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      axes(ctx, w, h, X, Y); plotCurve(ctx, a, b, X, Y, -6, 6);
      const dot = (p, c, t) => { ctx.fillStyle = c; ctx.beginPath(); ctx.arc(X(p[0]), Y(p[1]), 5, 0, 7); ctx.fill(); ctx.font = '13px sans-serif'; ctx.fillText(t, X(p[0]) + 8, Y(p[1]) - 8); };
      if (P) dot(P, '#1d4ed8', 'P'); if (Q) dot(Q, '#1d4ed8', P && Q && P[0] === Q[0] && P[1] === Q[1] ? '' : 'Q');
      if (P && Q) {
        const r = add(P, Q);
        if (!r) { ctx.strokeStyle = '#c2620c'; ctx.beginPath(); ctx.moveTo(X(P[0]), 0); ctx.lineTo(X(P[0]), h); ctx.stroke(); out.innerHTML = 'Q = −P: the line is vertical, the third intersection is the point at infinity O, so P + Q = O.'; return; }
        const [x3, y3, l] = r;
        ctx.strokeStyle = '#c2620c'; ctx.lineWidth = 1.5; ctx.beginPath(); const xa = -6, xb = 6; ctx.moveTo(X(xa), Y(l * (xa - P[0]) + P[1])); ctx.lineTo(X(xb), Y(l * (xb - P[0]) + P[1])); ctx.stroke(); ctx.lineWidth = 1;
        ctx.setLineDash([4, 3]); ctx.strokeStyle = '#8a3b12'; ctx.beginPath(); ctx.moveTo(X(x3), Y(-y3)); ctx.lineTo(X(x3), Y(y3)); ctx.stroke(); ctx.setLineDash([]);
        dot([x3, -y3], '#8a3b12', 'R'); dot([x3, y3], '#2f8f46', 'P + Q');
        out.innerHTML = `P = (${P[0].toFixed(3)}, ${P[1].toFixed(3)}), Q = (${Q[0].toFixed(3)}, ${Q[1].toFixed(3)}), slope λ = ${l.toFixed(3)}.<br>x₃ = λ² − x₁ − x₂ = ${x3.toFixed(3)}, P + Q = (${x3.toFixed(3)}, ${y3.toFixed(3)}). Check: y² − (x³ + ax + b) = ${(y3 * y3 - f(x3)).toExponential(1)}.`;
      } else out.textContent = '';
    }
    function pick(e) {
      const r = cv.c.getBoundingClientRect(); const mx = (e.clientX - r.left) * cv.w / r.width, my = (e.clientY - r.top) * cv.h / r.height;
      let best = null, bd = 1e9;
      for (let i = 0; i <= 3000; i++) { const x = -6 + 12 * i / 3000, v = f(x); if (v < 0) continue; for (const s of [1, -1]) { const y = s * Math.sqrt(v); const d = (X(x) - mx) ** 2 + (Y(y) - my) ** 2; if (d < bd) { bd = d; best = [x, y]; } } }
      if (!best || bd > 900) return;
      if (turn === 0) { P = best; Q = null; turn = 1; } else { Q = best; turn = 0; } draw();
    }
    cv.c.addEventListener('click', pick);
    bt.onclick = () => { if (P) { Q = P.slice(); turn = 0; draw(); } };
    bc.onclick = () => { P = Q = null; turn = 0; draw(); };
    s1.fire(); s2.fire();
    // initial example
    const xP = -1.5, xQ = 0.4; P = [xP, Math.sqrt(f(xP))]; Q = [xQ, -Math.sqrt(f(xQ))]; draw();
  });

  GRHW.register('ch05-multiples', (root, H) => {
    const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
    const fr = (n, d) => { if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
    const sub = (p, q) => fr(p[0] * q[1] - q[0] * p[1], p[1] * q[1]), mul = (p, q) => fr(p[0] * q[0], p[1] * q[1]), div = (p, q) => fr(p[0] * q[1], p[1] * q[0]);
    const I = n => [BigInt(n), 1n];
    function add(P, Q) {
      const [x1, y1] = P, [x2, y2] = Q; let l;
      if (x1[0] * x2[1] === x2[0] * x1[1]) { if (y1[0] * y2[1] === -y2[0] * y1[1]) return null; l = div(mul(I(3), mul(x1, x1)), mul(I(2), y1)); }
      else l = div(sub(y2, y1), sub(x2, x1));
      const x3 = sub(sub(mul(l, l), x1), x2); const y3 = sub(mul(l, sub(x1, x3)), y1); return [x3, y3];
    }
    const starts = [[-2, 3], [-1, 4], [2, 5], [4, 9], [8, 23], [43, 282], [52, 375]];
    let si = 0, K = 10;
    const s1 = H.slider(root, 'starting point P', 0, starts.length - 1, 1, 0, v => { si = v; draw(); });
    const s2 = H.slider(root, 'compute up to kP, k =', 2, 16, 1, 10, v => { K = v; draw(); });
    const cv = H.canvas(root, 640, 240); const tbl = H.el(root, 'div', 'out'); tbl.style.cssText = 'font-size:12px;max-height:260px;overflow:auto;word-break:break-all';
    function draw() {
      const P = [I(starts[si][0]), I(starts[si][1])]; const rows = []; let R = P;
      for (let k = 1; k <= K; k++) { if (k > 1) R = add(R, P); if (!R) break; rows.push([k, R]); }
      const hs = rows.map(([k, R]) => Math.max(R[0][0].toString().replace('-', '').length, R[0][1].toString().length));
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      const hm = Math.max(...hs), X = k => 40 + (k - 1) * (w - 70) / Math.max(1, K - 1), Y = v => h - 25 - (h - 45) * v / hm;
      ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.moveTo(40, 10); ctx.lineTo(40, h - 25); ctx.lineTo(w - 20, h - 25); ctx.stroke();
      // fit c*k^2
      const c = hs[hs.length - 1] / (K * K); ctx.strokeStyle = 'rgba(194,98,12,.5)'; ctx.setLineDash([4, 3]); ctx.beginPath(); for (let k = 1; k <= K; k += 0.1) { const v = c * k * k; k === 1 ? ctx.moveTo(X(k), Y(v)) : ctx.lineTo(X(k), Y(v)); } ctx.stroke(); ctx.setLineDash([]);
      hs.forEach((v, i) => { ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(X(i + 1), Y(v), 4, 0, 7); ctx.fill(); });
      ctx.fillStyle = '#555'; ctx.font = '11px sans-serif'; ctx.fillText('digits in numerator/denominator of x', 46, 18); ctx.fillText('k', w - 16, h - 10); ctx.fillText('dashed ∝ k²', w - 90, 18);
      tbl.innerHTML = rows.map(([k, R]) => `<b>${k}P</b>: x = ${R[0][0]}${R[0][1] === 1n ? '' : '/' + R[0][1]}`).join('<br>');
    }
    s1.fire(); s2.fire();
  });
})();
