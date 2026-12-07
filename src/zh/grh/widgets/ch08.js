// 第 8 章交互演示：欧拉乘积收敛、Dirichlet 卷积系数表、复平面上的欧拉乘积
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46';
const GAMMA=0.5772156649015329, EG=Math.exp(GAMMA);

// ---------- 公用：素数筛 ----------
let PRIMES=null, ISP=null;
function primesUpTo(M){
  if(PRIMES && ISP.length>M) return PRIMES;
  ISP=new Uint8Array(M+1).fill(1); ISP[0]=0; ISP[1]=0;
  for(let i=2;i*i<=M;i++) if(ISP[i]) for(let j=i*i;j<=M;j+=i) ISP[j]=0;
  PRIMES=[]; for(let i=2;i<=M;i++) if(ISP[i]) PRIMES.push(i);
  return PRIMES;
}
function fmt(x,d){return (Math.abs(x)<1e-12?0:x).toFixed(d);}
function lab(sl,txt){const sp=sl.input.parentNode.nextSibling; if(sp) sp.textContent=txt;}

// ---------- 复数 ----------
const cadd=(a,b)=>[a[0]+b[0],a[1]+b[1]], csub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const cmul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const cdiv=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1];return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];};
const cabs=a=>Math.hypot(a[0],a[1]);
// n^{-s}, s=[σ,t]
function npow(n,s){const L=Math.log(n), r=Math.exp(-s[0]*L), th=-s[1]*L; return [r*Math.cos(th), r*Math.sin(th)];}
// ζ(s) by Euler–Maclaurin (s ≠ 1)
function zetaEM(s){
  const N=Math.max(20,Math.ceil(Math.abs(s[1]))+20);
  let S=[0,0]; for(let n=1;n<N;n++) S=cadd(S,npow(n,s));
  const Ns=npow(N,s); // N^{-s}
  const one_s=[1-s[0],-s[1]];
  // N^{1-s}/(s-1) = -N*N^{-s}/(1-s)
  S=cadd(S,cdiv([-N*Ns[0],-N*Ns[1]],one_s));
  S=cadd(S,[Ns[0]/2,Ns[1]/2]);
  // Bernoulli terms: B2k/(2k)! * s(s+1)...(s+2k-2) N^{-s-2k+1}
  const B=[1/6,-1/30,1/42,-1/30,5/66];
  let poch=s.slice(); // s
  let fact=2; let Np=cdiv(Ns,[N,0]); // N^{-s-1}
  for(let k=1;k<=5;k++){
    const term=cmul(poch,Np); const c=B[k-1]/fact;
    S=cadd(S,[c*term[0],c*term[1]]);
    // update poch *= (s+2k-1)(s+2k)
    poch=cmul(poch,cmul([s[0]+2*k-1,s[1]],[s[0]+2*k,s[1]]));
    fact*=(2*k+1)*(2*k+2);
    Np=cdiv(Np,[N*N,0]);
  }
  return S;
}
function zetaReal(s){return zetaEM([s,0])[0];}

