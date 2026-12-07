// 第 14 章交互演示：Landau 引理、余项 R_q(x) 的数值、“假零点”实验
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa0a6';
function setOut(sl,txt){const sp=sl.input.parentNode.nextSibling; if(sp) sp.textContent=txt;}
function niceStep(range,n){const raw=range/n, p=Math.pow(10,Math.floor(Math.log10(raw))), f=raw/p; return (f<1.5?1:f<3.5?2:f<7.5?5:10)*p;}
function fmt(v){ if(Math.abs(v)<1e-12) return '0'; const a=Math.abs(v); let s;
  if(a>=1000||a<0.01) s=v.toExponential(1); else s=(+v.toPrecision(3)).toString(); return s.replace('-','−'); }
function buttons(root,labels,init,on){const row=document.createElement('div');row.className='ctl';
  const bs=labels.map((l,i)=>{const b=document.createElement('button');b.textContent=l;b.style.marginRight='6px';b.style.marginBottom='4px';
    b.style.padding='3px 8px';b.style.border='1px solid #bbb';b.style.borderRadius='4px';b.style.cursor='pointer';b.style.font='inherit';
    b.addEventListener('click',()=>{sel(i);on(i);});row.appendChild(b);return b;});
  function sel(i){bs.forEach((b,j)=>{b.style.background=j===i?'#8a3b12':'#fff';b.style.color=j===i?'#fff':'#1f2328';});}
  sel(init);root.appendChild(row);return {sel};}
// 坐标系
function frame(ctx,W,H,box,xr,yr,xticks,yticks,xfmt,yfmt){
  const [L,T,R,B]=box;
  const X=x=>L+(x-xr[0])/(xr[1]-xr[0])*(R-L), Y=y=>B-(y-yr[0])/(yr[1]-yr[0])*(B-T);
  ctx.clearRect(0,0,W,H); ctx.fillStyle='#fff'; ctx.fillRect(0,0,W,H);
  ctx.strokeStyle='#ddd'; ctx.lineWidth=1; ctx.strokeRect(L,T,R-L,B-T);
  ctx.fillStyle='#444'; ctx.font='11px sans-serif'; ctx.textAlign='center';
  xticks.forEach(t=>{const x=X(t); ctx.strokeStyle='#eee'; ctx.beginPath(); ctx.moveTo(x,T); ctx.lineTo(x,B); ctx.stroke();
    ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(x,B); ctx.lineTo(x,B+4); ctx.stroke(); ctx.fillText(xfmt(t),x,B+16);});
  ctx.textAlign='right';
  yticks.forEach(t=>{const y=Y(t); ctx.strokeStyle='#eee'; ctx.beginPath(); ctx.moveTo(L,y); ctx.lineTo(R,y); ctx.stroke();
    ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(L-4,y); ctx.lineTo(L,y); ctx.stroke(); ctx.fillText(yfmt(t),L-7,y+4);});
  if(yr[0]<0&&yr[1]>0){ctx.strokeStyle='#bbb'; ctx.beginPath(); ctx.moveTo(L,Y(0)); ctx.lineTo(R,Y(0)); ctx.stroke();}
  return {X,Y};
}
function curve(ctx,X,Y,xs,ys,yr,col,wd,dash){
  // 在 yr 的范围内裁剪；超出范围的值夹到略外侧，NaN/null 处断开
  const span=yr[1]-yr[0], lo=yr[0]-0.05*span, hi=yr[1]+0.05*span;
  ctx.save(); ctx.beginPath(); ctx.rect(X(xs[0])-1,Y(yr[1]),X(xs[xs.length-1])-X(xs[0])+2,Y(yr[0])-Y(yr[1])); ctx.clip();
  ctx.strokeStyle=col; ctx.lineWidth=wd||1.5; ctx.setLineDash(dash||[]);
  ctx.beginPath(); let pen=false;
  for(let i=0;i<xs.length;i++){const y=ys[i];
    if(y===null||!isFinite(y)){pen=false; continue;}
    const yc=Math.max(lo,Math.min(hi,y));
    if(pen) ctx.lineTo(X(xs[i]),Y(yc)); else {ctx.moveTo(X(xs[i]),Y(yc)); pen=true;}}
  ctx.stroke(); ctx.restore();
}
function ticks(a,b,n){const st=niceStep(b-a,n); const out=[]; for(let t=Math.ceil(a/st)*st;t<=b+1e-9;t+=st) out.push(+t.toFixed(10)); return out;}

