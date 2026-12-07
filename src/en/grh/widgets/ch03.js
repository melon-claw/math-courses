// Chapter 3 demos: Taylor approximation, sums and integrals (γ), the growth ladder
(function(){
const INK='#1f2328', ACC='#8a3b12', ORG='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46';
const GAMMA=0.5772156649015329;

function fmt(v,d){ if(!isFinite(v)) return '—'; return v.toFixed(d); }

// common coordinate frame: data → pixels
function frame(W,H,pad,xr,yr){
  const L=pad.l,R=W-pad.r,T=pad.t,B=H-pad.b;
  return {L,R,T,B,
    X:x=>L+(x-xr[0])/(xr[1]-xr[0])*(R-L),
    Y:y=>B-(y-yr[0])/(yr[1]-yr[0])*(B-T)};
}
function niceStep(span){ const r=span/6, p=Math.pow(10,Math.floor(Math.log10(r))); const m=r/p; return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p; }
function axes(ctx,F,xr,yr,opt){
  opt=opt||{};
  ctx.save(); ctx.font='12px sans-serif'; ctx.lineWidth=1;
  const sx=opt.sx||niceStep(xr[1]-xr[0]), sy=opt.sy||niceStep(yr[1]-yr[0]);
  ctx.strokeStyle='#e6e6e6'; ctx.fillStyle='#666';
  for(let x=Math.ceil(xr[0]/sx)*sx;x<=xr[1]+1e-9;x+=sx){ const px=F.X(x); ctx.beginPath(); ctx.moveTo(px,F.T); ctx.lineTo(px,F.B); ctx.stroke();
    ctx.textAlign='center'; ctx.fillText(opt.xl?opt.xl(x):+x.toFixed(6)+'', px, F.B+15); }
  for(let y=Math.ceil(yr[0]/sy)*sy;y<=yr[1]+1e-9;y+=sy){ const py=F.Y(y); ctx.beginPath(); ctx.moveTo(F.L,py); ctx.lineTo(F.R,py); ctx.stroke();
    ctx.textAlign='right'; ctx.fillText(opt.yl?opt.yl(y):+y.toFixed(6)+'', F.L-5, py+4); }
  ctx.strokeStyle='#999';
  if(xr[0]<=0&&xr[1]>=0){ctx.beginPath();ctx.moveTo(F.X(0),F.T);ctx.lineTo(F.X(0),F.B);ctx.stroke();}
  if(yr[0]<=0&&yr[1]>=0){ctx.beginPath();ctx.moveTo(F.L,F.Y(0));ctx.lineTo(F.R,F.Y(0));ctx.stroke();}
  ctx.strokeStyle=INK; ctx.strokeRect(F.L,F.T,F.R-F.L,F.B-F.T);
  ctx.restore();
}
function clipTo(ctx,F){ ctx.beginPath(); ctx.rect(F.L,F.T,F.R-F.L,F.B-F.T); ctx.clip(); }
// draw a curve; break at NaN or far out of range
function curve(ctx,F,f,x0,x1,n,yr,style){
  ctx.save(); clipTo(ctx,F); ctx.strokeStyle=style.c; ctx.lineWidth=style.w||2; if(style.dash) ctx.setLineDash(style.dash);
  ctx.beginPath(); let pen=false; const lim=(yr[1]-yr[0])*4;
  for(let i=0;i<=n;i++){ const x=x0+(x1-x0)*i/n, y=f(x);
    if(!isFinite(y)||y>yr[1]+lim||y<yr[0]-lim){ pen=false; continue; }
    const px=F.X(x),py=F.Y(y); if(pen) ctx.lineTo(px,py); else {ctx.moveTo(px,py); pen=true;} }
  ctx.stroke(); ctx.restore();
}
function mkSelect(root,label,opts,on){
  const d=document.createElement('div'); d.className='ctl'; const l=document.createElement('label'); l.textContent=label+' ';
  const s=document.createElement('select'); opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o);});
  s.addEventListener('change',()=>on(s.value)); l.appendChild(s); d.appendChild(l); root.appendChild(d); return s;
}

