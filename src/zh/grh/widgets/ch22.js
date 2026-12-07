// 第 22 章交互演示：基本域拉回、q 展开与 Eisenstein 同余、|Δ(τ)|·Im(τ)^6 的模不变性
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GREY='#9aa0a6';
  const SQ3=Math.sqrt(3)/2;
  // ---------- 复数小工具 ----------
  const C=(re,im)=>({re,im});
  const add=(a,b)=>C(a.re+b.re,a.im+b.im);
  const mulc=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);
  const divc=(a,b)=>{const d=b.re*b.re+b.im*b.im;return C((a.re*b.re+a.im*b.im)/d,(a.im*b.re-a.re*b.im)/d);};
  const abs2=a=>a.re*a.re+a.im*a.im;
  // 分式线性变换 g=[a,b,c,d] 作用在 z 上；z=null 表示 ∞
  function mob(g,z){
    const [a,b,c,d]=g;
    if(z===null) return c===0?null:C(a/c,0);
    const den=C(c*z.re+d,c*z.im);
    if(abs2(den)<1e-24) return null;
    return divc(C(a*z.re+b,a*z.im),den);
  }
  const matmul=(g,h)=>[g[0]*h[0]+g[1]*h[2],g[0]*h[1]+g[1]*h[3],g[2]*h[0]+g[3]*h[2],g[2]*h[1]+g[3]*h[3]];
  const inv=g=>[g[3],-g[1],-g[2],g[0]];
  const fmt=(x,k)=>{const s=x.toFixed(k===undefined?3:k);return s.startsWith('-')?'−'+s.slice(1):s;};
  const fz=(z,k)=>fmt(z.re,k)+(z.im<0?' − ':' + ')+fmt(Math.abs(z.im),k)+'i';
  const fi=n=>n<0?'−'+(-n):''+n;
  const fmat=g=>'('+fi(g[0])+', '+fi(g[1])+'; '+fi(g[2])+', '+fi(g[3])+')';
  // 双曲测地线：两点（第二点可以是实轴上的点或 ∞）之间的采样点
  function geo(p,q,n){
    n=n||48;
    if(p===null){const t=p;p=q;q=t;}
    if(q===null) return [p,C(p.re,60)];
    if(Math.abs(p.re-q.re)<1e-12) return [p,q];
    const x0=(abs2(p)-abs2(q))/(2*(p.re-q.re));
    const R=Math.sqrt((p.re-x0)**2+p.im**2);
    const t1=Math.atan2(p.im,p.re-x0),t2=Math.atan2(q.im,q.re-x0);
    const pts=[];
    for(let i=0;i<=n;i++){const t=t1+(t2-t1)*i/n;pts.push(C(x0+R*Math.cos(t),R*Math.sin(t)));}
    return pts;
  }
  const RHO=C(-0.5,SQ3), RHO1=C(0.5,SQ3);
  // 预先算出一批 SL2(Z) 元素对基本域边界的像（灰色镶嵌）
  const TILES=(function(){
    const B=6,seen=new Set(),edges=[];
    for(let a=-B;a<=B;a++)for(let b=-B;b<=B;b++)for(let c=-B;c<=B;c++)for(let d=-B;d<=B;d++){
      if(a*d-b*c!==1)continue;
      const g=[a,b,c,d];const v=[mob(g,RHO),mob(g,RHO1),mob(g,null)];
      for(const [i,j] of [[0,1],[0,2],[1,2]]){
        const p=v[i],q=v[j];
        const key=[p,q].map(z=>z===null?'inf':z.re.toFixed(5)+','+z.im.toFixed(5)).sort().join('|');
        if(seen.has(key))continue;seen.add(key);
        edges.push(geo(p,q));
      }
    }
    return edges;
  })();
  function tilePolygon(g){
    // 基本域在 g 下的像：三个顶点 gρ, g(ρ+1), g∞ 之间的测地三角形
    const a=mob(g,RHO),b=mob(g,RHO1),c=mob(g,null);
    let pts=[];
    const pushAll=arr=>{for(const z of arr)pts.push(z);};
    pushAll(geo(a,b));
    if(c===null){pts.push(C(b.re,60));pts.push(C(a.re,60));}
    else{pushAll(geo(b,c));pushAll(geo(c,a));}
    return pts;
  }
  // 约化算法：返回步骤列表与累积矩阵
  function reduce(z){
    let g=[1,0,0,1];const steps=[{z,lab:'起点'}];
    for(let it=0;it<80;it++){
      const n=Math.floor(z.re+0.5);
      if(n!==0){z=C(z.re-n,z.im);g=matmul([1,-n,0,1],g);steps.push({z,lab:'T'+sup(-n),kind:'T'});}
      if(abs2(z)<1-1e-12){z=divc(C(-1,0),z);g=matmul([0,-1,1,0],g);steps.push({z,lab:'S',kind:'S'});}
      else break;
    }
    return {steps,g,z};
  }
  function sup(n){const m={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};return n===1?'':String(n).split('').map(c=>m[c]).join('');}
  function button(parent,label,on){const b=document.createElement('button');b.textContent=label;b.addEventListener('click',on);parent.appendChild(b);return b;}

  // ---------- 演示 1：把点拉回基本域 ----------
  GRHW.register('ch22-reduce',(root,H)=>{
    const cv=H.canvas(root,720,400);const {ctx,w:W,h:Hh}=cv;
    const X0=-2.4,X1=3.6,SC=W/(X1-X0),OY=Hh-22;
    const P=z=>[(z.re-X0)*SC,OY-z.im*SC];
    const Q=(x,y)=>C(x/SC+X0,(OY-y)/SC);
    let tau=C(2.7,0.05);
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span',null,'试试这些起点：');
    for(const [lab,z] of [['0.3+0.1i',C(0.3,0.1)],['2.7+0.05i',C(2.7,0.05)],['0.83+0.11i',C(0.83,0.11)],['−0.47+0.03i',C(-0.47,0.03)],['0.5+0.866i (ρ+1)',C(0.5,SQ3)]])
      button(ctl,lab,()=>{tau=z;draw();});
    const out=H.el(root,'div','out');out.style.cssText='margin:.3em 0;line-height:1.6;font-size:.95em';
    function poly(pts,fill,stroke,lw){
      ctx.beginPath();pts.forEach((z,i)=>{const [x,y]=P(C(z.re,Math.min(z.im,40)));i?ctx.lineTo(x,y):ctx.moveTo(x,y);});
      if(fill){ctx.closePath();ctx.fillStyle=fill;ctx.fill();}
      if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=lw||1;ctx.stroke();}
    }
    function arrow(a,b,col){
      const [x1,y1]=P(a),[x2,y2]=P(b);
      ctx.strokeStyle=col;ctx.lineWidth=1.8;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
      const an=Math.atan2(y2-y1,x2-x1),L=8;
      ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-L*Math.cos(an-0.4),y2-L*Math.sin(an-0.4));ctx.lineTo(x2-L*Math.cos(an+0.4),y2-L*Math.sin(an+0.4));ctx.closePath();ctx.fill();
    }
    function draw(){
      ctx.clearRect(0,0,W,Hh);
      const R=reduce(tau);
      ctx.save();ctx.beginPath();ctx.rect(0,0,W,OY);ctx.clip();
      poly(tilePolygon([1,0,0,1]),'rgba(194,98,12,0.18)');
      poly(tilePolygon(inv(R.g)),'rgba(29,78,216,0.22)',BLUE,1.4);
      for(const e of TILES) poly(e,null,'#c4c8cc',0.8);
      poly(tilePolygon([1,0,0,1]),null,ACC,1.6);
      ctx.restore();
      ctx.strokeStyle=INK;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,OY);ctx.lineTo(W,OY);ctx.stroke();
      ctx.fillStyle=INK;ctx.font='11px sans-serif';ctx.textAlign='center';
      for(let k=-2;k<=3;k++){const [x]=P(C(k,0));ctx.fillText(fi(k),x,OY+14);}
      ctx.textAlign='left';ctx.fillStyle=ACC;ctx.font='bold 14px sans-serif';
      {const [x,y]=P(C(-0.08,1.9));ctx.fillText('𝓕',x,y);}
      ctx.font='12px sans-serif';
      // 路径
      const st=R.steps;
      for(let i=1;i<st.length;i++){
        const a=st[i-1].z,b=st[i].z;
        if(a.im>2.8&&b.im>2.8)continue;
        arrow(a,b,st[i].kind==='S'?GREEN:BLUE);
      }
      st.forEach((s,i)=>{const [x,y]=P(s.z);if(y<0)return;ctx.fillStyle=i===0?ACC2:(i===st.length-1?ACC:INK);ctx.beginPath();ctx.arc(x,y,i===0?6:3.5,0,2*Math.PI);ctx.fill();});
      ctx.fillStyle='#57606a';ctx.font='12px sans-serif';
      ctx.fillText('拖动橙色点 τ₀。蓝箭头：平移 Tⁿ；绿箭头：S: τ ↦ −1/τ。浅蓝三角形是 τ₀ 所在的那一块 γ⁻¹𝓕',10,16);
      let s='<b>约化步骤</b>（共 '+(st.length-1)+' 步）：';
      s+=st.slice(1).map((x,i)=>(i+1)+'. '+x.lab+' → '+fz(x.z)).join('；　');
      if(st.length===1)s+='τ₀ 已经在 𝓕 里。';
      s+='<br>合起来 γ = '+fmat(R.g)+'，γτ₀ = '+fz(R.z,4)+'，Im 从 '+fmt(tau.im,4)+' 升到 '+fmt(R.z.im,4)+'。';
      s+=' 每个 S 步之前都有 |τ| < 1，所以 S 使 Im 严格变大：Im(−1/τ) = Im τ/|τ|²。';
      out.innerHTML=s;
    }
    let drag=false;
    const pos=e=>{const r=cv.c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*Hh/r.height];};
    cv.c.style.touchAction='none';
    cv.c.addEventListener('pointerdown',e=>{drag=true;cv.c.setPointerCapture(e.pointerId);const [x,y]=pos(e);const z=Q(x,y);if(z.im>0.01){tau=z;draw();}});
    cv.c.addEventListener('pointermove',e=>{if(!drag)return;const [x,y]=pos(e);const z=Q(x,y);if(z.im>0.01){tau=z;draw();}});
    cv.c.addEventListener('pointerup',()=>{drag=false;});
    draw();
  });

  // ---------- 演示 2：q 展开系数与 Eisenstein 同余 ----------
  GRHW.register('ch22-qexp',(root,H)=>{
    const NMAX=40;
    function sigma(k,n){let s=0n;const K=BigInt(k);for(let d=1;d<=n;d++)if(n%d===0)s+=BigInt(d)**K;return s;}
    function mul(a,b,N){const c=new Array(N+1).fill(0n);for(let i=0;i<=N;i++){if(a[i]===0n)continue;for(let j=0;i+j<=N;j++)c[i+j]+=a[i]*b[j];}return c;}
    // −2k/B_k（整数情形）与 B_k/k 分子的素因子
    const EIS={4:240n,6:-504n,8:480n,10:-264n,14:-24n};
    const INFO={12:{B:'−691/2730',c0:'691/65520',ps:[691],other:'Δ'},16:{B:'−3617/510',c0:'3617/16320',ps:[3617],other:'Δ·E₄'},
      18:{B:'43867/798',c0:'−43867/28728',ps:[43867],other:'Δ·E₆'},20:{B:'−174611/330',c0:'174611/13200',ps:[283,617],other:'Δ·E₈'},
      22:{B:'854513/138',c0:'−77683/552',ps:[131,593],other:'Δ·E₁₀'},26:{B:'8553103/6',c0:'−657931/24',ps:[657931],other:'Δ·E₁₄'}};
    const E=k=>{const a=[1n];for(let n=1;n<=NMAX;n++)a.push(EIS[k]*sigma(k-1,n));return a;};
    const E4=E(4),E6=E(6);
    const E43=mul(mul(E4,E4,NMAX),E4,NMAX),E62=mul(E6,E6,NMAX);
    const DEL=E43.map((x,i)=>{const d=x-E62[i];return d/1728n;});
    const divOK=E43.every((x,i)=>(x-E62[i])%1728n===0n);
    // 乘积 q∏(1−qⁿ)²⁴
    let PR=new Array(NMAX+1).fill(0n);PR[1]=1n;
    for(let n=1;n<=NMAX;n++)for(let r=0;r<24;r++){for(let i=NMAX;i>=n;i--)PR[i]-=PR[i-n];}
    const prodOK=PR.every((x,i)=>x===DEL[i]);
    let k=12,N=16;
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span',null,'权 k = ');
    const btns={};
    for(const kk of [12,16,18,20,22,26])btns[kk]=button(ctl,''+kk,()=>{k=kk;modInp.value=INFO[k].ps[0];draw();});
    const sl=H.slider(root,'显示前 N 项，N =',4,NMAX,1,N,v=>{N=v;draw();});
    const ctl2=H.el(root,'div','ctl');
    const lab=document.createElement('label');lab.textContent='检验模数 m = ';const modInp=document.createElement('input');modInp.type='number';modInp.value=691;modInp.style.width='8em';lab.appendChild(modInp);ctl2.appendChild(lab);
    modInp.addEventListener('change',draw);
    H.el(ctl2,'span',null,'（试试 691、13、2、3、7……）');
    const head=H.el(root,'div','out');head.style.cssText='margin:.35em 0;line-height:1.6';
    const tbl=H.el(root,'div');tbl.style.cssText='max-height:330px;overflow:auto;border:1px solid #d0d7de;border-radius:6px';
    function draw(){
      for(const kk in btns)btns[kk].style.fontWeight=(+kk===k)?'bold':'normal';
      const inf=INFO[k];
      const f=k===12?DEL:mul(DEL,E(k-12),NMAX);
      let m;try{m=BigInt(modInp.value);}catch(e){m=691n;}
      if(m<2n)m=2n;
      let fails=[];
      for(let n=1;n<=NMAX;n++){const d=(sigma(k-1,n)-f[n])%m;if(d!==0n)fails.push(n);}
      let s='E₄ = 1 + 240q + 2160q² + 6720q³ + …，E₆ = 1 − 504q − 16632q² − …；';
      s+='Δ = (E₄³ − E₆²)/1728：'+(divOK?'各项都被 1728 整除':'不整除！')+'，并且与乘积 q∏(1−qⁿ)²⁴ 的前 '+NMAX+' 项'+(prodOK?'完全一致 ✓':'不一致 ✗')+'。<br>';
      s+='k = '+k+'：B<sub>'+k+'</sub> = '+inf.B+'，归一化 Eisenstein 级数 −B<sub>k</sub>/(2k) + Σσ<sub>'+(k-1)+'</sub>(n)qⁿ 的常数项是 '+inf.c0+'，分子的素因子 '+inf.ps.join('、')+'。';
      s+='S<sub>'+k+'</sub> 是 1 维的，由 f = '+inf.other+' = q '+(f[2]<0n?'− '+(-f[2]):'+ '+f[2])+'q² '+(f[3]<0n?'− '+(-f[3]):'+ '+f[3])+'q³ + … 张成。<br>';
      s+='<b>a<sub>n</sub>(f) ≡ σ<sub>'+(k-1)+'</sub>(n) (mod '+m+')</b>：'+(fails.length===0?'<span style="color:'+GREEN+'">对全部 n ≤ '+NMAX+' 成立 ✓</span>':'<span style="color:#b42318">不成立，例如 n = '+fails.slice(0,8).join(', ')+(fails.length>8?' …':'')+'（共 '+fails.length+' 个 n 失败）</span>');
      head.innerHTML=s;
      let h='<table style="width:100%;border-collapse:collapse;font-size:.88em;font-variant-numeric:tabular-nums"><tr style="background:#f6f8fa"><th>n</th><th>σ<sub>'+(k-1)+'</sub>(n)</th><th>a<sub>n</sub>('+inf.other+')</th><th>(σ − a<sub>n</sub>) mod '+m+'</th></tr>';
      for(let n=1;n<=N;n++){
        const sg=sigma(k-1,n),a=f[n];let r=(sg-a)%m;if(r<0n)r+=m;
        h+='<tr style="border-top:1px solid #eaeef2"><td style="text-align:center">'+n+'</td><td style="text-align:right;padding:0 .5em">'+sg+'</td><td style="text-align:right;padding:0 .5em">'+(a<0n?'−'+(-a):a)+'</td><td style="text-align:center;color:'+(r===0n?GREEN:'#b42318')+'">'+r+'</td></tr>';
      }
      tbl.innerHTML=h+'</table>';
    }
    sl.fire();
  });

  // ---------- 演示 3：|Δ(τ)|·Im(τ)^6 的不变性 ----------
  GRHW.register('ch22-delta',(root,H)=>{
    const cv=H.canvas(root,720,330);const {ctx,w:W,h:Hh}=cv;
    const X0=-1.5,X1=1.5,YMIN=0.05,YMAX=1.6,PADB=18;
    const SCX=W/(X1-X0),SCY=(Hh-PADB)/(YMAX-YMIN);
    const P=z=>[(z.re-X0)*SCX,(Hh-PADB)-(z.im-YMIN)*SCY];
    const Q=(x,y)=>C(x/SCX+X0,((Hh-PADB)-y)/SCY+YMIN);
    // ln|Δ(τ)| = −2πy + 24 Σ ln|1 − qⁿ|
    function logDelta(z){
      const r=Math.exp(-2*Math.PI*z.im),th=2*Math.PI*z.re;
      let s=-2*Math.PI*z.im;let qr=r,qth=th;
      for(let n=1;n<4000;n++){
        const re=1-qr*Math.cos(qth),im=-qr*Math.sin(qth);
        s+=12*Math.log(re*re+im*im);
        qr*=r;qth+=th;if(qr<1e-17)break;
      }
      return s;
    }
    let mode=1,sel=C(0.1,1.2);
    const ctl=H.el(root,'div','ctl');
    const b1=button(ctl,'画 |Δ(τ)|·Im(τ)⁶',()=>{mode=1;render();});
    const b2=button(ctl,'只画 |Δ(τ)|',()=>{mode=0;render();});
    H.el(ctl,'span',null,'　点击图中任一点，看它在几个模变换下的像');
    const out=H.el(root,'div');out.style.cssText='margin:.3em 0';
    let img=null;
    function render(){
      b1.style.fontWeight=mode?'bold':'normal';b2.style.fontWeight=mode?'normal':'bold';
      const step=3,nx=Math.ceil(W/step),ny=Math.ceil((Hh-PADB)/step);
      const vals=new Float64Array(nx*ny);let lo=Infinity,hi=-Infinity;
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        const z=Q(i*step+step/2,j*step+step/2);
        let v=logDelta(z)/Math.LN10;if(mode)v+=6*Math.log10(z.im);
        vals[j*nx+i]=v;
      }
      if(mode){lo=-4.2;hi=Math.log10(0.0021);}else{lo=-4.5;hi=6;}
      ctx.clearRect(0,0,W,Hh);
      for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){
        let t=(vals[j*nx+i]-lo)/(hi-lo);t=Math.max(0,Math.min(1,t));
        // 由浅到深：#fbf6f0 → #8a3b12
        const r=Math.round(251+(138-251)*t),g=Math.round(246+(59-246)*t),b=Math.round(240+(18-240)*t);
        ctx.fillStyle='rgb('+r+','+g+','+b+')';ctx.fillRect(i*step,j*step,step,step);
      }
      ctx.save();ctx.beginPath();ctx.rect(0,0,W,Hh-PADB);ctx.clip();
      for(const e of TILES){ctx.beginPath();e.forEach((z,i)=>{const [x,y]=P(C(z.re,Math.min(z.im,40)));i?ctx.lineTo(x,y):ctx.moveTo(x,y);});ctx.strokeStyle='rgba(31,35,40,0.35)';ctx.lineWidth=0.8;ctx.stroke();}
      ctx.restore();
      ctx.fillStyle=INK;ctx.font='11px sans-serif';ctx.textAlign='center';
      for(const x of [-1,-0.5,0,0.5,1]){const [X]=P(C(x,0));ctx.fillText(x===-0.5?'−½':x===0.5?'½':fi(x),X,Hh-4);}
      ctx.textAlign='left';
      img=ctx.getImageData(0,0,cv.c.width,cv.c.height);
      pick();
    }
    const GAMMAS=[['τ（恒等）',[1,0,0,1]],['S',[0,-1,1,0]],['TS',[1,-1,1,0]],['T⁻¹S',[-1,-1,1,0]],['STS',[-1,0,1,-1]],['ST⁻¹S',[-1,0,-1,-1]],['ST²',[0,-1,1,2]],['ST⁻²',[0,-1,1,-2]],['ST²S',[-1,0,2,-1]],['ST⁻²S',[-1,0,-2,-1]]];
    function pick(){
      if(img)ctx.putImageData(img,0,0);
      let rows='<table style="width:100%;border-collapse:collapse;font-size:.88em;font-variant-numeric:tabular-nums"><tr style="background:#f6f8fa"><th>γ</th><th>γτ</th><th>|Δ(γτ)|</th><th>Im(γτ)⁶</th><th>|Δ|·Im⁶</th></tr>';
      for(const [nm,g] of GAMMAS){
        const z=mob(g,sel);if(z===null||z.im<0.03)continue;
        const ld=logDelta(z),D=Math.exp(ld),y6=Math.pow(z.im,6);
        const vis=z.re>X0&&z.re<X1&&z.im>YMIN&&z.im<YMAX;
        if(vis){const [x,y]=P(z);ctx.fillStyle=nm==='τ（恒等）'?ACC2:BLUE;ctx.strokeStyle='#fff';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(x,y,nm==='τ（恒等）'?6:4.5,0,2*Math.PI);ctx.fill();ctx.stroke();
          ctx.fillStyle=INK;ctx.font='11px sans-serif';ctx.fillText(nm,x+7,y-6);}
        const e=v=>{if(v===0)return '0';const ex=Math.floor(Math.log10(v));if(ex>=-3&&ex<4)return v.toPrecision(5);return (v/Math.pow(10,ex)).toFixed(4)+'×10^'+fi(ex);};
        rows+='<tr style="border-top:1px solid #eaeef2'+(vis?'':';color:#8c959f')+'"><td style="text-align:center">'+nm+'</td><td style="text-align:center">'+fz(z,4)+'</td><td style="text-align:right;padding:0 .5em">'+e(D)+'</td><td style="text-align:right;padding:0 .5em">'+e(y6)+'</td><td style="text-align:right;padding:0 .5em"><b>'+e(D*y6)+'</b></td></tr>';
      }
      out.innerHTML=rows+'</table><div class="out" style="margin-top:.3em">'+(mode?'颜色是 log₁₀(|Δ(τ)|·Im(τ)⁶)：每一块灰线围成的三角形里，图案都是基本域里图案的一份拷贝。':'颜色是 log₁₀|Δ(τ)|：|Δ| 本身并不在 S 下不变，越靠近实轴越大，图案不再逐块重复。')+' 表中第三列 |Δ| 相差很多个数量级，乘上 Im⁶ 之后完全相同（灰色行是图外的点）。</div>';
    }
    const pos=e=>{const r=cv.c.getBoundingClientRect();return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*Hh/r.height];};
    cv.c.addEventListener('click',e=>{const [x,y]=pos(e);const z=Q(x,y);if(z.im>0.02){sel=z;pick();}});
    render();
  });
})();
