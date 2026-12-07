GRHW.register('ch01-unicode', (root, H) => {
  const D = [
    ['ℕ','\\N','自然数类型 Nat'],['ℤ','\\Z','整数类型 Int'],['ℚ','\\Q','有理数类型 Rat'],['ℝ','\\R','实数类型 Real'],['ℂ','\\C','复数类型 Complex'],
    ['→','\\to \\r','函数类型；命题的“蕴含”'],['←','\\l \\leftarrow','rw [← h] 里表示反方向改写'],['↔','\\iff','当且仅当'],['∀','\\forall','对所有'],['∃','\\exists','存在'],
    ['¬','\\not \\neg','非'],['∧','\\and','且'],['∨','\\or','或'],['≠','\\ne','不等于'],['≤','\\le','小于等于'],['≥','\\ge','大于等于'],
    ['∣','\\mid \\|','整除（不是竖线 |）'],['∑','\\sum','有限求和 Finset.sum'],['∏','\\prod','有限求积 Finset.prod'],['∈','\\in','属于'],['∉','\\notin','不属于'],
    ['⊆','\\subseteq','子集'],['∩','\\cap','交集'],['∪','\\cup','并集'],['∘','\\comp \\o','函数复合'],['↦','\\mapsto','fun x ↦ … 的箭头'],
    ['⟨','\\<','匿名构造子的左括号'],['⟩','\\>','匿名构造子的右括号'],['·','\\.','分情况时每个分支前的小圆点'],['⁻¹','\\inv \\-1','逆元、倒数'],
    ['↑','\\u \\uparrow','类型转换（coercion）的标记'],['⌊','\\lfloor','向下取整左括号，⌊x⌋₊ 是自然数取整'],['⌋','\\rfloor','向下取整右括号'],
    ['∀ᶠ','\\forall \\^f','“最终成立”（第 9 章）'],['≡','\\equiv','同余 a ≡ b [MOD n]'],['⊢','\\|-','证明状态里“要证的目标”'],['∞','\\infty','无穷'],
    ['χ','\\chi','希腊字母 chi'],['ρ','\\rho','希腊字母 rho'],['β','\\beta','希腊字母 beta'],['ε','\\epsilon','希腊字母 epsilon'],['δ','\\delta','希腊字母 delta'],
    ['ψ','\\psi','希腊字母 psi'],['ζ','\\zeta','希腊字母 zeta'],['Λ','\\Lambda','大写 Lambda（von Mangoldt 函数）'],['φ','\\phi','欧拉函数常用字母'],['π','\\pi','圆周率 / 素数计数'],
    ['₀','\\0 \\_0','下标 0，只是名字的一部分'],['₁','\\1 \\_1','下标 1'],['₊','\\_+','下标 +，如 ⌊x⌋₊、ℝ≥0'],['ᵢ','\\_i','下标 i'],['²','\\^2','上标 2（Lean 里一般写 x ^ 2）'],
  ];
  const ctl = H.el(root,'div','ctl'); const lab = H.el(ctl,'label',null,'查找：'); const inp = document.createElement('input');
  inp.placeholder='输入符号、缩写或中文，例如 ≤、\\to、整除'; inp.style.cssText='width:min(360px,80%);font:inherit;padding:.2em .4em';
  lab.appendChild(inp);
  const box = H.el(root,'div'); box.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:.35em;margin-top:.5em;font-size:.88em;font-family:"Noto Sans CJK SC",sans-serif';
  const out = H.el(root,'div','out'); 
  function draw(){
    const q = inp.value.trim().toLowerCase(); box.innerHTML=''; let n=0;
    D.forEach(([s,k,m])=>{ if(q && !(s.includes(q)||k.toLowerCase().includes(q)||m.toLowerCase().includes(q))) return; n++;
      const c=document.createElement('div'); c.style.cssText='border:1px solid #e5e2d9;border-radius:6px;padding:.3em .5em;background:#fdfcf8';
      c.innerHTML=`<span style="font-size:1.5em;color:#8a3b12;display:inline-block;min-width:1.6em">${s}</span> <code>${k.split(' ').join('</code> 或 <code>')}</code><br><span style="color:#555">${m}</span>`; box.appendChild(c);});
    out.textContent = n ? `找到 ${n} 个` : '没找到。试试在编辑器里把鼠标悬停在那个符号上，会显示输入方法。';
  }
  inp.addEventListener('input',draw); draw();
});
