// Chapter 10 demos: corrected partial sums, the Γ function, the theta transformation formula, domain colouring of ζ and the functional equation
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa0a6';
// ---------- complex numbers and special functions (shared by Chapter 10 demos) ----------
var C={
  add:(a,b)=>[a[0]+b[0],a[1]+b[1]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1]],
  mul:(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]],
  div:(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];},
  abs:a=>Math.hypot(a[0],a[1]), sc:(a,k)=>[a[0]*k,a[1]*k],
  exp:a=>{const r=Math.exp(a[0]);return [r*Math.cos(a[1]),r*Math.sin(a[1])];},
  log:a=>[Math.log(Math.hypot(a[0],a[1])),Math.atan2(a[1],a[0])],
  sin:a=>[Math.sin(a[0])*Math.cosh(a[1]),Math.cos(a[0])*Math.sinh(a[1])],
  // complex power x^s of a positive real x
  rpow:(x,s)=>{const L=Math.log(x),r=Math.exp(s[0]*L);return [r*Math.cos(s[1]*L),r*Math.sin(s[1]*L)];}
};
// Lanczos approximation (g=7, 9 terms); reflection formula for Re s<1/2
const LG=7, LC=[0.99999999999980993,676.5203681218851,-1259.1392167224028,771.32342877765313,
 -176.61502916214059,12.507343278686905,-0.13857109526572012,9.9843695780195716e-6,1.5056327351493116e-7];
function lnGammaC(s){ // principal ln Γ, only for Re s>=1/2
  const z=[s[0]-1,s[1]]; let x=[LC[0],0];
  for(let i=1;i<9;i++) x=C.add(x,C.div([LC[i],0],[z[0]+i,z[1]]));
  const t=[z[0]+LG+0.5,z[1]];
  // 0.5 ln(2π) + (z+0.5) ln t − t + ln x
  return C.add(C.add([0.9189385332046727,0],C.mul([z[0]+0.5,z[1]],C.log(t))),C.sub(C.log(x),t));
}
function gammaC(s){
  if(s[0]<0.5){ // Γ(s)=π/(sin(πs) Γ(1−s))
    const sn=C.sin([Math.PI*s[0],Math.PI*s[1]]);
    return C.div([Math.PI,0],C.mul(sn,gammaC([1-s[0],-s[1]])));
  }
  return C.exp(lnGammaC(s));
}
// Borwein's algorithm for η(s), coefficients cached by n
const BW={};
function bwCoef(n){
  if(BW[n]) return BW[n];
  const d=[]; let term=1/n, sum=term; d.push(n*sum);
  for(let i=1;i<=n;i++){ term*= (n+i-1)*4*(n-i+1)/((2*i)*(2*i-1)); sum+=term; d.push(n*sum); }
  const dn=d[n], e=[], lk=[];
  for(let k=0;k<n;k++){ e.push((k%2?-1:1)*(1-d[k]/dn)); lk.push(Math.log(k+1)); }
  return BW[n]={e,lk};
}
function etaC(s){
  const n=Math.min(120,Math.ceil(0.9*Math.abs(s[1])+14));
  const {e,lk}=bwCoef(n); let re=0,im=0;
  for(let k=0;k<n;k++){ const r=e[k]*Math.exp(-s[0]*lk[k]), a=-s[1]*lk[k]; re+=r*Math.cos(a); im+=r*Math.sin(a); }
  return [re,im];
}
function zetaEta(s){ // for Re s>0 via η, s≠1
  const den=C.sub([1,0],C.rpow(2,[1-s[0],-s[1]]));
  return C.div(etaC(s),den);
}
function chiFE(s){ // ζ(s)=χ(s) ζ(1−s), χ(s)=2^s π^{s−1} sin(πs/2) Γ(1−s)
  return C.mul(C.mul(C.rpow(2,s),C.rpow(Math.PI,[s[0]-1,s[1]])),C.mul(C.sin([Math.PI*s[0]/2,Math.PI*s[1]/2]),gammaC([1-s[0],-s[1]])));
}
function zetaC(s){
  if(s[0]>=0.5) return zetaEta(s);
  return C.mul(chiFE(s),zetaEta([1-s[0],-s[1]]));
}

