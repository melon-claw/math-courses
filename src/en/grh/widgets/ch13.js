// Chapter 13 demos: L(σ,χ) on the real axis, prime races between residue classes, L(1/2+it,χ) along the critical line
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa0a6';
const TAU=2*Math.PI;

// ---------- complex arithmetic ([re, im] arrays) ----------
const cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const csub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const cdiv=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];};
const cexp=a=>{const m=Math.exp(a[0]);return [m*Math.cos(a[1]),m*Math.sin(a[1])];};
const clog=a=>[Math.log(Math.hypot(a[0],a[1])),Math.atan2(a[1],a[0])];
const cabs=a=>Math.hypot(a[0],a[1]);
const csqrt=a=>{const r=cabs(a),t=Math.atan2(a[1],a[0])/2;return [Math.sqrt(r)*Math.cos(t),Math.sqrt(r)*Math.sin(t)];};
// x^{-s}, x>0 real
const rpow=(x,s)=>{const l=Math.log(x);return cexp([-s[0]*l,-s[1]*l]);};

// ---------- number theory helpers ----------
function gcd(a,b){while(b){[a,b]=[b,a%b];}return Math.abs(a);}
function factor(n){const f=[];for(let p=2;p*p<=n;p++){if(n%p===0){let e=0;while(n%p===0){n/=p;e++;}f.push([p,e]);}}if(n>1)f.push([n,1]);return f;}
function powmod(b,e,m){let r=1;b%=m;while(e>0){if(e&1)r=r*b%m;b=b*b%m;e>>=1;}return r;}
function phi(n){let r=n;for(const [p] of factor(n)) r=r/p*(p-1);return r;}

