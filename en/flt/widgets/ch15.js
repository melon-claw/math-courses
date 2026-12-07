(function () {
  const mod = (a, m) => ((a % m) + m) % m;
  const isP = n => { if (n < 2) return false; for (let d = 2; d * d <= n; d++) if (n % d === 0) return false; return true; };
  function count(c, p) {
    const [a1, a2, a3, a4, a6] = c.map(t => mod(t, p)); let n = 1;
    const sq = new Int8Array(p).fill(-1); sq[0] = 0; for (let y = 1; y < p; y++) sq[(y * y) % p] = 1;
    for (let x = 0; x < p; x++) { const x2 = (x * x) % p, x3 = (x2 * x) % p; n += 1 + sq[mod(4 * mod(x3 + a2 * x2 + a4 * x + a6, p) + mod(a1 * x + a3, p) ** 2, p)]; }
    return n;
  }
  const CUR = [['37a: y² + y = x³ − x', [0, 0, 1, -1, 0], 37], ['11a: y² + y = x³ − x²', [0, -1, 1, 0, 0], 11], ['17a: y² + xy + y = x³ − x² − x − 14', [1, -1, 1, -1, -14], 17], ['14a: y² + xy + y = x³ + 4x − 6', [1, 0, 1, 4, -6], 14]];
  GRHW.register('ch15-aux', (root, H) => {
    let ci = 0, l = 5, n = 1;
    const ctl = H.el(root, 'div', 'ctl'); const s = H.el(ctl, 'select'); CUR.forEach((c, i) => { const o = H.el(s, 'option', null, c[0]); o.value = i; }); s.onchange = () => { ci = +s.value; draw(); };
    const ls = H.el(ctl, 'select'); [3, 5, 7].forEach(v => { const o = H.el(ls, 'option', null, 'ℓ = ' + v); o.value = v; }); ls.value = l; ls.onchange = () => { l = +ls.value; draw(); };
    H.slider(root, 'n', 1, 3, 1, n, v => { n = v; draw(); });
    const out = H.el(root, 'div', 'out'); const box = H.el(root, 'div'); box.style.cssText = 'display:flex;flex-wrap:wrap;gap:3px;margin-top:.4em';
    function draw() {
      const [name, c, N] = CUR[ci]; const m = l ** n; let tot = 0, ok = 0; box.innerHTML = '';
      for (let q = m + 1; q < 60000; q += m) {
        if (!isP(q) || N % q === 0) continue; tot++;
        const a = q + 1 - count(c, q); const good = mod(a * a - 4, l) !== 0; if (good) ok++;
        if (tot <= 60) { const d = H.el(box, 'span'); d.style.cssText = `font:11px sans-serif;padding:2px 4px;border-radius:4px;background:${good ? '#fde3c6' : '#eee'}`; d.textContent = `q=${q}: a_q≡${mod(a, l)}`; }
      }
      const pred = 1 - 2 * l / (l * l - 1);
      out.innerHTML = `${name}, ℓ = ${l}, n = ${n}: among q < 60000 there are ${tot} primes with q ≡ 1 (mod ${m}); of these, <b>${ok}</b> have distinct Frobenius eigenvalues (a_q² ≢ 4 mod ${l}, orange), a proportion of ${(ok / tot).toFixed(3)}. ` +
        `If the image is all of GL₂(F_${l}), Chebotarev predicts about 1 − 2ℓ/(ℓ² − 1) = ${pred.toFixed(3)}. The first 60 candidates are listed below.` + (ok === 0 ? '<br><b style="color:#b00">Not a single auxiliary prime: the Taylor–Wiles method cannot even start here.</b>' : '');
    }
    draw();
  });
  const EV = [
    [1986.6, 'Summer 1986', 'Ribet proves ε', 'Chapter 13: Frey curve + Ribet level lowering ⇒ “semistable modularity ⇒ FLT”. On hearing this, Wiles decided to work on the problem in secret.'],
    [1991.5, 'Summer 1991', 'Kolyvagin–Flach', 'Section 14.4: the attempt via Iwasawa theory failed to bound the Selmer group; Coates mentioned his student Flach’s work, and Wiles switched to an Euler-system approach.'],
    [1993.0, 'Jan 1993', 'Tells Katz', 'Wiles used a graduate course, “Calculations with elliptic curves”, to have Katz check the argument step by step; the students drifted away until only Katz was left.'],
    [1993.47, '21–23 Jun 1993', 'Cambridge talks', 'The framework of Chapter 14: the 3–5 trick, R = T, the numerical criterion; the last lecture ended by announcing that Fermat’s Last Theorem follows.'],
    [1993.65, 'Aug–Sep 1993', 'Referees find gap', 'Section 15.1: six referees; Katz (with Illusie) refereed Chapter 3; the Euler system could not be constructed as needed.'],
    [1993.93, '4 Dec 1993', 'Admits a problem', 'Wiles sent an email saying there was a problem in the proof and that he believed he could fix it soon.'],
    [1994.05, 'Jan 1994', 'Taylor joins', 'Richard Taylor, his former student and one of the referees, came to Princeton to collaborate.'],
    [1994.72, '19 Sep 1994', 'The insight', 'Sections 15.2–15.3: Kolyvagin–Flach made the abandoned Iwasawa route work; this is the Taylor–Wiles method (auxiliary primes + patching).'],
    [1994.8, 'Oct 1994', 'Two manuscripts', 'Wiles’s long paper and the short Taylor–Wiles paper were sent to colleagues and soon made public.'],
    [1995.37, 'May 1995', 'Annals vol. 141', 'Both papers appeared together (pages 443–551 and 553–572).'],
    [1995.6, 'Aug 1995', 'Boston conference', 'A ten-day instructional conference; the lectures became the book Modular Forms and Fermat\'s Last Theorem (1997).']
  ];
  GRHW.register('ch15-timeline', (root, H) => {
    const cv = H.canvas(root, 680, 150); const out = H.el(root, 'div', 'out'); let sel = 7;
    const X = i => 55 + i * (570 / (EV.length - 1));
    function draw() {
      const { ctx, w, h } = cv; ctx.clearRect(0, 0, w, h);
      ctx.strokeStyle = '#999'; ctx.beginPath(); ctx.moveTo(20, 70); ctx.lineTo(w - 20, 70); ctx.stroke();
      EV.forEach((e, i) => {
        const x = X(i); ctx.fillStyle = i === sel ? '#c2620c' : (e[0] >= 1993.6 && e[0] < 1994.75 ? '#b55' : '#3b5fae');
        ctx.beginPath(); ctx.arc(x, 70, i === sel ? 9 : 6, 0, 7); ctx.fill();
        ctx.fillStyle = '#333'; ctx.font = '11px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(e[1], x, i % 2 ? 100 : 45); ctx.font = i === sel ? 'bold 11px sans-serif' : '11px sans-serif'; ctx.fillText(e[2], x, i % 2 ? 116 : 29); ctx.textAlign = 'left';
      });
      out.innerHTML = `<b>${EV[sel][1]}: ${EV[sel][2]}</b><br>${EV[sel][3]}`;
    }
    cv.c.addEventListener('click', ev => { const r = cv.c.getBoundingClientRect(); const x = (ev.clientX - r.left) * (cv.w / r.width); let b = 0, bd = 1e9; EV.forEach((e, i) => { const d = Math.abs(X(i) - x); if (d < bd) { bd = d; b = i; } }); sel = b; draw(); });
    draw();
  });
})();