// ---------- helpers ----------
function fmt(x,d){d=d==null?3:d; if(!isFinite(x)) return '∞'; const v=Math.abs(x)<0.5*Math.pow(10,-d)?0:x; return v.toFixed(d).replace('-','−');}
function cfmt(z,d){d=d==null?4:d; const re=fmt(z[0],d), im=fmt(Math.abs(z[1]),d); return re+(z[1]<0&&parseFloat(im)!==0?' − ':' + ')+im+'i';}
function sci(x){ if(x===0) return '0'; const e=Math.floor(Math.log10(Math.abs(x))); if(e>=-3&&e<4) return fmt(x,Math.max(0,3-e)); const m=x/Math.pow(10,e); return m.toFixed(3).replace('-','−')+'×10^'+String(e).replace('-','−');}
function logicalXY(c,W,H,e){const r=c.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function hsl2rgb(h,s,l){ // h in [0,1)
  const q=l<0.5?l*(1+s):l+s-l*s, p=2*l-q;
  const f=t=>{t=(t%1+1)%1; if(t<1/6) return p+(q-p)*6*t; if(t<1/2) return q; if(t<2/3) return p+(q-p)*(2/3-t)*6; return p;};
  return [255*f(h+1/3),255*f(h),255*f(h-1/3)];
}

// ---------- 1. Corrected partial sums ----------
GRHW.register('ch10-em',(root,H)=>{
  const W=720,Ht=380,{c,ctx}=H.canvas(root,W,Ht);
  let sg=0.5,t=14.13,N=200;
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  function panel(x0,y0,w,h,pts,extra,title,lineCol,zeta){
    // auto-frame: include pts and zeta
    let xs=pts.map(p=>p[0]).concat([zeta[0]]), ys=pts.map(p=>p[1]).concat([zeta[1]]);
    let xmin=Math.min(...xs),xmax=Math.max(...xs),ymin=Math.min(...ys),ymax=Math.max(...ys);
    let span=Math.max(xmax-xmin,ymax-ymin,1e-3)*1.15, cx=(xmin+xmax)/2, cy=(ymin+ymax)/2;
    const sc=Math.min(w,h-24)/span, X=v=>x0+w/2+(v-cx)*sc, Y=v=>y0+24+(h-24)/2-(v-cy)*sc;
    ctx.save(); ctx.beginPath(); ctx.rect(x0,y0,w,h); ctx.clip();
    ctx.fillStyle='#fafafa'; ctx.fillRect(x0,y0,w,h);
    ctx.strokeStyle='#ccc'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x0,Y(0)); ctx.lineTo(x0+w,Y(0)); ctx.moveTo(X(0),y0); ctx.lineTo(X(0),y0+h); ctx.stroke();
    if(extra){ ctx.strokeStyle='#c8c8c8'; ctx.lineWidth=1; ctx.beginPath(); extra.forEach((p,i)=>{i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1]));}); ctx.stroke(); }
    ctx.strokeStyle=lineCol; ctx.lineWidth=1.4; ctx.beginPath(); pts.forEach((p,i)=>{i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1]));}); ctx.stroke();
    const L=pts[pts.length-1]; ctx.fillStyle=lineCol; ctx.beginPath(); ctx.arc(X(L[0]),Y(L[1]),3.5,0,7); ctx.fill();
    ctx.strokeStyle=ACC2; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(X(zeta[0]),Y(zeta[1]),6,0,7); ctx.stroke();
    ctx.fillStyle=ACC; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('ζ(s)',X(zeta[0])+8,Y(zeta[1])-8);
    ctx.restore();
    ctx.strokeStyle='#ddd'; ctx.strokeRect(x0+.5,y0+.5,w-1,h-1);
    ctx.fillStyle=INK; ctx.font='13px sans-serif'; ctx.textAlign='center'; ctx.fillText(title,x0+w/2,y0+17);
    // scale bar
    const len=Math.pow(10,Math.floor(Math.log10(span/3))); ctx.strokeStyle=INK; ctx.lineWidth=1.5; ctx.beginPath(); ctx.moveTo(x0+12,y0+h-12); ctx.lineTo(x0+12+len*sc,y0+h-12); ctx.stroke();
    ctx.font='11px sans-serif'; ctx.textAlign='left'; ctx.fillText(String(len),x0+16+len*sc,y0+h-8);
  }
  function draw(){
    ctx.clearRect(0,0,W,Ht);
    const s=[sg,t], oneMs=[1-sg,-t];
    if(Math.hypot(oneMs[0],oneMs[1])<1e-6){ out.textContent='s = 1 is a pole; please move the slider.'; return; }
    const S=[],Cc=[]; let acc=[0,0];
    for(let n=1;n<=N;n++){ acc=C.add(acc,C.rpow(n,[-sg,-t])); S.push(acc.slice());
      Cc.push(C.sub(acc,C.div(C.rpow(n,oneMs),oneMs))); }
    const z=zetaC(s);
    const k0=Math.max(1,Math.floor(N/10));
    panel(0,0,355,Ht,S,null,'partial sum Sₙ = 1⁻ˢ + 2⁻ˢ + … + n⁻ˢ','#6b7280',z);
    panel(365,0,355,Ht,Cc.slice(k0-1),null,'corrected Sₙ − n¹⁻ˢ/(1−s) (drawn for n ≥ '+k0+')',BLUE,z);
    const SN=S[N-1], CN=Cc[N-1], err=C.abs(C.sub(CN,z)), bound=Math.hypot(sg,t)/sg*Math.pow(N,-sg);
    out.innerHTML=`s = ${fmt(sg,2)} + ${fmt(t,2)}i, N = ${N}<br>`+
      `S<sub>N</sub> = ${cfmt(SN,4)} (|S<sub>N</sub>| = ${fmt(C.abs(SN),3)})  corrected = <b style="color:${BLUE}">${cfmt(CN,5)}</b><br>`+
      `analytic continuation ζ(s) = <b style="color:${ACC}">${cfmt(z,5)}</b>  error |E<sub>N</sub>| = ${sci(err)}; `+
      `upper bound |s|N<sup>−σ</sup>/σ = ${sci(bound)}; ½N<sup>−σ</sup> = ${sci(0.5*Math.pow(N,-sg))}`+
      (sg>1?'':'<br><span style="color:#666">σ ≤ 1: the partial sums on the left do not converge (they spiral outward or circle), yet the corrected partial sums on the right converge to ζ(s).</span>');
  }
  H.slider(root,'σ',0.1,1.6,0.05,sg,v=>{sg=v;draw();});
  H.slider(root,'t',0,40,0.01,t,v=>{t=v;draw();});
  H.slider(root,'N',5,800,1,N,v=>{N=v;draw();});
  draw();
});

