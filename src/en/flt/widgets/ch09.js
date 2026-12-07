(function () {
  const gcd = (a, b) => b ? gcd(b, a % b) : a;
  const fac = n => { const f = {}; for (let d = 2; d * d <= n; d++) while (n % d === 0) { f[d] = (f[d] || 0) + 1; n /= d; } if (n > 1) f[n] = (f[n] || 0) + 1; return f; };
  const kr = (a, p) => { if (p === 2) return a % 2 === 0 ? 0 : ([1, 7].includes(((a % 8) + 8) % 8) ? 1 : -1); const r = ((a % p) + p) % p; if (!r) return 0; let x = 1, b = r, e = (p - 1) / 2; while (e) { if (e & 1) x = x * b % p; b = b * b % p; e >>= 1; } return x === 1 ? 1 : -1; };
  const phi = n => { let c = 0; for (let k = 1; k <= n; k++) if (gcd(k, n) === 1) c++; return c; };
  function data(N) {
    const f = fac(N); let mu = N; for (const p in f) mu = mu * (+p + 1) / +p;
    let n2 = N % 4 === 0 ? 0 : 1; if (n2) for (const p in f) n2 *= 1 + kr(-4, +p);
    let n3 = N % 9 === 0 ? 0 : 1; if (n3) for (const p in f) n3 *= 1 + kr(-3, +p);
    let ni = 0; for (let d = 1; d <= N; d++) if (N % d === 0) ni += phi(gcd(d, N / d));
    const g = Math.round(1 + mu / 12 - n2 / 4 - n3 / 3 - ni / 2);
    return { mu, n2, n3, ni, g };
  }
  const beta = m => { const f = fac(m); let b = 1; for (const p in f) b *= f[p] === 1 ? -2 : f[p] === 2 ? 1 : 0; return b; };
  const G = {}; const g = N => G[N] ?? (G[N] = data(N).g);
  const newdim = N => { let s = 0; for (let M = 1; M <= N; M++) if (N % M === 0) s += beta(N / M) * g(M); return s; };
  GRHW.register('ch09-genus', (root, H) => {
    let N = 2, R = 60;
    const s = H.slider(root, 'selected N =', 1, 200, 1, 2, v => { N = v; draw(); });
    const out = H.el(root, 'div', 'out'); out.style.minHeight = '4em';
    const grid = H.el(root, 'div'); grid.style.cssText = 'display:grid;grid-template-columns:repeat(auto-fill,minmax(52px,1fr));gap:3px;margin-top:.5em';
    function draw() {
      const d = data(N), nd = newdim(N);
      out.innerHTML = `N = ${N}: μ = ${d.mu}, ν₂ = ${d.n2}, ν₃ = ${d.n3}, ν∞ = ${d.ni}, g = 1 + ${d.mu}/12 − ${d.n2}/4 − ${d.n3}/3 − ${d.ni}/2 = <b>${d.g}</b> = dim S₂(Γ₀(${N})); of which the new subspace has dimension <b>${nd}</b>.` +
        (d.g === 0 ? (N === 2 ? '<br><b>This is the end point of Fermat’s Last Theorem: there are no weight-2 cusp forms of level 2.</b>' : '<br>Genus 0: no weight-2 cusp forms, hence no elliptic curve of conductor ' + N + '.') : '');
      grid.innerHTML = '';
      for (let n = 1; n <= Math.max(R, N); n++) {
        const gg = g(n), nn = newdim(n); const c = H.el(grid, 'div');
        c.style.cssText = `font:11px sans-serif;text-align:center;padding:3px 0;border-radius:4px;cursor:pointer;${n === N ? 'outline:2px solid #8a3b12;' : ''}background:${gg === 0 ? '#eee' : nn > 0 ? '#c2620c' : '#fde3c6'};color:${nn > 0 && gg ? '#fff' : '#333'}`;
        c.innerHTML = `<b>${n}</b><br>g=${gg}${nn ? ' new' + nn : ''}`; c.onclick = () => s.set(n);
      }
    }
    H.el(root, 'div', 'out', 'Grey: genus 0; light orange: oldforms only; dark orange: has newforms (“new k” is the dimension of the new subspace). Click a cell to select it.');
    s.fire();
  });

  GRHW.register('ch09-hecke', (root, H) => {
    const M = 60; const sig = (k, n) => { let s = 0n; for (let d = 1; d <= n; d++) if (n % d === 0) s += BigInt(d) ** BigInt(k); return s; };
    function prod(spec) { const P = new Array(M + 1).fill(0n); P[0] = 1n; for (const [m, e] of spec) for (let n = 1; m * n <= M; n++) for (let r = 0; r < e; r++) for (let i = M; i >= m * n; i--) P[i] -= P[i - m * n]; return P; }
    const shift = (P, s) => { const c = new Array(M + 1).fill(0n); for (let i = 0; i + s <= M; i++) c[i + s] = P[i]; return c; };
    const D = shift(prod([[1, 24]]), 1), F = shift(prod([[1, 2], [11, 2]]), 1);
    const E4 = [1n]; for (let n = 1; n <= M; n++) E4.push(240n * sig(3, n)); const mul = (a, b) => a.map((_, n) => { let t = 0n; for (let i = 0; i <= n; i++) t += a[i] * b[n - i]; return t; });
    const E43 = mul(mul(E4, E4), E4);
    const forms = [['Δ (weight 12, level 1)', D, 12, 1], ['f₁₁ = q∏(1−qⁿ)²(1−q¹¹ⁿ)² (weight 2, level 11)', F, 2, 11], ['E₄³ (weight 12, level 1)', E43, 12, 1]];
    let fi = 0, p = 2;
    const ctl = H.el(root, 'div', 'ctl'); const sel = H.el(ctl, 'select'); forms.forEach((f, i) => { const o = H.el(sel, 'option', null, f[0]); o.value = i; }); sel.onchange = () => { fi = +sel.value; draw(); };
    const ps = [2, 3, 5, 7, 11, 13];
    const s = H.slider(root, 'p =', 0, ps.length - 1, 1, 0, v => { p = ps[v]; draw(); });
    const box = H.el(root, 'div'); box.style.cssText = 'font:12px sans-serif;overflow:auto';
    const out = H.el(root, 'div', 'out');
    function draw() {
      const [name, a, k, N] = forms[fi]; const L = Math.floor(M / p); const T = [];
      const pk = BigInt(p) ** BigInt(k - 1);
      for (let n = 0; n <= Math.min(L, 10); n++) T.push(N % p === 0 ? a[p * n] : a[p * n] + (n % p === 0 ? pk * a[n / p] : 0n));
      const lam = fi === 2 ? null : a[p];
      let prop = true; let ratio = null;
      for (let n = 0; n < T.length; n++) { if (a[n] === 0n) { if (T[n] !== 0n) prop = false; continue; } if (ratio === null) { if (T[n] % a[n] !== 0n) { prop = false; break; } ratio = T[n] / a[n]; } else if (T[n] !== ratio * a[n]) prop = false; }
      box.innerHTML = `<table><tr><th>n</th>${T.map((_, n) => `<td>${n}</td>`).join('')}</tr><tr><th>coefficient a<sub>n</sub> of f</th>${T.map((_, n) => `<td>${a[n]}</td>`).join('')}</tr><tr><th>${N % p === 0 ? 'U' : 'T'}<sub>${p}</sub>f coefficients</th>${T.map(v => `<td>${v}</td>`).join('')}</tr></table>`;
      out.innerHTML = prop && ratio !== null ? `${N % p === 0 ? 'U' : 'T'}<sub>${p}</sub>f = <b>${ratio}</b> · f: f is an eigenvector, with eigenvalue a<sub>${p}</sub> = ${a[p]}.` :
        `${N % p === 0 ? 'U' : 'T'}<sub>${p}</sub>f is not a multiple of f: E₄³ is not a Hecke eigenform. (The eigenbasis of M₁₂ is Δ and E₁₂; E₄³ = E₁₂ + (432000/691)Δ is a combination of the two, which is why 691 shows up again.)`;
    }
    s.fire();
  });
})();
