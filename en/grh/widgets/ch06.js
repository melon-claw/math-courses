// Chapter 6 demos: orbits of powers, multiplication-table heat map, coset blocks
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46';
  function gcd(a,b){while(b){[a,b]=[b,a%b];}return Math.abs(a);}
  function units(n){const u=[];for(let a=1;a<n;a++)if(gcd(a,n)===1)u.push(a);if(n===1)u.push(0);return u;}
  function order(a,n){if(n===1)return 1;let k=1,x=a%n;while(x!==1){x=x*a%n;k++;if(k>n)return -1;}return k;}
  function isPrime(p){if(p<2)return false;for(let d=2;d*d<=p;d++)if(p%d===0)return false;return true;}
  function factor(n){const f={};for(let d=2;d*d<=n;d++)while(n%d===0){f[d]=(f[d]||0)+1;n/=d;}if(n>1)f[n]=(f[n]||0)+1;return f;}
  // invariant factor decomposition of (Z/nZ)^x, d1|d2|...|dr
  function invariantFactors(n){
    const f=factor(n), cyc=[];
    for(const ps in f){const p=+ps,k=f[ps];
      if(p===2){if(k===2)cyc.push(2);else if(k>=3){cyc.push(2);cyc.push(Math.pow(2,k-2));}}
      else cyc.push(Math.pow(p,k-1)*(p-1));}
    const byP={};
    for(const c of cyc){const g=factor(c);for(const ps in g){(byP[ps]=byP[ps]||[]).push(Math.pow(+ps,g[ps]));}}
    let r=0;for(const ps in byP){byP[ps].sort((x,y)=>y-x);r=Math.max(r,byP[ps].length);}
    const d=[];for(let i=0;i<r;i++){let v=1;for(const ps in byP){if(byP[ps][i])v*=byP[ps][i];}d.push(v);}
    return d.reverse(); // ascending: d1|d2|...
  }
  function hue(t,l){return `hsl(${Math.round(330*t)},62%,${l||72}%)`;}
  function btn(root,text,on){const b=document.createElement('button');b.textContent=text;b.addEventListener('click',on);root.appendChild(b);return b;}

  // ---------- Demo 1: orbits of powers ----------
  GRHW.register('ch06-orbit',(root,H)=>{
    const primes=[];for(let p=5;p<=61;p++)if(isPrime(p))primes.push(p);
    let p=13,a=2,shown=Infinity,timer=null;
    const row=H.el(root,'div','ctl');
    H.el(row,'label',null,'Prime p ');
    const sel=H.el(row,'select');
    primes.forEach(q=>{const o=document.createElement('option');o.value=q;o.textContent=q;if(q===p)o.selected=true;sel.appendChild(o);});
    const play=btn(row,'▶ Play step by step',()=>{startPlay();});
    const sa=H.slider(root,'Base a',1,p-1,1,a,v=>{a=v;stopPlay();shown=Infinity;draw();});
    const prow=H.el(root,'div','ctl');
    const {ctx,w,h}=H.canvas(root,720,420);
    const out=H.el(root,'div','out');
    sel.addEventListener('change',()=>{p=+sel.value;sa.input.max=p-1;if(a>p-1)a=2;sa.set(a);});
    function seq(){const s=[];let x=a%p;for(let k=1;k<=p;k++){s.push(x);if(x===1)break;x=x*a%p;}return s;}
    function prims(){const r=[];for(let g=1;g<p;g++)if(order(g,p)===p-1)r.push(g);return r;}
    function stopPlay(){if(timer){clearInterval(timer);timer=null;}}
    function startPlay(){stopPlay();shown=0;draw();timer=setInterval(()=>{shown++;draw();if(shown>=seq().length){stopPlay();}},Math.max(120,2400/seq().length));}
    function draw(){
      const s=seq(),d=s.length,pr=prims();
      // primitive root buttons
      prow.innerHTML='';const lab=document.createElement('span');lab.textContent=`Primitive roots mod ${p} (φ(${p-1}) = ${pr.length} of them; click to select): `;prow.appendChild(lab);
      pr.forEach(g=>{const b=btn(prow,String(g),()=>{sa.set(g);});b.style.margin='0 2px';if(g===a){b.style.background=ACC2;b.style.color='#fff';}});
      ctx.clearRect(0,0,w,h);
      const cx=215,cy=210,R=170;
      const pos=r=>{const th=2*Math.PI*r/p-Math.PI/2;return [cx+R*Math.cos(th),cy+R*Math.sin(th)];};
      ctx.strokeStyle='#ccc';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,R,0,2*Math.PI);ctx.stroke();
      const n=Math.min(shown,d);
      const pts=[1].concat(s);
      const rad=p<=23?12:(p<=41?9:7);
      for(let i=0;i<n;i++){
        const [x1,y1]=pos(pts[i]),[x2,y2]=pos(pts[i+1]);
        const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L;
        const col=d>1?`hsl(${220-200*i/(d-1)},75%,45%)`:ACC2;
        ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2;
        const sx=x1+ux*rad,sy=y1+uy*rad,ex=x2-ux*(rad+2),ey=y2-uy*(rad+2);
        ctx.beginPath();ctx.moveTo(sx,sy);ctx.lineTo(ex,ey);ctx.stroke();
        ctx.beginPath();ctx.moveTo(ex,ey);ctx.lineTo(ex-ux*9-uy*4,ey-uy*9+ux*4);ctx.lineTo(ex-ux*9+uy*4,ey-uy*9-ux*4);ctx.closePath();ctx.fill();
        if(p<=23&&L>40){ctx.font='11px sans-serif';ctx.textAlign='center';ctx.fillText(String(i+1),(x1+x2)/2-uy*10,(y1+y2)/2+ux*10+4);}
      }
      const visited=new Set(s.slice(0,n));
      for(let r=0;r<p;r++){
        const [x,y]=pos(r);
        ctx.beginPath();ctx.arc(x,y,rad,0,2*Math.PI);
        ctx.fillStyle=r===0?'#eee':(visited.has(r)?INK:'#fff');ctx.fill();
        ctx.strokeStyle=r===0?'#bbb':INK;ctx.lineWidth=1;ctx.stroke();
        if(r===a&&r!==0){ctx.strokeStyle=ACC2;ctx.lineWidth=3;ctx.beginPath();ctx.arc(x,y,rad+3,0,2*Math.PI);ctx.stroke();}
        ctx.fillStyle=r===0?'#aaa':(visited.has(r)?'#fff':'#666');
        ctx.font=(rad>=12?'12px':rad>=9?'10px':'9px')+' sans-serif';ctx.textAlign='center';ctx.fillText(String(r),x,y+4);
      }
      // right: table of powers
      const X=440;ctx.textAlign='left';ctx.fillStyle=INK;ctx.font='bold 15px sans-serif';
      ctx.fillText(`a = ${a} (mod ${p})`,X,36);
      ctx.font='14px sans-serif';
      ctx.fillText(`order ord(a) = ${d}`+(n<d?' (playing…)':''),X,60);
      ctx.fillStyle=d===p-1?GREEN:ACC;
      ctx.fillText(d===p-1?'visits all p−1 points: a is a primitive root':`visits only ${d} points: not a primitive root`,X,82);
      ctx.fillStyle='#555';ctx.font='13px sans-serif';
      ctx.fillText(`${d} divides p−1 = ${p-1}, (p−1)/${d} = ${(p-1)/d}`,X,104);
      ctx.fillText('(a consequence of Lagrange’s theorem)',X,122);
      const cols=d>24?3:(d>12?2:1),per=Math.ceil(d/cols),lh=Math.min(20,270/per);
      ctx.font=(lh<16?'11px':'13px')+' sans-serif';
      for(let k=0;k<d;k++){
        const c=Math.floor(k/per),rr=k%per;
        ctx.fillStyle=k<n?(s[k]===1?ACC:INK):'#bbb';
        ctx.fillText(`${a}^${k+1} ≡ ${s[k]}`,X+c*95,148+rr*lh);
      }
      out.textContent=`Powers of a: ${s.slice(0,Math.max(n,0)).join(' → ')}${n>=d?' (back to 1)':''}`;
    }
    sa.fire();
  });

  // ---------- Demo 2: multiplication-table heat map ----------
  GRHW.register('ch06-table',(root,H)=>{
    let n=13,byInd=false,anim=1,from=null,to=null,hover=null,raf=null;
    const row=H.el(root,'div','ctl');
    const cbl=H.el(row,'label');const cb=document.createElement('input');cb.type='checkbox';cbl.appendChild(cb);cbl.appendChild(document.createTextNode(' sort by index (discrete log)'));
    const sn=H.slider(root,'Modulus n',3,50,1,n,v=>{n=v;setup(false);});
    const {c,ctx,w,h}=H.canvas(root,720,440);
    const out=H.el(root,'div','out');
    let U,g,ind,phi,orderIdx;
    function primRoot(){if(U.length===1)return U[0];for(const x of U)if(order(x,n)===U.length)return x;return null;}
    function natural(){const m={};U.forEach((a,i)=>m[a]=i);return m;}
    function byIndex(){const m={};let x=1;for(let k=0;k<phi;k++){m[x]=k;x=x*g%n;}return m;}
    function setup(keepAnim){
      U=units(n);phi=U.length;g=primRoot();
      ind=null;if(g!==null){ind={};let x=1;for(let k=0;k<phi;k++){ind[x]=k;x=x*g%n;}}
      cb.disabled=(g===null);
      if(g===null&&byInd){byInd=false;cb.checked=false;}
      to=(byInd&&g!==null)?byIndex():natural();from=to;anim=1;draw();
    }
    cb.addEventListener('change',()=>{byInd=cb.checked;from=to;to=byInd?byIndex():natural();anim=0;
      const t0=performance.now();cancelAnimationFrame(raf);
      const step=t=>{anim=Math.min(1,(t-t0)/700);draw();if(anim<1)raf=requestAnimationFrame(step);};raf=requestAnimationFrame(step);});
    const G0=40,S=380;
    function colorOf(v){ // colour of the product
      if(ind)return hue(ind[v]/phi);
      return hue(U.indexOf(v)/phi);
    }
    function draw(){
      ctx.clearRect(0,0,w,h);
      const cs=S/phi,e=anim<1?(1-Math.cos(Math.PI*anim))/2:1;
      const P=a=>(from[a]*(1-e)+to[a]*e);
      for(const a of U)for(const b of U){
        const v=a*b%n;const x=G0+P(b)*cs,y=G0+P(a)*cs;
        ctx.fillStyle=colorOf(v);ctx.fillRect(x,y,cs+0.5,cs+0.5);
        if(cs>=17){ctx.fillStyle=INK;ctx.font=(cs>=24?'12px':'10px')+' sans-serif';ctx.textAlign='center';ctx.fillText(String(v),x+cs/2,y+cs/2+4);}
      }
      // row and column labels
      ctx.fillStyle=BLUE;ctx.textAlign='center';ctx.font=(cs>=14?'11px':'8px')+' sans-serif';
      for(const a of U){const q=P(a)*cs+cs/2;
        if(cs>=9||a===1){ctx.fillText(String(a),G0+q,G0-8);ctx.textAlign='right';ctx.fillText(String(a),G0-5,G0+q+4);ctx.textAlign='center';}}
      if(hover){const [a,b]=hover;ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.strokeRect(G0+P(b)*cs,G0+P(a)*cs,cs,cs);}
      // explanation on the right
      const X=450;ctx.textAlign='left';ctx.fillStyle=INK;ctx.font='bold 15px sans-serif';
      ctx.fillText(`(ℤ/${n}ℤ)ˣ, order φ(${n}) = ${phi}`,X,50);
      ctx.font='13px sans-serif';
      const inv=invariantFactors(n);
      const dec=inv.length?inv.map(d=>'C'+d).join(' × '):'C1';
      ctx.fillText(`structure: ≅ ${dec}`,X,76);
      if(g!==null){
        ctx.fillStyle=GREEN;ctx.fillText(`cyclic, primitive root g = ${g}`,X,100);
        ctx.fillStyle='#444';
        const lines=byInd?['Rows and columns sorted as g⁰, g¹, g², …:','row i, column j is g^(i+j),','depends only on i+j: diagonal stripes,','i.e. the addition table of ℤ/'+phi+'ℤ.']
                         :['colour = index ind_g of the product.','In natural order the colours look random;','tick "sort by index"','to see it become an addition table.'];
        lines.forEach((t,i)=>ctx.fillText(t,X,128+i*20));
      }else{
        ctx.fillStyle=ACC;ctx.fillText('not cyclic: no primitive root,',X,100);
        ctx.fillText('no single set of diagonal stripes.',X,120);
        ctx.fillStyle='#444';ctx.fillText(`the largest order is only ${inv[inv.length-1]} < ${phi}.`,X,148);
        ctx.fillText('(colours numbered by element)',X,168);
      }
      // colour bar
      ctx.fillStyle='#444';ctx.fillText(g!==null?'colour ↔ index 0 … '+(phi-1):'colour ↔ element',X,236);
      for(let i=0;i<phi;i++){ctx.fillStyle=hue(i/phi);ctx.fillRect(X+i*(240/phi),244,240/phi+0.5,16);}
      if(g!==null&&phi<=24){ctx.font='10px sans-serif';ctx.fillStyle=INK;ctx.textAlign='center';
        let x=1;for(let k=0;k<phi;k++){ctx.fillText(String(x),X+(k+0.5)*(240/phi),274);x=x*g%n;}
        ctx.textAlign='left';ctx.fillText('↑ corresponding element g^k',X,290);}
      ctx.textAlign='left';
    }
    c.addEventListener('mousemove',ev=>{const r=c.getBoundingClientRect(),sx=(ev.clientX-r.left)*w/r.width,sy=(ev.clientY-r.top)*h/r.height;
      const cs=S/phi,i=Math.floor((sy-G0)/cs),j=Math.floor((sx-G0)/cs);
      if(i>=0&&j>=0&&i<phi&&j<phi){const inv={};for(const a of U)inv[Math.round(to[a])]=a;const a=inv[i],b=inv[j];hover=[a,b];
        let t=`${a} × ${b} ≡ ${a*b%n} (mod ${n})`;
        if(ind)t+=`; indices: ${ind[a]} + ${ind[b]} ≡ ${ind[a*b%n]} (mod ${phi})`;out.textContent=t;}
      else{hover=null;out.textContent='Hover over a cell to see the multiplication.';}draw();});
    c.addEventListener('mouseleave',()=>{hover=null;draw();});
    out.textContent='Hover over a cell to see the multiplication.';
    sn.input.parentNode.nextSibling.textContent=n;
    setup(false);
  });

  // ---------- Demo 3: coset blocks ----------
  GRHW.register('ch06-cosets',(root,H)=>{
    let n=13,ai=2;
    const sn=H.slider(root,'Modulus n',3,45,1,n,v=>{n=v;U=units(n);sa.input.max=U.length-1;if(ai>U.length-1)ai=Math.min(1,U.length-1);sa.set(ai);});
    let U=units(n);
    const sa=H.slider(root,'Element a (drag to move through (ℤ/nℤ)ˣ)',0,U.length-1,1,ai,v=>{ai=v;draw();});
    sa.input.parentNode.nextSibling.style.display='none';
    const box=H.el(root,'div');box.style.cssText='margin:8px 0;font-family:sans-serif;';
    const out=H.el(root,'div','out');
    const COLS=[BLUE,GREEN,ACC2,ACC,'#7c3aed','#0e7490','#b91c1c','#4d7c0f','#a16207','#be185d'];
    function draw(){
      U=units(n);const a=U[ai];const d=order(a,n);
      const Hs=[];let x=1;for(let k=0;k<d;k++){Hs.push(x);x=x*a%n;}
      const seen=new Set(),rows=[];
      for(const r of U){if(seen.has(r))continue;const cos=Hs.map(h=>r*h%n);cos.forEach(v=>seen.add(v));rows.push([r,cos]);}
      box.innerHTML='';
      const sz=Math.max(18,Math.min(34,Math.floor(600/d)));
      rows.forEach(([r,cos],i)=>{
        const col=COLS[i%COLS.length];
        const line=document.createElement('div');line.style.cssText='display:flex;align-items:center;margin:3px 0;flex-wrap:wrap;';
        const lab=document.createElement('div');lab.textContent=i===0?'H = ⟨'+a+'⟩':r+'·H';
        lab.style.cssText=`width:78px;font-size:13px;color:${col};text-align:right;padding-right:8px;flex:none;`;line.appendChild(lab);
        cos.forEach(v=>{const c=document.createElement('div');c.textContent=v;
          c.style.cssText=`width:${sz}px;height:${sz}px;line-height:${sz}px;text-align:center;font-size:${sz>=26?13:10}px;margin:1px;border:1.5px solid ${col};border-radius:5px;background:${col}1f;color:#1f2328;flex:none;`;
          line.appendChild(c);});
        box.appendChild(line);
      });
      out.textContent=`a = ${a}, ord(a) = |H| = ${d}; ${rows.length} cosets, pairwise disjoint and of equal size: φ(${n}) = ${U.length} = ${rows.length} × ${d}.`;
    }
    sn.input.parentNode.nextSibling.textContent=n;
    draw();
  });
})();