/* ---------------- Demo 1: Taylor polynomials ---------------- */
GRHW.register('ch03-taylor',(root,H)=>{
  const fact=k=>{let r=1;for(let i=2;i<=k;i++)r*=i;return r;};
  const FUN={
    exp:{name:'e^x',f:Math.exp,c:k=>1/fact(k),xr:[-4,4],yr:[-3,14],R:Infinity,
         cs:k=>'1/'+k+'!'},
    sin:{name:'sin x',f:Math.sin,c:k=>k%2===0?0:((k-1)/2%2===0?1:-1)/fact(k),xr:[-9,9],yr:[-3,3],R:Infinity,
         cs:k=>k%2===0?'0':(((k-1)/2%2===0)?'':'−')+'1/'+k+'!'},
    cos:{name:'cos x',f:Math.cos,c:k=>k%2===1?0:((k/2)%2===0?1:-1)/fact(k),xr:[-9,9],yr:[-3,3],R:Infinity,
         cs:k=>k%2===1?'0':(((k/2)%2===0)?'':'−')+'1/'+k+'!'},
    log:{name:'ln(1+x)',f:x=>x>-1?Math.log(1+x):NaN,c:k=>k===0?0:(k%2===1?1:-1)/k,xr:[-1.6,3],yr:[-3,2.5],R:1,
         cs:k=>k===0?'0':(k%2===1?'':'−')+'1/'+k},
    geo:{name:'1/(1−x)',f:x=>1/(1-x),c:k=>1,xr:[-2.5,2],yr:[-3,7],R:1,cs:k=>'1'}
  };
  let key='exp', n=3, x0=1;
  const sel=mkSelect(root,'Function',Object.entries(FUN).map(([k,v])=>[k,v.name]),v=>{key=v; const F=FUN[key];
    x0=Math.min(Math.max(x0,F.xr[0]+0.05),F.xr[1]-0.05); if(F.R<Infinity) x0=Math.max(Math.min(x0,0.9),-0.9);
    sx.input.min=F.xr[0]; sx.input.max=F.xr[1]; sx.set(+x0.toFixed(2)); });
  const sn=H.slider(root,'Degree n',0,20,1,n,v=>{n=v;draw();});
  const sx=H.slider(root,'Point x₀',-4,4,0.01,x0,v=>{x0=v;draw();});
  const cv=H.canvas(root,720,380), ctx=cv.ctx;
  const out=H.el(root,'div','out'); out.style.whiteSpace='pre-wrap'; out.style.fontFamily='monospace'; out.style.fontSize='13px';
  function T(F,x){let s=0,p=1;for(let k=0;k<=n;k++){s+=F.c(k)*p;p*=x;}return s;}
  function draw(){
    const F=FUN[key], W=cv.w, Hh=cv.h; ctx.clearRect(0,0,W,Hh);
    const fr=frame(W,Hh,{l:40,r:12,t:12,b:24},F.xr,F.yr);
    if(F.R<Infinity){ ctx.save(); ctx.fillStyle='rgba(29,78,216,0.08)';
      ctx.fillRect(fr.X(-F.R),fr.T,fr.X(F.R)-fr.X(-F.R),fr.B-fr.T);
      ctx.fillStyle=BLUE; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText('interval of convergence |x|<1',fr.X(0),fr.T+14); ctx.restore(); }
    axes(ctx,fr,F.xr,F.yr);
    if(key==='geo'){ curve(ctx,fr,F.f,F.xr[0],0.999,600,F.yr,{c:INK,w:3}); curve(ctx,fr,F.f,1.001,F.xr[1],300,F.yr,{c:INK,w:3}); }
    else curve(ctx,fr,F.f,F.xr[0],F.xr[1],900,F.yr,{c:INK,w:3});
    curve(ctx,fr,x=>T(F,x),F.xr[0],F.xr[1],900,F.yr,{c:ORG,w:2.2});
    // observation point
    const fy=F.f(x0), ty=T(F,x0);
    ctx.save(); clipTo(ctx,fr); ctx.strokeStyle='#999'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(fr.X(x0),fr.T); ctx.lineTo(fr.X(x0),fr.B); ctx.stroke(); ctx.setLineDash([]);
    if(isFinite(fy)){ctx.fillStyle=INK;ctx.beginPath();ctx.arc(fr.X(x0),fr.Y(fy),4,0,7);ctx.fill();}
    ctx.fillStyle=ORG;ctx.beginPath();ctx.arc(fr.X(x0),fr.Y(ty),4,0,7);ctx.fill(); ctx.restore();
    // legend
    ctx.save(); ctx.font='13px sans-serif'; ctx.fillStyle='rgba(255,255,255,0.85)'; ctx.fillRect(fr.L+8,fr.B-48,180,40);
    ctx.fillStyle=INK; ctx.fillRect(fr.L+14,fr.B-38,22,3); ctx.fillText('f(x) = '+F.name,fr.L+42,fr.B-33);
    ctx.fillStyle=ORG; ctx.fillRect(fr.L+14,fr.B-20,22,3); ctx.fillText('T'+n+'(x)',fr.L+42,fr.B-15); ctx.restore();
    // text
    const terms=[]; for(let k=0;k<=Math.min(n,7);k++) terms.push('c'+k+'='+F.cs(k));
    let s='Coefficients c_k = f^(k)(0)/k!: '+terms.join(', ')+(n>7?', …':'')+'\n';
    s+='At x₀='+fmt(x0,2)+': f(x₀)='+fmt(fy,6)+'   T'+n+'(x₀)='+fmt(ty,6)+'   error='+(isFinite(fy)?Math.abs(fy-ty).toExponential(2):'—');
    if(F.R<Infinity && Math.abs(x0)>1) s+='\n|x₀|>1: outside the radius of convergence, higher degree makes the error larger.';
    out.textContent=s;
  }
  sx.input.min=FUN.exp.xr[0]; sx.input.max=FUN.exp.xr[1];
  sn.fire(); sx.fire();
});

