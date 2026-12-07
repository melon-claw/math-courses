// Chapter 27 demos: the 1-dimensional dictionary (Artin reciprocity + Chebotarev), elliptic-curve a_p vs modular-form coefficients, Sato–Tate distribution
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa4ae';
  function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function mod(a,n){return ((a%n)+n)%n;}
  function powmod(a,e,m){let r=1;a=mod(a,m);while(e>0){if(e&1)r=r*a%m;a=a*a%m;e>>=1;}return r;}
  // prime sieve
  const PMAX=20000;
  const sieve=new Uint8Array(PMAX+1);const PR=[];
  for(let i=2;i<=PMAX;i++){if(!sieve[i]){PR.push(i);for(let j=i*i;j<=PMAX;j+=i)sieve[j]=1;}}
  function phi(n){let r=n,m=n;for(let p=2;p*p<=m;p++)if(m%p===0){while(m%p===0)m/=p;r-=r/p;}if(m>1)r-=r/m;return r;}
  function showVal(s){s.input.parentNode.nextSibling.textContent=s.input.value;}
  function btn(root,label,on){const b=document.createElement('button');b.textContent=label;b.style.marginRight='6px';b.addEventListener('click',on);root.appendChild(b);return b;}
  function setActive(bs,i){bs.forEach((b,j)=>{b.style.fontWeight=j===i?'bold':'normal';b.style.borderColor=j===i?ACC:'';});}

  // ---------- cyclic decomposition and characters of (ℤ/n)^× ----------
  function unitGroup(n){
    // factor n
    const fac=[];let m=n;for(let p=2;p*p<=m;p++)if(m%p===0){let q=1;while(m%p===0){m/=p;q*=p;}fac.push([p,q]);}if(m>1)fac.push([m,m]);
    const gens=[];// [element mod n, order]
    function crtLift(h,q){// x ≡ h mod q, x ≡ 1 mod n/q
      const r=n/q;for(let x=1;x<n;x++)if(x%q===mod(h,q)&&x%r===1%r)return x;return 1;}
    for(const [p,q] of fac){
      if(p===2){
        if(q===4)gens.push([crtLift(3,4),2]);
        else if(q>=8){gens.push([crtLift(q-1,q),2]);gens.push([crtLift(5,q),q/4]);}
      }else{
        const ph=q/p*(p-1);
        // primitive root mod q
        const pf=[];let t=ph;for(let r=2;r*r<=t;r++)if(t%r===0){pf.push(r);while(t%r===0)t/=r;}if(t>1)pf.push(t);
        let g=2;for(;g<q;g++){if(gcd(g,q)!==1)continue;if(pf.every(r=>powmod(g,ph/r,q)!==1))break;}
        gens.push([crtLift(g,q),ph]);
      }
    }
    // enumerate all exponent tuples
    const logs={};const units=[];
    const total=gens.reduce((s,g)=>s*g[1],1);
    for(let idx=0;idx<total;idx++){
      let r=idx,x=1;const e=[];
      for(const [g,o] of gens){const k=r%o;r=Math.floor(r/o);e.push(k);x=x*powmod(g,k,n)%n;}
      if(n===2)x=1;
      logs[x]=e;units.push(x);
    }
    units.sort((a,b)=>a-b);
    return {n,gens,logs,units,count:total};
  }
  function charVal(G,k,a){// returns [re,im] or null (gcd>1)
    if(gcd(a,G.n)!==1)return null;
    const e=G.logs[mod(a,G.n)];let r=k,ang=0;
    G.gens.forEach(([g,o],i)=>{const j=r%o;r=Math.floor(r/o);ang+=2*Math.PI*j*e[i]/o;});
    return [Math.cos(ang),Math.sin(ang)];
  }
  function fmtC(z){
    if(!z)return '0';const [x,y]=z,eps=1e-9;
    if(Math.abs(y)<eps)return Math.abs(x-1)<eps?'1':(Math.abs(x+1)<eps?'−1':x.toFixed(3));
    if(Math.abs(x)<eps)return Math.abs(y-1)<eps?'i':(Math.abs(y+1)<eps?'−i':y.toFixed(3)+'i');
    return x.toFixed(3)+(y>=0?'+':'−')+Math.abs(y).toFixed(3)+'i';
  }
  function charOrder(G,k){let r=k,L=1;G.gens.forEach(([g,o])=>{const j=r%o;r=Math.floor(r/o);const ord=o/gcd(j,o);L=L/gcd(L,ord)*ord;});return L;}
  function conductor(G,k){
    for(let d=1;d<=G.n;d++){if(G.n%d)continue;
      let ok=true;for(const a of G.units){if(a%d===1%d){const z=charVal(G,k,a);if(Math.abs(z[0]-1)>1e-9||Math.abs(z[1])>1e-9){ok=false;break;}}}
      if(ok)return d;}
    return G.n;
  }

  // ---------- Demo 1: the 1-dimensional dictionary ----------
  GRHW.register('ch27-artin',(root,H)=>{
    let n=5,k=1,X=2000,G=unitGroup(n);const Scache={};
    const sN=H.slider(root,'modulus n',3,40,1,n,v=>{n=v;G=unitGroup(n);sK.input.max=G.count-1;sK.set(Math.min(k,G.count-1));});
    const sK=H.slider(root,'character index k (0 = principal)',0,G.count-1,1,k,v=>{k=Math.min(v,G.count-1);draw();});
    const sX=H.slider(root,'prime bound X',100,20000,100,X,v=>{X=v;draw();});
    const {ctx,w,h}=H.canvas(root,720,330);
    const out=H.el(root,'div','out');out.style.whiteSpace='pre-wrap';out.style.fontFamily='monospace';out.style.fontSize='13px';
    function draw(){
      ctx.clearRect(0,0,w,h);ctx.font='12px sans-serif';
      const U=G.units,N=U.length;
      const cnt={};U.forEach(a=>cnt[a]=0);
      let tot=0,sx=0,sy=0;
      for(const p of PR){if(p>X)break;if(n%p===0)continue;const a=p%n;cnt[a]++;tot++;const z=charVal(G,k,a);sx+=z[0];sy+=z[1];}
      // left: bar chart
      const L=40,R=470,T=30,B=250;
      const exp=tot/N;let mx=exp*1.6;U.forEach(a=>{if(cnt[a]>mx)mx=cnt[a];});
      ctx.fillStyle=INK;ctx.textAlign='left';ctx.fillText('count of Frob_p = p mod '+n+' (p ≤ '+X+', '+tot+' primes not dividing n)',L,18);
      const bw=(R-L)/N;
      U.forEach((a,i)=>{
        const x=L+i*bw,hh=(B-T)*cnt[a]/mx;
        ctx.fillStyle=ACC2;ctx.globalAlpha=0.8;ctx.fillRect(x+bw*0.15,B-hh,bw*0.7,hh);ctx.globalAlpha=1;
        ctx.fillStyle=INK;ctx.textAlign='center';ctx.fillText(String(a),x+bw/2,B+14);
        // small arrows for χ(a)
        const z=charVal(G,k,a),cx=x+bw/2,cy=B+44,r=Math.min(12,bw*0.4);
        ctx.strokeStyle=GRAY;ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.stroke();
        ctx.strokeStyle=BLUE;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+r*z[0],cy-r*z[1]);ctx.stroke();
      });
      const ye=B-(B-T)*exp/mx;
      ctx.strokeStyle=GREEN;ctx.setLineDash([5,4]);ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(L,ye);ctx.lineTo(R,ye);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=GREEN;ctx.textAlign='right';ctx.fillText('uniform: π/φ(n) ≈ '+exp.toFixed(1),R,ye-4);
      ctx.fillStyle=BLUE;ctx.textAlign='left';ctx.fillText('blue arrows: direction of χ(a) on the unit circle',L,h-6);
      // right: average (1/π(X)) Σ χ(p)
      const cx=600,cy=150,rr=95;
      ctx.strokeStyle=GRAY;ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,rr,0,2*Math.PI);ctx.stroke();
      ctx.beginPath();ctx.moveTo(cx-rr-8,cy);ctx.lineTo(cx+rr+8,cy);ctx.moveTo(cx,cy-rr-8);ctx.lineTo(cx,cy+rr+8);ctx.stroke();
      U.forEach(a=>{const z=charVal(G,k,a);ctx.fillStyle=BLUE;ctx.beginPath();ctx.arc(cx+rr*z[0],cy-rr*z[1],3.5,0,2*Math.PI);ctx.fill();});
      const mxv=sx/tot,myv=sy/tot;
      ctx.strokeStyle=ACC;ctx.fillStyle=ACC;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(cx+rr*mxv,cy-rr*myv);ctx.stroke();
      ctx.beginPath();ctx.arc(cx+rr*mxv,cy-rr*myv,4,0,2*Math.PI);ctx.fill();
      ctx.fillStyle=INK;ctx.textAlign='center';ctx.fillText('average (1/π) Σ χ(p) (brown)',cx,22);
      ctx.fillText('= '+fmtC([mxv,myv]).replace(/(^|[^0-9])-0\.000/g,'$10.000').replace(/−0\.000i/,'+0.000i'),cx,40);
      ctx.fillText(k===0?'principal: always 1':'non-principal: tends to 0 (Dirichlet)',cx,cy+rr+30);
      // text output
      const key=n+':'+k;if(!Scache[key]){let s0=0,s1=0;for(let m=1;m<=200000;m++){const z=charVal(G,k,m%n);if(z){s0+=z[0]/(m*m);s1+=z[1]/(m*m);}}Scache[key]=[s0,s1];}const S=Scache[key];
      let P=[1,0];for(const p of PR){if(p>X)break;const z=charVal(G,k,p%n);if(!z)continue;
        const a=1-z[0]/(p*p),b=-z[1]/(p*p),d=a*a+b*b;const ia=a/d,ib=-b/d;P=[P[0]*ia-P[1]*ib,P[0]*ib+P[1]*ia];}
      const ord=charOrder(G,k),f=conductor(G,k);
      let lines='order of χ = '+ord+(ord<=2?' (real character)':' (complex character)')+', conductor = '+f+(f===n?' (primitive)':' (induced from a character mod '+f+')')+'\n';
      lines+='first few primes: ';let c=0;for(const p of PR){if(n%p===0)continue;lines+='p='+p+'↦σ_'+(p%n)+', χ='+fmtC(charVal(G,k,p%n))+';  ';if(++c>=6)break;}
      lines+='\nL(2,χ): Dirichlet series (n≤2·10⁵) = '+fmtC(S)+'    Euler product (p≤'+X+') = '+fmtC(P);
      out.textContent=lines;
    }
    [sN,sK,sX].forEach(showVal);
    draw();
  });

  // ---------- q-expansions: eta products ----------
  function etaSeries(N){// Σ (-1)^k q^{k(3k-1)/2}, k ∈ ℤ
    const a=new Float64Array(N+1);
    for(let k=-200;k<=200;k++){const e=k*(3*k-1)/2;if(e>=0&&e<=N)a[e]+=(k%2===0?1:-1);}
    return a;
  }
  function scale(a,s,N){const b=new Float64Array(N+1);for(let i=0;i*s<=N;i++)b[i*s]=a[i];return b;}
  function mul(a,b,N){const c=new Float64Array(N+1);const nzb=[];for(let j=0;j<=N;j++)if(b[j])nzb.push(j);
    for(let i=0;i<=N;i++){const x=a[i];if(!x)continue;for(const j of nzb){if(i+j>N)break;c[i+j]+=x*b[j];}}return c;}
  const cache={};
  function etaProd(which,N){// which: '11a' → q η(q)^2 η(q^11)^2; '32a' → q η(q^4)^2 η(q^8)^2
    const key=which+N;if(cache[key])return cache[key];
    const e=etaSeries(N);const e2=mul(e,e,N);
    let A,B;if(which==='11a'){A=e2;B=scale(e2,11,N);}else{A=scale(e2,4,N);B=scale(e2,8,N);}
    const C=mul(A,B,N);const r=new Float64Array(N+2);for(let i=0;i<=N;i++)r[i+1]=C[i];
    cache[key]=r;return r;
  }
  // point count: returns a_p = p − #affine solutions
  function apCurve(which,p){
    if(p===2){let c=0;for(let x=0;x<2;x++)for(let y=0;y<2;y++){
        const v=which==='11a'?(y*y+y-(x*x*x-x*x-10*x-20)):(y*y-(x*x*x-x));if(mod(v,2)===0)c++;}
      return 2-c;}
    const sq=new Int8Array(p).fill(-1);sq[0]=0;for(let x=1;x<p;x++)sq[x*x%p]=1;
    let s=0;
    if(which==='11a'){for(let x=0;x<p;x++){const v=mod(((4*x%p)*x%p*x-4*x*x-40*x-79),p);s+=sq[v];}}
    else{for(let x=0;x<p;x++){const v=mod(x*x%p*x-x,p);s+=sq[v];}}
    return -s;
  }
  const apCache={};
  function apList(which,X){
    if(!apCache[which])apCache[which]={X:0,list:[]};
    const C=apCache[which];
    if(C.X<X){for(const p of PR){if(p<=C.X)continue;if(p>X)break;C.list.push([p,apCurve(which,p)]);}C.X=X;}
    return C.list.filter(t=>t[0]<=X);
  }
  function twoSquares(p){for(let a=1;a*a<p;a+=2){const b2=p-a*a,b=Math.round(Math.sqrt(b2));if(b*b===b2&&b%2===0){const A=mod(a+b,4)===1?a:-a;return [A,b];}}return null;}

  // ---------- Demo 2: a_p vs modular-form coefficients ----------
  GRHW.register('ch27-ap',(root,H)=>{
    let which='11a',Pmax=500,start=0;
    const row=H.el(root,'div','ctl');
    const bs=[btn(row,'11a: y²+y=x³−x²−10x−20',()=>{which='11a';setActive(bs,0);draw();}),btn(row,'y²=x³−x (CM)',()=>{which='32a';setActive(bs,1);draw();})];
    setActive(bs,0);
    const sP=H.slider(root,'plot range p ≤',50,3000,50,Pmax,v=>{Pmax=v;draw();});
    const sS=H.slider(root,'table starts at prime #',1,400,1,1,v=>{start=v-1;draw();});
    const {ctx,w,h}=H.canvas(root,720,260);
    const tb=H.el(root,'div','');tb.style.overflowX='auto';
    const out=H.el(root,'div','out');
    function draw(){
      const N=3100,c=etaProd(which,N),L=apList(which,3000);
      const pts=L.filter(t=>t[0]<=Pmax);
      ctx.clearRect(0,0,w,h);ctx.font='12px sans-serif';
      const x0=50,x1=w-20,y0=20,y1=h-30,ym=2*Math.sqrt(Pmax)*1.08;
      const sx=p=>x0+(x1-x0)*p/Pmax,sy=a=>(y0+y1)/2-(y1-y0)/2*a/ym;
      ctx.strokeStyle=GRAY;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,sy(0));ctx.lineTo(x1,sy(0));ctx.moveTo(x0,y0);ctx.lineTo(x0,y1);ctx.stroke();
      ctx.strokeStyle=BLUE;ctx.lineWidth=1.5;
      for(const sg of [1,-1]){ctx.beginPath();for(let i=0;i<=300;i++){const p=Pmax*i/300;const X=sx(p),Y=sy(sg*2*Math.sqrt(p));i?ctx.lineTo(X,Y):ctx.moveTo(X,Y);}ctx.stroke();}
      let bad=0;
      for(const [p,a] of pts){const ok=(c[p]===a);if(!ok)bad++;ctx.fillStyle=ok?ACC2:'red';ctx.beginPath();ctx.arc(sx(p),sy(a),2.4,0,2*Math.PI);ctx.fill();}
      ctx.fillStyle=INK;ctx.textAlign='left';ctx.fillText('a_p (orange dots) and Hasse bound ±2√p (blue lines)',x0+6,y0+4);
      ctx.textAlign='center';for(let i=0;i<=5;i++){const p=Math.round(Pmax*i/5);ctx.fillText(String(p),sx(p),y1+16);}
      ctx.textAlign='right';ctx.fillText(String(Math.round(ym)),x0-4,y0+10);ctx.fillText('−'+Math.round(ym),x0-4,y1);ctx.fillText('0',x0-4,sy(0)+4);
      // table
      const sel=L.slice(start,start+12);
      const cm=which==='32a';
      let html='<table style="font-size:13px;border-collapse:collapse"><tr><th style="padding:2px 6px">p</th>'+sel.map(t=>'<td style="padding:2px 6px;text-align:right">'+t[0]+'</td>').join('')+'</tr>';
      html+='<tr><th>#E(𝔽_p)</th>'+sel.map(t=>'<td style="text-align:right">'+(t[0]+1-t[1])+'</td>').join('')+'</tr>';
      html+='<tr><th>a_p (point count)</th>'+sel.map(t=>'<td style="text-align:right">'+t[1]+'</td>').join('')+'</tr>';
      html+='<tr><th>eta-product coeff. c(p)</th>'+sel.map(t=>'<td style="text-align:right">'+c[t[0]]+'</td>').join('')+'</tr>';
      if(cm){
        html+='<tr><th>π=a+bi</th>'+sel.map(t=>{const s=t[0]%4===1?twoSquares(t[0]):null;return '<td style="text-align:right">'+(s?(s[0]+'+'+s[1]+'i'):(t[0]===2?'ramified':'inert'))+'</td>';}).join('')+'</tr>';
        html+='<tr><th>2a</th>'+sel.map(t=>{const s=t[0]%4===1?twoSquares(t[0]):null;return '<td style="text-align:right">'+(s?2*s[0]:(t[0]===2?'—':0))+'</td>';}).join('')+'</tr>';
      }
      html+='<tr><th>equal?</th>'+sel.map(t=>'<td style="text-align:right;color:'+(c[t[0]]===t[1]?GREEN:'red')+'">'+(c[t[0]]===t[1]?'✓':'✗')+'</td>').join('')+'</tr></table>';
      tb.innerHTML=html;
      [sP,sS].forEach(showVal);
      out.textContent=(which==='11a'?'η(τ)²η(11τ)² = q∏(1−qⁿ)²(1−q¹¹ⁿ)²':'η(4τ)²η(8τ)² = q∏(1−q⁴ⁿ)²(1−q⁸ⁿ)²')+': among the '+pts.length+' primes p ≤ '+Pmax+', the number where it differs from the counted a_p is '+bad+'.'+(cm?'  At inert primes p≡3 (mod 4), a_p=0.':'  (p=11 is a bad prime, yet still a_11 = c(11) = 1.)');
    }
    draw();
  });

  // ---------- τ(p) of Δ (BigInt) ----------
  let tauCache=null;
  function tauPrimes(N){
    if(tauCache)return tauCache;
    // η^3 = Σ (−1)^k (2k+1) q^{k(k+1)/2}
    const A=new Float64Array(N+1);for(let k=0;k*(k+1)/2<=N;k++)A[k*(k+1)/2]=(k%2?-1:1)*(2*k+1);
    const B=mul(A,A,N),C=mul(mul(B,A,N),A,N);// η^12, coefficients < 2^53
    const Cb=Array.from(C,x=>BigInt(Math.round(x)));
    const res=[];
    for(const p of PR){if(p>N+1)break;let s=0n;for(let i=0;i<p;i++)s+=Cb[i]*Cb[p-1-i];res.push([p,s]);}
    tauCache=res;return res;
  }

  // ---------- Demo 3: Sato–Tate ----------
  GRHW.register('ch27-st',(root,H)=>{
    let which='11a',X=5000;
    const row=H.el(root,'div','ctl');
    const sX=H.slider(root,'prime bound X',200,20000,100,X,v=>{X=v;draw();});
    const bs=[btn(row,'11a (non-CM)',()=>{which='11a';setActive(bs,0);draw();}),btn(row,'Δ: τ(p)/(2p^5.5) (non-CM)',()=>{which='D';setActive(bs,1);draw();}),btn(row,'y²=x³−x (CM)',()=>{which='32a';setActive(bs,2);draw();})];
    setActive(bs,0);
    const {ctx,w,h}=H.canvas(root,720,300);
    const out=H.el(root,'div','out');
    function data(){
      if(which==='D'){const Xm=Math.min(X,3000);return {xs:tauPrimes(3000).filter(t=>t[0]<=Xm).map(([p,t])=>Number(t)/(2*Math.pow(p,5.5))),Xe:Xm};}
      return {xs:apList(which,X).filter(t=>t[0]>2&&!(which==='11a'&&t[0]===11)).map(([p,a])=>a/(2*Math.sqrt(p))),Xe:X};
    }
    function draw(){
      const {xs,Xe}=data();const K=20,hist=new Array(K).fill(0);
      let z=0,m2=0,m4=0;
      for(const x of xs){let i=Math.floor((x+1)/2*K);if(i>=K)i=K-1;if(i<0)i=0;hist[i]++;if(Math.abs(x)<1e-12)z++;m2+=x*x;m4+=x*x*x*x;}
      const n=xs.length;m2/=n;m4/=n;
      const cm=which==='32a',ymax=1.3;
      ctx.clearRect(0,0,w,h);ctx.font='12px sans-serif';
      const x0=50,x1=w-30,y0=25,y1=h-35;
      const sx=x=>x0+(x1-x0)*(x+1)/2,sy=y=>y1-(y1-y0)*Math.min(y,ymax)/ymax;
      ctx.strokeStyle=GRAY;ctx.beginPath();ctx.moveTo(x0,y1);ctx.lineTo(x1,y1);ctx.moveTo(x0,y0);ctx.lineTo(x0,y1);ctx.stroke();
      for(let i=0;i<K;i++){const d=hist[i]/n/(2/K);const xa=sx(-1+2*i/K),xb=sx(-1+2*(i+1)/K);
        ctx.fillStyle=ACC2;ctx.globalAlpha=0.75;ctx.fillRect(xa+1,sy(d),xb-xa-2,y1-sy(d));ctx.globalAlpha=1;
        if(d>ymax){ctx.fillStyle=INK;ctx.textAlign='center';ctx.fillText(d.toFixed(1)+'↑',(xa+xb)/2,y0-6);}}
      ctx.strokeStyle=BLUE;ctx.lineWidth=2;ctx.beginPath();
      for(let j=1;j<400;j++){const x=-1+2*j/400;const y=cm?0.5/(Math.PI*Math.sqrt(1-x*x)):(2/Math.PI)*Math.sqrt(1-x*x);const X1=sx(x),Y1=sy(y);j>1?ctx.lineTo(X1,Y1):ctx.moveTo(X1,Y1);}
      ctx.stroke();ctx.lineWidth=1;
      ctx.fillStyle=INK;ctx.textAlign='center';for(const t of [-1,-0.5,0,0.5,1])ctx.fillText(String(t),sx(t),y1+16);
      ctx.textAlign='left';ctx.fillText(cm?'blue: (1/2)·1/(π√(1−x²)), plus half the mass at 0':'blue: semicircle law (2/π)√(1−x²)',x0+8,y0+8);
      ctx.textAlign='right';ctx.fillText('vertical axis: density',x1,y0+8);
      showVal(sX);
      const th2=0.25,th4=cm?3/16:1/8;
      out.textContent=(which==='D'?'Δ computed only for p ≤ 3000. ':'')+'p ≤ '+Xe+': '+n+' primes; fraction with x_p=0: '+(z/n).toFixed(3)+(cm?' (theory 1/2)':' (theory 0)')+
        '; 2nd moment '+m2.toFixed(4)+' (theory '+th2+'); 4th moment '+m4.toFixed(4)+' (theory '+th4.toFixed(4)+').'+(cm?' The 2nd moment matches the non-CM case, the 4th does not: the two distributions are told apart by higher moments.':'');
    }
    draw();
  });
})();
