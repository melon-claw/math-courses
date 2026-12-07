// 第 2 章交互演示：ε-N 带状图、级数部分和、Riemann 重排
(function(){
const INK='#1f2328', AC='#8a3b12', AC2='#c2620c', BL='#1d4ed8', GR='#2f8f46', GRID='#e5e7eb';

function fmt(v, d){ if(!isFinite(v)) return '∞'; return (+v).toFixed(d==null?4:d); }

// 通用坐标轴
function axes(ctx, box, x0, x1, y0, y1, xt, yt){
  const X = x => box.l + (x-x0)/(x1-x0)*(box.r-box.l);
  const Y = y => box.b - (y-y0)/(y1-y0)*(box.b-box.t);
  ctx.save(); ctx.font='11px sans-serif'; ctx.fillStyle=INK; ctx.strokeStyle=GRID; ctx.lineWidth=1;
  yt.forEach(t=>{ ctx.beginPath(); ctx.moveTo(box.l,Y(t)); ctx.lineTo(box.r,Y(t)); ctx.stroke();
    ctx.textAlign='right'; ctx.fillText(+t.toFixed(6)+'', box.l-6, Y(t)+4); });
  ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(box.l,box.b); ctx.lineTo(box.r,box.b); ctx.moveTo(box.l,box.b); ctx.lineTo(box.l,box.t); ctx.stroke();
  ctx.textAlign='center';
  xt.forEach(t=>{ ctx.beginPath(); ctx.moveTo(X(t),box.b); ctx.lineTo(X(t),box.b+4); ctx.stroke(); ctx.fillText(t+'', X(t), box.b+16); });
  ctx.fillText('n', box.r+10, box.b+4);
  ctx.restore();
  return {X,Y};
}
function niceTicks(a, b, k){
  const span=b-a, raw=span/(k||5), p=Math.pow(10,Math.floor(Math.log10(raw)));
  const m=raw/p, step=(m<1.5?1:m<3?2:m<7?5:10)*p;
  const out=[]; for(let t=Math.ceil(a/step)*step; t<=b+1e-12; t+=step) out.push(+t.toFixed(10));
  return out;
}
function xTicks(n){ const t=niceTicks(0,n,6).filter(v=>v>=1&&Number.isInteger(v)); if(t[0]!==1) t.unshift(1); return t; }
function fixSlider(sl, txt){ sl.input.style.width='240px'; sl.input.style.maxWidth='55vw';
  const o=sl.input.closest('.ctl').querySelector('.out'); if(txt!=null) o.textContent=txt; return o; }
function sub(n){ return String(n).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[+d]).join(''); }
function select(root, label, opts, on){
  const d=document.createElement('div'); d.className='ctl';
  const l=document.createElement('label'); l.textContent=label+' ';
  const s=document.createElement('select');
  opts.forEach((o,i)=>{ const e=document.createElement('option'); e.value=i; e.textContent=o; s.appendChild(e); });
  s.addEventListener('change', ()=>on(+s.value));
  l.appendChild(s); d.appendChild(l); root.appendChild(d); return s;
}

// ---------- 1. ε-N 带状图 ----------
GRHW.register('ch02-epsband', (root, H) => {
  const SEQ = [
    {name:'aₙ = 1/n（极限 0）', f:n=>1/n, L:0, y:[-0.15,1.05]},
    {name:'aₙ = (−1)ⁿ/n（极限 0）', f:n=>Math.pow(-1,n)/n, L:0, y:[-1.05,0.6]},
    {name:'aₙ = 0.9ⁿ（极限 0）', f:n=>Math.pow(0.9,n), L:0, y:[-0.15,1.0]},
    {name:'aₙ = (2n+1)/(n+3)（极限 2）', f:n=>(2*n+1)/(n+3), L:2, y:[0.6,2.25]},
    {name:'aₙ = (1+1/n)ⁿ（极限 e）', f:n=>Math.pow(1+1/n,n), L:Math.E, y:[1.9,2.85]},
    {name:'aₙ = (−1)ⁿ（不收敛，试 L = 0）', f:n=>Math.pow(-1,n), L:0, y:[-1.3,1.3], div:true},
  ];
  let si=0, eps=0.15;
  select(root,'数列', SEQ.map(s=>s.name), v=>{si=v; draw();});
  let epsOut=null;
  const sl = H.slider(root,'ε =',-2.3,0,0.01,Math.log10(0.15), v=>{eps=Math.pow(10,v); if(epsOut) epsOut.textContent=eps.toFixed(4); draw();});
  epsOut = fixSlider(sl);
  const {c,ctx,w,h} = H.canvas(root,720,320);
  const out = H.el(root,'div','out','');
  H.el(root,'div','out','提示：可以在图上上下拖动来改变 ε 带的宽度。绿色点在带内，橙色点在带外。');
  const box={l:50,r:w-20,t:16,b:h-30};
  let geo=null;
  function minN(s){ // 最小的 N：使所有 n > N 都在带内（在 n ≤ 20000 范围内检查）
    let last=0; for(let n=1;n<=20000;n++){ if(Math.abs(s.f(n)-s.L)>=eps) last=n; } return last; }
  function draw(){
    const s=SEQ[si]; const N=minN(s);
    const never = N>15000;
    let nmax = never ? 60 : Math.min(400, Math.max(40, Math.ceil(N*1.4)+5));
    ctx.clearRect(0,0,w,h);
    const y0=s.y[0], y1=s.y[1];
    geo = axes(ctx, box, 0, nmax+0.5, y0, y1, xTicks(nmax), niceTicks(y0,y1,5));
    const {X,Y}=geo;
    // ε 带
    ctx.fillStyle='rgba(29,78,216,0.12)';
    const ta=Math.min(Y(s.L+eps),Y(s.L-eps)), tb=Math.max(Y(s.L+eps),Y(s.L-eps));
    const ya=Math.max(box.t,ta), yb=Math.min(box.b,tb);
    if(yb>ya) ctx.fillRect(box.l, ya, box.r-box.l, yb-ya);
    ctx.strokeStyle=BL; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(box.l,Y(s.L)); ctx.lineTo(box.r,Y(s.L)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle=BL; ctx.font='12px sans-serif'; ctx.textAlign='left';
    ctx.fillText('L = '+(s.L===Math.E?'e':s.L), box.r-60, Math.max(box.t+12,Y(s.L)-6));
    // N 竖线
    if(!never && N>0){ ctx.strokeStyle=AC; ctx.setLineDash([3,3]); ctx.beginPath(); ctx.moveTo(X(N+0.5),box.t); ctx.lineTo(X(N+0.5),box.b); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=AC; ctx.fillText('N = '+N, X(N+0.5)+4, box.t+12); }
    const r = nmax>150?1.8:nmax>80?2.4:3.2;
    for(let n=1;n<=nmax;n++){ const v=s.f(n); if(v<y0||v>y1) continue;
      ctx.fillStyle = Math.abs(v-s.L)>=eps ? AC2 : GR;
      ctx.beginPath(); ctx.arc(X(n),Y(v),r,0,7); ctx.fill(); }
    if(never) out.textContent = `ε = ${fmt(eps,4)}：每一项都有 |aₙ − 0| = 1 ≥ ε，带外的点永远会再出现，所以找不到 N。换任何 L、任何 ε ≤ 1 都一样：(−1)ⁿ 不收敛。`;
    else out.textContent = `ε = ${fmt(eps,4)}：最小的 N = ${N}，即从第 ${N+1} 项起所有项都满足 |aₙ − L| < ε。ε 越小，N 越大。`;
  }
  // 拖动改变 ε
  let drag=false;
  function setFromEvent(e){ const rc=c.getBoundingClientRect(); const yy=(e.clientY-rc.top)*(h/rc.height);
    const s=SEQ[si]; const v=s.y[1]-(yy-box.t)/(box.b-box.t)*(s.y[1]-s.y[0]);
    let e2=Math.abs(v-s.L); e2=Math.min(1,Math.max(0.005,e2)); sl.set(Math.log10(e2)); }
  c.addEventListener('pointerdown',e=>{drag=true; c.setPointerCapture(e.pointerId); setFromEvent(e);});
  c.addEventListener('pointermove',e=>{ if(drag) setFromEvent(e); });
  c.addEventListener('pointerup',()=>{drag=false;});
  c.style.cursor='ns-resize'; c.style.touchAction='none';
  sl.fire();
});

// ---------- 2. 级数部分和 ----------
function zetaReal(p){ // p > 1，Euler–Maclaurin 近似
  const M=200; let s=0; for(let n=1;n<M;n++) s+=Math.pow(n,-p);
  return s + Math.pow(M,1-p)/(p-1) + Math.pow(M,-p)/2 + p*Math.pow(M,-p-1)/12;
}
GRHW.register('ch02-partial', (root, H) => {
  let p=1.5, N=40, si=0;
  const SER = [
    {name:'几何级数 Σ (1/2)ⁿ，n ≥ 1', t:n=>Math.pow(0.5,n), lim:()=>1, lab:'1'},
    {name:'调和级数 Σ 1/n', t:n=>1/n, lim:()=>null},
    {name:'Σ 1/n²', t:n=>1/(n*n), lim:()=>Math.PI*Math.PI/6, lab:'π²/6'},
    {name:'p-级数 Σ 1/nᵖ（p 可调）', t:n=>Math.pow(n,-p), lim:()=> p>1? zetaReal(p): null, lab:'ζ(p)'},
    {name:'交错调和级数 1 − 1/2 + 1/3 − …', t:n=>(n%2?1:-1)/n, lim:()=>Math.LN2, lab:'ln 2'},
  ];
  select(root,'级数', SER.map(s=>s.name), v=>{si=v; prow.style.display = si===3?'':'none'; draw();});
  const ps = H.slider(root,'p =',0.5,3,0.05,1.5, v=>{p=v; ns && draw();});
  const prow = ps.input.closest('.ctl'); prow.style.display='none'; fixSlider(ps,'1.5');
  const ns = H.slider(root,'项数 N =',1,300,1,40, v=>{N=v; draw();}); fixSlider(ns);
  const ctl = H.el(root,'div','ctl',''); const btn = H.el(ctl,'button','', '▶ 播放：从 N = 1 开始逐项相加');
  const {c,ctx,w,h} = H.canvas(root,720,320);
  const out = H.el(root,'div','out','');
  const box={l:56,r:w-20,t:16,b:h-30};
  let timer=null;
  btn.addEventListener('click',()=>{ if(timer){clearInterval(timer); timer=null; btn.textContent='▶ 播放：从 N = 1 开始逐项相加'; return;}
    let k=1; btn.textContent='■ 停止'; timer=setInterval(()=>{ ns.set(k); k+= k<40?1: k<120?2:4; if(k>300){ clearInterval(timer); timer=null; ns.set(300); btn.textContent='▶ 播放：从 N = 1 开始逐项相加'; } },60); });
  function draw(){
    const s=SER[si]; const L=s.lim();
    const S=[]; let acc=0; for(let n=1;n<=N;n++){ acc+=s.t(n); S.push(acc); }
    let ymin=0, ymax=Math.max(...S);
    for(let n=1;n<=N;n++){ const v=s.t(n); if(v<ymin) ymin=v; } // 负项（交错级数）的柱子也要画在图内
    S.forEach(v=>{ if(v<ymin) ymin=v; });
    if(ymin<0) ymin=ymin*1.12-0.05;
    if(L!==null) ymax=Math.max(ymax,L);
    ymax = ymax*1.12 + 0.05;
    ctx.clearRect(0,0,w,h);
    const {X,Y}=axes(ctx, box, 0, N+0.5, ymin, ymax, xTicks(N), niceTicks(ymin,ymax,5));
    // 项（小柱）
    ctx.fillStyle='rgba(194,98,12,0.25)';
    const bw=Math.max(1,(box.r-box.l)/(N+1)*0.6);
    for(let n=1;n<=N;n++){ const v=s.t(n); const y=Y(Math.max(0,v)), y2=Y(Math.min(0,v)); ctx.fillRect(X(n)-bw/2, y, bw, Math.max(1,y2-y)); }
    if(L!==null){ ctx.strokeStyle=GR; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(box.l,Y(L)); ctx.lineTo(box.r,Y(L)); ctx.stroke(); ctx.setLineDash([]);
      const lt='极限 '+s.lab+' ≈ '+fmt(L,4); ctx.font='12px sans-serif'; ctx.textAlign='right'; const tw=ctx.measureText(lt).width;
      const ly = Y(L)-8 < box.t+12 ? Y(L)+18 : Y(L)-8;
      ctx.fillStyle='rgba(255,255,255,0.85)'; ctx.fillRect(box.r-tw-4, ly-12, tw+6, 16); ctx.fillStyle=GR; ctx.fillText(lt, box.r, ly); }
    ctx.strokeStyle=BL; ctx.lineWidth=1.8; ctx.beginPath();
    S.forEach((v,i)=>{ const x=X(i+1), y=Y(v); i?ctx.lineTo(x,y):ctx.moveTo(x,y); }); ctx.stroke(); ctx.lineWidth=1;
    if(N<=80){ ctx.fillStyle=BL; S.forEach((v,i)=>{ ctx.beginPath(); ctx.arc(X(i+1),Y(v),2.2,0,7); ctx.fill(); }); }
    let msg = `S${sub(N)} = ${fmt(S[N-1],6)}`;
    if(L!==null) msg += `；极限 ${s.lab} ≈ ${fmt(L,6)}；差 = ${fmt(L-S[N-1],6)}`;
    else msg += '；这个级数发散，部分和会越过任何给定的高度（只是很慢）';
    if(si===3 && p>1 && p<1.3) msg += '。p 接近 1 时收敛得极慢，300 项远远不够';
    out.textContent = msg + '。（柱子是每一项 aₙ，折线是部分和 Sₙ）';
  }
  ns.fire();
});

// ---------- 3. Riemann 重排 ----------
GRHW.register('ch02-riemann', (root, H) => {
  let T=1.5, N=300;
  const ts = H.slider(root,'目标和 T =',-1.5,3,0.05,1.5, v=>{T=v; ns && draw();});
  const ns = H.slider(root,'项数 =',10,2000,10,300, v=>{N=v; draw();});
  fixSlider(ts,'1.5'); fixSlider(ns);
  const {c,ctx,w,h} = H.canvas(root,720,300);
  const out = H.el(root,'div','out','');
  const out2 = H.el(root,'div','out','');
  const box={l:50,r:w-20,t:16,b:h-30};
  function draw(){
    let pp=1, qq=2, s=0; const S=[], terms=[];
    for(let i=0;i<N;i++){ if(s<=T){ s+=1/pp; terms.push(pp===1?'+1':'+1/'+pp); pp+=2; } else { s-=1/qq; terms.push('−1/'+qq); qq+=2; } S.push(s); }
    const O=[]; let o=0; for(let n=1;n<=N;n++){ o+=(n%2?1:-1)/n; O.push(o); }
    let ymin=Math.min(0,T,...S)-0.1, ymax=Math.max(1.1,T,...S)+0.1;
    ctx.clearRect(0,0,w,h);
    const {X,Y}=axes(ctx, box, 0, N+0.5, ymin, ymax, xTicks(N), niceTicks(ymin,ymax,5));
    ctx.setLineDash([5,4]); ctx.strokeStyle=AC; ctx.beginPath(); ctx.moveTo(box.l,Y(T)); ctx.lineTo(box.r,Y(T)); ctx.stroke();
    ctx.strokeStyle=BL; ctx.beginPath(); ctx.moveTo(box.l,Y(Math.LN2)); ctx.lineTo(box.r,Y(Math.LN2)); ctx.stroke(); ctx.setLineDash([]);
    ctx.lineWidth=1.2; ctx.strokeStyle='rgba(29,78,216,0.7)'; ctx.beginPath(); O.forEach((v,i)=>{ i?ctx.lineTo(X(i+1),Y(v)):ctx.moveTo(X(i+1),Y(v)); }); ctx.stroke();
    ctx.lineWidth=1.6; ctx.strokeStyle=AC2; ctx.beginPath(); S.forEach((v,i)=>{ i?ctx.lineTo(X(i+1),Y(v)):ctx.moveTo(X(i+1),Y(v)); }); ctx.stroke(); ctx.lineWidth=1;
    ctx.font='12px sans-serif'; ctx.textAlign='right';
    ctx.fillStyle=AC; ctx.fillText('目标 T = '+T.toFixed(2), box.r, Y(T)-6);
    ctx.fillStyle=BL; ctx.fillText('原顺序的和 ln 2 ≈ 0.6931', box.r, Y(Math.LN2)+(Math.abs(Y(T)-Y(Math.LN2))<20?16:-6));
    const np=(pp-1)/2, nq=(qq-2)/2;
    out.textContent = `用了 ${np} 个正项、${nq} 个负项；重排后的部分和 = ${fmt(S[N-1],5)}，与目标相差 ${fmt(S[N-1]-T,5)}。`;
    out2.textContent = '重排后的开头：' + terms.slice(0,18).join(' ').replace(/^\+/,'') + ' …';
  }
  ns.fire();
});
})();
