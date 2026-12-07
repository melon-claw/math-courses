(function () {
  const gcd = (a, b) => b ? gcd(b, a % b) : Math.abs(a);
  GRHW.register('ch01-circle', (root, H) => {
    let m = 2, n = 1;
    const sm = H.slider(root, 'denominator m', 1, 12, 1, 2, v => { m = v; draw(); });
    const sn = H.slider(root, 'numerator n', 0, 12, 1, 1, v => { n = v; draw(); });
    const cv = H.canvas(root, 700, 360); const out = H.el(root, 'div', 'out');
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const cx = 300, cy = 190, R = 150;
      ctx.strokeStyle = '#ccc'; ctx.beginPath(); ctx.moveTo(40, cy); ctx.lineTo(w - 20, cy); ctx.moveTo(cx, 10); ctx.lineTo(cx, h - 10); ctx.stroke();
      ctx.strokeStyle = '#1f2328'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(cx, cy, R, 0, 7); ctx.stroke(); ctx.lineWidth = 1;
      // faint: other rational points with small m
      for (let mm = 1; mm <= 12; mm++) for (let nn = -mm * 2; nn <= mm * 2; nn++) {
        const t = nn / mm, x = (1 - t * t) / (1 + t * t), y = 2 * t / (1 + t * t);
        ctx.fillStyle = 'rgba(29,78,216,.25)'; ctx.beginPath(); ctx.arc(cx + R * x, cy - R * y, 2.2, 0, 7); ctx.fill();
      }
      const t = n / m, x = (1 - t * t) / (1 + t * t), y = 2 * t / (1 + t * t);
      ctx.strokeStyle = '#c2620c'; ctx.lineWidth = 1.6; ctx.beginPath();
      const x0 = -1.25, x1 = 1.6; ctx.moveTo(cx + R * x0, cy - R * t * (x0 + 1)); ctx.lineTo(cx + R * x1, cy - R * t * (x1 + 1)); ctx.stroke(); ctx.lineWidth = 1;
      ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(cx - R, cy, 5, 0, 7); ctx.fill();
      ctx.fillStyle = '#8a3b12'; ctx.beginPath(); ctx.arc(cx + R * x, cy - R * y, 6, 0, 7); ctx.fill();
      ctx.font = '13px sans-serif'; ctx.fillStyle = '#1f2328'; ctx.fillText('(−1, 0)', cx - R - 50, cy + 18);
      let a = m * m - n * n, b = 2 * m * n, c = m * m + n * n;
      const g = gcd(gcd(Math.abs(a), b), c) || 1;
      const fx = `${a / g}/${c / g}`, fy = `${b / g}/${c / g}`;
      ctx.fillText(`(${fx}, ${fy})`, cx + R * x + 10, cy - R * y - 10);
      const prim = gcd(m, n) === 1 && (m - n) % 2 !== 0 && m > n && n > 0;
      out.innerHTML = `t = ${n}/${m}: second intersection (x, y) = ((m²−n²)/(m²+n²), 2mn/(m²+n²)) = (${fx}, ${fy}).<br>` +
        (n === 0 ? 't = 0 gives (1, 0), the degenerate 0² + 1² = 1².' :
          `Clearing denominators: ${Math.abs(a / g)}² + ${b / g}² = ${c / g}²` + (a < 0 ? ' (x < 0 when n > m; just take absolute values)' : '') + '.' +
          (prim ? ' (m, n) coprime, one odd and one even, m > n: this is already a primitive triple.' : (g > 1 ? ` (m²−n², 2mn, m²+n²) has common factor ${g}; divide it out to get a primitive triple.` : '')));
    }
    sm.fire(); sn.fire();
  });

  GRHW.register('ch01-scatter', (root, H) => {
    let N = 400, hn = 1;
    const s1 = H.slider(root, 'limit N (c ≤ N)', 50, 3000, 50, 400, v => { N = v; draw(); });
    const s2 = H.slider(root, 'highlight n =', 1, 12, 1, 1, v => { hn = v; draw(); });
    const cv = H.canvas(root, 520, 520); const out = H.el(root, 'div', 'out');
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      const P = 30, S = (w - P - 10) / N;
      ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.moveTo(P, 10); ctx.lineTo(P, h - P); ctx.lineTo(w - 10, h - P); ctx.stroke();
      ctx.fillStyle = '#555'; ctx.font = '11px sans-serif'; ctx.fillText('a', w - 20, h - 12); ctx.fillText('b', 10, 20); ctx.fillText(N, w - 40, h - 12);
      let cnt = 0, cntH = 0;
      for (let m = 2; m * m < N + 1; m++) for (let n = 1; n < m; n++) {
        if (gcd(m, n) !== 1 || (m - n) % 2 === 0) continue;
        const c = m * m + n * n; if (c > N) continue;
        const a = m * m - n * n, b = 2 * m * n; cnt++;
        const on = n === hn; if (on) cntH++;
        ctx.fillStyle = on ? '#c2620c' : 'rgba(29,78,216,.55)';
        for (const [u, v] of [[a, b], [b, a]]) { ctx.beginPath(); ctx.arc(P + u * S, h - P - v * S, on ? 3.2 : 2, 0, 7); ctx.fill(); }
      }
      ctx.strokeStyle = 'rgba(0,0,0,.15)'; ctx.beginPath(); ctx.arc(P, h - P, N * S, -Math.PI / 2, 0); ctx.stroke();
      out.innerHTML = `There are ${cnt} primitive triples with c ≤ ${N} (each drawn as two points (a,b) and (b,a)); Lehmer’s estimate N/(2π) ≈ ${(N / (2 * Math.PI)).toFixed(1)}. Orange: the ${cntH} triples with n = ${hn}, which lie on the parabola a = b²/(4n²) − n².`;
    }
    s2.fire(); s1.fire();
  });

  GRHW.register('ch01-modp', (root, H) => {
    const primes = [3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43];
    let p = 13;
    const s = H.slider(root, 'prime index', 0, primes.length - 1, 1, 4, v => { p = primes[v]; draw(); });
    const cv = H.canvas(root, 460, 460); const out = H.el(root, 'div', 'out');
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const S = (w - 40) / p;
      ctx.font = Math.min(12, S * 0.6) + 'px sans-serif';
      let cnt = 0;
      for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) {
        const on = (x * x + y * y - 1) % p === 0;
        if (on) cnt++;
        ctx.fillStyle = on ? '#c2620c' : '#eee';
        ctx.fillRect(30 + x * S + 1, h - 30 - (y + 1) * S + 1, S - 2, S - 2);
      }
      ctx.fillStyle = '#555';
      for (let x = 0; x < p; x += Math.ceil(p / 12)) { ctx.fillText(x, 30 + x * S + S / 3, h - 14); ctx.fillText(x, 6, h - 30 - x * S - S / 3); }
      out.innerHTML = `p = ${p} (${p % 4 === 1 ? '≡ 1' : '≡ 3'} mod 4): x² + y² ≡ 1 has <b>${cnt}</b> solutions; p − count = ${p - cnt}.`;
    }
    s.fire();
  });
})();
