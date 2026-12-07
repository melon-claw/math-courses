// Chapter 5 demos: the sieve, Euclid's algorithm, clock arithmetic, Legendre's formula
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46';
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;}
function btn(parent,label,on){const b=document.createElement('button');b.textContent=label;b.addEventListener('click',on);parent.appendChild(b);return b;}
function show(sl){const sp=sl.input.parentNode.nextSibling; if(sp) sp.textContent=String(+sl.input.value); return sl;}

// ---------------- (1) Sieve of Eratosthenes + π(x) ----------------
GRHW.register('ch05-sieve',(root,H)=>{
  let N=120, crossedBy=[], done=[], curP=0, lastNew=[], finished=false, msg='';
  const ctl=H.el(root,'div','ctl');
  const bStep=btn(ctl,'Next step',step), bAll=btn(ctl,'Sieve all',()=>{let g=0;while(!finished&&g++<1000)step();}), bReset=btn(ctl,'Reset',()=>{reset();draw();});
  const sN=show(H.slider(root,'N =',30,400,10,N,v=>{N=v;reset();makeCanvas();draw();}));
  const out=H.el(root,'div','out');
  const holder=H.el(root,'div');
  let cv=null, cols=10, cw=0, chh=0;
  function makeCanvas(){
    holder.innerHTML='';
    cols=N<=100?10:20; const rows=Math.ceil(N/cols);
    cw=Math.floor(700/cols); chh=N<=100?30:22;
    cv=H.canvas(holder,cols*cw+4,rows*chh+4);
  }
  function reset(){crossedBy=new Array(N+1).fill(0);done=[];curP=0;lastNew=[];finished=false;msg='Not started. Press "Next step" to cross out the multiples of the smallest unprocessed number.';}
  function step(){
    if(finished) return;
    let p=curP+1; while(p<=N&&crossedBy[p]) p++;
    if(curP===0) p=2;
    if(p>N||p*p>N){
      finished=true; lastNew=[]; curP=p;
      msg=(p<=N?`The next uncrossed number is ${p}, but ${p}² = ${p*p} > ${N}, so nothing new will be crossed out. `:'')+`Done: the remaining ${countPrimes()} numbers are all prime (√${N} ≈ ${Math.sqrt(N).toFixed(2)}).`;
      draw(); return;
    }
    curP=p; done.push(p); lastNew=[];
    for(let m=p*p;m<=N;m+=p) if(!crossedBy[m]){crossedBy[m]=p;lastNew.push(m);}
    msg=`${p} is prime (not crossed out by a smaller prime). Cross out multiples of ${p} starting at ${p}² = ${p*p}: ${lastNew.length} newly crossed out.`;
    draw();
  }
  function countPrimes(){let c=0;for(let n=2;n<=N;n++) if(!crossedBy[n]) c++;return c;}
  const pal={2:'#e8e4da',3:'#cfe0f7',5:'#d3ecd8',7:'#f6e2b8',11:'#ead7f0',13:'#f7d3d3',17:'#d6eef0',19:'#eee6c9'};
  function draw(){
    const {ctx,w,h}=cv; ctx.clearRect(0,0,w,h);
    const isNew=new Set(lastNew);
    ctx.font=(chh>25?'13px':'11px')+' sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    for(let n=1;n<=N;n++){
      const r=Math.floor((n-1)/cols), c=(n-1)%cols, x=2+c*cw, y=2+r*chh;
      let fill='#fff', fc=INK;
      if(n===1){fc='#aaa';}
      else if(crossedBy[n]){ if(isNew.has(n)){fill=ACC2;fc='#fff';} else {fill=pal[crossedBy[n]]||'#eee';fc='#888';} }
      else if(done.includes(n)||finished){fill=ACC;fc='#fff';}
      else if(n<=curP){fill=ACC;fc='#fff';}
      ctx.fillStyle=fill; ctx.fillRect(x+1,y+1,cw-2,chh-2);
      ctx.strokeStyle='#d8d2c2'; ctx.strokeRect(x+1,y+1,cw-2,chh-2);
      ctx.fillStyle=fc; ctx.fillText(n,x+cw/2,y+chh/2+1);
      if(crossedBy[n]&&!isNew.has(n)){ctx.strokeStyle='#aaa';ctx.beginPath();ctx.moveTo(x+4,y+chh-4);ctx.lineTo(x+cw-4,y+4);ctx.stroke();}
    }
    out.textContent=msg+(done.length?`  Primes used so far: ${done.join(', ')}.`:'');
  }
  // plot of π(x)
  H.el(root,'div','out','Below: π(x) (brown staircase) with x/ln x (blue dashed) and Li(x) (thin green). Drag X to change the range.');
  const M=100000, comp=new Uint8Array(M+1); comp[0]=comp[1]=1;
  for(let i=2;i*i<=M;i++) if(!comp[i]) for(let j=i*i;j<=M;j+=i) comp[j]=1;
  const pre=new Int32Array(M+1); for(let i=1;i<=M;i++) pre[i]=pre[i-1]+(comp[i]?0:1);
  // cumulative integral for Li (trapezoid, step 1)
  const Li=new Float64Array(M+1); for(let t=3;t<=M;t++) Li[t]=Li[t-1]+0.5*(1/Math.log(t-1)+1/Math.log(t));
  const pc=H.canvas(root,720,300); let X=1000;
  const sX=H.slider(root,'lg X =',1.5,5,0.25,3,v=>{X=Math.round(Math.pow(10,v));plot();});
  const out2=H.el(root,'div','out');
  function plot(){
    const {ctx,w,h}=pc; ctx.clearRect(0,0,w,h);
    const L=60,R=w-20,T=15,B=h-35;
    const ymax=Math.max(Li[X],pre[X])*1.08;
    const px=x=>L+(x/X)*(R-L), py=y=>B-(y/ymax)*(B-T);
    ctx.strokeStyle='#eee'; ctx.fillStyle=INK; ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.textBaseline='middle';
    const ystep=niceStep(ymax/5);
    for(let y=0;y<=ymax;y+=ystep){ctx.beginPath();ctx.moveTo(L,py(y));ctx.lineTo(R,py(y));ctx.stroke();ctx.fillText(Math.round(y),L-6,py(y));}
    ctx.textAlign='center'; ctx.textBaseline='top';
    const xstep=niceStep(X/5);
    for(let x=0;x<=X;x+=xstep){ctx.fillText(x,px(x),B+6);}
    ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(L,T); ctx.lineTo(L,B); ctx.lineTo(R,B); ctx.stroke();
    // π(x)
    ctx.strokeStyle=ACC; ctx.lineWidth=1.8; ctx.beginPath();
    const n=Math.min(X,1400);
    for(let i=0;i<=n;i++){const x=Math.floor(X*i/n); const y=pre[x]; if(i===0)ctx.moveTo(px(x),py(y)); else ctx.lineTo(px(x),py(y));}
    ctx.stroke();
    // x/ln x
    ctx.strokeStyle=BLUE; ctx.setLineDash([6,4]); ctx.beginPath(); let st=false;
    for(let i=1;i<=400;i++){const x=X*i/400; if(x<3) continue; const y=x/Math.log(x); if(!st){ctx.moveTo(px(x),py(y));st=true;} else ctx.lineTo(px(x),py(y));}
    ctx.stroke(); ctx.setLineDash([]);
    // Li
    ctx.strokeStyle=GREEN; ctx.lineWidth=1; ctx.beginPath(); st=false;
    for(let i=1;i<=400;i++){const x=Math.floor(X*i/400); if(x<2) continue; if(!st){ctx.moveTo(px(x),py(Li[x]));st=true;} else ctx.lineTo(px(x),py(Li[x]));}
    ctx.stroke(); ctx.lineWidth=1;
    const a=X/Math.log(X);
    out2.textContent=`X = ${X}: π(X) = ${pre[X]}, X/ln X ≈ ${a.toFixed(1)}, ratio ≈ ${(pre[X]/a).toFixed(3)}; Li(X) ≈ ${Li[X].toFixed(1)}.`;
  }
  function niceStep(r){const p=Math.pow(10,Math.floor(Math.log10(r)));const m=r/p;return (m<1.5?1:m<3.5?2:m<7.5?5:10)*p;}
  reset(); makeCanvas(); draw(); sX.fire();
});

