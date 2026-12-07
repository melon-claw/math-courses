// Chapter 12 demos: character table browser, the character sieve, Gauss sums
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46';
  function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function lcm(a,b){return a/gcd(a,b)*b;}
  function factor(n){const f=[];for(let d=2;d*d<=n;d++){if(n%d===0){let k=0;while(n%d===0){n/=d;k++;}f.push([d,k]);}}if(n>1)f.push([n,1]);return f;}
  function ordMod(a,m){let k=1,x=a%m;while(x!==1%m){x=x*a%m;k++;if(k>m)return -1;}return k;}
  function phi(n){let c=0;for(let a=1;a<=n;a++)if(gcd(a,n)===1)c++;return c;}
  const SUB='₀₁₂₃₄₅₆₇₈₉';
  function sub(n){return String(n).split('').map(c=>SUB[+c]).join('');}

  // structure of (Z/qZ)^x: generators, discrete logs, all characters (angles as integers k/N)
  const cache={};
  function group(q){
    if(cache[q])return cache[q];
    const U=[];for(let a=1;a<q;a++)if(gcd(a,q)===1)U.push(a);
    const gens=[];
    function lift(r,m){const M=q/m;for(let x=0;x<q;x++)if(x%m===((r%m)+m)%m&&x%M===1%M)return x;return 1;}
    for(const [p,k] of factor(q)){
      const m=Math.pow(p,k);
      if(p===2){
        if(k===2)gens.push({g:lift(3,4),o:2,loc:'−1 (mod 4)'});
        else if(k>=3){gens.push({g:lift(m-1,m),o:2,loc:`−1 (mod ${m})`});gens.push({g:lift(5,m),o:Math.pow(2,k-2),loc:`5 (mod ${m})`});}
      }else{
        const ph=m/p*(p-1);let g=2;while(!(gcd(g,m)===1&&ordMod(g,m)===ph))g++;
        gens.push({g:lift(g,m),o:ph,loc:`${g} (mod ${m})`});
      }
    }
    let N=1;gens.forEach(x=>N=lcm(N,x.o));
    const logs={};
    (function rec(i,x,es){if(i===gens.length){logs[x]=es.slice();return;}
      let y=x;for(let e=0;e<gens[i].o;e++){es.push(e);rec(i+1,y,es);es.pop();y=y*gens[i].g%q;}})(0,1%q,[]);
    const chars=[];
    (function rec(i,js){if(i===gens.length){chars.push(js.slice());return;}
      for(let j=0;j<gens[i].o;j++){js.push(j);rec(i+1,js);js.pop();}})(0,[]);
    // k(c,a): χ_c(a)=exp(2πi k/N); null when not coprime to q
    const K=chars.map(js=>{const row={};U.forEach(a=>{let s=0;logs[a].forEach((e,i)=>{s+=js[i]*e*(N/gens[i].o);});row[a]=((s%N)+N)%N;});return row;});
    const divs=[];for(let d=1;d<=q;d++)if(q%d===0)divs.push(d);
    const info=K.map((row,c)=>{
      const real=U.every(a=>row[a]===0||2*row[a]===N);
      const odd=row[q-1]!==0;
      let ord=1;U.forEach(a=>{ord=lcm(ord,N/gcd(N,row[a]));});
      let f=q;for(const d of divs){if(U.every(a=>(a-1)%d!==0||row[a]===0)){f=d;break;}}
      return {real,odd,ord,f,principal:c===0};
    });
    const res={q,U,gens,N,logs,chars,K,info,phi:U.length};
    cache[q]=res;return res;
  }
  function kval(G,c,n){n=((n%G.q)+G.q)%G.q;if(gcd(n,G.q)!==1)return null;return G.K[c][n];}
  function cval(G,c,n){const k=kval(G,c,n);if(k===null)return [0,0];const t=2*Math.PI*k/G.N;return [Math.cos(t),Math.sin(t)];}
  function hueOf(k,N,l){return `hsl(${Math.round(330*k/N)},62%,${l||78}%)`;}
  function structStr(G){
    if(G.gens.length===0)return 'trivial group';
    return G.gens.map(x=>`C${sub(x.o)}`).join(' × ');
  }
  function gensStr(G){return G.gens.map(x=>`${x.g} (order ${x.o})`).join(', ');}
  function fmtC(re,im){
    const r=Math.abs(re)<5e-7?0:re,i=Math.abs(im)<5e-7?0:im;
    if(i===0)return r.toFixed(3);
    if(r===0)return (i<0?'−':'')+Math.abs(i).toFixed(3)+'i';
    return r.toFixed(3)+(i<0?' − ':' + ')+Math.abs(i).toFixed(3)+'i';
  }
  function arrowTo(ctx,x1,y1,x2,y2,col,w,head){
    ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;
    const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<1e-6)return;
    const ux=dx/L,uy=dy/L,h=Math.min(head,L*0.6);
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2-ux*h*0.8,y2-uy*h*0.8);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-ux*h-uy*h*0.45,y2-uy*h+ux*h*0.45);ctx.lineTo(x2-ux*h+uy*h*0.45,y2-uy*h-ux*h*0.45);ctx.closePath();ctx.fill();
  }

  // ---------- Demo 1: character table browser ----------
  GRHW.register('ch12-table',(root,H)=>{
    let q=7,sel=[];
    const info=H.el(root,'div','out');
    const sq=H.slider(root,'Modulus q',3,40,1,q,v=>{q=v;sel=[];draw();});
    const hint=H.el(root,'div','out');
    const box=H.el(root,'div');
    const out=H.el(root,'div','out');
    let geo=null;
    function draw(){
      const G=group(q),P=G.phi;
      info.textContent=`(ℤ/${q}ℤ)ˣ has φ(${q}) = ${P} elements, structure ≅ ${structStr(G)}; generators: ${gensStr(G)}. ${P} characters in all.`;
      hint.textContent='Click a row to select it (at most two rows); arrows point to χ(a) on the unit circle, coloured by argument. Tags: pr = principal, re/cx = real/complex, odd/ev = odd/even, f = conductor (f = q means primitive).';
      box.innerHTML='';
      const LW=200,cell=Math.max(14,Math.min(44,Math.floor((720-LW-8)/P)));
      const top=34,h=top+cell*P+8;
      const {c,ctx,w}=H.canvas(box,720,h);
      geo={LW,cell,top,P,c,w};
      ctx.clearRect(0,0,720,h);
      ctx.font=(cell>=18?'12px':'10px')+' sans-serif';ctx.textAlign='center';ctx.fillStyle=INK;
      ctx.fillText('a =',LW-18,top-12);
      G.U.forEach((a,i)=>{ctx.fillText(String(a),LW+cell*i+cell/2,top-12);});
      for(let r=0;r<P;r++){
        const y=top+cell*r;
        const si=sel.indexOf(r);
        if(si>=0){ctx.fillStyle=si===0?'rgba(194,98,12,0.18)':'rgba(29,78,216,0.15)';ctx.fillRect(2,y,LW+cell*P,cell);}
        const I=G.info[r];
        ctx.textAlign='left';ctx.font=(cell>=18?'12px':'10px')+' sans-serif';
        ctx.fillStyle=si===0?ACC:(si===1?BLUE:INK);
        ctx.fillText('χ'+sub(r),6,y+cell/2+4);
        let x=40;
        const tag=(t,col)=>{ctx.fillStyle=col;ctx.fillText(t,x,y+cell/2+4);x+=ctx.measureText(t).width+6;};
        if(I.principal)tag('pr',GREEN);
        tag(I.real?'re':'cx',I.real?INK:'#7a4cc2');
        tag(I.odd?'odd':'ev',I.odd?ACC:BLUE);
        tag('ord '+I.ord,'#555');
        tag('f='+I.f,I.f===q?GREEN:'#888');
        for(let i=0;i<P;i++){
          const a=G.U[i],k=G.K[r][a],cx=LW+cell*i+cell/2,cy=y+cell/2,R=cell*0.42;
          ctx.beginPath();ctx.arc(cx,cy,R,0,2*Math.PI);ctx.fillStyle=hueOf(k,G.N);ctx.fill();
          ctx.strokeStyle='#bbb';ctx.lineWidth=0.8;ctx.stroke();
          const t=2*Math.PI*k/G.N;
          arrowTo(ctx,cx,cy,cx+R*0.92*Math.cos(t),cy-R*0.92*Math.sin(t),INK,cell>=20?1.6:1.1,cell>=20?6:4);
        }
      }
      if(sel.length===0){out.textContent='No row selected yet. Try a character and its conjugate, or the principal character and any non-principal one.';return;}
      const a=sel[0],b=sel.length>1?sel[1]:sel[0];
      let re=0,im=0,sr=0,si=0;
      G.U.forEach(n=>{const [x1,y1]=cval(G,a,n),[x2,y2]=cval(G,b,n);re+=x1*x2+y1*y2;im+=y1*x2-x1*y2;sr+=x1;si+=y1;});
      re/=P;im/=P;
      out.textContent=`⟨χ${sub(a)}, χ${sub(b)}⟩ = (1/${P}) Σ χ${sub(a)}(n)·conj χ${sub(b)}(n) = ${fmtC(re,im)}`+
        (a===b?' (same row: inner product 1)':' (different rows: orthogonal, inner product 0)')+`;  row sum of χ${sub(a)} = ${fmtC(sr,si)}`+(a===0?' (principal: sum is φ(q))':' (non-principal: sum is 0)');
    }
    box.addEventListener('click',e=>{
      if(!geo)return;const rect=geo.c.getBoundingClientRect();const s=geo.w/rect.width;
      const y=(e.clientY-rect.top)*s;const r=Math.floor((y-geo.top)/geo.cell);
      if(r<0||r>=geo.P)return;
      if(sel.length>=2)sel=[sel[1]];
      sel.push(r);draw();
    });
    sel=[1,5];draw();
  });

  // table of Λ(n)
  const LMAX=6000,LAM=new Float64Array(LMAX+1);
  (function(){const sp=new Int32Array(LMAX+1);for(let i=2;i<=LMAX;i++)if(!sp[i]){for(let j=i;j<=LMAX;j+=i)if(!sp[j])sp[j]=i;}
    for(let n=2;n<=LMAX;n++){const p=sp[n];let m=n;while(m%p===0)m/=p;if(m===1)LAM[n]=Math.log(p);}})();

  // ---------- Demo 2: the character sieve ----------
  GRHW.register('ch12-sieve',(root,H)=>{
    let q=5,ai=1,nsel=7,X=2000;
    const sq=H.slider(root,'Modulus q',3,30,1,q,v=>{q=v;const G=group(q);ai=Math.min(ai,G.phi-1);sa.input.max=G.phi-1;sa.set(ai);});
    const sa=H.slider(root,'a (only a coprime to q)',0,group(q).phi-1,1,ai,v=>{ai=v;draw();});
    const sn=H.slider(root,'n for the lower-left plot',1,60,1,nsel,v=>{nsel=v;draw();});
    const sx=H.slider(root,'x limit for the lower-right plot',200,6000,100,X,v=>{X=v;draw();});
    const {ctx,w,h}=H.canvas(root,720,500);
    const out=H.el(root,'div','out');
    function draw(){
      const G=group(q),P=G.phi,a=G.U[ai];
      sa.input.parentNode.parentNode.querySelector('.out').textContent='a = '+a;
      ctx.clearRect(0,0,w,h);
      // top: the sieve
      const x0=40,x1=710,yb=140,hh=95,NN=60,dx=(x1-x0)/NN;
      ctx.fillStyle=INK;ctx.font='13px sans-serif';ctx.textAlign='left';
      ctx.fillText(`q = ${q}, a = ${a}: (1/φ(q)) Σ_χ conj χ(a)·χ(n), n = 1,…,60`,x0,20);
      ctx.strokeStyle='#999';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,yb);ctx.lineTo(x1,yb);ctx.moveTo(x0,yb);ctx.lineTo(x0,yb-hh-8);ctx.stroke();
      ctx.font='11px sans-serif';ctx.textAlign='right';ctx.fillText('1',x0-5,yb-hh+4);ctx.fillText('0',x0-5,yb+4);
      for(let n=1;n<=NN;n++){
        let re=0,im=0;
        if(gcd(n,q)===1){for(let c=0;c<P;c++){const t=2*Math.PI*(G.K[c][n%q]-G.K[c][a])/G.N;re+=Math.cos(t);im+=Math.sin(t);}re/=P;im/=P;}
        const x=x0+dx*(n-0.5),y=yb-hh*re;
        const col=Math.abs(re-1)<1e-9?GREEN:(gcd(n,q)>1?'#bbb':BLUE);
        if(Math.abs(re)>1e-9){ctx.strokeStyle=col;ctx.lineWidth=3;ctx.beginPath();ctx.moveTo(x,yb);ctx.lineTo(x,y);ctx.stroke();}
        ctx.fillStyle=col;ctx.beginPath();ctx.arc(x,y,3,0,2*Math.PI);ctx.fill();
        if(n===nsel){ctx.strokeStyle=ACC2;ctx.lineWidth=2;ctx.beginPath();ctx.arc(x,y,7,0,2*Math.PI);ctx.stroke();}
        if(n%5===0||n===1){ctx.fillStyle='#555';ctx.textAlign='center';ctx.font='10px sans-serif';ctx.fillText(String(n),x,yb+13);}
      }
      // lower left: vectors head to tail
      const bx=20,by=330;
      ctx.fillStyle=INK;ctx.textAlign='left';ctx.font='13px sans-serif';
      ctx.fillText(`the ${P} terms conj χ(a)·χ(n) at n = ${nsel}`,bx,185);
      if(gcd(nsel,q)>1){
        ctx.fillStyle='#888';ctx.fillText(`gcd(${nsel}, ${q}) > 1: every χ(n) = 0, sum 0`,bx,by);
      }else{
        const sc=Math.min(40,250/P);let px=bx+10,py=by,sr=0,si=0;
        ctx.fillStyle=INK;ctx.beginPath();ctx.arc(px,py,3,0,2*Math.PI);ctx.fill();
        for(let c=0;c<P;c++){const t=2*Math.PI*(G.K[c][nsel%q]-G.K[c][a])/G.N;const nx=px+sc*Math.cos(t),ny=py-sc*Math.sin(t);
          arrowTo(ctx,px,py,nx,ny,`hsl(${20+300*c/P},70%,40%)`,1.8,Math.min(8,sc*0.5));px=nx;py=ny;sr+=Math.cos(t);si+=Math.sin(t);}
        ctx.fillStyle=BLUE;ctx.beginPath();ctx.arc(px,py,4,0,2*Math.PI);ctx.fill();
        const ok=(nsel-a)%q===0;
        ctx.fillStyle=ok?GREEN:ACC;ctx.font='12px sans-serif';
        ctx.fillText(ok?`n ≡ a (mod ${q}): all point right, sum = ${P}`:`n ≢ a: back to the origin, sum = ${fmtC(sr,si)}`,bx,485);
      }
      // lower right: ψ(x;q,b)
      const rx0=365,rx1=705,ry0=200,ry1=460;
      const S=120,step=X/S;
      const psiChi=[];for(let c=0;c<P;c++)psiChi.push([new Float64Array(S+1),new Float64Array(S+1)]);
      const acc=new Float64Array(2*P);let n=1;
      for(let s=1;s<=S;s++){const xs=Math.floor(step*s);
        for(;n<=xs;n++){if(LAM[n]===0||gcd(n,q)!==1)continue;for(let c=0;c<P;c++){const t=2*Math.PI*G.K[c][n%q]/G.N;acc[2*c]+=LAM[n]*Math.cos(t);acc[2*c+1]+=LAM[n]*Math.sin(t);}}
        for(let c=0;c<P;c++){psiChi[c][0][s]=acc[2*c];psiChi[c][1][s]=acc[2*c+1];}}
      function psiClass(b,s){let re=0;for(let c=0;c<P;c++){const t=2*Math.PI*G.K[c][b]/G.N;re+=Math.cos(t)*psiChi[c][0][s]+Math.sin(t)*psiChi[c][1][s];}return re/P;}
      let ymax=X/P*1.25;
      const X2=s=>rx0+(rx1-rx0)*s/S,Y2=v=>ry1-(ry1-ry0)*v/ymax;
      ctx.strokeStyle='#999';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(rx0,ry1);ctx.lineTo(rx1,ry1);ctx.moveTo(rx0,ry1);ctx.lineTo(rx0,ry0);ctx.stroke();
      ctx.fillStyle=INK;ctx.font='13px sans-serif';ctx.textAlign='left';ctx.fillText(`ψ(x; ${q}, b), computed with characters (x ≤ ${X})`,rx0,185);
      ctx.font='10px sans-serif';ctx.textAlign='right';ctx.fillText(String(Math.round(ymax)),rx0-3,ry0+8);ctx.fillText('0',rx0-3,ry1);
      ctx.textAlign='center';ctx.fillText(String(X),rx1,ry1+13);
      G.U.forEach(b=>{if(b===a)return;ctx.strokeStyle='#c9c9c9';ctx.lineWidth=1;ctx.beginPath();for(let s=0;s<=S;s++){const v=s?psiClass(b,s):0;s?ctx.lineTo(X2(s),Y2(v)):ctx.moveTo(X2(s),Y2(v));}ctx.stroke();});
      ctx.strokeStyle=INK;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(X2(0),Y2(0));ctx.lineTo(X2(S),Y2(X/P));ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle=ACC2;ctx.lineWidth=2.2;ctx.beginPath();for(let s=0;s<=S;s++){const v=s?psiClass(a,s):0;s?ctx.lineTo(X2(s),Y2(v)):ctx.moveTo(X2(s),Y2(v));}ctx.stroke();
      ctx.font='11px sans-serif';ctx.textAlign='left';ctx.fillStyle=ACC2;ctx.fillText(`b = ${a}`,rx0+8,ry0+12);
      ctx.fillStyle=INK;ctx.fillText('dashed: x/φ(q); grey: other b',rx0+8,ry0+27);
      // check by direct summation
      let direct=0;const xs=Math.floor(step*S);for(let m=2;m<=xs;m++)if(m%q===a%q)direct+=LAM[m];
      out.textContent=`ψ(${xs}; ${q}, ${a}): ${psiClass(a,S).toFixed(2)} by the character formula (12.2), ${direct.toFixed(2)} by direct summation, main term x/φ(q) = ${(xs/P).toFixed(2)}.`;
    }
    draw();
  });

  // ---------- Demo 3: Gauss sums ----------
  GRHW.register('ch12-gauss',(root,H)=>{
    let q=7,ci=3,kk=7,timer=null;
    const sq=H.slider(root,'Modulus q',3,40,1,q,v=>{q=v;stop();const G=group(q);sc.input.max=G.phi-1;if(ci>G.phi-1)ci=1;kk=q;sk.input.max=q;sc.set(ci);});
    const sc=H.slider(root,'Character index (same numbering as the table browser)',0,group(q).phi-1,1,ci,v=>{ci=v;stop();kk=q;sk.set(q);});
    const sk=H.slider(root,'Draw only the first k terms',0,q,1,kk,v=>{kk=v;draw();});
    const row=H.el(root,'div','ctl');
    const bt=document.createElement('button');bt.textContent='▶ Play term by term';row.appendChild(bt);
    bt.addEventListener('click',()=>{stop();kk=0;sk.set(0);timer=setInterval(()=>{if(kk>=q){stop();return;}sk.set(kk+1);},Math.max(80,2400/q));});
    function stop(){if(timer){clearInterval(timer);timer=null;}}
    const {ctx,w,h}=H.canvas(root,720,440);
    const out=H.el(root,'div','out');
    function draw(){
      const G=group(q),I=G.info[ci];
      ctx.clearRect(0,0,w,h);
      // partial sums
      const pts=[[0,0]];let re=0,im=0;
      for(let a=1;a<=q;a++){const v=cval(G,ci,a);const t=2*Math.PI*a/q;const zr=v[0]*Math.cos(t)-v[1]*Math.sin(t),zi=v[0]*Math.sin(t)+v[1]*Math.cos(t);re+=zr;im+=zi;pts.push([re,im]);}
      const sq_=Math.sqrt(q);let R=sq_;pts.forEach(p=>{R=Math.max(R,Math.hypot(p[0],p[1]));});R*=1.12;
      const cx=220,cy=220,s=195/R;
      ctx.strokeStyle='#ddd';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx-205,cy);ctx.lineTo(cx+205,cy);ctx.moveTo(cx,cy-205);ctx.lineTo(cx,cy+205);ctx.stroke();
      ctx.strokeStyle=GREEN;ctx.setLineDash([5,4]);ctx.lineWidth=1.3;ctx.beginPath();ctx.arc(cx,cy,sq_*s,0,2*Math.PI);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=GREEN;ctx.font='11px sans-serif';ctx.textAlign='left';ctx.fillText('radius √q',cx+sq_*s*0.72+4,cy-sq_*s*0.72-4);
      for(let a=1;a<=kk;a++){const p=pts[a-1],r=pts[a];if(gcd(a,q)!==1)continue;
        arrowTo(ctx,cx+s*p[0],cy-s*p[1],cx+s*r[0],cy-s*r[1],`hsl(${20+280*a/q},70%,38%)`,1.8,Math.min(9,s*0.35));
        if(q<=16){const mx=(p[0]+r[0])/2,my=(p[1]+r[1])/2;ctx.fillStyle='#777';ctx.font='10px sans-serif';ctx.textAlign='center';ctx.fillText(String(a),cx+s*mx+6,cy-s*my-4);}
      }
      ctx.fillStyle=INK;ctx.beginPath();ctx.arc(cx,cy,3,0,2*Math.PI);ctx.fill();
      const e=pts[kk];ctx.fillStyle=BLUE;ctx.beginPath();ctx.arc(cx+s*e[0],cy-s*e[1],kk===q?5:4,0,2*Math.PI);ctx.fill();
      // text on the right
      const X=455;let y=30;const line=(t,col,b)=>{ctx.fillStyle=col||INK;ctx.font=(b?'bold 14px':'13px')+' sans-serif';ctx.textAlign='left';ctx.fillText(t,X,y);y+=22;};
      line(`modulus q = ${q}, character χ${sub(ci)}`,INK,true);
      line(`(ℤ/${q}ℤ)ˣ ≅ ${structStr(G)}`);
      G.gens.forEach((g,i)=>{const j=G.chars[ci][i];line(`χ(${g.g}) = e^(2πi·${j}/${g.o})`,'#555');});
      line(`order ${I.ord}, ${I.real?'real':'complex'}, ${I.odd?'odd':'even'}`);
      line(`conductor f = ${I.f}: ${I.f===q?'primitive':'not primitive'}`,I.f===q?GREEN:ACC);
      y+=6;
      line(`τ(χ) = ${fmtC(re,im)}`,BLUE,true);
      line(`|τ(χ)| = ${Math.hypot(re,im).toFixed(4)}`);
      line(`√q = ${sq_.toFixed(4)}`,GREEN);
      if(I.f===q){
        line('primitive ⇒ |τ| = √q',GREEN);
        if(I.real&&q>1){const t2r=(re*re-im*im)/q,t2i=2*re*im/q;line(`τ²/q = ${fmtC(t2r,t2i)} = χ(−1)`,'#555');}
      }else line('not primitive: |τ| need not equal √q',ACC);
      if(kk<q)line(`(only the first ${kk} terms drawn)`,'#888');
      out.textContent=`τ(χ) is the sum of χ(a)·e^(2πia/${q}) (a = 1, …, ${q}); at a not coprime to ${q}, χ(a) = 0 and that step does not move.`;
    }
    draw();
  });
})();
