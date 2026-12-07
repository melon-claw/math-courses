// Chapter 15 demos: Gaussian elimination step by step, 2×2 matrices and determinants, Gram–Schmidt (3D), Hadamard's inequality and integer vectors
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa0a6', PURPLE='#6b3fa0';

function fmt(x,d){d=d==null?3:d; if(!isFinite(x)) return '∞'; const v=Math.abs(x)<0.5*Math.pow(10,-d)?0:x; return v.toFixed(d);}
function arrow(ctx,x1,y1,x2,y2,col,w,dash){
  ctx.save(); ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=w||2; if(dash) ctx.setLineDash(dash);
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke(); ctx.setLineDash([]);
  const a=Math.atan2(y2-y1,x2-x1), L=Math.min(10, Math.hypot(x2-x1,y2-y1)*0.5);
  if(L>=2){ctx.beginPath(); ctx.moveTo(x2,y2);
    ctx.lineTo(x2-L*Math.cos(a-0.4),y2-L*Math.sin(a-0.4));
    ctx.lineTo(x2-L*Math.cos(a+0.4),y2-L*Math.sin(a+0.4)); ctx.closePath(); ctx.fill();}
  ctx.restore();
}
function logicalXY(c,W,H,e){const r=c.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function button(parent,label,on){const b=document.createElement('button'); b.textContent=label; b.style.marginRight='6px'; b.style.marginBottom='4px'; b.addEventListener('click',on); parent.appendChild(b); return b;}
function selectBox(parent,label,opts,on){const l=document.createElement('label'); l.textContent=label+' '; const s=document.createElement('select');
  opts.forEach((o,i)=>{const op=document.createElement('option'); op.value=i; op.textContent=o; s.appendChild(op);});
  s.addEventListener('change',()=>on(+s.value)); l.appendChild(s); l.style.marginRight='14px'; parent.appendChild(l); return s;}
const SUB='₀₁₂₃₄₅₆₇₈₉';
function sub(n){return String(n).split('').map(c=>SUB[+c]).join('');}

// ================= rational / finite field arithmetic =================
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
function Field(p){ // p=0 means ℚ
  if(p===0){
    const mk=(n,d)=>{if(d===undefined)d=1; if(d<0){n=-n;d=-d;} const g=gcd(n,d)||1; return [n/g,d/g];};
    return {p:0,mk,
      add:(a,b)=>mk(a[0]*b[1]+b[0]*a[1],a[1]*b[1]), sub:(a,b)=>mk(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),
      mul:(a,b)=>mk(a[0]*b[0],a[1]*b[1]), div:(a,b)=>mk(a[0]*b[1],a[1]*b[0]),
      isZero:a=>a[0]===0, neg:a=>[-a[0],a[1]],
      str:a=>a[1]===1?String(a[0]):(a[0]+'/'+a[1])};
  }
  const md=x=>((x%p)+p)%p;
  const inv=a=>{for(let x=1;x<p;x++) if(md(a*x)===1) return x; return 0;};
  return {p,mk:(n)=>md(n), add:(a,b)=>md(a+b), sub:(a,b)=>md(a-b), mul:(a,b)=>md(a*b), div:(a,b)=>md(a*inv(b)),
    isZero:a=>a===0, neg:a=>md(-a), str:a=>String(a)};
}

// ================= 1. Gaussian elimination step by step =================
GRHW.register('ch15-gauss',(root,H)=>{
  const presets=[
    {name:'Section 15.6 example (3×3 invertible)',M:[[2,1,1],[4,3,3],[8,7,9]]},
    {name:'Section 15.5 3×4 matrix (rank 2)',M:[[1,2,1,0],[2,4,3,1],[3,6,4,1]]},
    {name:'needs a row swap',M:[[0,2,1],[1,1,1],[2,1,3]]},
    {name:'1…9 (singular)',M:[[1,2,3],[4,5,6],[7,8,9]]},
    {name:'Section 15.3 u₁,u₂,u₃ (columns)',M:[[1,0,1],[1,1,0],[0,1,1]]},
    {name:'Exercise 4',M:[[1,2,3],[2,5,3],[1,0,8]]}
  ];
  const fields=[0,2,3,5]; const fieldNames=['ℚ (rationals)','𝔽₂','𝔽₃','𝔽₅'];
  let pi=0, fi=0, steps=[], k=0;
  const ctl=H.el(root,'div','ctl');
  selectBox(ctl,'Matrix',presets.map(p=>p.name),v=>{pi=v;build();});
  selectBox(ctl,'Field',fieldNames,v=>{fi=v;build();});
  const ctl2=H.el(root,'div','ctl');
  button(ctl2,'⟲ Reset',()=>{k=0;show();});
  button(ctl2,'◀ Previous',()=>{if(k>0)k--;show();});
  button(ctl2,'Next ▶',()=>{if(k<steps.length-1)k++;show();});
  button(ctl2,'Jump to end ⏭',()=>{k=steps.length-1;show();});
  const opDiv=H.el(root,'div','out'); opDiv.style.margin='6px 0'; opDiv.style.fontWeight='bold'; opDiv.style.color=ACC;
  const box=H.el(root,'div'); box.style.display='flex'; box.style.flexWrap='wrap'; box.style.gap='22px'; box.style.alignItems='center';
  const info=H.el(root,'div','out'); info.style.lineHeight='1.7'; info.style.marginTop='6px';

  function matHTML(M,F,opt){
    opt=opt||{}; const piv=opt.piv||[];
    let h='<table style="border-collapse:collapse;border-left:2px solid #1f2328;border-right:2px solid #1f2328;font-family:monospace;font-size:15px">';
    M.forEach((row,i)=>{h+='<tr>'; row.forEach((x,j)=>{
      const isP=piv.some(q=>q[0]===i&&q[1]===j);
      const hl=opt.hlRows&&opt.hlRows.includes(i);
      h+=`<td style="padding:2px 9px;text-align:right;${isP?'background:#fde7cf;font-weight:bold;color:'+ACC+';':''}${hl&&!isP?'background:#eef3ff;':''}${opt.sep===j?'border-left:1px dashed #999;':''}">${F.str(x)}</td>`;});
      h+='</tr>';});
    return h+'</table>';
  }
  function eye(n,F){return Array.from({length:n},(_,i)=>Array.from({length:n},(_,j)=>F.mk(i===j?1:0)));}
  function build(){
    const F=Field(fields[fi]); const m=presets[pi].M.length, n=presets[pi].M[0].length;
    let A=presets[pi].M.map(r=>r.map(x=>F.mk(x)));
    const clone=X=>X.map(r=>r.slice());
    steps=[{A:clone(A),op:'initial matrix',E:null,detE:F.mk(1),f:F.mk(1),piv:[],rows:[]}];
    let f=F.mk(1); const piv=[];
    const push=(op,E,detE,rows)=>{f=F.mul(f,detE); steps.push({A:clone(A),op,E,detE,f,piv:piv.slice(),rows});};
    let r=0;
    for(let c=0;c<n&&r<m;c++){
      let pr=-1; for(let i=r;i<m;i++) if(!F.isZero(A[i][c])){pr=i;break;}
      if(pr<0) continue;
      if(pr!==r){const E=eye(m,F); E[r][r]=F.mk(0);E[pr][pr]=F.mk(0);E[r][pr]=F.mk(1);E[pr][r]=F.mk(1);
        [A[r],A[pr]]=[A[pr],A[r]]; push(`swap R${sub(r+1)} ↔ R${sub(pr+1)}`,E,F.mk(-1),[r,pr]);}
      piv.push([r,c]);
      for(let i=r+1;i<m;i++){ if(F.isZero(A[i][c])) continue;
        const t=F.div(A[i][c],A[r][c]); const E=eye(m,F); E[i][r]=F.neg(t);
        A[i]=A[i].map((x,j)=>F.sub(x,F.mul(t,A[r][j]))); push(`R${sub(i+1)} ← R${sub(i+1)} − (${F.str(t)})·R${sub(r+1)}`,E,F.mk(1),[i]);}
      r++;
    }
    steps.push(Object.assign({},steps[steps.length-1],{op:'Row echelon form reached: number of pivots = rank = '+piv.length+'. Now continue to reduced form (pivots to 1, zeros above)',E:null,detE:F.mk(1),phase:1,piv:piv.slice(),rows:[]}));
    for(let q=piv.length-1;q>=0;q--){const [pr,pc]=piv[q];
      if(!(F.str(A[pr][pc])==='1')){const t=A[pr][pc]; const E=eye(m,F); const ti=F.div(F.mk(1),t); E[pr][pr]=ti;
        A[pr]=A[pr].map(x=>F.div(x,t)); push(`R${sub(pr+1)} ← (${F.str(ti)})·R${sub(pr+1)}`,E,ti,[pr]);}
      for(let i=0;i<pr;i++){ if(F.isZero(A[i][pc])) continue; const t=A[i][pc]; const E=eye(m,F); E[i][pr]=F.neg(t);
        A[i]=A[i].map((x,j)=>F.sub(x,F.mul(t,A[pr][j]))); push(`R${sub(i+1)} ← R${sub(i+1)} − (${F.str(t)})·R${sub(pr+1)}`,E,F.mk(1),[i]);}
    }
    steps.push(Object.assign({},steps[steps.length-1],{op:'done: reduced row echelon form',E:null,detE:F.mk(1),done:true,rows:[]}));
    k=0; show();
  }
  function show(){
    const F=Field(fields[fi]); const s=steps[k]; const m=s.A.length, n=s.A[0].length;
    opDiv.textContent=`Step ${k} / ${steps.length-1}: ${s.op}`;
    let h='';
    if(s.E){h+=`<div style="text-align:center"><div style="font-size:12px;color:#555;margin-bottom:3px">elementary matrix E (det E = ${F.str(s.detE)})</div>${matHTML(s.E,F)}</div>`;
      h+='<div style="font-size:20px">× (previous) =</div>';}
    h+=`<div style="text-align:center"><div style="font-size:12px;color:#555;margin-bottom:3px">current matrix (orange = pivots)</div>${matHTML(s.A,F,{piv:s.piv,hlRows:s.rows})}</div>`;
    box.innerHTML=h;
    let t=`Field: ${fieldNames[fi]}. `;
    if(m===n){
      t+=`Product of the elementary determinants so far = ${F.str(s.f)}, so det(current) = ${F.str(s.f)} × det A.`;
      if(s.done){ const full=s.piv.length===n;
        t+= full? `<br>We end with I, so det A = 1 / ${F.str(s.f)} = <b>${F.str(F.div(F.mk(1),s.f))}</b>, and A is invertible (rank ${n}).`
                : `<br>A zero row appears: rank = ${s.piv.length} < ${n}, A is not invertible, det A = <b>0</b>${fields[fi]?' (in '+fieldNames[fi]+')':''}.`;}
    } else {
      t+=`This is a ${m}×${n} matrix with no determinant; rank = number of pivots`+(s.done||s.phase?` = <b>${s.piv.length}</b>, dimension of kernel = ${n} − ${s.piv.length} = ${n-s.piv.length}`:'')+'.';
    }
    t+='<br><span style="color:#666;font-size:.9em">An "add a multiple" elementary matrix has determinant 1, a swap −1, scaling a row by c gives c.</span>';
    info.innerHTML=t;
  }
  build();
});

// ================= 2. A 2×2 matrix acting on the plane =================
GRHW.register('ch15-det2',(root,H)=>{
  const W=720,Ht=430,{c,ctx}=H.canvas(root,W,Ht); c.style.touchAction='none'; c.style.cursor='pointer';
  const ox=330, oy=250, u=55;
  let a1=[2,1], a2=[1,2], drag=null;
  const ctl=H.el(root,'div','ctl');
  const presets=[['initial (2 1; 1 2)',[2,1],[1,2]],['rotate 45°',[Math.SQRT1_2,Math.SQRT1_2],[-Math.SQRT1_2,Math.SQRT1_2]],['shear',[1,0],[1.5,1]],['reflect',[1,0],[0,-1]],['singular det=0',[2,1],[-1,-0.5]]];
  presets.forEach(p=>button(ctl,p[0],()=>{a1=p[1].slice();a2=p[2].slice();draw();}));
  const info=H.el(root,'div','out'); info.style.lineHeight='1.7';
  const hint=H.el(root,'div',null,'Drag the blue point (first column Ae₁) and the green point (second column Ae₂). The light slanted grid is the image of the square grid; the letter F shows whether orientation is reversed.'); hint.style.fontSize='.85em'; hint.style.color='#666';
  const P=q=>[ox+q[0]*u, oy-q[1]*u];
  const T=q=>[a1[0]*q[0]+a2[0]*q[1], a1[1]*q[0]+a2[1]*q[1]];
  const Fshape=[[0.3,0.15],[0.3,0.85],[0.75,0.85],null,[0.3,0.5],[0.62,0.5]];
  function drawF(map,col,w){ctx.strokeStyle=col; ctx.lineWidth=w; ctx.beginPath(); let pen=false;
    for(const q of Fshape){ if(!q){pen=false;continue;} const [x,y]=P(map(q)); if(pen) ctx.lineTo(x,y); else {ctx.moveTo(x,y); pen=true;} } ctx.stroke();}
  function draw(){
    ctx.clearRect(0,0,W,Ht);
    ctx.strokeStyle='#f0f0f0'; ctx.lineWidth=1;
    for(let k=-7;k<=8;k++){ctx.beginPath();ctx.moveTo(ox+k*u,0);ctx.lineTo(ox+k*u,Ht);ctx.stroke();}
    for(let k=-4;k<=5;k++){ctx.beginPath();ctx.moveTo(0,oy-k*u);ctx.lineTo(W,oy-k*u);ctx.stroke();}
    ctx.strokeStyle=GRAY; ctx.beginPath(); ctx.moveTo(0,oy); ctx.lineTo(W,oy); ctx.moveTo(ox,0); ctx.lineTo(ox,Ht); ctx.stroke();
    ctx.fillStyle='#888'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    for(let k=-5;k<=7;k++) if(k) ctx.fillText(k,ox+k*u,oy+14);
    ctx.textAlign='right'; for(let k=-3;k<=4;k++) if(k) ctx.fillText(k,ox-5,oy-k*u+4);
    const det=a1[0]*a2[1]-a2[0]*a1[1];
    const col=Math.abs(det)<1e-9?'#c0392b':(det>0?BLUE:ACC2);
    // image grid
    ctx.save(); ctx.globalAlpha=0.35; ctx.strokeStyle=col; ctx.lineWidth=1;
    for(let k=-4;k<=4;k++){
      let p=P(T([k,-6])),q=P(T([k,6])); ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); ctx.stroke();
      p=P(T([-6,k])); q=P(T([6,k])); ctx.beginPath(); ctx.moveTo(p[0],p[1]); ctx.lineTo(q[0],q[1]); ctx.stroke();}
    ctx.restore();
    // unit square
    ctx.setLineDash([4,4]); ctx.strokeStyle='#777'; ctx.lineWidth=1.2; ctx.strokeRect(ox,oy-u,u,u); ctx.setLineDash([]);
    drawF(q=>q,'#bbb',2);
    // parallelogram
    const pts=[[0,0],a1,[a1[0]+a2[0],a1[1]+a2[1]],a2].map(P);
    ctx.beginPath(); pts.forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath();
    ctx.fillStyle=col; ctx.globalAlpha=0.18; ctx.fill(); ctx.globalAlpha=1; ctx.strokeStyle=col; ctx.lineWidth=2; ctx.stroke();
    drawF(T,col,2.5);
    // orientation arc
    if(Math.abs(det)>1e-9){
      const t1=Math.atan2(a1[1],a1[0]); let t2=Math.atan2(a2[1],a2[0]); let d=t2-t1; while(d>Math.PI)d-=2*Math.PI; while(d<-Math.PI)d+=2*Math.PI;
      ctx.strokeStyle=col; ctx.lineWidth=1.8; ctx.beginPath(); ctx.arc(ox,oy,30,-t1,-(t1+d),d>0); ctx.stroke();
      const te=t1+d, ex=ox+30*Math.cos(te), ey=oy-30*Math.sin(te), sgn=d>0?1:-1;
      const tx=-Math.sin(te)*sgn, ty=-Math.cos(te)*sgn; // tangent direction in screen coords
      ctx.fillStyle=col; ctx.beginPath(); ctx.moveTo(ex+tx*7,ey+ty*7); ctx.lineTo(ex-tx*2+Math.cos(te)*5,ey-ty*2-Math.sin(te)*5); ctx.lineTo(ex-tx*2-Math.cos(te)*5,ey-ty*2+Math.sin(te)*5); ctx.closePath(); ctx.fill();
    }
    for(const [q,cc,lab] of [[a1,BLUE,'Ae₁'],[a2,GREEN,'Ae₂']]){
      const [x,y]=P(q); arrow(ctx,ox,oy,x,y,INK,2.4);
      ctx.beginPath(); ctx.arc(x,y,8,0,2*Math.PI); ctx.fillStyle=cc; ctx.fill();
      ctx.font='bold 14px sans-serif'; ctx.fillStyle=cc; ctx.textAlign='left'; ctx.fillText(lab,Math.min(W-40,x+11),Math.max(14,y-9));
    }
    if(Math.abs(det)<1e-9){ctx.fillStyle='#c0392b'; ctx.font='bold 14px sans-serif'; ctx.textAlign='left'; ctx.fillText('det A = 0: the whole plane is squashed onto a line',12,22);}
    const f=x=>fmt(x,2);
    info.innerHTML=`A = ( ${f(a1[0])}  ${f(a2[0])} ; ${f(a1[1])}  ${f(a2[1])} )    det A = ad − bc = ${f(a1[0])}·${f(a2[1])} − ${f(a2[0])}·${f(a1[1])} = <b style="color:${col}">${fmt(det,3)}</b><br>`+
      `parallelogram area = |det A| = ${fmt(Math.abs(det),3)} (the unit square’s area 1 is scaled by ${fmt(Math.abs(det),3)})  `+
      (Math.abs(det)<1e-9?'<b>collapse</b>: the columns are collinear, A is not invertible':(det>0?'orientation preserved (counterclockwise from Ae₁ to Ae₂)':'<b>orientation reversed</b> (clockwise from Ae₁ to Ae₂, F is mirrored)'));
  }
  c.addEventListener('pointerdown',e=>{const [x,y]=logicalXY(c,W,Ht,e);
    const d1=Math.hypot(P(a1)[0]-x,P(a1)[1]-y), d2=Math.hypot(P(a2)[0]-x,P(a2)[1]-y);
    drag=d1<=d2?1:2; c.setPointerCapture(e.pointerId); move(e);});
  function move(e){ if(!drag) return; const [x,y]=logicalXY(c,W,Ht,e);
    let q=[(x-ox)/u,(oy-y)/u]; q=[Math.max(-5.5,Math.min(7,q[0])),Math.max(-3.8,Math.min(4.3,q[1]))];
    q=[Math.round(q[0]*4)/4,Math.round(q[1]*4)/4]; if(drag===1)a1=q; else a2=q; draw();}
  c.addEventListener('pointermove',move);
  c.addEventListener('pointerup',()=>{drag=null;}); c.addEventListener('pointercancel',()=>{drag=null;});
  draw();
});

