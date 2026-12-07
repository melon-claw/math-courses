GRHW.register('ch00-near', (root, H) => {
  let n = 3, N = 120;
  const s1 = H.slider(root, 'exponent n', 3, 8, 1, 3, v => { n = v; draw(); });
  const s2 = H.slider(root, 'search limit N', 20, 300, 10, 120, v => { N = v; draw(); });
  const out = H.el(root, 'div', 'out');
  const cv = H.canvas(root, 700, 260);
  const list = H.el(root, 'div', 'out');
  function draw() {
    const res = [];
    for (let x = 2; x <= N; x++) for (let y = x; y <= N; y++) {
      const s = Math.pow(x, n) + Math.pow(y, n);
      const z = Math.round(Math.pow(s, 1 / n));
      const d = BigInt(x) ** BigInt(n) + BigInt(y) ** BigInt(n) - BigInt(z) ** BigInt(n);
      const q = Math.abs(Number(d)) / Math.pow(x, n);   // error relative to the smaller term
      res.push({ x, y, z, d, q });
    }
    res.sort((a, b) => a.q - b.q);
    const top = res.slice(0, 8);
    const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h);
    const zmax = Math.round(Math.pow(2, 1 / n) * N) + 1, ymin = -1, ymax = 6;
    const X = z => 40 + (w - 60) * z / zmax, Y = v => h - 30 - (h - 50) * (Math.max(ymin, Math.min(v, ymax)) - ymin) / (ymax - ymin);
    ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.moveTo(40, 10); ctx.lineTo(40, h - 30); ctx.lineTo(w - 10, h - 30); ctx.stroke();
    ctx.fillStyle = '#555'; ctx.font = '11px sans-serif';
    for (let v = ymin; v <= ymax; v += 1) ctx.fillText(v, 22, Y(v) + 4);
    ctx.fillText('z', w - 20, h - 12); ctx.fillText('vertical axis: −log₁₀( |x^n+y^n−z^n| / x^n ); higher = closer', 46, 20);
    for (const r of res) {
      if (r.q === 0) continue;
      ctx.fillStyle = 'rgba(29,78,216,0.25)'; ctx.fillRect(X(r.z) - 1, Y(-Math.log10(r.q)) - 1, 2, 2);
    }
    for (const r of top) { ctx.fillStyle = '#c2620c'; ctx.beginPath(); ctx.arc(X(r.z), Y(-Math.log10(r.q)), 4, 0, 7); ctx.fill(); }
    out.innerHTML = `Among the ${res.length} pairs (x, y) with 2 ≤ x ≤ y ≤ ${N}, the number for which x<sup>${n}</sup>+y<sup>${n}</sup> is exactly an ${n}-th power: <b>${res.filter(r => r.d === 0n).length}</b>. The error is measured against the smaller term x<sup>${n}</sup>, which rules out trivial near-misses such as “2³ + 120³ ≈ 120³”.`;
    list.innerHTML = 'The 8 closest pairs (orange dots):<br>' + top.map(r => {
      const d = r.d;
      return `${r.x}<sup>${n}</sup> + ${r.y}<sup>${n}</sup> = ${r.z}<sup>${n}</sup> ${d >= 0n ? '+' : '−'} ${(d >= 0n ? d : -d).toString()}`;
    }).join('<br>');
  }
  draw(); s1.fire();
});

