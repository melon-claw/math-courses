(function () {
  const W = { re: (a, b) => a - b / 2, im: (a, b) => b * Math.sqrt(3) / 2 };
  GRHW.register('ch03-division', (root, H) => {
    let ba = 2, bb = 1, ax = 5.3, ay = 3.1;
    const s1 = H.slider(root, 'a of β = a + bω', -4, 4, 1, 2, v => { ba = v; draw(); });
    const s2 = H.slider(root, 'b of β', -4, 4, 1, 1, v => { bb = v; draw(); });
    H.el(root, 'div', 'out', 'Click (or drag) on the picture to choose α (it snaps to the nearest Eisenstein integer).');
    const cv = H.canvas(root, 640, 440); const out = H.el(root, 'div', 'out');
    const S = 30, cx = 320, cy = 220;
    const toXY = (a, b) => [cx + S * W.re(a, b), cy - S * W.im(a, b)];
    function nearest(x, y) { // complex -> nearest a+bω
      const b = y / (Math.sqrt(3) / 2), a = x + b / 2; let best = null, bd = 1e9;
      for (const da of [0, 1]) for (const db of [0, 1]) { const A = Math.floor(a) + da, B = Math.floor(b) + db; const d = (W.re(A, B) - x) ** 2 + (W.im(A, B) - y) ** 2; if (d < bd) { bd = d; best = [A, B]; } }
      return best;
    }
    function mul(a, b, c, d) { return [a * c - b * d, a * d + b * c - b * d]; } // (a+bω)(c+dω), ω²=-1-ω
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      if (ba === 0 && bb === 0) { out.textContent = 'β cannot be 0.'; return; }
      // lattice of multiples of β (κβ)
      for (let a = -14; a <= 14; a++) for (let b = -14; b <= 14; b++) {
        const [x, y] = toXY(a, b); if (x < 0 || x > w || y < 0 || y > h) continue;
        ctx.fillStyle = '#ddd'; ctx.beginPath(); ctx.arc(x, y, 1.8, 0, 7); ctx.fill();
      }
      for (let m = -8; m <= 8; m++) for (let n = -8; n <= 8; n++) {
        const [A, B] = mul(m, n, ba, bb); const [x, y] = toXY(A, B); if (x < -20 || x > w + 20 || y < -20 || y > h + 20) continue;
        ctx.fillStyle = '#1d4ed8'; ctx.beginPath(); ctx.arc(x, y, 3.2, 0, 7); ctx.fill();
      }
      const [A, B] = nearest(ax, ay);
      const N = (a, b) => a * a - a * b + b * b, Nb = N(ba, bb);
      // α/β = α·conj(β)/N(β); conj(c+dω) = (c-d) - dω
      const [pa, pb] = mul(A, B, ba - bb, -bb); const s = pa / Nb, t = pb / Nb;
      const m = Math.round(s), n = Math.round(t);
      // best of rounding neighbours
      let best = null;
      for (const dm of [-1, 0, 1]) for (const dn of [-1, 0, 1]) { const [qa, qb] = mul(m + dm, n + dn, ba, bb); const ra = A - qa, rb = B - qb; const nr = N(ra, rb); if (!best || nr < best.nr) best = { k: [m + dm, n + dn], q: [qa, qb], r: [ra, rb], nr }; }
      const [qx, qy] = toXY(...best.q), [axy, ayy] = toXY(A, B);
      ctx.strokeStyle = '#c2620c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(qx, qy); ctx.lineTo(axy, ayy); ctx.stroke(); ctx.lineWidth = 1;
      ctx.strokeStyle = 'rgba(29,78,216,.35)'; ctx.beginPath(); ctx.arc(qx, qy, S * Math.sqrt(Nb), 0, 7); ctx.stroke();
      ctx.fillStyle = '#8a3b12'; ctx.beginPath(); ctx.arc(axy, ayy, 5, 0, 7); ctx.fill();
      ctx.font = '12px sans-serif'; ctx.fillText('α', axy + 7, ayy - 6); ctx.fillStyle = '#1d4ed8'; ctx.fillText('κβ', qx + 6, qy + 14);
      const f = (a, b) => `${a}${b >= 0 ? '+' : '−'}${Math.abs(b)}ω`;
      out.innerHTML = `α = ${f(A, B)}, β = ${f(ba, bb)}, N(β) = ${Nb}. Blue dots are multiples of β (they also form a triangular lattice).<br>Quotient κ = ${f(...best.k)}, κβ = ${f(...best.q)}, remainder ρ = α − κβ = ${f(...best.r)}, N(ρ) = <b>${best.nr}</b> &lt; N(β) = ${Nb}. The orange segment is the remainder; it always lies inside the circle of radius √N(β) (more precisely, |ρ| ≤ |β|/√3).`;
    }
    function pick(e) { const r = cv.c.getBoundingClientRect(); const x = (e.clientX - r.left) * cv.w / r.width, y = (e.clientY - r.top) * cv.h / r.height; ax = (x - cx) / S; ay = (cy - y) / S; draw(); }
    let down = false; cv.c.addEventListener('mousedown', e => { down = true; pick(e); }); cv.c.addEventListener('mousemove', e => { if (down) pick(e); }); window.addEventListener('mouseup', () => down = false);
    cv.c.addEventListener('touchstart', e => { pick(e.touches[0]); e.preventDefault(); }, { passive: false }); cv.c.addEventListener('touchmove', e => { pick(e.touches[0]); e.preventDefault(); }, { passive: false });
    s1.fire(); s2.fire();
  });

  GRHW.register('ch03-primes', (root, H) => {
    let R = 12, mode = 0;
    const s = H.slider(root, 'range (norm ≤ R²) R =', 4, 25, 1, 12, v => { R = v; draw(); });
    const ctl = H.el(root, 'div', 'ctl');
    const b0 = H.el(ctl, 'button', null, 'all primes'), b1 = H.el(ctl, 'button', null, 'factors of split primes only'), b2 = H.el(ctl, 'button', null, 'inert primes only');
    b0.onclick = () => { mode = 0; draw(); }; b1.onclick = () => { mode = 1; draw(); }; b2.onclick = () => { mode = 2; draw(); };
    const cv = H.canvas(root, 600, 600); const out = H.el(root, 'div', 'out');
    const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
      const S = (w / 2 - 10) / R; let c = [0, 0, 0];
      for (let a = -2 * R; a <= 2 * R; a++) for (let b = -2 * R; b <= 2 * R; b++) {
        const N = a * a - a * b + b * b; if (N > R * R) continue;
        const x = w / 2 + S * (a - b / 2), y = h / 2 - S * b * Math.sqrt(3) / 2;
        let kind = -1;
        if (N === 3) kind = 3; else if (isP(N) && N % 3 === 1) kind = 1;
        else { const q = Math.round(Math.sqrt(N)); if (q * q === N && isP(q) && q % 3 === 2) kind = 2; }
        if (kind === 1) c[0]++; if (kind === 2) c[1]++; if (kind === 3) c[2]++;
        const show = kind === 3 || (kind === 1 && mode !== 2) || (kind === 2 && mode !== 1);
        ctx.fillStyle = !show ? (N <= 1 ? '#bbb' : '#eee') : kind === 3 ? '#2f8f46' : kind === 1 ? '#c2620c' : '#1d4ed8';
        ctx.beginPath(); ctx.arc(x, y, show ? Math.max(2, S * 0.38) : Math.max(1, S * 0.15), 0, 7); ctx.fill();
      }
      out.innerHTML = `Orange: primes of norm q ≡ 1 (mod 3) (${c[0]} of them; each such q contributes 12 points: 6 units × 2 conjugates). Blue: inert primes q ≡ 2 (mod 3) and their unit multiples (${c[1]}). Green: the 6 unit multiples of λ = 1 − ω. The pattern has 12-fold symmetry: rotation by the 6 units × complex conjugation.`;
    }
    s.fire();
  });
})();
