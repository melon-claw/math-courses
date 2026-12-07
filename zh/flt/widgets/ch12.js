(function () {
  const mod = (a, m) => ((a % m) + m) % m;
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  function inv(a, p) { let [r0, r1, s0, s1] = [mod(a, p), p, 1, 0]; while (r1) { const q = Math.floor(r0 / r1); [r0, r1] = [r1, r0 - q * r1]; [s0, s1] = [s1, s0 - q * s1]; } return mod(s0, p); }
  function count(c, p) {
    const [a1, a2, a3, a4, a6] = c; let n = 1;
    for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y * y + a1 * x * y + a3 * y - (x * x * x + a2 * x * x + a4 * x + a6), p) === 0) n++;
    return n;
  }
  function eta(spec, M) {
    let s = 0; for (const [m, e] of spec) s += m * e; s /= 24;
    const P = new Array(M + 1).fill(0); P[0] = 1;
    for (const [m, e] of spec) for (let n = 1; m * n <= M; n++) for (let r = 0; r < e; r++) for (let i = M; i >= m * n; i--) P[i] -= P[i - m * n];
    const c = new Array(M + 1).fill(0); for (let i = 0; i + s <= M; i++) c[i + s] = P[i]; return c;
  }
  // ---------- ch12-torsion ----------
  const CURVES = [
    ['E₁₁: y² + y = x³ − x²', [0, -1, 1, 0, 0], [11]],
    ['y² = x³ − x', [0, 0, 0, -1, 0], [2]],
    ['y² = x³ + 1', [0, 0, 0, 0, 1], [2, 3]],
    ['y² = x³ − x − 1（判别式 −368）', [0, 0, 0, -1, -1], [2, 23]],
    ['y² = x(x − 9)(x + 16)（Frey 型：9 + 16 = 25）', [0, 7, 0, -144, 0], [2, 3, 5]]
  ];
  GRHW.register('ch12-torsion', (root, H) => {
    let ci = 4, p = 61, n = 2;
    const ctl = H.el(root, 'div', 'ctl'); const sel = H.el(ctl, 'select');
    CURVES.forEach((c, i) => { const o = H.el(sel, 'option', null, c[0]); o.value = i; }); sel.value = ci; sel.onchange = () => { ci = +sel.value; draw(); };
    const ps = []; for (let q = 3; q < 200; q++) if (isP(q)) ps.push(q);
    H.slider(root, '素数 p（序号）', 0, ps.length - 1, 1, ps.indexOf(61), v => { p = ps[v]; draw(); });
    H.slider(root, 'n', 2, 12, 1, 2, v => { n = v; draw(); });
    const out = H.el(root, 'div', 'out'); const cv = H.canvas(root, 680, 400);
    function draw() {
      const [name, c, N] = CURVES[ci]; const [a1, a2, a3, a4, a6] = c.map(t => mod(t, p));
      const pts = [];
      for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y * y + a1 * x * y + a3 * y - (x * x * x + a2 * x * x + a4 * x + a6), p) === 0) pts.push([x, y]);
      const O = null;
      const neg = P => P === O ? O : [P[0], mod(-P[1] - a1 * P[0] - a3, p)];
      function add(P, Q) {
        if (P === O) return Q; if (Q === O) return P;
        const [x1, y1] = P, [x2, y2] = Q; let l;
        if (x1 === x2) { if (mod(y1 + y2 + a1 * x2 + a3, p) === 0) return O; l = mod((3 * x1 * x1 + 2 * a2 * x1 + a4 - a1 * y1) * inv(2 * y1 + a1 * x1 + a3, p), p); }
        else l = mod((y2 - y1) * inv(x2 - x1, p), p);
        const x3 = mod(l * l + a1 * l - a2 - x1 - x2, p); const y3 = mod(-(l + a1) * x3 - (y1 - l * x1) - a3, p); return [x3, y3];
      }
      const mul = (k, P) => { let R = O; for (let i = 0; i < k; i++) R = add(R, P); return R; };
      const bad = N.includes(p);
      const tors = pts.filter(P => mul(n, P) === O);
      const total = pts.length + 1, ap = p + 1 - total, k = tors.length + 1;
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const L = 40, S = Math.min((w - L - 10) / p, (h - 30) / p);
      ctx.strokeStyle = '#ccc'; ctx.strokeRect(L, 10, S * p, S * p);
      ctx.fillStyle = '#555'; ctx.font = '11px sans-serif'; ctx.fillText('x →', L + S * p - 20, S * p + 24); ctx.fillText('y', 8, 20); ctx.fillText('0', L - 12, S * p + 10); ctx.fillText(String(p - 1), L - 26, 18);
      const ts = new Set(tors.map(P => P.join(',')));
      for (const P of pts) { const t = ts.has(P.join(',')); ctx.fillStyle = t ? '#c2620c' : '#7a94c9'; const r = t ? Math.max(3, S * .45) : Math.max(1.5, S * .3); ctx.beginPath(); ctx.arc(L + (P[0] + .5) * S, 10 + (p - P[1] - .5) * S, r, 0, 7); ctx.fill(); }
      ctx.fillStyle = '#c2620c'; ctx.fillRect(w - 200, h - 18, 10, 10); ctx.fillStyle = '#333'; ctx.fillText(`E[${n}] 中的 F_${p} 点（另有无穷远点 O）`, w - 185, h - 9);
      const full = k === n * n;
      let msg = `<b>${name}</b>（坏素数 ${N.join('、')}）。模 ${p}：#Ẽ(F_${p}) = ${total}，a_${p} = ${ap}。<br>`;
      if (bad) msg += `<span style="color:#b00">p = ${p} 是坏素数，Tate 模不再“非分歧”，下面的结论不适用。</span>`;
      else {
        msg += `E[${n}] 共有 ${n * n} 个点（在 ℚ̄ 上），其中被 Frob_${p} 固定（坐标落在 F_${p} 里）的有 <b>${k}</b> 个。`;
        if (full) msg += `<br><b style="color:#c2620c">全部 ${n * n} 个都在！</b>所以 ρ̄<sub>E,${n}</sub>(Frob_${p}) 是单位矩阵：迹 a_${p} ≡ 2，行列式 p ≡ 1 (mod ${n})。检验：a_${p} mod ${n} = ${mod(ap, n)}，${p} mod ${n} = ${p % n}。`;
        else msg += `<br>Frob_${p} 在 E[${n}] 上不是单位矩阵：它的不动点子群只有 ${k} 个元素。（迹 a_${p} mod ${n} = ${mod(ap, n)}，行列式 p mod ${n} = ${p % n}，与之对照：det(Frob − I) ≡ ${mod(1 - ap + p, n)} = #Ẽ(F_p) mod ${n}。）`;
      }
      out.innerHTML = msg;
    }
    draw();
  });
  // ---------- ch12-congr ----------
  GRHW.register('ch12-congr', (root, H) => {
    const M = 400; const tau = eta([[1, 24]], M); const f11 = eta([[1, 2], [11, 2]], M);
    const PR = []; for (let q = 2; q <= M; q++) if (isP(q)) PR.push(q);
    const powm = (b, e, m) => { let r = 1; b %= m; for (let i = 0; i < e; i++) r = (r * b) % m; return r; };
    const PAIRS = [
      ['a_p(E₁₁)  vs  p + 1', p => f11[p], (p, l) => mod(p + 1, l)],
      ['a_p(E₁₁)  vs  τ(p)', p => f11[p], (p, l) => mod(tau[p], l)],
      ['τ(p)  vs  1 + p¹¹', p => tau[p], (p, l) => mod(1 + powm(p, 11, l), l)]
    ];
    const LS = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 691];
    let wi = 0, li = 2;
    const ctl = H.el(root, 'div', 'ctl'); const sel = H.el(ctl, 'select');
    PAIRS.forEach((t, i) => { const o = H.el(sel, 'option', null, t[0]); o.value = i; }); sel.onchange = () => { wi = +sel.value; draw(); };
    const sl = H.slider(root, 'ℓ（序号）', 0, LS.length - 1, 1, li, v => { li = v; draw(); });
    const out = H.el(root, 'div', 'out'); const cv = H.canvas(root, 680, 150);
    const box = H.el(root, 'div'); box.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin-top:.4em';
    function rate(w, l) { const [, A, B] = PAIRS[w]; let ok = 0, tot = 0; for (const p of PR) { if (p === 11 || p === l) continue; tot++; if (mod(A(p), l) === B(p, l)) ok++; } return ok / tot; }
    function draw() {
      const l = LS[li]; const [name, A, B] = PAIRS[wi];
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const bw = (w - 40) / LS.length;
      ctx.font = '11px sans-serif';
      LS.forEach((L, i) => {
        const r = rate(wi, L); const x = 30 + i * bw, bh = r * (h - 50);
        ctx.fillStyle = r === 1 ? '#c2620c' : (i === li ? '#3b5fae' : '#a9bbe0'); ctx.fillRect(x + 4, h - 20 - bh, bw - 8, bh);
        ctx.fillStyle = '#333'; ctx.fillText(String(L), x + bw / 2 - 8, h - 6); ctx.fillText((r * 100).toFixed(0) + '%', x + bw / 2 - 12, h - 24 - bh);
      });
      ctx.fillStyle = '#666'; ctx.fillText('同余成立的比例（p < 400）', w - 170, 12);
      box.innerHTML = ''; let ok = 0, tot = 0;
      for (const p of PR) {
        if (p > 200) break; if (p === 11 || p === l) continue; tot++;
        const a = mod(A(p), l), b = B(p, l), m = a === b; if (m) ok++;
        const d = H.el(box, 'span'); d.style.cssText = `font:11px sans-serif;padding:2px 4px;border-radius:4px;background:${m ? '#fde3c6' : '#eee'};color:#333`;
        d.textContent = `p=${p}: ${a} | ${b}`;
      }
      out.innerHTML = `<b>${name}</b>，模 ℓ = ${l}（跳过 p = 11 与 p = ℓ）。下方每格写“左边 mod ℓ | 右边 mod ℓ”，橙色表示相等：p < 200 中 ${ok}/${tot} 个相等。` +
        (rate(wi, l) === 1 ? `<br><b style="color:#c2620c">全部重合！</b>这不是巧合，而是两个 Galois 表示模 ${l} 相同（半单化后）。` : '');
    }
    draw();
  });
})();