/* ---------------- Demo 2: sums and integrals, H_N − ln N → γ ---------------- */
GRHW.register('ch03-harmonic',(root,H)=>{
  let N=6;
  const sN=H.slider(root,'N',1,60,1,N,v=>{N=v;draw();});
  const c1=H.canvas(root,720,260), c2=H.canvas(root,720,200);
  const out=H.el(root,'div','out'); out.style.whiteSpace='pre-wrap'; out.style.fontFamily='monospace'; out.style.fontSize='13px';
  const Hn=k=>{let s=0;for(let i=1;i<=k;i++)s+=1/i;return s;};
  function draw(){
    // top plot: staircase and curve
    let ctx=c1.ctx, W=c1.w, Hh=c1.h; ctx.clearRect(0,0,W,Hh);
    const xr=[0.8,N+1.2], yr=[0,1.08]; const F=frame(W,Hh,{l:36,r:12,t:10,b:24},xr,yr);
    axes(ctx,F,xr,yr,{sx:Math.max(1,niceStep(xr[1]-xr[0])),sy:0.25});
    ctx.save(); clipTo(ctx,F);
    for(let k=1;k<=N;k++){ // rectangle [k,k+1] of height 1/k
      ctx.fillStyle='rgba(194,98,12,0.35)'; ctx.strokeStyle=ACC; ctx.lineWidth=N>30?0.5:1;
      ctx.fillRect(F.X(k),F.Y(1/k),F.X(k+1)-F.X(k),F.Y(0)-F.Y(1/k)); ctx.strokeRect(F.X(k),F.Y(1/k),F.X(k+1)-F.X(k),F.Y(0)-F.Y(1/k)); }
    // area under the curve (blue)
    ctx.beginPath(); ctx.moveTo(F.X(1),F.Y(0)); for(let i=0;i<=400;i++){const x=1+N*i/400; ctx.lineTo(F.X(x),F.Y(1/x));} ctx.lineTo(F.X(N+1),F.Y(0)); ctx.closePath();
    ctx.fillStyle='#ffffff'; ctx.fill(); ctx.fillStyle='rgba(29,78,216,0.13)'; ctx.fill();
    ctx.restore();
    curve(ctx,F,x=>1/x,0.95,N+1.2,500,yr,{c:BLUE,w:2.2});
    ctx.save(); ctx.font='13px sans-serif'; ctx.fillStyle=BLUE; ctx.fillText('y = 1/x',F.X(1)+(F.R-F.X(1))*0.10+20,F.Y(0.8));
    ctx.fillStyle=ACC; ctx.fillText('orange excess = H_N − ln(N+1)',F.R-230,F.T+18); ctx.restore();
    // bottom plot: a_n = H_n − ln n
    ctx=c2.ctx; W=c2.w; Hh=c2.h; ctx.clearRect(0,0,W,Hh);
    const xr2=[0,61], yr2=[0.55,1.02]; const G=frame(W,Hh,{l:44,r:12,t:10,b:24},xr2,yr2);
    axes(ctx,G,xr2,yr2,{sx:10,sy:0.1,yl:y=>y.toFixed(1)});
    ctx.save(); ctx.strokeStyle=GREEN; ctx.setLineDash([6,4]); ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(G.L,G.Y(GAMMA)); ctx.lineTo(G.R,G.Y(GAMMA)); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.font='12px sans-serif'; ctx.fillStyle=GREEN; ctx.fillText('γ = 0.5772…',G.R-90,G.Y(GAMMA)+15);
    for(let k=1;k<=60;k++){ const a=Hn(k)-Math.log(k); ctx.fillStyle=k<=N?ORG:'#d0d0d0'; ctx.beginPath(); ctx.arc(G.X(k),G.Y(a),k===N?5:3,0,7); ctx.fill(); }
    ctx.fillStyle=INK; ctx.fillText('H_n − ln n',G.L+8,G.T+14); ctx.restore();
    const h=Hn(N), a=h-Math.log(N);
    out.textContent='H_N = '+fmt(h,6)+'    ln N = '+fmt(Math.log(N),6)+'    H_N − ln N = '+fmt(a,6)+'\n'+
      'H_N − ln N − γ = '+fmt(a-GAMMA,6)+'    compare 1/(2N) = '+fmt(1/(2*N),6)+'    upper bound 1/N = '+fmt(1/N,6)+'\n'+
      'area of orange excess H_N − ln(N+1) = '+fmt(h-Math.log(N+1),6)+' (increases monotonically to γ as N grows)';
  }
  sN.fire();
});

