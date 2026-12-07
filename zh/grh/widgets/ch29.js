// 第 29 章交互演示：提升计算器、全证明依赖图浏览器、Lean 声明对照阅读器
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa4ae';
  function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function isPrime(n){if(n<2)return false;if(n%2===0)return n===2;if(n%3===0)return n===3;for(let i=5;i*i<=n;i+=6){if(n%i===0||n%(i+2)===0)return false;}return true;}
  function factor(n){const f=[];let m=n;for(let p=2;p*p<=m;p++){if(m%p===0){let e=0;while(m%p===0){m/=p;e++;}f.push([p,e]);}}if(m>1)f.push([m,1]);return f;}
  function phiF(f){let r=1;for(const [p,e] of f)r*=Math.pow(p,e-1)*(p-1);return r;}
  const SUP={'0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  function sup(e){return String(e).split('').map(c=>SUP[c]).join('');}
  function fmtF(f){return f.map(([p,e])=>e>1?p+sup(e):String(p)).join('·');}
  function btn(root,label,on){const b=document.createElement('button');b.textContent=label;b.style.marginRight='6px';b.addEventListener('click',on);root.appendChild(b);return b;}
  function svgEl(tag,attrs,parent){const e=document.createElementNS('http://www.w3.org/2000/svg',tag);for(const k in attrs)e.setAttribute(k,attrs[k]);if(parent)parent.appendChild(e);return e;}

  // ---------- 演示 1：提升计算器 ----------
  GRHW.register('ch29-lift',(root,H)=>{
    let q=5, sigma=0.5;
    H.slider(root,'原来的模 q',1,60,1,q,v=>{q=v;draw();});
    const sS=H.slider(root,'实部 σ = Re s',0.05,1.5,0.05,sigma,v=>{sigma=v;draw();});
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-wrap';out.style.fontFamily='monospace';out.style.fontSize='13px';out.style.margin='.4em 0';
    const {ctx,w,h}=H.canvas(root,720,210);
    function draw(){
      const q0=18480*q, d0=q0/2-1, f=factor(q0), ph=phiF(f);
      const c1=q0%8===0, c2=d0%8===7, c3=gcd(d0,q0)===1, c4=q0%18480===0;
      const ds=[];for(let d=d0;ds.length<5&&d<d0+q0*3000;d+=q0)if(isPrime(d))ds.push(d);
      const ps=f.map(x=>x[0]).filter(p=>q%p!==0);
      let s='';
      s+=`q₀ = 18480·${q} = ${q0} = ${fmtF(f)}     φ(q₀) = ${ph}\n`;
      s+=`d₀ = q₀/2 − 1 = 9240·${q} − 1 = ${d0}${isPrime(d0)?'（素数）':'（不是素数，没关系）'}\n`;
      s+=`判据的条件：8 | q₀ ${c1?'✓':'✗'}   d₀ ≡ ${d0%8} (mod 8) ${c2?'✓':'✗'}   gcd(d₀, q₀) = ${gcd(d0,q0)} ${c3?'✓':'✗'}   18480 | q₀ ${c4?'✓':'✗'}\n`;
      s+=`类 d ≡ d₀ (mod q₀) 中最小的素数：${ds.join(', ')} …（有无穷多个）\n`;
      s+=`单侧上界的常数 64φ(q₀)+3 = ${64*ph+3}\n`;
      s+=`L(s,χ′) = L(s,χ) · ∏ (1 − χ(p)p^(−s))，p 取遍 ${ps.length?ps.join(', '):'（无）'}`;
      out.textContent=s;
      // 画每个欧拉因子在 Re s = σ 上的下界 1 − p^(−σ) 与上界 1 + p^(−σ)
      ctx.clearRect(0,0,w,h);ctx.font='12px sans-serif';
      const x0=60,x1=w-20,y0=20,y1=h-40;
      const X=v=>x0+(x1-x0)*v/2.2;
      ctx.strokeStyle='#ccc';ctx.fillStyle='#555';
      for(let v=0;v<=2.2001;v+=0.5){ctx.beginPath();ctx.moveTo(X(v),y0);ctx.lineTo(X(v),y1);ctx.stroke();ctx.fillText(v.toFixed(1),X(v)-8,y1+16);}
      ctx.strokeStyle=ACC;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(0),y0);ctx.lineTo(X(0),y1);ctx.stroke();ctx.lineWidth=1;
      ctx.fillStyle=INK;ctx.fillText('|1 − χ(p)p^(−s)| 的可能范围（Re s = σ = '+sigma.toFixed(2)+'）：总在 [1 − p^(−σ), 1 + p^(−σ)] 内，左端 > 0',x0,h-6);
      const n=Math.max(ps.length,1), bh=Math.min(26,(y1-y0)/n-6);
      ps.forEach((p,i)=>{
        const y=y0+i*((y1-y0)/n)+4, lo=1-Math.pow(p,-sigma), hi=1+Math.pow(p,-sigma);
        ctx.fillStyle='rgba(29,78,216,0.18)';ctx.fillRect(X(lo),y,X(hi)-X(lo),bh);
        ctx.strokeStyle=BLUE;ctx.strokeRect(X(lo),y,X(hi)-X(lo),bh);
        ctx.fillStyle=INK;ctx.fillText('p = '+p,8,y+bh/2+4);
        ctx.fillStyle=GREEN;ctx.fillText('≥ '+lo.toFixed(3),X(hi)+6,y+bh/2+4);
      });
      if(!ps.length){ctx.fillStyle='#777';ctx.fillText('q 已含 q₀ 的全部素因子：提升不添加任何欧拉因子',x0+10,(y0+y1)/2);}
    }
    draw();
  });

  // ---------- 演示 2：依赖图浏览器 ----------
  const G={"nodes": [{"id": "main", "row": 0, "x": 360, "t": "Main.lean", "s": "五个最终定理", "ch": [[13, "13.7"], [14, "14.5"], [29, "29.1"]], "v": ["4:53:42"], "lean": "riemannHypothesis · riemannZeta_eq_zero_re · LFunction_ne_zero_of_half_lt_re · LFunction_eq_zero_re · LFunction_eq_zero_re_of_isPrimitive", "file": "Main.lean, Statements.lean", "stmt": "RH（Mathlib 的 RiemannHypothesis）；ζ 的非平凡零点实部为 1/2；GRH 半平面形式；GRH 临界线形式；本原特征情形。命题本身写在 Statements.lean 里，只用 Mathlib 的定义。", "tag": "代码", "k": "goal"}, {"id": "zeros", "row": 1, "x": 200, "t": "镜像", "s": "zeros_on_line", "ch": [[13, "13.6–13.7"]], "v": ["55:05", "4:50:54"], "lean": "New.zeros_on_line · New.zeta_zeros_on_line", "file": "New/Main（32 行，源文件不在本书 ref 中）", "stmt": "若对每个 χ，L(s,χ) 在 Re s>1/2 无零点（主特征的 s=1 除外），则 0<Re s<1 中的零点都在 Re s=1/2 上；N=1 的情形给出 RH。", "tag": "推断：内容按 CONTENTS 的文件标题与第 13 章 13.7 节理解", "k": "goal"}, {"id": "grh", "row": 1, "x": 480, "t": "GRH 半平面形式", "s": "grh", "ch": [[13, "13.7"], [14, "14.5"], [29, "29.2"]], "v": ["49:10", "4:50:54"], "lean": "New.grh : DirichletLNonvanishingRightOfHalf", "file": "New/Reduction/OneSidedBound", "stmt": "对每个 N≥1、模 N 的特征 χ 和 Re s>1/2，只要 χ≠1 或 s≠1，就有 L(s,χ)≠0。", "tag": "代码", "k": "goal"}, {"id": "sym", "row": 2, "x": 80, "t": "零点对称", "s": "ZeroSymmetry", "ch": [[10, "10.6"], [13, "13.5–13.6"]], "v": ["34:38", "55:05"], "lean": "New.gammaFactor_eq_zero_or_LFunction_one_sub_eq_zero", "file": "Lib/Analytic/ZeroSymmetry", "stmt": "若 L(s,χ)=0、Re s≠0、s≠1，则 s 是 Γ 因子的极点，或 L(1−s,χ⁻¹)=0。", "tag": "代码", "k": "analytic"}, {"id": "crit", "row": 2, "x": 250, "t": "单侧判据", "s": "Criterion", "ch": [[14, "14.4"], [29, "29.3"]], "v": ["1:08:47"], "lean": "New.LFunction_ne_zero_of_primeRemainder_le", "file": "New/Reduction/Zeros/Criterion", "stmt": "8 | q₀，d₀≡7 (mod 8) 与 q₀ 互素，β>1/2。若对每个素数 d≡d₀ (mod q₀)，最终 R_q₀(x) ≤ x^(β−1)，则对每个模 q₀ 的特征 ψ 和 ρ≠1、Re ρ>β，L(ρ,ψ)≠0。", "tag": "代码", "k": "analytic"}, {"id": "lift", "row": 2, "x": 400, "t": "提升到 18480q", "s": "changeLevel", "ch": [[12, "12.9"], [14, "14.5"]], "v": ["51:21"], "lean": "χ.changeLevel · LFunction_changeLevel（Mathlib）", "file": "New/Reduction/OneSidedBound（grh 的证明内）", "stmt": "模 q 的特征 χ 诱导模 q₀=18480q 的特征 χ′，L(s,χ′)=L(s,χ)·∏(1−χ(p)p^(−s))，乘积取遍 p|q₀、p∤q；这些因子在 Re s>0 不为零。", "tag": "代码", "k": "analytic"}, {"id": "dir", "row": 2, "x": 520, "t": "L(1,χ)≠0", "s": "Dirichlet", "ch": [[13, "13.3"]], "v": ["47:38"], "lean": "LFunction_ne_zero_of_one_le_re（Mathlib）", "file": "New/Reduction/OneSidedBound（grh 的证明内）", "stmt": "Re s≥1 时 L(s,χ)≠0（主特征除去 s=1）。grh 的证明用它处理 ρ=1 的情形。", "tag": "代码", "k": "analytic"}, {"id": "osb", "row": 2, "x": 640, "t": "单侧上界", "s": "OneSidedBound", "ch": [[14, "14.5"], [28, "28.9"], [29, "29.4"]], "v": ["2:11:24"], "lean": "New.eventually_primeRemainder_le_rpow · New.eventually_primeRemainder_natCast_le", "file": "New/Reduction/OneSidedBound", "stmt": "18480 | q₀，d≡q₀/2−1 (mod q₀) 是素数，ε>0：对充分大的实数 y，R_q₀(y) ≤ y^(−1/2+ε)。整数版：0<ε<1/100 时 R_q₀(x) ≤ (64φ(q₀)+3)·x^(−1/2+6ε)。", "tag": "代码", "k": "red"}, {"id": "landau", "row": 3, "x": 90, "t": "Landau 引理", "s": "IsPolar.landau", "ch": [[14, "14.2"]], "v": ["1:08:47"], "lean": "New.IsPolar.landau", "file": "Lib/Analytic/Landau", "stmt": "变换有亚纯延拓（IsPolar）、E(v) 最终 ≤ e^((β−1)v)、实点 x>β 处残数实部 ≥0，则 Re ρ>β 处残数为 0。", "tag": "代码", "k": "analytic"}, {"id": "polar", "row": 3, "x": 200, "t": "残数公式", "s": "PrimeError", "ch": [[11, "11.1–11.4"], [14, "14.3"]], "v": ["59:33", "1:05:13"], "lean": "New.isPolar_primeRemainder", "file": "New/Reduction/Zeros/PrimeError", "stmt": "v ↦ R_q(e^v) 的 Laplace 变换亚纯延拓，在 ρ 处残数为 (n(ρ)−n′(ρ))/(φ(q)ρ(1−ρ))，n 数未扭曲 L 函数的零点，n′ 数扭曲 L 函数的零点。", "tag": "代码", "k": "analytic"}, {"id": "twist", "row": 3, "x": 310, "t": "选 d", "s": "QuadraticTwist", "ch": [[12, "12.10"], [14, "14.4"]], "v": ["1:20:09"], "lean": "New.exists_entireL_quadTwist_ne_zero", "file": "Lib/Analytic/QuadraticTwist", "stmt": "给定 T≥0 与 β>1/2，存在素数 d≡d₀ (mod q₀)，使一切二次扭曲 L(s,ψ·(·/d)) 在 β≤Re s、|Im s|≤T 内无零点（零点密度，靠 Pólya–Vinogradov）。", "tag": "代码", "k": "analytic"}, {"id": "pnt", "row": 3, "x": 440, "t": "R_q 的素数定理", "s": "PrimeNumberTheorem", "ch": [[11, "11.6"], [13, "13.4"]], "v": ["03:36"], "lean": "New.eventually_abs_primeRemainder_le", "file": "New/Reduction/Zeros/PrimeNumberTheorem", "stmt": "d 是奇素数、q 与 d 互素，则对每个 B，最终 |R_q(y)| ≤ (ln y)^(−B)。用在第二个截断 x₁ 处。", "tag": "代码", "k": "analytic"}, {"id": "prl", "row": 3, "x": 560, "t": "除以 m", "s": "primeRemainder_le", "ch": [[29, "29.4"], [28, "28.9"]], "v": ["2:11:24"], "lean": "New.Data.primeRemainder_le", "file": "New/Reduction/OneSidedBound", "stmt": "对数据 D：R_q₀(x) ≤ φ(q₀)(ln b)^6/m + |R_q₀(x₁)| + ln b·|R₁(x₁)|。", "tag": "代码", "k": "red"}, {"id": "exist", "row": 3, "x": 670, "t": "数据存在", "s": "Data/Existence", "ch": [[18, "18.11"], [20, "20.9"], [3, "3.5"]], "v": ["1:40:32"], "lean": "New.eventually_exists_data · New.eventually_exists_data_scales", "file": "New/Reduction/Data/Existence", "stmt": "0<ε<1/100：每个充分大的整数 x 都有数据 D，D.x=x，ln b ≤ 2x^ε，√x ≤ m，x^(ε/12) ≤ ln x₁。", "tag": "代码", "k": "red"}, {"id": "prime", "row": 4, "x": 420, "t": "素数和", "s": "PrimeSums", "ch": [[5, "5.9"], [7, "7.10"], [28, "28.3"]], "v": ["1:34:27", "1:46:11"], "lean": "New.Data.totalRemainder_eq", "file": "New/Reduction/PrimeSums", "stmt": "rem = a·(#Φ_b·(R_q₀(x)−R_q₀(x₁)) + #Φ_a·R₁(x₁))：a-places 上的素数和减去期望值，正是余项。", "tag": "代码", "k": "red"}, {"id": "star", "row": 4, "x": 580, "t": "主不等式", "s": "star_inequality", "ch": [[28, "28.8"]], "v": ["2:05:59", "2:09:03"], "lean": "New.star_inequality", "file": "New/Reduction/MainInequality", "stmt": "m·rem ≤ f·a·(ln b)^5。由 A、B、C 夹逼，主量 mainAmount 两边相消。", "tag": "代码", "k": "red"}, {"id": "A", "row": 5, "x": 360, "t": "定理 A", "s": "短，指数小", "ch": [[28, "28.5"], [24, "24.9"], [25, "25.7"]], "v": ["2:41:21", "2:59:21"], "lean": "New.Data.span_short_integralRamified_eq_top · New.Data.indexLe_normalizedPoincare", "file": "New/Reduction/ShortAndEnough", "stmt": "(a) 源空间由整的、且链提升平方范数 ≤ exp(main − m·rem + f·a·ln⁴b) 的形式张成；(b) 这些像组成的族，指数 ≤ #t·dim(源)·2f·a·ln³b。", "tag": "代码", "k": "thm"}, {"id": "B", "row": 5, "x": 520, "t": "定理 B", "s": "形式够多", "ch": [[28, "28.6"], [23, "23.7"], [24, "24.6"]], "v": ["3:02:10", "3:26:17"], "lean": "New.Data.enough_forms", "file": "New/Reduction/ShortAndEnough", "stmt": "d_T>0，且有有限群 Ḡ 中的集合 t，#t·dim(源) ≤ 5d_T·ln(1+2b²)，这些平移的像张成至少 (1−4/b²)d_T 维。", "tag": "代码", "k": "thm"}, {"id": "C", "row": 5, "x": 660, "t": "定理 C", "s": "整形式必然长", "ch": [[28, "28.7"], [16, "16.10"], [21, "21.9"]], "v": ["3:28:33", "3:48:48"], "lean": "New.Data.integral_forms_long", "file": "New/Determinant/Twist/LongForms", "stmt": "n ≥ (1−4/b²)d 个线性无关的目标形式，指数 ≤ δ、余体积 ≤ c，则 c+2δ ≥ d·(main − 3f·a·ln⁴b)。", "tag": "代码", "k": "thm"}, {"id": "seesaw", "row": 6, "x": 60, "t": "seesaw", "s": "SeesawIdentity", "ch": [[25, "25.6–25.7"]], "v": ["2:37:29"], "lean": "New.Data.seesaw_identity", "file": "New/UpperBound/Seesaw/SeesawIdentity", "stmt": "在分歧源形式上，下链 ∘ Poincaré 级数 = c × 复合 lift（对所有扭是同一个 c≠0）。", "tag": "代码", "k": "input"}, {"id": "size", "row": 6, "x": 160, "t": "复大小", "s": "ArchimedeanSize", "ch": [[19, "19.10"], [21, "21.7"], [23, "23.8"]], "v": ["1:27:31", "1:36:58", "2:43:18"], "lean": "New.Data.weylNormSq_compositeLift_le · D.jetSize", "file": "New/UpperBound/Size/ArchimedeanSize", "stmt": "复合 lift 的复大小上界；j 阶导数收费 s_∞(j)=ln j!+j·ln(M/Ω)。", "tag": "代码", "k": "input"}, {"id": "div", "row": 6, "x": 260, "t": "可除性", "s": "LocalDivisibility", "ch": [[5, "5.9"], [20, "20.10"], [23, "23.8"], [24, "24.10"]], "v": ["1:31:19", "2:45:35", "2:51:12"], "lean": "New.Data.exists_err_gaugeLe_compositeLift", "file": "New/UpperBound/Divisibility/LocalDivisibility", "stmt": "在每个素数 p 处，复合 lift 在一个余长度很小的子模上有 p 进赋值 ≥ gain(p) − allowedLoss(p)。", "tag": "代码", "k": "input"}, {"id": "tl", "row": 6, "x": 360, "t": "扭格与乘积公式", "s": "TwistedLattice", "ch": [[15, "15.12–15.13"], [16, "16.10"], [21, "21.4, 21.9"]], "v": ["1:51:49", "1:54:10", "1:57:19"], "lean": "New.TwistedLattice.covolume_add_index_nonneg · New.log_product_formula", "file": "New/Reduction/Lattices/TwistedLattice, Heights", "stmt": "每个素数一副眼镜：余体积 + 2×指数 加上高度修正 ≥ 0，归根到底是乘积公式。", "tag": "代码", "k": "input"}, {"id": "span", "row": 6, "x": 460, "t": "二阶矩", "s": "SpanningTheorem", "ch": [[23, "23.7"], [24, "24.6"], [27, "27.6"]], "v": ["3:04:22", "3:16:05", "3:18:39"], "lean": "New.Data.isSpread_goodPoincare", "file": "New/Spanning/SecondMoment/SpanningTheorem", "stmt": "Poincaré 映射的平移近等距、二阶矩小，所以少数几个平移就张成几乎全部目标形式。", "tag": "代码", "k": "input"}, {"id": "rallis", "row": 6, "x": 565, "t": "L 值与行列式", "s": "Determinant", "ch": [[25, "25.5, 25.8"]], "v": ["3:37:18", "3:39:36", "3:43:46"], "lean": "New.Data.heightLe_chainDeterminant_one_div · New.Data.exists_hasSmallRatios_heightLe_liftDeterminant_div", "file": "New/Determinant/Twist/LongForms 与 New/Determinant/Norms", "stmt": "链行列式 Z(ξ)=det(Θ_ξ*Θ_ξ) 的比 Z(1)/Z(ξ_ι) 有高度上界，代价由 Hecke L 值之比偿还。", "tag": "代码", "k": "input"}, {"id": "cong", "row": 6, "x": 665, "t": "同余与 Selmer", "s": "Congruences", "ch": [[22, "22.8"], [26, "26.7–26.10"]], "v": ["3:51:09", "4:00:35", "4:14:01"], "lean": "D.HasSmallRatios · D.IsRegularFamily · New.Selmer.ribet_columns", "file": "New/Congruences", "stmt": "正则扭族：分母（同余数）小、L 值比可控；同余经 Ribet 方法变成 Galois 上同调类，Selmer 群小则同余浅。", "tag": "代码（陈述）；“同余→Selmer”的连接是推断", "k": "input"}, {"id": "lib", "row": 7, "x": 560, "t": "Lib 背景定理", "s": "Lib/*", "ch": [[27, "27.9"]], "v": ["4:18:41", "4:41:55"], "lean": "New.artin_reciprocity · GaloisRep.sphericalCompat_std · New.trace_comparison · …", "file": "Lib（495 个文件）", "stmt": "类域论、（弱化的）Galois 表示、p 进 Hodge 理论、Siegel–Weil 与 Rallis 公式、简单迹公式、Chowla–Selberg 等。很多是够用的较弱版本（GUIDE 第 30 行）。", "tag": "代码", "k": "lib"}], "edges": [["zeros", "main"], ["grh", "main"], ["sym", "zeros"], ["grh", "zeros"], ["crit", "grh"], ["lift", "grh"], ["dir", "grh"], ["osb", "grh"], ["landau", "crit"], ["polar", "crit"], ["twist", "crit"], ["pnt", "osb"], ["prl", "osb"], ["exist", "osb"], ["star", "prl"], ["prime", "prl"], ["A", "star"], ["B", "star"], ["C", "star"], ["seesaw", "A"], ["size", "A"], ["div", "A"], ["tl", "A"], ["span", "B"], ["tl", "C"], ["rallis", "C"], ["cong", "C"], ["lib", "span"], ["lib", "rallis"], ["lib", "cong"]]};
  GRHW.register('ch29-graph',(root,H)=>{
    const W=92,HH=38,Y0=18,DY=76;
    const fill={goal:'#fdf3ec',analytic:'#eef3fd',red:'#fff8e6',thm:'#fde9dc',input:'#eaf6ed',lib:'#f1f1f1'};
    const stroke={goal:ACC,analytic:BLUE,red:ACC2,thm:ACC,input:GREEN,lib:'#777'};
    const byId={};G.nodes.forEach(n=>{byId[n.id]=n;n.y=Y0+n.row*DY;});
    const ins={},outs={};G.nodes.forEach(n=>{ins[n.id]=[];outs[n.id]=[];});
    G.edges.forEach(([a,b])=>{ins[b].push(a);outs[a].push(b);});
    function closure(id,adj){const seen=new Set();const st=[id];while(st.length){const x=st.pop();for(const y of adj[x])if(!seen.has(y)){seen.add(y);st.push(y);}}return seen;}
    const bar=H.el(root,'div','ctl');
    const bPlay=btn(bar,'▶ 回放（自上而下）',()=>play());
    btn(bar,'清除',()=>{stop();select(null);});
    const hint=H.el(bar,'span','out','点击任一节点。绿色 = 它的全部前提，橙色 = 它推出的全部结论。');
    const svg=svgEl('svg',{viewBox:'0 0 720 600',width:'100%'});svg.style.maxWidth='720px';svg.style.display='block';svg.style.margin='0 auto';svg.style.fontFamily='sans-serif';
    root.appendChild(svg);
    const defs=svgEl('defs',{},svg);
    const mk=svgEl('marker',{id:'ar29w',viewBox:'0 0 10 10',refX:9,refY:5,markerWidth:6,markerHeight:6,orient:'auto'},defs);
    svgEl('path',{d:'M0,0 L10,5 L0,10 z',fill:'#888'},mk);
    const edgeEls=G.edges.map(([a,b])=>{const A=byId[a],B=byId[b];
      const at=A.y===B.y?(()=>{const sg=B.x<A.x?1:-1;return {x1:A.x-sg*W/2,y1:A.y+HH/2,x2:B.x+sg*W/2,y2:B.y+HH/2};})():{x1:A.x,y1:A.y,x2:B.x,y2:B.y+HH};
      return {a,b,el:svgEl('line',Object.assign(at,{stroke:'#999','stroke-width':1,'marker-end':'url(#ar29w)'}),svg)};});
    const nodeEls={};
    G.nodes.forEach(n=>{
      const g=svgEl('g',{},svg);g.style.cursor='pointer';
      const r=svgEl('rect',{x:n.x-W/2,y:n.y,width:W,height:HH,rx:6,fill:fill[n.k],stroke:stroke[n.k],'stroke-width':1.2},g);
      const t1=svgEl('text',{x:n.x,y:n.y+15,'font-size':11,'text-anchor':'middle',fill:INK,'font-weight':'bold'},g);t1.textContent=n.t;
      const t2=svgEl('text',{x:n.x,y:n.y+30,'font-size':9,'text-anchor':'middle',fill:'#555','font-family':'monospace'},g);t2.textContent=n.s;
      if(n.s.length>15){t2.setAttribute('textLength',W-6);t2.setAttribute('lengthAdjust','spacingAndGlyphs');}
      g.addEventListener('click',()=>{stop();select(n.id);});
      nodeEls[n.id]={g,r};
    });
    const info=H.el(root,'div','out');info.style.border='1px solid #e3ded2';info.style.borderRadius='8px';info.style.padding='.6em .8em';info.style.marginTop='.5em';info.style.minHeight='8em';info.style.lineHeight='1.55';
    function chapLinks(ch){return ch.map(([c,s])=>`<a href="ch${String(c).padStart(2,'0')}.html">第 ${c} 章${s?' '+s+' 节':''}</a>`).join('、');}
    function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
    function show(id,caption){
      if(!id){info.innerHTML=caption||'<span style="color:#777">（尚未选择节点）</span>';return;}
      const n=byId[id];
      const pre=[...closure(id,ins)].map(x=>byId[x].t), post=[...closure(id,outs)].map(x=>byId[x].t);
      info.innerHTML=(caption?`<div style="color:${ACC};margin-bottom:.3em">${caption}</div>`:'')+
        `<b style="font-size:1.05em">${esc(n.t)}</b><br>`+
        `<b>陈述：</b>${esc(n.stmt)}<br>`+
        `<b>Lean：</b><code style="font-size:.9em">${esc(n.lean)}</code><br>`+
        `<b>文件：</b><code style="font-size:.9em">${esc(n.file)}</code>　<b>来源：</b>【${esc(n.tag)}】<br>`+
        `<b>本书：</b>${chapLinks(n.ch)}　<b>视频：</b>${n.v.join('、')}<br>`+
        `<span style="color:${GREEN}">前提（${pre.length}）：${pre.join('、')||'无'}</span><br>`+
        `<span style="color:${ACC2}">推出（${post.length}）：${post.join('、')||'无'}</span>`;
    }
    function paint(sel,lit){
      const pre=sel?closure(sel,ins):new Set(), post=sel?closure(sel,outs):new Set();
      G.nodes.forEach(n=>{const {g,r}=nodeEls[n.id];
        let op=1,sw=1.2,st=stroke[n.k];
        if(lit){op=lit.has(n.id)?1:0.22;sw=lit.has(n.id)?2:1.2;}
        else if(sel){if(n.id===sel){sw=3;st=INK;}else if(pre.has(n.id)){st=GREEN;sw=2.2;}else if(post.has(n.id)){st=ACC2;sw=2.2;}else op=0.28;}
        g.style.opacity=op;r.setAttribute('stroke',st);r.setAttribute('stroke-width',sw);});
      edgeEls.forEach(e=>{let c='#999',w=1,op=1;
        if(lit){op=(lit.has(e.a)&&lit.has(e.b))?1:0.15;}
        else if(sel){const inPre=(pre.has(e.a)||e.a===sel)&&(pre.has(e.b)||e.b===sel);const inPost=(post.has(e.a)||e.a===sel)&&(post.has(e.b)||e.b===sel);
          if(inPre){c=GREEN;w=1.8;}else if(inPost){c=ACC2;w=1.8;}else op=0.2;}
        e.el.setAttribute('stroke',c);e.el.setAttribute('stroke-width',w);e.el.style.opacity=op;});
    }
    function select(id){paint(id,null);show(id);}
    const STEPS=[
      [['main'],'第 0 层（29.1 节）：Main.lean 的五个定理，四个都写着 New.grh。'],
      [['zeros','grh'],'第 1 层（29.1–29.2 节）：临界线形式由镜像得到；一切归结为 grh。'],
      [['sym','crit','lift','dir','osb'],'第 2 层（29.2 节）：零点对称；ρ = 1 用 L(1,χ)≠0；否则提升到模 18480q，用单侧判据，判据要单侧上界。'],
      [['landau','polar','twist','pnt','prl','exist'],'第 3 层（29.3–29.4 节）：判据 = Landau 引理 + 残数公式 + 选 d；上界 = (29.1) + 数据存在 + R_q 的素数定理。'],
      [['prime','star'],'第 4 层（29.4–29.5 节）：总余项就是 R_{q₀} 的倍数；主不等式 m·rem ≤ f a ln⁵b。'],
      [['A','B','C'],'第 5 层（29.5 节，第 28 章）：定理 A、B 给出上界，定理 C 给出下界，主量相消。'],
      [['seesaw','size','div','tl','span','rallis','cong'],'第 6 层（29.6 节）：A、B、C 的输入，分散在第 15–26 章。'],
      [['lib'],'第 7 层（29.6 节，第 27 章）：Lib 的背景定理，常是够用的较弱版本。']];
    let timer=null,k=0;const lit=new Set();
    function stop(){if(timer){clearInterval(timer);timer=null;bPlay.textContent='▶ 回放（自上而下）';}}
    function step(){if(k>=STEPS.length){stop();return;}const [ids,cap]=STEPS[k];ids.forEach(i=>lit.add(i));paint(null,lit);show(ids[ids.length===1?0:(ids.includes('grh')?ids.indexOf('grh'):0)],`（${k+1}/${STEPS.length}）`+cap);k++;}
    function play(){if(timer){stop();return;}lit.clear();k=0;bPlay.textContent='■ 停止';step();timer=setInterval(step,2200);}
    select('grh');
  });

  // ---------- 演示 3：Lean 对照阅读器 ----------
  const DECLS=[{"name": "ζ 零点在线上", "src": "Statements.lean 第 3–4 行", "note": "", "lines": [["def RiemannZetaZerosOnLine : Prop :=", "<code>def</code> 定义一个名字。<code>RiemannZetaZerosOnLine</code> 的类型是 <code>Prop</code>（命题），所以它是一个“命题的名字”，还没有被证明。<code>:=</code> 之后是它的内容。"], ["  ∀ s : ℂ, riemannZeta s = 0 → (¬∃ n : ℕ, s = -2 * ((n : ℂ) + 1)) → s ≠ 1 → s.re = 1 / 2", "<code>∀ s : ℂ,</code> 对一切复数 s；<code>riemannZeta s = 0 →</code> 若 ζ(s)=0；<code>(¬∃ n : ℕ, s = -2 * ((n : ℂ) + 1)) →</code> 且 s 不是 −2(n+1)（n∈ℕ），即不是平凡零点 −2, −4, …；<code>s ≠ 1 →</code> 且 s≠1（Mathlib 在极点 s=1 处也给 ζ 赋了值）；<code>s.re = 1 / 2</code> 则 Re s = 1/2。<code>(n : ℂ)</code> 把自然数看成复数。"]], "sum": "对一切复数 s，若 ζ(s)=0，s 不是平凡零点，且 s≠1，则 Re s = 1/2。这就是 RH（第 13 章 13.7 节）。"}, {"name": "GRH 半平面形式", "src": "Statements.lean 第 6–8 行", "note": "", "lines": [["def DirichletLNonvanishingRightOfHalf : Prop :=", "定义命题 <code>DirichletLNonvanishingRightOfHalf</code>：“Dirichlet L 函数在 1/2 右边不为零”。"], ["  ∀ (N : ℕ) [NeZero N] (χ : DirichletCharacter ℂ N) (s : ℂ),", "<code>∀ (N : ℕ) [NeZero N]</code>：对一切自然数 N（且 N≠0）；<code>(χ : DirichletCharacter ℂ N)</code>：一切模 N 的复 Dirichlet 特征；<code>(s : ℂ)</code>：一切复数 s。方括号是类型类参数，<code>NeZero N</code> 就是“N≠0”。"], ["    1 / 2 < s.re → (χ ≠ 1 ∨ s ≠ 1) → DirichletCharacter.LFunction χ s ≠ 0", "<code>1 / 2 < s.re →</code> 若 Re s > 1/2；<code>(χ ≠ 1 ∨ s ≠ 1) →</code> 且 χ 不是主特征或 s≠1（∨ 是“或”，<code>χ = 1</code> 指主特征）；<code>DirichletCharacter.LFunction χ s ≠ 0</code> 则 L(s,χ)≠0。"]], "sum": "这就是 New.grh 证明的命题（第 13 章 13.7 节的 (H)）。"}, {"name": "Main.lean 两行", "src": "Main.lean 第 5 行与第 21–22 行", "note": "", "lines": [["theorem riemannHypothesis : RiemannHypothesis := New.zeta_zeros_on_line New.grh", "<code>theorem riemannHypothesis : RiemannHypothesis</code>：定理名 riemannHypothesis，它证明的命题是 Mathlib 的 <code>RiemannHypothesis</code>。<code>:=</code> 之后是证明：把引理 <code>New.zeta_zeros_on_line</code>（“若 grh 的命题成立，则 ζ 的零点在线上”）应用到 <code>New.grh</code>（grh 的命题的证明）上。在 Lean 里，“由 A 推出 B 的定理”就是一个函数，把 A 的证明喂给它，得到 B 的证明。"], ["theorem LFunction_eq_zero_re_of_isPrimitive : PrimitiveDirichletLZerosOnLine :=", "定理 <code>LFunction_eq_zero_re_of_isPrimitive</code>，证明的命题是 <code>PrimitiveDirichletLZerosOnLine</code>（本原特征的 GRH）。"], ["  fun N _ χ _ ↦ LFunction_eq_zero_re N χ", "证明是一个函数 <code>fun N _ χ _ ↦ …</code>：依次接收 N、实例 N≠0（下划线，不起名）、特征 χ、“χ 本原”的证明（下划线，用不着），返回 <code>LFunction_eq_zero_re N χ</code>，即一般特征的结论在 N、χ 处的特例。"]], "sum": "整个 RH 的证明在 Main.lean 里只有这一行：所有工作都在 New.grh 里（29.1 节）。"}, {"name": "单侧判据", "src": "New/Reduction/Zeros/Criterion 第 37–42 行（陈述部分）", "note": "", "lines": [["theorem New.LFunction_ne_zero_of_primeRemainder_le {q₀ : ℕ} [NeZero q₀] (hq₀ : 8 ∣ q₀) {d₀ : ℕ}", "定理名“由 primeRemainder 的上界推出 L 函数不为零”。<code>{q₀ : ℕ} [NeZero q₀]</code>：自然数 q₀≠0（花括号表示隐式参数，Lean 会自己推断）。<code>(hq₀ : 8 ∣ q₀)</code>：假设 8 | q₀。<code>{d₀ : ℕ}</code>：自然数 d₀。"], ["    (hd₀_mod : d₀ % 8 = 7) (hd₀_cop : d₀.Coprime q₀) {β : ℝ} (hβ : 1 / 2 < β)", "<code>(hd₀_mod : d₀ % 8 = 7)</code>：d₀ 除以 8 余 7。<code>(hd₀_cop : d₀.Coprime q₀)</code>：gcd(d₀,q₀)=1（点记法，即 Nat.Coprime d₀ q₀）。<code>{β : ℝ} (hβ : 1 / 2 < β)</code>：实数 β > 1/2。"], ["    (h_bound : ∀ d : Primes, (d : ℕ) ≡ d₀ [MOD q₀] →", "<code>(h_bound : ∀ d : Primes, (d : ℕ) ≡ d₀ [MOD q₀] →</code>：假设：对每个素数 d，若 d ≡ d₀ (mod q₀)，则……（<code>(d : ℕ)</code> 把素数看成自然数）"], ["      ∀ᶠ x : ℝ in atTop, primeRemainder d q₀ x ≤ x ^ (β - 1))", "<code>∀ᶠ x : ℝ in atTop, primeRemainder d q₀ x ≤ x ^ (β - 1))</code>：……对一切充分大的实数 x，R_q₀(x) ≤ x^(β−1)。<code>∀ᶠ … in atTop</code> 读作“最终”或“对充分大的”。"], ["    (ψ : DirichletCharacter ℂ q₀) {ρ : ℂ} (hρ_ne : ρ ≠ 1) (hρ_re : β < ρ.re) :", "<code>(ψ : DirichletCharacter ℂ q₀)</code>：任取模 q₀ 的复特征 ψ。<code>{ρ : ℂ} (hρ_ne : ρ ≠ 1) (hρ_re : β < ρ.re)</code>：任取复数 ρ≠1，Re ρ > β。"], ["    ψ.LFunction ρ ≠ 0 := by", "<code>ψ.LFunction ρ ≠ 0</code>：结论 L(ρ,ψ)≠0。<code>:= by</code> 之后是证明（第 14 章 14.4 节的五步；整个文件 53 行代码）。"]], "sum": "冒号左边的参数就是命题里的“对一切”和“若”：这正是 29.3 节的单侧判据。"}, {"name": "单侧上界", "src": "New/Reduction/OneSidedBound 第 200–202 行", "note": "", "lines": [["theorem eventually_primeRemainder_le_rpow {q₀ : ℕ} [NeZero q₀] (hq₀ : 18480 ∣ q₀) {d : ℕ}", "定理 <code>eventually_primeRemainder_le_rpow</code>（“最终 primeRemainder ≤ 实数次幂”）。q₀≠0，<code>(hq₀ : 18480 ∣ q₀)</code>：18480 | q₀；<code>{d : ℕ}</code>：自然数 d。"], ["    [hd_prime : Fact d.Prime] (hd : d ≡ q₀ / 2 - 1 [MOD q₀]) {ε : ℝ} (hε : 0 < ε) :", "<code>[hd_prime : Fact d.Prime]</code>：d 是素数（以实例的形式给出）；<code>(hd : d ≡ q₀ / 2 - 1 [MOD q₀])</code>：d ≡ q₀/2 − 1 (mod q₀)；<code>{ε : ℝ} (hε : 0 < ε)</code>：ε > 0。"], ["    ∀ᶠ y : ℝ in atTop, primeRemainder d q₀ y ≤ y ^ (-1 / 2 + ε) := by", "结论：<code>∀ᶠ y : ℝ in atTop, primeRemainder d q₀ y ≤ y ^ (-1 / 2 + ε)</code>，对一切充分大的实数 y，R_q₀(y) ≤ y^(−1/2+ε)。"]], "sum": "grh 的证明取 ε = β − 1/2，正好得到判据要的 x^(β−1)（29.4 节）。"}, {"name": "除以 m", "src": "New/Reduction/OneSidedBound 第 33–35 行", "note": "", "lines": [["lemma Data.primeRemainder_le {P : Parameters} (D : Data P) :", "<code>lemma Data.primeRemainder_le</code>：名字在命名空间 New 里，全名 New.Data.primeRemainder_le，所以可以写 <code>D.primeRemainder_le</code>。<code>{P : Parameters} (D : Data P)</code>：对参数 P 和一组数据 D。"], ["    primeRemainder P.d P.q₀ D.x ≤ P.q₀.totient * D.logB ^ 6 / D.m +", "<code>primeRemainder P.d P.q₀ D.x</code> 是 R_q₀(x)（d、q₀ 取自参数 P，x 取自数据 D）。<code>P.q₀.totient</code> 是 φ(q₀)，<code>D.logB</code> 是 ln b，<code>D.m</code> 是 lift 次数 m。所以右边第一项是 φ(q₀)(ln b)⁶/m。"], ["      |primeRemainder P.d P.q₀ D.x₁| + D.logB * |primeRemainder P.d 1 D.x₁| := by", "<code>|primeRemainder P.d P.q₀ D.x₁|</code> 是 |R_q₀(x₁)|，<code>D.logB * |primeRemainder P.d 1 D.x₁|</code> 是 ln b·|R₁(x₁)|。<code>:= by</code> 之后是 29.4 节的推导。"]], "sum": "这就是 (29.1)：主不等式与素数之间最后的接头。"}, {"name": "主不等式", "src": "New/Reduction/MainInequality 第 87–88 行", "note": "", "lines": [["theorem star_inequality {P : Parameters} (D : Data P) :", "<code>theorem star_inequality</code>：全名 New.star_inequality。<code>{P : Parameters} (D : Data P)</code>：对参数 P 和一组数据 D。"], ["    D.m * D.totalRemainder ≤ D.f * D.a * D.logB ^ 5 := by", "结论 <code>D.m * D.totalRemainder ≤ D.f * D.a * D.logB ^ 5</code>：m·rem ≤ f·a·(ln b)⁵。<code>D.totalRemainder</code> 是 a-places 上的素数和减去期望值，<code>D.f</code> 是 E 的无穷位个数，<code>D.a</code> = x·b。"]], "sum": "主不等式（第 28 章）：由定理 A、B、C 夹逼，主量相消。"}, {"name": "定理 C", "src": "New/Determinant/Twist/LongForms 第 214–217 行", "note": "", "lines": [["theorem integral_forms_long {n : ℕ} {y : Fin n → D.targetForms} {δ c : ℝ}", "<code>theorem integral_forms_long</code>（在 namespace New.Data 里，所以可写 D.integral_forms_long）。<code>{n : ℕ} {y : Fin n → D.targetForms}</code>：一族 n 个目标形式 y₁,…,yₙ（<code>Fin n → X</code> 就是长为 n 的序列）；<code>{δ c : ℝ}</code>：两个实数。"], ["    (hy : LinearIndependent ℂ y) (hn : (1 - 4 / D.b ^ 2) * D.targetDim ≤ n)", "<code>(hy : LinearIndependent ℂ y)</code>：y 线性无关；<code>(hn : (1 - 4 / D.b ^ 2) * D.targetDim ≤ n)</code>：n ≥ (1 − 4/b²)·d，d 是目标空间的维数。"], ["    (hδ : D.targetLattice.IndexLe y δ) (hc : D.targetLattice.CovolumeLe y c) :", "<code>(hδ : D.targetLattice.IndexLe y δ)</code>：这一族在目标扭格里的指数 ≤ δ；<code>(hc : D.targetLattice.CovolumeLe y c)</code>：余体积 ≤ c（GUIDE 术语表 index, covolume）。"], ["    D.targetDim * (D.mainAmount - 3 * (D.f * D.a * D.logB ^ 4)) ≤ c + 2 * δ := by", "结论：<code>D.targetDim * (D.mainAmount - 3 * (D.f * D.a * D.logB ^ 4)) ≤ c + 2 * δ</code>，即 c + 2δ ≥ d·(main − 3f·a·ln⁴b)。"]], "sum": "定理 C：整的形式必然长。余体积加两倍指数至少约为 d 倍主量（第 28 章）。"}, {"name": "定理 B", "src": "New/Reduction/ShortAndEnough 第 448–452 行", "note": "", "lines": [["theorem enough_forms :", "<code>theorem enough_forms :</code>（namespace New.Data，D 是 variable 声明的数据）。这个定理没有额外的参数，冒号后直接是命题。"], ["    0 < D.targetDim ∧", "<code>0 < D.targetDim ∧</code>：目标空间维数 d_T > 0，并且（∧ 是“且”）……"], ["    ∃ t : Finset D.chosenGL,", "<code>∃ t : Finset D.chosenGL,</code>：存在有限群 Ḡ = <code>D.chosenGL</code> 的一个有限子集 t，使得……"], ["      #t * finrank ℂ D.ramifiedSourceForms ≤ 5 * D.targetDim * log (1 + 2 * D.b ^ 2) ∧", "<code>#t * finrank ℂ D.ramifiedSourceForms ≤ 5 * D.targetDim * log (1 + 2 * D.b ^ 2) ∧</code>：#t·dim(源) ≤ 5d_T·ln(1+2b²)（<code>#t</code> 是 t 的元素个数，<code>finrank ℂ</code> 是复维数，<code>log</code> 是自然对数），并且……"], ["      (1 - 4 / D.b ^ 2) * D.targetDim ≤ finrank ℂ ↥(⨆ s ∈ t, (D.normalizedPoincare s).range) :=", "<code>(1 - 4 / D.b ^ 2) * D.targetDim ≤ finrank ℂ ↥(⨆ s ∈ t, (D.normalizedPoincare s).range)</code>：诸平移 s𝔭（s∈t）的像之和的维数 ≥ (1 − 4/b²)d_T。<code>⨆</code> 是子空间的“并起来张成”，<code>.range</code> 是线性映射的像。"]], "sum": "定理 B：少数几个平移就张成几乎全部目标形式（第 28 章）。"}];
  GRHW.register('ch29-reader',(root,H)=>{
    const bar=H.el(root,'div','ctl');
    const bs=DECLS.map((d,i)=>btn(bar,d.name,()=>load(i)));
    const src=H.el(root,'div','out');src.style.margin='.2em 0 .4em';src.style.color='#666';
    const wrap=H.el(root,'div');wrap.style.display='flex';wrap.style.flexWrap='wrap';wrap.style.gap='10px';
    const left=H.el(wrap,'div');left.style.flex='1 1 400px';left.style.minWidth='280px';left.style.background='#f7f6f2';left.style.border='1px solid #e3ded2';left.style.borderRadius='6px';left.style.padding='6px 0';left.style.overflowX='auto';
    const right=H.el(wrap,'div','out');right.style.flex='1 1 260px';right.style.minWidth='220px';right.style.border='1px solid #e3ded2';right.style.borderRadius='6px';right.style.padding='.6em .8em';right.style.lineHeight='1.6';
    let rows=[];
    function load(i){
      bs.forEach((b,j)=>{b.style.fontWeight=j===i?'bold':'normal';b.style.borderColor=j===i?ACC:'';});
      const d=DECLS[i];src.textContent='出处：'+d.src+(d.note?'　'+d.note:'');
      left.innerHTML='';rows=[];
      d.lines.forEach((L,j)=>{
        const r=document.createElement('div');r.textContent=L[0];
        r.style.fontFamily='monospace';r.style.fontSize='12.5px';r.style.whiteSpace='pre-wrap';r.style.textIndent='0';r.style.padding='2px 10px';r.style.cursor='pointer';r.style.borderLeft='3px solid transparent';
        r.addEventListener('click',()=>pick(i,j));left.appendChild(r);rows.push(r);
      });
      pick(i,0);
    }
    function pick(i,j){
      rows.forEach((r,t)=>{r.style.background=t===j?'#fde9dc':'';r.style.borderLeftColor=t===j?ACC:'transparent';});
      const d=DECLS[i];
      right.innerHTML=`<div style="color:${ACC};font-size:.85em">第 ${j+1} / ${d.lines.length} 行</div>`+d.lines[j][1]+
        (d.sum?`<div style="margin-top:.6em;padding-top:.4em;border-top:1px dashed #ddd;color:#444"><b>整句：</b>${d.sum}</div>`:'');
    }
    load(0);
  });
})();
