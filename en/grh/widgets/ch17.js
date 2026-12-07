// Chapter 17 demos: U(2) and the Hopf map, level curves of 2D forms, finite unitary groups over ℤ[i]²
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46';
  // ---------- complex helpers ----------
  const C=(re,im)=>({re:re,im:im||0});
  const add=(a,b)=>C(a.re+b.re,a.im+b.im);
  const mul=(a,b)=>C(a.re*b.re-a.im*b.im,a.re*b.im+a.im*b.re);
  const conj=a=>C(a.re,-a.im);
  const abs2=a=>a.re*a.re+a.im*a.im;
  const expi=t=>C(Math.cos(t),Math.sin(t));
  const scl=(s,a)=>C(s*a.re,s*a.im);
  function fmt(a,d){
    d=d==null?3:d;
    const r=Math.abs(a.re)<5e-4?0:a.re, i=Math.abs(a.im)<5e-4?0:a.im;
    if(i===0)return r.toFixed(d);
    if(r===0)return (i<0?'−':'')+Math.abs(i).toFixed(d)+'i';
    return r.toFixed(d)+(i<0?'−':'+')+Math.abs(i).toFixed(d)+'i';
  }
  function gfmt(a,b){ // Gaussian integer a+bi
    if(b===0)return (a<0?'−':'')+Math.abs(a);
    let s='';
    if(a!==0)s+=(a<0?'−':'')+Math.abs(a);
    const bb=Math.abs(b)===1?'':String(Math.abs(b));
    if(a!==0)s+=(b<0?'−':'+')+bb+'i';else s+=(b<0?'−':'')+bb+'i';
    return s;
  }
  function btnRow(root,items,onPick){
    const d=H0.el(root,'div','ctl');const bs=[];
    items.forEach((it,k)=>{const b=document.createElement('button');b.textContent=it;b.style.cssText='font-size:.85em;padding:.15em .6em;border:1px solid #bbb;border-radius:5px;background:#f6f6f6;cursor:pointer';
      b.addEventListener('click',()=>{bs.forEach(x=>x.style.background='#f6f6f6');b.style.background='#fde7d6';onPick(k);});d.appendChild(b);bs.push(b);});
    return {div:d,buttons:bs,pick:k=>{bs.forEach(x=>x.style.background='#f6f6f6');bs[k].style.background='#fde7d6';}};
  }
  let H0=null;

  // ---------- Demo 1: U(2), the Hopf map ----------
  GRHW.register('ch17-u2',(root,H)=>{
    H0=H;
    let phi=35*Math.PI/180, psi=20*Math.PI/180, chi=110*Math.PI/180, th=0, eps=0;
    const cv=H.canvas(root,720,330);const ctx=cv.ctx;
    const s1=H.slider(root,'φ (degrees)',0,90,1,35,v=>{phi=v*Math.PI/180;draw();});
    const s2=H.slider(root,'ψ (degrees)',0,360,1,20,v=>{psi=v*Math.PI/180;draw();});
    const s3=H.slider(root,'χ (degrees)',0,360,1,110,v=>{chi=v*Math.PI/180;draw();});
    const s4=H.slider(root,'overall phase θ (degrees)',0,360,1,0,v=>{th=v*Math.PI/180;draw();});
    const s5=H.slider(root,'non-unitary perturbation ε',0,0.6,0.01,0,v=>{eps=v;draw();});
    const out=H.el(root,'div','out');const out2=H.el(root,'div','out');
    // sample vectors: 12 points on the 60° latitude circle of S² + 4 points on a meridian, lifted to S³
    const samples=[];
    for(let k=0;k<12;k++)samples.push({a:Math.PI/3,b:2*Math.PI*k/12,col:`hsl(${k*30},70%,45%)`});
    for(let k=1;k<=4;k++)samples.push({a:Math.PI/3+k*Math.PI/7.5,b:0,col:'#555'});
    samples.forEach(s=>{s.z1=C(Math.cos(s.a/2),0);s.z2=scl(Math.sin(s.a/2),expi(-s.b));});
    function hopf(z1,z2){const w=mul(z1,conj(z2));return [2*w.re,2*w.im,abs2(z1)-abs2(z2)];}
    const tilt=0.42, rot=0.5;
    function proj(p){ // rotate by rot about z, tilt about x, project to (x, z)
      let x=p[0]*Math.cos(rot)-p[1]*Math.sin(rot), y=p[0]*Math.sin(rot)+p[1]*Math.cos(rot), z=p[2];
      const y2=y*Math.cos(tilt)-z*Math.sin(tilt), z2=y*Math.sin(tilt)+z*Math.cos(tilt);
      return {x:x,y:-z2,depth:y2};
    }
    function draw(){
      const a=scl(Math.cos(phi),expi(psi)), b=scl(Math.sin(phi),expi(chi)), e=expi(th);
      // g = e^{iθ} [[a, -b̄],[b, ā]] · diag(1+ε, 1)
      let g=[[mul(e,a),mul(e,scl(-1,conj(b)))],[mul(e,b),mul(e,conj(a))]];
      g=[[scl(1+eps,g[0][0]),g[0][1]],[scl(1+eps,g[1][0]),g[1][1]]];
      const W=cv.w,Hh=cv.h;ctx.clearRect(0,0,W,Hh);
      // left: sphere
      const cx=180,cy=165,R=120;
      ctx.strokeStyle='#bbb';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,R,0,2*Math.PI);ctx.stroke();
      // equator
      ctx.setLineDash([3,3]);ctx.beginPath();
      for(let k=0;k<=72;k++){const t=2*Math.PI*k/72;const q=proj([Math.cos(t),Math.sin(t),0]);k?ctx.lineTo(cx+R*q.x,cy+R*q.y):ctx.moveTo(cx+R*q.x,cy+R*q.y);}ctx.stroke();ctx.setLineDash([]);
      // north pole
      const np=proj([0,0,1]);ctx.fillStyle='#999';ctx.font='11px sans-serif';ctx.fillText('N',cx+R*np.x+4,cy+R*np.y-4);
      const pts=[];
      samples.forEach(s=>{
        const p0=hopf(s.z1,s.z2);
        const w1=add(mul(g[0][0],s.z1),mul(g[0][1],s.z2)), w2=add(mul(g[1][0],s.z1),mul(g[1][1],s.z2));
        const p1=hopf(w1,w2);
        s.n2=abs2(w1)+abs2(w2);
        pts.push({p:proj(p0),col:s.col,fill:false});pts.push({p:proj(p1),col:s.col,fill:true});
      });
      pts.sort((u,v)=>u.p.depth-v.p.depth);
      pts.forEach(o=>{const X=cx+R*o.p.x,Y=cy+R*o.p.y;ctx.globalAlpha=o.p.depth<0?1:0.45;
        ctx.beginPath();ctx.arc(X,Y,o.fill?5:4,0,2*Math.PI);
        if(o.fill){ctx.fillStyle=o.col;ctx.fill();}else{ctx.strokeStyle=o.col;ctx.lineWidth=1.5;ctx.stroke();}});
      ctx.globalAlpha=1;
      ctx.fillStyle=INK;ctx.font='12px sans-serif';ctx.textAlign='center';
      ctx.fillText('Hopf image: hollow = v, solid = g v (translucent = back of sphere)',cx,20);
      // right: bar chart of |gv|²
      const x0=390,y0=280,bw=18;
      ctx.textAlign='left';ctx.fillText('|g v|² = |z₁|²+|z₂|² for 16 unit vectors v',x0,20);
      const top=40, ymax=1.8, hpx=y0-top;
      ctx.strokeStyle='#999';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+16*(bw+4)+6,y0);ctx.stroke();
      const y1=y0-hpx*(1/ymax);
      ctx.strokeStyle=GREEN;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo(x0,y1);ctx.lineTo(x0+16*(bw+4)+6,y1);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle=GREEN;ctx.font='11px sans-serif';ctx.fillText('1',x0-12,y1+4);
      samples.forEach((s,k)=>{const h=hpx*Math.min(s.n2,ymax)/ymax;ctx.fillStyle=s.col;ctx.fillRect(x0+4+k*(bw+4),y0-h,bw,h);});
      let mn=1e9,mx=-1e9;samples.forEach(s=>{mn=Math.min(mn,s.n2);mx=Math.max(mx,s.n2);});
      ctx.fillStyle=INK;ctx.font='12px sans-serif';
      ctx.fillText(`min ${mn.toFixed(4)}, max ${mx.toFixed(4)}`,x0,y0+22);
      // g*g and det
      const gs=[[0,0],[0,0]];
      for(let i=0;i<2;i++)for(let j=0;j<2;j++){gs[i][j]=add(mul(conj(g[0][i]),g[0][j]),mul(conj(g[1][i]),g[1][j]));}
      const det=add(mul(g[0][0],g[1][1]),scl(-1,mul(g[0][1],g[1][0])));
      out.textContent=`g = [[${fmt(g[0][0])}, ${fmt(g[0][1])}], [${fmt(g[1][0])}, ${fmt(g[1][1])}]]    det g = ${fmt(det)} (|det g| = ${Math.sqrt(abs2(det)).toFixed(3)})`;
      out2.textContent=`g*g = [[${fmt(gs[0][0])}, ${fmt(gs[0][1])}], [${fmt(gs[1][0])}, ${fmt(gs[1][1])}]]  →  `+(eps===0?'the identity: g is unitary, all vector lengths are preserved, and the Hopf image rotates on the sphere (θ does not affect the Hopf image).':'not the identity: g is not unitary, some vectors are stretched, and the Hopf image leaves the sphere.');
    }
    [s1,s2,s3,s4,s5].forEach(x=>x.fire());
  });

  // ---------- Demo 2: level curves of 2D symmetric forms ----------
  GRHW.register('ch17-conic',(root,H)=>{
    H0=H;
    let a=1,b=0.3,c=0.5;
    const cv=H.canvas(root,720,380);const ctx=cv.ctx;
    const presets=[['definite',1,0.3,0.5],['indefinite',1,0.6,-0.5],['degenerate',1,1,1],['hyperbolic plane',0,1,0],['negative definite',-1,0,-0.6]];
    const row=btnRow(root,presets.map(p=>p[0]),k=>{const p=presets[k];sa.set(p[1]);sb.set(p[2]);sc.set(p[3]);});
    const sa=H.slider(root,'a',-2,2,0.05,a,v=>{a=v;draw();});
    const sb=H.slider(root,'b',-2,2,0.05,b,v=>{b=v;draw();});
    const sc=H.slider(root,'c',-2,2,0.05,c,v=>{c=v;draw();});
    const out=H.el(root,'div','out');
    const L=3, ox=230, oy=190, S=58; // window [-L,L]^2, S pixels per unit
    const X=u=>ox+u*S, Y=v=>oy-v*S;
    function contour(level,color,dash){
      const N=150, h=2*L/N;const f=(x,y)=>a*x*x+2*b*x*y+c*y*y-level;
      ctx.strokeStyle=color;ctx.lineWidth=2;ctx.setLineDash(dash||[]);ctx.beginPath();
      const val=[];for(let i=0;i<=N;i++){val.push([]);for(let j=0;j<=N;j++)val[i].push(f(-L+i*h,-L+j*h));}
      for(let i=0;i<N;i++)for(let j=0;j<N;j++){
        const x0=-L+i*h,y0=-L+j*h;const v00=val[i][j],v10=val[i+1][j],v01=val[i][j+1],v11=val[i+1][j+1];
        const P=[];
        const ed=(va,vb,xa,ya,xb,yb)=>{if((va<0)!==(vb<0)){const t=va/(va-vb);P.push([xa+t*(xb-xa),ya+t*(yb-ya)]);}};
        ed(v00,v10,x0,y0,x0+h,y0);ed(v10,v11,x0+h,y0,x0+h,y0+h);ed(v11,v01,x0+h,y0+h,x0,y0+h);ed(v01,v00,x0,y0+h,x0,y0);
        if(P.length===2){ctx.moveTo(X(P[0][0]),Y(P[0][1]));ctx.lineTo(X(P[1][0]),Y(P[1][1]));}
        else if(P.length===4){ctx.moveTo(X(P[0][0]),Y(P[0][1]));ctx.lineTo(X(P[1][0]),Y(P[1][1]));ctx.moveTo(X(P[2][0]),Y(P[2][1]));ctx.lineTo(X(P[3][0]),Y(P[3][1]));}
      }
      ctx.stroke();ctx.setLineDash([]);
    }
    function line(dx,dy,color,w,dash){const n=Math.hypot(dx,dy);dx/=n;dy/=n;ctx.strokeStyle=color;ctx.lineWidth=w;ctx.setLineDash(dash||[]);ctx.beginPath();ctx.moveTo(X(-L*1.5*dx),Y(-L*1.5*dy));ctx.lineTo(X(L*1.5*dx),Y(L*1.5*dy));ctx.stroke();ctx.setLineDash([]);}
    function draw(){
      const W=cv.w,Hh=cv.h;ctx.clearRect(0,0,W,Hh);
      ctx.save();ctx.beginPath();ctx.rect(X(-L),Y(L),2*L*S,2*L*S);ctx.clip();
      // grid
      ctx.strokeStyle='#eee';ctx.lineWidth=1;for(let k=-L;k<=L;k++){ctx.beginPath();ctx.moveTo(X(k),Y(-L));ctx.lineTo(X(k),Y(L));ctx.moveTo(X(-L),Y(k));ctx.lineTo(X(L),Y(k));ctx.stroke();}
      ctx.strokeStyle='#bbb';ctx.beginPath();ctx.moveTo(X(-L),Y(0));ctx.lineTo(X(L),Y(0));ctx.moveTo(X(0),Y(-L));ctx.lineTo(X(0),Y(L));ctx.stroke();
      // eigendecomposition
      const tr=a+c, dt=a*c-b*b, disc=Math.sqrt(((a-c)/2)**2+b*b);
      const l1=tr/2+disc, l2=tr/2-disc;
      let v1;if(Math.abs(b)>1e-12)v1=[b,l1-a];else v1=(a>=c)?[1,0]:[0,1];
      const v2=[-v1[1],v1[0]];
      line(v1[0],v1[1],'#999',1.2,[6,4]);line(v2[0],v2[1],'#999',1.2,[6,4]);
      // isotropic directions (h=0)
      const tol=1e-9;const iso=[];
      if(l1>tol&&l2<-tol){const r=Math.sqrt(l1/(-l2));// u*λ1 ... in eigen-coordinates v/u=±sqrt(λ1/(-λ2))
        const n1=Math.hypot(v1[0],v1[1]),e1=[v1[0]/n1,v1[1]/n1],e2=[-e1[1],e1[0]];
        [1,-1].forEach(sg=>{iso.push([e1[0]+sg*r*e2[0],e1[1]+sg*r*e2[1]]);});}
      else if(Math.abs(l2)<=1e-6&&Math.abs(l1)>1e-6){iso.push(v2);}
      else if(Math.abs(l1)<=1e-6&&Math.abs(l2)>1e-6){iso.push(v1);}
      iso.forEach(d=>line(d[0],d[1],GREEN,1.6));
      contour(1,BLUE);contour(-1,ACC2,[6,4]);
      ctx.restore();
      ctx.strokeStyle='#ccc';ctx.strokeRect(X(-L),Y(L),2*L*S,2*L*S);
      // text
      const sgn=x=>Math.abs(x)<1e-6?0:(x>0?1:-1);
      const p=[l1,l2].filter(x=>sgn(x)>0).length, q=[l1,l2].filter(x=>sgn(x)<0).length, r=2-p-q;
      let kind;
      if(r>0)kind=(p+q===0)?'zero form':'degenerate (det = 0)';
      else if(q===0)kind='positive definite';else if(p===0)kind='negative definite';else kind='indefinite';
      let shape;
      if(r===0&&q===0)shape='h=1 is an ellipse, h=−1 is empty';
      else if(r===0&&p===0)shape='h=1 is empty, h=−1 is an ellipse';
      else if(r===0)shape='h=±1 are conjugate hyperbolas; asymptotes are the isotropic directions';
      else if(p===1)shape='h=1 is a pair of parallel lines, h=−1 is empty';
      else if(q===1)shape='h=1 is empty, h=−1 is a pair of parallel lines';
      else shape='h is identically 0';
      const tx=470;let ty=40;ctx.fillStyle=INK;ctx.textAlign='left';
      const lines=[
        ['matrix H = [[a, b], [b, c]]','13px'],
        [`= [[${a.toFixed(2)}, ${b.toFixed(2)}], [${b.toFixed(2)}, ${c.toFixed(2)}]]`,'13px'],
        [`det H = ${dt.toFixed(3)}`,'13px'],
        [`eigenvalues λ₁ = ${l1.toFixed(3)}, λ₂ = ${l2.toFixed(3)}`,'13px'],
        [`signature (p, q) = (${p}, ${q})`+(r?`, ${r} zero eigenvalue(s)`:''),'13px'],
        [kind,'bold 14px'],
        [shape,'12px']
      ];
      lines.forEach(([t,f])=>{ctx.font=f+' sans-serif';ctx.fillText(t,tx,ty);ty+=24;});
      ctx.font='12px sans-serif';
      ctx.fillStyle=BLUE;ctx.fillRect(tx,ty+6,22,3);ctx.fillStyle=INK;ctx.fillText('h(x,x) = 1',tx+28,ty+11);ty+=20;
      ctx.strokeStyle=ACC2;ctx.lineWidth=2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(tx,ty+7);ctx.lineTo(tx+22,ty+7);ctx.stroke();ctx.setLineDash([]);ctx.fillText('h(x,x) = −1',tx+28,ty+11);ty+=20;
      ctx.strokeStyle='#999';ctx.lineWidth=1.2;ctx.setLineDash([6,4]);ctx.beginPath();ctx.moveTo(tx,ty+7);ctx.lineTo(tx+22,ty+7);ctx.stroke();ctx.setLineDash([]);ctx.fillText('eigenvector directions',tx+28,ty+11);ty+=20;
      ctx.fillStyle=GREEN;ctx.fillRect(tx,ty+6,22,2);ctx.fillStyle=INK;ctx.fillText('isotropic directions h(x,x) = 0',tx+28,ty+11);
      out.textContent=`h(x,x) = ${a.toFixed(2)}x² + ${(2*b).toFixed(2)}xy + ${c.toFixed(2)}y². The shape changes abruptly only when an eigenvalue crosses 0 (det H = 0).`;
    }
    row.pick(0);[sa,sb,sc].forEach(x=>x.fire());
  });

  // ---------- Demo 3: finite unitary groups over ℤ[i]² ----------
  GRHW.register('ch17-finite',(root,H)=>{
    H0=H;
    // each form: H = [[h11, h12],[conj h12, h22]], h11,h22 integers, h12 = (re, im)
    const forms=[
      {name:'I₂',h11:1,h22:1,h12:[0,0],def:true},
      {name:'[[2,1],[1,2]]',h11:2,h22:2,h12:[1,0],def:true},
      {name:'[[2,1+i],[1−i,2]]',h11:2,h22:2,h12:[1,1],def:true},
      {name:'diag(1,−1)',h11:1,h22:-1,h12:[0,0],def:false},
      {name:'hyperbolic plane [[0,1],[1,0]]',h11:0,h22:0,h12:[1,0],def:false}
    ];
    let fi=0,R=2;
    const row=btnRow(root,forms.map(f=>f.name),k=>{fi=k;draw();});
    const sR=H.slider(root,'Search range R (real and imaginary parts of entries ∈ [−R, R])',1,5,1,R,v=>{R=v;draw();});
    const cv=H.canvas(root,720,250);const ctx=cv.ctx;
    const out=H.el(root,'div','out');
    const list=H.el(root,'div','out');list.style.fontFamily='monospace';list.style.whiteSpace='pre-wrap';list.style.fontSize='.82em';
    const cache={};
    // h(u,v) = ū₁(h11 v₁ + h12 v₂) + ū₂(h̄12 v₁ + h22 v₂), u,v ∈ ℤ[i]², integer arithmetic
    function compute(f,R){
      const key=f.name+'|'+R;if(cache[key])return cache[key];
      const [pr,pi]=f.h12;
      const vecs=[];
      for(let a=-R;a<=R;a++)for(let b=-R;b<=R;b++)for(let c=-R;c<=R;c++)for(let d=-R;d<=R;d++)vecs.push([a,b,c,d]); // v = (a+bi, c+di)
      function hv(v){ // H v, returns [re1,im1,re2,im2]
        const [a,b,c,d]=v;
        return [f.h11*a+(pr*c-pi*d), f.h11*b+(pr*d+pi*c), (pr*a+pi*b)+f.h22*c, (pr*b-pi*a)+f.h22*d];
      }
      function inner(u,Hv){ // ū·Hv
        const [a,b,c,d]=u;return [a*Hv[0]+b*Hv[1]+c*Hv[2]+d*Hv[3], a*Hv[1]-b*Hv[0]+c*Hv[3]-d*Hv[2]];
      }
      const c1=[],c2=[];
      for(const v of vecs){const Hv=hv(v);const n=inner(v,Hv)[0];if(n===f.h11)c1.push(v);if(n===f.h22)c2.push({v,Hv});}
      const found=[];
      for(const u of c1)for(const w of c2){const z=inner(u,w.Hv);if(z[0]===pr&&z[1]===pi)found.push([u,w.v]);}
      cache[key]=found;return found;
    }
    function matStr(m){
      const [u,v]=m; // column u=(a+bi, c+di)
      const e=[[gfmt(u[0],u[1]),gfmt(v[0],v[1])],[gfmt(u[2],u[3]),gfmt(v[2],v[3])]];
      const w=Math.max(...e.flat().map(s=>s.length));const p=s=>s.padStart(w);
      return `[${p(e[0][0])} ${p(e[0][1])}]\n[${p(e[1][0])} ${p(e[1][1])}]`;
    }
    function draw(){
      row.pick(fi);
      const f=forms[fi];
      const counts=[];for(let r=1;r<=5;r++)counts.push(compute(f,r).length);
      const cur=compute(f,R);
      const W=cv.w,Hh=cv.h;ctx.clearRect(0,0,W,Hh);
      const x0=70,y0=210,bw=80,gap=40,maxc=Math.max(...counts)*1.1;
      ctx.strokeStyle='#999';ctx.beginPath();ctx.moveTo(x0,y0);ctx.lineTo(x0+5*(bw+gap),y0);ctx.stroke();
      ctx.font='12px sans-serif';ctx.textAlign='center';
      for(let r=1;r<=5;r++){
        const h=170*counts[r-1]/maxc;const x=x0+(r-1)*(bw+gap)+gap/2;
        ctx.fillStyle=r===R?(f.def?GREEN:ACC):'#d9d9d9';ctx.fillRect(x,y0-h,bw,h);
        ctx.fillStyle=INK;ctx.fillText(String(counts[r-1]),x+bw/2,y0-h-6);ctx.fillText('R = '+r,x+bw/2,y0+16);
      }
      ctx.textAlign='left';ctx.font='13px sans-serif';
      ctx.fillText(`form H = ${f.name}: number of integer matrices g found (g*Hg = H)`,x0-50,18);
      // theoretical bound
      let msg;
      if(f.def){
        const tr=f.h11+f.h22, dt=f.h11*f.h22-(f.h12[0]**2+f.h12[1]**2);
        const lmin=tr/2-Math.sqrt(((f.h11-f.h22)/2)**2+f.h12[0]**2+f.h12[1]**2);
        const bound=Math.sqrt(Math.max(f.h11,f.h22)/lmin);
        msg=`Definite: λ_min = ${lmin.toFixed(3)}, each column has ‖g_j‖² ≤ H_jj/λ_min, so every entry has modulus ≤ ${bound.toFixed(3)}; for R ≥ ${Math.floor(bound)} all are found. Group order = ${counts[4]}, independent of R.`;
      }else{
        msg=`Indefinite: the count grows with R (${counts.join(', ')}), without bound. For example [[1, ki],[0, 1]] (hyperbolic plane) or the powers of g = [[1+i, 1],[1, 1−i]] (diag(1,−1)) are all in the group.`;
      }
      out.textContent=`Found ${cur.length} at R = ${R}. `+msg;
      // list
      let show;
      if(f.def)show=cur.slice(0,12);
      else{show=cur.slice().sort((p,q)=>Math.max(...q[0].map(Math.abs),...q[1].map(Math.abs))-Math.max(...p[0].map(Math.abs),...p[1].map(Math.abs))).slice(0,12);}
      const blocks=show.map(matStr);
      let txt=(f.def?'first 12 elements:':'12 with the largest entries:')+'\n';
      for(let i=0;i<blocks.length;i+=4){const grp=blocks.slice(i,i+4).map(s=>s.split('\n'));
        const w=Math.max(...grp.map(g=>g[0].length));
        txt+=grp.map(g=>g[0].padEnd(w+3)).join('')+'\n'+grp.map(g=>g[1].padEnd(w+3)).join('')+'\n\n';}
      list.textContent=txt;
    }
    sR.fire();
  });
})();
