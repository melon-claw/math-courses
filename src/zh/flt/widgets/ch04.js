(function () {
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  GRHW.register('ch04-norms', (root, H) => {
    const ds = [1, 2, 5, 6, 10, 13, 14, 17, 21, 22, 26, 29, 30], hs = { 1: 1, 2: 1, 5: 2, 6: 2, 10: 2, 13: 2, 14: 4, 17: 4, 21: 4, 22: 2, 26: 6, 29: 6, 30: 4 };
    let d = 5;
    const s = H.slider(root, '选择 d（看 Z[√−d]）序号', 0, ds.length - 1, 1, 2, v => { d = ds[v]; draw(); });
    const grid = H.el(root, 'div'); grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin:.5em 0';
    const out = H.el(root, 'div', 'out');
    function norm(m) { const r = []; for (let b = 0; d * b * b <= m; b++) { const a2 = m - d * b * b, a = Math.round(Math.sqrt(a2)); if (a * a === a2) r.push([a, b]); } return r; }
    const fmt = ([a, b]) => b === 0 ? `${a}` : `${a}${'+'}${b === 1 ? '' : b}√−${d}`;
    function draw() {
      grid.innerHTML = '';
      const bad = [];
      for (let q = 2; q < 80; q++) {
        if (!isP(q)) continue;
        let sq = false; for (let x = 0; x < q; x++) if ((x * x + d) % q === 0) sq = true;
        const nm = norm(q);
        const st = d % q === 0 || (q === 2) ? (nm.length ? 'P' : 'R') : !sq ? 'I' : nm.length ? 'P' : 'N';
        // P: q is a norm (splits into principal), I: inert, N: splits/ramifies but not principal, R: ramified non-principal
        if (st === 'N' || st === 'R') bad.push(q);
        const c = H.el(grid, 'span', null, String(q));
        c.title = { P: 'q = N(α)，分解成两个真正的元素', I: '惰性：q 仍不可约', N: '分裂但素因子不是主理想', R: '分歧但素因子不是主理想' }[st];
        c.style.cssText = `display:inline-block;width:2.4em;text-align:center;border-radius:4px;font:12px sans-serif;padding:3px 0;background:${{ P: '#2f8f46', I: '#ddd', N: '#c2620c', R: '#c2620c' }[st]};color:${st === 'I' ? '#333' : '#fff'}`;
      }
      let ex = [];
      for (let i = 0; i < bad.length && ex.length < 4; i++) for (let j = i; j < bad.length && ex.length < 4; j++) {
        const m = bad[i] * bad[j]; const r = norm(m).filter(([a, b]) => b > 0);
        if (r.length) ex.push(`${m} = ${bad[i]} × ${bad[j]} = (${fmt(r[0])})(${fmt([r[0][0], r[0][1]]).replace('+', '−')})`);
      }
      out.innerHTML = `Z[√−${d}]，类数 h = ${hs[d]}。绿色：素数 q 本身是范数 a² + ${d}b²，于是 q = (a+b√−${d})(a−b√−${d}) 是真正元素的乘积。灰色：惰性。橙色：q 在理想层面分解，但素理想不是主理想（“理想数”）。<br>` +
        (bad.length ? `两个橙色素数之积若是范数，就得到两种本质不同的分解：<br>${ex.join('<br>') || '（在此范围内没找到小例子）'}` : '没有橙色：所有理想都是主理想，唯一分解成立。');
    }
    s.fire();
  });

  GRHW.register('ch04-bernoulli', (root, H) => {
    const gcd = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) [a, b] = [b, a % b]; return a; };
    const NMAX = 400; const B = [[1n, 1n]];
    const binom = [[1n]]; for (let n = 1; n <= NMAX + 1; n++) { binom[n] = [1n]; for (let k = 1; k < n; k++) binom[n][k] = binom[n - 1][k - 1] + binom[n - 1][k]; binom[n][n] = 1n; }
    let computed = 0;
    function compute(upto) {
      for (let m = computed + 1; m <= upto; m++) {
        if (m > 1 && m % 2 === 1) { B[m] = [0n, 1n]; continue; }
        let num = 0n, den = 1n;
        for (let k = 0; k < m; k++) { const [a, b] = B[k]; if (a === 0n) continue; num = num * b + binom[m + 1][k] * a * den; den = den * b; const g = gcd(num, den); num /= g; den /= g; }
        let n2 = -num, d2 = den * BigInt(m + 1); const g = gcd(n2, d2); n2 /= g; d2 /= g; if (d2 < 0n) { n2 = -n2; d2 = -d2; }
        B[m] = [n2, d2];
      }
      computed = Math.max(computed, upto);
    }
    let P = 160;
    const s = H.slider(root, '检查素数 p ≤', 40, 400, 10, 160, v => { P = v; draw(); });
    const grid = H.el(root, 'div'); grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin:.5em 0';
    const out = H.el(root, 'div', 'out'); out.style.minHeight = '3em';
    function show(p) {
      const ks = []; for (let k = 2; k <= p - 3; k += 2) if (B[k][0] % BigInt(p) === 0n) ks.push(k);
      const b = ks.length ? B[ks[0]] : null;
      out.innerHTML = ks.length ? `p = ${p} 非正则：它整除 ${ks.map(k => 'B<sub>' + k + '</sub>').join('、')} 的分子。例如 B<sub>${ks[0]}</sub> 的分子有 ${b[0].toString().replace('-', '').length} 位，${b[0].toString().length < 60 ? '= ' + b[0].toString() : '开头是 ' + b[0].toString().slice(0, 30) + '…'}。` :
        `p = ${p} 正则：B<sub>2</sub>, B<sub>4</sub>, …, B<sub>${p - 3}</sub> 的分子都不被 ${p} 整除，所以 Kummer 定理对 n = ${p} 给出费马大定理。`;
    }
    function draw() {
      compute(P); grid.innerHTML = ''; let reg = 0, tot = 0, first = null;
      for (let p = 3; p <= P; p++) {
        if (!isP(p)) continue; tot++;
        let irr = false; for (let k = 2; k <= p - 3; k += 2) if (B[k][0] % BigInt(p) === 0n) { irr = true; break; }
        if (!irr) reg++; else if (!first) first = p;
        const c = H.el(grid, 'span', null, String(p));
        c.style.cssText = `display:inline-block;width:2.4em;text-align:center;border-radius:4px;font:12px sans-serif;padding:3px 0;cursor:pointer;background:${irr ? '#c2620c' : '#e7f3ea'};color:${irr ? '#fff' : '#333'}`;
        c.onclick = () => show(p);
      }
      H.el(grid, 'div', 'out', `${tot} 个奇素数中正则的有 ${reg} 个（${(100 * reg / tot).toFixed(1)}%）；启发式预测约 60.65%。橙色 = 非正则。`).style.width = '100%';
      show(first || 37);
    }
    s.fire();
  });
})();
