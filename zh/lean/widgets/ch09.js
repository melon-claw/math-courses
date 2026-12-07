GRHW.register('ch09-names', (root, H) => {
  const W = {
    add:'加法 +',sub:'减法 −',mul:'乘法 ×',div:'除法 ÷',neg:'负号 −a，或“< 0”',inv:'逆 a⁻¹',pow:'自然数次幂 a^n',sq:'平方',sqrt:'平方根',
    rpow:'实数次幂 x^y（Real.rpow）',cpow:'复数次幂 z^s（Complex.cpow）',zpow:'整数次幂',npow:'自然数次幂',exp:'指数函数',log:'对数',
    eq:'等于 =',ne:'不等于 ≠',lt:'小于 <',le:'小于等于 ≤',gt:'大于 >',ge:'大于等于 ≥',zero:'0',one:'1',two:'2',
    pos:'正：0 < a',nonneg:'非负：0 ≤ a',nonpos:'非正：a ≤ 0',abs:'绝对值 |a|',norm:'范数 ‖a‖（复数的模）',dvd:'整除 ∣',mem:'属于 ∈',
    sum:'有限和 ∑',prod:'有限积 ∏，或二元组',card:'元素个数 #s',comm:'交换律',assoc:'结合律',cancel:'消去',self:'同一变量出现两次',
    cast:'类型转换 ↑',natCast:'自然数的类型转换 ↑n',intCast:'整数的类型转换',left:'左边（的参数）',right:'右边（的参数）',iff:'结论是“当且仅当”',
    of:'“由……”：后面是前提',mono:'单调',strictMono:'严格单调',inj:'单射',exists:'存在 ∃',forall:'对所有 ∀',eventually:'最终成立 ∀ᶠ',
    tendsto:'趋于（极限）',atTop:'x → +∞',nhds:'某点附近',succ:'后继 n+1',pred:'前驱 n−1',floor:'向下取整 ⌊x⌋',ceil:'向上取整',
    max:'最大值',min:'最小值',between:'在两者之间',or:'或 ∨',and:'且 ∧',not:'非 ¬',rfl:'自反性 a = a',refl:'自反性',trans:'传递性',symm:'对称性',
    exponent:'指数（幂里的那个指数）',base:'底数',mul_self:'a·a',sub_self:'a − a',add_self:'a + a',odd:'奇数',even:'偶数',prime:'素数',Prime:'素数（命题）',
    coprime:'互素',Coprime:'互素（命题）',gcd:'最大公约数',lcm:'最小公倍数',mod:'取余 %',modEq:'同余',primeFactors:'全体素因子',divisors:'全体正因子',
    range:'Finset.range n = {0,…,n−1}',Icc:'闭区间',Ico:'左闭右开区间',Ioc:'左开右闭区间',Ioo:'开区间',univ:'全集',filter:'筛选',
    re:'实部',im:'虚部',conj:'复共轭',star:'星运算（复数里就是共轭）',LFunction:'L 函数',changeLevel:'改变特征的模（提升）',
    sum_range_succ:'∑ 到 n+1 = ∑ 到 n + 最后一项',ne_zero:'≠ 0',eq_zero:'= 0',lt_one:'< 1',one_lt:'1 <',le_one:'≤ 1',one_le:'1 ≤',
    apply:'把函数作用到参数上（apply 引理：f x 等于什么）',def:'按定义展开',mk:'构造子',out:'取出 Fact 里的命题',
    congr:'两边同时作用',ext:'外延性：逐点相等则相等',id:'恒等',comp:'复合 ∘',map:'映射、像',image:'像',preimage:'原像',
    integral:'积分',deriv:'导数',continuous:'连续',differentiable:'可微',analytic:'解析',zeta:'ζ 函数',riemannZeta:'黎曼 ζ 函数',
    factorial:'阶乘',choose:'二项式系数',totient:'欧拉函数 φ',iff_of:'由……得等价',natAbs:'整数的绝对值（自然数）',
  };
  const ex = ['left_ne_zero_of_mul','rpow_le_rpow_of_exponent_le','sub_le_iff_le_add','Finset.prod_ne_zero_iff','mul_le_mul_of_nonneg_left','exists_between','tendsto_rpow_atTop','Nat.prime_of_mem_primeFactors','abs_sub_comm','LFunction_ne_zero_of_one_le_re'];
  const ctl = H.el(root,'div','ctl'); const inp = document.createElement('input'); inp.value = ex[0];
  inp.style.cssText='width:min(420px,90%);font-family:monospace;font-size:1em;padding:.25em .4em'; ctl.appendChild(inp);
  const exs = H.el(root,'div','ctl'); H.el(exs,'span',null,'例子：');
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
    if(ns.length){const d=document.createElement('div');d.innerHTML=`<b>命名空间</b> <code>${ns.join('.')}</code>：说明它属于哪一块（例如 Nat 是自然数、Finset 是有限集、Real 是实数）。`;out.appendChild(d);}
    const row=document.createElement('div');row.style.cssText='display:flex;flex-wrap:wrap;gap:.4em;margin:.5em 0';
    let unknown=0;
    toks.forEach(t=>{const c=document.createElement('div');const m=W[t]||(t==='₀'?'“带零的群”版本（如域中需要 ≠ 0 的版本）':(/^'+$/.test(t)?'撇号：同一结论的变体':null));
      if(!m)unknown++;
      c.style.cssText=`border:1px solid ${m?'#c2620c':'#bbb'};border-radius:6px;padding:.2em .5em;background:${t==='of'?'#eef4ff':m?'#fff4e8':'#f5f5f5'}`;
      c.innerHTML=`<code style="background:none;font-weight:700">${t}</code><br><span style="font-size:.85em;color:#444">${m||'（词表里没有，可能是一个概念名）'}</span>`;row.appendChild(c);});
    out.appendChild(row);
    const i=toks.indexOf('of'); const s=document.createElement('div');
    if(i>0) s.innerHTML=`<b>读法：</b>结论是 <code>${toks.slice(0,i).join('_')}</code> 描述的东西；<code>of</code> 后面的 <code>${toks.slice(i+1).join('_')}</code> 是前提。`;
    else if(toks.includes('iff')) s.innerHTML='<b>读法：</b>结论是一个“当且仅当”。用 <code>.1</code> 从左推右，<code>.2</code> 从右推左。';
    else s.innerHTML='<b>读法：</b>名字按结论里符号出现的顺序拼读；没有 <code>of</code>，说明前提要么没有，要么藏在隐式参数和实例参数里。';
    out.appendChild(s);
    const n=document.createElement('div');n.style.cssText='color:#6b7280;font-size:.85em;margin-top:.3em';n.textContent='提示：猜完后在 Lean 里用 #check @名字 看真正的陈述。'+(unknown?' 灰色的词不在本词表中。':'');out.appendChild(n);
  }
  inp.addEventListener('input',draw); draw();
});
