(function () {
  const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
  const Q = (n, d = 1n) => { n = BigInt(n); d = BigInt(d); if (d < 0n) { n = -n; d = -d; } const g = gcd(n, d) || 1n; return [n / g, d / g]; };
  const ad = (p, q) => Q(p[0] * q[1] + q[0] * p[1], p[1] * q[1]), sb = (p, q) => Q(p[0] * q[1] - q[0] * p[1], p[1] * q[1]);
  const ml = (p, q) => Q(p[0] * q[0], p[1] * q[1]), dv = (p, q) => Q(p[0] * q[1], p[1] * q[0]);
  const eq = (p, q) => p[0] === q[0] && p[1] === q[1], isZ = p => p[1] === 1n;
  const show = p => p[1] === 1n ? p[0].toString() : p[0] + '/' + p[1];
  function addW(P, R, A) { // general Weierstrass, A=[a1,a2,a3,a4,a6] as rationals
    const [a1, a2, a3, a4] = A;
    if (!P) return R; if (!R) return P;
    const [x1, y1] = P, [x2, y2] = R;
    if (eq(x1, x2)) {
      if (eq(ad(ad(y1, y2), ad(ml(a1, x2), a3)), Q(0))) return null;
      const num = sb(ad(ad(ml(Q(3), ml(x1, x1)), ml(Q(2), ml(a2, x1))), a4), ml(a1, y1));
      const den = ad(ad(ml(Q(2), y1), ml(a1, x1)), a3);
      var l = dv(num, den);
    } else var l = dv(sb(y2, y1), sb(x2, x1));
    const nu = sb(y1, ml(l, x1));
    const x3 = sb(sb(sb(ad(ml(l, l), ml(a1, l)), a2), x1), x2);
    const y3 = sb(sb(ml(Q(-1), ml(ad(l, a1), x3)), nu), a3);
    return [x3, y3];
  }
  GRHW.register('ch07-nagell', (root, H) => {
    let a = 0, b = 1;
    const s1 = H.slider(root, 'a', -10, 10, 1, 0, v => { a = v; draw(); });
    const s2 = H.slider(root, 'b', -10, 20, 1, 1, v => { b = v; draw(); });
    const out = H.el(root, 'div', 'out');
    function icbrtRoots(c) { const r = []; for (let x = -200; x <= 200; x++) if (x * x * x + a * x + b === c) r.push(x); return r; }
    function draw() {
      const D = 4 * a ** 3 + 27 * b * b;
      if (D === 0) { out.innerHTML = '4a³ + 27b² = 0: a singular curve, not an elliptic curve.'; return; }
      const ys = [0]; for (let y = 1; y * y <= Math.abs(D); y++) if (Math.abs(D) % (y * y) === 0) ys.push(y, -y);
      const A = [Q(0), Q(0), Q(0), Q(a), Q(b)];
      const lines = [], tors = [];
      for (const y of ys) for (const x of icbrtRoots(y * y)) {
        const P = [Q(x), Q(y)]; let R = P, k = 1, msg = '', path = [`(${x}, ${y})`];
        while (k < 13) {
          R = addW(R, P, A); k++;
          if (!R) { msg = `order <b>${k}</b>`; tors.push(k); break; }
          if (!isZ(R[0]) || !isZ(R[1])) { msg = `${k}P = (${show(R[0]).slice(0, 18)}${show(R[0]).length > 18 ? '…' : ''}, …) is not integral ⇒ <b>infinite order</b>`; break; }
          const yy = Number(R[1][0]); if (yy !== 0 && Math.abs(D) % (yy * yy) !== 0) { msg = `${k}P = (${show(R[0])}, ${show(R[1])}) has y² not dividing D ⇒ <b>infinite order</b>`; break; }
          path.push(`(${show(R[0])}, ${show(R[1])})`);
        }
        lines.push(`P = (${x}, ${y}): ${msg}${tors.length && msg.includes('order') ? '; multiples ' + path.join(' → ') + ' → O' : ''}`);
      }
      const n = tors.length + 1;
      const two = tors.filter(k => k === 2).length;
      out.innerHTML = `y² = x³ ${a >= 0 ? '+' : '−'} ${Math.abs(a)}x ${b >= 0 ? '+' : '−'} ${Math.abs(b)}, D = 4a³ + 27b² = ${D}. Candidate y: 0 and the ${ys.length - 1} values with y² | D.<br>` +
        (lines.length ? lines.join('<br>') : 'No integral points satisfy the conditions.') +
        `<br><b>Order of the torsion subgroup = ${n}</b> (including O)` + (two === 3 ? '; there are 3 points of order 2: Z/2 × Z/' + (n / 2) : '') + '.';
    }
    s1.fire(); s2.fire();
  });

  GRHW.register('ch07-tate', (root, H) => {
    const fam = {
      4: t => [t, Q(0)], 5: t => [t, t], 6: t => [ad(t, ml(t, t)), t], 7: t => [sb(ml(ml(t, t), t), ml(t, t)), sb(ml(t, t), t)],
      8: t => { const u = ml(sb(ml(Q(2), t), Q(1)), sb(t, Q(1))); return [u, dv(u, t)]; },
      9: t => { const c = ml(ml(t, t), sb(t, Q(1))); return [ml(c, ad(sb(ml(t, t), t), Q(1))), c]; },
      10: t => { const d = ad(sb(ml(t, t), ml(Q(3), t)), Q(1)); const u = ml(ml(t, sb(t, Q(1))), sb(ml(Q(2), t), Q(1))); return [dv(ml(ml(t, t), u), ml(d, d)), dv(ml(Q(-1), u), d)]; },
      12: t => { const u = ml(ml(t, sb(ml(Q(2), t), Q(1))), ad(sb(ml(Q(3), ml(t, t)), ml(Q(3), t)), Q(1))); const tm = sb(t, Q(1)); const tm3 = ml(ml(tm, tm), tm);
        return [dv(ml(u, ad(sb(ml(Q(2), ml(t, t)), ml(Q(2), t)), Q(1))), ml(tm3, tm)), dv(ml(Q(-1), u), tm3)]; }
    };
    const orders = [4, 5, 6, 7, 8, 9, 10, 12]; let n = 7, t = 2;
    const s1 = H.slider(root, 'target order n', 0, orders.length - 1, 1, 3, v => { n = orders[v]; draw(); });
    const s2 = H.slider(root, 'parameter t', 2, 9, 1, 2, v => { t = v; draw(); });
    const cv = H.canvas(root, 520, 200); const out = H.el(root, 'div', 'out'); out.style.wordBreak = 'break-all';
    function draw() {
      const [b, c] = fam[n](Q(t)); const A = [sb(Q(1), c), ml(Q(-1), b), ml(Q(-1), b), Q(0), Q(0)];
      const P = [Q(0), Q(0)]; let R = P, k = 1; const pts = ['(0, 0)'];
      while (k < 16) { R = addW(R, P, A); k++; if (!R) break; pts.push(`(${show(R[0])}, ${show(R[1])})`); }
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2 + 5, r = 75;
      for (let i = 0; i < k; i++) { const th = -Math.PI / 2 + 2 * Math.PI * i / k; const x = cx + r * Math.cos(th), y = cy + r * Math.sin(th);
        ctx.fillStyle = i === 0 ? '#8a3b12' : '#1d4ed8'; ctx.beginPath(); ctx.arc(x, y, 6, 0, 7); ctx.fill(); ctx.fillStyle = '#333'; ctx.font = '12px sans-serif'; ctx.fillText(i === 0 ? 'O' : i + 'P', x + 8, y + 4); }
      ctx.fillStyle = '#555'; ctx.fillText(`multiples of (0,0) return to O at step ${k}: a cyclic group of order ${k}`, 10, 16);
      out.innerHTML = `b = ${show(b)}, c = ${show(c)}; curve y² + (${show(A[0])})xy − (${show(b)})y = x³ − (${show(b)})x².<br>` + pts.map((p, i) => `${i + 1}P = ${p}`).join('<br>') + `<br>${k}P = O.`;
    }
    s1.fire(); s2.fire();
  });
})();
