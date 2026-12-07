(function () {
  const mod = (a, m) => ((a % m) + m) % m;
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const fac = n => { const f = {}; for (let d = 2; d * d <= n; d++) while (n % d === 0) { f[d] = (f[d] || 0) + 1; n /= d; } if (n > 1) f[n] = (f[n] || 0) + 1; return f; };
  const kr = (a, p) => { if (p === 2) return a % 2 === 0 ? 0 : ([1, 7].includes(mod(a, 8)) ? 1 : -1); const r = mod(a, p); if (!r) return 0; let x = 1, b = r, e = (p - 1) / 2; while (e) { if (e & 1) x = x * b % p; b = b * b % p; e >>= 1; } return x === 1 ? 1 : -1; };
  const phi = n => { let c = 0; for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++; return c; };
  function genus(N) {
    const f = fac(N); let mu = N; for (const p in f) mu = mu * (+p + 1) / +p;
    let n2 = N % 4 === 0 ? 0 : 1; if (n2) for (const p in f) n2 *= 1 + kr(-4, +p);
    let n3 = N % 9 === 0 ? 0 : 1; if (n3) for (const p in f) n3 *= 1 + kr(-3, +p);
    let ni = 0; for (let d = 1; d <= N; d++) if (N % d === 0) ni += phi(gcd(d, N / d));
    return Math.round(1 + mu / 12 - n2 / 4 - n3 / 3 - ni / 2);
  }
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  function count(c, p) {
    const [a1, a2, a3, a4, a6] = c.map(t => mod(t, p)); let n = 1;
    for (let x = 0; x < p; x++) for (let y = 0; y < p; y++) if (mod(y * y + a1 * x * y + a3 * y - (x * x % p * x + a2 * x % p * x + a4 * x + a6), p) === 0) n++;
    return n;
  }
  const PRE = [
    { A: 13, B: 243, t: '13 + 3⁵ = 2⁸', p: 5, cur: [[1, 0, 1, -5, -8], 'y² + xy + y = x³ − 5x − 8（导子 26）'] },
    { A: 169, B: 343, t: '13² + 7³ = 2⁹', p: 5, cur: [[0, 0, 1, 1, 0], 'y² + y = x³ + x（导子 91）'] },
    { A: 139, B: 2048, t: '139 + 2¹¹ = 3⁷', p: 7, cur: [[1, 1, 0, -3, -4], 'y² + xy = x³ + x² − 3x − 4（导子 139，不同余！）'] },
    { A: 243, B: 269, t: '3⁵ + 269 = 2⁹', p: 5 },
    { A: 3, B: 125, t: '3 + 5³ = 2⁷', p: 5 },
    { A: 5, B: 27, t: '5 + 3³ = 2⁵', p: 5 },
    { A: 1, B: 63, t: '1 + 63 = 2⁶', p: 7 }
  ];
  const PS = [3, 5, 7, 11, 13];
  function analyse(A, B, p) {
    const C = A + B; const f = fac(A * B * C); const rows = []; let N = 1, Np = 1, Ns = 1;
    for (const l of Object.keys(f).map(Number).sort((a, b) => a - b)) {
      const v = l === 2 ? 2 * f[l] - 8 : 2 * f[l]; const keep = v % p !== 0;
      N *= l; if (keep) Np *= l; if (keep && l !== p) Ns *= l;
      rows.push({ l, e: f[l], v, keep });
    }
    const kSerre = (N % p !== 0 || rows.find(r => r.l === p && !r.keep) === undefined) ? 2 : p + 1;
    return { C, rows, N, Np, Ns, kSerre };
  }
  function valid(A, B) { const C = A + B; if (A < 1 || B < 1 || gcd(A, B) !== 1) return '需要正整数且互素'; const ev = [A, B, C].find(t => t % 2 === 0); if (ev % 32) return '偶数项必须被 32 整除（否则在 2 处不是半稳定的）'; if (A * B * C > 1e12) return '数太大了'; return ''; }

  GRHW.register('ch13-frey', (root, H) => {
    let A = 13, B = 243, p = 5, cur = PRE[0].cur;
    const ctl = H.el(root, 'div', 'ctl'); const sel = H.el(ctl, 'select');
    PRE.forEach((q, i) => { const o = H.el(sel, 'option', null, q.t); o.value = i; });
    const o = H.el(sel, 'option', null, '自己输入…'); o.value = -1;
    const ia = H.el(ctl, 'input'); ia.type = 'number'; ia.style.width = '6em'; ia.value = A; const ib = H.el(ctl, 'input'); ib.type = 'number'; ib.style.width = '6em'; ib.value = B;
    const ps = H.el(ctl, 'select'); PS.forEach(q => { const o = H.el(ps, 'option', null, 'p = ' + q); o.value = q; }); ps.value = p;
    sel.onchange = () => { const i = +sel.value; if (i >= 0) { A = PRE[i].A; B = PRE[i].B; p = PRE[i].p; cur = PRE[i].cur; ia.value = A; ib.value = B; ps.value = p; } else cur = null; draw(); };
    ia.oninput = ib.oninput = () => { A = +ia.value; B = +ib.value; cur = null; sel.value = -1; draw(); };
    ps.onchange = () => { p = +ps.value; draw(); };
    const out = H.el(root, 'div', 'out'); const tb = H.el(root, 'div'); const cmp = H.el(root, 'div', 'out');
    function draw() {
      const err = valid(A, B); cmp.innerHTML = '';
      if (err) { out.innerHTML = `<span style="color:#b00">${err}</span>`; tb.innerHTML = ''; return; }
      const r = analyse(A, B, p);
      out.innerHTML = `<b>${A} + ${B} = ${r.C}</b>，Frey 曲线 y² = x(x − ${A})(x + ${B})，导子 N = ${r.N}。取 p = ${p}：` +
        `权 2 下能降到的水平 <b style="color:#c2620c">N′ = ${r.Np}</b>（X₀(N′) 的亏格 ${genus(r.Np)}）；Serre 的 N(ρ̄) = ${r.Ns}，k(ρ̄) = ${r.kSerre}。` +
        (p === 3 ? '<br><span style="color:#b00">p = 3：ρ̄ 可能可约，Ribet 定理不一定适用。</span>' : '');
      let h = '<table style="border-collapse:collapse;font-size:13px;margin:.4em 0"><tr><th>ℓ</th><th>v_ℓ(ABC)</th><th>v_ℓ(Δ_min)</th><th>' + p + ' 整除？</th><th>结果</th></tr>';
      for (const x of r.rows) h += `<tr style="background:${x.keep ? '#fff' : '#fde3c6'}"><td>${x.l}</td><td>${x.e}</td><td>${x.v}${x.l === 2 ? '（= 2·' + x.e + ' − 8）' : ''}</td><td>${x.keep ? '否' : '是'}</td><td>${x.keep ? '保留' : (x.l === p ? '去掉（在 p 处有限平坦）' : '去掉：ρ̄ 在此非分歧')}</td></tr>`;
      tb.innerHTML = h.replace(/<td>/g, '<td style="border:1px solid #ddd;padding:2px 8px">').replace(/<th>/g, '<th style="border:1px solid #ddd;padding:2px 8px;background:#f3f0e8">') + '</table>';
      if (cur) {
        const fr = [0, B - A, 0, -A * B, 0]; let ok = 0, tot = 0; let s = `<div style="margin:.3em 0">与 ${cur[1]} 比较 a_q（q ∤ ${r.N * (r.N % r.Np ? r.Np : 1)}）：</div><div style="display:flex;flex-wrap:wrap;gap:3px">`;
        for (let q = 3; q < 120; q++) {
          if (!isP(q) || (A * B * r.C) % q === 0 || r.Np % q === 0) continue;
          const a = q + 1 - count(fr, q), b = q + 1 - count(cur[0], q), m = mod(a - b, p) === 0; tot++; if (m) ok++;
          s += `<span style="font:11px sans-serif;padding:2px 4px;border-radius:4px;background:${m ? '#fde3c6' : '#f6c9c9'}">q=${q}: ${a} | ${b}</span>`;
        }
        cmp.innerHTML = s + `</div><div style="margin-top:.3em">${ok}/${tot} 个模 ${p} 同余${ok === tot ? '：<b style="color:#c2620c">全部同余</b>，降水平在这里看得见。' : '：不同余，降到的新形式不是这条曲线。'}</div>`;
      }
    }
    draw();
  });

  GRHW.register('ch13-ladder', (root, H) => {
    let mode = 0, p = 5;
    const ctl = H.el(root, 'div', 'ctl'); const sel = H.el(ctl, 'select');
    H.el(sel, 'option', null, '假想的费马解 aᵖ + bᵖ = cᵖ').value = -1;
    PRE.forEach((q, i) => { const o = H.el(sel, 'option', null, q.t); o.value = i; });
    sel.value = -1; mode = -1;
    const ps = H.el(ctl, 'select'); PS.slice(1).forEach(q => { const o = H.el(ps, 'option', null, 'p = ' + q); o.value = q; }); ps.value = p;
    sel.onchange = () => { mode = +sel.value; if (mode >= 0) { p = PRE[mode].p; ps.value = p; } draw(); };
    ps.onchange = () => { p = +ps.value; draw(); };
    const cv = H.canvas(root, 680, 230); const out = H.el(root, 'div', 'out');
    function box(ctx, x, y, w, t1, t2, col) { ctx.fillStyle = col; ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.roundRect(x, y, w, 54, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = '#222'; ctx.font = 'bold 13px sans-serif'; ctx.textAlign = 'center'; ctx.fillText(t1, x + w / 2, y + 22); ctx.font = '11px sans-serif'; ctx.fillText(t2, x + w / 2, y + 42); ctx.textAlign = 'left'; }
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      let steps;
      if (mode < 0) {
        steps = [['2·3·ℓ₃·…·ℓₖ', '导子 rad(abc)', '#e8eefc'], ['2·ℓ₃·…·ℓₖ', '去掉 3（v₃ = 2p·v₃(abc)）', '#e8eefc'], ['…', '逐个去掉奇素数', '#e8eefc'], ['2', 'g(X₀(2)) = 0：空的！', '#f6c9c9']];
        out.innerHTML = `假想的解中 abc 的奇素因子 ℓ 都满足 v_ℓ(Δ_min) = 2p·v_ℓ(abc)，被 ${p} 整除，可以一个一个去掉；2 处的指数 2p·v₂(b) − 8 不被 ${p} 整除，所以停在 N = 2。但 S₂(Γ₀(2)) = 0，没有新形式可落脚：矛盾。（3 不一定整除 abc，图中只是示意。）`;
      } else {
        const q = PRE[mode]; const r = analyse(q.A, q.B, p); let N = r.N; steps = [[String(N), `导子，g = ${genus(N)}`, '#e8eefc']];
        for (const x of r.rows) if (!x.keep) { N /= x.l; steps.push([String(N), `去掉 ${x.l}，g = ${genus(N)}`, N === r.Np ? '#fde3c6' : '#e8eefc']); }
        if (steps.length === 1) steps[0][2] = '#fde3c6';
        out.innerHTML = `${q.t}，p = ${p}：` + (steps.length === 1 ? '没有素数满足 p | v_ℓ(Δ_min)，一步也降不了。' : `从 ${r.N} 降到 ${r.Np}。真实曲线是模的、ρ̄ 不可约，所以终点的亏格一定大于 0（终点处确实有一个模 ${p} 同余的新形式）。`);
      }
      const n = steps.length, bw = Math.min(150, (w - 20 - (n - 1) * 30) / n);
      steps.forEach((s, i) => { const x = 10 + i * (bw + 30), y = 40 + i * 35; box(ctx, x, y, bw, s[0], s[1], s[2]); if (i) { ctx.strokeStyle = '#c2620c'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(x - 28, y - 8); ctx.lineTo(x - 4, y + 10); ctx.stroke(); ctx.lineWidth = 1; } });
      ctx.fillStyle = '#666'; ctx.font = '12px sans-serif'; ctx.fillText('水平 N（权 2）', 10, 20);
    }
    draw();
  });
})();