// ================= 3. Gram–Schmidt in 3D =================
function dot(a,b){let s=0;for(let i=0;i<a.length;i++)s+=a[i]*b[i];return s;}
function axpy(a,x,y){return y.map((v,i)=>v+a*x[i]);}
function det3(M){if(M.length===1)return M[0][0]; if(M.length===2)return M[0][0]*M[1][1]-M[0][1]*M[1][0];
  return M[0][0]*(M[1][1]*M[2][2]-M[1][2]*M[2][1])-M[0][1]*(M[1][0]*M[2][2]-M[1][2]*M[2][0])+M[0][2]*(M[1][0]*M[2][1]-M[1][1]*M[2][0]);}
function gramSchmidt(V){const S=[],mu=[];for(let j=0;j<V.length;j++){let w=V[j].slice(); mu.push([]);
  for(let i=0;i<j;i++){const d=dot(S[i],S[i]); const m=d>1e-12?dot(S[i],V[j])/d:0; mu[j].push(m); w=axpy(-m,S[i],w);} S.push(w);} return {S,mu};}

GRHW.register('ch15-gs',(root,H)=>{
  const W=720,Ht=440,{c,ctx}=H.canvas(root,W,Ht); c.style.touchAction='none'; c.style.cursor='grab';
  let V=[[1,1,1],[1,1,0],[1,0,0]], k=3, step=3, yaw=0.6, pitch=0.42, drag=null, last=null;
  const cx=235, cy=245, sc=135;
  const ctl=H.el(root,'div','ctl');
  selectBox(ctl,'Number of vectors k',['3 (parallelepiped)','2 (parallelogram in space)'],v=>{k=v===0?3:2; stepS.input.max=k; if(step>k){stepS.set(k);} else draw();});
  button(ctl,'Example: Section 15.10',()=>{V=[[1,1,1],[1,1,0],[1,0,0]];draw();});
  button(ctl,'Example: nearly orthogonal',()=>{V=[[1.2,0.1,0],[0,1,0.2],[0.1,0,1.1]];draw();});
  button(ctl,'Example: nearly coplanar',()=>{V=[[1,0,0],[0,1,0],[0.8,0.7,0.12]];draw();});
  const stepS=H.slider(root,'Orthogonalisation step',0,3,1,step,v=>{step=v;draw();});
  const info=H.el(root,'div','out'); info.style.lineHeight='1.65';
  const hint=H.el(root,'div',null,'Drag an arrow tip to move a vector (within the plane parallel to the screen); drag empty space to rotate the view.'); hint.style.fontSize='.85em'; hint.style.color='#666';
  const cols=[BLUE,ACC,PURPLE];
  function basis(){const ca=Math.cos(yaw),sa=Math.sin(yaw),cb=Math.cos(pitch),sb=Math.sin(pitch);
    return {ex:[ca,-sa,0], ey:[sa*sb,ca*sb,cb], ed:[sa*cb,ca*cb,-sb]};}
  function P(p){const b=basis(); return [cx+sc*dot(b.ex,p), cy-sc*dot(b.ey,p)];}
  function line3(p,q,col,w,dash){const a=P(p),b=P(q); ctx.save(); ctx.strokeStyle=col; ctx.lineWidth=w||1; if(dash)ctx.setLineDash(dash); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke(); ctx.restore();}
  function arrow3(p,q,col,w,dash){const a=P(p),b=P(q); arrow(ctx,a[0],a[1],b[0],b[1],col,w,dash);}
  function label3(p,t,col){const a=P(p); ctx.font='bold 13px sans-serif'; ctx.fillStyle=col; ctx.textAlign='left'; ctx.fillText(t,a[0]+6,a[1]-6);}
  function poly3(pts,col,alpha){ctx.save(); ctx.globalAlpha=alpha; ctx.fillStyle=col; ctx.beginPath(); pts.map(P).forEach((p,i)=>i?ctx.lineTo(p[0],p[1]):ctx.moveTo(p[0],p[1])); ctx.closePath(); ctx.fill(); ctx.restore();}
  function draw(){
    ctx.clearRect(0,0,W,Ht);
    const Vk=V.slice(0,k); const {S,mu}=gramSchmidt(Vk);
    // axes
    const O=[0,0,0];
    [[1.6,0,0,'x'],[0,1.6,0,'y'],[0,0,1.6,'z']].forEach(a=>{line3(O,[a[0],a[1],a[2]],'#bbb',1); const p=P([a[0]*1.07,a[1]*1.07,a[2]*1.07]); ctx.fillStyle='#999'; ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.fillText(a[3],p[0],p[1]);});
    [[-1.2,0,0],[0,-1.2,0],[0,0,-1.2]].forEach(a=>line3(O,a,'#e2e2e2',1));
    // parallelotope of originals
    if(k===2){poly3([O,Vk[0],axpy(1,Vk[0],Vk[1]),Vk[1]],BLUE,0.08);}
    else { const s=[0,1]; for(const i of s)for(const j of s)for(const l of s){ const p=[0,1,2].map(t=>i*Vk[0][t]+j*Vk[1][t]+l*Vk[2][t]);
        if(!i) line3(p,axpy(1,Vk[0],p),'#c9d3f0',1); if(!j) line3(p,axpy(1,Vk[1],p),'#c9d3f0',1); if(!l) line3(p,axpy(1,Vk[2],p),'#c9d3f0',1);} }
    // finished orthogonal box (shade first two)
    if(step>=2) poly3([O,S[0],axpy(1,S[0],S[1]),S[1]],GREEN,0.12);
    // v* for completed steps (drawn first, wide and translucent, so the originals stay visible)
    for(let j=0;j<step;j++){
      if(j>0 && j===step-1){ const proj=axpy(-1,S[j],Vk[j]);
        line3(Vk[j],proj,ACC2,1.6,[5,4]); arrow3(O,proj,ACC2,1.8,[5,4]); label3(proj,'projection',ACC2);
        arrow3(proj,Vk[j],GREEN,1.4,[2,3]); }
      ctx.save(); ctx.globalAlpha=0.75; arrow3(O,S[j],GREEN,5); ctx.restore();
      const q=P(S[j]); ctx.font='bold 13px sans-serif'; ctx.fillStyle=GREEN; ctx.textAlign='left'; ctx.fillText('v'+sub(j+1)+'*',q[0]+8,q[1]+16);
    }
    // originals
    Vk.forEach((v,i)=>{arrow3(O,v,cols[i],2.2); label3(v,'v'+sub(i+1),cols[i]);});
    // numbers
    const G=Vk.map(a=>Vk.map(b=>dot(a,b))); const dG=det3(G);
    const n2=S.map(s=>dot(s,s)); const prodStar=n2.reduce((a,b)=>a*b,1); const prodLen=Vk.map(v=>dot(v,v)).reduce((a,b)=>a*b,1);
    // right panel in canvas
    const x0=480; ctx.textAlign='left'; ctx.font='13px sans-serif'; ctx.fillStyle=INK;
    ctx.fillText('Gram matrix G = (⟨vᵢ, vⱼ⟩):',x0,40);
    ctx.font='13px monospace';
    G.forEach((r,i)=>ctx.fillText(r.map(x=>fmt(x,2).padStart(6)).join(' '),x0+6,62+i*18));
    ctx.font='13px sans-serif';
    let y=62+k*18+20;
    ctx.fillStyle=INK; ctx.fillText('det G = '+fmt(dG,4),x0,y); y+=26;
    for(let j=0;j<k;j++){ctx.fillStyle=j<step?GREEN:'#aaa'; ctx.fillText(`‖v${sub(j+1)}*‖² = ${fmt(n2[j],4)}`+(j<step?'':' (not yet)'),x0,y); y+=20;}
    ctx.fillStyle=step===k?GREEN:'#aaa'; ctx.fillText('∏‖vᵢ*‖² = '+fmt(prodStar,4),x0,y); y+=26;
    ctx.fillStyle=ACC; ctx.fillText('∏‖vᵢ‖² = '+fmt(prodLen,4),x0,y); y+=20;
    ctx.fillText('Hadamard ratio det G / ∏‖vᵢ‖² = '+fmt(prodLen>1e-12?dG/prodLen:0,3),x0,y); y+=26;
    ctx.fillStyle=INK; ctx.fillText((k===3?'volume':'area')+' = √det G = '+fmt(Math.sqrt(Math.max(dG,0)),4),x0,y);
    const muTxt=mu.slice(1).map((r,j)=>r.map((m,i)=>`μ${sub(j+2)}${sub(i+1)} = ${fmt(m,3)}`).join(', ')).join('; ');
    info.innerHTML=Vk.map((v,i)=>`<span style="color:${cols[i]}">v${sub(i+1)} = (${v.map(x=>fmt(x,2)).join(', ')})</span>`).join('  ')+'<br>'+
      `coefficients: ${muTxt||'—'}<br>`+
      (step===0?'Step 0: only the original vectors.':
       step===1?'Step 1: v₁* = v₁.':
       `Step ${step}: v${sub(step)}* = v${sub(step)} − (its projection onto the ${step-1===1?'line':'plane'} spanned by the first ${step-1} vectors); the green v${sub(step)}* is perpendicular to all previous v*.`)+
      (step===k?`  <b>det G = ${fmt(dG,4)} = ∏‖vᵢ*‖² = ${fmt(prodStar,4)}</b>`:'');
  }
  c.addEventListener('pointerdown',e=>{const [x,y]=logicalXY(c,W,Ht,e); let best=-1,bd=16;
    for(let i=0;i<k;i++){const p=P(V[i]); const d=Math.hypot(p[0]-x,p[1]-y); if(d<bd){bd=d;best=i;}}
    drag=best>=0?{v:best}:{rot:true}; last=[x,y]; c.setPointerCapture(e.pointerId); c.style.cursor='grabbing';});
  c.addEventListener('pointermove',e=>{ if(!drag) return; const [x,y]=logicalXY(c,W,Ht,e); const dx=x-last[0], dy=y-last[1]; last=[x,y];
    if(drag.rot){yaw+=dx*0.01; pitch=Math.max(-1.4,Math.min(1.4,pitch+dy*0.01));}
    else {const b=basis(); let v=V[drag.v]; v=v.map((t,i)=>t+(dx/sc)*b.ex[i]-(dy/sc)*b.ey[i]); V[drag.v]=v.map(t=>Math.max(-1.6,Math.min(1.6,t)));}
    draw();});
  const up=()=>{ if(drag&&drag.v!=null) V[drag.v]=V[drag.v].map(t=>Math.round(t*20)/20); drag=null; c.style.cursor='grab'; draw();};
  c.addEventListener('pointerup',up); c.addEventListener('pointercancel',up);
  draw();
});

