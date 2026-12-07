// Chapter 16 demos: lattice browser, lattice point counting, sublattices and index (Smith normal form), size versus divisibility
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GREY='#9aa0a6';
  const S3=Math.sqrt(3)/2, S7=Math.sqrt(7)/2;
  function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function mod(a,n){return ((a%n)+n)%n;}
  function fmt(x,d){if(d==null)d=3;if(Math.abs(x)<1e-9)x=0;const s=x.toFixed(d);return s.replace(/\.?0+$/,'')||'0';}
  function factor(n){const f=[];for(let p=2;p*p<=n;p++){if(n%p===0){let k=0;while(n%p===0){n/=p;k++;}f.push([p,k]);}}if(n>1)f.push([n,1]);return f;}
  const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sup(n){return String(n).split('').map(c=>SUP[+c]).join('');}
  function factStr(n){if(n===1)return '1';return factor(n).map(([p,k])=>k>1?p+sup(k):String(p)).join('·');}
  function arrow(ctx,x1,y1,x2,y2,col,w){
    ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w||2.2;
    const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<1e-6)return;
    const ux=dx/L,uy=dy/L,h=Math.min(10,L*0.5);
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2-ux*h*0.8,y2-uy*h*0.8);ctx.stroke();
    ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-ux*h-uy*h*0.45,y2-uy*h+ux*h*0.45);ctx.lineTo(x2-ux*h+uy*h*0.45,y2-uy*h-ux*h*0.45);ctx.closePath();ctx.fill();
  }
  function button(parent,label,on){const b=document.createElement('button');b.textContent=label;b.addEventListener('click',on);parent.appendChild(b);return b;}
  function checkbox(parent,label,val,on){const l=document.createElement('label');const c=document.createElement('input');c.type='checkbox';c.checked=val;c.addEventListener('change',()=>on(c.checked));l.appendChild(c);l.appendChild(document.createTextNode(' '+label));parent.appendChild(l);return c;}
  // iterate over lattice points in the window: columns b1,b2 of B; window |x|<=X,|y|<=Y (lattice coordinates)
  function latticePoints(b1,b2,X,Y,cap){
    const det=b1[0]*b2[1]-b1[1]*b2[0];if(Math.abs(det)<1e-9)return [];
    // inverse matrix
    const i11=b2[1]/det,i12=-b2[0]/det,i21=-b1[1]/det,i22=b1[0]/det;
    const M=Math.ceil(Math.abs(i11)*X+Math.abs(i12)*Y)+1, K=Math.ceil(Math.abs(i21)*X+Math.abs(i22)*Y)+1;
    const out=[];if((2*M+1)*(2*K+1)>(cap||40000))return null;
    for(let m=-M;m<=M;m++)for(let k=-K;k<=K;k++){const x=m*b1[0]+k*b2[0],y=m*b1[1]+k*b2[1];if(Math.abs(x)<=X&&Math.abs(y)<=Y)out.push([x,y,m,k]);}
    return out;
  }
  // Lagrange–Gauss reduction: returns [b1,b2], b1 shortest, b2 shortest independent of it
  function reduce(b1,b2){
    b1=b1.slice();b2=b2.slice();
    for(let it=0;it<200;it++){
      const n1=b1[0]*b1[0]+b1[1]*b1[1],n2=b2[0]*b2[0]+b2[1]*b2[1];
      if(n2<n1-1e-12){const t=b1;b1=b2;b2=t;continue;}
      const mu=Math.round((b1[0]*b2[0]+b1[1]*b2[1])/n1);
      if(mu===0)break;
      b2=[b2[0]-mu*b1[0],b2[1]-mu*b1[1]];
    }
    return [b1,b2];
  }
  const len=v=>Math.hypot(v[0],v[1]);

  // ---------- Demo 1: lattice browser ----------
  GRHW.register('ch16-browser',(root,H)=>{
    const W=720,Hh=420,sc=48,cx=W/2,cy=Hh/2;
    const presets={'ℤ²':[[1,0],[0,1]],'hexagonal':[[1,0],[0.5,S3]],'ℤ[(1+√−7)/2]':[[1,0],[0.5,S7]],'2ℤ×3ℤ':[[2,0],[0,3]]};
    let b1=[1,0],b2=[0.5,S3],T=[[1,0],[0,1]],showDual=false,showShort=true,drag=null;
    const ctl=H.el(root,'div','ctl');
    for(const k in presets)button(ctl,k,()=>{b1=presets[k][0].slice();b2=presets[k][1].slice();T=[[1,0],[0,1]];draw();});
    const ctl2=H.el(root,'div','ctl');
    button(ctl2,'Change basis (multiply by a random GL₂(ℤ) matrix)',()=>{
      let t;do{const r=()=>Math.floor(Math.random()*5)-2;t=[[r(),r()],[r(),r()]];}while(Math.abs(t[0][0]*t[1][1]-t[0][1]*t[1][0])!==1||(Math.abs(t[0][0])+Math.abs(t[0][1])+Math.abs(t[1][0])+Math.abs(t[1][1]))>6);
      // new basis = old basis × t: b1' = t00 b1 + t10 b2, b2' = t01 b1 + t11 b2
      const n1=[t[0][0]*b1[0]+t[1][0]*b2[0],t[0][0]*b1[1]+t[1][0]*b2[1]];
      const n2=[t[0][1]*b1[0]+t[1][1]*b2[0],t[0][1]*b1[1]+t[1][1]*b2[1]];
      b1=n1;b2=n2;T=[[T[0][0]*t[0][0]+T[0][1]*t[1][0],T[0][0]*t[0][1]+T[0][1]*t[1][1]],[T[1][0]*t[0][0]+T[1][1]*t[1][0],T[1][0]*t[0][1]+T[1][1]*t[1][1]]];draw();});
    button(ctl2,'Reduce (back to a short basis)',()=>{
      // track T with integer arithmetic: repeated swap / subtract multiples
      for(let it=0;it<200;it++){
        const n1=b1[0]*b1[0]+b1[1]*b1[1],n2=b2[0]*b2[0]+b2[1]*b2[1];
        if(n2<n1-1e-9){[b1,b2]=[b2,b1];T=[[T[0][1],T[0][0]],[T[1][1],T[1][0]]];continue;}
        const mu=Math.round((b1[0]*b2[0]+b1[1]*b2[1])/n1);if(mu===0)break;
        b2=[b2[0]-mu*b1[0],b2[1]-mu*b1[1]];T=[[T[0][0],T[0][1]-mu*T[0][0]],[T[1][0],T[1][1]-mu*T[1][0]]];
      }
      if(b1[0]*b2[1]-b1[1]*b2[0]<0){b2=[-b2[0],-b2[1]];T=[[T[0][0],-T[0][1]],[T[1][0],-T[1][1]]];}
      draw();});
    checkbox(ctl2,'show dual lattice L*',showDual,v=>{showDual=v;draw();});
    checkbox(ctl2,'mark shortest vector',showShort,v=>{showShort=v;draw();});
    const cv=H.canvas(root,W,Hh);const ctx=cv.ctx;
    const out=H.el(root,'div','out');const out2=H.el(root,'div','out');
    H.el(root,'div','out','Drag the ends of the blue and green arrows to change the basis (snaps to a 0.25 grid).');
    const toPix=(x,y)=>[cx+sc*x,cy-sc*y];
    function draw(){
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      // grid
      ctx.strokeStyle='#eee';ctx.lineWidth=1;
      for(let x=-8;x<=8;x++){const [px]=toPix(x,0);ctx.beginPath();ctx.moveTo(px,0);ctx.lineTo(px,Hh);ctx.stroke();}
      for(let y=-5;y<=5;y++){const [,py]=toPix(0,y);ctx.beginPath();ctx.moveTo(0,py);ctx.lineTo(W,py);ctx.stroke();}
      ctx.strokeStyle='#ccc';ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(W,cy);ctx.moveTo(cx,0);ctx.lineTo(cx,Hh);ctx.stroke();
      const det=b1[0]*b2[1]-b1[1]*b2[0];
      if(Math.abs(det)<1e-6){out.textContent='The two basis vectors are collinear: they do not generate a lattice (determinant 0). Drag the ends apart.';out2.textContent='';
        arrow(ctx,cx,cy,...toPix(b1[0],b1[1]),BLUE);arrow(ctx,cx,cy,...toPix(b2[0],b2[1]),GREEN);return;}
      // fundamental parallelogram
      const P=[[0,0],b1,[b1[0]+b2[0],b1[1]+b2[1]],b2].map(p=>toPix(p[0],p[1]));
      ctx.fillStyle='rgba(194,98,12,0.18)';ctx.strokeStyle=ACC2;ctx.lineWidth=1.5;
      ctx.beginPath();P.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();ctx.stroke();
      const X=cx/sc+0.2,Y=cy/sc+0.2;
      if(showDual){
        const d1=[b2[1]/det,-b2[0]/det],d2=[-b1[1]/det,b1[0]/det];
        const dp=latticePoints(d1,d2,X,Y,60000);
        if(dp){ctx.strokeStyle=ACC2;ctx.lineWidth=1.4;dp.forEach(([x,y])=>{const [px,py]=toPix(x,y);ctx.beginPath();ctx.arc(px,py,5,0,7);ctx.stroke();});}
      }
      const pts=latticePoints(b1,b2,X,Y,60000);
      if(pts===null){out.textContent='Lattice points too dense to draw: covolume too small.';}
      else{ctx.fillStyle=INK;pts.forEach(([x,y])=>{const [px,py]=toPix(x,y);ctx.beginPath();ctx.arc(px,py,3,0,7);ctx.fill();});}
      const [r1,r2]=reduce(b1,b2);const lam=len(r1);
      if(showShort){const [px,py]=toPix(r1[0],r1[1]);
        const same=[b1,b2].some(b=>Math.abs(Math.abs(b[0])-Math.abs(r1[0]))<1e-9&&Math.abs(Math.abs(b[1])-Math.abs(r1[1]))<1e-9&&Math.abs(Math.abs(b[0]*r1[1]-b[1]*r1[0]))<1e-9);
        ctx.setLineDash([5,4]);arrow(ctx,cx,cy,px,py,ACC,1.8);ctx.setLineDash([]);
        if(!same){ctx.fillStyle=ACC;ctx.font='12px sans-serif';ctx.fillText('shortest vector',px+6,py-6);}}
      arrow(ctx,cx,cy,...toPix(b1[0],b1[1]),BLUE,2.6);arrow(ctx,cx,cy,...toPix(b2[0],b2[1]),GREEN,2.6);
      [b1,b2].forEach((b,i)=>{const [px,py]=toPix(b[0],b[1]);ctx.fillStyle=i?GREEN:BLUE;ctx.beginPath();ctx.arc(px,py,6,0,7);ctx.fill();
        ctx.font='13px sans-serif';ctx.fillText(i?'v₂':'v₁',px+8,py+14);});
      const g11=b1[0]*b1[0]+b1[1]*b1[1],g12=b1[0]*b2[0]+b1[1]*b2[1],g22=b2[0]*b2[0]+b2[1]*b2[1];
      const cov=Math.abs(det);
      out.textContent=`v₁ = (${fmt(b1[0])}, ${fmt(b1[1])}), v₂ = (${fmt(b2[0])}, ${fmt(b2[1])}); Gram matrix G = [[${fmt(g11)}, ${fmt(g12)}], [${fmt(g12)}, ${fmt(g22)}]], det G = ${fmt(g11*g22-g12*g12,4)}; covol = |det B| = √det G = ${fmt(cov,4)}`+(showDual?`; covol(L*) = ${fmt(1/cov,4)}`:'');
      out2.textContent=`current basis = initial basis × T, T = [[${T[0][0]}, ${T[0][1]}], [${T[1][0]}, ${T[1][1]}]], det T = ${T[0][0]*T[1][1]-T[0][1]*T[1][0]}. Shortest vector length λ₁ = ${fmt(lam,4)}; λ₁²/covol = ${fmt(lam*lam/cov,4)} ≤ 2/√3 ≈ 1.1547`;
    }
    function hit(e){const r=cv.c.getBoundingClientRect();const x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*Hh/r.height;return [x,y];}
    cv.c.style.touchAction='none';
    cv.c.addEventListener('pointerdown',e=>{const [x,y]=hit(e);
      for(const [i,b] of [[1,b1],[2,b2]]){const [px,py]=toPix(b[0],b[1]);if(Math.hypot(px-x,py-y)<16){drag=i;cv.c.setPointerCapture(e.pointerId);return;}}});
    cv.c.addEventListener('pointermove',e=>{if(!drag)return;const [x,y]=hit(e);
      const v=[Math.round((x-cx)/sc*4)/4,Math.round((cy-y)/sc*4)/4];
      if(drag===1)b1=v;else b2=v;T=[[1,0],[0,1]];draw();});
    const end=()=>{drag=null;};cv.c.addEventListener('pointerup',end);cv.c.addEventListener('pointercancel',end);
    draw();
  });

  // ---------- Demo 2: counting lattice points ----------
  GRHW.register('ch16-count',(root,H)=>{
    const L={'ℤ²':[[1,0],[0,1]],'hexagonal':[[1,0],[0.5,S3]],'ℤ[(1+√−7)/2]':[[1,0],[0.5,S7]],'2ℤ×3ℤ':[[2,0],[0,3]]};
    let name='ℤ²',R=6;
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span',null,'Lattice: ');
    const btns={};for(const k in L)btns[k]=button(ctl,k,()=>{name=k;draw();});
    const sl=H.slider(root,'Radius R',1,30,0.1,R,v=>{R=v;draw();});
    const W=720,Hh=360;const cv=H.canvas(root,W,Hh);const ctx=cv.ctx;
    const out=H.el(root,'div','out');const out2=H.el(root,'div','out');
    function counts(b1,b2,Rmax){
      const pts=latticePoints(b1,b2,Rmax,Rmax,400000)||[];
      return pts.map(p=>Math.hypot(p[0],p[1])).filter(r=>r<=Rmax+1e-9).sort((a,b)=>a-b);
    }
    const cache={};
    function draw(){
      for(const k in btns)btns[k].style.fontWeight=(k===name?'bold':'normal');
      const [b1,b2]=L[name];const cov=Math.abs(b1[0]*b2[1]-b1[1]*b2[0]);
      if(!cache[name])cache[name]=counts(b1,b2,30.5);
      const radii=cache[name];
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      // left: disc
      const S=340,ox=10+S/2,oy=Hh/2,sc=(S/2-8)/R;
      ctx.save();ctx.beginPath();ctx.rect(10,10,S,S);ctx.clip();
      const pts=latticePoints(b1,b2,R*1.05,R*1.05,400000)||[];
      const mink=2*Math.sqrt(cov/Math.PI);
      ctx.fillStyle='rgba(29,78,216,0.08)';ctx.strokeStyle=BLUE;ctx.setLineDash([4,3]);ctx.lineWidth=1.3;
      ctx.beginPath();ctx.arc(ox,oy,mink*sc,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle=ACC2;ctx.lineWidth=2;ctx.beginPath();ctx.arc(ox,oy,R*sc,0,7);ctx.stroke();
      const rad=Math.max(0.8,Math.min(3,sc*0.12));
      pts.forEach(([x,y])=>{const inside=Math.hypot(x,y)<=R+1e-9;ctx.fillStyle=inside?INK:'#c8c8c8';ctx.beginPath();ctx.arc(ox+sc*x,oy-sc*y,rad,0,7);ctx.fill();});
      ctx.restore();ctx.strokeStyle='#ddd';ctx.strokeRect(10,10,S,S);
      // right: N(r) and πr²/covol
      const gx=S+60,gy=20,gw=W-gx-20,gh=Hh-60;
      let lo=0;while(lo<radii.length&&radii[lo]<=R+1e-9)lo++;const N=lo;
      const ymax=Math.max(N,Math.PI*R*R/cov)*1.08;
      ctx.strokeStyle='#888';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(gx,gy);ctx.lineTo(gx,gy+gh);ctx.lineTo(gx+gw,gy+gh);ctx.stroke();
      const X=r=>gx+gw*r/R,Y=v=>gy+gh-gh*v/ymax;
      ctx.strokeStyle=BLUE;ctx.lineWidth=1.8;ctx.beginPath();for(let i=0;i<=200;i++){const r=R*i/200;const v=Math.PI*r*r/cov;i?ctx.lineTo(X(r),Y(v)):ctx.moveTo(X(r),Y(v));}ctx.stroke();
      ctx.strokeStyle=INK;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(X(0),Y(1));let c=1;
      for(let i=1;i<radii.length&&radii[i]<=R+1e-9;i++){if(radii[i]-radii[i-1]>1e-9){ctx.lineTo(X(radii[i]),Y(c));}c=i+1;ctx.lineTo(X(radii[i]),Y(c));}
      ctx.lineTo(X(R),Y(c));ctx.stroke();
      ctx.font='12px sans-serif';ctx.fillStyle=INK;ctx.fillText('N(r): lattice points in the disc',gx+10,gy+14);ctx.fillStyle=BLUE;ctx.fillText('πr²/covol',gx+10,gy+30);
      ctx.fillStyle='#555';ctx.fillText('r',gx+gw-6,gy+gh+16);ctx.fillText('0',gx-4,gy+gh+16);ctx.fillText(fmt(R,1),gx+gw-24,gy+gh+16);ctx.fillText(String(Math.round(ymax)),gx-34,gy+10);
      const expct=Math.PI*R*R/cov;
      out.textContent=`${name}: covol = ${fmt(cov,4)}. The closed disc of radius R = ${fmt(R,1)} contains N(R) = ${N} lattice points; πR²/covol = ${fmt(expct,1)}, difference = ${fmt(N-expct,1)}, ratio = ${fmt(N/expct,4)}.`;
      out2.textContent=`Dashed blue circle: area = 4·covol, radius 2√(covol/π) = ${fmt(mink,3)}. Minkowski’s theorem guarantees a nonzero lattice point in it (boundary included); the actual shortest vector has length ${fmt(len(reduce(b1,b2)[0]),3)}.`;
    }
    sl.fire();
  });

  // ---------- Smith normal form (2×2, tracking U, V) ----------
  function smith2(A){
    let S=[[A[0][0],A[0][1]],[A[1][0],A[1][1]]],U=[[1,0],[0,1]],V=[[1,0],[0,1]];
    const swapR=()=>{S=[S[1],S[0]];U=[U[1],U[0]];};
    const swapC=()=>{S=S.map(r=>[r[1],r[0]]);V=V.map(r=>[r[1],r[0]]);};
    const addR=(i,j,q)=>{S[i]=S[i].map((x,k)=>x+q*S[j][k]);U[i]=U[i].map((x,k)=>x+q*U[j][k]);}; // R_i += q R_j
    const addC=(i,j,q)=>{S.forEach(r=>{r[i]+=q*r[j];});V.forEach(r=>{r[i]+=q*r[j];});};
    const negR=i=>{S[i]=S[i].map(x=>-x);U[i]=U[i].map(x=>-x);};
    for(let it=0;it<500;it++){
      // move the nonzero entry of least absolute value to (0,0)
      let best=null;for(let i=0;i<2;i++)for(let j=0;j<2;j++)if(S[i][j]!==0&&(best===null||Math.abs(S[i][j])<Math.abs(S[best[0]][best[1]])))best=[i,j];
      if(best===null)break;
      if(best[0]===1)swapR();if(best[1]===1)swapC();
      const d=S[0][0];
      if(S[1][0]!==0)addR(1,0,-Math.trunc(S[1][0]/d));
      if(S[0][1]!==0)addC(1,0,-Math.trunc(S[0][1]/d));
      if(S[1][0]!==0||S[0][1]!==0)continue;
      if(S[1][1]%d!==0){addR(0,1,1);continue;}
      break;
    }
    if(S[0][0]<0)negR(0);if(S[1][1]<0)negR(1);
    return {D:[S[0][0],S[1][1]],U,V};
  }

  // ---------- Demo 3: sublattices and index ----------
  GRHW.register('ch16-index',(root,H)=>{
    let A=[[2,1],[0,3]];
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span',null,'A =');
    const inp=[];const tbl=document.createElement('span');tbl.style.display='inline-grid';tbl.style.gridTemplateColumns='4em 4em';tbl.style.gap='3px';
    for(let i=0;i<2;i++)for(let j=0;j<2;j++){const e=document.createElement('input');e.type='number';e.value=A[i][j];e.style.width='3.6em';
      e.addEventListener('input',()=>{const v=parseInt(e.value,10);if(!isNaN(v)&&Math.abs(v)<=60){A[i][j]=v;draw();}});inp.push(e);tbl.appendChild(e);}
    ctl.appendChild(tbl);H.el(ctl,'span',null,' (the columns generate the sublattice M)');
    const ctl2=H.el(root,'div','ctl');H.el(ctl2,'span',null,'Examples: ');
    const ex={'(2 1; 0 3)':[[2,1],[0,3]],'(4 6; 2 8)':[[4,6],[2,8]],'(2 0; 0 6)':[[2,0],[0,6]],'(13 5; 0 1)':[[13,5],[0,1]],'(3 1; 1 3)':[[3,1],[1,3]],'(2 0; 0 2)':[[2,0],[0,2]]};
    for(const k in ex)button(ctl2,k,()=>{A=ex[k].map(r=>r.slice());inp.forEach((e,i)=>e.value=A[i>>1][i&1]);draw();});
    const W=720,Hh=400;const cv=H.canvas(root,W,Hh);const ctx=cv.ctx;
    const out=H.el(root,'div','out');const out2=H.el(root,'div','out');const out3=H.el(root,'div','out');
    function draw(){
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      const det=A[0][0]*A[1][1]-A[0][1]*A[1][0];const n=Math.abs(det);
      const c1=[A[0][0],A[1][0]],c2=[A[0][1],A[1][1]];
      // window: contains the parallelogram
      const xs=[0,c1[0],c2[0],c1[0]+c2[0]],ys=[0,c1[1],c2[1],c1[1]+c2[1]];
      let x0=Math.min(...xs)-2,x1=Math.max(...xs)+2,y0=Math.min(...ys)-2,y1=Math.max(...ys)+2;
      x0=Math.min(x0,-4);x1=Math.max(x1,8);y0=Math.min(y0,-3);y1=Math.max(y1,5);
      const sc=Math.min((W-20)/(x1-x0),(Hh-20)/(y1-y0));
      const cxp=10+((W-20)-sc*(x1-x0))/2-sc*x0,cyp=10+((Hh-20)-sc*(y1-y0))/2+sc*y1;
      const P=(x,y)=>[cxp+sc*x,cyp-sc*y];
      if(n===0){out.textContent='det A = 0: the columns are collinear and do not generate a full-rank sublattice (infinite index).';out2.textContent='';out3.textContent='';
        ctx.fillStyle=INK;for(let x=Math.ceil(x0);x<=x1;x++)for(let y=Math.ceil(y0);y<=y1;y++){const [px,py]=P(x,y);ctx.beginPath();ctx.arc(px,py,2,0,7);ctx.fill();}return;}
      const {D,U,V}=smith2(A);const [d1,d2]=D;
      // parallelogram
      const Q=[[0,0],c1,[c1[0]+c2[0],c1[1]+c2[1]],c2].map(p=>P(p[0],p[1]));
      ctx.fillStyle='rgba(194,98,12,0.12)';ctx.strokeStyle=ACC2;ctx.lineWidth=1.5;ctx.beginPath();Q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();ctx.stroke();
      const rad=Math.max(1.5,Math.min(6,sc*0.22));
      for(let x=Math.ceil(x0);x<=x1;x++)for(let y=Math.ceil(y0);y<=y1;y++){
        const u0=U[0][0]*x+U[0][1]*y,u1=U[1][0]*x+U[1][1]*y;
        const id=mod(u0,d1)*d2+mod(u1,d2);
        const [px,py]=P(x,y);
        ctx.fillStyle=id===0?INK:`hsl(${Math.round(360*id/n)},65%,${n>12?55:50}%)`;
        ctx.beginPath();ctx.arc(px,py,id===0?rad+1:rad,0,7);ctx.fill();
        if(id===0){ctx.strokeStyle='#000';ctx.lineWidth=1;ctx.stroke();}
      }
      arrow(ctx,...P(0,0),...P(c1[0],c1[1]),BLUE,2.4);arrow(ctx,...P(0,0),...P(c2[0],c2[1]),GREEN,2.4);
      const f=factor(n);
      out.textContent=`det A = ${det}, [ℤ² : M] = |det A| = ${n}. The parallelogram (fundamental domain of M) contains exactly ${n} integer points, one of each colour (coset); black points are M itself.`;
      const parts=[];if(d1>1)parts.push(`ℤ/${d1}ℤ`);if(d2>1)parts.push(`ℤ/${d2}ℤ`);
      out2.textContent=`Smith normal form: U A V = diag(${d1}, ${d2}) (d₁ = gcd(entries) = ${gcd(gcd(A[0][0],A[0][1]),gcd(A[1][0],A[1][1]))}, d₂ = |det|/d₁), U = [[${U[0]}], [${U[1]}]], V = [[${V[0]}], [${V[1]}]]. ℤ²/M ≅ ${parts.length?parts.join(' ⊕ '):'0 (M = ℤ²)'}${d1===1&&n>1?' (cyclic)':(d1>1?' (not cyclic)':'')}.`;
      out3.textContent=n===1?'Index 1: M = ℤ², A ∈ GL₂(ℤ).':`Factorisation ${n} = ${factStr(n)}. `+f.map(([p])=>{
        const a=[d1,d2].map(d=>{let k=0;while(d%p===0){d/=p;k++;}return k;}).filter(k=>k>0);
        return `${p}-part: ${a.map(k=>`ℤ/${Math.pow(p,k)}ℤ`).join(' ⊕ ')} (v${String(p).split('').map(c=>'₀₁₂₃₄₅₆₇₈₉'[+c]).join('')} = ${a.reduce((s,k)=>s+k,0)})`;}).join('; ');
    }
    draw();
  });

  // ---------- Demo 4: size versus divisibility ----------
  GRHW.register('ch16-toy',(root,H)=>{
    let N=13,c=5;
    const sN=H.slider(root,'Modulus N',2,60,1,N,v=>{N=v;if(c>=N){c=N-1;sc_.input.max=N-1;sc_.set(c);return;}sc_.input.max=N-1;draw();});
    const sc_=H.slider(root,'c',0,59,1,c,v=>{c=Math.min(v,N-1);draw();});
    sc_.input.max=N-1;
    const W=720,Hh=380;const cv=H.canvas(root,W,Hh);const ctx=cv.ctx;
    const out=H.el(root,'div','out');const out2=H.el(root,'div','out');const out3=H.el(root,'div','out');
    function draw(){
      const [r1,r2]=reduce([N,0],[c,1]);
      const l1=len(r1),l2=len(r2),mk=Math.sqrt(4*N/Math.PI);
      const view=Math.max(mk,l2,3)*1.25;
      const sc=(Hh/2-10)/view,ox=W/2-120,oy=Hh/2;
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      const Xr=Math.ceil(view*1.4),Yr=Math.ceil(view);
      for(let a=-Xr*2;a<=Xr*2;a++)for(let b=-Yr;b<=Yr;b++){
        const px=ox+sc*a,py=oy-sc*b;if(px<5||px>W-245||py<5||py>Hh-5)continue;
        if(mod(a-c*b,N)===0){ctx.fillStyle=INK;ctx.beginPath();ctx.arc(px,py,Math.max(2,Math.min(4,sc*0.2)),0,7);ctx.fill();}
        else if(sc>7){ctx.fillStyle='#c8c8c8';ctx.beginPath();ctx.arc(px,py,1,0,7);ctx.fill();}
      }
      ctx.fillStyle='rgba(29,78,216,0.07)';ctx.strokeStyle=BLUE;ctx.setLineDash([4,3]);ctx.lineWidth=1.3;
      ctx.beginPath();ctx.arc(ox,oy,mk*sc,0,7);ctx.fill();ctx.stroke();ctx.setLineDash([]);
      // parallelogram
      const Q=[[0,0],r1,[r1[0]+r2[0],r1[1]+r2[1]],r2].map(p=>[ox+sc*p[0],oy-sc*p[1]]);
      ctx.fillStyle='rgba(194,98,12,0.15)';ctx.strokeStyle=ACC2;ctx.lineWidth=1.2;ctx.beginPath();Q.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1]));ctx.closePath();ctx.fill();ctx.stroke();
      arrow(ctx,ox,oy,ox+sc*r1[0],oy-sc*r1[1],ACC,2.4);arrow(ctx,ox,oy,ox+sc*r2[0],oy-sc*r2[1],GREEN,2.4);
      ctx.fillStyle='#fcfcfa';ctx.fillRect(W-235,0,235,Hh);
      ctx.font='13px sans-serif';ctx.fillStyle=INK;let y=30;const line=(t,col)=>{ctx.fillStyle=col||INK;ctx.fillText(t,W-225,y);y+=22;};
      line(`M = {(a,b) : a ≡ ${c}b (mod ${N})}`);line(`[ℤ² : M] = covol(M) = ${N}`);y+=8;
      line(`shortest vector (${r1[0]}, ${r1[1]})`,ACC);line(`  length λ₁ = ${fmt(l1,3)}`,ACC);
      line(`shortest independent (${r2[0]}, ${r2[1]})`,GREEN);line(`  length λ₂ = ${fmt(l2,3)}`,GREEN);y+=8;
      line(`λ₁·λ₂ = ${fmt(l1*l2,3)} ≥ ${N}`);line(`Minkowski radius √(4N/π) = ${fmt(mk,3)}`,BLUE);
      out.textContent=`The divisibility condition ${N} | a − ${c}b raises the index to ${N}: any two independent vectors y₁, y₂ ∈ M have |y₁|·|y₂| ≥ |det(y₁,y₂)| ≥ ${N}. Here the best pair gives ${fmt(l1,3)} × ${fmt(l2,3)} = ${fmt(l1*l2,3)}.`;
      out2.textContent=`In the other direction, Minkowski’s theorem guarantees λ₁ ≤ √(4N/π) = ${fmt(mk,3)} (actual ${fmt(l1,3)}). Hence λ₂ ≥ N/λ₁ ≥ N/√(4N/π) = ${fmt(N/mk,3)}: with strong divisibility, the vectors cannot all be short.`;
      const sq=mod(c*c+1,N)===0;
      out3.textContent=sq?`c² + 1 = ${c*c+1} ≡ 0 (mod ${N}): M is a rotated square lattice, and the shortest vector (${r1[0]}, ${r1[1]}) gives ${N} = ${r1[0]*r1[0]}+${r1[1]*r1[1]} (Exercise 8).`:`Try making c² ≡ −1 (mod N), e.g. N = 13, c = 5 or N = 29, c = 12.`;
    }
    sN.fire();sc_.fire();
  });
})();
