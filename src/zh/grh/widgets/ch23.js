// 第 23 章交互演示：r_Q(n) 计数器、theta 系数比较、Hecke 算子作用于 q 展开
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46';
  function btnRow(H,root,items,onPick,init){
    const d=H.el(root,'div','ctl');const bs=[];
    items.forEach((it,k)=>{const b=document.createElement('button');b.textContent=it;
      b.style.cssText='font-size:.85em;padding:.15em .6em;margin:.1em .2em;border:1px solid #bbb;border-radius:5px;background:#f6f6f6;cursor:pointer';
      b.addEventListener('click',()=>{pick(k);onPick(k);});d.appendChild(b);bs.push(b);});
    function pick(k){bs.forEach(x=>x.style.background='#f6f6f6');bs[k].style.background='#fde7d6';}
    pick(init||0);
    return {div:d,pick:pick};
  }
  // ---------- 数论小工具 ----------
  function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function jacobi(a,n){ // n 奇正
    a=((a%n)+n)%n;let r=1;
    while(a!==0){while(a%2===0){a/=2;const m=n%8;if(m===3||m===5)r=-r;}
      [a,n]=[n,a];if(a%4===3&&n%4===3)r=-r;a=a%n;}
    return n===1?r:0;
  }
  function kron(D,n){ // Kronecker (D/n)，D ≡ 0,1 mod 4，n>0
    if(gcd(D,n)!==1)return 0;let r=1;
    while(n%2===0){n/=2;const m=((D%8)+8)%8;r*=(m===1||m===7)?1:-1;}
    if(n===1)return r;return r*jacobi(D,n);
  }
  function divisors(n){const d=[];for(let i=1;i<=n;i++)if(n%i===0)d.push(i);return d;}
  function sigma(k,n){let s=0;for(const d of divisors(n))s+=Math.pow(d,k);return s;}

  // ---------- 演示 1：r_Q(n) 计数器 ----------
  GRHW.register('ch23-rq',(root,H)=>{
    const forms=[
      {a:1,b:0,c:1,D:-4,w:4,name:'x²+y²（ℤ[i]）'},
      {a:1,b:1,c:1,D:-3,w:6,name:'x²+xy+y²（ℤ[ζ₃]）'},
      {a:1,b:0,c:2,D:-8,w:2,name:'x²+2y²（ℤ[√−2]）'},
      {a:1,b:1,c:2,D:-7,w:2,name:'x²+xy+2y²（d=7）'},
      {a:1,b:1,c:6,D:-23,w:2,name:'x²+xy+6y²（−23，Q₁）'},
      {a:2,b:1,c:3,D:-23,w:2,name:'2x²+xy+3y²（−23，Q₂）'}
    ];
    let fi=0, n=25;
    btnRow(H,root,forms.map(f=>f.name),k=>{fi=k;draw();},0);
    const cv=H.canvas(root,720,380);const ctx=cv.ctx;
    const sl=H.slider(root,'n =',1,120,1,n,v=>{n=v;draw();});
    const out=H.el(root,'div','out');const out2=H.el(root,'div','out');
    function Q(f,x,y){return f.a*x*x+f.b*x*y+f.c*y*y;}
    function r(f,m){let c=0;
      for(let x=-60;x<=60;x++)for(let y=-60;y<=60;y++)if(Q(f,x,y)===m)c++;return c;}
    function draw(){
      const f=forms[fi];
      ctx.clearRect(0,0,720,380);
      // 嵌入：Q(x,y)=|√a(x - y τ_f)|²，τ_f=(−b+√D)/(2a)
      const sa=Math.sqrt(f.a), tr=-f.b/(2*f.a), ti=Math.sqrt(-f.D)/(2*f.a);
      const emb=(x,y)=>[sa*(x-y*tr), sa*y*ti]; // 复平面坐标（实，虚）；对 a=1 即点 x+yω（ω 在上半平面）
      const cx=230, cy=190; const Rn=Math.sqrt(n); const s=Math.min(165/Math.max(Rn,1.5),40);
      ctx.fillStyle='#fafafa';ctx.fillRect(40,10,380,360);ctx.strokeStyle='#ddd';ctx.strokeRect(40,10,380,360);
      ctx.strokeStyle='#ccc';ctx.beginPath();ctx.moveTo(40,cy);ctx.lineTo(420,cy);ctx.moveTo(cx,10);ctx.lineTo(cx,370);ctx.stroke();
      ctx.strokeStyle=BLUE;ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(cx,cy,Rn*s,0,2*Math.PI);ctx.stroke();ctx.lineWidth=1;
      let inside=0,on=0;const pts=[];
      for(let x=-60;x<=60;x++)for(let y=-60;y<=60;y++){
        const [u,v]=emb(x,y);const px=cx+u*s,py=cy-v*s;
        const q=Q(f,x,y);
        if(q<=n)inside++;
        if(px<42||px>418||py<12||py>368)continue;
        if(q===n){on++;pts.push([px,py,x,y]);}
        else{ctx.fillStyle=q<n?INK:'#bbb';ctx.beginPath();ctx.arc(px,py,q<n?2.2:1.6,0,2*Math.PI);ctx.fill();}
      }
      ctx.fillStyle=ACC2;pts.forEach(p=>{ctx.beginPath();ctx.arc(p[0],p[1],5,0,2*Math.PI);ctx.fill();});
      if(pts.length<=12){ctx.fillStyle=ACC;ctx.font='11px sans-serif';pts.forEach(p=>ctx.fillText('('+p[2]+','+p[3]+')',p[0]+6,p[1]-6));}
      // 右侧：r_Q(m) 条形图 m=1..30
      const rq=r(f,n);
      const x0=450,y0=330,bw=8.3;
      ctx.fillStyle=INK;ctx.font='12px sans-serif';ctx.fillText('r_Q(m)，m = 1…30（橙色 = 当前 n）',x0,26);
      let maxr=1;const vals=[];for(let m=1;m<=30;m++){const v=r(f,m);vals.push(v);if(v>maxr)maxr=v;}
      for(let m=1;m<=30;m++){const v=vals[m-1];const h=v/maxr*260;
        ctx.fillStyle=(m===n)?ACC2:BLUE;ctx.fillRect(x0+(m-1)*bw,y0-h,bw-1.5,h);}
      ctx.strokeStyle='#888';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+30*bw,y0);ctx.stroke();
      ctx.fillStyle='#555';ctx.font='10px sans-serif';[1,10,20,30].forEach(m=>ctx.fillText(m,x0+(m-1)*bw,y0+13));
      ctx.fillText('最大 '+maxr,x0,y0-268);
      // 文字
      const ds=divisors(n);const chis=ds.map(d=>kron(f.D,d));const S=chis.reduce((a,b)=>a+b,0);
      const area=2*Math.PI*n/Math.sqrt(-f.D);
      out.textContent='Q = '+f.name.split('（')[0]+'，判别式 '+f.D+'。r_Q('+n+') = '+rq+' 个格点（橙色）。椭圆 Q ≤ '+n+' 内（含边界）共 '+inside+' 个格点，面积 2πn/√|D| ≈ '+area.toFixed(1)+'。';
      if(f.D!==-23){
        out2.textContent='公式 w·Σ_{d|n} χ_D(d) = '+f.w+'×('+chis.join(' + ').replace(/\+ -/g,'− ')+') = '+(f.w*S)+(f.w*S===rq?'  ✓ 与计数一致（类数为 1）':'  ✗');
      }else{
        const f1=forms[4],f2=forms[5];const r1=r(f1,n),r2=r(f2,n);
        out2.textContent='判别式 −23 的类数是 3，单个型没有这样的公式。亏格平均 (r_Q₁ + 2r_Q₂)/3 = ('+r1+' + 2×'+r2+')/3 = '+((r1+2*r2)/3).toFixed(3)+'；Eisenstein 系数 (2/3)Σχ(d) = '+(2*S/3).toFixed(3)+'。差 (r_Q₁ − r_Q₂)/2 = '+((r1-r2)/2)+' 是 η(τ)η(23τ) 的系数。';
      }
    }
    sl.fire();
  });

  // ---------- 演示 2：theta 系数比较 ----------
  GRHW.register('ch23-theta',(root,H)=>{
    // 预计算
    const MAXN=16;
    function cntZn(k,m){ // ℤ^k 中范数 m 的向量数（递推卷积）
      let a=new Array(m+1).fill(0);a[0]=1;
      const t=new Array(m+1).fill(0);for(let x=-5;x<=5;x++)if(x*x<=m)t[x*x]++;
      for(let i=0;i<k;i++){const b=new Array(m+1).fill(0);for(let u=0;u<=m;u++)if(a[u])for(let v=0;u+v<=m;v++)b[u+v]+=a[u]*t[v];a=b;}
      return a;
    }
    const z4=cntZn(4,MAXN), z8=cntZn(8,MAXN);
    // E8 直接枚举（范数 ≤ 8）
    const e8enum=new Array(9).fill(0);
    (function(){
      const iv=[-2,-1,0,1,2];
      const rec=(i,s,nn)=>{ if(nn>8)return; if(i===8){ if(((s%2)+2)%2===0) e8enum[nn]++; return;} for(const x of iv) rec(i+1,s+x,nn+x*x); };
      rec(0,0,0);
      const hv=[-5,-3,-1,1,3,5]; // 2x
      const rec2=(i,s,nn)=>{ if(nn>32)return; if(i===8){ if(((s/2)%2+2)%2===0 && nn%4===0) e8enum[nn/4]++; return;} for(const x of hv) rec2(i+1,s+x,nn+x*x); };
      rec2(0,0,0);
    })();
    // τ(n) 精确（BigInt）
    const NT=12;const tau=(function(){let c=new Array(NT+1).fill(0n);c[0]=1n;
      for(let n=1;n<=NT;n++)for(let r=0;r<24;r++)for(let i=NT;i>=n;i--)c[i]-=c[i-n];
      const t=[0n];for(let i=0;i<NT;i++)t.push(c[i]);return t;})();
    function sigB(k,n){let s=0n;for(let d=1;d<=n;d++)if(n%d===0)s+=BigInt(d)**BigInt(k);return s;}
    const lat=[
      {name:'ℤ⁴',even:false,get:m=>BigInt(z4[m]),formula:m=>{if(m===0)return 1n;let s=0;for(const d of divisors(m))if(d%4)s+=d;return BigInt(8*s);},ftxt:'8Σ_{d|m,4∤d} d（Jacobi）'},
      {name:'ℤ⁸',even:false,get:m=>BigInt(z8[m]),formula:m=>{if(m===0)return 1n;let s=0;for(const d of divisors(m))s+=((m+d)%2?-1:1)*d*d*d;return BigInt(16*s);},ftxt:'16Σ_{d|m}(−1)^{m+d}d³'},
      {name:'E₈（枚举）',even:true,get:m=>m<=8?BigInt(e8enum[m]):null,formula:m=>m===0?1n:(m%2?0n:240n*sigB(3,m/2)),ftxt:'240σ₃(m/2)：θ = E₄'},
      {name:'E₈⊕E₈ / D₁₆⁺',even:true,get:m=>null,formula:m=>m===0?1n:(m%2?0n:480n*sigB(7,m/2)),ftxt:'480σ₇(m/2)：θ = E₈ = E₄²'},
      {name:'Leech',even:true,get:m=>null,formula:m=>{if(m===0)return 1n;if(m%2)return 0n;const n=m/2;return 65520n*(sigB(11,n)-tau[n])/691n;},ftxt:'65520(σ₁₁(m/2) − τ(m/2))/691：θ = E₁₂ − (65520/691)Δ'}
    ];
    let li=2;
    btnRow(H,root,lat.map(l=>l.name),k=>{li=k;draw();},2);
    const cv=H.canvas(root,720,300);const ctx=cv.ctx;
    const out=H.el(root,'div','out');
    const tbl=H.el(root,'div','out');tbl.style.cssText='font-family:monospace;font-size:.82em;white-space:pre;overflow-x:auto';
    function draw(){
      const L=lat[li];ctx.clearRect(0,0,720,300);
      const x0=60,y0=250,bw=38;
      // 对数刻度 log10(1+r)
      const ymax=12;const sy=v=>y0-v/ymax*220;
      ctx.strokeStyle='#888';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+17*bw,y0);ctx.moveTo(x0,y0);ctx.lineTo(x0,20);ctx.stroke();
      ctx.font='10px sans-serif';ctx.fillStyle='#555';
      for(let e=0;e<=12;e+=3){ctx.fillText('10^'+e,20,sy(e)+3);ctx.strokeStyle='#eee';ctx.beginPath();ctx.moveTo(x0+1,sy(e));ctx.lineTo(x0+17*bw,sy(e));ctx.stroke();}
      let lines='范数 m |  直接计数        |  公式 '+L.ftxt+'\n';
      for(let m=0;m<=MAXN;m++){
        const f=L.formula(m);const g=L.get(m);
        const v=Number(f);const h=v>0?Math.log10(v):0;
        ctx.fillStyle=(m%2===1&&L.even)?'#ddd':(li===2?ACC2:BLUE);
        ctx.fillRect(x0+m*bw+4,sy(h),bw-10,y0-sy(h));
        ctx.fillStyle='#555';ctx.fillText(m,x0+m*bw+bw/2-4,y0+13);
        if(g!==null&&g!==undefined){const gv=Number(g);if(gv>0){ctx.fillStyle=GREEN;ctx.beginPath();ctx.arc(x0+m*bw+bw/2-1,sy(Math.log10(gv)),4,0,2*Math.PI);ctx.fill();}else{ctx.strokeStyle=GREEN;ctx.beginPath();ctx.arc(x0+m*bw+bw/2-1,y0-8,3.5,0,2*Math.PI);ctx.stroke();}}
        lines+=String(m).padStart(5)+'  |  '+(g===null||g===undefined?'—':String(g)).padStart(14)+'  |  '+String(f)+((g!==null&&g!==undefined)?(g===f?'  ✓':'  ✗'):'')+'\n';
      }
      ctx.fillStyle=INK;ctx.font='12px sans-serif';ctx.fillText('log₁₀(格点数)，横轴：范数 ⟨v,v⟩ = m；绿点 = 直接枚举（空心圈 = 枚举结果为 0）',x0,14);
      tbl.textContent=lines;
      const msg=[
        'ℤ⁴ 不是偶格（有范数 1 的向量）；θ_{ℤ⁴}=θ(τ)⁴ 是 Γ₀(4) 上权 2 的模形式，系数由 Jacobi 公式给出，从不为 0。',
        'ℤ⁸ 幺模但不是偶格：奇数范数也有向量，θ_{ℤ⁸} 不是 SL₂(ℤ) 的模形式。它的偶数范数部分恰好是 D₈。',
        'E₈：只有偶数范数（奇数范数处没有柱，计数为 0）。枚举（绿点，m ≤ 8）与 240σ₃(m/2) 完全一致：240, 2160, 6720, 17520。',
        '16 维的两个偶幺模格 E₈⊕E₈ 与 D₁₆⁺ 不等距，theta 级数却都是 E₈ = 1 + 480Σσ₇(n)qⁿ。',
        'Leech 格没有范数 2 的向量；范数 4 的向量 196560 个。691 在每个系数里都被整除（τ(n) ≡ σ₁₁(n) mod 691）。'
      ];
      out.textContent=msg[li];
    }
    draw();
  });

  // ---------- 演示 3：Hecke 算子 ----------
  GRHW.register('ch23-hecke',(root,H)=>{
    const NC=80; // 需要的系数个数
    function series(fn){const a=[];for(let n=0;n<NC;n++)a.push(fn(n));return a;}
    const sigB=(k,n)=>{let s=0n;for(let d=1;d<=n;d++)if(n%d===0)s+=BigInt(d)**BigInt(k);return s;};
    const tauArr=(function(){let c=new Array(NC).fill(0n);c[0]=1n;
      for(let n=1;n<NC;n++)for(let r=0;r<24;r++)for(let i=NC-1;i>=n;i--)c[i]-=c[i-n];
      const t=[0n];for(let i=0;i<NC-1;i++)t.push(c[i]);return t;})();
    const etaArr=(function(){let c=new Array(NC).fill(0n);c[0]=1n;
      for(let n=1;n<NC;n++)for(const m of [n,23*n])if(m<NC)for(let i=NC-1;i>=m;i--)c[i]-=c[i-m];
      const t=[0n];for(let i=0;i<NC-1;i++)t.push(c[i]);return t;})();
    const chi23=p=>BigInt(kron(-23,p));
    const forms=[
      {name:'Δ（k=12）',k:12,a:tauArr,chi:p=>1n,note:'S₁₂ 是 1 维的，所以 Δ 必是本征形式，本征值 τ(p)。'},
      {name:'E₄（k=4）',k:4,a:series(n=>n===0?1n:240n*sigB(3,n)),chi:p=>1n,note:'Eisenstein 级数：本征值 σ₃(p) = 1 + p³。它也是 θ_{E₈}。'},
      {name:'E₆（k=6）',k:6,a:series(n=>n===0?1n:-504n*sigB(5,n)),chi:p=>1n,note:'本征值 σ₅(p) = 1 + p⁵。'},
      {name:'691·E₁₂（k=12）',k:12,a:series(n=>n===0?691n:65520n*sigB(11,n)),chi:p=>1n,note:'本征值 σ₁₁(p) = 1 + p¹¹（乘 691 只是为了系数取整数）。'},
      {name:'θ_Leech（k=12）',k:12,a:series(n=>n===0?1n:65520n*(sigB(11,n)-tauArr[n])/691n),chi:p=>1n,note:'θ_Leech = E₁₂ − (65520/691)Δ 是两个本征值不同的本征形式之和，所以不是本征形式。'},
      {name:'η(τ)η(23τ)（k=1，χ₋₂₃）',k:1,a:etaArr,chi:chi23,note:'权 1、带特征 χ₋₂₃：b(n)=a(pn)+χ(p)a(n/p)。本征值 a(p) ∈ {2, −1, 0}，取决于 p 被 Q₁ 表示、被 Q₂ 表示还是惰性。'}
    ];
    let fi=0,p=2;
    btnRow(H,root,forms.map(f=>f.name),k=>{fi=k;draw();},0);
    const prs=[2,3,5,7];
    btnRow(H,root,prs.map(x=>'p = '+x),k=>{p=prs[k];draw();},0);
    const out=H.el(root,'div','out');
    const tbl=H.el(root,'div','out');tbl.style.cssText='font-family:monospace;font-size:.82em;white-space:pre;overflow-x:auto';
    const out2=H.el(root,'div','out');
    function fmtFrac(num,den){ if(den===0n) return '—'; if(num%den===0n) return String(num/den); const g=(x,y)=>{x=x<0n?-x:x;y=y<0n?-y:y;while(y){[x,y]=[y,x%y];}return x;}; let gg=g(num,den); let n=num/gg,d=den/gg; if(d<0n){n=-n;d=-d;} return n+'/'+d; }
    function draw(){
      const f=forms[fi];const P=BigInt(p);const pk=P**BigInt(f.k-1);const c=f.chi(p);
      const a=f.a;const N=Math.floor((NC-1)/p);const rows=Math.min(10,N);
      let s=' n |            a(n) |   b(n) = a(pn) + χ(p)p^(k−1)a(n/p) |  b(n)/a(n)\n';
      const ratios=[];
      for(let n=0;n<=rows;n++){
        let b=a[p*n];if(n%p===0)b+=c*pk*a[n/p];
        const r=fmtFrac(b,a[n]);if(a[n]!==0n)ratios.push(r);else if(b!==0n)ratios.push('X');
        s+=String(n).padStart(2)+' | '+String(a[n]).padStart(15)+' | '+String(b).padStart(34)+' | '+r.padStart(10)+'\n';
      }
      tbl.textContent=s;
      const uniq=[...new Set(ratios)];
      const isEigen=uniq.length===1&&uniq[0]!=='X';
      out.textContent='f = '+f.name+'，p = '+p+'。'+(isEigen?('b(n)/a(n) 恒等于 '+uniq[0]+'：f 是 T_'+p+' 的本征形式，本征值 '+uniq[0]+'。'):'b(n)/a(n) 不是常数（X 表示 a(n)=0 而 b(n)≠0）：f 不是 T_'+p+' 的本征形式。');
      let extra=f.note;
      if(fi===0){const t=tauArr;const lhs=t[p*p],rhs=t[p]*t[p]-P**11n;extra+='  检验 τ(p²) = τ(p)² − p¹¹：'+lhs+' = '+rhs+(lhs===rhs?' ✓':' ✗');}
      if(fi===5){const lhs=a[p*p],rhs=a[p]*a[p]-c;extra+='  检验 a(p²) = a(p)² − χ(p)：'+lhs+' = '+rhs+(lhs===rhs?' ✓':' ✗');}
      out2.textContent=extra;
    }
    draw();
  });
})();
