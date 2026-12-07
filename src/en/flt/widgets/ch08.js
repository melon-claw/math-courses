(function () {
  // reduce tau into fundamental domain; returns {z, steps:[...], nS}
  function reduce(x, y, rec) {
    const steps = []; let nS = 0;
    for (let it = 0; it < 60; it++) {
      const n = Math.round(x); if (n !== 0) { x -= n; if (rec) steps.push(['T', -n, x, y]); }
      const r2 = x * x + y * y;
      if (r2 < 1 - 1e-12) { x = -x / r2; y = y / r2; nS++; if (rec) steps.push(['S', 0, x, y]); } else break;
    }
    return { x, y, steps, nS };
  }
  GRHW.register('ch08-domain', (root, H) => {
    const cv = H.canvas(root, 680, 400); const out = H.el(root, 'div', 'out');
    const X0 = -1.7, X1 = 1.7, Y1 = 2.0; const W = cv.w, Hh = cv.h;
    const toPx = (x, y) => [(x - X0) / (X1 - X0) * W, Hh - y / Y1 * Hh];
    const fromPx = (px, py) => [X0 + px / W * (X1 - X0), (Hh - py) / Hh * Y1];
    // background tiling
    const img = cv.ctx.createImageData(Math.round(W), Math.round(Hh));
    const bg = document.createElement('canvas'); bg.width = W; bg.height = Hh; const bctx = bg.getContext('2d');
    for (let py = 0; py < Hh; py++) for (let px = 0; px < W; px++) {
      const [x, y] = fromPx(px + .5, py + .5); const r = reduce(x, y, false);
      const inF = r.nS === 0 && Math.abs(x) <= .5 && x * x + y * y >= 1;
      const par = r.nS % 2; const i = 4 * (py * Math.round(W) + px);
      const c = inF ? [253, 224, 190] : par ? [233, 238, 250] : [250, 250, 246];
      img.data[i] = c[0]; img.data[i + 1] = c[1]; img.data[i + 2] = c[2]; img.data[i + 3] = 255;
    }
    bctx.putImageData(img, 0, 0);
    let P = [0.37, 0.18];
    function draw() {
      const ctx = cv.ctx; ctx.clearRect(0, 0, W, Hh); ctx.drawImage(bg, 0, 0, W, Hh);
      const r = reduce(P[0], P[1], true); let pts = [[P[0], P[1]]].concat(r.steps.map(s => [s[2], s[3]]));
      ctx.strokeStyle = '#8a3b12'; ctx.lineWidth = 1.5; ctx.beginPath(); pts.forEach((p, i) => { const [a, b] = toPx(...p); i ? ctx.lineTo(a, b) : ctx.moveTo(a, b); }); ctx.stroke(); ctx.lineWidth = 1;
      pts.forEach((p, i) => { const [a, b] = toPx(...p); ctx.fillStyle = i === 0 ? '#1d4ed8' : i === pts.length - 1 ? '#2f8f46' : '#c2620c'; ctx.beginPath(); ctx.arc(a, b, i === 0 || i === pts.length - 1 ? 5 : 3, 0, 7); ctx.fill(); });
      ctx.fillStyle = '#555'; ctx.font = '11px sans-serif'; ctx.fillText('orange: the fundamental domain F; alternating light blue/white: images of F under the modular group', 8, 14);
      out.innerHTML = `Start τ = ${P[0].toFixed(3)} + ${P[1].toFixed(3)}i (blue dot; click or drag on the picture). Reduction steps: ` +
        (r.steps.length ? r.steps.map(s => s[0] === 'T' ? `T<sup>${s[1]}</sup>` : 'S').join(' → ') : 'already in F') +
        `; end point ${r.x.toFixed(3)} + ${r.y.toFixed(3)}i (green dot). Each S increases the imaginary part: ${pts.map(p => p[1].toFixed(3)).filter((v, i, a) => i === 0 || v !== a[i - 1]).join(' → ')}.`;
    }
    function pick(e) { const b = cv.c.getBoundingClientRect(); const [x, y] = fromPx((e.clientX - b.left) * W / b.width, (e.clientY - b.top) * Hh / b.height); if (y > 0.01) { P = [x, y]; draw(); } }
    let down = false; cv.c.addEventListener('mousedown', e => { down = true; pick(e); }); cv.c.addEventListener('mousemove', e => { if (down) pick(e); }); window.addEventListener('mouseup', () => down = false);
    cv.c.addEventListener('touchstart', e => { pick(e.touches[0]); e.preventDefault(); }, { passive: false }); cv.c.addEventListener('touchmove', e => { pick(e.touches[0]); e.preventDefault(); }, { passive: false });
    draw();
  });

  GRHW.register('ch08-qexp', (root, H) => {
    let N = 12;
    const s = H.slider(root, 'show up to q^N, N =', 6, 30, 1, 12, v => { N = v; draw(); });
    const box = H.el(root, 'div'); box.style.cssText = 'overflow:auto;max-height:360px;font:12px sans-serif';
    const out = H.el(root, 'div', 'out');
    const sig = (k, n) => { let s = 0n; for (let d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** BigInt(k); return s; };
    function draw() {
      const E4 = [1n], E6 = [1n], E8 = [1n]; for (let n = 1; n <= N; n++) { E4.push(240n * sig(3, n)); E6.push(-504n * sig(5, n)); E8.push(480n * sig(7, n)); }
      const mul = (a, b) => a.map((_, n) => { let t = 0n; for (let i = 0; i <= n; i++) t += a[i] * b[n - i]; return t; });
      const E43 = mul(mul(E4, E4), E4), E62 = mul(E6, E6), D = E43.map((v, i) => (v - E62[i]) / 1728n), E44 = mul(E4, E4);
      // product formula for Delta
      let P = new Array(N + 1).fill(0n); P[0] = 1n; for (let n = 1; n <= N; n++) for (let r = 0; r < 24; r++) for (let i = N; i >= n; i--) P[i] -= P[i - n];
      const tau = n => n >= 1 ? P[n - 1] : 0n;
      let rows = ''; let okE8 = true, ok691 = true, okP = true;
      for (let n = 0; n <= N; n++) {
        const c691 = n ? ((D[n] - sig(11, n)) % 691n + 691n) % 691n : 0n;
        if (E44[n] !== E8[n]) okE8 = false; if (n && c691 !== 0n) ok691 = false; if (n && D[n] !== tau(n)) okP = false;
        rows += `<tr><td>${n}</td><td>${E4[n]}</td><td>${E6[n]}</td><td>${D[n]}</td><td>${n ? tau(n) : 0}</td><td>${E44[n]}</td><td>${E8[n]}</td><td>${n ? (c691 === 0n ? '0 ✓' : c691) : ''}</td></tr>`;
      }
      box.innerHTML = `<table><tr><th>n</th><th>E₄</th><th>E₆</th><th>(E₄³−E₆²)/1728</th><th>q∏(1−qⁿ)²⁴</th><th>E₄²</th><th>E₈</th><th>τ(n)−σ₁₁(n) mod 691</th></tr>${rows}</table>`;
      out.innerHTML = `Up to q<sup>${N}</sup>: the two formulas for Δ ${okP ? 'agree exactly ✓' : 'disagree'}; E₄² = E₈ ${okE8 ? '✓' : '✗'}; τ(n) ≡ σ₁₁(n) (mod 691) ${ok691 ? 'holds for every n ✓' : '✗'}. All of these come from “comparing coefficients in a finite-dimensional space”.`;
    }
    s.fire();
  });

  GRHW.register('ch08-delta', (root, H) => {
    const cv = H.canvas(root, 680, 300); const out = H.el(root, 'div', 'out');
    const W = cv.w, Hh = cv.h, X0 = -1.5, X1 = 1.5, Y0 = 0.03, Y1 = 2.2;
    const img = cv.ctx.createImageData(W, Hh);
    let mx = 0;
    const vals = new Float64Array(W * Hh);
    for (let py = 0; py < Hh; py++) {
      const y = Y1 - (Y1 - Y0) * py / Hh;
      for (let px = 0; px < W; px++) {
        const x = X0 + (X1 - X0) * px / W;
        // log |Delta| + 6 log y ; Delta = q prod (1-q^n)^24
        const r = Math.exp(-2 * Math.PI * y), th = 2 * Math.PI * x;
        let L = Math.log(r); // log|q|
        let qr = r, qt = th;
        for (let n = 1; n < 400; n++) { const a = 1 - qr * Math.cos(qt), b = -qr * Math.sin(qt); L += 12 * Math.log(a * a + b * b); qr *= r; qt += th; if (qr < 1e-14) break; }
        const v = L + 6 * Math.log(y); vals[py * W + px] = v;
      }
    }
    let lo = Infinity, hi = -Infinity; for (const v of vals) { if (v > hi) hi = v; if (v < lo) lo = v; }
    lo = Math.max(lo, hi - 9);
    for (let i = 0; i < vals.length; i++) {
      const t = Math.max(0, (vals[i] - lo) / (hi - lo)); const k = 4 * i;
      img.data[k] = 255 * Math.min(1, 0.15 + t * 1.1); img.data[k + 1] = 255 * Math.min(1, 0.1 + t * t * 0.9); img.data[k + 2] = 255 * (0.35 + 0.4 * (1 - t)); img.data[k + 3] = 255;
    }
    cv.ctx.putImageData(img, 0, 0);
    // scale fix for HiDPI: putImageData ignores transform; redraw via temp canvas
    const tmp = document.createElement('canvas'); tmp.width = W; tmp.height = Hh; tmp.getContext('2d').putImageData(img, 0, 0);
    cv.ctx.clearRect(0, 0, W * 4, Hh * 4); cv.ctx.drawImage(tmp, 0, 0, W, Hh);
    cv.ctx.strokeStyle = 'rgba(255,255,255,.8)'; cv.ctx.beginPath();
    const toPx = (x, y) => [(x - X0) / (X1 - X0) * W, (Y1 - y) / (Y1 - Y0) * Hh];
    for (let a = 0; a <= Math.PI; a += 0.02) { const [u, v] = toPx(Math.cos(a), Math.sin(a)); a ? cv.ctx.lineTo(u, v) : cv.ctx.moveTo(u, v); }
    for (const x0 of [-0.5, 0.5]) { const [u1, v1] = toPx(x0, Math.sqrt(0.75)); const [u2, v2] = toPx(x0, Y1); cv.ctx.moveTo(u1, v1); cv.ctx.lineTo(u2, v2); }
    cv.ctx.stroke();
    out.innerHTML = 'Colour shows ln( y⁶ |Δ(x + iy)| ); bright = large. This quantity is completely invariant under the modular group (the weight-12 factor |cτ+d|¹² is exactly cancelled by y⁶), so the pattern is invariant under x → x + 1 and symmetric under τ → −1/τ across the unit circle |τ| = 1. White lines mark the boundary of the fundamental domain. Closer to the real axis the pattern gets finer: infinitely many images of the fundamental domain crowd together there.';
  });
})();