// ---------- 2. The Γ function ----------
GRHW.register('ch10-gamma',(root,H)=>{
  const W=720,H1=300,H2=250;
  const A=H.canvas(root,W,H1);
  let x=0.5, sg=0.5;
  const out1=H.el(root,'div','out');
  const sx=H.slider(root,'x',-4.9,4,0.01,x,v=>{x=v;draw1();});
  const B=H.canvas(root,W,H2);
  const out2=H.el(root,'div','out');
  H.slider(root,'σ',-3,4,0.05,sg,v=>{sg=v;draw2();});
  function gR(v){ return gammaC([v,0])[0]; }
  function draw1(){
    const ctx=A.ctx; ctx.clearRect(0,0,W,H1);
    const xa=-5,xb=5,ya=-8,yb=8, X=v=>30+(v-xa)/(xb-xa)*(W-40), Y=v=>10+(yb-v)/(yb-ya)*(H1-30);
    ctx.strokeStyle='#bbb'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(X(xa),Y(0)); ctx.lineTo(X(xb),Y(0)); ctx.moveTo(X(0),Y(ya)); ctx.lineTo(X(0),Y(yb)); ctx.stroke();
    ctx.fillStyle='#666'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    for(let k=-5;k<=5;k++) if(k) ctx.fillText(String(k).replace('-','−'),X(k),Y(0)+14);
    ctx.textAlign='right'; for(let k=-8;k<=8;k+=2) if(k) ctx.fillText(String(k).replace('-','−'),X(0)-4,Y(k)+4);
    ctx.setLineDash([3,3]); ctx.strokeStyle='#e66'; for(let k=0;k>=-5;k--){ctx.beginPath();ctx.moveTo(X(k),Y(ya));ctx.lineTo(X(k),Y(yb));ctx.stroke();} ctx.setLineDash([]);
    ctx.strokeStyle=BLUE; ctx.lineWidth=2;
    const segs=[[0.002,5]]; for(let k=0;k<5;k++) segs.push([-k-1+0.002,-k-0.002]);
    for(const [a,b] of segs){ ctx.beginPath(); let pen=false;
      for(let i=0;i<=600;i++){ const v=a+(b-a)*i/600, y=gR(v);
        if(!isFinite(y)||y>yb+2||y<ya-2){pen=false;continue;}
        if(pen) ctx.lineTo(X(v),Y(y)); else {ctx.moveTo(X(v),Y(y)); pen=true;} }
      ctx.stroke(); }
    // current point and x+1
    const g0=gR(x), g1=gR(x+1);
    const pt=(v,y,col,lab)=>{ if(!isFinite(y)||Math.abs(y)>yb) return; ctx.fillStyle=col; ctx.beginPath(); ctx.arc(X(v),Y(y),5,0,7); ctx.fill(); ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText(lab,X(v)+7,Y(y)-7); };
    pt(x,g0,ACC2,'Γ(x)'); pt(x+1,g1,GREEN,'Γ(x+1)');
    const near=Math.abs(x-Math.round(x))<0.006&&Math.round(x)<=0;
    out1.innerHTML= near?`x is close to the pole ${Math.round(x)}: Γ has simple poles at 0, −1, −2, … with residue (−1)ⁿ/n!`:
      `Γ(${fmt(x,2)}) = <b style="color:${ACC2}">${fmt(g0,4)}</b>, Γ(${fmt(x+1,2)}) = <b style="color:${GREEN}">${fmt(g1,4)}</b> = ${fmt(x,2)} × ${fmt(g0,4)} (recursion Γ(x+1) = xΓ(x))`;
  }
  function draw2(){
    const ctx=B.ctx; ctx.clearRect(0,0,W,H2);
    const ta=0,tb=30, vals=[], st=[];
    for(let i=0;i<=300;i++){ const tt=ta+(tb-ta)*i/300; const g=C.abs(gammaC([sg,tt])); vals.push([tt,Math.log10(g)]);
      if(tt>0.3) st.push([tt,Math.log10(Math.sqrt(2*Math.PI))+(sg-0.5)*Math.log10(tt)-Math.PI*tt/2*Math.LOG10E]); }
    let fin=vals.filter(p=>isFinite(p[1])).map(p=>p[1]);
    let ymax=Math.min(Math.max(...fin),8), ymin=Math.min(...fin); ymax=Math.ceil(ymax+0.5); ymin=Math.floor(ymin-0.5);
    const X=v=>50+(v-ta)/(tb-ta)*(W-65), Y=v=>12+(ymax-v)/(ymax-ymin)*(H2-40);
    ctx.strokeStyle='#eee'; ctx.fillStyle='#666'; ctx.font='11px sans-serif'; ctx.textAlign='right';
    const stepY=Math.max(1,Math.ceil((ymax-ymin)/8));
    for(let k=Math.ceil(ymin);k<=ymax;k+=stepY){ ctx.beginPath(); ctx.moveTo(X(ta),Y(k)); ctx.lineTo(X(tb),Y(k)); ctx.stroke(); ctx.fillText('10^'+String(k).replace('-','−'),X(ta)-4,Y(k)+4); }
    ctx.textAlign='center'; for(let k=0;k<=30;k+=5){ ctx.fillText(k,X(k),H2-12); }
    ctx.fillText('t',X(tb)-4,H2-24);
    ctx.save(); ctx.beginPath(); ctx.rect(X(ta),Y(ymax),X(tb)-X(ta),Y(ymin)-Y(ymax)); ctx.clip();
    ctx.strokeStyle=BLUE; ctx.lineWidth=2.2; ctx.beginPath(); let pen=false;
    for(const [tt,v] of vals){ if(!isFinite(v)){pen=false;continue;} pen?ctx.lineTo(X(tt),Y(v)):ctx.moveTo(X(tt),Y(v)); pen=true;} ctx.stroke();
    ctx.strokeStyle=ACC2; ctx.setLineDash([6,4]); ctx.lineWidth=1.8; ctx.beginPath(); st.forEach((p,i)=>i?ctx.lineTo(X(p[0]),Y(p[1])):ctx.moveTo(X(p[0]),Y(p[1]))); ctx.stroke(); ctx.setLineDash([]);
    ctx.restore();
    ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.fillStyle=BLUE; ctx.fillText('|Γ(σ+it)| (log scale)',W-20,24); ctx.fillStyle=ACC2; ctx.fillText('Stirling: √(2π)·t^(σ−1/2)·e^(−πt/2)',W-20,40);
    const g10=C.abs(gammaC([sg,10])), s10=Math.sqrt(2*Math.PI)*Math.pow(10,sg-0.5)*Math.exp(-5*Math.PI);
    out2.innerHTML=`σ = ${fmt(sg,2)}: at t = 10, |Γ| = ${sci(g10)}, Stirling gives ${sci(s10)}, ratio ${fmt(g10/s10,4)}. Each time t increases by 1, |Γ| shrinks by a factor of about e<sup>π/2</sup> ≈ 4.81.`;
  }
  draw1(); draw2();
});