// ---------------- (2) Euclid's algorithm ----------------
GRHW.register('ch05-euclid',(root,H)=>{
  let a=66,b=24;
  const sa=H.slider(root,'a =',1,150,1,a,v=>{a=v;draw();});
  const sb=H.slider(root,'b =',1,150,1,b,v=>{b=v;draw();}); show(sa); show(sb);
  const ctl=H.el(root,'div','ctl'); H.el(ctl,'span','out','Presets: ');
  [[89,55],[105,30],[144,89],[100,37],[117,45]].forEach(([x,y])=>btn(ctl,`(${x}, ${y})`,()=>{a=x;b=y;sa.input.value=x;sb.input.value=y;sa.fire();sb.fire();}));
  const wrap=H.el(root,'div'); wrap.style.display='flex'; wrap.style.flexWrap='wrap'; wrap.style.gap='12px'; wrap.style.alignItems='flex-start';
  const left=H.el(wrap,'div'); left.style.flex='1 1 380px'; left.style.minWidth='260px';
  const cv=H.canvas(left,420,300);
  const right=H.el(wrap,'div'); right.style.flex='1 1 260px';
  const tbl=H.el(right,'table'); tbl.style.borderCollapse='collapse'; tbl.style.fontFamily='sans-serif'; tbl.style.fontSize='13px';
  const out=H.el(root,'div','out');
  const cols=['#f3d9c6','#cfe0f7','#d3ecd8','#f6e2b8','#ead7f0','#f7d3d3','#d6eef0','#eee6c9'];
  function draw(){
    // extended Euclid table
    const rows=[{r:a,q:null,x:1,y:0},{r:b,q:null,x:0,y:1}];
    while(rows[rows.length-1].r!==0){
      const P=rows[rows.length-2], C=rows[rows.length-1]; const q=Math.floor(P.r/C.r); C.q=q;
      rows.push({r:P.r-q*C.r,q:null,x:P.x-q*C.x,y:P.y-q*C.y});
    }
    const g=rows[rows.length-2];
    let html='<tr>'+['i','r<sub>i</sub>','q<sub>i</sub>','x<sub>i</sub>','y<sub>i</sub>'].map(t=>`<th style="border-bottom:1px solid #999;padding:2px 8px">${t}</th>`).join('')+'</tr>';
    rows.forEach((R,i)=>{const hl=(i===rows.length-2)?'background:#fbe9dc;font-weight:bold':'';
      html+=`<tr style="${hl}">`+[i,R.r,R.q===null?'':R.q,R.x,R.y].map(t=>`<td style="padding:2px 8px;text-align:right">${t}</td>`).join('')+'</tr>';});
    tbl.innerHTML=html;
    const divs=rows.length-2;
    // the bound is stated for a ≥ b: if a < b the first quotient is 0 and only swaps, not counted
    const swap=a<b?1:0, m=Math.min(a,b), eff=divs-swap;
    const bound=m>=2?`bound 2⌈log₂ ${m}⌉ = ${2*Math.ceil(Math.log2(m))}`:'exactly 1 when b = 1';
    out.innerHTML=`gcd(${a}, ${b}) = <b>${g.r}</b>, using ${divs} divisions${swap?` (a &lt; b: the first quotient 0 only swaps the numbers; ${eff} effective divisions)`:''}; ${bound}. Bézout: ${a}·(${g.x}) + ${b}·(${g.y}) = ${a*g.x+b*g.y}.`;
    // geometric picture
    const {ctx,w,h}=cv; ctx.clearRect(0,0,w,h);
    const W=Math.max(a,b), Hh=Math.min(a,b); const s=Math.min((w-10)/W,(h-10)/Hh);
    const ox=(w-W*s)/2, oy=(h-Hh*s)/2;
    let x=0,y=0,rw=W,rh=Hh,stepIdx=-1,lastSide=-1;
    ctx.font='11px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    let guard=0;
    while(rw>0&&rh>0&&guard++<400){
      let side;
      if(rw>=rh){side=rh; if(side!==lastSide){stepIdx++;lastSide=side;}
        paint(x,y,side); x+=side; rw-=side;}
      else{side=rw; if(side!==lastSide){stepIdx++;lastSide=side;}
        paint(x,y,side); y+=side; rh-=side;}
    }
    function paint(x0,y0,sd){
      ctx.fillStyle=cols[stepIdx%cols.length]; ctx.fillRect(ox+x0*s,oy+y0*s,sd*s,sd*s);
      ctx.strokeStyle=INK; ctx.lineWidth=0.8; ctx.strokeRect(ox+x0*s,oy+y0*s,sd*s,sd*s);
      if(sd*s>22){ctx.fillStyle=INK; ctx.fillText(sd,ox+(x0+sd/2)*s,oy+(y0+sd/2)*s);}
    }
    ctx.lineWidth=2; ctx.strokeStyle=ACC; ctx.strokeRect(ox,oy,W*s,Hh*s); ctx.lineWidth=1;
  }
  draw();
});

