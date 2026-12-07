// Chapter 9 demos: domain colouring, contour integrals and the argument principle, power series and the disc of convergence
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa0a6';

// ---------- complex helpers (complex numbers as [re, im]) ----------
const C=(a,b)=>[a,b||0];
const add=(a,b)=>[a[0]+b[0],a[1]+b[1]];
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1]];
const mul=(a,b)=>[a[0]*b[0]-a[1]*b[1],a[0]*b[1]+a[1]*b[0]];
const div=(a,b)=>{const d=b[0]*b[0]+b[1]*b[1]; return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];};
const cabs=a=>Math.hypot(a[0],a[1]);
const cexp=a=>{const r=Math.exp(a[0]); return [r*Math.cos(a[1]),r*Math.sin(a[1])];};
const cpow=(a,n)=>{let r=[1,0]; for(let k=0;k<n;k++) r=mul(r,a); return r;};
function fmt(x,d){d=d==null?3:d; if(!isFinite(x)) return '∞'; const v=Math.abs(x)<0.5*Math.pow(10,-d)?0:x; return v.toFixed(d);}
function cfmt(z,d){if(!isFinite(z[0])||!isFinite(z[1])) return '∞'; const re=fmt(z[0],d), im=fmt(Math.abs(z[1]),d); return re+(z[1]<0&&+im!==0?' − ':' + ')+im+'i';}
function logicalXY(c,W,H,e){const r=c.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function showVal(sl){const sp=sl.input.closest('.ctl').querySelector('span.out'); if(sp) sp.textContent=(+sl.input.value).toString();}
function mkSelect(root,label,opts,on){
  const d=document.createElement('div'); d.className='ctl'; const l=document.createElement('label'); l.textContent=label+' ';
  const s=document.createElement('select'); opts.forEach(([v,t])=>{const o=document.createElement('option');o.value=v;o.textContent=t;s.appendChild(o);});
  s.addEventListener('change',()=>on(s.value)); l.appendChild(s); d.appendChild(l); root.appendChild(d); return s;
}
// HSL -> RGB (h in turns, 0..1)
function hsl(h,s,l){
  h=((h%1)+1)%1; const a=s*Math.min(l,1-l);
  const f=n=>{const k=(n+h*12)%12; return l-a*Math.max(-1,Math.min(k-3,9-k,1));};
  return [255*f(0),255*f(8),255*f(4)];
}
// domain colouring: hue = argument; lightness = modulus (black at zeros, white at poles), with thin rings by log₂|f|
function domainRGB(w){
  const r=cabs(w);
  if(!isFinite(r)||r>1e12) return [255,255,255];
  if(r<1e-12) return [0,0,0];
  const h=Math.atan2(w[1],w[0])/(2*Math.PI);
  const base=(2/Math.PI)*Math.atan(Math.pow(r,0.6));          // 0 → 0, ∞ → 1
  const lg=Math.log2(r), fr=lg-Math.floor(lg);
  const l=0.06+0.88*base*(0.80+0.20*fr);
  return hsl(h,0.85,l);
}
// draw a domain-colouring bitmap in a rectangle (logical pixels)
function paintDomain(ctx,x,y,w,h,toZ,f){
  const off=document.createElement('canvas'); off.width=w; off.height=h;
  const oc=off.getContext('2d'); const img=oc.createImageData(w,h); const D=img.data;
  for(let j=0;j<h;j++) for(let i=0;i<w;i++){
    const z=toZ(i+0.5,j+0.5); const c=domainRGB(f(z)); const p=4*(j*w+i);
    D[p]=c[0]; D[p+1]=c[1]; D[p+2]=c[2]; D[p+3]=255;
  }
  oc.putImageData(img,0,0); ctx.drawImage(off,x,y,w,h); return off;
}
function marker(ctx,x,y,kind,label){
  ctx.save(); ctx.lineWidth=1.6;
  if(kind==='zero'){ctx.fillStyle='#fff'; ctx.strokeStyle=INK; ctx.beginPath(); ctx.arc(x,y,4.5,0,2*Math.PI); ctx.fill(); ctx.stroke();}
  else {ctx.fillStyle=INK; ctx.strokeStyle='#fff'; ctx.fillRect(x-4.5,y-4.5,9,9); ctx.strokeRect(x-4.5,y-4.5,9,9);}
  if(label){ctx.font='12px sans-serif'; ctx.lineWidth=3; ctx.strokeStyle='rgba(255,255,255,.9)'; ctx.fillStyle=INK; ctx.textAlign='left';
    ctx.strokeText(label,x+7,y-7); ctx.fillText(label,x+7,y-7);}
  ctx.restore();
}
function hueWheel(ctx,cx,cy,R){
  for(let k=0;k<72;k++){const a0=k/72*2*Math.PI, a1=(k+1.2)/72*2*Math.PI; const c=hsl(k/72,0.85,0.55);
    ctx.fillStyle=`rgb(${c[0]|0},${c[1]|0},${c[2]|0})`; ctx.beginPath(); ctx.moveTo(cx,cy); ctx.arc(cx,cy,R,-a1,-a0); ctx.closePath(); ctx.fill();}
  ctx.fillStyle=INK; ctx.font='10px sans-serif'; ctx.textAlign='left'; ctx.fillText('0',cx+R+3,cy+4);
  ctx.textAlign='center'; ctx.fillText('π/2',cx,cy-R-3); ctx.fillText('−π/2',cx,cy+R+11); ctx.textAlign='right'; ctx.fillText('π',cx-R-3,cy+4);
}

/* ================= Demo 1: domain colouring ================= */
GRHW.register('ch09-domain',(root,H)=>{
  const FUN={
    sq:{t:'z²',f:z=>mul(z,z),zeros:[[0,0,'zero of order 2']],poles:[]},
    cube:{t:'z³',f:z=>cpow(z,3),zeros:[[0,0,'zero of order 3']],poles:[]},
    inv:{t:'1/z',f:z=>div([1,0],z),zeros:[],poles:[[0,0,'pole of order 1']]},
    exp:{t:'eᶻ',f:z=>cexp(z),zeros:[],poles:[]},
    mob:{t:'(z−1)/(z+1)',f:z=>div(sub(z,[1,0]),add(z,[1,0])),zeros:[[1,0,'1']],poles:[[-1,0,'−1']]},
    rat:{t:'(z³−1)/(z²+1)',f:z=>div(sub(cpow(z,3),[1,0]),add(mul(z,z),[1,0])),
         zeros:[[1,0,''],[-0.5,Math.sqrt(3)/2,''],[-0.5,-Math.sqrt(3)/2,'']],poles:[[0,1,'i'],[0,-1,'−i']]},
    sin:{t:'sin z',f:z=>{const a=cexp([-z[1],z[0]]), b=cexp([z[1],-z[0]]); return div(sub(a,b),[0,2]);},
         zeros:[-3,-2,-1,0,1,2,3].map(k=>[k*Math.PI,0,'']),poles:[]},
    sinc:{t:'sin z / z (0 is a removable singularity)',f:z=>{if(cabs(z)<1e-9) return [1,0]; const a=cexp([-z[1],z[0]]), b=cexp([z[1],-z[0]]); return div(div(sub(a,b),[0,2]),z);},
         zeros:[-3,-2,-1,1,2,3].map(k=>[k*Math.PI,0,'']),poles:[]},
    conj:{t:'z̄ (not holomorphic)',f:z=>[z[0],-z[1]],zeros:[[0,0,'']],poles:[]}
  };
  let key='rat', half=2.5, hover=null;
  const sel=mkSelect(root,'Function f(z) =',Object.keys(FUN).map(k=>[k,FUN[k].t]),v=>{key=v;draw();}); sel.value=key;
  const sl=H.slider(root,'Range |Re z| ≤',1,8,0.5,half,v=>{half=v;draw();});
  const W=720,Ht=420,{c,ctx}=H.canvas(root,W,Ht);
  const PW=560; // image width
  const out=H.el(root,'div','out'); out.style.minHeight='2.6em';
  const note=H.el(root,'div',null,'Hue = argument arg f(z) (red 0, yellow-green π/2, cyan π, violet −π/2); darker means smaller |f|, lighter means larger |f|; thin rings are the contours |f| = 2ᵏ. Hover over the image to read off f(z).');
  note.style.fontSize='.85em'; note.style.color='#666';
  const sc=()=>PW/(2*half);
  const toZ=(px,py)=>[(px-PW/2)/sc(), (Ht/2-py)/sc()];
  const toP=(x,y)=>[PW/2+x*sc(), Ht/2-y*sc()];
  let bmp=null;
  function draw(){
    const F=FUN[key];
    ctx.clearRect(0,0,W,Ht);
    paintDomain(ctx,0,0,PW,Ht,toZ,F.f);
    // axes and ticks
    ctx.strokeStyle='rgba(255,255,255,.75)'; ctx.lineWidth=1;
    ctx.beginPath(); ctx.moveTo(0,Ht/2); ctx.lineTo(PW,Ht/2); ctx.moveTo(PW/2,0); ctx.lineTo(PW/2,Ht); ctx.stroke();
    const step=half<=2?0.5:(half<=4?1:2);
    ctx.font='10px sans-serif'; ctx.fillStyle='#fff'; ctx.textAlign='center';
    for(let x=-Math.floor(half/step)*step;x<=half+1e-9;x+=step){ if(Math.abs(x)<1e-9) continue; const p=toP(x,0); ctx.fillRect(p[0]-0.5,Ht/2-3,1,6); ctx.fillText(+x.toFixed(1),p[0],Ht/2+13);}
    const hy=half*Ht/PW;
    for(let y=-Math.floor(hy/step)*step;y<=hy+1e-9;y+=step){ if(Math.abs(y)<1e-9) continue; const p=toP(0,y); ctx.fillRect(PW/2-3,p[1]-0.5,6,1); ctx.textAlign='left'; ctx.fillText(+y.toFixed(1)+'i',PW/2+5,p[1]+3);}
    for(const [x,y,l] of F.zeros){const p=toP(x,y); if(p[0]>-5&&p[0]<PW+5) marker(ctx,p[0],p[1],'zero',l);}
    for(const [x,y,l] of F.poles){const p=toP(x,y); marker(ctx,p[0],p[1],'pole',l);}
    // legend on the right
    ctx.fillStyle='#fff'; ctx.fillRect(PW,0,W-PW,Ht);
    hueWheel(ctx,PW+80,90,42);
    ctx.fillStyle=INK; ctx.font='12px sans-serif'; ctx.textAlign='center';
    ctx.fillText('hue = arg f(z)',PW+80,160);
    // lightness bar
    for(let k=0;k<=120;k++){const r=Math.pow(10,-2+4*k/120); const col=domainRGB([r,0]); ctx.fillStyle=`rgb(${col[0]|0},${col[1]|0},${col[2]|0})`; ctx.fillRect(PW+30+k*0.85,195,1.2,16);}
    ctx.fillStyle=INK; ctx.font='10px sans-serif'; ctx.textAlign='center';
    ctx.fillText('0.01',PW+30,224); ctx.fillText('1',PW+81,224); ctx.fillText('100',PW+132,224);
    ctx.font='12px sans-serif'; ctx.fillText('lightness = |f(z)| (positive real)',PW+80,242);
    marker(ctx,PW+40,280,'zero',''); ctx.fillStyle=INK; ctx.textAlign='left'; ctx.font='12px sans-serif'; ctx.fillText('zero (black)',PW+54,284);
    marker(ctx,PW+40,308,'pole',''); ctx.fillStyle=INK; ctx.fillText('pole (white)',PW+54,312);
    ctx.font='11px sans-serif'; ctx.fillStyle='#555';
    const tips={sq:'once around 0, colours turn twice',cube:'once around 0, colours turn 3 times',inv:'once around 0, colours turn once backwards',
      exp:'colour depends only on Im z: arg eᶻ = y',mob:'colours turn forwards at zeros, backwards at poles',rat:'3 zeros, 2 poles',sin:'zeros at kπ; quickly brighter for large |Im z|',
      sinc:'nothing unusual visible at 0: removable singularity',
      conj:'colours turn backwards around 0 with no pole: orientation reversed'};
    const t=tips[key]; ctx.fillText(t,PW+10,350);
    if(hover){const z=toZ(hover[0],hover[1]); const w=F.f(z);
      ctx.strokeStyle='#fff'; ctx.lineWidth=1.5; ctx.beginPath(); ctx.arc(hover[0],hover[1],5,0,2*Math.PI); ctx.stroke();
      out.textContent=`z = ${cfmt(z,2)}    f(z) = ${cfmt(w,3)}    |f(z)| = ${fmt(cabs(w),3)}    arg f(z) = ${fmt(Math.atan2(w[1],w[0])/Math.PI,3)}π`;
    } else out.textContent='f(z) = '+F.t+'. Hover over the image to read values.';
  }
  c.addEventListener('mousemove',e=>{const p=logicalXY(c,W,Ht,e); hover=p[0]<PW?p:null; draw();});
  c.addEventListener('mouseleave',()=>{hover=null; draw();});
  showVal(sl); draw();
});

/* ================= Demo 2: contour integrals and the argument principle ================= */
GRHW.register('ch09-argument',(root,H)=>{
  // f(z) = (z−1)²(z−(−1+i))(z−(−0.8−1.2i)) / ((z+1.8)(z−(1+1.5i))²)
  const ZE=[[[1,0],2],[[-1,1],1],[[-0.8,-1.2],1]], PO=[[[-1.8,0],1],[[1,1.5],2]];
  const f=z=>{let v=[1,0]; for(const [a,m] of ZE) for(let k=0;k<m;k++) v=mul(v,sub(z,a)); for(const [a,m] of PO) for(let k=0;k<m;k++) v=div(v,sub(z,a)); return v;};
  let cen=[0.2,0.4], rad=1.6, drag=false;
  const sr=H.slider(root,'Radius r',0.1,3,0.05,rad,v=>{rad=v;draw();});
  const W=720,Ht=380,{c,ctx}=H.canvas(root,W,Ht); c.style.touchAction='none'; c.style.cursor='move';
  const out=H.el(root,'div','out'); out.style.whiteSpace='pre-wrap'; out.style.lineHeight='1.6';
  const hint=H.el(root,'div',null,'Drag (or click) in the left image to move the centre. The right image is the image curve f(γ) (radially compressed, keeping only direction); count how many times it winds around the origin.');
  hint.style.fontSize='.85em'; hint.style.color='#666';
  const L=380, half=2.6, s=L/(2*half);
  const toZ=(px,py)=>[(px-L/2)/s,(L/2-py)/s], toP=z=>[L/2+z[0]*s, L/2-z[1]*s];
  let bg=null;
  function background(){ // draw the background bitmap once
    const off=document.createElement('canvas'); off.width=L; off.height=L; const oc=off.getContext('2d');
    const img=oc.createImageData(L,L), D=img.data;
    for(let j=0;j<L;j++) for(let i=0;i<L;i++){ const col=domainRGB(f(toZ(i+0.5,j+0.5))); const p=4*(j*L+i);
      // wash out a bit so the contour stands out
      D[p]=col[0]*0.6+255*0.4; D[p+1]=col[1]*0.6+255*0.4; D[p+2]=col[2]*0.6+255*0.4; D[p+3]=255; }
    oc.putImageData(img,0,0); return off;
  }
  function draw(){
    if(!bg) bg=background();
    ctx.clearRect(0,0,W,Ht); ctx.drawImage(bg,0,0,L,L);
    ctx.strokeStyle='rgba(0,0,0,.35)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,L/2); ctx.lineTo(L,L/2); ctx.moveTo(L/2,0); ctx.lineTo(L/2,L); ctx.stroke();
    ctx.fillStyle='#333'; ctx.font='10px sans-serif'; ctx.textAlign='center';
    for(let k=-2;k<=2;k++) if(k){const p=toP([k,0]); ctx.fillText(k,p[0],L/2+12); const q=toP([0,k]); ctx.textAlign='left'; ctx.fillText(k+'i',L/2+4,q[1]+3); ctx.textAlign='center';}
    for(const [a,m] of ZE){const p=toP(a); marker(ctx,p[0],p[1],'zero',m>1?'zero of order '+m:'zero');}
    for(const [a,m] of PO){const p=toP(a); marker(ctx,p[0],p[1],'pole',m>1?'pole of order '+m:'pole');}
    // contour
    const pc=toP(cen);
    ctx.strokeStyle=ACC; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(pc[0],pc[1],rad*s,0,2*Math.PI); ctx.stroke();
    // direction arrows (counterclockwise)
    const ax=pc[0]+rad*s, ay=pc[1]; ctx.fillStyle=ACC; ctx.beginPath(); ctx.moveTo(ax,ay-9); ctx.lineTo(ax-6,ay+2); ctx.lineTo(ax+6,ay+2); ctx.closePath(); ctx.fill();
    ctx.fillStyle=ACC; ctx.beginPath(); ctx.arc(pc[0],pc[1],3,0,2*Math.PI); ctx.fill();
    // numerical integral (1/2πi)∮ f'/f dz with central differences for f'; also record the image curve and the continuous change of argument
    const N=2000, h=1e-6; let I=[0,0], img=[], dArg=0, prev=null, minD=Infinity;
    for(const [a] of ZE.concat(PO)) minD=Math.min(minD,Math.abs(cabs(sub(a,cen))-rad));
    for(let k=0;k<N;k++){
      const t=2*Math.PI*k/N, e=[Math.cos(t),Math.sin(t)];
      const z=add(cen,[rad*e[0],rad*e[1]]), dz=[-rad*e[1]*2*Math.PI/N, rad*e[0]*2*Math.PI/N];
      const fz=f(z), d=div(sub(f(add(z,[h,0])),f(sub(z,[h,0]))),[2*h,0]);
      I=add(I,mul(div(d,fz),dz)); img.push(fz);
      const ar=Math.atan2(fz[1],fz[0]); if(prev!=null){let da=ar-prev; while(da>Math.PI)da-=2*Math.PI; while(da<-Math.PI)da+=2*Math.PI; dArg+=da;} prev=ar;
    }
    { const fz=img[0], ar=Math.atan2(fz[1],fz[0]); let da=ar-prev; while(da>Math.PI)da-=2*Math.PI; while(da<-Math.PI)da+=2*Math.PI; dArg+=da; }
    const val=div(I,[0,2*Math.PI]); // I/(2πi)
    // right: image curve (radial compression w ↦ w/|w|·(2/π)atan(|w|^0.5))
    const ox=L+20+150, oy=Ht/2, R=150;
    ctx.fillStyle='#fafafa'; ctx.fillRect(L+20,Ht/2-170,300,340); ctx.strokeStyle='#ddd'; ctx.strokeRect(L+20,Ht/2-170,300,340);
    ctx.strokeStyle='#e3e3e3'; for(const q of [0.25,0.5,0.75,1]){ctx.beginPath(); ctx.arc(ox,oy,R*q,0,2*Math.PI); ctx.stroke();}
    ctx.strokeStyle=GRAY; ctx.beginPath(); ctx.moveTo(ox-R,oy); ctx.lineTo(ox+R,oy); ctx.moveTo(ox,oy-R); ctx.lineTo(ox,oy+R); ctx.stroke();
    const comp=w=>{const r=cabs(w); const q=(2/Math.PI)*Math.atan(Math.sqrt(r)); return r>0?[ox+R*q*w[0]/r, oy-R*q*w[1]/r]:[ox,oy];};
    ctx.strokeStyle=BLUE; ctx.lineWidth=1.6; ctx.beginPath();
    img.forEach((w,k)=>{const p=comp(w); if(k) ctx.lineTo(p[0],p[1]); else ctx.moveTo(p[0],p[1]);}); ctx.closePath(); ctx.stroke();
    const p0=comp(img[0]); ctx.fillStyle=BLUE; ctx.beginPath(); ctx.arc(p0[0],p0[1],3.5,0,2*Math.PI); ctx.fill();
    ctx.fillStyle=INK; ctx.beginPath(); ctx.arc(ox,oy,3,0,2*Math.PI); ctx.fill();
    ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('w-plane: image curve f(γ)',L+28,Ht/2-152); ctx.fillText('0',ox+5,oy-5);
    // statistics
    let Z=0,P=0; for(const [a,m] of ZE) if(cabs(sub(a,cen))<rad) Z+=m; for(const [a,m] of PO) if(cabs(sub(a,cen))<rad) P+=m;
    const wind=dArg/(2*Math.PI);
    let txt=`centre ${cfmt(cen,2)}, radius ${rad.toFixed(2)}\n`+
      `numerical integral (1/2πi)∮ f′/f dz ≈ ${cfmt(val,4)}    image curve winds ${fmt(wind,3)} times around the origin\n`+
      `zeros inside (with multiplicity) Z = ${Z}, poles (with order) P = ${P}, Z − P = ${Z-P}`;
    if(minD<0.04) txt+='\nNote: the contour almost passes through a zero or pole; the integral is meaningless (numerically very unstable).';
    out.textContent=txt;
  }
  function setFrom(e){const p=logicalXY(c,W,Ht,e); if(p[0]<=L){cen=toZ(p[0],p[1]); cen=[Math.max(-half,Math.min(half,cen[0])),Math.max(-half,Math.min(half,cen[1]))]; draw();}}
  c.addEventListener('pointerdown',e=>{drag=true; c.setPointerCapture(e.pointerId); setFrom(e);});
  c.addEventListener('pointermove',e=>{if(drag) setFrom(e);});
  c.addEventListener('pointerup',()=>{drag=false;});
  showVal(sr); draw();
});

/* ================= Demo 3: power series and the disc of convergence ================= */
GRHW.register('ch09-series',(root,H)=>{
  const I=[0,1], mI=[0,-1];
  const FUN={
    geo:{t:'1/(1−z)',f:z=>div([1,0],sub([1,0],z)),sing:[[1,0]],
         coef:(c,n)=>{const r=[]; const a=sub([1,0],c); let p=div([1,0],a); for(let k=0;k<=n;k++){r.push(p); p=div(p,a);} return r;}},
    lor:{t:'1/(1+z²)',f:z=>div([1,0],add([1,0],mul(z,z))),sing:[I,mI],
         coef:(c,n)=>{ // (1/2i)[−1/(i−c)^{k+1} + 1/(−i−c)^{k+1}]
           const a=sub(I,c), b=sub(mI,c); let pa=div([1,0],a), pb=div([1,0],b); const r=[];
           for(let k=0;k<=n;k++){ r.push(div(sub(pb,pa),[0,2])); pa=div(pa,a); pb=div(pb,b);} return r;}},
    exp:{t:'eᶻ',f:z=>cexp(z),sing:[],
         coef:(c,n)=>{const r=[]; let p=cexp(c); for(let k=0;k<=n;k++){r.push(p); p=div(p,[k+1,0]);} return r;}}
  };
  let key='lor', N=12, c0=0;
  const sel=mkSelect(root,'Function f(z) =',Object.keys(FUN).map(k=>[k,FUN[k].t]),v=>{key=v;draw();}); sel.value=key;
  const sN=H.slider(root,'Degree N',0,60,1,N,v=>{N=v;draw();});
  const sC=H.slider(root,'Centre c (real)',-1.5,1.5,0.05,c0,v=>{c0=v;draw();});
  const W=720,Ht=360,{c,ctx}=H.canvas(root,W,Ht);
  const out=H.el(root,'div','out'); out.style.whiteSpace='pre-wrap'; out.style.lineHeight='1.6';
  const L=360, half=2.4, s=L/(2*half);
  const toZ=(px,py)=>[(px-L/2)/s,(L/2-py)/s], toP=z=>[L/2+z[0]*s, L/2-z[1]*s];
  function SN(co,z,c){ // Horner: Σ_{k≤N} a_k (z−c)^k
    const u=sub(z,[c,0]); let v=[0,0]; for(let k=co.length-1;k>=0;k--) v=add(mul(v,u),co[k]); return v;}
  function errColor(e){ // log10 error → colour: green (accurate) → white → orange-red (divergent)
    const t=Math.log10(e+1e-300);
    if(t<=-6) return [47,143,70];
    if(t<=0){const q=(t+6)/6; return [47+(250-47)*q,143+(250-143)*q,70+(245-70)*q];}
    const q=Math.min(1,t/4); return [250+(194-250)*q,250+(98-250)*q,245+(12-245)*q];
  }
  function draw(){
    const F=FUN[key], co=F.coef([c0,0],N);
    ctx.clearRect(0,0,W,Ht);
    const off=document.createElement('canvas'); off.width=L; off.height=L; const oc=off.getContext('2d');
    const img=oc.createImageData(L,L), D=img.data;
    for(let j=0;j<L;j+=2) for(let i=0;i<L;i+=2){
      const z=toZ(i+1,j+1), e=cabs(sub(SN(co,z,c0),F.f(z))); const col=errColor(isFinite(e)?e:1e9);
      for(const [di,dj] of [[0,0],[1,0],[0,1],[1,1]]){const p=4*((j+dj)*L+i+di); D[p]=col[0];D[p+1]=col[1];D[p+2]=col[2];D[p+3]=255;}
    }
    oc.putImageData(img,0,0); ctx.drawImage(off,0,0,L,L);
    ctx.strokeStyle='rgba(0,0,0,.3)'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,L/2); ctx.lineTo(L,L/2); ctx.moveTo(L/2,0); ctx.lineTo(L/2,L); ctx.stroke();
    ctx.fillStyle='#333'; ctx.font='10px sans-serif'; ctx.textAlign='center';
    for(let k=-2;k<=2;k++) if(k){const p=toP([k,0]); ctx.fillText(k,p[0],L/2+12); const q=toP([0,k]); ctx.textAlign='left'; ctx.fillText(k+'i',L/2+4,q[1]+3); ctx.textAlign='center';}
    let R=Infinity; for(const a of F.sing) R=Math.min(R,cabs(sub(a,[c0,0])));
    const pc=toP([c0,0]);
    if(isFinite(R)){ctx.strokeStyle=BLUE; ctx.lineWidth=2; ctx.setLineDash([6,4]); ctx.beginPath(); ctx.arc(pc[0],pc[1],R*s,0,2*Math.PI); ctx.stroke(); ctx.setLineDash([]);
      for(const a of F.sing){const p=toP(a); ctx.strokeStyle=BLUE; ctx.lineWidth=1; ctx.setLineDash([2,3]); ctx.beginPath(); ctx.moveTo(pc[0],pc[1]); ctx.lineTo(p[0],p[1]); ctx.stroke(); ctx.setLineDash([]);}}
    for(const a of F.sing){const p=toP(a); marker(ctx,p[0],p[1],'pole','singularity');}
    ctx.fillStyle=ACC; ctx.beginPath(); ctx.arc(pc[0],pc[1],4,0,2*Math.PI); ctx.fill();
    ctx.font='11px sans-serif'; ctx.fillStyle=INK; ctx.textAlign='left'; ctx.fillText('green: |S_N − f| < 10⁻⁶  white: ≈ 1  orange: divergent',6,L-8);
    // right: graph on the real axis
    const X0=L+30, X1=W-10, Y0=20, Y1=Ht-30, xr=[-3,3], yr=key==='exp'?[-1,8]:[-1.5,2.5];
    const PX=x=>X0+(x-xr[0])/(xr[1]-xr[0])*(X1-X0), PY=y=>Y1-(y-yr[0])/(yr[1]-yr[0])*(Y1-Y0);
    ctx.fillStyle='#fff'; ctx.fillRect(L,0,W-L,Ht);
    if(isFinite(R)){ctx.fillStyle='rgba(29,78,216,.08)'; const a=Math.max(xr[0],c0-R), b=Math.min(xr[1],c0+R); ctx.fillRect(PX(a),Y0,PX(b)-PX(a),Y1-Y0);}
    ctx.strokeStyle=GRAY; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(X0,PY(0)); ctx.lineTo(X1,PY(0)); ctx.moveTo(PX(0),Y0); ctx.lineTo(PX(0),Y1); ctx.stroke();
    ctx.fillStyle='#555'; ctx.font='10px sans-serif'; ctx.textAlign='center';
    for(let x=-3;x<=3;x++) if(x) ctx.fillText(x,PX(x),PY(0)+12);
    ctx.textAlign='right'; for(let y=Math.ceil(yr[0]);y<=yr[1];y++) if(y) ctx.fillText(y,PX(0)-4,PY(y)+3);
    const plot=(g,col,wd)=>{ctx.save(); ctx.beginPath(); ctx.rect(X0,Y0,X1-X0,Y1-Y0); ctx.clip(); ctx.strokeStyle=col; ctx.lineWidth=wd; ctx.beginPath(); let pen=false;
      for(let i=0;i<=600;i++){const x=xr[0]+(xr[1]-xr[0])*i/600, y=g(x); if(!isFinite(y)||Math.abs(y)>50){pen=false;continue;} const px=PX(x),py=PY(y); if(pen) ctx.lineTo(px,py); else {ctx.moveTo(px,py); pen=true;}}
      ctx.stroke(); ctx.restore();};
    plot(x=>F.f([x,0])[0],INK,2.2);
    plot(x=>SN(co,[x,0],c0)[0],ACC2,1.8);
    ctx.fillStyle=ACC; ctx.beginPath(); ctx.arc(PX(c0),PY(F.f([c0,0])[0]),3.5,0,2*Math.PI); ctx.fill();
    ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillStyle=INK; ctx.fillText('real axis: black = f(x), orange = S_N(x)',X0,14);
    ctx.fillStyle=BLUE; ctx.fillText('light blue band = disc of convergence ∩ real axis',X0,Ht-10);
    // text
    const pts=[[c0+0.5*(isFinite(R)?R:1),0],[c0+0.9*(isFinite(R)?R:1),0],[c0+1.1*(isFinite(R)?R:1),0]];
    let txt=`f(z) = ${F.t}, expanded at c = ${c0.toFixed(2)} to degree N = ${N}. `+(isFinite(R)?`Radius of convergence R = distance to the nearest singularity = ${R.toFixed(4)}`:'Radius of convergence R = ∞ (entire, no singularities)')+'\n';
    if(isFinite(R)) txt+='Error |S_N − f| on the real axis at distance 0.5R, 0.9R, 1.1R from the centre: '+pts.map(z=>{const e=cabs(sub(SN(co,z,c0),F.f(z))); return e<1e-12?'<10⁻¹²':e.toExponential(2);}).join(', ');
    if(key==='lor') txt+='\n1/(1+x²) is smooth everywhere on the real axis, yet the disc of convergence is blocked by ±i: R = √(1+c²).';
    out.textContent=txt;
  }
  showVal(sN); showVal(sC); draw();
});
})();