// =====================================================================
// (1) 欧拉乘积 vs 部分和；Mertens 第三定理
// =====================================================================
GRHW.register('ch08-euler',(root,H)=>{
  const ps=primesUpTo(1000000);
  let s=2, k=3; // X = 10^k
  const W=720, Ht=300; const cv=H.canvas(root,W,Ht);
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  const sS=H.slider(root,'s',1.02,4,0.01,s,v=>{s=v;draw();});
  const sX=H.slider(root,'截断点 X（对数刻度）',0.3,4.3,0.01,k,v=>{k=v;draw();});
  const pre=H.el(root,'div','ctl'); pre.style.fontSize='.85em';
  for(const [lab,a] of [['s = 2',2],['s = 1.5',1.5],['s = 1.1',1.1],['s = 1.02（靠近 1）',1.02],['s = 3',3]]){
    const b=document.createElement('button'); b.textContent=lab; b.onclick=()=>sS.set(a); pre.appendChild(b);
  }
  const cap2=H.el(root,'div','out'); cap2.style.marginTop='.6em'; cap2.style.fontWeight='bold'; cap2.textContent='s = 1 时：∏_{p≤P}(1 − 1/p)⁻¹ 与 ln P、e^γ ln P（P 取到 10⁶，竖线标出当前 X）';
  const cv2=H.canvas(root,W,230);
  const out2=H.el(root,'div','out');
  // 预先算好 s=1 的乘积（每个素数处）
  const mP=[], mV=[]; {let E=1; for(const p of ps){E*=1/(1-1/p); mP.push(p); mV.push(E);} }

  function draw(){
    const X=Math.max(2,Math.round(Math.pow(10,k)));
    lab(sS,'s = '+s.toFixed(2)); lab(sX,'X = '+X);
    const Z=zetaReal(s);
    // 部分和与乘积（按截断点 c 计算）
    const {ctx}=cv; ctx.clearRect(0,0,W,Ht);
    const x0=60,x1=W-20,y0=18,y1=Ht-40;
    const lx=c=>x0+Math.log10(c)/Math.log10(X)*(x1-x0);
    let E=1, S=0, Smax=0; const sumPts=[], prodPts=[[1,1]];
    let pi=0;
    for(let n=1;n<=X;n++){
      S+=Math.pow(n,-s); sumPts.push([n,S]);
      if(pi<ps.length && ps[pi]===n){ prodPts.push([n,E]); E*=1/(1-Math.pow(n,-s)); prodPts.push([n,E]); pi++; }
    }
    prodPts.push([X,E]);
    const vmax=Math.max(Z,E)*1.06, vmin=1;
    const Y=v=>y1-(v-vmin)/(vmax-vmin)*(y1-y0);
    // 轴
    ctx.strokeStyle='#999'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(x0,y1); ctx.lineTo(x1,y1); ctx.moveTo(x0,y0); ctx.lineTo(x0,y1); ctx.stroke();
    ctx.fillStyle=INK; ctx.font='11px sans-serif'; ctx.textAlign='center';
    for(let e=0;e<=Math.floor(Math.log10(X));e++){const c=Math.pow(10,e); ctx.fillText(String(c),lx(c),y1+14); ctx.fillRect(lx(c)-0.5,y1,1,4);}
    ctx.fillText('截断点 P 或 N（对数刻度）',(x0+x1)/2,y1+30);
    ctx.textAlign='right';
    const step=niceStep((vmax-vmin)/5);
    for(let v=Math.ceil(vmin/step)*step; v<=vmax; v+=step){ctx.fillText(v.toFixed(step<0.1?2:(step<1?1:0)),x0-6,Y(v)+4); ctx.strokeStyle='#eee'; ctx.beginPath(); ctx.moveTo(x0,Y(v)); ctx.lineTo(x1,Y(v)); ctx.stroke();}
    // ζ 线
    ctx.setLineDash([5,4]); ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(x0,Y(Z)); ctx.lineTo(x1,Y(Z)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle=INK; ctx.textAlign='left'; ctx.fillText('ζ('+fmt(s,2)+') ≈ '+Z.toFixed(5),x0+6,Y(Z)-5);
    // 部分和（阶梯）
    ctx.strokeStyle=BLUE; ctx.lineWidth=1.6; ctx.beginPath();
    for(let i=0;i<sumPts.length;i++){const [n,v]=sumPts[i]; const xa=lx(n), xb=lx(Math.min(n+1,X)); if(i===0) ctx.moveTo(xa,Y(v)); else ctx.lineTo(xa,Y(v)); ctx.lineTo(xb,Y(v));}
    ctx.stroke();
    ctx.strokeStyle=ACC; ctx.lineWidth=1.9; ctx.beginPath();
    prodPts.forEach(([c,v],i)=>{ if(i===0) ctx.moveTo(lx(c),Y(v)); else ctx.lineTo(lx(c),Y(v)); }); ctx.stroke();
    ctx.font='12px sans-serif'; ctx.fillStyle=ACC; ctx.fillText('棕：截断乘积 ∏_{p≤P}(1−p⁻ˢ)⁻¹',x0+8,y1-26); ctx.fillStyle=BLUE; ctx.fillText('蓝：部分和 Σ_{n≤N} n⁻ˢ',x0+8,y1-10);
    const np=pi;
    out.innerHTML=`X = ${X}（其中有 ${np} 个素数）。ζ(${fmt(s,2)}) ≈ <b>${Z.toFixed(6)}</b>。<br>`+
      `<span style="color:${ACC}">截断乘积 ∏<sub>p≤X</sub> = ${E.toFixed(6)}，误差 ${(Z-E).toExponential(2)}</span>；`+
      `<span style="color:${BLUE}">部分和 Σ<sub>n≤X</sub> = ${S.toFixed(6)}，误差 ${(Z-S).toExponential(2)}</span>。<br>`+
      `乘积总在部分和之上：它包含全部 n ≤ X，外加素因子都 ≤ X 的更大的 n。`+(s<1.15?` s 靠近 1 时 ζ(s) ≈ 1/(s−1) + γ ≈ ${(1/(s-1)+GAMMA).toFixed(2)} 很大，两条曲线都要很久才爬上去。`:'');
    // ---------- Mertens 面板 ----------
    const c2=cv2.ctx, W2=W, H2=230; c2.clearRect(0,0,W2,H2);
    const a0=60,a1=W2-20,b0=14,b1=H2-34; const L0=1, L1=6;
    const mx=P=>a0+(Math.log10(P)-L0)/(L1-L0)*(a1-a0);
    const vM=EG*Math.log(1e6)*1.08;
    const my=v=>b1-v/vM*(b1-b0);
    c2.strokeStyle='#999'; c2.lineWidth=1; c2.beginPath(); c2.moveTo(a0,b1); c2.lineTo(a1,b1); c2.moveTo(a0,b0); c2.lineTo(a0,b1); c2.stroke();
    c2.fillStyle=INK; c2.font='11px sans-serif'; c2.textAlign='center';
    for(let e=1;e<=6;e++){c2.fillText('10'+'⁰¹²³⁴⁵⁶'[e],mx(Math.pow(10,e)),b1+14);}
    c2.fillText('P（对数刻度）',(a0+a1)/2,b1+28);
    c2.textAlign='right'; for(let v=0;v<=25;v+=5){c2.fillText(String(v),a0-6,my(v)+4); c2.strokeStyle='#eee'; c2.beginPath(); c2.moveTo(a0,my(v)); c2.lineTo(a1,my(v)); c2.stroke();}
    // e^γ ln P、ln P
    function curve(fn,col,dash){c2.strokeStyle=col; c2.lineWidth=1.6; c2.setLineDash(dash||[]); c2.beginPath(); for(let i=0;i<=200;i++){const P=Math.pow(10,L0+(L1-L0)*i/200); const v=fn(P); i?c2.lineTo(mx(P),my(v)):c2.moveTo(mx(P),my(v));} c2.stroke(); c2.setLineDash([]);}
    curve(P=>EG*Math.log(P),GREEN,[6,4]); curve(P=>Math.log(P),'#888',[2,3]);
    c2.strokeStyle=ACC; c2.lineWidth=1.8; c2.beginPath(); let started=false;
    for(let i=0;i<mP.length;i++){ if(mP[i]<10) continue; const xx=mx(mP[i]), yy=my(mV[i]); if(!started){c2.moveTo(xx,yy);started=true;} else c2.lineTo(xx,yy); }
    c2.lineTo(a1,my(mV[mV.length-1])); c2.stroke();
    c2.textAlign='left'; c2.font='12px sans-serif';
    c2.fillStyle=ACC; c2.fillText('∏_{p≤P}(1−1/p)⁻¹',a0+10,b0+14);
    c2.fillStyle=GREEN; c2.fillText('e^γ ln P ≈ 1.781 ln P',a0+10,b0+30);
    c2.fillStyle='#666'; c2.fillText('ln P（我们证明的下界 H_P > ln P）',a0+10,b0+46);
    // 当前 X 的竖线
    const XP=Math.min(Math.max(X,10),1e6);
    c2.strokeStyle=ACC2; c2.setLineDash([3,3]); c2.beginPath(); c2.moveTo(mx(XP),b0); c2.lineTo(mx(XP),b1); c2.stroke(); c2.setLineDash([]);
    // 值
    let lo=0,hi=mP.length-1; while(lo<hi){const m=(lo+hi+1)>>1; if(mP[m]<=XP) lo=m; else hi=m-1;}
    const prodX=mV[lo];
    out2.innerHTML=`P = ${Math.round(XP)}：∏<sub>p≤P</sub>(1−1/p)<sup>−1</sup> = <b style="color:${ACC}">${prodX.toFixed(3)}</b>，ln P = ${Math.log(XP).toFixed(3)}，比值 = <b>${(prodX/Math.log(XP)).toFixed(4)}</b>（Mertens 第三定理：比值 → e<sup>γ</sup> = 1.78107…）。乘积随 P 无限增大，所以素数有无穷多个。`;
  }
  function niceStep(r){const e=Math.pow(10,Math.floor(Math.log10(r))); const m=r/e; return (m<1.5?1:m<3.5?2:m<7.5?5:10)*e;}
  draw();
});

// =====================================================================
// (2) Dirichlet 卷积系数表
// =====================================================================
GRHW.register('ch08-conv',(root,H)=>{
  const M=200; primesUpTo(1000);
  function factor(n){const f=[]; let m=n; for(let p=2;p*p<=m;p++){if(m%p===0){let e=0; while(m%p===0){m/=p;e++;} f.push([p,e]);}} if(m>1) f.push([m,1]); return f;}
  const FN={
    one:{name:'1',ser:'ζ(s)',f:n=>1},
    eps:{name:'ε',ser:'1',f:n=>n===1?1:0},
    mu:{name:'μ',ser:'1/ζ(s)',f:n=>{const f=factor(n); if(f.some(x=>x[1]>1)) return 0; return f.length%2?-1:1;}},
    id:{name:'n',ser:'ζ(s−1)',f:n=>n},
    tau:{name:'τ',ser:'ζ(s)²',f:n=>factor(n).reduce((a,x)=>a*(x[1]+1),1)},
    phi:{name:'φ',ser:'ζ(s−1)/ζ(s)',f:n=>factor(n).reduce((a,[p,e])=>a*(Math.pow(p,e)-Math.pow(p,e-1)),1)},
    Lam:{name:'Λ',ser:'−ζ′(s)/ζ(s)',f:n=>{const f=factor(n); return f.length===1?Math.log(f[0][0]):0;}},
    ln:{name:'ln n',ser:'−ζ′(s)',f:n=>Math.log(n)},
    sig:{name:'σ(n) 约数和',ser:'ζ(s)ζ(s−1)',f:n=>{let t=0; for(let d=1;d<=n;d++) if(n%d===0) t+=d; return t;}},
  };
  const keys=Object.keys(FN);
  const vals={}; for(const k of keys){vals[k]=[0]; for(let n=1;n<=M;n++) vals[k].push(FN[k].f(n));}
  let fk='one', gk='mu', N=24, ex=12;
  const ctl=H.el(root,'div','ctl');
  function sel(label,init,on){const l=document.createElement('label'); l.textContent=label+' '; const s=document.createElement('select'); for(const k of keys){const o=document.createElement('option'); o.value=k; o.textContent=FN[k].name; s.appendChild(o);} s.value=init; s.onchange=()=>on(s.value); l.appendChild(s); ctl.appendChild(l); return s;}
  const sf=sel('f =',fk,v=>{fk=v;draw();}), sg=sel('g =',gk,v=>{gk=v;draw();});
  const pre=H.el(root,'div','ctl'); pre.style.fontSize='.85em';
  for(const [a,b] of [['one','mu'],['one','phi'],['one','Lam'],['one','one'],['mu','id'],['mu','ln'],['tau','mu'],['phi','tau']]){
    const bt=document.createElement('button'); bt.textContent=FN[a].name+' ∗ '+FN[b].name; bt.onclick=()=>{fk=a;gk=b;sf.value=a;sg.value=b;draw();}; pre.appendChild(bt);
  }
  const sN=H.slider(root,'显示项数 N =',12,48,12,N,v=>{N=v; if(ex>N) sE.set(N); draw();});
  const sE=H.slider(root,'展开第 n 项 n =',1,48,1,ex,v=>{ex=Math.min(v,N);draw();});
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  const tbl=H.el(root,'div'); tbl.style.overflowX='auto';
  const exp=H.el(root,'div','out'); exp.style.lineHeight='1.7';
  function showP(v){const t=show(v); return v<0?'('+t.replace('-','−')+')':t;}
  function show(v){ if(Math.abs(v-Math.round(v))<1e-9) return String(Math.round(v)); return v.toFixed(3); }
  function conv(a,b){const c=[0]; for(let n=1;n<=M;n++){let s=0; for(let d=1;d<=n;d++) if(n%d===0) s+=a[d]*b[n/d]; c.push(s);} return c;}
  function draw(){
    lab(sN,String(N)); lab(sE,String(ex));
    const f=vals[fk], g=vals[gk], h=conv(f,g);
    // 识别
    let match=null; for(const k of keys){let ok=true; for(let n=1;n<=M;n++) if(Math.abs(h[n]-vals[k][n])>1e-9){ok=false;break;} if(ok){match=k;break;}}
    let html='';
    for(let start=1; start<=N; start+=12){
      const end=Math.min(N,start+11);
      html+='<table style="border-collapse:collapse;font-size:13px;margin:.4em 0;min-width:640px"><tr><th style="text-align:left;padding:2px 6px;color:#57606a">n</th>';
      for(let n=start;n<=end;n++) html+=`<th style="padding:2px 6px;min-width:34px;${n===ex?'background:#fbe7d3':''}">${n}</th>`;
      html+='</tr>';
      for(const [lab,arr,col] of [['f = '+FN[fk].name,f,INK],['g = '+FN[gk].name,g,INK],['f ∗ g',h,ACC]]){
        html+=`<tr><td style="padding:2px 6px;white-space:nowrap;color:${col};font-weight:${col===ACC?'bold':'normal'}">${lab}</td>`;
        for(let n=start;n<=end;n++) html+=`<td style="text-align:center;padding:2px 6px;border-top:1px solid #e5e5e5;color:${col};${n===ex?'background:#fbe7d3':''}">${show(arr[n])}</td>`;
        html+='</tr>';
      }
      html+='</table>';
    }
    tbl.innerHTML=html;
    const F=FN[fk].ser, G=FN[gk].ser;
    out.innerHTML=`Dirichlet 级数：Σ f(n)n<sup>−s</sup> = ${F}，Σ g(n)n<sup>−s</sup> = ${G}，所以 Σ (f∗g)(n)n<sup>−s</sup> = (${F})·(${G})`+
      (match?` = <b style="color:${ACC}">${FN[match].ser}</b>。<br>识别结果（前 ${M} 项逐一核对）：<b style="color:${ACC}">${FN[fk].name} ∗ ${FN[gk].name} = ${FN[match].name}</b>。`
        :`。<br>f ∗ g 不在列表中的 ${keys.length} 个函数里${isMult(h)?'，但它是积性函数（可由欧拉乘积相乘看出）':''}。`);
    // 展开
    const n=ex; const terms=[]; const nums=[];
    for(let d=1;d<=n;d++) if(n%d===0){terms.push(`f(${d})g(${n/d})`); nums.push(`${showP(f[d])}·${showP(g[n/d])}`);}
    exp.innerHTML=`(f∗g)(${n}) = Σ<sub>d|${n}</sub> f(d)g(${n}/d) = ${terms.join(' + ')}<br>　　= ${nums.join(' + ')} = <b style="color:${ACC}">${show(h[n])}</b>`;
  }
  function isMult(h){ if(Math.abs(h[1]-1)>1e-9) return false; for(let a=2;a<=14;a++) for(let b=2;b<=14;b++){ if(gcd(a,b)===1 && Math.abs(h[a*b]-h[a]*h[b])>1e-6) return false;} return true; }
  function gcd(a,b){while(b){[a,b]=[b,a%b];}return a;}
  draw();
});

// =====================================================================
// (3) 复平面上的欧拉乘积
// =====================================================================
GRHW.register('ch08-complex',(root,H)=>{
  const ps=primesUpTo(1000000);
  let sig=1.5, t=5, P=500, showSum=true;
  const W=720, Ht=420; const {ctx}=H.canvas(root,W,Ht);
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  const s1=H.slider(root,'σ = Re s',0.3,3,0.01,sig,v=>{sig=v;draw();});
  const s2=H.slider(root,'t = Im s',0,30,0.0001,t,v=>{t=v;draw();});
  const s3=H.slider(root,'P（乘到不超过 P 的素数）',2,5000,1,P,v=>{P=v;draw();});
  const zl=H.el(root,'label','ctl'); const zc=document.createElement('input'); zc.type='checkbox'; zc.checked=true; zl.appendChild(zc); zl.appendChild(document.createTextNode(' 同时画出部分和 Σ_{n≤P} n⁻ˢ（蓝）')); zc.onchange=()=>{showSum=zc.checked;draw();};
  let zoom=false; const zl2=H.el(root,'label','ctl'); const zc2=document.createElement('input'); zc2.type='checkbox'; zl2.appendChild(zc2); zl2.appendChild(document.createTextNode(' 放大：画面只框住第 10 个素数以后的部分积和 ζ(s)（看清尾部）')); zc2.onchange=()=>{zoom=zc2.checked;draw();};
  const pre=H.el(root,'div','ctl'); pre.style.fontSize='.85em';
  for(const [lab,a,b] of [['1.5 + 5i',1.5,5],['2 + 5i',2,5],['1.1 + 20i',1.1,20],['1 + 5i（σ = 1）',1,5],['第一个零点 ½ + 14.1347i',0.5,14.1347],['0.8 + 10i',0.8,10]]){
    const bt=document.createElement('button'); bt.textContent=lab; bt.onclick=()=>{s1.set(a);s2.set(b);}; pre.appendChild(bt);
  }
  function draw(){
    lab(s1,sig.toFixed(2)); lab(s2,t.toFixed(4)); lab(s3,String(P));
    const s=[sig,t];
    const prod=[[1,0]]; let E=[1,0];
    for(const p of ps){ if(p>P) break; const ps_=npow(p,s); E=cdiv(E,[1-ps_[0],-ps_[1]]); prod.push(E); }
    const sum=[[0,0]]; let S=[0,0];
    if(showSum) for(let n=1;n<=P;n++){S=cadd(S,npow(n,s)); sum.push(S);}
    const nearPole=Math.hypot(sig-1,t)<0.08; const Z=nearPole?null:zetaEM(s);
    // 视窗
    const pts=(zoom&&prod.length>12)?prod.slice(10):prod.slice(); if(Z) pts.push(Z); if(sig<=1&&!zoom) pts.push([0,0]);
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    for(const q of pts){x0=Math.min(x0,q[0]);x1=Math.max(x1,q[0]);y0=Math.min(y0,q[1]);y1=Math.max(y1,q[1]);}
    const pad=0.1*Math.max(x1-x0,y1-y0,0.2); x0-=pad;x1+=pad;y0-=pad;y1+=pad;
    const sc=Math.min((W-40)/(x1-x0),(Ht-40)/(y1-y0));
    const mx=W/2-(x0+x1)/2*sc, my=Ht/2+(y0+y1)/2*sc;
    const T=q=>[mx+q[0]*sc,my-q[1]*sc];
    ctx.clearRect(0,0,W,Ht);
    ctx.strokeStyle='#ddd'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,my); ctx.lineTo(W,my); ctx.moveTo(mx,0); ctx.lineTo(mx,Ht); ctx.stroke();
    ctx.fillStyle='#888'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    const o=T([0,0]); ctx.fillText('0',o[0]-8,o[1]+14);
    const u=T([1,0]); ctx.fillRect(u[0]-0.5,u[1]-4,1,8); ctx.fillText('1',u[0],u[1]+15);
    if(showSum){ ctx.strokeStyle='rgba(29,78,216,0.45)'; ctx.lineWidth=1; ctx.beginPath(); sum.forEach((q,i)=>{const a=T(q); i?ctx.lineTo(a[0],a[1]):ctx.moveTo(a[0],a[1]);}); ctx.stroke(); }
    ctx.lineWidth=1.6;
    for(let i=0;i<prod.length-1;i++){const fr=i/Math.max(1,prod.length-2); ctx.strokeStyle=`rgba(138,59,18,${0.35+0.65*(1-fr)})`; const a=T(prod[i]), b=T(prod[i+1]); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke();}
    for(let i=1;i<Math.min(prod.length,5);i++){const a=T(prod[i]); ctx.beginPath(); ctx.arc(a[0],a[1],3,0,2*Math.PI); ctx.fillStyle=ACC; ctx.fill(); ctx.fillStyle=ACC; ctx.font='10px sans-serif'; ctx.fillText('p='+ps[i-1],a[0]+14,a[1]-6);}
    const e=T(E); ctx.beginPath(); ctx.arc(e[0],e[1],4.5,0,2*Math.PI); ctx.fillStyle=ACC2; ctx.fill();
    ctx.textAlign='left'; ctx.font='12px sans-serif'; ctx.fillStyle=ACC2; ctx.fillText('E_P(s)',e[0]+7,e[1]+14);
    if(Z){const z=T(Z); ctx.strokeStyle=GREEN; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(z[0],z[1],7,0,2*Math.PI); ctx.stroke(); ctx.fillStyle=GREEN; ctx.font='bold 12px sans-serif'; ctx.fillText('ζ(s)',z[0]+9,z[1]-9);}
    const np=prod.length-1;
    let msg=`s = ${fmt(sig,2)} + ${fmt(t,4)}i，乘到 P = ${P}（${np} 个素数）。部分积 E<sub>P</sub>(s) ≈ ${fmt(E[0],4)} ${E[1]<0?'−':'+'} ${fmt(Math.abs(E[1]),4)}i，|E<sub>P</sub>(s)| ≈ ${cabs(E).toPrecision(4)}。<br>`;
    if(Z){
      msg+=`<span style="color:${GREEN}">ζ(s) ≈ ${fmt(Z[0],4)} ${Z[1]<0?'−':'+'} ${fmt(Math.abs(Z[1]),4)}i</span>，|E<sub>P</sub>(s) − ζ(s)| ≈ ${cabs(csub(E,Z)).toPrecision(3)}。`;
      if(sig>1+1e-9) msg+=` σ > 1：乘积绝对收敛，误差不超过 Σ<sub>n>P</sub> n<sup>−σ</sup> ≈ ${(Math.pow(P,1-sig)/(sig-1)).toPrecision(3)}，部分积不会碰到 0。`;
      else msg+=` σ ≤ 1：Σ<sub>p</sub> p<sup>−σ</sup> 发散，乘积不再绝对收敛，部分积的行为难以控制。${cabs(Z)<1e-3?'这里 ζ(s) ≈ 0，但每个因子都不为零；部分积在 0 附近游荡、时近时远（这只是有限范围内的观察，部分积的长远行为是未解决的问题）。':''}`;
    } else msg+='s 太靠近 ζ 的极点 s = 1，不画 ζ(s)。';
    out.innerHTML=msg;
  }
  draw();
});
})();
