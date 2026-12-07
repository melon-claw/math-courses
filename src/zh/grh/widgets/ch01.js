// 第 1 章交互演示
(function(){
const INK='#1f2328', ACC='#8a3b12', ORG='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', MUTE='#888';

// ---------- 1. 量词游戏：按量词顺序轮流出招 ----------
// 重点是“谁先出招”。第 2 章的 ch02-epsband 演示负责“最小 N 怎样随 ε 变化”，这里不重复。
GRHW.register('ch01-epsilon', (root, H) => {
  const seqs = [
    {name:'aₙ = 1/n，声称极限 L = 0', a:n=>1/n, L:0, conv:true, Nof:e=>Math.floor(1/e)+1, rule:'N = ⌊1/ε⌋ + 1'},
    {name:'aₙ = (−1)ⁿ/√n，声称极限 L = 0', a:n=>((n%2)?-1:1)/Math.sqrt(n), L:0, conv:true, Nof:e=>Math.floor(1/(e*e))+1, rule:'N = ⌊1/ε²⌋ + 1'},
    {name:'aₙ = (−1)ⁿ，声称极限 L = 0', a:n=>(n%2)?-1:1, L:0, conv:false},
  ];
  const orders = ['∀ε ∃N ∀n≥N（极限的定义：你先出 ε，程序再出 N）', '∃N ∀ε ∀n≥N（顺序交换：程序先出 N，你再出 ε）'];
  let si=0, oi=0, lg=Math.log10(0.15), Nfix=10, k=5;
  const eps=()=>Math.pow(10,lg);
  function fmtE(e){ return e>=0.1? e.toFixed(2) : e>=0.01? e.toFixed(3) : e.toFixed(4); }
  function mkSelect(label, opts, on){
    const row=H.el(root,'div','ctl'); H.el(row,'label',null,label);
    const s=H.el(row,'select'); opts.forEach((t,i)=>{const o=H.el(s,'option',null,t); o.value=i;});
    s.addEventListener('change',()=>on(+s.value)); return row;
  }
  mkSelect('数列 ', seqs.map(s=>s.name), v=>{si=v; draw();});
  mkSelect('量词顺序 ', orders, v=>{oi=v; draw();});
  // 程序先报的 N（只在交换顺序时使用）
  const sN=H.slider(root,'程序先报 N =',1,200,1,Nfix,v=>{Nfix=v; draw();});
  sN.input.style.width='220px'; const rowN=sN.input.closest('.ctl');
  const sE=H.slider(root,'你出 ε =',-2.5,0.1,0.01,lg,v=>{lg=v; draw();});
  sE.input.style.width='220px'; const spanE=sE.input.closest('.ctl').querySelector('.out');
  const sK=H.slider(root,'你挑 n = N + ',0,60,1,k,v=>{k=v; draw();});
  sK.input.style.width='220px';
  const {ctx,w,h}=H.canvas(root,720,280);
  const out1=H.el(root,'div','out'), out2=H.el(root,'div','out'), out3=H.el(root,'div','out');
  function programN(s,e){ // 程序的应对
    if(oi===1) return Nfix;
    if(s.conv) return s.Nof(e);
    return e>1 ? 1 : 20; // 对 (−1)ⁿ 且 ε ≤ 1，报什么都没用，随便报一个
  }
  function draw(){
    const s=seqs[si], e=eps(), N=programN(s,e), n=N+k;
    rowN.style.display = oi===1 ? '' : 'none';
    spanE.textContent = fmtE(e);
    const an=s.a(n), dist=Math.abs(an-s.L), youWin = dist>=e;
    // ---- 作图 ----
    ctx.clearRect(0,0,w,h);
    const ox=46, oy=14, pw=w-64, ph=h-46;
    const nm=Math.max(40, Math.ceil(n*1.25)+2);
    const R = s.conv ? Math.min(1.15, Math.max(3*e, 0.12)) : 1.3;
    const lo=s.L-R, hi=s.L+R;
    const X=t=>ox+(t-0.5)/nm*pw, Y=v=>oy+(hi-v)/(hi-lo)*ph;
    const top=Math.max(oy,Y(s.L+e)), bot=Math.min(oy+ph,Y(s.L-e));
    ctx.fillStyle='rgba(47,143,70,0.13)'; ctx.fillRect(ox,top,pw,bot-top);
    ctx.strokeStyle=GREEN; ctx.setLineDash([4,3]);
    [s.L+e,s.L-e].forEach(v=>{ if(v<hi&&v>lo){ctx.beginPath();ctx.moveTo(ox,Y(v));ctx.lineTo(ox+pw,Y(v));ctx.stroke();}});
    ctx.setLineDash([]); ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(ox,Y(s.L)); ctx.lineTo(ox+pw,Y(s.L)); ctx.stroke();
    ctx.strokeStyle='#ccc'; ctx.beginPath(); ctx.moveTo(ox,oy); ctx.lineTo(ox,oy+ph); ctx.stroke();
    ctx.font='12px sans-serif'; ctx.fillStyle=INK; ctx.textAlign='right';
    ctx.fillText('L = '+s.L, ox-4, Y(s.L)+4);
    ctx.fillStyle=GREEN; if(Y(s.L)-Y(s.L+e)>13){ if(s.L+e<hi) ctx.fillText('L+ε', ox-4, Y(s.L+e)+4); if(s.L-e>lo) ctx.fillText('L−ε', ox-4, Y(s.L-e)+4);}
    const xn=X(N)-0.5*pw/nm;
    ctx.strokeStyle=ACC; ctx.setLineDash([5,3]); ctx.beginPath(); ctx.moveTo(xn,oy); ctx.lineTo(xn,oy+ph); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle=ACC; ctx.textAlign='left'; ctx.fillText('程序的 N = '+N, Math.min(xn+4,ox+pw-90), oy+12);
    let stride=Math.max(1,Math.floor(nm/2500)); if(stride>1&&stride%2===0) stride++; // 奇数步长，免得只画到同一奇偶的项
    const r = nm>1500?1: nm>400?1.4: nm>120?2.2:3.2;
    for(let t=1;t<=nm;t+=(t<N-1||t>n+1)?stride:1){
      const v=s.a(t), inside=Math.abs(v-s.L)<e;
      ctx.fillStyle = t<N ? '#c9c9c9' : (inside?BLUE:'#d1242f');
      const yy=Math.max(oy,Math.min(oy+ph,Y(v)));
      if(yy!==Y(v)){ ctx.fillRect(X(t)-r, yy-(yy===oy?0:2), 2*r, 2); continue; }
      ctx.beginPath(); ctx.arc(X(t),yy,r,0,7); ctx.fill();
    }
    // 你挑的 n
    const yn=Math.max(oy,Math.min(oy+ph,Y(an)));
    ctx.strokeStyle=youWin?'#d1242f':ORG; ctx.lineWidth=2; ctx.beginPath(); ctx.arc(X(n),yn,7,0,7); ctx.stroke(); ctx.lineWidth=1;
    ctx.fillStyle=youWin?'#d1242f':ORG; ctx.textAlign='center'; ctx.fillText('你的 n = '+n, Math.min(Math.max(X(n),ox+40),ox+pw-40), yn+(yn>oy+ph/2?-12:20));
    ctx.fillStyle=MUTE; ctx.textAlign='center';
    const step = nm<=50?5: nm<=120?10: nm<=500?50: nm<=1200?100: nm<=6000?500: nm<=25000?2000: 20000;
    for(let t=step;t<=nm;t+=step) ctx.fillText(t, X(t), oy+ph+16);
    ctx.fillText('n', ox+pw+8, oy+ph+16);
    // ---- 文字 ----
    const moves = oi===0
      ? `出招顺序：① 你出 ε = ${fmtE(e)}　② 程序看到 ε 后出 N = ${N}　③ 你挑 n = ${n}（≥ N）`
      : `出招顺序：① 程序先出 N = ${N}　② 你看到 N 后出 ε = ${fmtE(e)}　③ 你挑 n = ${n}（≥ N）`;
    out1.textContent = moves;
    out2.textContent = `检验：|a${n} − L| = ${dist.toPrecision(3)} ${youWin?'≥':'<'} ε，${youWin?'点在带外，这一局你赢了。':'点在带内，这一局程序赢。'}`;
    let msg;
    if(oi===0){
      if(s.conv) msg=`程序的策略是 ${s.rule}：它看到 ε 才算 N，所以 N 越来越大也没关系。不管你挑哪个 n ≥ N，点都在带内（灰点在 N 之前，不参加检验）。程序有必胜策略，所以“∀ε ∃N ∀n≥N”为真。`;
      else if(e>1) msg=`ε > 1 太宽了，所有项都在带内，程序随便报 N = 1 就赢。否定句“∃ε ∀N ∃n≥N”里的 ε 要由你挑一个对自己有利的，把 ε 拖到 1 以下试试。`;
      else msg=`ε ≤ 1 时程序报什么 N 都没用：每一项都满足 |aₙ − 0| = 1 ≥ ε，N 之后全是带外的红点，你随便挑一个 n 就赢。你有必胜策略，所以否定句“∃ε ∀N ∃n≥N, |aₙ − L| ≥ ε”为真，原命题为假。`;
    } else {
      const g=Math.abs(s.a(N)-s.L);
      if(s.conv) msg=`现在程序必须先把 N 定死。你只要出 ε ≤ |a${N} − L| ≈ ${g.toPrecision(3)}，再挑 n = N（把最后一个滑块拖到 0），就赢了${e>g?'（当前 ε 还太大，往左拖）':''}。程序报任何 N 都会被这样击败，所以“∃N ∀ε ∀n≥N”为假，尽管同一个数列满足“∀ε ∃N ∀n≥N”。`;
      else msg=`顺序交换后程序更难赢：(−1)ⁿ 本来就不收敛到 0，你出 ε ≤ 1，挑哪个 n 都赢。`;
    }
    out3.textContent = msg;
  }
  sN.fire(); sK.fire(); sE.fire();
});

// ---------- 2. 整除格点：交换求和次序 ----------
GRHW.register('ch01-divisor-grid', (root, H) => {
  const fs = [
    {name:'f(d) = 1（列和 = 因数个数 τ(n)）', f:d=>1},
    {name:'f(d) = d（列和 = 因数和 σ(n)）', f:d=>d},
    {name:'f(d) = 1 若 d 是素数，否则 0', f:d=>isPrime(d)?1:0},
  ];
  function isPrime(d){ if(d<2) return false; for(let k=2;k*k<=d;k++) if(d%k===0) return false; return true; }
  let x=12, fi=0, hov=null;
  const row=H.el(root,'div','ctl'); H.el(row,'label',null,'权重 ');
  const sel=H.el(row,'select'); fs.forEach((o,i)=>{const e=H.el(sel,'option',null,o.name); e.value=i;});
  sel.addEventListener('change',()=>{fi=+sel.value; draw();});
  const sx=H.slider(root,'x =',1,36,1,x,v=>{x=v; draw();}); sx.input.style.width='260px';
  const cv=H.canvas(root,720,540); const {ctx,w,h,c}=cv;
  const out=H.el(root,'div','out'); const out2=H.el(root,'div','out');
  let geo=null;
  function draw(){
    const f=fs[fi].f;
    const ox=40, oy=26, avail=Math.min(w-ox-90, h-oy-70);
    const cs=Math.min(30, avail/x); geo={ox,oy,cs};
    ctx.clearRect(0,0,w,h);
    ctx.font=(cs<14?'9px':'11px')+' sans-serif';
    let colS=[], rowS=[];
    for(let n=1;n<=x;n++){ let t=0; for(let d=1;d<=n;d++) if(n%d===0) t+=f(d); colS[n]=t; }
    for(let d=1;d<=x;d++) rowS[d]=f(d)*Math.floor(x/d);
    // 高亮背景
    if(hov){ ctx.fillStyle = hov.t==='col'?'rgba(29,78,216,0.10)':'rgba(194,98,12,0.12)';
      if(hov.t==='col') ctx.fillRect(ox+(hov.k-1)*cs,oy,cs,x*cs); else ctx.fillRect(ox,oy+(hov.k-1)*cs,x*cs,cs); }
    ctx.fillStyle=MUTE; ctx.textAlign='center';
    for(let n=1;n<=x;n++) if(cs>=14||n%5===0||n===1) ctx.fillText(n, ox+(n-0.5)*cs, oy-8);
    ctx.textAlign='right';
    for(let d=1;d<=x;d++) if(cs>=14||d%5===0||d===1) ctx.fillText(d, ox-6, oy+(d-0.5)*cs+4);
    ctx.textAlign='left'; ctx.fillText('d ↓  n →', 2, 12);
    const R=Math.max(1.6, cs*0.24);
    for(let d=1;d<=x;d++) for(let n=1;n<=x;n++){
      const cx=ox+(n-0.5)*cs, cy=oy+(d-0.5)*cs;
      if(n%d===0){ ctx.fillStyle = f(d)===0 ? '#c8c8c8' : INK; ctx.beginPath(); ctx.arc(cx,cy,R,0,7); ctx.fill(); }
      else { ctx.fillStyle='#e2e2e2'; ctx.beginPath(); ctx.arc(cx,cy,1.1,0,7); ctx.fill(); }
    }
    // 行和、列和
    ctx.fillStyle=ORG; ctx.textAlign='left';
    if(cs>=11) for(let d=1;d<=x;d++) ctx.fillText(rowS[d], ox+x*cs+6, oy+(d-0.5)*cs+4);
    ctx.fillStyle=BLUE; ctx.textAlign='center';
    if(cs>=17) for(let n=1;n<=x;n++) ctx.fillText(colS[n], ox+(n-0.5)*cs, oy+x*cs+14);
    const A=colS.slice(1).reduce((a,b)=>a+b,0), B=rowS.slice(1).reduce((a,b)=>a+b,0);
    ctx.font='13px sans-serif'; ctx.textAlign='left';
    ctx.fillStyle=BLUE; ctx.fillText('按列（先固定 n）：Σ[n≤x] Σ[d|n] f(d) = '+A, ox, oy+x*cs+34);
    ctx.fillStyle=ORG; ctx.fillText('按行（先固定 d）：Σ[d≤x] f(d)·⌊x/d⌋ = '+B, ox, oy+x*cs+54);
    out.textContent = `x = ${x}：两种求和都等于 ${A}${A===B?'，相等':'（出错了！）'}。蓝色数字是列和，橙色数字是行和（格子太小时省略）。`;
    if(hov){
      if(hov.t==='col'){ const n=hov.k, ds=[]; for(let d=1;d<=n;d++) if(n%d===0) ds.push(d);
        out2.textContent = `第 ${n} 列：n = ${n} 的因数 d = ${ds.join(', ')}，列和 Σ[d|${n}] f(d) = ${colS[n]}`; }
      else { const d=hov.k, ns=[]; for(let n=d;n<=x;n+=d) ns.push(n);
        out2.textContent = `第 ${d} 行：不超过 ${x} 的 ${d} 的倍数 n = ${ns.join(', ')}，共 ⌊${x}/${d}⌋ = ${ns.length} 个，行和 = f(${d})×${ns.length} = ${rowS[d]}`; }
    } else out2.textContent='鼠标移到格点区域查看某一列的明细；移到左侧行号或右侧橙色行和上查看某一行的明细。';
  }
  function pick(ev){
    const r=c.getBoundingClientRect(); const sx=(ev.clientX-r.left)*w/r.width, sy=(ev.clientY-r.top)*h/r.height;
    const {ox,oy,cs}=geo; const n=Math.floor((sx-ox)/cs)+1, d=Math.floor((sy-oy)/cs)+1;
    let nh=null;
    if(sx<ox && d>=1 && d<=x) nh={t:'row',k:d};
    else if(sx>ox+x*cs && d>=1 && d<=x) nh={t:'row',k:d};
    else if(n>=1&&n<=x&&d>=1&&d<=x) nh = {t:'col',k:n};
    else if(n>=1&&n<=x&&sy<oy) nh={t:'col',k:n};
    if(JSON.stringify(nh)!==JSON.stringify(hov)){ hov=nh; draw(); }
  }
  c.addEventListener('mousemove',pick); c.addEventListener('mouseleave',()=>{hov=null; draw();});
  sx.fire();
});

// ---------- 3. 模 m 的等价类 ----------
GRHW.register('ch01-mod-classes', (root, H) => {
  let m=3, sel=null;
  const cols=['#1d4ed8','#c2620c','#2f8f46','#8a3b12','#7c3aed','#0e7490','#b91c1c','#a16207','#4d7c0f','#be185d','#334155','#0f766e'];
  const sm=H.slider(root,'模 m =',2,12,1,m,v=>{m=v; if(sel!==null) sel=((sel%m)+m)%m; draw();}); sm.input.style.width='260px';
  const {ctx,w,h,c}=H.canvas(root,720,330);
  const out=H.el(root,'div','out'); const out2=H.el(root,'div','out');
  let cells=[];
  function mod(a){ return ((a%m)+m)%m; }
  function draw(){
    ctx.clearRect(0,0,w,h); cells=[];
    const lo=-2*m, total=Math.max(36, 6*m); // 显示 lo .. lo+rows*m-1
    const rows=Math.ceil(total/m)+1;
    const cw=Math.min(56,(w-20)/m), ch=Math.min(34,(h-40)/rows);
    const ox=(w-cw*m)/2, oy=26;
    ctx.font='12px sans-serif'; ctx.textAlign='center';
    for(let r=0;r<m;r++){ ctx.fillStyle=cols[r]; ctx.fillText('['+r+']', ox+(r+0.5)*cw, oy-8); }
    for(let i=0;i<rows;i++) for(let j=0;j<m;j++){
      const a=lo+i*m+j, r=mod(a);
      const x0=ox+j*cw+2, y0=oy+i*ch+2, ww=cw-4, hh=ch-4;
      const on = sel===null || sel===r;
      ctx.fillStyle=cols[r]; ctx.globalAlpha= on?0.85:0.12; ctx.fillRect(x0,y0,ww,hh); ctx.globalAlpha=1;
      ctx.fillStyle= on?'#fff':'#999'; ctx.font=(a===0?'bold ':'')+'13px sans-serif';
      ctx.fillText(a, x0+ww/2, y0+hh/2+5);
      cells.push({a,x0,y0,ww,hh});
    }
    out.textContent=`每行排 ${m} 个整数（从 ${lo} 开始），同一列的数相差 ${m} 的倍数，所以同一列就是同一个等价类。共有 ${m} 个类：[0], [1], …, [${m-1}]。`;
    if(sel!==null){
      const ex=[]; for(let k=-2;k<=3;k++) ex.push(sel+k*m);
      out2.textContent=`[${sel}] = { …, ${ex.join(', ')}, … } = { n : ${m} | n − ${sel} }。点击空白处取消高亮。`;
    } else out2.textContent='点击任一个数，高亮它所在的等价类。';
  }
  c.addEventListener('click',ev=>{
    const r=c.getBoundingClientRect(); const sx=(ev.clientX-r.left)*w/r.width, sy=(ev.clientY-r.top)*h/r.height;
    const hit=cells.find(q=>sx>=q.x0&&sx<=q.x0+q.ww&&sy>=q.y0&&sy<=q.y0+q.hh);
    sel = hit ? mod(hit.a) : null; draw();
  });
  sm.fire();
});
})();
