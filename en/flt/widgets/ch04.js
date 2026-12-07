(function () {
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  GRHW.register('ch04-norms', (root, H) => {
    const ds = [1, 2, 5, 6, 10, 13, 14, 17, 21, 22, 26, 29, 30], hs = { 1: 1, 2: 1, 5: 2, 6: 2, 10: 2, 13: 2, 14: 4, 17: 4, 21: 4, 22: 2, 26: 6, 29: 6, 30: 4 };
    let d = 5;
    const s = H.slider(root, 'choose d (look at Z[√−d])', 0, ds.length - 1, 1, 2, v => { d = ds[v]; draw(); });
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
        c.title = { P: 'q = N(α), factors into two actual elements', I: 'inert: q stays irreducible', N: 'split, but the prime factors are not principal', R: 'ramified, but the prime factor is not principal' }[st];
        c.style.cssText = `display:inline-block;width:2.4em;text-align:center;border-radius:4px;font:12px sans-serif;padding:3px 0;background:${{ P: '#2f8f46', I: '#ddd', N: '#c2620c', R: '#c2620c' }[st]};color:${st === 'I' ? '#333' : '#fff'}`;
      }
      let ex = [];
      for (let i = 0; i < bad.length && ex.length < 4; i++) for (let j = i; j < bad.length && ex.length < 4; j++) {
        const m = bad[i] * bad[j]; const r = norm(m).filter(([a, b]) => b > 0);
        if (r.length) ex.push(`${m} = ${bad[i]} × ${bad[j]} = (${fmt(r[0])})(${fmt([r[0][0], r[0][1]]).replace('+', '−')})`);
      }
      out.innerHTML = `Z[√−${d}], class number h = ${hs[d]}. Green: the prime q is itself a norm a² + ${d}b², so q = (a+b√−${d})(a−b√−${d}) is a product of actual elements. Grey: inert. Orange: q factors at the level of ideals, but the prime ideals are not principal (“ideal numbers”).<br>` +
        (bad.length ? `When a product of two orange primes is a norm, we get two essentially different factorizations:<br>${ex.join('<br>') || '(no small example found in this range)'}` : 'No orange: every ideal is principal and unique factorization holds.');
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
    const s = H.slider(root, 'check primes p ≤', 40, 400, 10, 160, v => { P = v; draw(); });
    const grid = H.el(root, 'div'); grid.style.cssText = 'display:flex;flex-wrap:wrap;gap:4px;margin:.5em 0';
    const out = H.el(root, 'div', 'out'); out.style.minHeight = '3em';
    function show(p) {
      const ks = []; for (let k = 2; k <= p - 3; k += 2) if (B[k][0] % BigInt(p) === 0n) ks.push(k);
      const b = ks.length ? B[ks[0]] : null;
      out.innerHTML = ks.length ? `p = ${p} is irregular: it divides the numerator of ${ks.map(k => 'B<sub>' + k + '</sub>').join(', ')}. For example the numerator of B<sub>${ks[0]}</sub> has ${b[0].toString().replace('-', '').length} digits, ${b[0].toString().length < 60 ? '= ' + b[0].toString() : 'starting ' + b[0].toString().slice(0, 30) + '…'}.` :
        `p = ${p} is regular: none of the numerators of B<sub>2</sub>, B<sub>4</sub>, …, B<sub>${p - 3}</sub> is divisible by ${p}, so Kummer’s theorem gives Fermat’s Last Theorem for n = ${p}.`;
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
      H.el(grid, 'div', 'out', `${reg} of the ${tot} odd primes are regular (${(100 * reg / tot).toFixed(1)}%); the heuristic prediction is about 60.65%. Orange = irregular.`).style.width = '100%';
      show(first || 37);
    }
    s.fire();
  });
})();