// all Dirichlet characters mod q. Each: vals[n] (complex, n=0..q-1), plus properties.
const charCache={};
function characters(q){
  if(charCache[q]) return charCache[q];
  // write (Z/qZ)^× as a product of cyclic groups: each factor {mod, gen, ord, log(n)}
  const comps=[];
  for(const [p,e] of factor(q)){
    const m=Math.pow(p,e);
    if(p===2){
      if(e===1) continue;
      if(e===2){comps.push({m,ord:2,log:n=>((n%4)===1?0:1)});continue;}
      const ord5=m/4, tab=new Map(); let x=1;
      for(let j=0;j<ord5;j++){tab.set(x,j);x=x*5%m;}
      comps.push({m,ord:2,log:n=>((n%4)===1?0:1)});
      comps.push({m,ord:ord5,log:n=>{let r=n%m; if(r%4!==1) r=(m-r)%m; return tab.get(r);}});
    }else{
      const ord=m/p*(p-1);
      let g=2;
      for(;;g++){ if(gcd(g,p)!==1) continue; let ok=true;
        for(const [r] of factor(p-1)) if(powmod(g,(p-1)/r,p)===1){ok=false;break;}
        if(!ok) continue;
        if(e>1 && powmod(g,p-1,p*p)===1) continue;
        break; }
      const tab=new Map(); let x=1;
      for(let j=0;j<ord;j++){tab.set(x,j);x=x*g%m;}
      comps.push({m,ord,log:n=>tab.get(n%m)});
    }
  }
  // discrete-log vector of each n
  const logs=[];
  for(let n=0;n<q;n++) logs.push(gcd(n,q)===1?comps.map(c=>c.log(n)):null);
  const list=[];
  const total=comps.reduce((a,c)=>a*c.ord,1);
  for(let idx=0;idx<total;idx++){
    let r=idx; const k=comps.map(c=>{const v=r%c.ord;r=Math.floor(r/c.ord);return v;});
    const ang=new Array(q).fill(null);  // χ(n)=e^{2πi ang}, ang a rational in [0,1) (numerator and denominator stored)
    const vals=[];
    for(let n=0;n<q;n++){
      if(!logs[n]){vals.push([0,0]);continue;}
      let a=0; comps.forEach((c,i)=>{a+=k[i]*logs[n][i]/c.ord;});
      a-=Math.floor(a+1e-12); ang[n]=a;
      vals.push([Math.cos(TAU*a),Math.sin(TAU*a)]);
    }
    list.push({q,vals,ang});
  }
  for(const ch of list){
    ch.principal=ch.vals.every((v,n)=>gcd(n,q)!==1||Math.abs(v[0]-1)<1e-9);
    ch.real=ch.vals.every(v=>Math.abs(v[1])<1e-9);
    ch.a=(q<=2||ch.vals[q-1][0]>0)?0:1;     // χ(−1)=(−1)^a
    // conductor: least d | q with χ(n)=1 whenever n ≡ 1 (mod d), gcd(n,q)=1
    let cond=q;
    for(let d=1;d<=q;d++){ if(q%d) continue; let ok=true;
      for(let n=1;n<q;n++) if(gcd(n,q)===1 && n%d===1%d && Math.abs(ch.vals[n][0]-1)+Math.abs(ch.vals[n][1])>1e-9){ok=false;break;}
      if(ok){cond=d;break;} }
    ch.cond=cond; ch.primitive=(cond===q);
    // Gauss sum and root number ε = τ/(i^a √q) (meaningful only for primitive characters)
    let t=[0,0]; for(let n=0;n<q;n++) t=cadd(t,cmul(ch.vals[n],[Math.cos(TAU*n/q),Math.sin(TAU*n/q)]));
    ch.tau=t; ch.eps=cdiv(t,cmul(ch.a?[0,1]:[1,0],[Math.sqrt(q),0]));
  }
  // order: principal, real, complex
  list.sort((x,y)=>(y.principal-x.principal)||(y.real-x.real)||(y.primitive-x.primitive));
  list.forEach((ch,i)=>{ch.idx=i; ch.label=label(ch);});
  // conjugate character
  for(const ch of list) ch.conj=list.find(o=>o.vals.every((v,n)=>Math.abs(v[0]-ch.vals[n][0])+Math.abs(v[1]+ch.vals[n][1])<1e-9));
  charCache[q]=list; return list;
}
function fmtAng(a){ // e^{2πi a}
  for(let d=1;d<=64;d++){const m=Math.round(a*d); if(Math.abs(a*d-m)<1e-7){
    const g=gcd(m,d), mm=m/g, dd=d/g;
    if(dd===1) return '1'; if(dd===2) return '−1';
    if(dd===4) return mm===1?'i':'−i';
    if(dd===3) return mm===1?'ω':'ω²';
    return 'e^(2πi·'+mm+'/'+dd+')';}}
  return '?';
}
function label(ch){
  const q=ch.q;
  if(ch.principal) return 'principal character χ₀';
  let s=ch.real?'real':'complex';
  s+=ch.a?', odd':', even';
  if(ch.real){
    const D=ch.a?-ch.cond:ch.cond;
    s+=ch.primitive?(', primitive, χ_{'+D+'}'):(', induced from χ_{'+D+'}');
  }else s+=ch.primitive?', primitive':(', conductor '+ch.cond);
  // give the value at the least n with χ(n)≠1
  for(let n=2;n<q;n++) if(gcd(n,q)===1 && ch.ang[n]>1e-9){ s+=': χ('+n+') = '+fmtAng(ch.ang[n]); break; }
  return s;
}