// ---------- 3. The theta transformation formula ----------
GRHW.register('ch10-theta',(root,H)=>{
  const W=720,H1=240,H2=220;
  const A=H.canvas(root,W,H1);
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  let lt=Math.log10(0.5);
  const sl=H.slider(root,'log₁₀ t',-1.3,0.7,0.01,lt,v=>{lt=v;draw();});
  const B=H.canvas(root,W,H2);
  const theta=t=>{ let s=1; for(let n=1;n<60;n++){ const v=Math.exp(-Math.PI*n*n*t); s+=2*v; if(v<1e-17) break;} return s; };
  function stems(ctx,x0,w,fn,col,title,sumLab){
    const xr=6, yb=H1-40, X=v=>x0+w/2+v*(w/2-12)/xr, top=36;
    const vmax=Math.max(fn(0),0.3), Y=v=>yb-v/vmax*(yb-top);
    ctx.strokeStyle='#bbb'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x0+4,yb); ctx.lineTo(x0+w-4,yb); ctx.stroke();
    ctx.strokeStyle=col; ctx.lineWidth=2; ctx.beginPath();
    for(let i=0;i<=400;i++){ const v=-xr+2*xr*i/400; i?ctx.lineTo(X(v),Y(fn(v))):ctx.moveTo(X(v),Y(fn(v))); } ctx.stroke();
    ctx.fillStyle=INK; ctx.strokeStyle=INK; ctx.font='10px sans-serif'; ctx.textAlign='center';
    for(let n=-xr;n<=xr;n++){ const v=fn(n); ctx.lineWidth=1.6; ctx.beginPath(); ctx.moveTo(X(n),yb); ctx.lineTo(X(n),Y(v)); ctx.stroke(); ctx.beginPath(); ctx.arc(X(n),Y(v),2.6,0,7); ctx.fill(); ctx.fillText(String(n).replace('-','−'),X(n),yb+12); }
    ctx.font='13px sans-serif'; ctx.fillStyle=col; ctx.fillText(title,x0+w/2,18);
    ctx.fillStyle=INK; ctx.font='12.5px sans-serif'; ctx.fillText(sumLab,x0+w/2,H1-8);
    ctx.fillStyle='#666'; ctx.font='11px sans-serif'; ctx.textAlign='left'; ctx.fillText('peak '+fn(0).toFixed(3),x0+w/2+8,top+4);
  }
  function draw(){
    const t=Math.pow(10,lt), ctx=A.ctx; ctx.clearRect(0,0,W,H1);
    const th=theta(t), th2=theta(1/t)/Math.sqrt(t);
    stems(ctx,0,355,x=>Math.exp(-Math.PI*t*x*x),BLUE,`f(x) = e^(−π·${fmt(t,3)}·x²)`,`Σ f(n) = θ(t) = ${th.toFixed(8)}`);
    stems(ctx,365,355,x=>Math.exp(-Math.PI*x*x/t)/Math.sqrt(t),ACC2,`f̂(ξ) = e^(−πξ²/${fmt(t,3)}) / √${fmt(t,3)}`,`Σ f̂(n) = θ(1/t)/√t = ${th2.toFixed(8)}`);
    ctx.strokeStyle='#ddd'; ctx.beginPath(); ctx.moveTo(360,10); ctx.lineTo(360,H1-10); ctx.stroke();
    out.innerHTML=`t = ${fmt(t,4)}, 1/t = ${fmt(1/t,4)}. When the left is wide the right is narrow, and vice versa; but the sampled sums on both sides are always equal: θ(t) − θ(1/t)/√t = ${sci(th-th2)} (just rounding error).`+
      `<br>Compared with 1/√t = ${fmt(1/Math.sqrt(t),6)}: θ(t) − 1/√t = ${sci(th-1/Math.sqrt(t))}`;
    // lower plot
    const g=B.ctx; g.clearRect(0,0,W,H2);
    const ta=0,tb=3,ya=0,yb=4.2, X=v=>45+(v-ta)/(tb-ta)*(W-60), Y=v=>10+(yb-v)/(yb-ya)*(H2-36);
    g.strokeStyle='#bbb'; g.lineWidth=1; g.beginPath(); g.moveTo(X(0),Y(0)); g.lineTo(X(tb),Y(0)); g.moveTo(X(0),Y(0)); g.lineTo(X(0),Y(yb)); g.stroke();
    g.fillStyle='#666'; g.font='11px sans-serif'; g.textAlign='center'; for(let k=0;k<=3;k++) g.fillText(k,X(k),Y(0)+14); g.fillText('t',X(tb)-6,Y(0)-6);
    g.textAlign='right'; for(let k=1;k<=4;k++) g.fillText(k,X(0)-5,Y(k)+4);
    g.setLineDash([4,4]); g.beginPath(); g.moveTo(X(0),Y(1)); g.lineTo(X(tb),Y(1)); g.stroke(); g.setLineDash([]);
    g.strokeStyle=ACC2; g.setLineDash([6,4]); g.lineWidth=1.6; g.beginPath(); let first=true;
    for(let i=0;i<=400;i++){ const v=0.055+(tb-0.055)*i/400, y=1/Math.sqrt(v); if(y>yb) continue; first?g.moveTo(X(v),Y(y)):g.lineTo(X(v),Y(y)); first=false; } g.stroke(); g.setLineDash([]);
    g.strokeStyle=BLUE; g.lineWidth=2.2; g.beginPath(); first=true;
    for(let i=0;i<=400;i++){ const v=0.055+(tb-0.055)*i/400, y=theta(v); if(y>yb) continue; first?g.moveTo(X(v),Y(y)):g.lineTo(X(v),Y(y)); first=false; } g.stroke();
    g.fillStyle=GREEN; for(let i=1;i<=30;i++){ const v=0.1*i, y=theta(1/v)/Math.sqrt(v); if(y>yb) continue; g.beginPath(); g.arc(X(v),Y(y),2.4,0,7); g.fill(); }
    for(const [v,col] of [[t,BLUE],[1/t,'#777']]){ if(v>tb) continue; const y=theta(v); if(y>yb) continue; g.fillStyle=col; g.beginPath(); g.arc(X(v),Y(y),5,0,7); g.fill(); }
    g.font='12px sans-serif'; g.textAlign='right';
    g.fillStyle=BLUE; g.fillText('θ(t)',W-20,24); g.fillStyle=GREEN; g.fillText('● θ(1/t)/√t (samples, coincide with θ(t))',W-20,40); g.fillStyle=ACC2; g.fillText('1/√t (dashed)',W-20,56);
    g.fillStyle='#555'; g.textAlign='left'; g.fillText('large dots: current t (blue) and 1/t (grey)',X(0.9),Y(3.2));
  }
  draw();
});

