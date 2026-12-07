// Chapter 28 demos: parameter scales, size of C(2n,n) vs divisibility, cancellation of the main term, the arithmetic of one half
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GREY='#9aa0a6';
  function sci(x,d){if(d==null)d=2;if(!isFinite(x))return String(x);if(x===0)return '0';const e=Math.floor(Math.log10(Math.abs(x)));const m=x/Math.pow(10,e);
    if(e>=-2&&e<=4)return (+x.toFixed(d)).toString();return (+m.toFixed(d))+'×10^'+e;}
  function fmt(x,d){if(d==null)d=3;if(Math.abs(x)<1e-12)x=0;return (+x.toFixed(d)).toString();}
  function primesUpTo(n){const s=new Uint8Array(n+1);const out=[];for(let i=2;i<=n;i++){if(!s[i]){out.push(i);for(let j=i*i;j<=n;j+=i)s[j]=1;}}return out;}
  function table(parent,rows,head){const t=document.createElement('table');t.style.borderCollapse='collapse';t.style.margin='6px 0';t.style.fontSize='14px';
    if(head){const tr=document.createElement('tr');head.forEach(h=>{const th=document.createElement('th');th.textContent=h;th.style.padding='2px 8px';th.style.borderBottom='1px solid '+GREY;th.style.textAlign='left';tr.appendChild(th);});t.appendChild(tr);}
    rows.forEach(r=>{const tr=document.createElement('tr');r.forEach((c,i)=>{const td=document.createElement('td');td.style.padding='2px 8px';
      if(c&&typeof c==='object'){td.textContent=c.t;if(c.col)td.style.color=c.col;if(c.b)td.style.fontWeight='600';}else td.textContent=c;tr.appendChild(td);});t.appendChild(tr);});
    parent.innerHTML='';parent.appendChild(t);}

  // ---------- Demo 1: parameter scales ----------
  GRHW.register('ch28-params',(root,H)=>{
    let eps=0.009,u=20,lc=5;
    const {ctx,w,h}=H.canvas(root,720,250);
    const out=H.el(root,'div','out');
    const tb=H.el(root,'div');
    const chk=H.el(root,'div');
    H.slider(root,'ε',0.001,0.0099,0.0001,eps,v=>{eps=v;draw();});
    H.slider(root,'log₁₀(ln x)',15,25,0.5,u,v=>{u=v;draw();});
    H.slider(root,'log₁₀ C (illustrative constant)',4,8,0.5,lc,v=>{lc=v;draw();});
    function draw(){
      const L=Math.pow(10,u);
      // [name, type 'ln' or 'lnln', coefficient c (relative to ln x), description]
      const Q=[
        ['m','ln',0.5,'√x ≤ m ≤ 2√x'],
        ['r, k, t','ln',5,'x⁵ ≤ r ≤ 3x⁵, k = r+1−m, t = 5r'],
        ['f, T','ln',11,'T ≈ x¹¹, f = Tφ(q₀)'],
        ['Δ','ln',40,'Δ = 2r⁸'],
        ['x₁','lnln',eps/6,'x₁ = ⌊exp(x^(ε/6))⌋'],
        ['b, a, M','lnln',eps,'ln b ≈ x^ε, a = xb, M ∈ [b²⁰, b²²]'],
        ['errorUnit','lnln',eps,'f·a·ln³b'],
        ['N','lnln',0.5+eps,'ln N ≈ m ln b']
      ];
      ctx.clearRect(0,0,w,h);
      // horizontal axis: log10 of (ln Q or lnln Q)
      const x0=150,x1=700,lo=Math.floor(u-4),hi=Math.ceil(u+2);
      const X=v=>x0+(v-lo)/(hi-lo)*(x1-x0);
      ctx.font='13px sans-serif';ctx.fillStyle=INK;ctx.strokeStyle=GREY;ctx.lineWidth=1;
      for(let k=lo;k<=hi;k++){ctx.beginPath();ctx.moveTo(X(k),18);ctx.lineTo(X(k),h-22);ctx.stroke();ctx.fillText('10^'+k,X(k)-14,h-6);}
      ctx.strokeStyle=ACC;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(X(u),14);ctx.lineTo(X(u),h-22);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=ACC;ctx.fillText('ln x',X(u)+3,14);
      Q.forEach((q,i)=>{const y=34+i*25;const val=q[2]*L;const lv=Math.log10(val);
        ctx.fillStyle=INK;ctx.fillText((q[1]==='ln'?'ln ':'lnln ')+q[0],8,y+4);
        const col=q[1]==='ln'?BLUE:ACC2;ctx.fillStyle=col;ctx.fillRect(x0,y-7,Math.max(2,X(Math.max(lo,lv))-x0),14);
      });
      ctx.fillStyle=BLUE;ctx.fillRect(x0,h-40,0,0);
      out.textContent='Blue bars: ln Q (polynomial in x); orange bars: lnln Q (doubly exponential in x). The horizontal axis is logarithmic; the dashed line is ln x = 10^'+u+'.';
      table(tb,Q.map(q=>[q[0],(q[1]==='ln'?'ln':'lnln')+' ≈ '+fmt(q[2],5)+'·ln x',sci(q[2]*L),q[3]]),['quantity','scale','value','definition']);
      const C=Math.pow(10,lc),eL=eps*L;
      const tests=[
        ['(i) 10¹²C ≤ lnln b', 'εL = '+sci(eL)+' vs 10¹²C = '+sci(1e12*C), eL>=1e12*C],
        ['(ii) (ln b)¹⁰⁰ ≤ x', '100ε = '+fmt(100*eps,3)+' ≤ 1', 100*eps<=1],
        ['(iii) x^(10⁶) ≤ x₁', 'ln(10⁶ ln x) = '+fmt(Math.log(1e6*L),1)+' vs εL/6 = '+sci(eL/6), Math.log(1e6*L)<=eL/6],
        ['(iv) x₁^(10⁶) ≤ b', 'ln 10⁶ = 13.8 vs (5/6)εL = '+sci(5*eL/6), Math.log(1e6)<=5*eL/6],
        ['(v) (ln x₁)⁶ ≤ ln b', '(x^(ε/6))⁶ = x^ε ≤ ln b: the equality case; rounding only makes the left side smaller', true]
      ];
      table(chk,tests.map(t=>[t[0],t[1],{t:t[2]?'holds':'fails',col:t[2]?GREEN:ACC,b:true}]),['scale inequality','comparison (L = ln x)','']);
    }
    draw();
  });

  // ---------- Demo 2: size of C(2n,n) vs divisibility ----------
  GRHW.register('ch28-binom',(root,H)=>{
    let n=30;
    const {ctx,w,h}=H.canvas(root,720,300);
    const out=H.el(root,'div','out');
    H.slider(root,'n',3,400,1,n,v=>{n=v;draw();});
    function vp(p){let v=0;for(let q=p;q<=2*n;q*=p)v+=Math.floor(2*n/q)-2*Math.floor(n/q);return v;}
    function draw(){
      const P=primesUpTo(2*n);
      const data=P.map(p=>({p,v:vp(p)}));
      let lnC=0;for(let k=1;k<=n;k++)lnC+=Math.log((n+k)/k);
      let S=0,theta=0,okPow=true,okMid=true;
      data.forEach(d=>{S+=d.v*Math.log(d.p);if(d.p>n)theta+=Math.log(d.p);if(Math.pow(d.p,d.v)>2*n)okPow=false;if(3*d.p>2*n&&d.p<=n&&d.v!==0)okMid=false;});
      ctx.clearRect(0,0,w,h);
      const x0=50,x1=w-10,y0=h-36,top=20;
      const maxH=Math.max(Math.log(2*n),...data.map(d=>d.v*Math.log(d.p)),1);
      const Y=v=>y0-v/maxH*(y0-top);
      const bw=(x1-x0)/P.length;
      ctx.strokeStyle=GREY;ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x1,y0);ctx.moveTo(x0,y0);ctx.lineTo(x0,top);ctx.stroke();
      // ln(2n) reference line: p^v ≤ 2n
      ctx.strokeStyle=ACC;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(x0,Y(Math.log(2*n)));ctx.lineTo(x1,Y(Math.log(2*n)));ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=ACC;ctx.font='12px sans-serif';ctx.fillText('ln(2n)',x1-44,Y(Math.log(2*n))-4);
      data.forEach((d,i)=>{const col=d.p>n?ACC2:(3*d.p>2*n?GREY:BLUE);ctx.fillStyle=col;
        const hh=y0-Y(d.v*Math.log(d.p));ctx.fillRect(x0+i*bw+bw*0.12,y0-hh,Math.max(1,bw*0.76),hh);
        if(d.v===0&&3*d.p>2*n&&d.p<=n){ctx.fillRect(x0+i*bw+bw*0.12,y0-2,Math.max(1,bw*0.76),2);}
      });
      ctx.fillStyle=INK;ctx.font='12px sans-serif';
      const step=Math.max(1,Math.ceil(P.length/16));
      data.forEach((d,i)=>{if(i%step===0)ctx.fillText(String(d.p),x0+i*bw,y0+14);});
      ctx.fillText('p',x1-8,y0+28);ctx.fillText('v_p·ln p',4,top-6);
      ctx.fillStyle=ACC2;ctx.fillRect(x0+300,4,10,10);ctx.fillStyle=INK;ctx.fillText('n<p≤2n',x0+314,13);
      ctx.fillStyle=GREY;ctx.fillRect(x0+380,4,10,10);ctx.fillStyle=INK;ctx.fillText('2n/3<p≤n (v=0)',x0+394,13);
      ctx.fillStyle=BLUE;ctx.fillRect(x0+510,4,10,10);ctx.fillStyle=INK;ctx.fillText('p≤2n/3',x0+524,13);
      out.textContent='θ(2n)−θ(n) = '+fmt(theta,2)+' ≤ Σ v_p ln p = '+fmt(S,2)+' (= ln C(2n,n) = '+fmt(lnC,2)+') ≤ 2n ln 2 = '+fmt(2*n*Math.log(2),2)
        +'. Every p^v ≤ 2n: '+(okPow?'yes':'no')+'; no prime in (2n/3, n] divides it: '+(okMid?'yes':'no')+'.';
    }
    draw();
  });

  // ---------- Demo 3: cancellation of the main term ----------
  GRHW.register('ch28-cancel',(root,H)=>{
    let Hm=50,r=0.75;const IPD=20;
    const {ctx,w,h}=H.canvas(root,720,300);
    const out=H.el(root,'div','out');
    H.slider(root,'main term H (in units of ℓ)',0,200,1,Hm,v=>{Hm=v;draw();});
    H.slider(root,'n/d',0.5,1,0.01,r,v=>{r=v;draw();});
    const exact=(H_,r_)=>((r_-1)*H_+r_+3+2*IPD)/r_;
    const code=r_=>(4+2*IPD)/r_;
    function draw(){
      ctx.clearRect(0,0,w,h);
      const x0=60,x1=w-20,y0=h-40,top=20,ymin=-120,ymax=100;
      const X=v=>x0+v/200*(x1-x0),Y=v=>y0-(v-ymin)/(ymax-ymin)*(y0-top);
      ctx.strokeStyle=GREY;ctx.lineWidth=1;ctx.font='12px sans-serif';ctx.fillStyle=INK;
      for(let v=ymin;v<=ymax;v+=40){ctx.beginPath();ctx.moveTo(x0,Y(v));ctx.lineTo(x1,Y(v));ctx.stroke();ctx.fillText(String(v),x0-34,Y(v)+4);}
      for(let v=0;v<=200;v+=50){ctx.fillText(String(v),X(v)-8,y0+16);}
      ctx.fillText('H / ℓ',x1-30,y0+30);ctx.fillText('upper bound on m·rem / ℓ',x0,top-6);
      ctx.strokeStyle=INK;ctx.lineWidth=1.5;ctx.beginPath();ctx.moveTo(x0,Y(0));ctx.lineTo(x1,Y(0));ctx.stroke();
      // the code's bound
      ctx.strokeStyle=BLUE;ctx.lineWidth=2.5;ctx.beginPath();ctx.moveTo(x0,Y(code(r)));ctx.lineTo(x1,Y(code(r)));ctx.stroke();
      // the exactly derived bound
      ctx.strokeStyle=ACC2;ctx.beginPath();
      for(let v=0;v<=200;v+=2){const yy=Math.max(ymin,Math.min(ymax,exact(v,r)));if(v===0)ctx.moveTo(X(v),Y(yy));else ctx.lineTo(X(v),Y(yy));}
      ctx.stroke();
      const e=exact(Hm,r);
      ctx.fillStyle=ACC;ctx.beginPath();ctx.arc(X(Hm),Y(Math.max(ymin,Math.min(ymax,e))),5,0,7);ctx.fill();
      ctx.fillStyle=BLUE;ctx.fillText('code bound (d/n)·44',x1-130,Y(code(r))-6);
      ctx.fillStyle=ACC2;ctx.fillText('derived exactly from A, C',X(4),Y(Math.max(ymin,Math.min(ymax,exact(0,r))))+16);
      out.textContent='n/d = '+fmt(r,2)+', H = '+Hm+'ℓ: exact derivation gives m·rem ≤ '+fmt(e,2)+'ℓ'+(e<0?' (negative: a contradiction unless rem<0)':'')
        +'; the code bound m·rem ≤ '+fmt(code(r),2)+'ℓ does not depend on H. At n = d the two lines meet at 44ℓ. (iPD approximated as 20ℓ)';
    }
    draw();
  });

  // ---------- Demo 4: the arithmetic of one half ----------
  GRHW.register('ch28-half',(root,H)=>{
    let eps=0.005,th=0.5;
    const {ctx,w,h}=H.canvas(root,720,230);
    const out=H.el(root,'div','out');
    H.slider(root,'ε (< 1/100)',0.001,0.0099,0.0001,eps,v=>{eps=v;draw();});
    H.slider(root,'θ (m ≈ x^θ)',0,1,0.01,th,v=>{th=v;draw();});
    function draw(){
      ctx.clearRect(0,0,w,h);
      const lo=-2.5,hi=1,x0=40,x1=w-30;
      const X=v=>x0+(v-lo)/(hi-lo)*(x1-x0);
      ctx.font='12px sans-serif';ctx.strokeStyle=GREY;ctx.fillStyle=INK;ctx.lineWidth=1;
      const ya=h-36;
      ctx.beginPath();ctx.moveTo(x0,ya);ctx.lineTo(x1,ya);ctx.stroke();
      for(let v=-2.5;v<=1.001;v+=0.5){ctx.beginPath();ctx.moveTo(X(v),ya-4);ctx.lineTo(X(v),ya+4);ctx.stroke();ctx.fillText(fmt(v,1),X(v)-10,ya+18);}
      ctx.strokeStyle=ACC;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(X(0),14);ctx.lineTo(X(0),ya);ctx.moveTo(X(-0.5),14);ctx.lineTo(X(-0.5),ya);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=ACC;ctx.fillText('0 (trivial)',X(0)+3,24);ctx.fillText('−1/2 (GRH needs −1/2 + arbitrarily small)',X(-0.5)-230,24);
      const terms=[['φ(q₀)ln⁶b/m',-th+6*eps,BLUE],['|R_q₀(x₁)|',-2,GREEN],['ln b·|R₁(x₁)|',eps-2,ACC2]];
      terms.forEach((t,i)=>{const y=50+i*36;ctx.fillStyle=t[2];ctx.beginPath();ctx.arc(X(Math.max(lo,Math.min(hi,t[1]))),y,6,0,7);ctx.fill();
        ctx.fillStyle=INK;ctx.fillText(t[0]+': x^'+fmt(t[1],3),Math.min(X(Math.max(lo,Math.min(hi,t[1])))+10,x1-170),y+4);});
      const fin=Math.max(...terms.map(t=>t[1]));
      ctx.strokeStyle=INK;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(X(Math.max(lo,Math.min(hi,fin))),40);ctx.lineTo(X(Math.max(lo,Math.min(hi,fin))),ya);ctx.stroke();
      const m1=6*eps;
      out.textContent='final exponent = max = '+fmt(fin,3)+(fin<0?' (R_q₀(x) → 0)':' (the bound does not tend to 0; nothing follows)')
        +'. At θ = 1/2 it is −1/2 + 6ε = '+fmt(-0.5+6*eps,3)+'; compare m = 1 (θ = 0): '+fmt(m1,3)+' > 0. To get x^(β−1) for every β > 1/2 one needs θ ≥ 1/2 and ε arbitrarily small.';
    }
    draw();
  });
})();
