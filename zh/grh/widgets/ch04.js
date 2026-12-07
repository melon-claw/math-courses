// 第 4 章交互演示：复数乘法、单位根求和、n^{-s} 部分和螺旋、x^ρ 的大小
(function(){
const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa0a6';

// ---------- 小工具 ----------
function cmul(a,b){return [a[0]*b[0]-a[1]*b[1], a[0]*b[1]+a[1]*b[0]];}
function cabs(a){return Math.hypot(a[0],a[1]);}
function fmt(x,d){d=d==null?3:d; const v=Math.abs(x)<0.5*Math.pow(10,-d)?0:x; return v.toFixed(d);}
function cfmt(z,d){const re=fmt(z[0],d), im=fmt(Math.abs(z[1]),d); return re+(z[1]<0&&+im!==0?' − ':' + ')+im+'i';}
function arrow(ctx,x1,y1,x2,y2,col,w){
  ctx.strokeStyle=col; ctx.fillStyle=col; ctx.lineWidth=w||2;
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
  const a=Math.atan2(y2-y1,x2-x1), L=Math.min(9, Math.hypot(x2-x1,y2-y1)*0.5);
  if(L<2) return;
  ctx.beginPath(); ctx.moveTo(x2,y2);
  ctx.lineTo(x2-L*Math.cos(a-0.4),y2-L*Math.sin(a-0.4));
  ctx.lineTo(x2-L*Math.cos(a+0.4),y2-L*Math.sin(a+0.4)); ctx.closePath(); ctx.fill();
}
function logicalXY(c,W,H,e){const r=c.getBoundingClientRect(); return [(e.clientX-r.left)*W/r.width,(e.clientY-r.top)*H/r.height];}
function degNorm(d){while(d>180)d-=360; while(d<=-180)d+=360; return d;}

// ---------- 1. 复数乘法 ----------
GRHW.register('ch04-mult',(root,H)=>{
  const W=720,Ht=430,{c,ctx}=H.canvas(root,W,Ht); c.style.touchAction='none'; c.style.cursor='pointer';
  const ox=330, oy=250, u=62;
  let z=[Math.sqrt(3),1], w=[1,1], drag=null;
  const info=H.el(root,'div','out'); info.style.lineHeight='1.7';
  const hint=H.el(root,'div',null,'拖动蓝点 z 与绿点 w（也可以点按后拖动）。橙色弧表示辐角。'); hint.style.fontSize='.85em'; hint.style.color='#666';
  const P=q=>[ox+q[0]*u, oy-q[1]*u];
  function angArc(q,r,col){
    const a=Math.atan2(q[1],q[0]); ctx.strokeStyle=col; ctx.lineWidth=2.5; ctx.beginPath();
    ctx.arc(ox,oy,r,0,-a,a>0); ctx.stroke();
  }
  function draw(){
    ctx.clearRect(0,0,W,Ht);
    // grid
    ctx.strokeStyle='#eee'; ctx.lineWidth=1;
    for(let k=-6;k<=7;k++){ctx.beginPath();ctx.moveTo(ox+k*u,0);ctx.lineTo(ox+k*u,Ht);ctx.stroke();}
    for(let k=-3;k<=4;k++){ctx.beginPath();ctx.moveTo(0,oy-k*u);ctx.lineTo(W,oy-k*u);ctx.stroke();}
    ctx.strokeStyle=GRAY; ctx.beginPath(); ctx.moveTo(0,oy); ctx.lineTo(W,oy); ctx.moveTo(ox,0); ctx.lineTo(ox,Ht); ctx.stroke();
    ctx.fillStyle='#777'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    for(let k=-5;k<=6;k++) if(k) ctx.fillText(k,ox+k*u,oy+14);
    ctx.textAlign='right'; for(let k=-3;k<=3;k++) if(k) ctx.fillText(k+'i',ox-5,oy-k*u+4);
    // unit circle
    ctx.strokeStyle='#ccc'; ctx.setLineDash([4,4]); ctx.beginPath(); ctx.arc(ox,oy,u,0,2*Math.PI); ctx.stroke(); ctx.setLineDash([]);
    const zw=cmul(z,w);
    angArc(z,26,BLUE); angArc(w,36,GREEN); angArc(zw,48,ACC2);
    const items=[[z,BLUE,'z'],[w,GREEN,'w'],[zw,ACC,'zw']];
    for(const [q,col,lab] of items){
      const [x,y]=P(q); arrow(ctx,ox,oy,x,y,col,lab==='zw'?3:2.2);
      ctx.beginPath(); ctx.arc(x,y,lab==='zw'?5:8,0,2*Math.PI); ctx.fillStyle=col; ctx.globalAlpha=lab==='zw'?1:0.85; ctx.fill(); ctx.globalAlpha=1;
      ctx.font='bold 15px sans-serif'; ctx.textAlign='left'; ctx.fillStyle=col;
      ctx.fillText(lab, Math.min(W-30,Math.max(4,x+10)), Math.min(Ht-6,Math.max(14,y-10)));
    }
    if(Math.abs(zw[0])*u>W||Math.abs(zw[1])*u>Ht){ctx.fillStyle=ACC;ctx.font='12px sans-serif';ctx.textAlign='left';ctx.fillText('zw 超出画面，把 z 或 w 拖近原点',8,18);}
    const az=Math.atan2(z[1],z[0])*180/Math.PI, aw=Math.atan2(w[1],w[0])*180/Math.PI, azw=Math.atan2(zw[1],zw[0])*180/Math.PI;
    info.innerHTML=
      `<span style="color:${BLUE}">z = ${cfmt(z,2)}</span>：|z| = ${fmt(cabs(z),3)}，arg z = ${fmt(az,1)}°<br>`+
      `<span style="color:${GREEN}">w = ${cfmt(w,2)}</span>：|w| = ${fmt(cabs(w),3)}，arg w = ${fmt(aw,1)}°<br>`+
      `<span style="color:${ACC}">zw = ${cfmt(zw,3)}</span>：|zw| = ${fmt(cabs(zw),3)} = ${fmt(cabs(z),3)} × ${fmt(cabs(w),3)}；`+
      `arg zw = ${fmt(azw,1)}°，而 arg z + arg w = ${fmt(az+aw,1)}°`+(Math.abs(az+aw-azw)>0.05?`（相差 360°，是同一个方向）`:'');
  }
  c.addEventListener('pointerdown',e=>{
    const [x,y]=logicalXY(c,W,Ht,e); let best=null,bd=30;
    for(const [k,q] of [['z',z],['w',w]]){const [px,py]=P(q); const d=Math.hypot(px-x,py-y); if(d<bd){bd=d;best=k;}}
    if(!best){ // 点空白处：移动较近的那个
      const dz=Math.hypot(P(z)[0]-x,P(z)[1]-y), dw=Math.hypot(P(w)[0]-x,P(w)[1]-y); best=dz<dw?'z':'w';
    }
    drag=best; c.setPointerCapture(e.pointerId); move(e);
  });
  function move(e){ if(!drag) return; const [x,y]=logicalXY(c,W,Ht,e);
    let q=[(x-ox)/u,(oy-y)/u]; q=[Math.max(-5,Math.min(6,q[0])),Math.max(-3.5,Math.min(3.5,q[1]))];
    q=[Math.round(q[0]*20)/20, Math.round(q[1]*20)/20];
    if(drag==='z') z=q; else w=q; draw(); }
  c.addEventListener('pointermove',move);
  c.addEventListener('pointerup',()=>{drag=null;});
  c.addEventListener('pointercancel',()=>{drag=null;});
  draw();
});

// ---------- 2. 单位根求和 ----------
function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
GRHW.register('ch04-roots',(root,H)=>{
  const W=720,Ht=360,{c,ctx}=H.canvas(root,W,Ht);
  let n=6,j=1;
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  const sn=H.slider(root,'n（单位根的次数）',1,24,1,n,v=>{n=v;draw();});
  const sj=H.slider(root,'j（指数，看 ζʲᵏ 的和）',0,24,1,j,v=>{j=v;draw();});
  function draw(){
    ctx.clearRect(0,0,W,Ht);
    const cx=175,cy=180,R=130;
    ctx.strokeStyle='#ddd'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(cx-160,cy); ctx.lineTo(cx+160,cy); ctx.moveTo(cx,cy-165); ctx.lineTo(cx,cy+165); ctx.stroke();
    ctx.strokeStyle='#bbb'; ctx.beginPath(); ctx.arc(cx,cy,R,0,2*Math.PI); ctx.stroke();
    // polygon
    ctx.strokeStyle=BLUE; ctx.globalAlpha=0.35; ctx.beginPath();
    for(let k=0;k<=n;k++){const a=2*Math.PI*k/n; const x=cx+R*Math.cos(a), y=cy-R*Math.sin(a); k?ctx.lineTo(x,y):ctx.moveTo(x,y);} ctx.stroke(); ctx.globalAlpha=1;
    // visited set by zeta^{jk}
    const visited=new Set(); for(let k=0;k<n;k++) visited.add(((j*k)%n+n)%n);
    for(let k=0;k<n;k++){
      const a=2*Math.PI*k/n, x=cx+R*Math.cos(a), y=cy-R*Math.sin(a);
      const prim=gcd(k,n)===1 && n>0;
      ctx.beginPath(); ctx.arc(x,y,visited.has(k)?6:4,0,2*Math.PI);
      ctx.fillStyle=prim?ACC2:BLUE; ctx.fill();
      if(visited.has(k)){ctx.strokeStyle=INK; ctx.lineWidth=1.5; ctx.stroke();}
      if(n<=12){ctx.fillStyle='#555'; ctx.font='11px sans-serif'; ctx.textAlign='center';
        ctx.fillText(k===0?'1':'ζ'+(k>1?toSup(k):''), cx+(R+17)*Math.cos(a), cy-(R+17)*Math.sin(a)+4);}
    }
    // zeta^j arrow
    const aj=2*Math.PI*j/n; arrow(ctx,cx,cy,cx+R*Math.cos(aj),cy-R*Math.sin(aj),ACC,2.5);
    ctx.fillStyle=ACC; ctx.font='bold 13px sans-serif'; ctx.textAlign='left'; ctx.fillText('ζʲ',cx+R*0.55*Math.cos(aj)+6,cy-R*0.55*Math.sin(aj)-4);
    ctx.font='11px sans-serif'; ctx.fillStyle='#555'; ctx.textAlign='left';
    ctx.fillText('橙点：本原单位根；加黑圈：ζʲᵏ 经过的点',8,Ht-8);
    // chain
    const pts=[[0,0]]; let sx=0,sy=0;
    for(let k=0;k<n;k++){const a=2*Math.PI*j*k/n; sx+=Math.cos(a); sy+=Math.sin(a); pts.push([sx,sy]);}
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity; for(const p of pts){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
    const bx=380,by=30,bw=320,bh=290;
    const sc=Math.min(bw/Math.max(x1-x0,1e-9), bh/Math.max(y1-y0,1e-9), 70);
    const mx=bx+bw/2-(x0+x1)/2*sc, my=by+bh/2+(y0+y1)/2*sc;
    ctx.strokeStyle='#eee'; ctx.strokeRect(bx-10,by-15,bw+20,bh+30);
    ctx.fillStyle='#555'; ctx.font='12px sans-serif'; ctx.textAlign='left'; ctx.fillText('首尾相接：1 + ζʲ + ζ²ʲ + … + ζ⁽ⁿ⁻¹⁾ʲ',bx-4,by-2);
    for(let k=0;k<n;k++){const a=pts[k],b=pts[k+1];
      const t=n>1?k/(n-1):0; const col=`rgb(${Math.round(138+(194-138)*t)},${Math.round(59+(98-59)*t)},${Math.round(18-6*t)})`;
      arrow(ctx,mx+a[0]*sc,my-a[1]*sc,mx+b[0]*sc,my-b[1]*sc,col,2);}
    ctx.beginPath(); ctx.arc(mx,my,4,0,2*Math.PI); ctx.fillStyle=INK; ctx.fill();
    ctx.fillStyle=INK; ctx.fillText('起点 0',mx+6,my+14);
    const S=[sx,sy]; const div=(j%n===0);
    out.innerHTML=`n = ${n}，ζ = e<sup>2πi/${n}</sup>，j = ${j}：ζʲ = e<sup>2πi·${j}/${n}</sup>。`+
      `和 Σ<sub>k=0</sub><sup>${n-1}</sup> ζ<sup>${j}k</sup> = <b>${cfmt(S,3)}</b>　`+
      (div?`（n | j：每一步都是 1，排成直线，和 = n = ${n}）`:`（n ∤ j：折线是闭合的${(()=>{const m=n/gcd(j,n);const r=gcd(j,n);return m+' 边形'+(r>1?'，走了 '+r+' 遍':'');})()}，和 = 0）`)+
      `<br>本原 ${n} 次单位根共 ${(()=>{let s=0;for(let k=0;k<n;k++)if(gcd(k,n)===1)s++;return s;})()} 个（与 ${n} 互素的 k）。`;
  }
  function toSup(k){const m='⁰¹²³⁴⁵⁶⁷⁸⁹';return String(k).split('').map(d=>m[+d]).join('');}
  draw();
});

// ---------- 3. n^{-s} 部分和螺旋 ----------
function npow(n,s){ // n^{-s}, s=[sigma,t]
  const ln=Math.log(n), m=Math.exp(-s[0]*ln), a=-s[1]*ln; return [m*Math.cos(a), m*Math.sin(a)];
}
function cdiv(a,b){const d=b[0]*b[0]+b[1]*b[1]; return [(a[0]*b[0]+a[1]*b[1])/d,(a[1]*b[0]-a[0]*b[1])/d];}
function cpowReal(M,s){ // M^{s} for real M>0, complex s
  const ln=Math.log(M), m=Math.exp(s[0]*ln), a=s[1]*ln; return [m*Math.cos(a), m*Math.sin(a)];}
function zetaEM(s){ // Euler–Maclaurin, valid for sigma>0, s!=1, |t| up to ~50
  const M=80; let S=[0,0]; for(let n=1;n<M;n++){const p=npow(n,s); S[0]+=p[0]; S[1]+=p[1];}
  const Ms=npow(M,s); // M^{-s}
  const one_s=[1-s[0],-s[1]];
  const t1=cdiv(cmul(Ms,[M,0]),[s[0]-1,s[1]]); // M^{1-s}/(s-1)
  S[0]+=t1[0]+Ms[0]/2; S[1]+=t1[1]+Ms[1]/2;
  // B2/2! * s * M^{-s-1}, B4/4! * s(s+1)(s+2) M^{-s-3}, B6/6! * s..(s+4) M^{-s-5}
  const B=[1/6,-1/30,1/42,-1/30]; let poch=[s[0],s[1]], fac=2, Mp=1/M; let k=0;
  for(let r=1;r<=4;r++){
    const coef=B[r-1]/fac; const term=cmul(poch,Ms); S[0]+=coef*term[0]*Mp; S[1]+=coef*term[1]*Mp;
    poch=cmul(cmul(poch,[s[0]+2*r-1,s[1]]),[s[0]+2*r,s[1]]); fac*=(2*r+1)*(2*r+2); Mp/=M*M;
  }
  void one_s; void k;
  return S;
}
GRHW.register('ch04-spiral',(root,H)=>{
  const W=720,Ht=420,{c,ctx}=H.canvas(root,W,Ht);
  let sig=1.3,t=8,N=200,zoom=false;
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  const s1=H.slider(root,'σ = Re s',0.2,2.5,0.05,sig,v=>{sig=v;draw();});
  const s2=H.slider(root,'t = Im s',0,40,0.001,t,v=>{t=v;draw();});
  const s3=H.slider(root,'N（项数）',1,1500,1,N,v=>{N=v;draw();});
  const zl=H.el(root,'label','ctl'); const zc=document.createElement('input'); zc.type='checkbox'; zl.appendChild(zc); zl.appendChild(document.createTextNode(' 放大：画面只框住从 S₁ = 1 开始的部分（看清尾部）')); zc.onchange=()=>{zoom=zc.checked; draw();}; zl.style.display='block';
  const pre=H.el(root,'div','ctl'); pre.style.fontSize='.85em';
  for(const [lab,a,b] of [['σ=1.3, t=8',1.3,8],['σ=2, t=20',2,20],['第一个零点附近 ½+14.135i',0.5,14.135],['σ=0.5, t=10（不是零点）',0.5,10],['σ=1, t=5',1,5]]){
    const bt=document.createElement('button'); bt.textContent=lab; bt.style.marginRight='6px';
    bt.onclick=()=>{s1.set(a); s2.set(b);}; pre.appendChild(bt);
  }
  function draw(){
    const s=[sig,t]; const pts=[[0,0]]; let S=[0,0];
    for(let n=1;n<=N;n++){const p=npow(n,s); S=[S[0]+p[0],S[1]+p[1]]; pts.push(S);}
    const nearPole=Math.hypot(sig-1,t)<0.15; const Z=nearPole?null:zetaEM(s);
    let x0=Infinity,x1=-Infinity,y0=Infinity,y1=-Infinity;
    const all=(zoom?pts.slice(1):pts).concat(Z?[Z]:[]);
    for(const p of all){x0=Math.min(x0,p[0]);x1=Math.max(x1,p[0]);y0=Math.min(y0,p[1]);y1=Math.max(y1,p[1]);}
    const pad=0.08*Math.max(x1-x0,y1-y0,0.5); x0-=pad;x1+=pad;y0-=pad;y1+=pad;
    const sc=Math.min((W-40)/(x1-x0),(Ht-40)/(y1-y0));
    const mx=W/2-(x0+x1)/2*sc, my=Ht/2+(y0+y1)/2*sc;
    const T=p=>[mx+p[0]*sc,my-p[1]*sc];
    ctx.clearRect(0,0,W,Ht);
    ctx.strokeStyle='#ddd'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(0,my); ctx.lineTo(W,my); ctx.moveTo(mx,0); ctx.lineTo(mx,Ht); ctx.stroke();
    // unit tick
    ctx.fillStyle='#888'; ctx.font='11px sans-serif'; ctx.textAlign='center';
    const [u1x,u1y]=T([1,0]); if(u1x>0&&u1x<W){ctx.fillRect(u1x-0.5,my-4,1,8); ctx.fillText('1',u1x,my+15);}
    // path with color fading
    ctx.lineWidth=1.4;
    for(let k=0;k<pts.length-1;k++){
      const fr=k/Math.max(1,pts.length-2);
      ctx.strokeStyle=`rgba(29,78,216,${0.35+0.65*(1-fr)})`;
      const a=T(pts[k]),b=T(pts[k+1]); ctx.beginPath(); ctx.moveTo(a[0],a[1]); ctx.lineTo(b[0],b[1]); ctx.stroke();
    }
    for(let k=1;k<Math.min(pts.length,6);k++){const a=T(pts[k]); ctx.beginPath(); ctx.arc(a[0],a[1],3,0,2*Math.PI); ctx.fillStyle=BLUE; ctx.fill();}
    const o=T([0,0]); ctx.beginPath(); ctx.arc(o[0],o[1],3.5,0,2*Math.PI); ctx.fillStyle=INK; ctx.fill(); ctx.fillText('0',o[0]-8,o[1]+14);
    const e=T(S); ctx.beginPath(); ctx.arc(e[0],e[1],4.5,0,2*Math.PI); ctx.fillStyle=GREEN; ctx.fill();
    ctx.textAlign='left'; ctx.fillStyle=GREEN; ctx.font='12px sans-serif'; ctx.fillText('终点 S'+String(N).split('').map(d=>'₀₁₂₃₄₅₆₇₈₉'[+d]).join(''),e[0]+7,e[1]+14);
    if(Z){const z=T(Z); ctx.strokeStyle=ACC2; ctx.lineWidth=2.2; ctx.beginPath(); ctx.arc(z[0],z[1],6,0,2*Math.PI); ctx.stroke();
      ctx.fillStyle=ACC; ctx.font='bold 12px sans-serif'; ctx.fillText('ζ(s)',z[0]+8,z[1]-8);}
    const last=Math.pow(N,-sig);
    let msg=`s = ${fmt(sig,2)} + ${fmt(t,2)}i。部分和 S<sub>${N}</sub> = ${cfmt(S,4)}；最后一步的长度 |${N}<sup>−s</sup>| = ${N}<sup>−${fmt(sig,2)}</sup> ≈ ${last.toPrecision(3)}。<br>`;
    if(Z) msg+=`<span style="color:${ACC}">ζ(s) ≈ ${cfmt(Z,4)}</span>`+(sig>1+1e-9?`：σ > 1，级数绝对收敛，S<sub>N</sub> → ζ(s)，|S<sub>N</sub> − ζ(s)| ≈ ${cabs([S[0]-Z[0],S[1]-Z[1]]).toPrecision(2)}。`
      : `（由解析延拓得到，用 Euler–Maclaurin 公式计算）：σ ≤ 1，级数发散。`+
        (t<0.05 ? `t ≈ 0 时各项几乎都是正实数，S<sub>N</sub> 沿实轴跑向无穷远，离 ζ(s) 约 N<sup>1−σ</sup>/|1−s| ≈ ${(Math.pow(N,1-sig)/Math.hypot(1-sig,t)).toPrecision(3)}。`
        : sig<1-1e-9 ? `S<sub>N</sub> 绕 ζ(s) 打转，半径约 N<sup>1−σ</sup>/|1−s| ≈ ${(Math.pow(N,1-sig)/Math.hypot(1-sig,t)).toPrecision(3)}，越转越大。`
        : `σ = 1：项的模 1/n 趋于 0，但 S<sub>N</sub> 绕 ζ(s) 转半径约 1/|t| ≈ ${(1/t).toPrecision(3)} 的圈，不收敛也不扩大。`));
    else msg+=`s 太靠近极点 s = 1，不画 ζ(s)。`;
    out.innerHTML=msg;
  }
  draw();
});

// ---------- 4. x^ρ 的大小 ----------
GRHW.register('ch04-xrho',(root,H)=>{
  const W=720,Ht=340,{c,ctx}=H.canvas(root,W,Ht);
  let beta=0.5,gam=14.13,lx=3;
  const out=H.el(root,'div','out'); out.style.lineHeight='1.7';
  H.slider(root,'β = Re ρ',0,1,0.01,beta,v=>{beta=v;draw();});
  H.slider(root,'γ = Im ρ',0,40,0.01,gam,v=>{gam=v;draw();});
  H.slider(root,'log₁₀ X（横轴范围 1 ≤ x ≤ X）',2,6,0.1,lx,v=>{lx=v;draw();});
  function draw(){
    const X=Math.pow(10,lx); const L=50,R=W-20,Tp=20,B=Ht-30, mid=(Tp+B)/2;
    const Y=Math.pow(X,Math.max(beta,0.75))*1.1; // 纵轴范围固定到 X^0.75（β 更大时随之放大），便于比较不同 β
    const px=x=>L+(x-1)/(X-1)*(R-L), py=y=>mid-y/Y*(B-Tp)/2;
    ctx.clearRect(0,0,W,Ht);
    ctx.strokeStyle='#ccc'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(L,mid); ctx.lineTo(R,mid); ctx.moveTo(L,Tp); ctx.lineTo(L,B); ctx.stroke();
    ctx.fillStyle='#666'; ctx.font='11px sans-serif'; ctx.textAlign='right';
    const yl=Y>=100?String(Math.round(Y)):Y.toPrecision(2); ctx.fillText(yl,L-4,Tp+8); ctx.fillText('0',L-4,mid+4); ctx.fillText('−'+yl,L-4,B);
    ctx.textAlign='center'; ctx.fillText('1',L,B+14); ctx.fillText(X>=1e4?'10^'+fmt(lx,1):Math.round(X),R,B+14); ctx.fillText('x',(L+R)/2,B+14);
    const curve=(f,col,w,dash)=>{ctx.strokeStyle=col; ctx.lineWidth=w; ctx.setLineDash(dash||[]); ctx.beginPath();
      const K=1400; for(let i=0;i<=K;i++){const x=1+(X-1)*i/K; const y=f(x); const Y1=Math.max(Tp-5,Math.min(B+5,py(y))); i?ctx.lineTo(px(x),Y1):ctx.moveTo(px(x),Y1);} ctx.stroke(); ctx.setLineDash([]);};
    curve(x=>Math.sqrt(x),BLUE,1.2,[5,4]); curve(x=>-Math.sqrt(x),BLUE,1.2,[5,4]);
    curve(x=>Math.pow(x,beta),ACC2,1.6); curve(x=>-Math.pow(x,beta),ACC2,1.6);
    // oscillation: sample densely in log scale near small x too
    ctx.strokeStyle=ACC; ctx.lineWidth=1.3; ctx.beginPath(); const K=4000;
    for(let i=0;i<=K;i++){const x=1+(X-1)*i/K; const y=Math.pow(x,beta)*Math.cos(gam*Math.log(x)); i?ctx.lineTo(px(x),py(y)):ctx.moveTo(px(x),py(y));} ctx.stroke();
    ctx.textAlign='left'; ctx.font='12px sans-serif';
    ctx.fillStyle=ACC; ctx.fillText('Re(x^ρ) = x^β cos(γ ln x)',L+8,Tp+12);
    ctx.fillStyle=ACC2; ctx.fillText('包络 ±x^β',L+8,Tp+28);
    ctx.fillStyle=BLUE; ctx.fillText('参照 ±√x（RH 情形）',L+8,Tp+44);
    const a=Math.pow(X,beta), r=Math.sqrt(X);
    out.innerHTML=`ρ = ${fmt(beta,2)} + ${fmt(gam,2)}i，在 x = X = ${X>=1e4?'10<sup>'+fmt(lx,1)+'</sup>':Math.round(X)} 处：|x<sup>ρ</sup>| = X<sup>β</sup> ≈ ${a.toPrecision(3)}，√X ≈ ${r.toPrecision(3)}，`+
      `比值 X<sup>β−1/2</sup> ≈ ${(a/r).toPrecision(3)}；与主项 X 相比，X<sup>β−1</sup> ≈ ${(a/X).toPrecision(3)}。<br>γ 只改变振荡快慢（以 ln x 为“时间”，频率 γ），不改变振幅。`;
  }
  draw();
});
})();
