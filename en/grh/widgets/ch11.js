// Chapter 11 demos: rebuilding ψ(x) from the explicit formula, the scale of the error, Mertens' 3–4–1 trick
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa0a6';
// imaginary parts of the first 100 nontrivial zeros of ζ (computed with mpmath.zetazero, 11 decimals)
const GAMMA=[
14.13472514173,21.02203963877,25.01085758015,30.42487612586,32.93506158774,37.58617815883,40.91871901215,43.32707328091,
48.00515088117,49.77383247767,52.97032147771,56.44624769706,59.3470440026,60.83177852461,65.11254404808,67.07981052949,
69.54640171117,72.06715767448,75.70469069908,77.14484006887,79.33737502025,82.91038085409,84.73549298052,87.42527461313,
88.80911120763,92.49189927056,94.65134404052,95.87063422825,98.83119421819,101.3178510057,103.7255380405,105.4466230523,
107.1686111843,111.0295355432,111.874659177,114.3202209155,116.2266803209,118.790782866,121.3701250024,122.9468292936,
124.2568185543,127.5166838796,129.5787042,131.0876885309,133.497737203,134.7565097534,138.1160420545,139.7362089521,
141.123707404,143.1118458076,146.0009824868,147.4227653426,150.0535204208,150.9252576122,153.0246938112,156.1129092942,
157.5975918176,158.8499881714,161.1889641376,163.0307096872,165.5370691879,167.1844399782,169.0945154156,169.9119764794,
173.4115365196,174.7541915234,176.4414342977,178.3774077761,179.9164840203,182.2070784844,184.8744678484,185.5987836777,
187.2289225835,189.416158656,192.0266563607,193.0797266038,195.2653966795,196.876481841,198.0153096763,201.2647519437,
202.4935945141,204.1896718031,205.3946972022,207.9062588878,209.5765097169,211.6908625954,213.3479193597,214.5470447835,
216.1695385083,219.067596349,220.7149188393,221.4307055547,224.0070002546,224.9833246696,227.4214442797,229.3374133055,
231.2501887005,231.9872352532,233.6934041789,236.5242296658];
const LN2PI=Math.log(2*Math.PI);
function show(sl){const sp=sl.input.parentNode.nextSibling; if(sp) sp.textContent=String(+sl.input.value); return sl;}
function setOut(sl,txt){const sp=sl.input.parentNode.nextSibling; if(sp) sp.textContent=txt;}
function chk(parent,label,val,on){const l=document.createElement('label');l.style.marginRight='1em';l.style.whiteSpace='nowrap';
  const i=document.createElement('input');i.type='checkbox';i.checked=val;i.addEventListener('change',()=>on(i.checked));
  l.appendChild(i);l.appendChild(document.createTextNode(' '+label));parent.appendChild(l);return i;}