// ================= 4. Hadamard's inequality and integer vectors =================
GRHW.register('ch15-hadamard',(root,H)=>{
  const W=720,Ht=400,{c,ctx}=H.canvas(root,W,Ht); c.style.touchAction='none'; c.style.cursor='pointer';
  const ox=200, oy=250, u=38;
  let v1=[3,1], v2=[2,3], drag=null, intMode=false, p=5;
  const ctl=H.el(root,'div','ctl');
  const lab=document.createElement('label'); const cb=document.createElement('input'); cb.type='checkbox'; lab.appendChild(cb); lab.appendChild(document.createTextNode(' integer lattice points (integer coordinates)')); lab.style.marginRight='14px'; ctl.appendChild(lab);
  cb.addEventListener('change',()=>{intMode=cb.checked; if(intMode){v1=v1.map(Math.round); v2=v2.map(Math.round);} draw();});
  const primes=[2,3,5,7,11,13];
  const sel=selectBox(ctl,'Prime p',primes.map(String),v=>{p=primes[v];draw();}); sel.value=2;
  button(ctl,'Example (1,2),(3,1)',()=>{cb.checked=true;intMode=true;v1=[1,2];v2=[3,1];sel.value=2;p=5;draw();});
  button(ctl,'Example (3,1),(2,3)',()=>{v1=[3,1];v2=[2,3];draw();});
  const info=H.el(root,'div','out'); info.style.lineHeight='1.7';
  const P=q=>[ox+q[0]*u, oy-q[1]*u];
  function draw(){
    ctx.clearRect(0,0,W,Ht);
    ctx.strokeStyle='#f0f0f0'; ctx.lineWidth=1;
    for(let k=-5;k<=5;k++){ctx.beginPath();ctx.moveTo(ox+k*u,0);ctx.lineTo(ox+k*u,Ht);ctx.stroke();}
    for(let k=-3;k<=6;k++){ctx.beginPath();ctx.moveTo(0,oy-k*u);ctx.lineTo(420,oy-k*u);ctx.stroke();}
    ctx.fillStyle='#999'; ctx.font='10px sans-serif'; ctx.textAlign='center'; for(let k=-5;k<=5;k++) if(k) ctx.fillText(k,ox+k*u,oy+12);
    ctx.strokeStyle=GRAY; ctx.beginPath(); ctx.moveTo(0,oy); ctx.lineTo(420,oy); ctx.moveTo(ox,0); ctx.lineTo(ox,Ht); ctx.stroke();
    if(intMode){ctx.fillStyle='#bbb'; for(let i=-5;i<=5;i++)for(let j=-3;j<=6;j++){const q=P([i,j]); if(q[0]<425){ctx.beginPath();ctx.arc(q[0],q[1],2,0,7);ctx.fill();}}}
    const n1=dot(v1,v1), n2=dot(v2,v2), g=dot(v1,v2), detA=v1[0]*v2[1]-v2[0]*v1[1], dG=n1*n2-g*g, prod=n1*n2;
    // rectangle: v1 and perpendicular of length |v2| on the side of v2
    if(n1>1e-9){ const L=Math.sqrt(n2/n1)*(detA>=0?1:-1); const perp=[-v1[1]*L, v1[0]*L];
      const R=[[0,0],v1,[v1[0]+perp[0],v1[1]+perp[1]],perp].map(P);
      ctx.save(); ctx.setLineDash([6,4]); ctx.strokeStyle=ACC2; ctx.lineWidth=1.6; ctx.fillStyle=ACC2; ctx.globalAlpha=0.08;
      ctx.beginPath(); R.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); ctx.closePath(); ctx.fill(); ctx.globalAlpha=1; ctx.stroke(); ctx.restore(); }
    const Q=[[0,0],v1,[v1[0]+v2[0],v1[1]+v2[1]],v2].map(P);
    ctx.beginPath(); Q.forEach((q,i)=>i?ctx.lineTo(q[0],q[1]):ctx.moveTo(q[0],q[1])); ctx.closePath();
    ctx.fillStyle=BLUE; ctx.globalAlpha=0.2; ctx.fill(); ctx.globalAlpha=1; ctx.strokeStyle=BLUE; ctx.lineWidth=1.5; ctx.stroke();
    for(const [q,cc,l] of [[v1,BLUE,'v₁'],[v2,GREEN,'v₂']]){const [x,y]=P(q); arrow(ctx,ox,oy,x,y,INK,2.4);
      ctx.beginPath(); ctx.arc(x,y,7,0,7); ctx.fillStyle=cc; ctx.fill(); ctx.font='bold 14px sans-serif'; ctx.textAlign='left'; ctx.fillText(l,x+9,y-8);}
    // bars
    const bx=470, base=330, top=40; const mx=Math.max(prod,1e-9);
    const hb=x=>(base-top)*Math.max(0,x)/mx;
    ctx.fillStyle=BLUE; ctx.fillRect(bx,base-hb(dG),60,hb(dG));
    ctx.fillStyle=ACC2; ctx.globalAlpha=0.6; ctx.fillRect(bx+90,base-hb(prod),60,hb(prod)); ctx.globalAlpha=1;
    ctx.strokeStyle='#999'; ctx.beginPath(); ctx.moveTo(bx-10,base); ctx.lineTo(bx+170,base); ctx.stroke();
    ctx.fillStyle=INK; ctx.font='12px sans-serif'; ctx.textAlign='center';
    ctx.fillText('det G',bx+30,base+16); ctx.fillText(fmt(dG,intMode?0:2),bx+30,base-hb(dG)-6);
    ctx.fillText('‖v₁‖²‖v₂‖²',bx+120,base+16); ctx.fillText(fmt(prod,intMode?0:2),bx+120,base-hb(prod)-6);
    const ratio=prod>1e-9?dG/prod:0;
    ctx.fillText('ratio = '+fmt(ratio,3)+' = sin²θ',bx+75,base+40);
    let dep=false;
    if(intMode){ dep=(((detA%p)+p)%p)===0;
      if(dep&&detA!==0){ const yy=base-hb(p*p); if(p*p<=mx*1.0001){ctx.strokeStyle='#c0392b'; ctx.setLineDash([5,3]); ctx.beginPath(); ctx.moveTo(bx-10,yy); ctx.lineTo(bx+170,yy); ctx.stroke(); ctx.setLineDash([]);
        ctx.fillStyle='#c0392b'; ctx.textAlign='left'; ctx.fillText('p² = '+p*p,bx+172,yy+4);} }
    }
    const f0=x=>intMode?String(Math.round(x)):fmt(x,2);
    let t=`G = ( ${f0(n1)}  ${f0(g)} ; ${f0(g)}  ${f0(n2)} ), det G = ${f0(n1)}·${f0(n2)} − ${f0(g)}² = <b>${f0(dG)}</b> = (det A)² = (${f0(detA)})²; `+
      `‖v₁‖²‖v₂‖² = <b>${f0(prod)}</b>. Hadamard: det G ≤ ‖v₁‖²‖v₂‖², ratio ${fmt(ratio,3)}`+(ratio>0.999?' (nearly orthogonal, nearly equality)':'')+'.';
    if(intMode){
      t+=`<br>Integer vectors: det A = ${detA} is an integer. Mod ${p}: `+
        (detA===0?'the two vectors are collinear, det G = 0.':
         dep?`<b style="color:#c0392b">v₁, v₂ are linearly dependent in 𝔽${sub(p)}²</b>, so ${p} | det A and ${p*p} | det G, hence <b>${p*p} ≤ det G = ${dG} ≤ ${prod}</b>. Divisibility forces the volume to grow.`
            :`v₁, v₂ are linearly independent in 𝔽${sub(p)}² (${p} ∤ ${detA}). Then we only know 1 ≤ det G = ${dG} ≤ ${prod}.`);
    } else t+='<br><span style="color:#666">The dashed orange rectangle has the same side lengths with perpendicular sides; its squared area ‖v₁‖²‖v₂‖² is never less than the parallelogram’s squared area det G.</span>';
    info.innerHTML=t;
  }
  c.addEventListener('pointerdown',e=>{const [x,y]=logicalXY(c,W,Ht,e);
    const d1=Math.hypot(P(v1)[0]-x,P(v1)[1]-y), d2=Math.hypot(P(v2)[0]-x,P(v2)[1]-y); drag=d1<=d2?1:2; c.setPointerCapture(e.pointerId); move(e);});
  function move(e){ if(!drag) return; const [x,y]=logicalXY(c,W,Ht,e);
    let q=[(x-ox)/u,(oy-y)/u]; q=[Math.max(-5,Math.min(5.5,q[0])),Math.max(-3,Math.min(6,q[1]))];
    q=intMode?q.map(Math.round):q.map(t=>Math.round(t*10)/10); if(drag===1)v1=q; else v2=q; draw();}
  c.addEventListener('pointermove',move);
  c.addEventListener('pointerup',()=>{drag=null;}); c.addEventListener('pointercancel',()=>{drag=null;});
  draw();
});
})();
