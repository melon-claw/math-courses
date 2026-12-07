GRHW.register('ch09-names', (root, H) => {
  const W = {
    add:'addition +',sub:'subtraction −',mul:'multiplication ×',div:'division ÷',neg:'negation −a, or "< 0"',inv:'inverse a⁻¹',pow:'natural power a^n',sq:'square',sqrt:'square root',
    rpow:'real power x^y (Real.rpow)',cpow:'complex power z^s (Complex.cpow)',zpow:'integer power',npow:'natural power',exp:'exponential function',log:'logarithm',
    eq:'equals =',ne:'not equal ≠',lt:'less than <',le:'less or equal ≤',gt:'greater than >',ge:'greater or equal ≥',zero:'0',one:'1',two:'2',
    pos:'positive: 0 < a',nonneg:'nonnegative: 0 ≤ a',nonpos:'nonpositive: a ≤ 0',abs:'absolute value |a|',norm:'norm ‖a‖ (modulus of a complex number)',dvd:'divides ∣',mem:'element of ∈',
    sum:'finite sum ∑',prod:'finite product ∏, or a pair',card:'number of elements #s',comm:'commutativity',assoc:'associativity',cancel:'cancellation',self:'the same variable appears twice',
    cast:'coercion ↑',natCast:'coercion of a natural number ↑n',intCast:'coercion of an integer',left:'the left (argument)',right:'the right (argument)',iff:'the conclusion is an "iff"',
    of:'"from …": what follows are hypotheses',mono:'monotone',strictMono:'strictly monotone',inj:'injective',exists:'there exists ∃',forall:'for all ∀',eventually:'eventually holds ∀ᶠ',
    tendsto:'tends to (limit)',atTop:'x → +∞',nhds:'near a point',succ:'successor n+1',pred:'predecessor n−1',floor:'floor ⌊x⌋',ceil:'ceiling',
    max:'maximum',min:'minimum',between:'in between',or:'or ∨',and:'and ∧',not:'not ¬',rfl:'reflexivity a = a',refl:'reflexivity',trans:'transitivity',symm:'symmetry',
    exponent:'exponent (of a power)',base:'base',mul_self:'a·a',sub_self:'a − a',add_self:'a + a',odd:'odd',even:'even',prime:'prime',Prime:'prime (proposition)',
    coprime:'coprime',Coprime:'coprime (proposition)',gcd:'greatest common divisor',lcm:'least common multiple',mod:'remainder %',modEq:'congruence',primeFactors:'all prime factors',divisors:'all positive divisors',
    range:'Finset.range n = {0,…,n−1}',Icc:'closed interval',Ico:'half-open interval [a,b)',Ioc:'half-open interval (a,b]',Ioo:'open interval',univ:'the whole set',filter:'filter (select)',
    re:'real part',im:'imaginary part',conj:'complex conjugate',star:'star operation (conjugation for complex numbers)',LFunction:'L-function',changeLevel:'change the modulus of a character (lift)',
    sum_range_succ:'∑ up to n+1 = ∑ up to n + last term',ne_zero:'≠ 0',eq_zero:'= 0',lt_one:'< 1',one_lt:'1 <',le_one:'≤ 1',one_le:'1 ≤',
    apply:'applying a function to an argument (an apply lemma: what f x equals)',def:'unfold by definition',mk:'constructor',out:'extract the proposition inside a Fact',
    congr:'apply to both sides',ext:'extensionality: pointwise equal implies equal',id:'identity',comp:'composition ∘',map:'map, image',image:'image',preimage:'preimage',
    integral:'integral',deriv:'derivative',continuous:'continuous',differentiable:'differentiable',analytic:'analytic',zeta:'ζ function',riemannZeta:'Riemann ζ function',
    factorial:'factorial',choose:'binomial coefficient',totient:'Euler totient φ',iff_of:'equivalence obtained from …',natAbs:'absolute value of an integer (as a natural number)',
  };
  const ex = ['left_ne_zero_of_mul','rpow_le_rpow_of_exponent_le','sub_le_iff_le_add','Finset.prod_ne_zero_iff','mul_le_mul_of_nonneg_left','exists_between','tendsto_rpow_atTop','Nat.prime_of_mem_primeFactors','abs_sub_comm','LFunction_ne_zero_of_one_le_re'];
  const ctl = H.el(root,'div','ctl'); const inp = document.createElement('input'); inp.value = ex[0];
  inp.style.cssText='width:min(420px,90%);font-family:monospace;font-size:1em;padding:.25em .4em'; ctl.appendChild(inp);
  const exs = H.el(root,'div','ctl'); H.el(exs,'span',null,'Examples: ');
  ex.forEach(e=>{const b=document.createElement('button');b.textContent=e;b.style.fontFamily='monospace';b.onclick=()=>{inp.value=e;draw();};exs.appendChild(b);});
  const out = H.el(root,'div'); out.style.cssText='margin-top:.5em;font-family:"Noto Sans CJK SC",sans-serif;font-size:.92em';
  function split(name){
    const parts = name.split('.'); const last = parts.pop(); const ns = parts;
    const toks = last.replace(/[₀'']+$/,m=>'_'+m).split('_').filter(x=>x);
    // greedy merge of known two-word tokens
    const res=[]; for(let i=0;i<toks.length;i++){const two=toks[i]+'_'+(toks[i+1]||''); if(W[two]&&toks[i+1]){res.push(two);i++;} else res.push(toks[i]);}
    return {ns,toks:res};
  }
  function draw(){
    const {ns,toks} = split(inp.value.trim()); out.innerHTML='';
    if(ns.length){const d=document.createElement('div');d.innerHTML=`<b>Namespace</b> <code>${ns.join('.')}</code>: tells you which area it belongs to (e.g. Nat is natural numbers, Finset is finite sets, Real is real numbers).`;out.appendChild(d);}
    const row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:.4em;margin:.5em 0';
    let unknown=0;
    toks.forEach(t=>{const c=document.createElement('div');const m=W[t]||(t==='₀'?'"group with zero" version (e.g. the version for fields that needs ≠ 0)':(/^'+$/.test(t)?'prime: a variant of the same result':null));
      if(!m)unknown++;
      c.style.cssText=`border:1px solid ${m?'#c2620c':'#bbb'};border-radius:6px;padding:.2em .5em;background:${t==='of'?'#eef4ff':m?'#fff4e8':'#f5f5f5'}`;
      c.innerHTML=`<code style="background:none;font-weight:700">${t}</code><br><span style="font-size:.85em;color:#444">${m||'(not in the word list; perhaps the name of a concept)'}</span>`;row.appendChild(c);});
    out.appendChild(row);
    const i=toks.indexOf('of'); const s=document.createElement('div');
    if(i>0) s.innerHTML=`<b>How to read it:</b> the conclusion is what <code>${toks.slice(0,i).join('_')}</code> describes; <code>${toks.slice(i+1).join('_')}</code> after <code>of</code> are the hypotheses.`;
    else if(toks.includes('iff')) s.innerHTML='<b>How to read it:</b> the conclusion is an "if and only if". Use <code>.1</code> to go left to right and <code>.2</code> to go right to left.';
    else s.innerHTML='<b>How to read it:</b> the name spells out the symbols of the conclusion in order; with no <code>of</code>, there are either no hypotheses or they hide in implicit and instance arguments.';
    out.appendChild(s);
    const n=document.createElement('div');n.style.cssText='color:#6b7280;font-size:.85em;margin-top:.3em';n.textContent='Tip: after guessing, use #check @name in Lean to see the real statement.'+(unknown?' Grey words are not in this word list.':'');out.appendChild(n);
  }
  inp.addEventListener('input',draw); draw();
});