// ---------- 1. Landau 引理 ----------
// 交错级数的 Euler 变换（Hasse 型全局收敛级数）：sum_{k>=0} (-1)^k (a k + b)^{-s}
const MEU=50, BIN=[]; for(let n=0;n<MEU;n++){const row=[1]; for(let k=1;k<=n;k++) row.push(row[k-1]*(n-k+1)/k); BIN.push(row);}
function altSum(a,b,s){const t=[]; for(let k=0;k<MEU;k++) t.push(Math.pow(a*k+b,-s));
  let tot=0; for(let n=0;n<MEU;n++){let dn=0; const row=BIN[n]; for(let k=0;k<=n;k++) dn+=(k&1?-1:1)*row[k]*t[k]; tot+=dn/Math.pow(2,n+1);} return tot;}
const etaF=s=>altSum(1,1,s), betaF=s=>altSum(2,1,s);
const zetaF=s=>Math.abs(s-1)<1e-9?NaN:etaF(s)/(1-Math.pow(2,1-s));
GRHW.register('ch14-landau',(root,H)=>{
  const W=720,Ht=380,{c,ctx}=H.canvas(root,W,Ht);
  const NMAX=10000;
  const dn=new Float64Array(NMAX+1), r4=new Float64Array(NMAX+1), chi=new Float64Array(NMAX+1), eta=new Float64Array(NMAX+1);
  const c4=n=>(n%4===1?1:n%4===3?-1:0);
  for(let e=1;e<=NMAX;e++){const ce=c4(e); for(let m=e;m<=NMAX;m+=e){dn[m]+=1; r4[m]+=ce;}}
  for(let n=1;n<=NMAX;n++){chi[n]=c4(n); eta[n]=(n%2?1:-1);}
  const S=[
    {name:'ζ(s)²',coef:dn,f:s=>{const z=zetaF(s);return z*z;},sc:1,yr:[-1,8],nonneg:true,desc:'系数 d(n)（n 的因子个数）≥ 0'},
    {name:'ζ(s)L(s,χ₄)',coef:r4,f:s=>zetaF(s)*betaF(s),sc:1,yr:[-4,6],nonneg:true,desc:'系数 Σ_{e|n}χ₄(e) ≥ 0（= n 表为两平方和的方法数 / 4）'},
    {name:'L(s,χ₄)',coef:chi,f:betaF,sc:0,yr:[-0.6,2],nonneg:false,desc:'系数 1, 0, −1, 0, … 变号'},
    {name:'η(s)',coef:eta,f:etaF,sc:0,yr:[-0.6,2],nonneg:false,desc:'系数 1, −1, 1, −1, … 变号'}];
  const NS=[10,30,100,300,1000,3000,10000];
  let k=0, ni=2, hover=null;
  buttons(root,S.map(x=>x.name),0,i=>{k=i;draw();});
  const sN=H.slider(root,'部分和项数 N =',0,NS.length-1,1,ni,v=>{ni=v;setOut(sN,String(NS[v]));draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  const box=[52,50,W-14,Ht-34], xr=[-1,3];
  const xs=[]; for(let i=0;i<=400;i++) xs.push(xr[0]+(xr[1]-xr[0])*i/400);
  const fcache={};
  c.addEventListener('mousemove',e=>{const r=c.getBoundingClientRect(); const px=(e.clientX-r.left)*W/r.width;
    const s=xr[0]+(px-box[0])/(box[2]-box[0])*(xr[1]-xr[0]); hover=(s>=xr[0]&&s<=xr[1])?s:null; draw();});
  c.addEventListener('mouseleave',()=>{hover=null;draw();});
  function partial(sr,N,s){let t=0; const a=sr.coef; for(let n=1;n<=N;n++){if(a[n]) t+=a[n]*Math.exp(-s*Math.log(n));} return t;}
  function draw(){
    const sr=S[k], N=NS[ni], yr=sr.yr;
    const {X,Y}=frame(ctx,W,Ht,box,xr,yr,[-1,-0.5,0,0.5,1,1.5,2,2.5,3],ticks(yr[0],yr[1],6),fmt,fmt);
    // 收敛横坐标
    ctx.save(); ctx.strokeStyle=ACC; ctx.setLineDash([5,4]); ctx.beginPath(); ctx.moveTo(X(sr.sc),box[1]); ctx.lineTo(X(sr.sc),box[3]); ctx.stroke(); ctx.restore();
    ctx.fillStyle=ACC; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('σ_c = '+sr.sc,X(sr.sc)+5,box[1]+14);
    ctx.fillStyle='rgba(47,143,70,0.06)'; ctx.fillRect(X(sr.sc),box[1],box[2]-X(sr.sc),box[3]-box[1]);
    if(!fcache[k]) fcache[k]=xs.map(s=>{const v=sr.f(s); return isFinite(v)?v:null;});
    const fy=fcache[k];
    const py=xs.map(s=>partial(sr,N,s));
    curve(ctx,X,Y,xs,py,yr,ACC2,1.6,[6,3]);
    curve(ctx,X,Y,xs,fy,yr,INK,2.2);
    // 部分和超出画面处的箭头
    ctx.fillStyle=ACC2; ctx.font='12px sans-serif'; ctx.textAlign='center';
    for(let i=0;i<xs.length;i+=16){ if(py[i]>yr[1]) ctx.fillText('↑',X(xs[i]),box[1]+12); else if(py[i]<yr[0]) ctx.fillText('↓',X(xs[i]),box[3]-4); }
    ctx.font='12px sans-serif'; ctx.textAlign='left';
    ctx.fillStyle=INK; ctx.fillText('— 函数本身（解析延拓）',box[0],16);
    ctx.fillStyle=ACC2; ctx.fillText('- - 前 N 项部分和（↑↓：超出画面）',box[0]+170,16);
    ctx.fillStyle=GREEN; ctx.fillText('绿底：级数收敛的区域 s > σ_c',box[0],34);
    let txt='<b>'+sr.name+'</b>：'+sr.desc+'。';
    if(sr.nonneg) txt+=' 非负系数：函数在实点 s = σ_c = 1 处趋于无穷（Landau 引理断言必有奇点）；把 N 调大，s &lt; 1 一侧的部分和越来越大，级数在那里发散。';
    else txt+=' 变号系数：σ_c = 0，但函数在 s = 0 处光滑，值为 1/2；s &lt; 0 一侧部分和剧烈摆动（发散），函数却平滑地延续过去。Landau 引理在这里不适用。';
    if(hover!==null){const fv=sr.f(hover), pv=partial(sr,N,hover);
      ctx.save(); ctx.strokeStyle=GRAY; ctx.setLineDash([2,3]); ctx.beginPath(); ctx.moveTo(X(hover),box[1]); ctx.lineTo(X(hover),box[3]); ctx.stroke(); ctx.restore();
      txt+='<br>s = '+hover.toFixed(3)+'：函数值 '+(isFinite(fv)?fmt(fv):'∞')+'，前 '+N+' 项部分和 '+fmt(pv)+'。';}
    out.innerHTML=txt;
  }
  setOut(sN,String(NS[ni])); draw();
});

// ---------- 2. 余项 R_q(x) ----------
const CQ={1:{7:-1.56157997491,23:-1.99933661294,31:-2.02837281702,47:-2.21837478426,71:-2.35979092585,79:-2.20969567377},
          8:{7:-0.694476787823,23:-0.86725244186,31:-0.89404065944,47:-1.03085398573,71:-0.777044134043,79:-0.906047809052},
          24:{7:-0.516788422847,23:-0.648107954438,31:-0.621656131326,47:-0.646237231059,71:-0.649408005663,79:-0.753507053528}};
const PHI={1:1,8:4,24:8};
let LAMBDA=null;
function lambdaTable(N){ if(LAMBDA&&LAMBDA.length>N) return LAMBDA;
  const lam=new Float64Array(N+1), comp=new Uint8Array(N+1);
  for(let i=2;i<=N;i++){ if(!comp[i]){ if(i<=N/i) for(let j=i*i;j<=N;j+=i) comp[j]=1;
      const l=Math.log(i); let q=i; while(q<=N){lam[q]=l; if(q>N/i) break; q*=i;} } }
  LAMBDA=lam; return lam;}
function legendreTable(d){const t=new Int8Array(d).fill(-1); t[0]=0; for(let a=1;a<d;a++) t[(a*a)%d]=1; return t;}
// 在对数均匀的采样点上计算 R_q(x)
function remainderSamples(q,d,N,samples){
  const lam=lambdaTable(N), leg=legendreTable(d), phi=PHI[q], c=CQ[q][d];
  const out=new Float64Array(samples.length); let S0=0,S1=0,j=0;
  for(let n=1;n<=N&&j<samples.length;n++){
    if(lam[n]>0 && (q===1||n%q===1)){const w=lam[n]*(1-leg[n%d]); S0+=w/n; S1+=w;}
    while(j<samples.length&&samples[j]===n){const x=n; out[j]=S0-S1/x-Math.log(x)/phi-c; j++;}
  }
  return out;}
GRHW.register('ch14-remainder',(root,H)=>{
  const W=720,Ht=380,{c,ctx}=H.canvas(root,W,Ht);
  const N=1000000;
  const smp=[]; {let last=0; for(let i=0;i<=1400;i++){const x=Math.round(Math.pow(10,1+5*i/1400)); if(x>last){smp.push(x);last=x;}}}
  const QS=[1,8,24], DS=[7,23,31,47,71,79];
  let qi=1, di=0, beta=0.6, mode=0, data=null, key='';
  buttons(root,QS.map(q=>'q = '+q),qi,i=>{qi=i;draw();});
  buttons(root,DS.map(d=>'d = '+d),di,i=>{di=i;draw();});
  const sB=H.slider(root,'β =',0.51,0.95,0.01,beta,v=>{beta=v;setOut(sB,v.toFixed(2));draw();});
  buttons(root,['看 √x · R_q(x)','看 R_q(x) 本身'],0,i=>{mode=i;draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  const box=[62,50,W-14,Ht-34];
  function draw(){
    const q=QS[qi], d=DS[di], k=q+'_'+d;
    if(k!==key){data=remainderSamples(q,d,N,smp); key=k;}
    const lx=smp.map(x=>Math.log10(x));
    let ys, yr, bound, lower, extra=null;
    if(mode===0){
      ys=Array.from(data,(r,i)=>r*Math.sqrt(smp[i]));
      let m=0; for(let i=0;i<ys.length;i++) if(smp[i]>=100) m=Math.max(m,Math.abs(ys[i]));
      const top=Math.max(1.3*m,Math.min(4,Math.pow(1e6,beta-0.5)),1); yr=[-top,top];
      bound=smp.map(x=>Math.pow(x,beta-0.5)); lower=bound.map(v=>-v);
    } else {
      ys=Array.from(data);
      let m=0; for(let i=0;i<ys.length;i++) if(smp[i]>=300) m=Math.max(m,Math.abs(ys[i]));
      yr=[-1.4*m,Math.max(1.4*m,0.02)];
      bound=smp.map(x=>Math.pow(x,beta-1)); lower=null; extra=smp.map(x=>Math.pow(x,-0.5));
    }
    const {X,Y}=frame(ctx,W,Ht,box,[1,6],yr,[1,2,3,4,5,6],ticks(yr[0],yr[1],6),t=>'10'+'⁰¹²³⁴⁵⁶'[t],fmt);
    if(lower) curve(ctx,X,Y,lx,lower,yr,GRAY,1,[2,3]);
    if(extra) curve(ctx,X,Y,lx,extra,yr,GREEN,1.2,[3,3]);
    curve(ctx,X,Y,lx,bound,yr,ACC,1.8,[7,4]);
    curve(ctx,X,Y,lx,ys,yr,BLUE,1.3);
    ctx.font='12px sans-serif'; ctx.textAlign='left';
    ctx.fillStyle=BLUE; ctx.fillText(mode===0?'— √x · R_q(x)':'— R_q(x)',box[0],16);
    ctx.fillStyle=ACC; ctx.fillText(mode===0?'- - x^(β−1/2)：上界 x^(β−1) 乘以 √x':'- - 上界 x^(β−1)',box[0]+150,16);
    if(extra){ctx.fillStyle=GREEN; ctx.fillText('··· x^(−1/2)（GRH 预言的量级）',box[0],34);}
    else {ctx.fillStyle=GRAY; ctx.fillText('··· −x^(β−1/2)：判据对这一侧没有要求',box[0],34);}
    ctx.fillStyle='#444'; ctx.textAlign='center'; ctx.fillText('x（对数刻度）',(box[0]+box[2])/2,Ht-4);
    let mx=-1e9,mn=1e9,viol=0;
    for(let i=0;i<smp.length;i++){ if(smp[i]<1000) continue; const v=data[i]*Math.sqrt(smp[i]); mx=Math.max(mx,v); mn=Math.min(mn,v); if(data[i]>Math.pow(smp[i],beta-1)) viol++; }
    out.innerHTML='q = '+q+'，d = '+d+'，φ(q) = '+PHI[q]+'，c_q = '+CQ[q][d].toFixed(5)+'（mpmath 计算）。在采样点 10³ ≤ x ≤ 10⁶ 上，√x·R_q(x) 介于 '+fmt(mn)+' 与 '+fmt(mx)+' 之间；'+
      (viol?('有 '+viol+' 个采样点超过上界 x^(β−1)（x 还不够大，判据只要求“最终”成立）。'):'所有采样点都满足 R_q(x) ≤ x^(β−1)。')+
      (q===1?' 注意 q = 1 时没有同余条件，所有素数幂都参加。':'');
  }
  setOut(sB,beta.toFixed(2)); draw();
});

// ---------- 3. “假零点”实验 ----------
GRHW.register('ch14-fakezero',(root,H)=>{
  const W=720,Ht=380,{c,ctx}=H.canvas(root,W,Ht);
  const PHI8=4, B=0.42, TMAX=70;
  let kind=0, re=0.8, im=14.13, beta=0.6;
  const KINDS=['未扭曲 L 的零点（n = 1）','扭曲 L 的零点（n′ = 1）','两者重合（n = n′ = 1）'];
  buttons(root,KINDS,0,i=>{kind=i;draw();});
  const sR=H.slider(root,'Re ρ =',0.52,0.98,0.01,re,v=>{re=v;setOut(sR,v.toFixed(2));draw();});
  const sI=H.slider(root,'Im ρ =',0,30,0.01,im,v=>{im=v;setOut(sI,v===0?'0（实零点）':v.toFixed(2));draw();});
  const sB=H.slider(root,'β =',0.51,0.95,0.01,beta,v=>{beta=v;setOut(sB,v.toFixed(2));draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  const box=[52,50,W-14,Ht-34], yr=[-3,3];
  const ts=[]; for(let i=0;i<=2400;i++) ts.push(TMAX*i/2400);
  // y^(ρ-1)/(φ ρ(1-ρ))，ρ = a+ib；返回实部（复零点时乘 2，算上共轭）
  function zeroTerm(t,a,b){
    const m=Math.exp((a-1)*t), ar=b*t, zr=m*Math.cos(ar), zi=m*Math.sin(ar);
    const pr=a*(1-a)+b*b, pi=b*(1-2*a); // ρ(1-ρ) = (a+ib)(1-a-ib)
    const den=PHI8*(pr*pr+pi*pi);
    const vr=(zr*pr+zi*pi)/den; // Re( z / (φ p) )
    return b>0?2*vr:vr;}
  function draw(){
    const sign=kind===0?1:kind===1?-1:0;
    const {X,Y}=frame(ctx,W,Ht,box,[0,TMAX],yr,[0,10,20,30,40,50,60,70],[-3,-2,-1,0,1,2,3],fmt,fmt);
    // 灰带：GRH 部分
    ctx.fillStyle='rgba(154,160,166,0.25)'; ctx.beginPath();
    ts.forEach((t,i)=>{const v=Math.min(3,B*Math.exp((0.5-beta)*t)); i?ctx.lineTo(X(t),Y(v)):ctx.moveTo(X(t),Y(v));});
    for(let i=ts.length-1;i>=0;i--){const t=ts[i]; ctx.lineTo(X(t),Y(Math.max(-3,-B*Math.exp((0.5-beta)*t))));}
    ctx.closePath(); ctx.fill();
    ctx.save(); ctx.strokeStyle=ACC; ctx.lineWidth=1.6; ctx.setLineDash([7,4]); ctx.beginPath(); ctx.moveTo(box[0],Y(1)); ctx.lineTo(box[2],Y(1)); ctx.stroke(); ctx.restore();
    const ys=ts.map(t=>sign*zeroTerm(t,re,im)*Math.exp((1-beta)*t));
    const col=kind===0?BLUE:kind===1?GREEN:INK;
    curve(ctx,X,Y,ts,ys,yr,col,1.3);
    ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle=ACC; ctx.fillText('单侧上界：比值 = 1',box[0]+6,Y(1)-6);
    ctx.textAlign='center'; ctx.fillStyle='#444'; ctx.fillText('ln y',(box[0]+box[2])/2,Ht-4);
    ctx.textAlign='left'; ctx.fillStyle=INK; ctx.fillText('【示意】纵轴：零点贡献 / y^(β−1)；越过 1 即破坏单侧上界',box[0],16);
    ctx.fillStyle=GRAY; ctx.fillText('灰带：GRH 部分的典型大小 0.42·y^(−1/2)（q = 8，d = 7 的数据），同样除以 y^(β−1)',box[0],34);
    let cross=-1; for(let i=0;i<ts.length;i++){ if(ys[i]>1){cross=ts[i];break;} }
    let txt='';
    if(kind===2) txt='未扭曲零点与扭曲零点在同一点、同样多：(14.5) 的残数 n − n′ = 0，(14.6) 里的贡献整个消失。R_q 完全看不出这个零点，这就是 GRH 教程 5.3 节的“极点抵消”，所以证明要求 ρ 处没有扭曲零点。';
    else if(cross>=0) txt='比值在 ln y ≈ '+cross.toFixed(1)+'（y ≈ 10^'+(cross/Math.LN10).toFixed(1)+'）首次超过 1：单侧上界 R ≤ y^(β−1) 被破坏。所以如果单侧上界成立，这样的零点不可能存在。';
    else if(re<=beta) txt='Re ρ ≤ β：这个零点的贡献相对上界越来越小，单侧上界本来就不排除它（判据只管 Re ρ > β 的零点）。';
    else if(kind===1&&im===0) txt='扭曲 L 函数的实零点：贡献恒为负，一路往下，单侧上界永远看不见它。若这样的零点存在，Landau 引理的符号条件（实轴上残数 ≥ 0）就失效了。所以要选 d，让扭曲函数在实轴 s > β 上没有零点。';
    else txt='在 y ≤ e^70 的范围内比值还没有超过 1；振幅按 y^(Re ρ − β) 增长，再往右看迟早会越过（把 Re ρ 调大或 Im ρ 调小试试）。';
    out.innerHTML='【推断】示意，按启发式公式 (14.6)，φ(8) = 4。'+txt;
  }
  setOut(sR,re.toFixed(2)); setOut(sI,im.toFixed(2)); setOut(sB,beta.toFixed(2)); draw();
});
})();