function logicalXY(c,W,H,e){const r=c.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
// sieve out Λ and accumulate ψ(n), n = 0..N
function psiTable(N){
  const lam=new Float64Array(N+1), comp=new Uint8Array(N+1);
  for(let i=2;i<=N;i++){
    if(!comp[i]){ if(i<=N/i) for(let j=i*i;j<=N;j+=i) comp[j]=1;
      const l=Math.log(i); let q=i; while(q<=N){lam[q]=l; if(q>N/i) break; q*=i;} }
  }
  const psi=new Float64Array(N+1); let s=0; for(let n=0;n<=N;n++){s+=lam[n]; psi[n]=s;}
  return {psi,lam};
}
// contribution of a conjugate pair β ± iγ: x^ρ/ρ + x^ρ̄/ρ̄ = 2 Re(x^ρ/ρ)
function pairTerm(x,beta,g){
  const lx=Math.log(x), m=Math.exp(beta*lx), a=g*lx;
  const re=m*Math.cos(a), im=m*Math.sin(a), d=beta*beta+g*g;
  return 2*(re*beta+im*g)/d;
}
function niceStep(range,n){const raw=range/n, p=Math.pow(10,Math.floor(Math.log10(raw))), f=raw/p; return (f<1.5?1:f<3.5?2:f<7.5?5:10)*p;}

// ---------- 1. Rebuilding via the explicit formula ----------
GRHW.register('ch11-explicit',(root,H)=>{
  const W=720,Ht=400,{c,ctx}=H.canvas(root,W,Ht);
  const T=psiTable(400);
  const XMAX=[20,30,50,100,200,400];
  let K=10, xi=2, showMain=true, hover=null;
  const L=52,R=W-14,TOP=16,BOT=Ht-34;
  const sK=H.slider(root,'Zero pairs K =',0,100,1,K,v=>{K=v;setOut(sK,v+' (highest γ ≈ '+(v?GAMMA[v-1].toFixed(2):'—')+')');draw();});
  const sX=H.slider(root,'Range x ≤',0,XMAX.length-1,1,xi,v=>{xi=v;setOut(sX,String(XMAX[v]));draw();});
  const row=H.el(root,'div','ctl'); chk(row,'show main term x',true,v=>{showMain=v;draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  function approx(x){
    let s=x-LN2PI-0.5*Math.log(1-1/(x*x));
    for(let k=0;k<K;k++) s-=pairTerm(x,0.5,GAMMA[k]);
    return s;
  }
  c.addEventListener('mousemove',e=>{const [px]=logicalXY(c,W,Ht,e); hover=px; draw();});
  c.addEventListener('mouseleave',()=>{hover=null;draw();});
  function draw(){
    const xm=XMAX[xi], x0=1.5;
    const ymax=xm*1.08, ymin=-0.06*xm;
    const X=x=>L+(x-x0)/(xm-x0)*(R-L), Y=y=>BOT-(y-ymin)/(ymax-ymin)*(BOT-TOP);
    ctx.clearRect(0,0,W,Ht);
    ctx.font='11px sans-serif'; ctx.fillStyle='#555'; ctx.strokeStyle='#eee'; ctx.lineWidth=1;
    const st=niceStep(xm,6);
    ctx.textAlign='right';
    for(let v=0;v<=ymax;v+=st){ctx.beginPath();ctx.moveTo(L,Y(v));ctx.lineTo(R,Y(v));ctx.stroke();ctx.fillText(String(v),L-5,Y(v)+4);}
    ctx.textAlign='center';
    for(let v=st;v<=xm;v+=st){ctx.fillText(String(v),X(v),BOT+15);}
    ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(L,Y(0)); ctx.lineTo(R,Y(0)); ctx.moveTo(L,TOP); ctx.lineTo(L,BOT); ctx.stroke();
    ctx.fillText('x',R-4,BOT+28);
    if(showMain){ctx.strokeStyle='#bbb';ctx.setLineDash([3,4]);ctx.beginPath();ctx.moveTo(X(x0),Y(x0));ctx.lineTo(X(xm),Y(xm));ctx.stroke();ctx.setLineDash([]);}
    // true staircase
    ctx.strokeStyle=INK; ctx.lineWidth=2.2; ctx.beginPath(); ctx.moveTo(X(x0),Y(0));
    for(let n=2;n<=xm;n++){ctx.lineTo(X(n),Y(T.psi[n-1])); ctx.lineTo(X(n),Y(T.psi[n]));}
    ctx.lineTo(X(xm),Y(T.psi[xm])); ctx.stroke();
    // approximation
    const NP=Math.min(1600,Math.max(700,xm*8)); let err=0,cnt=0;
    ctx.strokeStyle=ACC2; ctx.lineWidth=1.6; ctx.beginPath();
    for(let i=0;i<=NP;i++){
      const x=x0+0.001+(xm-x0-0.001)*i/NP, y=approx(x);
      if(i===0) ctx.moveTo(X(x),Y(y)); else ctx.lineTo(X(x),Y(y));
      const fx=Math.floor(x); if(Math.abs(x-fx)>0.05){err+=Math.abs(y-T.psi[fx]);cnt++;}
    }
    ctx.stroke();
    // legend
    ctx.textAlign='left'; ctx.font='12px sans-serif';
    ctx.fillStyle=INK; ctx.fillRect(L+14,TOP+8,26,2.4); ctx.fillText('ψ(x) true staircase',L+46,TOP+13);
    ctx.fillStyle=ACC2; ctx.fillRect(L+14,TOP+28,26,2); ctx.fillText('x − Σ(first K pairs) x^ρ/ρ − ln 2π − ½ln(1 − x⁻²)',L+46,TOP+33);
    let info='K = '+K+' zero pairs: away from the jumps, the mean difference between the approximation and ψ(x) is '+(err/cnt).toFixed(3)+'.';
    if(hover!=null && hover>=L && hover<=R){
      const x=x0+(hover-L)/(R-L)*(xm-x0), y=approx(x), p=T.psi[Math.floor(x)];
      ctx.strokeStyle='#999'; ctx.setLineDash([2,3]); ctx.beginPath(); ctx.moveTo(hover,TOP); ctx.lineTo(hover,BOT); ctx.stroke(); ctx.setLineDash([]);
      ctx.fillStyle=ACC2; ctx.beginPath(); ctx.arc(hover,Y(y),3.5,0,7); ctx.fill();
      info+='  x = '+x.toFixed(2)+': ψ(x) = '+p.toFixed(3)+', approximation = '+y.toFixed(3);
    } else info+='  (Hover over the plot to read values.)';
    out.textContent=info;
  }
  sK.fire(); sX.fire();
});

// ---------- 2. The scale of the error ----------
GRHW.register('ch11-error',(root,H)=>{
  const W=720,Ht=400,{c,ctx}=H.canvas(root,W,Ht);
  const NMAX=1000000; const {psi}=psiTable(NMAX);
  let lxmax=6, norm=true, envA=true, envB=true, envC=false, beta=0.5;
  const g1=GAMMA[0];
  const L=62,R=W-14,TOP=14,BOT=Ht-36;
  const sX=H.slider(root,'Upper limit of x: 10^',2,6,0.1,lxmax,v=>{lxmax=v;setOut(sX,v.toFixed(1)+' (≈ '+Math.round(Math.pow(10,v)).toLocaleString()+')');draw();});
  const sB=H.slider(root,'Real part of the first zero pair β =',0.5,0.95,0.01,beta,v=>{beta=v;setOut(sB,v.toFixed(2)+(v===0.5?' (the real case)':' (hypothetical bad zero)'));draw();});
  const row=H.el(root,'div','ctl');
  chk(row,'divide y-axis by √x',true,v=>{norm=v;draw();});
  chk(row,'±√x',true,v=>{envA=v;draw();});
  chk(row,'±√x·ln²x/(8π)',true,v=>{envB=v;draw();});
  chk(row,'±√x·ln²x',false,v=>{envC=v;draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  function corr(x){ return beta===0.5?0:(pairTerm(x,0.5,g1)-pairTerm(x,beta,g1)); }
  function f(x){ const n=Math.floor(x); return psi[n]-x+corr(x); }
  function draw(){
    const lx0=1, xmax=Math.pow(10,lxmax), cols=Math.round(R-L);
    const X=lx=>L+(lx-lx0)/(lxmax-lx0)*(R-L);
    const lo=new Float64Array(cols), hi=new Float64Array(cols);
    let worst=0, worstX=0;
    for(let i=0;i<cols;i++){
      const a=Math.pow(10,lx0+(lxmax-lx0)*i/cols), b=Math.pow(10,lx0+(lxmax-lx0)*(i+1)/cols);
      let mn=Infinity,mx=-Infinity;
      const push=(x,v)=>{const y=norm?v/Math.sqrt(x):v; if(y<mn)mn=y; if(y>mx)mx=y;
        const r=Math.abs(v)/Math.sqrt(x); if(x>=100&&r>worst){worst=r;worstX=x;}};
      push(a,f(a)); push(b-1e-9,f(b-1e-9));
      for(let n=Math.floor(a)+1;n<b;n++){ push(n,psi[n]-n+corr(n)); push(n-1e-9,psi[n-1]-n+corr(n)); }
      lo[i]=mn; hi[i]=mx;
    }
    const env=x=>{let e=[]; const s=Math.sqrt(x), l2=Math.log(x)**2;
      if(envA) e.push(['a',s]); if(envB) e.push(['b',s*l2/(8*Math.PI)]); if(envC) e.push(['c',s*l2]); return e;};
    let ymax=0; for(let i=0;i<cols;i++) ymax=Math.max(ymax,Math.abs(lo[i]),Math.abs(hi[i]));
    for(const [k,v] of env(xmax)) ymax=Math.max(ymax,norm?v/Math.sqrt(xmax):v);
    ymax*=1.08; if(!(ymax>0)) ymax=1;
    const Y=y=>(TOP+BOT)/2-y/ymax*(BOT-TOP)/2;
    ctx.clearRect(0,0,W,Ht);
    ctx.font='11px sans-serif'; ctx.fillStyle='#555'; ctx.strokeStyle='#eee'; ctx.lineWidth=1;
    const st=niceStep(ymax,3); ctx.textAlign='right';
    for(let v=-Math.floor(ymax/st)*st;v<=ymax;v+=st){ctx.beginPath();ctx.moveTo(L,Y(v));ctx.lineTo(R,Y(v));ctx.stroke();
      const t=Math.abs(v)>=1e4?v.toExponential(0):(+v.toPrecision(3)).toString(); ctx.fillText(t.replace('-','−'),L-5,Y(v)+4);}
    ctx.textAlign='center';
    for(let k=1;k<=Math.floor(lxmax);k++){ctx.fillText('10'+'⁰¹²³⁴⁵⁶'[k],X(k),BOT+15);}
    ctx.fillText('x (log scale)',(L+R)/2,BOT+30);
    ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(L,Y(0)); ctx.lineTo(R,Y(0)); ctx.moveTo(L,TOP); ctx.lineTo(L,BOT); ctx.stroke();
    // envelopes
    const col={a:BLUE,b:ACC2,c:GREEN};
    for(const key of ['a','b','c']){
      if(!({a:envA,b:envB,c:envC})[key]) continue;
      for(const sg of [1,-1]){ ctx.strokeStyle=col[key]; ctx.lineWidth=1.4; ctx.setLineDash(key==='a'?[5,4]:[]); ctx.beginPath();
        for(let i=0;i<=cols;i++){const lx=lx0+(lxmax-lx0)*i/cols, x=Math.pow(10,lx); const e=env(x).find(z=>z[0]===key)[1]; const y=sg*(norm?e/Math.sqrt(x):e);
          const py=Math.max(TOP,Math.min(BOT,Y(y))); if(i===0)ctx.moveTo(L+i,py); else ctx.lineTo(L+i,py);} ctx.stroke(); }
    }
    ctx.setLineDash([]);
    // data
    ctx.fillStyle='rgba(31,35,40,0.75)';
    for(let i=0;i<cols;i++){const y1=Y(hi[i]), y2=Y(lo[i]); ctx.fillRect(L+i,y1,1,Math.max(1,y2-y1));}
    // legend
    ctx.font='12px sans-serif'; ctx.textAlign='left'; let ly=TOP+14;
    ctx.fillStyle=INK; ctx.fillText(norm?'(ψ(x) − x)/√x':'ψ(x) − x',L+10,ly); ly+=16;
    if(envA){ctx.fillStyle=BLUE;ctx.fillText('±√x',L+10,ly);ly+=16;}
    if(envB){ctx.fillStyle=ACC2;ctx.fillText('±√x·ln²x/(8π) (Schoenfeld bound under RH)',L+10,ly);ly+=16;}
    if(envC){ctx.fillStyle=GREEN;ctx.fillText('±√x·ln²x',L+10,ly);ly+=16;}
    let msg='For 100 ≤ x ≤ '+Math.round(xmax).toLocaleString()+', the maximum of |ψ(x) − x|/√x is about '+worst.toFixed(3)+' (near x ≈ '+Math.round(worstX).toLocaleString()+').';
    if(beta>0.5) msg+='  The first zero pair ½ ± 14.13i has now been replaced by '+beta.toFixed(2)+' ± 14.13i (this is not real!): it contributes a wave of amplitude about 2x^β/|ρ|, which outgrows the √x scale as x increases.';
    out.textContent=msg;
  }
  sX.fire(); setOut(sB,'0.50 (the real case)');
});

// ---------- 3. Mertens' 3–4–1 trick ----------
// complex arithmetic
const cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]], cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const cdiv=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];};
function cpowN(n,s){const l=Math.log(n), m=Math.exp(-s[0]*l), a=-s[1]*l; return [m*Math.cos(a),m*Math.sin(a)];} // n^{-s}
// ζ(s) via Euler–Maclaurin, for Re s > 0 and |Im s| not too large
const B2K=[1/6,-1/30,1/42,-1/30,5/66,-691/2730,7/6];
function zeta(s){
  const N=40; let sum=[0,0];
  for(let n=1;n<N;n++) sum=cadd(sum,cpowN(n,s));
  const Ns=cpowN(N,s);                          // N^{-s}
  sum=cadd(sum,cdiv(cmul(Ns,[N,0]),[s[0]-1,s[1]])); // N^{1-s}/(s-1)
  sum=cadd(sum,[Ns[0]/2,Ns[1]/2]);
  let fact=1, poch=[1,0], Npow=cmul(Ns,[1/N,0]);  // N^{-s-1}
  for(let k=1;k<=B2K.length;k++){
    // poch = s(s+1)...(s+2k-2)
    if(k===1) poch=s.slice(); else { poch=cmul(poch,[s[0]+2*k-3,s[1]]); poch=cmul(poch,[s[0]+2*k-2,s[1]]); }
    fact*= (2*k-1)*(2*k);
    const term=cmul(poch,Npow); sum=cadd(sum,[term[0]*B2K[k-1]/fact,term[1]*B2K[k-1]/fact]);
    Npow=cmul(Npow,[1/(N*N),0]);
  }
  return sum;
}
const cabs=a=>Math.hypot(a[0],a[1]);
GRHW.register('ch11-mertens',(root,H)=>{
  const W=720,Ht=330,{c,ctx}=H.canvas(root,W,Ht);
  let th=2.0, t=5;
  const sT=H.slider(root,'θ =',0,6.28,0.01,th,v=>{th=v;setOut(sT,v.toFixed(2));draw();});
  const sTt=H.slider(root,'t =',0.5,40,0.1,t,v=>{t=v;setOut(sTt,v.toFixed(1));draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  // left: trigonometric polynomial
  function left(){
    const L=40,R=330,TOP=40,BOT=Ht-40, X=a=>L+a/(2*Math.PI)*(R-L), Y=y=>TOP+(8.5-y)/13*(BOT-TOP);
    ctx.font='12px sans-serif'; ctx.fillStyle=INK; ctx.textAlign='left'; ctx.fillText('3 + 4cos θ + cos 2θ = 2(1 + cos θ)²',L,18);
    ctx.strokeStyle='#eee'; ctx.fillStyle='#555'; ctx.font='11px sans-serif'; ctx.textAlign='right';
    for(const v of [-4,0,4,8]){ctx.beginPath();ctx.moveTo(L,Y(v));ctx.lineTo(R,Y(v));ctx.stroke();ctx.fillText(String(v).replace('-','−'),L-4,Y(v)+4);}
    ctx.textAlign='center'; [['0',0],['π',Math.PI],['2π',2*Math.PI]].forEach(([s,a])=>ctx.fillText(s,X(a),BOT+15));
    ctx.strokeStyle=INK; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(L,Y(0)); ctx.lineTo(R,Y(0)); ctx.stroke();
    const curve=(fn,col,w,dash)=>{ctx.strokeStyle=col;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.beginPath();
      for(let i=0;i<=200;i++){const a=2*Math.PI*i/200; const y=fn(a); if(i)ctx.lineTo(X(a),Y(y)); else ctx.moveTo(X(a),Y(y));} ctx.stroke(); ctx.setLineDash([]);};
    curve(a=>4*Math.cos(a),BLUE,1.1,[4,3]); curve(a=>Math.cos(2*a),GREEN,1.1,[4,3]);
    curve(a=>3+4*Math.cos(a)+Math.cos(2*a),ACC,2.4);
    const v=3+4*Math.cos(th)+Math.cos(2*th);
    ctx.strokeStyle='#999'; ctx.setLineDash([2,3]); ctx.beginPath(); ctx.moveTo(X(th),TOP); ctx.lineTo(X(th),BOT); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle=ACC; ctx.beginPath(); ctx.arc(X(th),Y(v),4.5,0,7); ctx.fill();
    // decomposition bars
    const bx=R-70, items=[[3,'#888','3'],[4*Math.cos(th),BLUE,'4cos θ'],[Math.cos(2*th),GREEN,'cos 2θ']];
    return {v,items};
  }
  // right: the product as σ → 1⁺
  function right(){
    const L=420,R=W-12,TOP=64,BOT=Ht-40;
    const lmin=-3,lmax=0; // log10(σ-1)
    const X=l=>L+(l-lmin)/(lmax-lmin)*(R-L);
    const pts=[], hyp=[];
    const z1=zeta([1,t]);
    for(let i=0;i<=120;i++){
      const l=lmin+(lmax-lmin)*i/120, sg=1+Math.pow(10,l);
      const a=zeta([sg,0])[0], b=zeta([sg,t]), d=zeta([sg,2*t]);
      const P=3*Math.log10(a)+4*Math.log10(cabs(b))+Math.log10(cabs(d));
      const bh=[b[0]-z1[0],b[1]-z1[1]]; // hypothetical: replace ζ(σ+it) by ζ(σ+it) − ζ(1+it), which vanishes at σ = 1
      const Ph=3*Math.log10(a)+4*Math.log10(cabs(bh))+Math.log10(cabs(d));
      pts.push([l,P]); hyp.push([l,Ph]);
    }
    let ymin=Math.min(-1,...hyp.map(p=>p[1])), ymax=Math.max(1,...pts.map(p=>p[1]));
    ymin=Math.floor(ymin); ymax=Math.ceil(ymax);
    const Y=y=>BOT-(y-ymin)/(ymax-ymin)*(BOT-TOP);
    ctx.font='12px sans-serif'; ctx.fillStyle=INK; ctx.textAlign='left'; ctx.fillText('log₁₀[ ζ(σ)³ |ζ(σ+it)|⁴ |ζ(σ+2it)| ]',L,18);
    ctx.font='11px sans-serif'; ctx.fillStyle='#555'; ctx.strokeStyle='#eee'; ctx.textAlign='right';
    const st=Math.max(1,Math.ceil((ymax-ymin)/6));
    for(let v=Math.ceil(ymin/st)*st;v<=ymax;v+=st){ctx.beginPath();ctx.moveTo(L,Y(v));ctx.lineTo(R,Y(v));ctx.stroke();ctx.fillText(String(v).replace('-','−'),L-4,Y(v)+4);}
    ctx.textAlign='center'; for(const [l,s] of [[-3,'0.001'],[-2,'0.01'],[-1,'0.1'],[0,'1']]) ctx.fillText(s,X(l),BOT+15);
    ctx.fillText('σ − 1 (log scale; further left is closer to the line Re s = 1)',(L+R)/2,BOT+30);
    ctx.strokeStyle='#c00'; ctx.lineWidth=1.2; ctx.beginPath(); ctx.moveTo(L,Y(0)); ctx.lineTo(R,Y(0)); ctx.stroke();
    ctx.fillStyle='#c00'; ctx.textAlign='left'; ctx.fillText('product = 1',L+4,Y(0)-4);
    const line=(arr,col,dash)=>{ctx.strokeStyle=col;ctx.lineWidth=2;ctx.setLineDash(dash||[]);ctx.beginPath();arr.forEach(([l,y],i)=>{const py=Math.max(TOP,Math.min(BOT,Y(y))); i?ctx.lineTo(X(l),py):ctx.moveTo(X(l),py);});ctx.stroke();ctx.setLineDash([]);};
    line(pts,ACC); line(hyp,BLUE,[5,4]);
    ctx.textAlign='left'; ctx.font='11.5px sans-serif'; ctx.fillStyle=ACC; ctx.fillRect(L,32,22,2.4); ctx.fillText('the real ζ',L+28,37);
    ctx.fillStyle=BLUE; ctx.fillRect(L,48,22,2); ctx.fillText('if ζ(1+it) = 0 (ζ(σ+it) replaced by ζ(σ+it) − ζ(1+it))',L+28,53);
    return {z1,P1:pts[0][1],Ph1:hyp[0][1]};
  }
  function draw(){
    ctx.clearRect(0,0,W,Ht);
    const a=left(), b=right();
    const [i3,i4,i1]=a.items;
    out.innerHTML='';
    out.textContent='θ = '+th.toFixed(2)+': 3 + 4cos θ + cos 2θ = 3 + ('+i4[0].toFixed(3).replace('-','−')+') + ('+i1[0].toFixed(3).replace('-','−')+') = '+a.v.toFixed(3)+' = 2(1 + cos θ)² ≥ 0.'
      +'  t = '+t.toFixed(1)+': |ζ(1+it)| ≈ '+cabs(b.z1).toFixed(4)+' ≠ 0; at σ = 1.001 the product ≈ 10^'+b.P1.toFixed(2)+' (≥ 1), while in the hypothetical case it is ≈ 10^'+b.Ph1.toFixed(2).replace('-','−')+', below 1, contradicting the 3–4–1 inequality.';
  }
  sT.fire(); sTt.fire();
});
})();
