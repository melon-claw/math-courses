(function () {
  const mod = (a, m) => ((a % m) + m) % m;
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  function count(c, p) {
    const [a1, a2, a3, a4, a6] = c.map(t => mod(t, p)); let n = 1;
    if (p < 5) { for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y * y + a1 * x * y + a3 * y - (x * x * x + a2 * x * x + a4 * x + a6), p) === 0) n++; return n; }
    const sq = new Int8Array(p).fill(-1); sq[0] = 0; for (let y = 1; y < p; y++) sq[(y * y) % p] = 1;
    for (let x = 0; x < p; x++) { const x2 = (x * x) % p, x3 = (x2 * x) % p; n += 1 + sq[mod(4 * mod(x3 + a2 * x2 + a4 * x + a6, p) + mod(a1 * x + a3, p) ** 2, p)]; }
    return n;
  }
  const CUR = [
    ['11a: y² + y = x³ − x²', [0, -1, 1, 0, 0], 11],
    ['14a: y² + xy + y = x³ + 4x − 6', [1, 0, 1, 4, -6], 14],
    ['15a: y² + xy + y = x³ + x² − 10x − 10', [1, 1, 1, -10, -10], 15],
    ['17a: y² + xy + y = x³ − x² − x − 14', [1, -1, 1, -1, -14], 17],
    ['19a: y² + y = x³ + x² − 9x − 15', [0, 1, 1, -9, -15], 19],
    ['26a: y² + xy + y = x³ − 5x − 8', [1, 0, 1, -5, -8], 26],
    ['26b: y² + xy + y = x³ − x² − 3x + 3', [1, -1, 1, -3, 3], 26],
    ['37a: y² + y = x³ − x', [0, 0, 1, -1, 0], 37]
  ];
  const cache = {};
  function aps(ci, M) { const k = ci + ':' + M; if (cache[k]) return cache[k]; const [, c, N] = CUR[ci]; const r = []; for (let q = 3; q < M; q++) if (isP(q) && N % q) r.push([q, q + 1 - count(c, q)]); return cache[k] = r; }
  function sel(root, H, v, f) { const ctl = H.el(root, 'div', 'ctl'); const s = H.el(ctl, 'select'); CUR.forEach((c, i) => { const o = H.el(s, 'option', null, c[0]); o.value = i; }); s.value = v; s.onchange = () => f(+s.value); return s; }
  // all 48 matrices of GL2(F3) by (trace, det)
  const CLS = {}; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) for (let c = 0; c < 3; c++) for (let d = 0; d < 3; d++) { const det = mod(a * d - b * c, 3); if (!det) continue; const k = mod(a + d, 3) + ',' + det; CLS[k] = (CLS[k] || 0) + 1; }
  const KEYS = Object.keys(CLS).sort((x, y) => x.split(',')[1] - y.split(',')[1] || x.split(',')[0] - y.split(',')[0]);
  const splits = k => { const [t, d] = k.split(',').map(Number); for (let x = 0; x < 3; x++) if (mod(x * x - t * x + d, 3) === 0) return true; return false; };
  GRHW.register('ch14-gl2f3', (root, H) => {
    let ci = 0, M = 3000;
    sel(root, H, ci, v => { ci = v; draw(); });
    H.slider(root, 'Prime bound', 500, 20000, 500, M, v => { M = v; draw(); });
    const cv = H.canvas(root, 680, 260); const out = H.el(root, 'div', 'out');
    function draw() {
      const L = aps(ci, M); const emp = {}; KEYS.forEach(k => emp[k] = 0);
      for (const [q, a] of L) emp[mod(a, 3) + ',' + (q % 3)]++;
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); const bw = (w - 40) / KEYS.length; const top = 0.4;
      ctx.font = '11px sans-serif';
      KEYS.forEach((k, i) => {
        const x = 30 + i * bw; const th = CLS[k] / 48, eh = emp[k] / L.length; const sc = (h - 70) / top;
        ctx.fillStyle = '#c9d3ea'; ctx.fillRect(x + 4, h - 50 - th * sc, bw / 2 - 5, th * sc);
        ctx.fillStyle = splits(k) ? '#c2620c' : '#3b5fae'; ctx.fillRect(x + bw / 2, h - 50 - eh * sc, bw / 2 - 5, eh * sc);
        const [t, d] = k.split(','); ctx.fillStyle = '#333'; ctx.fillText(`tr ${t}, det ${d}`, x + 6, h - 34); ctx.fillText(`${CLS[k]}/48`, x + 10, h - 20); ctx.fillText(splits(k) ? 'splits' : 'irreducible', x + 10, h - 6);
      });
      ctx.fillStyle = '#c9d3ea'; ctx.fillRect(30, 6, 12, 10); ctx.fillStyle = '#333'; ctx.fillText('Share in GL₂(F₃)', 46, 15);
      ctx.fillStyle = '#c2620c'; ctx.fillRect(170, 6, 12, 10); ctx.fillStyle = '#3b5fae'; ctx.fillRect(184, 6, 12, 10); ctx.fillStyle = '#333'; ctx.fillText('Actual Frobenius share (orange = char. poly splits over F₃)', 200, 15);
      const irr = KEYS.filter(k => !splits(k)).reduce((s, k) => s + emp[k], 0);
      out.innerHTML = `${CUR[ci][0]}: ${L.length} good primes q (q ≠ 3). Frobenius elements whose characteristic polynomial is irreducible over F₃: <b>${irr}</b>.` +
        (irr === 0 ? '<br><b style="color:#c2620c">None at all: ρ̄₃ is reducible</b> (the Galois group fixes a line in E[3]), so the Langlands–Tunnell argument cannot be used directly.' : '<br>ρ̄₃ is irreducible; if the two sets of bars are nearly equal, the image is all of GL₂(F₃) (Chebotarev density theorem).');
    }
    draw();
  });
  GRHW.register('ch14-35', (root, H) => {
    let ci = 1;
    sel(root, H, ci, v => { ci = v; draw(); });
    const out = H.el(root, 'div', 'out'); const cv = H.canvas(root, 680, 170);
    const red = (L, l) => L.every(([q, a]) => q === l || [...Array(l).keys()].some(x => mod(x * x - a * x + q, l) === 0));
    function box(ctx, x, y, w, t, col) { ctx.fillStyle = col; ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.roundRect(x, y, w, 40, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#222'; ctx.font = '12px sans-serif'; ctx.textAlign = 'center'; t.split('\n').forEach((s, i) => ctx.fillText(s, x + w / 2, y + 17 + i * 15)); ctx.textAlign = 'left'; }
    function arrow(ctx, x1, y1, x2, y2) { ctx.strokeStyle = '#c2620c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); ctx.lineWidth = 1; }
    function draw() {
      const L = aps(ci, 3000); const r3 = red(L, 3), r5 = red(L, 5);
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const on = '#fde3c6', off = '#f2f2f2';
      box(ctx, 10, 10, 150, 'ρ̄₃ irreducible?\n' + (r3 ? 'no (reducible)' : 'yes'), on);
      box(ctx, 200, 10, 200, 'Langlands–Tunnell\n⇒ ρ̄₃ modular', r3 ? off : on);
      box(ctx, 440, 10, 230, 'R = T (ℓ = 3)\n⇒ E modular', r3 ? off : on);
      box(ctx, 10, 110, 150, 'ρ̄₅ irreducible?\n' + (r5 ? 'no' : 'yes'), r3 ? on : off);
      box(ctx, 200, 110, 200, 'find E′ with E′[5] ≅ E[5],\nρ̄₃(E′) irred. ⇒ E′ mod.', r3 ? on : off);
      box(ctx, 440, 110, 230, 'ρ̄₅ modular + R = T (ℓ = 5)\n⇒ E modular', r3 ? on : off);
      arrow(ctx, 160, 30, 200, 30); arrow(ctx, 400, 30, 440, 30); arrow(ctx, 85, 50, 85, 110); arrow(ctx, 160, 130, 200, 130); arrow(ctx, 400, 130, 440, 130);
      ctx.fillStyle = '#666'; ctx.font = '11px sans-serif'; ctx.fillText('if reducible', 90, 85);
      out.innerHTML = `${CUR[ci][0]} (tested with a_q for q < 3000): ρ̄₃ ${r3 ? '<b>reducible</b>' : 'irreducible'}, ρ̄₅ ${r5 ? '<b>reducible</b>' : 'irreducible'}. ` +
        (r3 ? (r5 ? 'Both reducible: impossible for a semistable curve (there would be a rational subgroup of order 15).' : 'Wiles takes the lower route: a detour through 5.') : 'Wiles takes the upper route: done directly at 3.') +
        (r5 && !r3 ? ' (ρ̄₅ being reducible does not matter: 3 is enough.)' : '');
    }
    draw();
  });
})();