// ---------- L(s,χ): Euler–Maclaurin summation of Hurwitz ζ ----------
// L(s,χ) = q^{-s} Σ_a χ(a) ζ(s, a/q),
// ζ(s,α) = Σ_{n<N}(n+α)^{-s} + (N+α)^{1-s}/(s-1) + ½(N+α)^{-s} + Σ_k B_{2k}/(2k)! s(s+1)…(s+2k-2)(N+α)^{-s-2k+1}
const B2K=[1/6,-1/30,1/42,-1/30,5/66,-691/2730,7/6,-3617/510];
const FACT=[1];for(let i=1;i<=20;i++)FACT[i]=FACT[i-1]*i;
function Lfun(s,ch){
  const q=ch.q, t=Math.abs(s[1]);
  const N=12+Math.ceil(t/2), K=7;
  const sm1=[s[0]-1,s[1]];
  let tot=[0,0];
  for(let a=1;a<=q;a++){
    const v=ch.vals[a%q]; if(v[0]===0&&v[1]===0) continue;
    const al=a/q; let z=[0,0];
    for(let n=0;n<N;n++) z=cadd(z,rpow(n+al,s));
    const X=N+al, u=Math.log(X);
    // ((X^{1-s}) - 1)/(s-1); the constant 1/(s-1) parts sum to 0 for non-principal characters; added separately for the principal one
    const w=[-sm1[0]*u,-sm1[1]*u];
    let T;
    if(cabs(w)<1e-4){ // (e^w-1)/(s-1) = -u(1+w/2+w²/6)
      const w2=cmul(w,w); T=[-u*(1+w[0]/2+w2[0]/6),-u*(w[1]/2+w2[1]/6)];
    }else T=cdiv(csub(cexp(w),[1,0]),sm1);
    z=cadd(z,T);
    const Xs=rpow(X,s);
    z=cadd(z,[Xs[0]/2,Xs[1]/2]);
    // Bernoulli terms
    let poch=s.slice(); // s(s+1)…(s+2k-2)
    let Xp=cdiv(Xs,[1/X,0]); // X^{-s+1}
    for(let k=1;k<=K;k++){
      Xp=[Xp[0]/(X*X),Xp[1]/(X*X)];           // X^{-s-2k+1}
      const c=B2K[k-1]/FACT[2*k];
      const term=cmul(poch,Xp);
      z=cadd(z,[c*term[0],c*term[1]]);
      poch=cmul(poch,[s[0]+2*k-1,s[1]]); poch=cmul(poch,[s[0]+2*k,s[1]]);
    }
    tot=cadd(tot,cmul(v,z));
  }
  if(ch.principal){ const ph=phi(q); tot=cadd(tot,cdiv([ph,0],sm1)); }
  return cmul(tot,rpow(q,s));
}
// complex lnΓ (Stirling + shift)
function lgamma(z){
  let shift=[0,0]; let w=z.slice();
  while(w[0]<8){ shift=cadd(shift,clog(w)); w=[w[0]+1,w[1]]; }
  const lw=clog(w), iw=cdiv([1,0],w), iw2=cmul(iw,iw);
  let r=csub(cmul([w[0]-0.5,w[1]],lw),w);
  r=cadd(r,[0.5*Math.log(TAU),0]);
  let ser=cmul(iw,[1/12,0]); let p=cmul(iw,iw2);
  ser=cadd(ser,cmul(p,[-1/360,0])); p=cmul(p,iw2);
  ser=cadd(ser,cmul(p,[1/1260,0])); p=cmul(p,iw2);
  ser=cadd(ser,cmul(p,[-1/1680,0]));
  return csub(cadd(r,ser),shift);
}
// Hardy-type real function Z(t): e^{iθ(t)} L(1/2+it,χ)/√ε is real (χ primitive)
function Zfun(t,ch){
  const s=[0.5,t], q=ch.q, a=ch.a;
  const h=[(s[0]+a)/2,s[1]/2];
  const ph=cadd(cmul(h,[Math.log(q/Math.PI),0]),lgamma(h))[1];
  const v=cdiv(cmul([Math.cos(ph),Math.sin(ph)],Lfun(s,ch)),csqrt(ch.eps));
  return v;
}
if(typeof module!=='undefined') module.exports={characters,Lfun,Zfun,lgamma};
if(typeof GRHW==='undefined') return;

// ---------- common widgets ----------
function setOut(sl,txt){const sp=sl.input.parentNode.nextSibling; if(sp) sp.textContent=txt;}
function chk(parent,label,val,on){const l=document.createElement('label');l.style.marginRight='1em';l.style.whiteSpace='nowrap';
  const i=document.createElement('input');i.type='checkbox';i.checked=val;i.addEventListener('change',()=>on(i.checked));
  l.appendChild(i);l.appendChild(document.createTextNode(' '+label));parent.appendChild(l);return i;}
function select(parent,label){const l=document.createElement('label');l.textContent=label+' ';l.style.marginRight='1em';
  const s=document.createElement('select');s.style.maxWidth='100%';l.appendChild(s);parent.appendChild(l);return s;}
function fillChars(sel,list,filter,keep){
  sel.innerHTML='';
  list.forEach(ch=>{ if(filter&&!filter(ch)) return; const o=document.createElement('option'); o.value=ch.idx; o.textContent='#'+ch.idx+'  '+ch.label; sel.appendChild(o);});
  if(keep!=null && [...sel.options].some(o=>+o.value===keep)) sel.value=keep;
}
function niceStep(range,n){const raw=range/n, p=Math.pow(10,Math.floor(Math.log10(raw))), f=raw/p; return (f<1.5?1:f<3.5?2:f<7.5?5:10)*p;}
function fmt(x,d){return (x<0?'−':'')+Math.abs(x).toFixed(d);}
function fmtC(z,d){return Math.abs(z[1])<5e-7?fmt(z[0],d):fmt(z[0],d)+(z[1]<0?' − ':' + ')+Math.abs(z[1]).toFixed(d)+'i';}

