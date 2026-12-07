// Chapter 26 demos: one layer of the cyclotomic character, τ(p) mod ℓ, a cocycle calculator, Ribet's lattice ladder
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa4ae';
  const mod=(a,n)=>((a%n)+n)%n;
  function powmod(a,e,n){a=mod(a,n);let r=1%n;while(e>0){if(e&1)r=r*a%n;a=a*a%n;e>>=1;}return r;}
  function inv(a,n){a=mod(a,n);for(let x=1;x<n;x++)if(a*x%n===1)return x;return 0;}
  function isPrime(n){if(n<2)return false;for(let d=2;d*d<=n;d++)if(n%d===0)return false;return true;}
  function primesUpTo(N){const s=new Uint8Array(N+1),P=[];for(let i=2;i<=N;i++){if(!s[i]){P.push(i);for(let j=i*i;j<=N;j+=i)s[j]=1;}}return P;}
  const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
  const sup=n=>String(n).split('').map(c=>c==='-'?'⁻':SUP[+c]).join('');
  function selectBox(root,label,opts,val,on){
    const d=document.createElement('div');d.className='ctl';const l=document.createElement('label');l.textContent=label+' ';
    const s=document.createElement('select');opts.forEach(o=>{const op=document.createElement('option');op.value=o[0];op.textContent=o[1];s.appendChild(op);});
    s.value=val;s.addEventListener('change',()=>on(s.value));l.appendChild(s);d.appendChild(l);root.appendChild(d);return s;}

  // ======================= 1. One layer of the cyclotomic character =======================
  GRHW.register('ch26-cyclo',(root,H)=>{
    let ell=3,k=2,p=2;
    const ctl=H.el(root,'div','ctl');
    const sEll=selectBox(ctl,'ℓ =',[[2,'2'],[3,'3'],[5,'5'],[7,'7'],[11,'11']],3,v=>{ell=+v;fixK();draw();});
    const sK=selectBox(ctl,'k =',[[1,'1'],[2,'2'],[3,'3'],[4,'4'],[5,'5'],[6,'6']],2,v=>{k=+v;fixK();draw();});
    const P=primesUpTo(400);
    const sp=H.slider(root,'Prime p',0,P.length-1,1,0,v=>{p=P[v];const o=sp&&sp.input.parentNode.nextSibling;if(o)o.textContent='p = '+p;draw();});
    const {ctx,w,h}=H.canvas(root,720,330);
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-line';
    function fixK(){while(Math.pow(ell,k)>128&&k>1){k--;}sK.value=k;}
    function draw(){
      const N=Math.pow(ell,k);
      ctx.clearRect(0,0,w,h);
      const cx=175,cy=165,R=130;
      ctx.strokeStyle='#ddd';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,R,0,2*Math.PI);ctx.stroke();
      const pt=j=>[cx+R*Math.cos(2*Math.PI*j/N),cy-R*Math.sin(2*Math.PI*j/N)];
      const lev=j=>{let t=0;let x=j;if(x===0)return k;while(x%ell===0){x/=ell;t++;}return t;}; // ζ^j has order ℓ^(k-lev)
      const colOf=j=>{const L=lev(j);if(j===0)return GRAY;return L===0?ACC:(L===k-1?BLUE:GREEN);};
      if(p%ell!==0){
        for(let j=0;j<N;j++){const t=(p*j)%N;if(t===j)continue;const [x1,y1]=pt(j),[x2,y2]=pt(t);
          const mx=(x1+x2)/2,my=(y1+y2)/2,qx=mx+(cx-mx)*0.3,qy=my+(cy-my)*0.3;
          ctx.strokeStyle=colOf(j);ctx.globalAlpha=N>60?0.45:0.85;ctx.lineWidth=N>60?1:1.5;
          ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(qx,qy,x2,y2);ctx.stroke();
          if(N<=60){const dx=x2-qx,dy=y2-qy,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;ctx.fillStyle=colOf(j);
            ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-ux*8-uy*3.5,y2-uy*8+ux*3.5);ctx.lineTo(x2-ux*8+uy*3.5,y2-uy*8-ux*3.5);ctx.closePath();ctx.fill();}
        }
        ctx.globalAlpha=1;
      }
      for(let j=0;j<N;j++){const [x,y]=pt(j);ctx.fillStyle=colOf(j);ctx.beginPath();ctx.arc(x,y,N>60?2.5:4,0,2*Math.PI);ctx.fill();
        if(N<=27){ctx.font='12px sans-serif';ctx.textAlign='center';const lx=cx+(R+16)*Math.cos(2*Math.PI*j/N),ly=cy-(R+16)*Math.sin(2*Math.PI*j/N);ctx.fillText('ζ'+sup(j),lx,ly+4);}}
      // right: ℓ-adic residues and orbits
      ctx.textAlign='left';ctx.fillStyle=INK;ctx.font='14px sans-serif';
      let y=34;const X=345;
      if(p%ell===0){ctx.fillStyle=ACC;ctx.fillText('p = ℓ: ℓ ramifies in ℚ(ζ_ℓ^k); there is no Frobenius element.',X,y);out.textContent='Please choose p ≠ ℓ.';return;}
      ctx.fillText('p = '+p+', ℓ = '+ell+', ℓ'+sup(k)+' = '+N+': Frob_p acts as ζ ↦ ζ^'+(p%N),X,y);y+=28;
      // residues at each layer
      let digits=[],q=p;while(q>0){digits.push(q%ell);q=Math.floor(q/ell);}
      ctx.fillText('ℓ-adic expansion of p: '+digits.map((d,i)=>i===0?d:(d+'·'+ell+(i>1?sup(i):''))).join(' + '),X,y);y+=26;
      for(let i=1;i<=Math.min(k+1,6);i++){const M=Math.pow(ell,i);const o=ordMod(p,M);
        ctx.fillStyle=i<=k?INK:GRAY;
        ctx.fillText('mod '+ell+sup(i)+': p ≡ '+(p%M)+', order f = '+o+', splits into '+(phi(M)/o)+' prime ideals in ℚ(ζ_'+M+')',X,y);y+=24;}
      ctx.fillStyle=INK;
      // orbit structure
      const seen=new Uint8Array(N);const cyc={};
      for(let j=0;j<N;j++){if(seen[j])continue;let t=j,L=0;do{seen[t]=1;t=(p*t)%N;L++;}while(t!==j);cyc[L]=(cyc[L]||0)+1;}
      y+=6;ctx.fillText('orbit (cycle) structure: '+Object.keys(cyc).sort((a,b)=>b-a).map(L=>L+'-cycles ×'+cyc[L]).join(', '),X,y);y+=26;
      ctx.font='12.5px sans-serif';
      ctx.fillStyle=ACC;ctx.fillText('● primitive '+N+'-th roots of unity',X,y);
      if(k>1){ctx.fillStyle=BLUE;ctx.fillText('● primitive '+ell+'-th',X+150,y);}
      if(k>2){ctx.fillStyle=GREEN;ctx.fillText('● intermediate layers',X+250,y);}
      out.textContent='χ_'+ell+'(Frob_'+p+') = '+p+' ∈ ℤ_'+ell+'ˣ: at layer i it is just p mod '+ell+'^i. '+
        'The cycles of primitive '+N+'-th roots of unity all have length equal to the order of p mod '+N+', '+ordMod(p,N)+', i.e. the residue degree of p in ℚ(ζ_'+N+').';
    }
    function ordMod(a,n){a=mod(a,n);if(n===1)return 1;let t=1,x=a;while(x!==1){x=x*a%n;t++;if(t>n+2)return -1;}return t;}
    function phi(n){let r=n,m=n;for(let q=2;q*q<=m;q++){if(m%q===0){while(m%q===0)m/=q;r-=r/q;}}if(m>1)r-=r/m;return r;}
    sp.fire();
  });

  // ======================= 2. τ(p) mod ℓ =======================
  // Δ = q · (Σ_k (−1)^k (2k+1) q^{k(k+1)/2})^8 (Jacobi identity), all computed mod ℓ
  function tauMod(N,l){
    const A=new Array(N).fill(0);
    for(let kk=0;;kk++){const e=kk*(kk+1)/2;if(e>=N)break;A[e]=mod((kk%2?-1:1)*(2*kk+1),l);}
    function mul(X,Y){const Z=new Array(N).fill(0);const nzX=[];for(let i=0;i<N;i++)if(X[i])nzX.push(i);
      for(const i of nzX){const xi=X[i];for(let j=0;i+j<N;j++){if(Y[j])Z[i+j]=(Z[i+j]+xi*Y[j])%l;}}return Z;}
    const A2=mul(A,A),A4=mul(A2,A2),A8=mul(A4,A4);
    const t=new Array(N+1).fill(0);for(let n=1;n<=N;n++)t[n]=A8[n-1];return t; // t[n]=τ(n) mod l
  }
  GRHW.register('ch26-tau',(root,H)=>{
    let ell=691,Nmax=800;
    const ctl=H.el(root,'div','ctl');
    selectBox(ctl,'ℓ =',[[2,'2'],[3,'3'],[5,'5'],[7,'7'],[11,'11'],[13,'13'],[23,'23'],[691,'691']],691,v=>{ell=+v;draw();});
    const sN=H.slider(root,'Prime bound X',100,1500,50,800,v=>{Nmax=v;draw();});
    const {ctx,w,h}=H.canvas(root,720,380);
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-line';
    const cache={};
    function draw(){
      const key=ell+':'+Nmax;const t=cache[key]||(cache[key]=tauMod(Nmax,ell));
      const P=primesUpTo(Nmax).filter(p=>p!==ell);
      // search a ≤ b, a+b ≡ 11 (mod ℓ−1), with τ(p) ≡ p^a + p^b
      const L1=ell===2?1:ell-1;let fit=null;
      for(let a=0;a<L1&&!fit;a++)for(let b=a;b<L1;b++){if(mod(a+b-11,L1))continue;
        if(P.every(p=>t[p]===mod(powmod(p,a,ell)+powmod(p,b,ell),ell))){fit=[a,b];break;}}
      ctx.clearRect(0,0,w,h);
      const ox=60,oy=340,S=300; // scatter region [0,ℓ)×[0,ℓ)
      ctx.strokeStyle='#bbb';ctx.lineWidth=1;ctx.strokeRect(ox,oy-S,S,S);
      ctx.fillStyle=INK;ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillText('p mod ℓ',ox+S/2,oy+28);
      ctx.save();ctx.translate(ox-34,oy-S/2);ctx.rotate(-Math.PI/2);ctx.fillText('τ(p) mod ℓ',0,0);ctx.restore();
      ctx.fillText('0',ox,oy+14);ctx.fillText(String(ell-1),ox+S,oy+14);ctx.textAlign='right';ctx.fillText('0',ox-4,oy);ctx.fillText(String(ell-1),ox-4,oy-S+10);
      const X=x=>ox+(ell===1?0:(x+0.5)/ell*S),Y=y=>oy-(y+0.5)/ell*S;
      // predicted curve
      if(fit){ctx.strokeStyle=ACC2;ctx.lineWidth=1.2;for(let x=1;x<ell;x++){const y=mod(powmod(x,fit[0],ell)+powmod(x,fit[1],ell),ell);
        ctx.beginPath();ctx.arc(X(x),Y(y),ell>100?3:Math.max(5,S/ell*0.42),0,2*Math.PI);ctx.stroke();}}
      // points: larger with count
      const cnt={};P.forEach(p=>{const kk=(p%ell)+','+t[p];cnt[kk]=(cnt[kk]||0)+1;});
      const maxc=Math.max(...Object.values(cnt));
      for(const kk in cnt){const [x,y]=kk.split(',').map(Number);const r=ell>100?1.8:Math.max(2,Math.min(S/ell*0.38,2+6*Math.sqrt(cnt[kk]/maxc)));
        ctx.fillStyle=BLUE;ctx.globalAlpha=0.75;ctx.beginPath();ctx.arc(X(x),Y(y),r,0,2*Math.PI);ctx.fill();}
      ctx.globalAlpha=1;
      // right column: distribution of values
      ctx.textAlign='left';ctx.font='13.5px sans-serif';ctx.fillStyle=INK;let yy=40;const RX=400;
      ctx.fillText('p < '+Nmax+' (p ≠ ℓ): '+P.length+' primes',RX,yy);yy+=26;
      if(fit){ctx.fillStyle=ACC;const nm=(a)=>a===0?'1':(a===1?'χ̄':'χ̄'+sup(a));
        ctx.fillText('fit found: ρ̄ˢˢ = '+nm(fit[0])+' ⊕ '+nm(fit[1]),RX,yy);yy+=22;
        ctx.fillStyle=INK;ctx.fillText('i.e. τ(p) ≡ p'+sup(fit[0])+' + p'+sup(fit[1])+' (mod '+ell+')',RX,yy);yy+=22;
        ctx.fillText('all points fall in the hollow circles (prediction).',RX,yy);yy+=28;}
      else{ctx.fillStyle=GREEN;ctx.fillText('no fit with a + b ≡ 11: ρ̄ does not look reducible',RX,yy);yy+=28;}
      // frequency table
      const vc={};P.forEach(p=>{vc[t[p]]=(vc[t[p]]||0)+1;});
      const vals=Object.keys(vc).map(Number).sort((a,b)=>vc[b]-vc[a]);
      ctx.fillStyle=INK;
      if(ell===23){
        ctx.fillText('τ(p) mod 23 takes only three values (image S₃):',RX,yy);yy+=22;
        const pred={0:'1/2 (transpositions)',2:'1/6 (identity)',22:'1/3 (3-cycles)'};
        vals.forEach(v=>{ctx.fillText((v===22?'−1':v)+': '+vc[v]+', proportion '+(vc[v]/P.length).toFixed(3)+', predicted '+(pred[v]||'?'),RX+10,yy);yy+=20;});
      } else if(ell<=13){
        ctx.fillText('τ(p) mod '+ell+' takes '+vals.length+' distinct values',RX,yy);yy+=22;
        ctx.fillText('most common: '+vals.slice(0,4).map(v=>v+' ('+vc[v]+')').join(', '),RX+10,yy);yy+=22;
      } else {
        ctx.fillText('τ(p) mod 691 takes '+vals.length+' distinct values',RX,yy);yy+=22;
      }
      // 691: check τ(n) ≡ σ11(n) one by one
      let msg='';
      if(ell===691){let bad=0;for(let n=1;n<=Nmax;n++){let s=0;for(let d=1;d<=n;d++)if(n%d===0)s=(s+powmod(d,11,691))%691;if(s!==t[n])bad++;}
        msg='Checking every n ≤ '+Nmax+': '+bad+' values of n have τ(n) ≢ σ₁₁(n) (mod 691).';
        ctx.fillStyle=bad?ACC:GREEN;yy+=8;ctx.fillText(msg,RX,yy);}
      out.textContent=(fit?'ℓ = '+ell+' is a "reducible" exceptional prime: τ(p) mod ℓ depends only on p mod ℓ, and equals p^a + p^b with a + b ≡ 11 (mod ℓ − 1) (the determinant is χ̄^11).':
        (ell===23?'ℓ = 23: ρ̄ is irreducible, but its image is S₃; τ(p) mod 23 is determined by the Frobenius of p in the Hilbert class field of ℚ(√−23); the proportions of the three values tend to 1/2, 1/6, 1/3.':
        'ℓ = '+ell+': the points are scattered over the whole square; τ(p) mod ℓ has no simple relation to p mod ℓ.'))+(msg?'\n'+msg:'');
    }
    sN.fire();
  });

  // ======================= 3. Cocycle calculator =======================
  GRHW.register('ch26-cocycle',(root,H)=>{
    let grp='aff',ell=5,n=5,r=1,j=1,alpha=1,beta=0,perturb=false;
    const ctl=H.el(root,'div','ctl');
    selectBox(ctl,'Group',[['aff','Aff(𝔽_ℓ): x ↦ ux + t'],['cyc','cyclic group ℤ/n']],'aff',v=>{grp=v;rebuild();});
    selectBox(ctl,'ℓ =',[[3,'3'],[5,'5'],[7,'7']],5,v=>{ell=+v;rebuild();});
    const box=H.el(root,'div');
    const sa=H.slider(root,'α (coefficient of c₀)',0,6,1,1,v=>{alpha=v;draw();});
    const sb=H.slider(root,'β (add δβ)',0,6,1,0,v=>{beta=v;draw();});
    const ctl2=H.el(root,'div','ctl');const cb=document.createElement('label');const ci=document.createElement('input');ci.type='checkbox';cb.appendChild(ci);cb.appendChild(document.createTextNode(' perturb one value (add 1 to some c(g))'));ctl2.appendChild(cb);
    ci.addEventListener('change',()=>{perturb=ci.checked;draw();});
    [sa,sb].forEach(z=>{const o=z.input.parentNode.nextSibling;if(o)o.textContent=z.input.value;});
    const {ctx,w,h}=H.canvas(root,720,250);
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-line';
    let sJ=null,sN=null,sR=null;
    function rebuild(){
      box.innerHTML='';
      if(grp==='aff'){sJ=H.slider(box,'ψ(u,t) = u^j, j =',0,ell-2,1,Math.min(j,ell-2),v=>{j=v;draw();});sJ.fire();}
      else{
        sN=H.slider(box,'n =',1,14,1,n,v=>{n=v;buildR();draw();});
        const rb=H.el(box,'div','ctl');rb.textContent='ψ(1) = r: ';sR=document.createElement('select');rb.appendChild(sR);
        sR.addEventListener('change',()=>{r=+sR.value;draw();});
        buildR();draw();
      }
    }
    function buildR(){if(!sR)return;sR.innerHTML='';const opts=[];for(let x=1;x<ell;x++)if(powmod(x,n,ell)===1)opts.push(x);
      opts.forEach(x=>{const o=document.createElement('option');o.value=x;o.textContent=x+(x===1?' (trivial)':'');sR.appendChild(o);});
      if(!opts.includes(r))r=1;sR.value=r;}
    function group(){
      if(grp==='aff'){const G=[];for(let u=1;u<ell;u++)for(let t=0;t<ell;t++)G.push([u,t]);
        return {G,mul:(a,b)=>[a[0]*b[0]%ell,(a[0]*b[1]+a[1])%ell],psi:g=>powmod(g[0],j,ell),c0:g=>g[1],name:g=>'('+g[0]+','+g[1]+')',key:g=>g[0]+','+g[1]};}
      const G=[];for(let k=0;k<n;k++)G.push(k);
      return {G,mul:(a,b)=>(a+b)%n,psi:g=>powmod(r,g,ell),c0:g=>{let s=0;for(let i=0;i<g;i++)s+=powmod(r,i,ell);return s%ell;},name:g=>String(g),key:g=>String(g)};
    }
    function rankMod(rows,ncol){const basis=[];for(const row0 of rows){let v=row0.map(x=>mod(x,ell));
        for(const [c,b] of basis){if(v[c]){const f=v[c];for(let i=0;i<ncol;i++)v[i]=mod(v[i]-f*b[i],ell);}}
        const c=v.findIndex(x=>x!==0);if(c>=0){const iv=inv(v[c],ell);v=v.map(x=>x*iv%ell);basis.push([c,v]);}}
      return basis.length;}
    function draw(){
      const {G,mul,psi,c0,name,key}=group();const idx={};G.forEach((g,i)=>idx[key(g)]=i);const N=G.length;
      const c=G.map(g=>mod(alpha*c0(g)+beta*(psi(g)-1),ell));
      if(perturb&&N>1)c[N-1]=(c[N-1]+1)%ell;
      // cocycle check
      let fails=0,ex=null;
      for(const g of G)for(const hh of G){const lhs=c[idx[key(mul(g,hh))]],rhs=mod(c[idx[key(g)]]+psi(g)*c[idx[key(hh)]],ell);if(lhs!==rhs){fails++;if(!ex)ex=[g,hh,lhs,rhs];}}
      // coboundary search
      const ms=[];for(let m=0;m<ell;m++)if(G.every((g,i)=>c[i]===mod((psi(g)-1)*m,ell)))ms.push(m);
      // dimensions
      const rows=[];for(const g of G)for(const hh of G){const row=new Array(N).fill(0);row[idx[key(mul(g,hh))]]+=1;row[idx[key(g)]]-=1;row[idx[key(hh)]]-=psi(g);rows.push(row);}
      const dimZ=N-rankMod(rows,N),dimB=G.some(g=>psi(g)!==1)?1:0;
      // draw grid
      ctx.clearRect(0,0,w,h);
      const rowsN=grp==='aff'?ell-1:1,colsN=grp==='aff'?ell:n;const cw=Math.min(52,560/colsN),chh=Math.min(36,170/rowsN);
      const x0=110,y0=30;
      ctx.font='12px sans-serif';ctx.textAlign='center';ctx.fillStyle=INK;
      for(let cI=0;cI<colsN;cI++)ctx.fillText(grp==='aff'?'t='+cI:'k='+cI,x0+cw*cI+cw/2,y0-8);
      for(let rI=0;rI<rowsN;rI++){ctx.textAlign='right';ctx.fillStyle=INK;ctx.fillText(grp==='aff'?'u='+(rI+1)+' (ψ='+powmod(rI+1,j,ell)+')':'c(k)',x0-6,y0+chh*rI+chh/2+4);
        for(let cI=0;cI<colsN;cI++){const i=grp==='aff'?rI*ell+cI:cI;const v=c[i];
          ctx.fillStyle=v===0?'#f3f4f6':`hsl(${20+v*300/ell},70%,${82-v*25/ell}%)`;ctx.fillRect(x0+cw*cI+1,y0+chh*rI+1,cw-2,chh-2);
          ctx.fillStyle=INK;ctx.textAlign='center';ctx.fillText(String(v),x0+cw*cI+cw/2,y0+chh*rI+chh/2+4);}}
      const yb=y0+chh*rowsN+26;ctx.textAlign='left';ctx.font='13.5px sans-serif';
      ctx.fillStyle=fails?ACC:GREEN;ctx.fillText(fails?('not a cocycle: '+fails+' / '+N*N+' pairs (g,h) violate c(gh) = c(g) + ψ(g)c(h)'):('a cocycle: all '+N*N+' pairs (g,h) satisfy c(gh) = c(g) + ψ(g)c(h)'),20,yb);
      ctx.fillStyle=INK;
      if(!fails)ctx.fillText(ms.length?('a coboundary: c = δm, m = '+ms.join(' or ')+' (zero class)'):'not a coboundary: it represents a nonzero class in H¹',20,yb+22);
      ctx.fillText('dim Z¹ = '+dimZ+', dim B¹ = '+dimB+', dim H¹ = '+(dimZ-dimB)+'  (|G| = '+N+')',20,yb+44);
      let txt=grp==='aff'?('c₀(u,t) = t. The matrix ρ(g) = [[ψ(g), c(g)], [0, 1]] is a homomorphism if and only if c is a cocycle.'+(j===1?' For j = 1, c₀ is a non-removable Kummer-type class.':' For j ≠ 1, H¹ = 0: c₀ is not even a cocycle.')):
        ('c₀(k) = 1 + r + … + r^(k−1), generated by c(1) = 1; it is a cocycle if and only if the norm 1 + r + … + r^(n−1) ≡ 0.'+(r!==1?' For r ≠ 1, H¹ = 0.':(n%ell===0?' r = 1 and ℓ | n: H¹ = Hom(ℤ/n, 𝔽_ℓ) ≠ 0.':' r = 1 but ℓ ∤ n: H¹ = 0.')));
      if(fails&&ex)txt+='\nExample: g = '+name(ex[0])+', h = '+name(ex[1])+': c(gh) = '+ex[2]+', while c(g) + ψ(g)c(h) = '+ex[3]+'.';
      out.textContent=txt;
    }
    rebuild();
  });

  // ======================= 4. Ribet's lattice ladder =======================
  GRHW.register('ch26-ribet',(root,H)=>{
    let ell=5,e=3,f=0,jj=3;
    const ctl=H.el(root,'div','ctl');
    selectBox(ctl,'ℓ =',[[3,'3'],[5,'5'],[7,'7']],5,v=>{ell=+v;draw();});
    const se=H.slider(root,'e (upper right ℓ^e)',0,4,1,3,v=>{e=v;clampJ();draw();});
    const sf=H.slider(root,'f (lower left ℓ^f)',0,4,1,0,v=>{f=v;clampJ();draw();});
    const sj=H.slider(root,'j of the lattice T_j',-4,4,1,3,v=>{jj=v;draw();});
    [sf,sj].forEach(z=>{const o=z.input.parentNode.nextSibling;if(o)o.textContent=z.input.value;});
    const {ctx,w,h}=H.canvas(root,720,300);
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-line';
    function clampJ(){if(jj>e)jj=e;if(jj<-f)jj=-f;if(e+f<1)jj=0;sj.input.value=jj;const sp=sj.input.parentNode.nextSibling;if(sp)sp.textContent=String(jj);}
    const pw=k=>k===0?'1':(ell+(k===1?'':sup(k)));
    function mat(ctx,x,y,a,col){ctx.font='15px sans-serif';ctx.fillStyle=INK;ctx.textAlign='center';
      ctx.font='34px sans-serif';ctx.fillText('(',x-6,y+30);ctx.fillText(')',x+128,y+30);ctx.font='15px sans-serif';
      for(let r=0;r<2;r++)for(let c=0;c<2;c++){ctx.fillStyle=col?col[r][c]:INK;ctx.fillText(a[r][c],x+30+c*64,y+12+r*24);}}
    function draw(){
      if(e+f<1){out.textContent='Need e + f ≥ 1: otherwise h = [[1,1],[1,2]] has trace 3 mod ℓ, not ψ₁(h)+ψ₂(h) = 2, the semisimplification is not 1 ⊕ ψ₂, and the hypothesis of Ribet’s lemma fails (and with it b(h)c(h) ≡ 0 in step 3).';ctx.clearRect(0,0,w,h);return;}
      if(jj>e||jj<-f){out.textContent='T_'+jj+' is not an invariant lattice: need −f ≤ j ≤ e. Drag j into ['+(-f)+', '+e+'].';}
      const J=Math.max(-f,Math.min(e,jj));
      ctx.clearRect(0,0,w,h);
      // ladder
      const n=e+f+1,x0=40,step=Math.min(120,640/Math.max(1,n-1));
      ctx.font='12.5px sans-serif';ctx.textAlign='center';
      for(let i=0;i<n;i++){const j=-f+i;const x=x0+(n===1?320:i*step),y=50;
        const type=(j===e&&j===-f)?'both':(j===e?'up':(j===-f?'low':'split'));
        const col=type==='up'?ACC:(type==='low'?BLUE:GREEN);
        if(i<n-1){ctx.strokeStyle='#bbb';ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x+12,y);ctx.lineTo(x+step-12,y);ctx.stroke();}
        ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,j===J?11:7,0,2*Math.PI);ctx.fill();
        ctx.fillStyle=INK;ctx.fillText('T'+(j<0?'₋':'')+'₀₁₂₃₄'[Math.abs(j)],x,y+28);
        ctx.fillStyle=col;ctx.fillText(type==='up'?'upper non-split':(type==='low'?'lower non-split':(type==='both'?'—':'split')),x,y-18);}
      // matrix in the current lattice
      const ur=e-J,ll=f+J; // h in T_J = [[1, ℓ^ur],[ℓ^ll, 1+ℓ^{e+f}]]
      ctx.textAlign='left';ctx.fillStyle=INK;ctx.font='14px sans-serif';
      ctx.fillText('T_'+J+' = ℤ_ℓ·'+(J===0?'':(J>0?ell+sup(J):ell+sup(J)))+'v₁ + ℤ_ℓ·v₂:',30,125);
      mat(ctx,46,140,[['1',pw(ur)],[pw(ll),'1+'+pw(e+f)]]);
      ctx.textAlign='left';ctx.fillStyle=INK;ctx.fillText('h =',2,165);
      ctx.textAlign='left';ctx.fillText('mod '+ell+' →',196,165);
      const red=(k)=>k===0?'1':'0';
      const cr=[[INK,ur===0?ACC:GRAY],[ll===0?BLUE:GRAY,INK]];
      mat(ctx,270,140,[['1',red(ur)],[red(ll),'1']],cr);
      ctx.textAlign='left';ctx.fillText('reduction of g₀ =',428,165);mat(ctx,540,140,[['1','0'],['0','2']]);
      let kind=ur===0?'upper triangular, non-split: the upper right corner is a unit, the lower left is divisible by ℓ.':(ll===0?'lower triangular, non-split: the lower left corner is a unit, the upper right is divisible by ℓ.':'split: both corners are divisible by ℓ, and the reduction is diagonal.');
      ctx.textAlign='left';ctx.font='13.5px sans-serif';ctx.fillStyle=ur===0?ACC:(ll===0?BLUE:GREEN);ctx.fillText(kind,30,240);
      ctx.fillStyle=INK;ctx.fillText('From T_j to T_{j+1}: conjugate by diag(ℓ,1); the upper right is divided by ℓ, the lower left multiplied by ℓ. det h = 1, and the semisimplification is always 1 ⊕ ψ₂ (ψ₂(g₀)=2).',30,268);
      if(jj>=-f&&jj<=e)out.textContent='Current j = '+J+'. The invariant lattices are exactly the T_j ('+(-f)+' ≤ j ≤ '+e+'). '+
        (ur===0?' This is the lattice chosen in step 4 of Ribet’s lemma: the cocycle c = b̄/ψ₂ is 1 at h and 0 at g₀, and ψ(h)=1, so it is not a coboundary.':'');
    }
    se.fire();
  });
})();
