(function () {
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  GRHW.register('ch11-hecke23', (root, H) => {
    let P = 300;
    const s = H.slider(root, '素数上限', 50, 3000, 50, 300, v => { P = v; draw(); });
    const out = H.el(root, 'div', 'out'); const cv = H.canvas(root, 680, 120); const box = H.el(root, 'div'); box.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin-top:.4em';
    function draw() {
      const M = P; const c = new Array(M + 1).fill(0); c[0] = 1;
      for (const m of [1, 23]) for (let n = 1; m * n <= M; n++) for (let i = M; i >= m * n; i--) c[i] -= c[i - m * n];
      const coef = n => n >= 1 ? c[n - 1] : 0;
      let cnt = { 3: 0, 1: 0, 0: 0 }, ok = 0, tot = 0; box.innerHTML = '';
      for (let p = 2; p <= P; p++) {
        if (!isP(p) || p === 23) continue; tot++;
        let r = 0; for (let x = 0; x < p; x++) if (((x * x % p) * x - x - 1) % p === 0 || ((x * x % p) * x - x - 1) % p === -p) r++;
        r = 0; for (let x = 0; x < p; x++) { const v = ((x * x % p) * x % p - x - 1) % p; if ((v + p) % p === 0) r++; }
        cnt[r]++; if (r - 1 === coef(p)) ok++;
        if (p < 400) { const d = H.el(box, 'span'); d.style.cssText = `font:11px sans-serif;padding:2px 4px;border-radius:4px;background:${r === 3 ? '#c2620c' : r === 1 ? '#fde3c6' : '#e8eefc'};color:${r === 3 ? '#fff' : '#333'}`; d.textContent = `${p}: ${r}根, 系数${coef(p)}`; }
      }
      out.innerHTML = `${tot} 个素数（p ≠ 23, p ≤ ${P}）中，“根数 − 1 = q^p 的系数”成立 <b>${ok}</b> 次。`;
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      const items = [[3, '3 个根（Frob = 恒等）', 1 / 6, '#c2620c'], [1, '1 个根（对换）', 1 / 2, '#e9a25f'], [0, '0 个根（3-轮换）', 1 / 3, '#6b8fe0']];
      items.forEach(([k, lab, th, col], i) => {
        const y = 12 + i * 36, fr = cnt[k] / tot; ctx.fillStyle = col; ctx.fillRect(220, y, 420 * fr, 22);
        ctx.strokeStyle = '#1f2328'; ctx.beginPath(); ctx.moveTo(220 + 420 * th, y - 3); ctx.lineTo(220 + 420 * th, y + 25); ctx.stroke();
        ctx.fillStyle = '#1f2328'; ctx.font = '12px sans-serif'; ctx.fillText(lab, 6, y + 15); ctx.fillText(`${(100 * fr).toFixed(1)}%（预测 ${(100 * th).toFixed(1)}%）`, 226 + 420 * fr, y + 15);
      });
    }
    s.fire();
  });

  GRHW.register('ch11-padic', (root, H) => {
    const ps = [2, 3, 5, 7, 11, 13, 17, 29, 41];
    let l = 5, which = 0; const D = 12;
    const s = H.slider(root, 'ℓ（序号）', 0, ps.length - 1, 1, 2, v => { l = ps[v]; draw(); });
    const ctl = H.el(root, 'div', 'ctl'); const sel = H.el(ctl, 'select');
    const items = ['−1', '1/3', '−1/7', '√−1（需要 ℓ ≡ 1 mod 4）', '√2（需要 ℓ ≡ ±1 mod 8）', '√7（需要 7 是模 ℓ 的平方）'];
    items.forEach((t, i) => { const o = H.el(sel, 'option', null, t); o.value = i; }); sel.onchange = () => { which = +sel.value; draw(); };
    const out = H.el(root, 'div', 'out');
    const md = (a, m) => ((a % m) + m) % m;
    const inv = (a, m) => { let [r0, r1, s0, s1] = [md(a, m), m, 1n, 0n]; while (r1) { const q = r0 / r1;[r0, r1] = [r1, r0 - q * r1];[s0, s1] = [s1, s0 - q * s1]; } return r0 === 1n ? md(s0, m) : null; };
    function digits(x, L) { const d = []; for (let i = 0; i < D; i++) { d.push(Number(x % L)); x /= L; } return d; }
    function draw() {
      const L = BigInt(l), M = L ** BigInt(D); let val = null, steps = '';
      if (which === 0) val = M - 1n;
      else if (which === 1 || which === 2) { const den = which === 1 ? 3n : 7n; const i = inv(den, M); if (i === null) { out.innerHTML = `ℓ = ${l} 整除分母，${items[which]} 不在 Z<sub>${l}</sub> 中（它在 Q<sub>${l}</sub> 中，但 |·|<sub>${l}</sub> > 1）。`; return; } val = which === 1 ? i : md(-i, M); }
      else {
        const a = [-1n, 2n, 7n][which - 3]; let x0 = null; for (let x = 0n; x < L; x++) if (md(x * x - a, L) === 0n && x !== 0n) { x0 = x; break; }
        if (x0 === null || l === 2) { out.innerHTML = `${items[which].split('（')[0]} 在 Z<sub>${l}</sub> 中不存在：x² ≡ ${a} (mod ${l}) ${l === 2 ? '在 ℓ = 2 时需要特殊处理（Hensel 引理要求导数 2x 不被 ℓ 整除）' : '无解'}。`; return; }
        let x = x0, m = L; const st = [`mod ${l}: x = ${x0}`];
        for (let k = 2; k <= D; k++) { const m2 = m * L; const f = md(x * x - a, m2); const t = md(-(f / m) * inv(md(2n * x, L), L), L); x = x + t * m; m = m2; if (k <= 5) st.push(`mod ${l}^${k}: x = ${x}`); }
        val = x; steps = '<br>Hensel 提升：' + st.join(' → ') + ' → …';
      }
      const d = digits(val, L);
      out.innerHTML = `${items[which].split('（')[0]} 在 Z<sub>${l}</sub> 中的展开（从低位到高位）：<br><span style="font-family:monospace;font-size:1.05em">${d.join(' ')} …</span><br>即 ${d.slice(0, 5).map((c, i) => i ? `${c}·${l}${i > 1 ? '<sup>' + i + '</sup>' : ''}` : c).join(' + ')} + …` + steps +
        `<br>检验：取前 ${D} 位得到的整数 x 满足 ${which === 0 ? 'x + 1' : which === 1 ? '3x − 1' : which === 2 ? '7x + 1' : 'x² − (' + ['-1', '2', '7'][which - 3] + ')'} ≡ 0 (mod ${l}<sup>${D}</sup>)。`;
    }
    s.fire();
  });
})();
