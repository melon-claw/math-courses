// Chapter 25 demos: the finite Weil representation, a finite seesaw toy, a sketch of the lift chain
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46';
  const SUB='₀₁₂₃₄₅₆₇₈₉';
  function sub(n){return String(n).split('').map(c=>SUB[+c]).join('');}
  function mod(a,p){return ((a%p)+p)%p;}

  // ---------- complex matrix helpers (matrix = {re:Float64Array, im:Float64Array, n}) ----------
  function cm(n){return {n,re:new Float64Array(n*n),im:new Float64Array(n*n)};}
  function eye(n){const A=cm(n);for(let i=0;i<n;i++)A.re[i*n+i]=1;return A;}
  function mul(A,B){const n=A.n,C=cm(n);
    for(let i=0;i<n;i++)for(let k=0;k<n;k++){const ar=A.re[i*n+k],ai=A.im[i*n+k];if(ar===0&&ai===0)continue;
      for(let j=0;j<n;j++){const br=B.re[k*n+j],bi=B.im[k*n+j];C.re[i*n+j]+=ar*br-ai*bi;C.im[i*n+j]+=ar*bi+ai*br;}}
    return C;}
  function scal(A,zr,zi){const C=cm(A.n);for(let i=0;i<A.n*A.n;i++){C.re[i]=A.re[i]*zr-A.im[i]*zi;C.im[i]=A.re[i]*zi+A.im[i]*zr;}return C;}
  function pw(A,k){let R=eye(A.n);for(let i=0;i<k;i++)R=mul(R,A);return R;}
  function close(A,B,tol){tol=tol||1e-8;for(let i=0;i<A.n*A.n;i++){if(Math.abs(A.re[i]-B.re[i])>tol||Math.abs(A.im[i]-B.im[i])>tol)return false;}return true;}
  function inv2(p){return (p+1)/2;}
  function legendre(a,p){a=mod(a,p);if(a===0)return 0;let r=1,b=a,e=(p-1)/2;while(e>0){if(e&1)r=r*b%p;b=b*b%p;e>>=1;}return r===1?1:-1;}

  function weilData(p,normalize){
    const h=inv2(p);
    const F=cm(p),T=cm(p);
    for(let x=0;x<p;x++)for(let y=0;y<p;y++){const t=-2*Math.PI*mod(x*y,p)/p;F.re[x*p+y]=Math.cos(t)/Math.sqrt(p);F.im[x*p+y]=Math.sin(t)/Math.sqrt(p);}
    for(let x=0;x<p;x++){const t=2*Math.PI*mod(h*x*x,p)/p;T.re[x*p+x]=Math.cos(t);T.im[x*p+x]=Math.sin(t);}
    let gr=0,gi=0;for(let y=0;y<p;y++){const t=2*Math.PI*mod(h*y*y,p)/p;gr+=Math.cos(t);gi+=Math.sin(t);}
    gr/=Math.sqrt(p);gi/=Math.sqrt(p);
    const S=normalize?scal(F,gr,-gi):F;
    return {p,F,T,S,gr,gi};
  }
  function checks(W){
    const {p,S,T,F}=W,I=eye(p),res={};
    const P=cm(p);for(let x=0;x<p;x++)P.re[x*p+mod(-x,p)]=1;
    res.S4=close(pw(S,4),I);
    const ST3=pw(mul(S,T),3),S2=mul(S,S);
    res.ST3=close(ST3,S2);
    // ratio in (ST)^3 = c·S^2
    let k=0;for(let i=0;i<p*p;i++)if(Math.abs(S2.re[i])+Math.abs(S2.im[i])>0.5){k=i;break;}
    const dr=S2.re[k],di=S2.im[k],nr=ST3.re[k],ni=ST3.im[k],dd=dr*dr+di*di;
    res.ratio=[(nr*dr+ni*di)/dd,(ni*dr-nr*di)/dd];
    res.Tp=close(pw(T,p),I);
    const lg=legendre(p-1,p);res.lg=lg;
    res.S2P=close(S2,scal(P,lg,0));
    res.S2Pany=close(S2,P)||close(S2,scal(P,-1,0))||close(S2,scal(P,0,1))||close(S2,scal(P,0,-1));
    // Heisenberg: F T_a F^{-1} = M_a
    let heis=true;const Finv=cm(p);for(let i=0;i<p;i++)for(let j=0;j<p;j++){Finv.re[i*p+j]=F.re[j*p+i];Finv.im[i*p+j]=-F.im[j*p+i];}
    for(let a=0;a<p;a++){const Ta=cm(p),Ma=cm(p);for(let x=0;x<p;x++){Ta.re[x*p+mod(x+a,p)]=1;const t=2*Math.PI*mod(a*x,p)/p;Ma.re[x*p+x]=Math.cos(t);Ma.im[x*p+x]=Math.sin(t);}
      if(!close(mul(mul(F,Ta),Finv),Ma))heis=false;}
    res.heis=heis;
    // homomorphism property on all of SL2(F_p): BFS
    const key=g=>g.join(',');
    const m2=(A,B)=>[mod(A[0]*B[0]+A[1]*B[2],p),mod(A[0]*B[1]+A[1]*B[3],p),mod(A[2]*B[0]+A[3]*B[2],p),mod(A[2]*B[1]+A[3]*B[3],p)];
    const gS=[0,p-1,1,0],gT=[1,1,0,1];
    const rep=new Map();rep.set(key([1,0,0,1]),{g:[1,0,0,1],M:I});const q=[[1,0,0,1]];let hom=true;
    while(q.length){const g=q.pop();const Mg=rep.get(key(g)).M;
      for(const [gg,M] of [[gS,S],[gT,T]]){const h=m2(g,gg),Mh=mul(Mg,M),kh=key(h);
        if(rep.has(kh)){if(hom&&!close(rep.get(kh).M,Mh,1e-7))hom=false;}else{rep.set(kh,{g:h,M:Mh});q.push(h);}}}
    res.size=rep.size;res.hom=hom;
    // dimension of the commutant
    res.comm=commutantDim([S,T],p);
    return res;
  }
  function commutantDim(Ms,n){
    // unknown A (n×n complex); equations A M − M A = 0, turned into a real linear system
    const N=n*n,cols=2*N,rows=[];
    for(const M of Ms){
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){
        const rr=new Float64Array(cols),ri=new Float64Array(cols);
        // (AM)_{ij} = Σ_k A_{ik} M_{kj}
        for(let k=0;k<n;k++){const mr=M.re[k*n+j],mi=M.im[k*n+j],u=i*n+k;
          rr[u]+=mr;rr[N+u]-=mi;ri[u]+=mi;ri[N+u]+=mr;}
        // −(MA)_{ij} = −Σ_k M_{ik} A_{kj}
        for(let k=0;k<n;k++){const mr=M.re[i*n+k],mi=M.im[i*n+k],u=k*n+j;
          rr[u]-=mr;rr[N+u]+=mi;ri[u]-=mi;ri[N+u]-=mr;}
        rows.push(rr,ri);
      }
    }
    // rank by Gaussian elimination
    let rank=0;const R=rows.length;
    for(let c=0;c<cols&&rank<R;c++){
      let piv=-1,best=1e-9;for(let r=rank;r<R;r++){const v=Math.abs(rows[r][c]);if(v>best){best=v;piv=r;}}
      if(piv<0)continue;[rows[rank],rows[piv]]=[rows[piv],rows[rank]];
      const pr=rows[rank],pv=pr[c];
      for(let r=0;r<R;r++){if(r===rank)continue;const f=rows[r][c]/pv;if(f===0)continue;const rw=rows[r];for(let cc=c;cc<cols;cc++)rw[cc]-=f*pr[cc];}
      rank++;
    }
    return (cols-rank)/2;
  }
  function hue(re,im){const a=Math.atan2(im,re);let d=a*180/Math.PI;if(d<0)d+=360;return d;}
  function phaseCell(ctx,x,y,s,re,im,scale){
    const r=Math.hypot(re,im)*scale;
    ctx.strokeStyle='#e3e3e3';ctx.lineWidth=1;ctx.strokeRect(x,y,s,s);
    if(r<1e-6)return;
    const rad=Math.min(1,r)*s*0.42;
    ctx.fillStyle=`hsl(${hue(re,im)},65%,55%)`;ctx.beginPath();ctx.arc(x+s/2,y+s/2,rad,0,2*Math.PI);ctx.fill();
    ctx.strokeStyle=INK;ctx.lineWidth=1.2;ctx.beginPath();ctx.moveTo(x+s/2,y+s/2);
    const a=Math.atan2(im,re);ctx.lineTo(x+s/2+rad*Math.cos(a),y+s/2-rad*Math.sin(a));ctx.stroke();
  }

  GRHW.register('ch25-weil',(root,H)=>{
    let p=5,norm=true,W=null,C=null,vec=null,word='';
    const sp=H.slider(root,'Prime p',3,7,2,5,v=>{p=v;rebuild();});
    const row=H.el(root,'div','ctl');
    const lab=document.createElement('label');const cb=document.createElement('input');cb.type='checkbox';cb.checked=true;
    lab.appendChild(cb);lab.appendChild(document.createTextNode(' normalise with γ̄: ω(S)=γ̄F (unticked: use F itself)'));row.appendChild(lab);
    cb.addEventListener('change',()=>{norm=cb.checked;rebuild();});
    const row2=H.el(root,'div','ctl');
    const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.marginRight='6px';b.addEventListener('click',fn);row2.appendChild(b);return b;};
    mk('Apply ω(S)',()=>{vec=apply(W.S,vec);word='S'+word;draw();});
    mk('Apply ω(T)',()=>{vec=apply(W.T,vec);word='T'+word;draw();});
    mk('Reset to δ₁ (1 at x=1)',()=>{resetDelta();draw();});
    mk('Reset to an even function',()=>{vec={re:new Float64Array(p),im:new Float64Array(p)};vec.re[1]=1;vec.re[p-1]=1;word='';draw();});
    const {ctx,w,h}=H.canvas(root,720,310);
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-line';
    function resetDelta(){vec={re:new Float64Array(p),im:new Float64Array(p)};vec.re[1%p]=1;word='';}
    function apply(M,v){const n=M.n,r={re:new Float64Array(n),im:new Float64Array(n)};
      for(let i=0;i<n;i++)for(let j=0;j<n;j++){const mr=M.re[i*n+j],mi=M.im[i*n+j];r.re[i]+=mr*v.re[j]-mi*v.im[j];r.im[i]+=mr*v.im[j]+mi*v.re[j];}return r;}
    function rebuild(){W=weilData(p,norm);C=checks(W);resetDelta();draw();}
    function draw(){
      ctx.clearRect(0,0,w,h);
      const cell=Math.min(30,210/p);
      // ω(S)
      let x0=20,y0=46;
      ctx.fillStyle=INK;ctx.font='bold 13px sans-serif';ctx.textAlign='left';
      ctx.fillText(norm?'ω(S) = γ̄·F (drawn times √p)':'F (drawn times √p)',x0,24);
      for(let i=0;i<p;i++)for(let j=0;j<p;j++)phaseCell(ctx,x0+j*cell,y0+i*cell,cell,W.S.re[i*p+j],W.S.im[i*p+j],Math.sqrt(p));
      ctx.fillStyle='#666';ctx.font='10px sans-serif';ctx.textAlign='center';
      for(let j=0;j<p;j++)ctx.fillText(String(j),x0+j*cell+cell/2,y0-4);
      ctx.textAlign='right';for(let i=0;i<p;i++)ctx.fillText(String(i),x0-3,y0+i*cell+cell/2+3);
      // ω(T)
      let x1=x0+p*cell+40;
      ctx.fillStyle=INK;ctx.font='bold 13px sans-serif';ctx.textAlign='left';ctx.fillText('ω(T): diagonal ψ(x²/2)',x1,24);
      for(let i=0;i<p;i++)for(let j=0;j<p;j++)phaseCell(ctx,x1+j*cell,y0+i*cell,cell,W.T.re[i*p+j],W.T.im[i*p+j],1);
      // current vector
      let x2=x1+p*cell+50,bw=150;
      ctx.fillStyle=INK;ctx.font='bold 13px sans-serif';ctx.fillText('current function f(x)',x2,24);
      ctx.font='11px sans-serif';ctx.fillStyle='#555';
      ctx.fillText(word?('applied: '+word.split('').join(' ')+' (right to left)'):'initial function',x2,40);
      const rh=Math.min(30,230/p);
      for(let i=0;i<p;i++){
        const yy=56+i*rh,re=vec.re[i],im=vec.im[i],m=Math.hypot(re,im);
        ctx.fillStyle='#666';ctx.textAlign='right';ctx.font='11px sans-serif';ctx.fillText('x='+i,x2+28,yy+rh/2+4);
        ctx.fillStyle='#f3f3f3';ctx.fillRect(x2+34,yy+3,bw,rh-6);
        if(m>1e-9){ctx.fillStyle=`hsl(${hue(re,im)},65%,55%)`;ctx.fillRect(x2+34,yy+3,bw*Math.min(1,m),rh-6);}
        ctx.fillStyle=INK;ctx.textAlign='left';ctx.fillText(fmt(re,im),x2+34+bw+6,yy+rh/2+4);
      }
      // colour wheel legend
      const lx=20,ly=y0+p*cell+30;
      ctx.font='11px sans-serif';ctx.fillStyle='#555';ctx.textAlign='left';
      ctx.fillText('colour and pointer = argument (red 1, yellow-green i, cyan −1, violet −i); circle size = modulus',lx,ly);
      for(let k=0;k<12;k++){const a=2*Math.PI*k/12;ctx.fillStyle=`hsl(${k*30},65%,55%)`;ctx.beginPath();ctx.arc(lx+8+k*18,ly+16,6,0,2*Math.PI);ctx.fill();}
      // text
      const g=`${fmt(W.gr,W.gi)}`;
      const ok=b=>b?'✓':'✗';
      out.textContent=
        `p = ${p}, γ = G/√p = ${g}, (−1/p) = ${C.lg}.\n`+
        `${ok(C.S4)} S⁴ = I    ${ok(C.Tp)} Tᵖ = I    ${ok(C.ST3)} (ST)³ = S²`+(C.ST3?'':` (actually (ST)³ = ${fmt(C.ratio[0],C.ratio[1])}·S²; the extra constant is exactly γ)`)+`\n`+
        (norm?`${ok(C.S2P)} S² = (−1/p)·[f(x)↦f(−x)], i.e. ω(−I)`:`F² = [f(x)↦f(−x)] (reflection)`)+`\n`+
        `${ok(C.heis)} Heisenberg relation: F·T_a·F⁻¹ = M_a (for all a)\n`+
        `${ok(C.hom)} walking through all ${C.size} elements of SL₂(F_${p}) via S and T, `+(C.hom?'the same element always gives the same operator: this is a group homomorphism.':'the same element gives different operators: without normalisation it is not a homomorphism (only up to constants).')+`\n`+
        `dimension of matrices commuting with both ω(S) and ω(T) = ${C.comm} (spanned by I and the reflection f(x)↦f(−x)); even functions ${(p+1)/2}-dimensional, odd ${(p-1)/2}-dimensional.`;
    }
    function fmt(re,im){const r=Math.abs(re)<5e-7?0:re,i=Math.abs(im)<5e-7?0:im;
      if(i===0)return r.toFixed(3);if(r===0)return (i<0?'−':'')+Math.abs(i).toFixed(3)+'i';
      return r.toFixed(3)+(i<0?' − ':' + ')+Math.abs(i).toFixed(3)+'i';}
    sp.fire();
  });

  // ---------- finite seesaw toy ----------
  function rng(seed){let s=seed>>>0;const step=()=>{s=(Math.imul(s,1664525)+1013904223)>>>0;return s;};for(let i=0;i<3;i++)step();return ()=>step();}
  function gen(seed,n){const r=rng(seed),a=[];for(let i=0;i<n;i++)a.push(((r()>>>16)%5)-2);return a;}
  function perms(n){const res=[];const a=[...Array(n).keys()];
    (function rec(k){if(k===n){res.push(a.slice());return;}for(let i=k;i<n;i++){[a[k],a[i]]=[a[i],a[k]];rec(k+1);[a[k],a[i]]=[a[i],a[k]];}})(0);
    return res.sort((x,y)=>{for(let i=0;i<n;i++)if(x[i]!==y[i])return x[i]-y[i];return 0;});}
  function sgn(pm){let s=1;for(let i=0;i<pm.length;i++)for(let j=i+1;j<pm.length;j++)if(pm[i]>pm[j])s=-s;return s;}
  const S3=perms(3),S4=perms(4);
  const G2=[[0,1,2,3],[0,1,3,2],[1,0,2,3],[1,0,3,2]];
  const G2name=['(id,id)','(id,sw)','(sw,id)','(sw,sw)'];
  const X0=[[1,0,1],[0,1,1],[1,1,0],[0,0,1]];

  GRHW.register('ch25-seesaw',(root,H)=>{
    let sc=1,sf=101,sF=201,colsym=false,fsgn=false;
    const row=H.el(root,'div','ctl');
    const mk=(t,fn)=>{const b=document.createElement('button');b.textContent=t;b.style.marginRight='6px';b.addEventListener('click',fn);row.appendChild(b);return b;};
    mk('New data φ',()=>{sc+=1;draw();});
    mk('New f',()=>{sf+=1;fsgn=false;draw();});
    mk('New F',()=>{sF+=1;draw();});
    mk('f = sign function',()=>{fsgn=true;draw();});
    const lab=document.createElement('label');const cb=document.createElement('input');cb.type='checkbox';
    lab.appendChild(cb);lab.appendChild(document.createTextNode(' data symmetric in columns'));row.appendChild(lab);
    cb.addEventListener('change',()=>{colsym=cb.checked;draw();});
    const box=H.el(root,'div');box.style.display='flex';box.style.flexWrap='wrap';box.style.gap='18px';box.style.alignItems='flex-start';
    const left=H.el(box,'div'),right=H.el(box,'div');
    const strip=H.el(root,'div');strip.style.marginTop='10px';
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-line';
    function cellStyle(td,bg,bold){td.style.border='1px solid #ddd';td.style.padding='3px 7px';td.style.textAlign='center';td.style.fontVariantNumeric='tabular-nums';if(bg)td.style.background=bg;if(bold)td.style.fontWeight='bold';}
    function draw(){
      let c=gen(sc,12);let Cm=[0,1,2,3].map(i=>[0,1,2].map(j=>c[3*i+j]));
      if(colsym)Cm=Cm.map(r=>[r[0],r[0],r[0]]);
      const theta2=(sig,t1,t2)=>{let s=0;for(let i=0;i<4;i++)for(let j=0;j<3;j++){const t=i<2?t1:t2;s+=Cm[i][j]*X0[sig[i]][t[j]];}return s;};
      const f=fsgn?S3.map(sgn):gen(sf,6),F=gen(sF,4);
      const tab=S3.map(t=>G2.map(sig=>theta2(sig,t,t)));
      const liftf=G2.map((_,b)=>S3.reduce((s,_t,a)=>s+f[a]*tab[a][b],0));
      const LHS=liftf.reduce((s,v,b)=>s+v*F[b],0);
      const full=S3.map(t1=>S3.map(t2=>G2.reduce((s,sig,b)=>s+F[b]*theta2(sig,t1,t2),0)));
      const diag=S3.map((_,a)=>full[a][a]);
      const RHS=diag.reduce((s,v,a)=>s+v*f[a],0);
      const liftS4=S4.map(sig=>S3.reduce((s,t,a)=>s+f[a]*theta2(sig,t,t),0));
      // left table: kernel
      left.innerHTML='';
      const cap=document.createElement('div');cap.style.cssText='font:bold 13px sans-serif;margin:4px 0;';cap.textContent='kernel table θ(σ, τ): rows τ ∈ S₃ (diagonal), columns σ ∈ S₂×S₂';left.appendChild(cap);
      const T=document.createElement('table');T.style.borderCollapse='collapse';T.style.fontSize='13px';
      let tr=document.createElement('tr');
      ['τ \\ σ',...G2name,'f(τ)','row·F'].forEach((s,k)=>{const th=document.createElement('td');th.textContent=s;cellStyle(th,'#f4f4f4',true);if(k===6)th.style.color=ACC;tr.appendChild(th);});T.appendChild(tr);
      S3.forEach((t,a)=>{tr=document.createElement('tr');
        const td0=document.createElement('td');td0.textContent=t.join('');cellStyle(td0,'#f4f4f4',true);tr.appendChild(td0);
        G2.forEach((_,b)=>{const td=document.createElement('td');td.textContent=tab[a][b];cellStyle(td);tr.appendChild(td);});
        const tf=document.createElement('td');tf.textContent=f[a];cellStyle(tf,'#e8f0fe',true);tf.style.color=BLUE;tr.appendChild(tf);
        const tr_=document.createElement('td');tr_.textContent=diag[a];cellStyle(tr_,'#fdeee3');tr_.style.color=ACC;tr.appendChild(tr_);
        T.appendChild(tr);});
      tr=document.createElement('tr');
      const tF=document.createElement('td');tF.textContent='F(σ)';cellStyle(tF,'#f4f4f4',true);tr.appendChild(tF);
      F.forEach(v=>{const td=document.createElement('td');td.textContent=v;cellStyle(td,'#e9f5ec',true);td.style.color=GREEN;tr.appendChild(td);});
      tr.appendChild(document.createElement('td'));tr.appendChild(document.createElement('td'));T.appendChild(tr);
      tr=document.createElement('tr');
      const tc=document.createElement('td');tc.textContent='col·f';cellStyle(tc,'#f4f4f4',true);tc.style.color=BLUE;tr.appendChild(tc);
      liftf.forEach(v=>{const td=document.createElement('td');td.textContent=v;cellStyle(td,'#e8f0fe');td.style.color=BLUE;tr.appendChild(td);});
      T.appendChild(tr);left.appendChild(T);
      // right: the 36 values of Θ(F) on S3×S3
      right.innerHTML='';
      const cap2=document.createElement('div');cap2.style.cssText='font:bold 13px sans-serif;margin:4px 0;';cap2.textContent='Θ(F) on S₃×S₃ (rows τ₁, columns τ₂); diagonal = restriction to H';right.appendChild(cap2);
      const T2=document.createElement('table');T2.style.borderCollapse='collapse';T2.style.fontSize='12px';
      tr=document.createElement('tr');const e0=document.createElement('td');cellStyle(e0,'#f4f4f4');tr.appendChild(e0);
      S3.forEach(t=>{const td=document.createElement('td');td.textContent=t.join('');cellStyle(td,'#f4f4f4',true);tr.appendChild(td);});T2.appendChild(tr);
      S3.forEach((t1,a)=>{tr=document.createElement('tr');const h=document.createElement('td');h.textContent=t1.join('');cellStyle(h,'#f4f4f4',true);tr.appendChild(h);
        S3.forEach((t2,b)=>{const td=document.createElement('td');td.textContent=full[a][b];cellStyle(td,a===b?'#fdeee3':null,a===b);if(a===b)td.style.color=ACC;tr.appendChild(td);});T2.appendChild(tr);});
      right.appendChild(T2);
      // bottom: the 24 values of Θ(f) on S4
      strip.innerHTML='';
      const cap3=document.createElement('div');cap3.style.cssText='font:bold 13px sans-serif;margin:4px 0;';cap3.textContent='Θ(f) on the 24 elements of S₄ (green boxes = the 4 elements of S₂×S₂, i.e. restriction to G′)';strip.appendChild(cap3);
      const T3=document.createElement('table');T3.style.borderCollapse='collapse';T3.style.fontSize='11px';
      const r1=document.createElement('tr'),r2=document.createElement('tr');
      S4.forEach((sig,i)=>{const inG=G2.some(g=>g.join('')===sig.join(''));
        const a=document.createElement('td');a.textContent=sig.join('');cellStyle(a,'#f4f4f4');a.style.padding='2px 3px';
        const b=document.createElement('td');b.textContent=liftS4[i];cellStyle(b,inG?'#e9f5ec':null,inG);b.style.padding='2px 3px';if(inG){b.style.border='2px solid '+GREEN;}
        r1.appendChild(a);r2.appendChild(b);});
      T3.appendChild(r1);T3.appendChild(r2);strip.appendChild(T3);
      const allzero=liftS4.every(v=>v===0);
      out.textContent=
        `left: ⟨Θ(f)|_{G′}, F⟩ = Σ_σ (col·f)(σ)·F(σ) = ${LHS}\n`+
        `right: ⟨f, Θ(F)|_H⟩ = Σ_τ f(τ)·(row·F)(τ) = ${RHS}\n`+
        `${LHS===RHS?'Both sides are equal: ':'(something is wrong) '}each is the total of the 24 terms f(τ)F(σ)θ(σ,τ) in the kernel table, one summed by columns first, the other by rows first.`+
        (allzero?'\nNow Θ(f) vanishes identically on S₄: the data are symmetric in columns and the sign function averages to zero over S₃, so the lift is killed.':'');
    }
    draw();
  });

  // ---------- sketch of the lift chain ----------
  GRHW.register('ch25-chain',(root,H)=>{
    let m=4,k=2,t=2,j=0,path='both';
    const sm=H.slider(root,'number of lifts m = 2ϱ + 2',2,8,2,4,v=>{m=v;sj.input.max=m;if(j>m)j=m;sj.set(Math.min(j,m));});
    const sk=H.slider(root,'k = rank(X₀)',1,4,1,k,v=>{k=v;draw();});
    const st=H.slider(root,'t (rank grows by t+1 / t per step)',1,3,1,t,v=>{t=v;draw();});
    const sj=H.slider(root,'look at level j',0,m,1,j,v=>{j=v;draw();});
    const row=H.el(root,'div','ctl');
    const mk=(lbl,val)=>{const b=document.createElement('button');b.textContent=lbl;b.style.marginRight='6px';b.addEventListener('click',()=>{path=val;draw();});row.appendChild(b);};
    mk('show both paths','both');mk('lower only (𝒫 then m lifts)','lower');mk('upper only (m lifts then restrict)','upper');
    const {ctx,w,h}=H.canvas(root,720,340);
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-line';
    function arrow(x1,y1,x2,y2,col,wd){ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=wd;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2,y2);ctx.stroke();
      const a=Math.atan2(y2-y1,x2-x1),L=8;ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-L*Math.cos(a-0.4),y2-L*Math.sin(a-0.4));ctx.lineTo(x2-L*Math.cos(a+0.4),y2-L*Math.sin(a+0.4));ctx.closePath();ctx.fill();}
    function draw(){
      ctx.clearRect(0,0,w,h);
      const r=k+m-1,rho=m/2-1;
      const x0=100,dx=(w-160)/m,bw=Math.min(64,dx-18),yX=70,yY=220;
      const lowOn=path!=='upper',upOn=path!=='lower';
      for(let i=0;i<=m;i++){
        const x=x0+i*dx,n=k+i*(t+1),ry=r+i*t,sel=i===j;
        ctx.fillStyle=sel?'#cfe0fd':'#e8f0fe';ctx.strokeStyle=BLUE;ctx.lineWidth=sel?2.5:1.2;
        ctx.beginPath();ctx.rect(x-bw/2,yX-20,bw,36);ctx.fill();ctx.stroke();
        ctx.fillStyle=BLUE;ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText('X'+sub(i),x,yX-3);
        ctx.font='10px sans-serif';ctx.fillText('rank '+n,x,yX+11);
        ctx.fillStyle=sel?'#fbd9c2':'#fdeee3';ctx.strokeStyle=ACC;ctx.lineWidth=sel?2.5:1.2;
        ctx.beginPath();ctx.rect(x-bw/2,yY-20,bw,36);ctx.fill();ctx.stroke();
        ctx.fillStyle=ACC;ctx.font='bold 13px sans-serif';ctx.fillText('Y'+sub(i),x,yY-3);
        ctx.font='10px sans-serif';ctx.fillText('rank '+ry,x,yY+11);
        if(i<m){
          arrow(x+bw/2+2,yX-2,x+dx-bw/2-4,yX-2,upOn?BLUE:'#ccc',upOn?2:1);
          arrow(x+bw/2+2,yY-2,x+dx-bw/2-4,yY-2,lowOn?ACC:'#ccc',lowOn?2:1);
          // string sketch
          const s=m-1-i,pairs=Math.floor(s/2),mid=s%2;
          const cx=x,top=yX+24,bot=yY-28;ctx.strokeStyle='#bbb';ctx.setLineDash([3,3]);ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx,top);ctx.lineTo(cx,bot);ctx.stroke();ctx.setLineDash([]);
          const tot=pairs*2+mid,sp=Math.min(11,(bot-top-10)/Math.max(1,tot));
          let yy=top+8;
          for(let q=0;q<pairs;q++){ctx.fillStyle=GREEN;ctx.beginPath();ctx.arc(cx+8,yy,3,0,2*Math.PI);ctx.arc(cx+8,yy+sp,3,0,2*Math.PI);ctx.fill();
            ctx.strokeStyle=GREEN;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(cx+8,yy);ctx.lineTo(cx+8,yy+sp);ctx.stroke();yy+=2*sp;}
          if(mid){ctx.fillStyle=ACC2;ctx.beginPath();ctx.arc(cx+8,yy,3.5,0,2*Math.PI);ctx.fill();}
        }
      }
      const xm=x0+m*dx;
      arrow(xm,yX+18,xm,yY-22,upOn?GREEN:'#ccc',upOn?2.4:1);
      ctx.fillStyle=upOn?GREEN:'#aaa';ctx.font='11px sans-serif';ctx.textAlign='left';ctx.fillText('restrict',xm+6,(yX+yY)/2);
      // Poincaré
      ctx.strokeStyle=lowOn?INK:'#ccc';ctx.lineWidth=lowOn?2:1;ctx.beginPath();ctx.moveTo(x0-bw/2-2,yX+4);ctx.bezierCurveTo(x0-bw/2-40,(yX+yY)/2,x0-bw/2-40,(yX+yY)/2,x0-bw/2-6,yY-10);ctx.stroke();
      arrow(x0-bw/2-14,yY-16,x0-bw/2-4,yY-8,lowOn?INK:'#ccc',lowOn?2:1);
      ctx.fillStyle=lowOn?INK:'#aaa';ctx.font='italic bold 16px serif';ctx.textAlign='right';ctx.fillText('P',x0-bw/2-36,(yX+yY)/2+5);
      // legend
      ctx.font='11px sans-serif';ctx.textAlign='left';
      ctx.fillStyle=GREEN;ctx.beginPath();ctx.arc(30,yY+52,3,0,2*Math.PI);ctx.arc(30,yY+62,3,0,2*Math.PI);ctx.fill();
      ctx.fillStyle='#555';ctx.fillText('a hyperbolic pair (a hyperbolic plane)',40,yY+60);
      ctx.fillStyle=ACC2;ctx.beginPath();ctx.arc(250,yY+57,3.5,0,2*Math.PI);ctx.fill();
      ctx.fillStyle='#555';ctx.fillText('middle vector (at j=0, the line of norm −N)',260,yY+60);
      ctx.fillStyle=BLUE;ctx.fillText('top row: definite spaces X_j (upper chain = compositeLift)',30,yY+84);
      ctx.fillStyle=ACC;ctx.fillText('bottom row: Y_j (lower chain = lowerChain; with real parameters Y₀ is indefinite, Y_m definite)',330,yY+84);
      ctx.fillStyle=INK;ctx.font='bold 12px sans-serif';ctx.textAlign='center';
      ctx.fillText(path==='lower'?'lower path: source form φ ↦ 𝒫φ ↦ Θ_ξ(𝒫φ)':path==='upper'?'upper path: φ ↦ m lifts along the upper chain ↦ restrict to Y_m':'seesaw: lower path = c × upper path (ramified source forms, c ≠ 0 the same for all twists)',w/2,24);
      // text
      const s=m-1-j;
      let line3;
      if(j<m){const pairs=Math.floor(s/2),mid=s%2;
        line3=`level ${j}: Y${sub(j)} = X${sub(j)} ⊕ ${s} string vectors = X${sub(j)} ⊕ ${pairs} hyperbolic planes`+(mid?' ⊕ 1 middle vector':'')+`; rank ${k+j*(t+1)} + ${s} = ${r+j*t}.`;}
      else line3=`level m: conversely Y_m ⊂ X_m, rank ${r+m*t} = ${k+m*(t+1)} − 1.`;
      out.textContent=
        `m = ${m}, ϱ = m/2 − 1 = ${rho}, r = k + m − 1 = ${r}; rank of X_j is n_j = k + j(t+1), rank of Y_j is r + jt.\n`+line3+`\n`+
        `From Y_j to Y_{j+1} the string loses one vector: the seesaw proof moves the Bessel period up "one lift at a time".\n`+
        `Real parameters (GUIDE Section 3): m ∈ [√x, 2√x] a power of 2, r ∈ [x⁵, 3x⁵] a power of 3, t = 5r, k = r + 1 − m; this is only a scaled-down sketch.`;
    }
    sm.fire();
  });
})();