// ---------- 1. L(σ,χ) on the real axis ----------
GRHW.register('ch13-lreal',(root,H)=>{
  const W=720,Ht=380,{c,ctx}=H.canvas(root,W,Ht);
  let q=4, ci=1, showPS=false, NPS=30, showProd=false;
  const L=50,R=W-14,TOP=14,BOT=Ht-32, S0=0.02, S1=3, YMIN=-1.2, YMAX=3;
  const X=s=>L+(s-S0)/(S1-S0)*(R-L), Y=y=>BOT-(y-YMIN)/(YMAX-YMIN)*(BOT-TOP);
  const sq=H.slider(root,'Modulus q =',3,30,1,q,v=>{q=v;const list=characters(q);fillChars(sel,list,null,ci<list.length?ci:1);ci=+sel.value;draw();});
  const row=H.el(root,'div','ctl'); const sel=select(row,'Character'); sel.addEventListener('change',()=>{ci=+sel.value;draw();});
  const row2=H.el(root,'div','ctl');
  chk(row2,'partial sum Σ_{n≤N} χ(n)n^(−σ)',false,v=>{showPS=v;draw();});
  chk(row2,'product over all characters ∏_χ L(σ,χ)',false,v=>{showProd=v;draw();});
  const sN=H.slider(root,'Terms in the partial sum N =',5,500,5,NPS,v=>{NPS=v;draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  function clipLine(pts,color,width,dash){
    ctx.strokeStyle=color; ctx.lineWidth=width; ctx.setLineDash(dash||[]); ctx.beginPath(); let pen=false;
    for(const [s,y] of pts){ if(!isFinite(y)||y>YMAX+2||y<YMIN-2){pen=false;continue;}
      const yy=Math.max(YMIN-0.05,Math.min(YMAX+0.05,y));
      if(!pen){ctx.moveTo(X(s),Y(yy));pen=true;} else ctx.lineTo(X(s),Y(yy)); }
    ctx.stroke(); ctx.setLineDash([]);
  }
  function draw(){
    const list=characters(q), ch=list[ci]||list[0];
    ctx.clearRect(0,0,W,Ht);
    ctx.save(); ctx.beginPath(); ctx.rect(L,TOP,R-L,BOT-TOP); ctx.clip();
    ctx.strokeStyle='#eee'; ctx.lineWidth=1;
    for(let y=-1;y<=3;y+=0.5){ctx.beginPath();ctx.moveTo(L,Y(y));ctx.lineTo(R,Y(y));ctx.stroke();}
    ctx.strokeStyle='#ccc'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.moveTo(X(1),TOP); ctx.lineTo(X(1),BOT); ctx.stroke(); ctx.setLineDash([]);
    ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(L,Y(0)); ctx.lineTo(R,Y(0)); ctx.stroke();
    // curves
    const M=300, re=[], im=[], ab=[], ps=[], pr=[];
    for(let i=0;i<=M;i++){
      const s=S0+(S1-S0)*i/M; if(ch.principal && Math.abs(s-1)<1e-6) continue;
      const v=Lfun([s,0],ch); re.push([s,v[0]]); im.push([s,v[1]]); ab.push([s,cabs(v)]);
      if(showPS){let z=[0,0]; for(let n=1;n<=NPS;n++){const w=ch.vals[n%q]; if(w[0]||w[1]) z=cadd(z,cmul(w,[Math.pow(n,-s),0]));} ps.push([s,z[0]]);}
      if(showProd && Math.abs(s-1)>1e-3){let p=[1,0]; for(const o of list) p=cmul(p,Lfun([s,0],o)); pr.push([s,p[0]]);}
    }
    if(showProd) clipLine(pr,GREEN,1.6,[6,3]);
    if(showPS) clipLine(ps,GRAY,1.3);
    if(!ch.real){ clipLine(ab,INK,1.2,[2,3]); clipLine(im,BLUE,1.6,[5,3]); }
    clipLine(re,ACC,2.4);
    ctx.restore();
    // coordinates
    ctx.font='11px sans-serif'; ctx.fillStyle='#555'; ctx.textAlign='right';
    for(let y=-1;y<=3;y+=1) ctx.fillText(String(y),L-5,Y(y)+4);
    ctx.textAlign='center'; for(let s=0.5;s<=3;s+=0.5) ctx.fillText(String(s),X(s),BOT+14);
    ctx.fillText('σ',R-6,BOT+26);
    ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(L,TOP); ctx.lineTo(L,BOT); ctx.stroke();
    // L(1,χ)
    let txt='';
    if(ch.principal){
      txt='Principal character: L(s,χ₀) = ζ(s)∏_{p|q}(1 − p^(−s)), with a simple pole at σ = 1, residue φ(q)/q = '+phi(q)+'/'+q+'. For σ < 1, ζ(σ) < 0 and the curve is below the axis.';
    }else{
      const v=Lfun([1,0],ch);
      ctx.fillStyle=ACC; ctx.beginPath(); ctx.arc(X(1),Y(Math.max(YMIN,Math.min(YMAX,v[0]))),4.5,0,7); ctx.fill();
      txt='L(1,χ) = '+fmtC(v,6)+' (|L(1,χ)| = '+cabs(v).toFixed(6)+'), finite and nonzero.';
      if(ch.real && ch.primitive && ch.a===1){
        const d=ch.cond, w=d===3?6:d===4?4:2, h=w*Math.sqrt(d)*v[0]/(2*Math.PI);
        txt+='  Class number formula: L(1,χ_{−'+d+'}) = 2πh/(w√'+d+'), w = '+w+', giving h = '+h.toFixed(4)+'.';
      }
      if(!ch.real) txt+='  (Complex character: solid brown = real part, dashed blue = imaginary part, dotted black = modulus.)';
    }
    if(showProd) txt+='  Dashed green: ∏_χ L(σ,χ), always ≥ 1 for σ > 1, pushed to +∞ by the principal character’s pole as σ → 1⁺.';
    if(showPS) txt+='  Grey: partial sum of the first N = '+NPS+' terms; convergence is slower for smaller σ, and fails for σ ≤ 0.';
    out.textContent=txt;
  }
  ci=1; sN.fire(); sq.fire();
});

// ---------- 2. Prime races between residue classes ----------
GRHW.register('ch13-race',(root,H)=>{
  const W=720,Ht=470,{c,ctx}=H.canvas(root,W,Ht);
  const NMAX=1000000;
  const comp=new Uint8Array(NMAX+1); const primes=[];
  for(let i=2;i<=NMAX;i++){ if(!comp[i]){primes.push(i); for(let j=i*i;j<=NMAX;j+=i) comp[j]=1;} }
  let q=4, A=3, B=1;
  const L=56,R=W-14, T1=14,B1=210, T2=262,B2=Ht-34, LX0=2, LX1=6;
  const X=lx=>L+(lx-LX0)/(LX1-LX0)*(R-L);
  const sq=H.slider(root,'Modulus q =',3,30,1,q,v=>{q=v;setup();draw();});
  const row=H.el(root,'div','ctl'); const sa=select(row,'Lower plot: class a ='); const sb=select(row,'minus class b =');
  sa.addEventListener('change',()=>{A=+sa.value;draw();}); sb.addEventListener('change',()=>{B=+sb.value;draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  const COLORS=[ACC,BLUE,GREEN,ACC2,'#7c3aed','#0f766e','#b91c1c','#4b5563','#a16207','#be185d','#0369a1','#15803d'];
  let classes=[];
  function isSquareRes(a){ for(let x=1;x<q;x++) if(gcd(x,q)===1 && x*x%q===a) return true; return false; }
  function setup(){
    classes=[]; for(let a=1;a<q;a++) if(gcd(a,q)===1) classes.push(a);
    // default: a = smallest non-square class, b = 1
    let na=classes.find(a=>!isSquareRes(a)); if(na==null) na=classes[classes.length-1];
    A=na; B=1;
    for(const s of [sa,sb]){ s.innerHTML=''; classes.forEach(a=>{const o=document.createElement('option');o.value=a;o.textContent=a+(isSquareRes(a)?' (square)':'');s.appendChild(o);}); }
    sa.value=A; sb.value=B;
  }
  function draw(){
    const ph=classes.length, cols=Math.round(R-L);
    const cnt=new Map(classes.map(a=>[a,0])); let tot=0;
    // per pixel column: ratio (at column end), min/max of the difference
    const ratio=classes.map(()=>new Float64Array(cols).fill(NaN));
    const dmin=new Float64Array(cols).fill(Infinity), dmax=new Float64Array(cols).fill(-Infinity);
    let lead=0, behind=0, ties=0, lastSign=0, changes=0;
    let col=0; const edge=i=>Math.pow(10,LX0+(LX1-LX0)*(i+1)/cols);
    let nextEdge=edge(0);
    let pi_=0;
    const flush=()=>{ classes.forEach((a,k)=>{ ratio[k][col]= tot>0? cnt.get(a)*ph/tot : NaN; }); };
    for(const p of primes){
      while(p>nextEdge && col<cols-1){ flush(); col++; nextEdge=edge(col);
        const d=cnt.get(A)-cnt.get(B); dmin[col]=Math.min(dmin[col],d); dmax[col]=Math.max(dmax[col],d); }
      const r=p%q; if(cnt.has(r)) cnt.set(r,cnt.get(r)+1); tot++;
      const d=cnt.get(A)-cnt.get(B);
      if(p>=100){ dmin[col]=Math.min(dmin[col],d); dmax[col]=Math.max(dmax[col],d);
        if(d>0) lead++; else if(d<0) behind++; else ties++;
        const sg=Math.sign(d); if(sg!==0){ if(lastSign!==0 && sg!==lastSign) changes++; lastSign=sg; } }
    }
    flush();
    ctx.clearRect(0,0,W,Ht);
    ctx.font='11px sans-serif';
    // upper plot: ratios
    const RY0=0.8, RY1=1.2, Y1=y=>B1-(y-RY0)/(RY1-RY0)*(B1-T1);
    ctx.strokeStyle='#eee'; ctx.fillStyle='#555'; ctx.textAlign='right';
    for(let y=0.8;y<=1.2001;y+=0.1){ctx.beginPath();ctx.moveTo(L,Y1(y));ctx.lineTo(R,Y1(y));ctx.stroke();ctx.fillText(y.toFixed(1),L-5,Y1(y)+4);}
    ctx.strokeStyle='#999'; ctx.setLineDash([4,3]); ctx.beginPath(); ctx.moveTo(L,Y1(1)); ctx.lineTo(R,Y1(1)); ctx.stroke(); ctx.setLineDash([]);
    ctx.save(); ctx.beginPath(); ctx.rect(L,T1,R-L,B1-T1); ctx.clip();
    classes.forEach((a,k)=>{ ctx.strokeStyle=COLORS[k%COLORS.length]; ctx.lineWidth=(a===A||a===B)?2.2:1.2; ctx.beginPath(); let pen=false;
      for(let i=0;i<cols;i++){ const v=ratio[k][i]; if(!isFinite(v)) continue; const xx=L+i+0.5, yy=Y1(v);
        if(!pen){ctx.moveTo(xx,yy);pen=true;} else ctx.lineTo(xx,yy);} ctx.stroke(); });
    ctx.restore();
    ctx.fillStyle=INK; ctx.textAlign='left'; ctx.font='12px sans-serif';
    ctx.fillText('φ(q)·π(x;q,a)/π(x), one line per class a (= 1 if evenly split)',L+8,T1+14);
    let lx=L+8; classes.forEach((a,k)=>{ if(k>=12) return; ctx.fillStyle=COLORS[k%COLORS.length]; ctx.fillRect(lx,B1-16,14,3); ctx.fillText('a='+a,lx+18,B1-11); lx+=58; });
    // x-axis ticks (shared by both plots)
    ctx.fillStyle='#555'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    for(let e=2;e<=6;e++){ ctx.fillText('10^'+e,X(e),B1+14); ctx.fillText('10^'+e,X(e),B2+14); }
    ctx.strokeStyle=INK; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(L,T1); ctx.lineTo(L,B1); ctx.lineTo(R,B1); ctx.moveTo(L,T2); ctx.lineTo(L,B2); ctx.stroke();
    // lower plot: difference
    let dm=1; for(let i=0;i<cols;i++){ if(isFinite(dmin[i])) dm=Math.max(dm,Math.abs(dmin[i]),Math.abs(dmax[i])); }
    dm=Math.ceil(dm*1.1);
    const Y2=y=>(T2+B2)/2-y/dm*(B2-T2)/2;
    ctx.strokeStyle='#999'; ctx.beginPath(); ctx.moveTo(L,Y2(0)); ctx.lineTo(R,Y2(0)); ctx.stroke();
    ctx.fillStyle='#555'; ctx.textAlign='right'; ctx.fillText(String(dm),L-5,Y2(dm)+4); ctx.fillText('0',L-5,Y2(0)+4); ctx.fillText('−'+dm,L-5,Y2(-dm)+4);
    for(let i=0;i<cols;i++){ if(!isFinite(dmin[i])) continue;
      const lo=dmin[i], hi=dmax[i];
      ctx.strokeStyle=hi>0&&lo>=0?ACC:(hi<=0?BLUE:ACC2); ctx.lineWidth=1;
      ctx.beginPath(); ctx.moveTo(L+i+0.5,Y2(lo)-0.5); ctx.lineTo(L+i+0.5,Y2(hi)+0.5); ctx.stroke(); }
    ctx.fillStyle=INK; ctx.textAlign='left'; ctx.font='12px sans-serif';
    ctx.fillText('π(x;q,'+A+') − π(x;q,'+B+') (brown: a leads; blue: b leads)',L+8,T2-6);
    ctx.fillStyle='#555'; ctx.font='11px sans-serif'; ctx.textAlign='center'; ctx.fillText('x (log scale)',R-40,B2+26);
    // text
    const nP=lead+behind+ties;
    let s='At x = 10⁶, π(x) = '+tot+'; by class: '+classes.map(a=>a+' → '+cnt.get(a)).join(', ')+'.';
    s+='  Prime by prime from x = 100: class '+A+' leads '+(100*lead/nP).toFixed(1)+'% of the time and trails '+(100*behind/nP).toFixed(1)+'%; the lead changes hands '+changes+' times.';
    out.textContent=s;
  }
  setup(); sq.fire();
});

// ---------- 3. |L(1/2+it,χ)| on the critical line ----------
GRHW.register('ch13-crit',(root,H)=>{
  const W=720,Ht=360,{c,ctx}=H.canvas(root,W,Ht);
  let q=5, ci=-1, T=30, showConj=false;
  const L=46,R=W-14,TOP=14,BOT=Ht-34;
  const sq=H.slider(root,'Modulus q =',3,30,1,q,v=>{q=v;rebuild();draw();});
  const row=H.el(root,'div','ctl'); const sel=select(row,'Primitive character'); sel.addEventListener('change',()=>{ci=+sel.value;draw();});
  const row2=H.el(root,'div','ctl'); chk(row2,'overlay |L(1/2+it, χ̄)| (conjugate character)',false,v=>{showConj=v;draw();});
  const sT=H.slider(root,'t range ±',10,60,5,T,v=>{T=v;draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.6';
  let cache={};
  function rebuild(){
    const list=characters(q);
    fillChars(sel,list,ch=>ch.primitive&&!ch.principal,null);
    if(sel.options.length){ // default to a complex character (if any)
      const cx=list.find(ch=>ch.primitive&&!ch.principal&&!ch.real);
      ci=cx?cx.idx:+sel.options[0].value; sel.value=ci;
    } else ci=-1;
  }
  function curve(ch){
    const key=ch.q+':'+ch.idx+':'+T; if(cache[key]) return cache[key];
    const M=Math.max(500,Math.round(T*14)), ts=[], ab=[], zr=[];
    for(let i=0;i<=M;i++){ const t=-T+2*T*i/M; ts.push(t); const z=Zfun(t,ch); zr.push(z[0]); ab.push(cabs(z)); }
    const zeros=[];
    for(let i=0;i<M;i++){ if(zr[i]===0||zr[i]*zr[i+1]<0){ let a=ts[i], b=ts[i+1], fa=zr[i];
        for(let k=0;k<30;k++){ const m=(a+b)/2, fm=Zfun(m,ch)[0]; if(fa*fm<=0) b=m; else {a=m; fa=fm;} }
        zeros.push((a+b)/2); } }
    return cache[key]={ts,ab,zeros};
  }
  function draw(){
    ctx.clearRect(0,0,W,Ht);
    if(ci<0){ ctx.fillStyle=INK; ctx.font='14px sans-serif'; ctx.fillText('There is no primitive character mod '+q+' (always the case for q ≡ 2 (mod 4)); choose another q.',L,Ht/2); out.textContent=''; return; }
    const list=characters(q), ch=list[ci];
    const cv=curve(ch); const cc=showConj?curve(ch.conj):null;
    let ym=0; for(const v of cv.ab) ym=Math.max(ym,v); if(cc) for(const v of cc.ab) ym=Math.max(ym,v);
    ym=Math.min(ym*1.08,12); const st=niceStep(ym,5);
    const X=t=>L+(t+T)/(2*T)*(R-L), Y=y=>BOT-y/ym*(BOT-TOP);
    ctx.font='11px sans-serif'; ctx.strokeStyle='#eee'; ctx.fillStyle='#555'; ctx.textAlign='right';
    for(let y=0;y<=ym;y+=st){ctx.beginPath();ctx.moveTo(L,Y(y));ctx.lineTo(R,Y(y));ctx.stroke();ctx.fillText(String(+y.toFixed(2)),L-5,Y(y)+4);}
    ctx.textAlign='center'; const tst=niceStep(2*T,8);
    for(let t=-Math.floor(T/tst)*tst;t<=T;t+=tst) ctx.fillText(String(t),X(t),BOT+14);
    ctx.fillText('t',R-4,BOT+26);
    ctx.strokeStyle='#bbb'; ctx.beginPath(); ctx.moveTo(X(0),TOP); ctx.lineTo(X(0),BOT); ctx.stroke();
    ctx.save(); ctx.beginPath(); ctx.rect(L,TOP,R-L,BOT-TOP); ctx.clip();
    if(cc){ ctx.strokeStyle=BLUE; ctx.lineWidth=1.3; ctx.setLineDash([5,3]); ctx.beginPath();
      cc.ts.forEach((t,i)=>{const y=Y(cc.ab[i]); i?ctx.lineTo(X(t),y):ctx.moveTo(X(t),y);}); ctx.stroke(); ctx.setLineDash([]); }
    ctx.fillStyle='rgba(138,59,18,0.10)'; ctx.strokeStyle=ACC; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(X(-T),Y(0));
    cv.ts.forEach((t,i)=>ctx.lineTo(X(t),Y(cv.ab[i]))); ctx.lineTo(X(T),Y(0)); ctx.closePath(); ctx.fill();
    ctx.beginPath(); cv.ts.forEach((t,i)=>{const y=Y(cv.ab[i]); i?ctx.lineTo(X(t),y):ctx.moveTo(X(t),y);}); ctx.stroke();
    ctx.restore();
    ctx.strokeStyle=INK; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(L,TOP); ctx.lineTo(L,BOT); ctx.lineTo(R,BOT); ctx.stroke();
    ctx.fillStyle='#b91c1c'; for(const z of cv.zeros){ ctx.beginPath(); ctx.arc(X(z),BOT,3.6,0,7); ctx.fill(); }
    if(cc){ ctx.fillStyle=BLUE; for(const z of cc.zeros){ ctx.beginPath(); ctx.arc(X(z),BOT+7,2.6,0,7); ctx.fill(); } }
    ctx.textAlign='left'; ctx.font='12px sans-serif'; ctx.fillStyle=ACC; ctx.fillText('|L(1/2+it, χ)|',L+8,TOP+14);
    ctx.fillStyle='#b91c1c'; ctx.fillText('● zeros (sign changes of Z(t))',L+120,TOP+14);
    if(cc){ ctx.fillStyle=BLUE; ctx.fillText('- - |L(1/2+it, χ̄)| and its zeros',L+290,TOP+14); }
    const pos=cv.zeros.filter(z=>z>0).slice(0,4).map(z=>z.toFixed(4)), neg=cv.zeros.filter(z=>z<0).reverse().slice(0,4).map(z=>z.toFixed(4));
    let s=ch.label+'; ε(χ) = τ(χ)/(i^a√q) = '+fmtC(ch.eps,4)+'. Found '+cv.zeros.length+' zeros with |t| ≤ '+T+'.';
    s+='  First few with t > 0: '+(pos.join(', ')||'none')+'; first few with t < 0: '+(neg.join(', ')||'none')+'.';
    s+=ch.real?'  Real character: the graph is symmetric about t = 0.':'  Complex character: zeros are not symmetric about t = 0; tick the option above to see that the curve for χ̄ is exactly the mirror image of χ (t → −t).';
    out.textContent=s;
  }
  rebuild(); sT.fire();
});
})();