/* ---------------- Demo 3: the growth ladder ---------------- */
GRHW.register('ch03-growth',(root,H)=>{
  let U=20, eps=0.1, k=1, showAll=false;
  const sU=H.slider(root,'x-axis up to x = 10^',2,400,1,U,v=>{U=v;draw();});
  const sE=H.slider(root,'ε',0.01,1,0.01,eps,v=>{eps=v;draw();});
  const sK=H.slider(root,'k (power in (ln x)^k)',1,6,1,k,v=>{k=v;draw();});
  const d=document.createElement('div'); d.className='ctl'; const lab=document.createElement('label'); const cb=document.createElement('input'); cb.type='checkbox';
  lab.appendChild(cb); lab.appendChild(document.createTextNode(' show full y-range (including x)')); d.appendChild(lab); root.appendChild(d);
  cb.addEventListener('change',()=>{showAll=cb.checked;draw();});
  const cv=H.canvas(root,720,400), ctx=cv.ctx;
  const out=H.el(root,'div','out'); out.style.whiteSpace='pre-wrap'; out.style.fontSize='13px';
  const LN10=Math.LN10, l10=Math.log10;
  // variable u = log10 x, returns log10 f(x)
  const curves=()=>[
    {n:'ln x',c:'#777',f:u=>l10(u*LN10),w:1.6},
    {n:k===1?'ln x':'(ln x)^'+k,c:BLUE,f:u=>k*l10(u*LN10),w:2.6,hide:k===1},
    {n:'x^'+eps.toFixed(2),c:ORG,f:u=>eps*u,w:2.6},
    {n:'√x',c:GREEN,f:u=>u/2,w:1.6},
    {n:'x/ln x',c:ACC,f:u=>u-l10(u*LN10),w:1.6},
    {n:'x',c:INK,f:u=>u,w:1.6}];
  // last crossing of x^ε and (ln x)^k: t = ln x, solve ε t = k ln t
  function cross(){ const t0=k/eps; if(k*(1-Math.log(t0))>0) return null; // x^ε > (ln x)^k always
    let a=t0,b=t0; while(eps*b-k*Math.log(b)<0) b*=2; for(let i=0;i<200;i++){const m=(a+b)/2; if(eps*m-k*Math.log(m)<0)a=m; else b=m;} return b/LN10; }
  function draw(){
    const W=cv.w,Hh=cv.h; ctx.clearRect(0,0,W,Hh);
    const uc=cross();
    const yTop=showAll?U*1.05:Math.max(2,1.35*Math.max(eps*U,k*l10(U*LN10)));
    const xr=[1,U], yr=[0,yTop]; const F=frame(W,Hh,{l:46,r:80,t:12,b:30},xr,yr);
    axes(ctx,F,xr,yr,{xl:x=>'10^'+(+x.toFixed(3)),yl:y=>'10^'+(+y.toFixed(3))});
    const cs=curves();
    cs.forEach(C=>{ if(C.hide) return; curve(ctx,F,C.f,1,U,1200,yr,{c:C.c,w:C.w}); });
    // labels: at the right end of a curve or where it leaves the top
    ctx.save(); ctx.font='12px sans-serif'; const used=[];
    cs.forEach(C=>{ if(C.hide) return; let u=U, y=C.f(U);
      if(y>yr[1]){ // find where it leaves the top
        let a=1,b=U; for(let i=0;i<60;i++){const m=(a+b)/2; if(C.f(m)>yr[1]) b=m; else a=m;} u=a; y=yr[1];
        ctx.fillStyle=C.c; ctx.textAlign='left'; ctx.fillText('↑ '+C.n,Math.min(F.X(u)+3,F.R-50),F.T+12+used.length*0+(C.n==='x'?0:C.n==='√x'?14:C.n==='x/ln x'?28:42));
        return; }
      let py=F.Y(y); while(used.some(q=>Math.abs(q-py)<13)) py+=13; used.push(py);
      ctx.fillStyle=C.c; ctx.textAlign='left'; ctx.fillText(C.n,F.R+4,py+4); });
    ctx.restore();
    let msg;
    if(uc===null){ msg='x^'+eps.toFixed(2)+' is always larger than '+(k===1?'ln x':'(ln x)^'+k)+' (because k/ε = '+(k/eps).toFixed(2)+' < e).'; }
    else { msg='x^'+eps.toFixed(2)+' exceeds '+(k===1?'ln x':'(ln x)^'+k)+' for good once x ≳ 10^'+uc.toFixed(2)+'.';
      if(uc<=U){ ctx.save(); ctx.fillStyle=ORG; ctx.strokeStyle='#fff'; ctx.lineWidth=2; const px=F.X(uc),py=F.Y(eps*uc);
        ctx.beginPath(); ctx.arc(px,py,6,0,7); ctx.fill(); ctx.stroke(); ctx.restore(); }
      else if(uc<=+sU.input.max) msg+='  The crossing is outside the current view: drag "x-axis up to x = 10^" above '+Math.ceil(uc)+' to see it.';
      else msg+='  The crossing is far beyond this plot’s maximum range 10^'+sU.input.max+' (increase ε or decrease k to bring it back).'; }
    out.textContent='The x-axis is log₁₀x and the y-axis is log₁₀f(x) (log-log scale: a power x^a becomes a line of slope a).\n'+msg;
  }
  sE.fire(); sK.fire(); sU.fire();
});
})();
