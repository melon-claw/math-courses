GRHW.register('ch01-unicode', (root, H) => {
  const D = [
    ['ℕ','\\N','natural number type Nat'],['ℤ','\\Z','integer type Int'],['ℚ','\\Q','rational number type Rat'],['ℝ','\\R','real number type Real'],['ℂ','\\C','complex number type Complex'],
    ['→','\\to \\r','function type; "implies" between propositions'],['←','\\l \\leftarrow','in rw [← h]: rewrite in the reverse direction'],['↔','\\iff','if and only if'],['∀','\\forall','for all'],['∃','\\exists','there exists'],
    ['¬','\\not \\neg','not'],['∧','\\and','and'],['∨','\\or','or'],['≠','\\ne','not equal'],['≤','\\le','less than or equal'],['≥','\\ge','greater than or equal'],
    ['∣','\\mid \\|','divides (not the vertical bar |)'],['∑','\\sum','finite sum Finset.sum'],['∏','\\prod','finite product Finset.prod'],['∈','\\in','element of'],['∉','\\notin','not an element of'],
    ['⊆','\\subseteq','subset'],['∩','\\cap','intersection'],['∪','\\cup','union'],['∘','\\comp \\o','function composition'],['↦','\\mapsto','the arrow in fun x ↦ …'],
    ['⟨','\\<','left bracket of the anonymous constructor'],['⟩','\\>','right bracket of the anonymous constructor'],['·','\\.','the dot before each branch of a case split'],['⁻¹','\\inv \\-1','inverse, reciprocal'],
    ['↑','\\u \\uparrow','marks a coercion'],['⌊','\\lfloor','left floor bracket; ⌊x⌋₊ is the natural-number floor'],['⌋','\\rfloor','right floor bracket'],
    ['∀ᶠ','\\forall \\^f','"eventually holds" (Chapter 9)'],['≡','\\equiv','congruence a ≡ b [MOD n]'],['⊢','\\|-','the "goal to prove" in a proof state'],['∞','\\infty','infinity'],
    ['χ','\\chi','Greek letter chi'],['ρ','\\rho','Greek letter rho'],['β','\\beta','Greek letter beta'],['ε','\\epsilon','Greek letter epsilon'],['δ','\\delta','Greek letter delta'],
    ['ψ','\\psi','Greek letter psi'],['ζ','\\zeta','Greek letter zeta'],['Λ','\\Lambda','capital Lambda (von Mangoldt function)'],['φ','\\phi','usual letter for Euler\'s totient'],['π','\\pi','pi / prime counting'],
    ['₀','\\0 \\_0','subscript 0, just part of a name'],['₁','\\1 \\_1','subscript 1'],['₊','\\_+','subscript +, as in ⌊x⌋₊, ℝ≥0'],['ᵢ','\\_i','subscript i'],['²','\\^2','superscript 2 (in Lean usually x ^ 2)'],
  ];
  const ctl = H.el(root,'div','ctl'); const lab = H.el(ctl,'label',null,'Search: '); const inp = document.createElement('input');
  inp.placeholder='type a symbol, abbreviation or word, e.g. ≤, \\to, divides'; inp.style.cssText='width:min(360px,80%);font:inherit;padding:.2em .4em';
  lab.appendChild(inp);
  const box = H.el(root,'div'); box.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(210px,1fr));gap:.35em;margin-top:.5em;font-size:.88em;font-family:"Noto Sans CJK SC",sans-serif';
  const out = H.el(root,'div','out'); 
  function draw(){
    const q = inp.value.trim().toLowerCase(); box.innerHTML=''; let n=0;
    D.forEach(([s,k,m])=>{ if(q && !(s.includes(q)||k.toLowerCase().includes(q)||m.toLowerCase().includes(q))) return; n++;
      const c=document.createElement('div'); c.style.cssText='border:1px solid #e5e2d9;border-radius:6px;padding:.3em .5em;background:#fdfcf8';
      c.innerHTML=`<span style="font-size:1.5em;color:#8a3b12;display:inline-block;min-width:1.6em">${s}</span> <code>${k.split(' ').join('</code> or <code>')}</code><br><span style="color:#555">${m}</span>`; box.appendChild(c);});
    out.textContent = n ? `${n} found` : 'Nothing found. In an editor, hover over the symbol to see how to type it.';
  }
  inp.addEventListener('input',draw); draw();
});