// ---------- 4. Domain colouring of ζ and the functional equation ----------
GRHW.register('ch10-zeta',(root,H)=>{
  const W=720,Ht=440,{c,ctx}=H.canvas(root,W,Ht); c.style.cursor='crosshair'; c.style.touchAction='none';
  const sa=-6,sb=6,ta=-34,tb=34, L=36,R=8,T=8,B=24, PW=W-L-R, PH=Ht-T-B;
  const X=v=>L+(v-sa)/(sb-sa)*PW, Y=v=>T+(tb-v)/(tb-ta)*PH, S=x=>sa+(x-L)/PW*(sb-sa), Tt=y=>tb-(y-T)/PH*(tb-ta);
  let mode=2, sel=[0.5,14.1347], job=0;
  const ctl=H.el(root,'div','ctl');
  const names=['(1) series only (σ > 1)','(2) add η (σ > 0)','(3) whole plane (functional equation)'], btns=[];
  names.forEach((nm,i)=>{const b=document.createElement('button'); b.textContent=nm; b.style.marginRight='6px'; b.onclick=()=>{mode=i;render();}; ctl.appendChild(b); btns.push(b);});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  const hint=H.el(root,'div',null,'Click or drag anywhere in the image to choose s; the orange cross is s and the green cross is 1 − s. The σ and t directions use different scales (horizontally stretched).'); hint.style.fontSize='.85em'; hint.style.color='#666';
  const img=document.createElement('canvas'); let IW=0,IH=0, buf=null;
  function color(z){
    const a=Math.atan2(z[1],z[0]), m=Math.hypot(z[0],z[1]);
    if(!isFinite(m)) return [255,255,255];
    const h=(a/(2*Math.PI)+1)%1, lg=Math.log2(m)||0, band=lg-Math.floor(lg);
    let l=0.5+0.4*Math.tanh(Math.log(m)/2.5); l*=0.93+0.07*band;
    return hsl2rgb(h,0.9,Math.max(0.04,Math.min(0.93,l)));
  }
  function valid(s){ return mode===2 || (mode===1? s>0 : s>1); }
  function fillPass(step,rowFrom,rowTo){
    for(let py=rowFrom;py<rowTo;py+=step) for(let px=0;px<PW;px+=step){
      const s=S(L+px+step/2), t=Tt(T+py+step/2); let col;
      if(!valid(s)) col=[236,236,236];
      else { let z; if(Math.abs(s-1)<1e-9&&Math.abs(t)<1e-9) z=[Infinity,0]; else z=(mode===1&&s<0.5)?zetaEta([s,t]):zetaC([s,t]); col=color(z); }
      for(let dy=0;dy<step&&py+dy<PH;dy++) for(let dx=0;dx<step&&px+dx<PW;dx++){ const k=4*((py+dy)*PW+px+dx); buf.data[k]=col[0];buf.data[k+1]=col[1];buf.data[k+2]=col[2];buf.data[k+3]=255; }
    }
  }
  function render(){
    btns.forEach((b,i)=>{b.style.fontWeight=i===mode?'bold':'normal'; b.style.borderColor=i===mode?ACC:'';});
    if(!buf){ IW=PW; IH=PH; img.width=IW; img.height=IH; buf=img.getContext('2d').createImageData(IW,IH); }
    const my=++job;
    fillPass(6,0,PH); img.getContext('2d').putImageData(buf,0,0); paint();
    let row=0; const chunk=24;
    function more(){ if(my!==job) return; fillPass(2,row,Math.min(PH,row+chunk)); row+=chunk; img.getContext('2d').putImageData(buf,0,0); paint(); if(row<PH) setTimeout(more,0); }
    setTimeout(more,0);
  }
  function cross(s,t,col){ const x=X(s),y=Y(t); ctx.strokeStyle='#fff'; ctx.lineWidth=4; ctx.beginPath(); ctx.moveTo(x-8,y); ctx.lineTo(x+8,y); ctx.moveTo(x,y-8); ctx.lineTo(x,y+8); ctx.stroke(); ctx.strokeStyle=col; ctx.lineWidth=2; ctx.stroke(); }
  function paint(){
    ctx.clearRect(0,0,W,Ht); ctx.imageSmoothingEnabled=false; ctx.drawImage(img,L,T,PW,PH);
    ctx.strokeStyle='rgba(0,0,0,0.45)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(L,Y(0)); ctx.lineTo(L+PW,Y(0)); ctx.moveTo(X(0),T); ctx.lineTo(X(0),T+PH); ctx.stroke();
    ctx.setLineDash([5,4]); ctx.strokeStyle='rgba(255,255,255,0.8)'; ctx.beginPath(); ctx.moveTo(X(0.5),T); ctx.lineTo(X(0.5),T+PH); ctx.stroke();
    ctx.strokeStyle='rgba(0,0,0,0.5)'; ctx.beginPath(); ctx.moveTo(X(1),T); ctx.lineTo(X(1),T+PH); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle='#444'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    for(let k=-6;k<=6;k+=1) if(k!==6) ctx.fillText(String(k).replace('-','−'),X(k),Ht-8);
    ctx.fillText('σ',X(5.85),Ht-8);
    ctx.textAlign='right'; for(let k=-30;k<=30;k+=10) ctx.fillText(String(k).replace('-','−'),L-4,Y(k)+4);
    if(mode<2){ ctx.fillStyle='#777'; ctx.font='13px sans-serif'; ctx.textAlign='center';
      const xr=mode===1?X(0):X(1); ctx.fillText(mode===1?'η diverges here':'the series diverges here',(L+xr)/2,Y(20)); ctx.fillText('(ζ not yet defined)',(L+xr)/2,Y(20)+18); }
    if(mode===2){ ctx.fillStyle='rgba(255,255,255,0.9)'; ctx.font='11px sans-serif'; ctx.textAlign='left'; ctx.fillText('← functional equation',X(0.5)-70,T+14); ctx.fillText('η →',X(0.5)+5,T+14); }
    cross(sel[0],sel[1],ACC2); if(mode===2) cross(1-sel[0],-sel[1],GREEN);
    info();
  }
  function info(){
    const s=sel; let h=`s = ${fmt(s[0],3)} + ${fmt(s[1],3)}i<br>`;
    if(!valid(s[0])){ out.innerHTML=h+'This s is not yet defined in the current mode. Try another mode.'; return; }
    if(Math.hypot(s[0]-1,s[1])<1e-6){ out.innerHTML=h+'s = 1 is a pole.'; return; }
    const parts=[];
    if(s[0]>1){ let a=[0,0]; for(let n=1;n<=4000;n++) a=C.add(a,C.rpow(n,[-s[0],-s[1]])); parts.push(`first 4000 terms of the series: ${cfmt(a,6)}`); }
    if(s[0]>0) parts.push(`η(s)/(1−2<sup>1−s</sup>): <b>${cfmt(zetaEta(s),6)}</b>`);
    if(mode===2 && s[0]<1){ const ph=chiFE(s), z1=zetaEta([1-s[0],-s[1]]); parts.push(`functional equation Φ(s)·ζ(1−s): <b>${cfmt(C.mul(ph,z1),6)}</b>, where ζ(1−s) = ${cfmt(z1,5)}, |Φ(s)| = ${fmt(C.abs(ph),5)}`); }
    else if(mode===2 && s[0]<=0){}
    out.innerHTML=h+parts.join('<br>')+(mode===2&&s[0]>0&&s[0]<1?'<br><span style="color:#2f8f46">For 0 &lt; σ &lt; 1 two completely different methods both apply, and they give the same number: this is the uniqueness of continuation.</span>':'');
  }
  let drag=false;
  function pick(e){ const [x,y]=logicalXY(c,W,Ht,e); let s=S(x),t=Tt(y); s=Math.max(sa,Math.min(sb,s)); t=Math.max(ta,Math.min(tb,t)); sel=[Math.round(s*100)/100,Math.round(t*100)/100]; paint(); }
  c.addEventListener('pointerdown',e=>{drag=true; c.setPointerCapture(e.pointerId); pick(e);});
  c.addEventListener('pointermove',e=>{ if(drag) pick(e); });
  c.addEventListener('pointerup',()=>{drag=false;}); c.addEventListener('pointercancel',()=>{drag=false;});
  render();
});
})();