// ---------------- (3) Clock arithmetic ----------------
GRHW.register('ch05-clock',(root,H)=>{
  let n=12,a=5,mode='mul';
  const ctl=H.el(root,'div','ctl');
  const bAdd=btn(ctl,'Addition: k ↦ k + a',()=>{mode='add';draw();}), bMul=btn(ctl,'Multiplication: k ↦ a·k',()=>{mode='mul';draw();});
  const sn=H.slider(root,'n =',2,24,1,n,v=>{n=v;sa.input.max=n-1;if(a>n-1){a=n-1;sa.input.value=a;}sa.fire();});
  const sa=H.slider(root,'a =',0,23,1,a,v=>{a=Math.min(v,n-1);draw();});
  sa.input.max=n-1; show(sn); show(sa);
  const cv=H.canvas(root,720,360);
  const out=H.el(root,'div','out');
  function inv(a,n){for(let x=0;x<n;x++) if((a*x)%n===1%n) return x; return -1;}
  function draw(){
    bAdd.style.fontWeight=mode==='add'?'bold':''; bMul.style.fontWeight=mode==='mul'?'bold':'';
    const {ctx,w,h}=cv; ctx.clearRect(0,0,w,h);
    const cx=200,cy=180,r=145;
    const P=k=>[cx+r*Math.sin(2*Math.PI*k/n), cy-r*Math.cos(2*Math.PI*k/n)];
    const f=k=>mode==='add'?(k+a)%n:(a*k)%n;
    const hit=new Set(); for(let k=0;k<n;k++) hit.add(f(k));
    ctx.strokeStyle='#d8d2c2'; ctx.beginPath(); ctx.arc(cx,cy,r,0,2*Math.PI); ctx.stroke();
    for(let k=0;k<n;k++){
      const t=f(k); if(t===k) continue;
      const [x1,y1]=P(k),[x2,y2]=P(t); const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy),ux=dx/L,uy=dy/L;
      const sx=x1+ux*13, sy=y1+uy*13, ex=x2-ux*15, ey=y2-uy*15;
      ctx.strokeStyle=BLUE; ctx.globalAlpha=0.75; ctx.lineWidth=1.3; ctx.beginPath(); ctx.moveTo(sx,sy); ctx.lineTo(ex,ey); ctx.stroke();
      const ang=Math.atan2(ey-sy,ex-sx); ctx.fillStyle=BLUE; ctx.beginPath(); ctx.moveTo(ex,ey);
      ctx.lineTo(ex-8*Math.cos(ang-0.4),ey-8*Math.sin(ang-0.4)); ctx.lineTo(ex-8*Math.cos(ang+0.4),ey-8*Math.sin(ang+0.4)); ctx.fill();
      ctx.globalAlpha=1;
    }
    ctx.font='12px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
    for(let k=0;k<n;k++){
      const [x,y]=P(k); const on=hit.has(k);
      ctx.fillStyle=on?ACC:'#fff'; ctx.strokeStyle=ACC; ctx.lineWidth=1.5;
      ctx.beginPath(); ctx.arc(x,y,12,0,2*Math.PI); ctx.fill(); ctx.stroke();
      ctx.fillStyle=on?'#fff':ACC; ctx.fillText(k,x,y+1);
    }
    // explanation on the right
    const g=gcd(a,n); const lines=[];
    lines.push([`n = ${n}, a = ${a}, gcd(a, n) = ${g}`,INK]);
    if(mode==='add'){
      lines.push([`Each k goes to k + ${a} (mod ${n}): the clock face rotates by ${a}.`,INK]);
      lines.push([`Addition is always a bijection; its inverse is "subtract ${a}".`,GREEN]);
      lines.push([`Adding ${a} repeatedly from 0 reaches ${n/g} points:`,INK]);
      const orb=[]; let k=0; do{orb.push(k);k=(k+a)%n;}while(k!==0&&orb.length<n); lines.push([orb.join(' → ')+' → 0',BLUE]);
      lines.push([g===1?`gcd = 1: one lap visits all ${n} points.`:`gcd = ${g}: only multiples of ${g} are reached.`,g===1?GREEN:ACC2]);
    } else {
      lines.push([`The image (dark points) has ${hit.size} elements: the multiples of the gcd.`,INK]);
      if(g===1){
        const iv=inv(a,n);
        lines.push(['gcd = 1: multiplication permutes the clock face,',GREEN]);
        lines.push([`1 is hit: ${a} · ${iv} ≡ 1 (mod ${n}),`,GREEN]);
        lines.push([`so ${a}⁻¹ ≡ ${iv} (mod ${n}).`,GREEN]);
      } else {
        lines.push([`gcd = ${g} > 1: a·k is always a multiple of ${g},`,ACC2]);
        lines.push(['1 is never reached, so a has no inverse mod n.',ACC2]);
        lines.push([`${a}x ≡ b is solvable only when ${g} | b.`,ACC2]);
      }
      const units=[]; for(let k=1;k<n;k++) if(gcd(k,n)===1) units.push(k);
      lines.push([`Invertible a (coprime to ${n}): φ(${n}) = ${units.length} of them:`,INK]);
      lines.push([units.join(', ')||'(none)',BLUE]);
    }
    ctx.textAlign='left'; ctx.font='14px sans-serif';
    lines.forEach(([t,c],i)=>{ctx.fillStyle=c; wrapText(ctx,t,390,40+i*36,320);});
    out.textContent=mode==='add'?'Addition: arrows k → k + a.':'Multiplication: arrows k → a·k mod n; fixed points (such as 0) get no arrow.';
  }
  function wrapText(ctx,t,x,y,maxW){
    let line=''; let yy=y;
    for(const ch of t){ if(ctx.measureText(line+ch).width>maxW){ctx.fillText(line,x,yy);line=ch;yy+=17;} else line+=ch; }
    ctx.fillText(line,x,yy);
  }
  draw();
});

