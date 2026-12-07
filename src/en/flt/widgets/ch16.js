(function () {
  GRHW.register('ch16-route', (root, H) => {
    const ctl = H.el(root, 'div', 'ctl'); H.el(ctl, 'span', null, 'n = '); const inp = H.el(ctl, 'input'); inp.type = 'number'; inp.value = 2026; inp.style.width = '8em';
    const out = H.el(root, 'div', 'out');
    const fac = n => { const f = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { f.push(d); n /= d; } if (n > 1) f.push(n); return f; };
    function draw() {
      const n = Math.floor(+inp.value);
      if (!(n >= 3) || n > 1e12) { out.innerHTML = 'Enter an integer from 3 to 10¹² (n = 1 and 2 have solutions: n = 2 gives Pythagorean triples, Chapter 1).'; return; }
      const f = fac(n); const odd = [...new Set(f.filter(p => p > 2))]; let h = `n = ${n} = ${f.join(' × ')}.<br>`;
      const routes = [];
      if (n % 4 === 0) routes.push('<b>4 | n</b>: follows from the case n = 4 (Fermat’s infinite descent, Chapter 2).');
      if (odd.includes(3)) routes.push('<b>3 | n</b>: follows from the case n = 3 (Euler, descent in Z[ω], Chapter 3).');
      const big = odd.filter(p => p >= 5);
      if (big.length) { const p = big[0]; routes.push(`<b>${p} | n</b>: follows from the case p = ${p}: Frey curve y² = x(x − a^${p})(x + b^${p}) (Chapter 13) ⇒ Wiles modularity (Chapters 14–15) ⇒ Ribet lowers to level 2 (Chapter 13) ⇒ S₂(Γ₀(2)) = 0 (Chapter 9).` + (p <= 7 ? ` There is also a classical proof (p = ${p} is a regular prime, Kummer, Chapter 4).` : '')); }
      if (!routes.length) routes.push('(n a power of 2 with 4 ∤ n forces n = 2, but n ≥ 3.)');
      out.innerHTML = h + routes.map(r => '• ' + r).join('<br>') + (routes.length > 1 ? '<br>Any one of these routes is enough.' : '');
    }
    inp.oninput = draw; draw();
  });
  const N = {
    flt: [340, 20, 'Fermat’s Last Theorem', 'new', 'For n ≥ 3, xⁿ + yⁿ = zⁿ has no solutions in positive integers.', 'Chapter 16'],
    n4: [80, 20, 'n = 4', 'old', 'Fermat (c. 1640): infinite descent.', 'Chapter 2'],
    n3: [190, 20, 'n = 3', 'old', 'Euler (1770): descent in Z[ω].', 'Chapter 3'],
    D: [560, 20, 'S₂(Γ₀(2)) = 0', 'old', 'X₀(2) has genus 0 (genus formula).', 'Chapter 9'],
    R: [470, 110, 'Ribet lowering', 'new', 'Ribet (proved 1986, published 1990): the ε conjecture.', 'Chapter 13'],
    W: [250, 110, 'Semistable modularity', 'new', 'Wiles; Taylor–Wiles (1995).', 'Chapters 14–15'],
    F: [620, 110, 'Frey curve', 'new', 'Frey (1984–86), Serre (1985–87): semistable, conductor rad(abc), ρ̄ unramified at odd ℓ | abc.', 'Chapter 13'],
    Mz: [560, 200, 'Mazur’s theorem', 'old', 'Mazur (1977–78): rational isogeny theorem, so ρ̄ is irreducible.', 'Chapter 7'],
    Tt: [660, 200, 'Tate curve', 'old', 'Tate (1959): uniformization at multiplicative reduction.', 'Chapter 13'],
    Sh: [540, 255, 'Shimura curves / Ihara', 'old', 'Čerednik–Drinfeld reduction; Ihara’s lemma (1975).', 'Chapter 13'],
    W1: [60, 200, 'Start: L–T', 'old', 'Langlands (1980) – Tunnell (1981): ρ̄₃ is modular.', 'Chapter 14'],
    W2: [180, 200, 'R = T (minimal)', 'new', 'Taylor–Wiles patching (1994).', 'Chapter 15'],
    W3: [300, 200, 'Num. criterion', 'new', 'Wiles: induction with the numerical criterion; Selmer group and congruence module grow in step.', 'Chapters 14–15'],
    W4: [140, 290, '3–5 trick', 'new', 'Wiles: twists of X(5), Hilbert irreducibility, X₀(15).', 'Chapter 14'],
    Mzd: [260, 290, 'Deformations', 'old', 'Mazur (1989): universal deformation rings.', 'Chapter 14'],
    ES: [400, 300, 'Eichler–Shimura–Deligne', 'old', 'Galois representations of newforms.', 'Chapters 10, 12'],
    Lb: [70, 360, 'Base change', 'old', 'Langlands base change via the trace formula (1980).', 'Chapter 14']
  };
  const E = [['n4', 'flt'], ['n3', 'flt'], ['D', 'flt'], ['R', 'flt'], ['W', 'flt'], ['F', 'flt'], ['F', 'R'], ['Mz', 'R'], ['Tt', 'F'], ['Sh', 'R'], ['W1', 'W'], ['W2', 'W'], ['W3', 'W'], ['W4', 'W'], ['Mzd', 'W2'], ['ES', 'W2'], ['ES', 'R'], ['Sh', 'W3'], ['Lb', 'W1'], ['W1', 'W4'], ['Mz', 'F']];
  GRHW.register('ch16-graph', (root, H) => {
    const cv = H.canvas(root, 720, 420); const out = H.el(root, 'div', 'out'); let sel = 'W';
    const anc = k => { const s = new Set([k]); let ch = true; while (ch) { ch = false; for (const [a, b] of E) if (s.has(b) && !s.has(a)) { s.add(a); ch = true; } } return s; };
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h); const A = anc(sel);
      for (const [a, b] of E) { const [x1, y1] = N[a], [x2, y2] = N[b]; ctx.strokeStyle = A.has(a) && A.has(b) ? '#c2620c' : '#ccc'; ctx.lineWidth = A.has(a) && A.has(b) ? 2 : 1; ctx.beginPath(); ctx.moveTo(x1, y1 + 14); ctx.lineTo(x2, y2 + 14); ctx.stroke(); }
      ctx.lineWidth = 1;
      for (const k in N) { const [x, y, t, kind] = N[k]; ctx.font = '12px sans-serif'; const tw = ctx.measureText(t).width + 16; ctx.fillStyle = k === sel ? '#c2620c' : (kind === 'new' ? '#fde3c6' : '#e8eefc'); ctx.strokeStyle = A.has(k) ? '#c2620c' : '#999'; ctx.beginPath(); ctx.roundRect(x - tw / 2, y, tw, 28, 8); ctx.fill(); ctx.stroke(); ctx.fillStyle = k === sel ? '#fff' : '#222'; ctx.textAlign = 'center'; ctx.fillText(t, x, y + 18); ctx.textAlign = 'left'; }
      ctx.font = '11px sans-serif'; ctx.fillStyle = '#fde3c6'; ctx.fillRect(10, h - 16, 12, 10); ctx.fillStyle = '#333'; ctx.fillText('Built for Fermat (1984–1995)', 26, h - 7); ctx.fillStyle = '#e8eefc'; ctx.fillRect(200, h - 16, 12, 10); ctx.fillStyle = '#333'; ctx.fillText('Existing foundations', 216, h - 7);
      const [, , t, kind, d, c] = N[sel]; out.innerHTML = `<b>${t}</b> (${kind === 'new' ? 'built for Fermat' : 'existing foundation'}, ${c}): ${d}<br>Orange outline: every node it depends on (${A.size - 1} in all).`;
    }
    cv.c.addEventListener('click', ev => { const r = cv.c.getBoundingClientRect(); const x = (ev.clientX - r.left) * cv.w / r.width, y = (ev.clientY - r.top) * cv.h / r.height; let b = null, bd = 1e9; for (const k in N) { const d = Math.hypot(N[k][0] - x, N[k][1] + 14 - y); if (d < bd) { bd = d; b = k; } } if (bd < 70) { sel = b; draw(); } });
    draw();
  });
})();
