// Chapter 7 demos: table of squares, Eisenstein lattice points, χ_K barcode
(function(){
  const INK='#1f2328', BR='#8a3b12', OR='#c2620c', BL='#1d4ed8', GR='#2f8f46', MUTE='#57606a';
  function isPrime(n){ if(n<2) return false; for(let i=2;i*i<=n;i++) if(n%i===0) return false; return true; }
  function powmod(a,e,m){ a%=m; if(a<0)a+=m; let r=1; while(e>0){ if(e&1) r=r*a%m; a=a*a%m; e>>=1; } return r; }
  function legendre(a,p){ a=((a%p)+p)%p; if(a===0) return 0; return powmod(a,(p-1)/2,p)===1?1:-1; }
  const oddPrimes=[]; for(let n=3;n<=97;n++) if(isPrime(n)) oddPrimes.push(n);
  function showVal(sl, txt){ const sp=sl.input.parentNode.nextSibling; if(sp) sp.textContent=txt; }
  function sym(v){ return v>0?'+1':(v<0?'−1':'0'); }

  // (1) table of squares
  GRHW.register('ch07-squares', (root, H) => {
    const W=720, Hh=400; const {ctx}=H.canvas(root,W,Hh);
    let p=11, a=3;
    const out=H.el(root,'div','out');
    const sa=H.slider(root,'a =',1,10,1,a,v=>{a=v;draw();});
    const sp=H.slider(root,'p (odd prime 3…97)',0,oddPrimes.length-1,1,3,v=>{
      p=oddPrimes[v]; showVal(sp,'p = '+p); sa.input.max=p-1; if(a>p-1){a=p-1; sa.input.value=a;} sa.fire();
    });
    function draw(){
      ctx.clearRect(0,0,W,Hh);
      const cx=210, cy=200, R=165;
      const pos=k=>[cx+R*Math.sin(2*Math.PI*k/p), cy-R*Math.cos(2*Math.PI*k/p)];
      const isQR=new Array(p).fill(false), hits=new Array(p).fill(0);
      for(let x=1;x<p;x++){ const y=x*x%p; isQR[y]=true; hits[y]++; }
      ctx.strokeStyle='#d0d7de'; ctx.lineWidth=1; ctx.beginPath(); ctx.arc(cx,cy,R,0,2*Math.PI); ctx.stroke();
      // chords x -> x^2
      for(let x=1;x<p;x++){
        const y=x*x%p; if(x===y) continue;
        const [x1,y1]=pos(x), [x2,y2]=pos(y);
        const hl = (x===a || p-x===a || y===a);
        ctx.strokeStyle = hl ? OR : 'rgba(29,78,216,0.22)'; ctx.lineWidth = hl?2.4:1.2;
        ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
        // arrow head
        const ang=Math.atan2(y2-y1,x2-x1), r0=p>50?3:7, ex=x2-r0*Math.cos(ang), ey=y2-r0*Math.sin(ang);
        ctx.fillStyle=ctx.strokeStyle; ctx.beginPath(); ctx.moveTo(ex,ey);
        ctx.lineTo(ex-8*Math.cos(ang-0.35),ey-8*Math.sin(ang-0.35)); ctx.lineTo(ex-8*Math.cos(ang+0.35),ey-8*Math.sin(ang+0.35)); ctx.fill();
      }
      const rad = p>60?3.2:(p>30?4.5:7);
      ctx.font=(p>50?'9px':(p>30?'11px':'14px'))+' sans-serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      for(let k=0;k<p;k++){
        const [X,Y]=pos(k);
        ctx.beginPath(); ctx.arc(X,Y,k===a?rad+3:rad,0,2*Math.PI);
        if(k===0){ ctx.fillStyle='#e5e7eb'; ctx.fill(); ctx.strokeStyle='#888'; ctx.lineWidth=1; ctx.stroke(); }
        else if(isQR[k]){ ctx.fillStyle=BL; ctx.fill(); }
        else { ctx.fillStyle='#fff'; ctx.fill(); ctx.strokeStyle=BR; ctx.lineWidth=2; ctx.stroke(); }
        if(k===a){ ctx.strokeStyle=OR; ctx.lineWidth=2.5; ctx.beginPath(); ctx.arc(X,Y,rad+6,0,2*Math.PI); ctx.stroke(); }
        if(p<=61 || k%5===0){
          const tx=cx+(R+(p>50?12:20))*Math.sin(2*Math.PI*k/p), ty=cy-(R+(p>50?12:20))*Math.cos(2*Math.PI*k/p);
          ctx.fillStyle=INK; ctx.fillText(String(k),tx,ty);
        }
      }
      // right panel
      const L=legendre(a,p), e=powmod(a,(p-1)/2,p), nqr=isQR.filter((v,i)=>v&&i>0).length;
      ctx.textAlign='left'; ctx.textBaseline='alphabetic'; ctx.fillStyle=INK; ctx.font='16px sans-serif';
      let y0=40; const X0=420;
      ctx.fillText('p = '+p+', (p−1)/2 = '+(p-1)/2, X0, y0); y0+=26;
      ctx.fillText('number of quadratic residues: '+nqr, X0, y0); y0+=26;
      ctx.fillText('each residue has exactly 2 square roots ±x', X0, y0); y0+=40;
      ctx.fillStyle=OR; ctx.fillText('a = '+a, X0, y0); y0+=26;
      ctx.fillStyle=INK;
      ctx.fillText('a^((p−1)/2) mod p = '+e+(e===p-1?'  (i.e. −1)':''), X0, y0); y0+=26;
      ctx.font='bold 18px sans-serif'; ctx.fillStyle=L>0?BL:BR;
      ctx.fillText('(a/p) = '+sym(L)+(L>0?'  residue':'  nonresidue'), X0, y0); y0+=30;
      ctx.font='14px sans-serif'; ctx.fillStyle=MUTE;
      if(L>0){ const r=[]; for(let x=1;x<p;x++) if(x*x%p===a) r.push(x); ctx.fillText('square roots: x ≡ '+r.join(', ')+'  (mod '+p+')', X0, y0); }
      else ctx.fillText('x² ≡ '+a+' (mod '+p+') has no solution', X0, y0);
      y0+=34; ctx.fillStyle=MUTE; ctx.font='13px sans-serif';
      ctx.fillText('solid blue = quadratic residue', X0, y0); y0+=20;
      ctx.fillText('hollow brown = nonresidue; grey = 0', X0, y0); y0+=20;
      ctx.fillText('orange = chords involving a', X0, y0);
      const qrs=[]; for(let k=1;k<p;k++) if(isQR[k]) qrs.push(k);
      out.textContent='Quadratic residues mod '+p+': '+qrs.join(', ')+'  |  (−1/'+p+') = '+sym(legendre(-1,p))+', (2/'+p+') = '+sym(legendre(2,p));
    }
    sp.fire();
  });

  // (2) Eisenstein lattice points
  GRHW.register('ch07-eisenstein', (root, H) => {
    const W=720, Hh=420; const {ctx}=H.canvas(root,W,Hh);
    let p=7, q=11;
    const out=H.el(root,'div','out');
    const pr=oddPrimes.filter(x=>x<=43);
    const sp=H.slider(root,'p (odd prime)',0,pr.length-1,1,pr.indexOf(7),v=>{p=pr[v];showVal(sp,'p = '+p);draw();});
    const sq=H.slider(root,'q (odd prime)',0,pr.length-1,1,pr.indexOf(11),v=>{q=pr[v];showVal(sq,'q = '+q);draw();});
    function draw(){
      ctx.clearRect(0,0,W,Hh);
      ctx.font='14px sans-serif'; ctx.textAlign='left'; ctx.textBaseline='alphabetic';
      if(p===q){ ctx.fillStyle=BR; ctx.fillText('Please choose two different odd primes (now p = q = '+p+').',40,60); out.textContent='p and q must be different.'; return; }
      const hp=(p-1)/2, hq=(q-1)/2;
      const boxW=420, boxH=350, ox=50, oy=395;
      const s=Math.min(boxW/(p/2), boxH/(q/2));
      const X=x=>ox+x*s, Y=y=>oy-y*s;
      ctx.fillStyle='#f6f8fa'; ctx.fillRect(X(0),Y(q/2),p/2*s,q/2*s);
      ctx.strokeStyle=INK; ctx.lineWidth=1.2; ctx.strokeRect(X(0),Y(q/2),p/2*s,q/2*s);
      ctx.strokeStyle=INK; ctx.lineWidth=1.8; ctx.beginPath(); ctx.moveTo(X(0),Y(0)); ctx.lineTo(X(p/2),Y(q/2)); ctx.stroke();
      ctx.fillStyle=MUTE; ctx.font='12px sans-serif';
      ctx.textAlign='center'; ctx.fillText('p/2 = '+(p/2),X(p/2),oy+16);
      ctx.textAlign='left'; ctx.fillText('q/2 = '+(q/2),ox,Y(q/2)-6); ctx.textAlign='right';
      ctx.fillText('0',ox-4,oy+4);
      let below=0, above=0; const r=Math.max(2,Math.min(7,s*0.18));
      for(let x=1;x<=hp;x++) for(let y=1;y<=hq;y++){
        const b = y*p < q*x; if(b) below++; else above++;
        ctx.fillStyle = b?BL:OR; ctx.beginPath(); ctx.arc(X(x),Y(y),r,0,2*Math.PI); ctx.fill();
      }
      const Lqp=legendre(q,p), Lpq=legendre(p,q), e=hp*hq;
      ctx.textAlign='left'; let y0=50; const X0=Math.min(Math.max(X(p/2)+30, 380), 480);
      ctx.font='15px sans-serif'; ctx.fillStyle=INK;
      ctx.fillText('lattice points in the rectangle: '+hp+' × '+hq+' = '+e, X0, y0); y0+=28;
      ctx.fillStyle=BL; ctx.fillText('below the line: Σ⌊kq/p⌋ = '+below, X0, y0); y0+=22;
      ctx.font='13px sans-serif'; ctx.fillText('⇒ (q/p) = (−1)^'+below+' = '+sym(Lqp), X0+14, y0); y0+=28;
      ctx.font='15px sans-serif'; ctx.fillStyle=OR; ctx.fillText('above the line: Σ⌊kp/q⌋ = '+above, X0, y0); y0+=22;
      ctx.font='13px sans-serif'; ctx.fillText('⇒ (p/q) = (−1)^'+above+' = '+sym(Lpq), X0+14, y0); y0+=34;
      ctx.font='15px sans-serif'; ctx.fillStyle=INK;
      ctx.fillText(below+' + '+above+' = '+(below+above)+(below+above===e?'  ✓':'  ✗'), X0, y0); y0+=28;
      ctx.fillText('(p/q)(q/p) = '+sym(Lpq*Lqp), X0, y0); y0+=24;
      ctx.fillText('(−1)^('+hp+'·'+hq+') = '+sym(e%2?-1:1), X0, y0); y0+=30;
      ctx.font='13px sans-serif'; ctx.fillStyle=MUTE;
      ctx.fillText(p%4===3&&q%4===3?'p ≡ q ≡ 3 (mod 4): flipping changes the sign':'at least one ≡ 1 (mod 4): flipping keeps the sign', X0, y0);
      out.textContent='p = '+p+', q = '+q+': Legendre symbols computed independently by Euler’s criterion, (p/q) = '+sym(Lpq)+', (q/p) = '+sym(Lqp)+', consistent with the lattice-point parity.';
    }
    sp.fire(); sq.fire();
  });

  // (3) χ_K barcode
  GRHW.register('ch07-chik', (root, H) => {
    const W=720, Hh=350; const {ctx}=H.canvas(root,W,Hh);
    const ds=[]; for(let n=3;n<=103;n++) if(isPrime(n)&&n%4===3) ds.push(n);
    let d=7, N=84;
    const out=H.el(root,'div','out');
    const sd=H.slider(root,'d (prime ≡ 3 mod 4)',0,ds.length-1,1,1,v=>{d=ds[v];showVal(sd,'d = '+d);draw();});
    const sN=H.slider(root,'N =',20,200,1,N,v=>{N=v;draw();});
    function chi(n){ // Kronecker (−d/n), n ≥ 1; equals (n/d) for a prime d ≡ 3 mod 4
      let r=1, m=n;
      while(m%2===0){ m/=2; const a=((-d)%8+8)%8; r*= (a===1||a===7)?1:-1; }
      for(let pp=3; m>1; pp+=2){ if(pp*pp>m) pp=m; while(m%pp===0){ m/=pp; r*=legendre(-d,pp); } }
      return r;
    }
    function primePower(n){ for(let pp=2;pp<=n;pp++) if(n%pp===0){ let m=n; while(m%pp===0) m/=pp; return m===1?pp:0; } return 0; }
    function draw(){
      ctx.clearRect(0,0,W,Hh);
      const ox=40, w=(W-ox-20)/N, mid=95, hgt=55;
      ctx.font='12px sans-serif'; ctx.textAlign='right'; ctx.textBaseline='middle';
      ctx.fillStyle=GR; ctx.fillText('+1',ox-6,mid-hgt/2); ctx.fillStyle=BR; ctx.fillText('−1',ox-6,mid+hgt/2);
      ctx.strokeStyle='#999'; ctx.lineWidth=1; ctx.beginPath(); ctx.moveTo(ox,mid); ctx.lineTo(W-20,mid); ctx.stroke();
      // period markers
      ctx.strokeStyle='#d0d7de'; ctx.setLineDash([3,3]);
      for(let k=d;k<=N;k+=d){ const x=ox+(k-0.5)*w; ctx.beginPath(); ctx.moveTo(x,mid-hgt-6); ctx.lineTo(x,mid+hgt+6); ctx.stroke(); }
      ctx.setLineDash([]);
      let split=0, inert=0, sum=0;
      const wy=235;
      ctx.textAlign='center'; ctx.textBaseline='alphabetic';
      for(let n=1;n<=N;n++){
        const c=chi(n), x=ox+(n-1)*w; sum+=c;
        if(c===1){ ctx.fillStyle=GR; ctx.fillRect(x+w*0.12,mid-hgt,w*0.76,hgt); }
        else if(c===-1){ ctx.fillStyle=BR; ctx.fillRect(x+w*0.12,mid,w*0.76,hgt); }
        else { ctx.fillStyle='#888'; ctx.beginPath(); ctx.arc(x+w/2,mid,Math.max(2,Math.min(4,w*0.3)),0,2*Math.PI); ctx.fill(); }
        const pp=primePower(n);
        if(pp){
          const wt=1-c, h=wt*22;
          if(n===pp){ if(c===1) split++; else if(c===-1) inert++; }
          ctx.fillStyle = wt===2?BR:(wt===1?'#888':'#d0d7de');
          if(wt>0) ctx.fillRect(x+w*0.15, wy-h, w*0.7, h);
          else ctx.fillRect(x+w*0.15, wy-1.5, w*0.7, 1.5);
        }
      }
      ctx.strokeStyle='#999'; ctx.beginPath(); ctx.moveTo(ox,wy); ctx.lineTo(W-20,wy); ctx.stroke();
      ctx.textAlign='right'; ctx.fillStyle=INK; ctx.font='12px sans-serif';
      ctx.fillText('weight 2',ox-4,wy-38); ctx.fillText('0',ox-4,wy+4);
      // n labels
      ctx.textAlign='center'; ctx.fillStyle=MUTE; ctx.font='11px sans-serif';
      const step = N<=40?5:(N<=100?10:20);
      for(let n=step;n<=N;n+=step) ctx.fillText(String(n), ox+(n-0.5)*w, mid+hgt+18);
      ctx.textAlign='left'; ctx.fillStyle=INK; ctx.font='13px sans-serif';
      ctx.fillText('top: χ_K(n) = (−'+d+'/n), n = 1…'+N+' (dashed lines: period '+d+')', ox, 22);
      ctx.fillText('bottom: weight 1 − χ_K(n) at prime powers n (brown = 2, grey = 1, thin line = 0)', ox, 262);
      const c2=chi(2);
      ctx.fillText('χ_K(2) = '+sym(c2)+': d ≡ '+(d%8)+' (mod 8), 2 is '+(c2>0?'split':'inert'), ox, 286);
      ctx.fillText('χ_K(−1) = (−1/'+d+') = '+sym(legendre(-1,d))+' (odd character); χ_K(1)+…+χ_K('+d+') = '+(()=>{let s=0;for(let n=1;n<=d;n++)s+=chi(n);return s;})(), ox, 308);
      ctx.fillText('n ≤ '+N+': '+split+' split primes, '+inert+' inert primes, 1 ramified prime ('+d+(d<=N?'':', not shown')+')', ox, 330);
      const pat=[]; for(let n=1;n<d && n<=30;n++) pat.push(chi(n)>0?'+':'−');
      out.textContent='n = 1…'+Math.min(d-1,30)+' pattern: '+pat.join('')+(d>31?'…':'')+' (the + positions are exactly the quadratic residues mod '+d+')';
    }
    showVal(sd,'d = 7'); sN.fire();
  });
})();