// ---------------- (4) Legendre's formula ----------------
GRHW.register('ch05-legendre',(root,H)=>{
  let n=30,p=2;
  const ctl=H.el(root,'div','ctl'); H.el(ctl,'span','out','p = ');
  const pb={}; [2,3,5,7].forEach(q=>{pb[q]=btn(ctl,String(q),()=>{p=q;draw();});});
  show(H.slider(root,'n =',1,80,1,n,v=>{n=v;draw();}));
  const cv=H.canvas(root,720,300);
  const out=H.el(root,'div','out');
  const lay=['#f3d9c6','#cfe0f7','#d3ecd8','#f6e2b8','#ead7f0','#f7d3d3','#d6eef0'];
  const layS=['#c2620c','#1d4ed8','#2f8f46','#b08a1a','#8a4fa0','#b04040','#2a8a95'];
  function vp(m,p){let k=0;while(m%p===0){m/=p;k++;}return k;}
  function draw(){
    Object.keys(pb).forEach(q=>{pb[q].style.fontWeight=(+q===p)?'bold':'';pb[q].style.background=(+q===p)?'#f0ebdd':'';});
    const {ctx,w,h}=cv; ctx.clearRect(0,0,w,h);
    let maxK=0; for(let m=1;m<=n;m++) maxK=Math.max(maxK,vp(m,p));
    const L=20,R=w-190,B=h-30,T=15;
    const cw=(R-L)/n; const ch=Math.min(32,(B-T)/Math.max(maxK,1));
    ctx.font='11px sans-serif'; ctx.textAlign='center'; ctx.textBaseline='top';
    let total=0;
    for(let m=1;m<=n;m++){
      const x=L+(m-1)*cw; const v=vp(m,p); total+=v;
      for(let k=1;k<=v;k++){
        const y=B-k*ch;
        ctx.fillStyle=lay[(k-1)%lay.length]; ctx.fillRect(x+1,y+1,cw-2,ch-2);
        ctx.strokeStyle=layS[(k-1)%layS.length]; ctx.lineWidth=1; ctx.strokeRect(x+1,y+1,cw-2,ch-2);
      }
      const stp = p*Math.ceil(18/(cw*p)); const show = cw>=16 || m%stp===0;
      if(show){ctx.fillStyle=m%p===0?INK:'#999'; ctx.fillText(m,x+cw/2,B+5);}
    }
    ctx.strokeStyle=INK; ctx.beginPath(); ctx.moveTo(L,B); ctx.lineTo(R,B); ctx.stroke();
    // layer counts
    ctx.textAlign='left'; ctx.textBaseline='middle'; ctx.font='13px sans-serif';
    const parts=[]; let pk=p,k=1,sum=0;
    while(pk<=n){
      const c=Math.floor(n/pk); sum+=c; parts.push(c);
      const y=B-(k-0.5)*ch;
      ctx.fillStyle=layS[(k-1)%layS.length];
      ctx.fillText(`layer ${k}: ⌊${n}/${pk}⌋ = ${c}`,R+12,y);
      k++; pk*=p;
    }
    if(parts.length===0){ctx.fillStyle='#888';ctx.fillText(`${p} > ${n}: no blocks`,R+12,B-15);}
    out.textContent=`v_${p}(${n}!) = ${parts.length?parts.join(' + '):'0'} = ${sum}  (adding column by column, Σ v_${p}(m) = ${total}: the two counts agree). The blocks in layer k sit exactly on the multiples of ${p} to the k-th power.`;
  }
  draw();
});
})();
