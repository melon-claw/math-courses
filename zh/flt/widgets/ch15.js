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
      out.innerHTML = `${name}，ℓ = ${l}，n = ${n}：在 q < 60000 中，q ≡ 1 (mod ${m}) 的素数有 ${tot} 个，其中 Frobenius 特征值不同（a_q² ≢ 4 mod ${l}，橙色）的有 <b>${ok}</b> 个，比例 ${(ok / tot).toFixed(3)}。` +
        `若像是整个 GL₂(F_${l})，Chebotarev 预测比例约为 1 − 2ℓ/(ℓ² − 1) = ${pred.toFixed(3)}。下方列出前 60 个候选。` + (ok === 0 ? '<br><b style="color:#b00">一个辅助素数也没有：Taylor–Wiles 方法在这里无法启动。</b>' : '');
    }
    draw();
  });
  const EV = [
    [1986.6, '1986 夏', 'Ribet 证明 ε 猜想', '第 13 章：Frey 曲线 + Ribet 降水平 ⇒ “半稳定模性 ⇒ FLT”。Wiles 听说后决定秘密投入这个问题。'],
    [1991.5, '1991 夏', '转向 Kolyvagin–Flach', '第 14.4 节：Iwasawa 理论的尝试未能给出 Selmer 群的上界；Coates 提到学生 Flach 的工作，Wiles 改用 Euler 系统思路。'],
    [1993.0, '1993.1', '向 Katz 透露', 'Wiles 借一门研究生课“椭圆曲线上的计算”请 Katz 逐步检查论证，学生渐渐散去，只剩 Katz。'],
    [1993.47, '1993.6.21–23', '剑桥三次演讲', '第 14 章的框架：3–5 技巧、R = T、数值判据；最后一讲结尾宣布推出费马大定理。'],
    [1993.65, '1993.8–9', '审稿发现缺口', '第 15.1 节：六位审稿人；Katz（与 Illusie）审第 3 章；Euler 系统无法按需要构造。'],
    [1993.93, '1993.12.4', '公开承认问题', 'Wiles 发电子邮件说明证明中有一个问题，并表示相信很快能修好。'],
    [1994.05, '1994.1', 'Taylor 加入', '前学生、审稿人之一 Richard Taylor 来到普林斯顿合作。'],
    [1994.72, '1994.9.19', '关键的顿悟', '第 15.2–15.3 节：Kolyvagin–Flach 让被放弃的 Iwasawa 路线走通；这就是 Taylor–Wiles 方法（辅助素数 + 拼接）。'],
    [1994.8, '1994.10', '两篇手稿完成', 'Wiles 的长文 + Taylor–Wiles 的短文送给同行，并很快公开。'],
    [1995.37, '1995.5', 'Annals 第 141 卷', '两篇论文同时发表（第 443–551 页、第 553–572 页）。'],
    [1995.6, '1995.8', 'Boston 会议', '十天的教学会议，讲义成书 Modular Forms and Fermat\'s Last Theorem（1997）。']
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
      out.innerHTML = `<b>${EV[sel][1]}　${EV[sel][2]}</b><br>${EV[sel][3]}`;
    }
    cv.c.addEventListener('click', ev => { const r = cv.c.getBoundingClientRect(); const x = (ev.clientX - r.left) * (cv.w / r.width); let b = 0, bd = 1e9; EV.forEach((e, i) => { const d = Math.abs(X(i) - x); if (d < bd) { bd = d; b = i; } }); sel = b; draw(); });
    draw();
  });
})();