GRHW.register('ch00-timeline', (root, H) => {
  const ev = [
    [1637, 'Fermat’s margin note', 'Fermat claims there are no solutions for n ≥ 3, leaving only “the margin is too narrow”.', []],
    [1640, 'Fermat: n = 4', 'Infinite descent proves x⁴ + y⁴ = z² has no solutions, so n = 4 (and every multiple of 4) holds. (Chapter 2)', [4]],
    [1770, 'Euler: n = 3', 'Euler gives a proof for n = 3 in his Algebra, using factorizations of numbers of the form a² + 3b². (Chapter 3)', [3, 4]],
    [1825, 'Dirichlet, Legendre: n = 5', 'The two independently settle n = 5.', [3, 4, 5]],
    [1839, 'Lamé: n = 7', 'Lamé settles n = 7. He then tries to handle every p at once with cyclotomic integers.', [3, 4, 5, 7]],
    [1847, 'Kummer: regular primes', 'Lamé announces a “general proof” at the Paris Academy; Liouville points out that unique factorization may fail; Kummer had already found that it does fail, introduced “ideal numbers”, and proved the theorem for all regular primes. The only irregular primes below 100 are 37, 59, 67. (Chapter 4)', 'regular'],
    [1857, 'Kummer: p < 100', 'Kummer goes on to handle 37, 59, 67 (later mathematicians filled in some details), so every prime below 100 is done.', 'all100'],
    [1993, 'Computers: p < 4×10⁶', 'Buhler, Crandall, Ernvall and Metsänkylä use Kummer-type criteria to verify every prime below 4 million by computer. Still only finitely many.', 'all100'],
    [1994, 'Wiles: all n', 'Wiles (with Taylor–Wiles) completes the proof: true for all n ≥ 3. (Chapters 13–16)', 'everything'],
    [2026, 'Claude: Lean check', 'On 4 September Anthropic releases a complete Lean proof written by Claude agents in 11 days: about 13 million lines, using only Lean’s three standard axioms. (Chapter 17)', 'everything']
  ];
  const irregular = [37, 59, 67];
  const primes = []; for (let p = 3; p < 100; p++) { let ok = true; for (let d = 2; d * d <= p; d++) if (p % d === 0) ok = false; if (ok) primes.push(p); }
  const NS = 'http://www.w3.org/2000/svg';
  const svg = document.createElementNS(NS, 'svg'); svg.setAttribute('viewBox', '0 0 720 110'); svg.style.width = '100%';
  root.appendChild(svg);
  const X = i => 40 + i * 640 / (ev.length - 1);
  const line = document.createElementNS(NS, 'line'); line.setAttribute('x1', 20); line.setAttribute('x2', 700); line.setAttribute('y1', 60); line.setAttribute('y2', 60); line.setAttribute('stroke', '#999'); svg.appendChild(line);
  const info = H.el(root, 'div', 'out'); info.style.minHeight = '3.2em';
  const grid = H.el(root, 'div'); grid.style.display = 'flex'; grid.style.flexWrap = 'wrap'; grid.style.gap = '4px'; grid.style.marginTop = '.5em';
  const cells = {};
  const c4 = H.el(grid, 'span', null, '4'); cells[4] = c4;
  primes.forEach(p => cells[p] = H.el(grid, 'span', null, String(p)));
  Object.values(cells).forEach(c => { c.style.cssText = 'display:inline-block;width:2.2em;text-align:center;border-radius:4px;font:12px sans-serif;padding:2px 0'; });
  const legend = H.el(root, 'div', 'out', 'Squares: n = 4 and the odd primes below 100. Orange = proved. The last square stands for “all the infinitely many others”.');
  const rest = H.el(grid, 'span', null, '…∞'); rest.style.cssText = 'display:inline-block;width:3em;text-align:center;border-radius:4px;font:12px sans-serif;padding:2px 0';
  const dots = [];
  function sel(i) {
    const [y, t, d, k] = ev[i];
    info.innerHTML = `<b>${y} · ${t}</b><br>${d}`;
    dots.forEach((c, j) => { c.setAttribute('fill', j === i ? '#8a3b12' : (j < i ? '#c2620c' : '#ddd')); c.setAttribute('r', j === i ? 8 : 6); });
    for (const n in cells) {
      const p = +n;
      let on = Array.isArray(k) ? k.includes(p) : (k === 'regular' ? (p === 4 || !irregular.includes(p)) : true);
      cells[n].style.background = on ? '#c2620c' : '#eee'; cells[n].style.color = on ? '#fff' : '#555';
    }
    rest.style.background = k === 'everything' ? '#c2620c' : '#eee'; rest.style.color = k === 'everything' ? '#fff' : '#555';
  }
  ev.forEach(([y, t], i) => {
    const c = document.createElementNS(NS, 'circle'); c.setAttribute('cx', X(i)); c.setAttribute('cy', 60); c.setAttribute('r', 6); c.style.cursor = 'pointer';
    c.addEventListener('click', () => sel(i)); svg.appendChild(c); dots.push(c);
    const tx = document.createElementNS(NS, 'text'); tx.setAttribute('x', X(i)); tx.setAttribute('y', i % 2 ? 90 : 40); tx.setAttribute('text-anchor', 'middle');
    tx.setAttribute('font-size', '11'); tx.setAttribute('font-family', 'sans-serif'); tx.textContent = y; tx.style.cursor = 'pointer'; tx.addEventListener('click', () => sel(i)); svg.appendChild(tx);
  });
  const ctl = H.el(root, 'div', 'ctl');
  let cur = 0;
  const b1 = H.el(ctl, 'button', null, '← Previous'); const b2 = H.el(ctl, 'button', null, 'Next →');
  b1.onclick = () => { cur = Math.max(0, cur - 1); sel(cur); }; b2.onclick = () => { cur = Math.min(ev.length - 1, cur + 1); sel(cur); };
  dots.forEach((d, i) => d.addEventListener('click', () => cur = i));
  sel(0);
});
