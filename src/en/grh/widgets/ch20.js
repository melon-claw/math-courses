// Chapter 20 demos: Galois groups and subfield lattices of cyclotomic fields, Frobenius and Chebotarev, embeddings of CM fields
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GRAY='#9aa4ae';
  function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function lcm(a,b){return a/gcd(a,b)*b;}
  function mod(a,n){return ((a%n)+n)%n;}
  function ordMod(a,n){a=mod(a,n);if(n===1)return 1;let k=1,x=a;while(x!==1){x=x*a%n;k++;if(k>n+1)return -1;}return k;}
  function units(n){const U=[];for(let a=1;a<n;a++)if(gcd(a,n)===1)U.push(a);if(n===1)U.push(0);return U;}
  const SUB='₀₁₂₃₄₅₆₇₈₉', SUP='⁰¹²³⁴⁵⁶⁷⁸⁹';
  function sub(n){return String(n).split('').map(c=>SUB[+c]).join('');}
  function sup(n){return String(n).split('').map(c=>SUP[+c]).join('');}
  function squarefree(D){const s=D<0?-1:1;let m=Math.abs(D),r=1;for(let p=2;p*p<=m;p++){while(m%(p*p)===0)m/=p*p;if(m%p===0){r*=p;m/=p;}}return s*r*m;}
  function quadName(D){const k=squarefree(D);if(k===-1)return 'ℚ(i)';if(k<0)return 'ℚ(√−'+(-k)+')';return 'ℚ(√'+k+')';}
  function arrow(ctx,x1,y1,qx,qy,x2,y2,col,w){
    ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=w;
    ctx.beginPath();ctx.moveTo(x1,y1);ctx.quadraticCurveTo(qx,qy,x2,y2);ctx.stroke();
    const dx=x2-qx,dy=y2-qy,L=Math.hypot(dx,dy)||1,ux=dx/L,uy=dy/L,h=8;
    ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-ux*h-uy*h*0.45,y2-uy*h+ux*h*0.45);ctx.lineTo(x2-ux*h+uy*h*0.45,y2-uy*h-ux*h*0.45);ctx.closePath();ctx.fill();
  }

  // ---------- subgroup enumeration ((Z/n)^× abelian; subgroups = repeated joins of cyclic subgroups) ----------
  function subgroupData(n){
    const U=units(n),N=U.length,idx={};U.forEach((a,i)=>idx[a]=i);
    function closure(mask){
      let els=[];for(let i=0;i<N;i++)if(mask&(1<<i))els.push(U[i]);
      let changed=true;let m=mask|(1<<idx[1]);
      while(changed){changed=false;els=[];for(let i=0;i<N;i++)if(m&(1<<i))els.push(U[i]);
        for(const x of els)for(const y of els){const z=x*y%n;const b=1<<idx[z];if(!(m&b)){m|=b;changed=true;}}}
      return m;
    }
    const set=new Map();
    for(let i=0;i<N;i++){const m=closure(1<<i);set.set(m,true);}
    let list=[...set.keys()];let grown=true;
    while(grown){grown=false;const cur=[...set.keys()];
      for(let i=0;i<cur.length;i++)for(let j=i+1;j<cur.length;j++){const m=closure(cur[i]|cur[j]);if(!set.has(m)){set.set(m,true);grown=true;}}}
    list=[...set.keys()];
    const pc=m=>{let c=0;for(let i=0;i<N;i++)if(m&(1<<i))c++;return c;};
    const subs=list.map(m=>({mask:m,size:pc(m),els:U.filter((a,i)=>m&(1<<i))}));
    subs.sort((a,b)=>b.size-a.size||a.mask-b.mask);
    const has=(S,a)=>!!(S.mask&(1<<idx[mod(a,n)]));
    const divs=[];for(let d=1;d<=n;d++)if(n%d===0)divs.push(d);
    // names of quadratic subfields: H of index 2, χ trivial on H; find conductor f and χ(−1)
    function quadOf(S){
      let f=n;for(const d of divs){if(d<3)continue;if(U.every(a=>(a%d)!==1%d||has(S,a))){f=d;break;}}
      const odd=!has(S,n-1);return quadName(odd?-f:f);
    }
    function label(S){
      if(S.size===N)return 'ℚ';
      if(S.size===1)return 'ℚ(ζ'+sub(n)+')';
      if(N/S.size===2)return quadOf(S);
      for(const m of divs){if(m<3||m===n)continue;
        const ker=U.filter(a=>a%m===1%m);if(ker.length===S.size&&ker.every(a=>has(S,a)))return 'ℚ(ζ'+sub(m)+')';}
      for(const m of divs){if(m<5)continue;
        const ker=U.filter(a=>a%m===1%m||a%m===m-1);if(ker.length===S.size&&ker.every(a=>has(S,a)))return m===n?'ℚ(ζ'+sub(m)+')⁺':'ℚ(ζ'+sub(m)+')⁺';}
      // G/H elementary abelian 2-group: compositum of quadratic fields
      if(U.every(a=>has(S,a*a))){
        const kOf=T=>{const t=quadOf(T);return t==='ℚ(i)'?-1:(t.includes('−')?-parseInt(t.slice(4)):parseInt(t.slice(3)));};
        const sup=subs.filter(T=>N/T.size===2&&(T.mask&S.mask)===S.mask).sort((x,y)=>Math.abs(kOf(x))-Math.abs(kOf(y))||kOf(y)-kOf(x));
        const chosen=[];let inter=(1<<N)-1;
        for(const T of sup){const ni=inter&T.mask;if(ni!==inter){chosen.push(T);inter=ni;}if(inter===S.mask)break;}
        if(inter===S.mask)return 'ℚ('+chosen.map(T=>quadOf(T).slice(2,-1)).join(', ')+')';
      }
      // compositum of two named subfields
      const named=subs.filter(T=>T.label&&!T.label.startsWith('subfield of degree')&&T.size>S.size&&(T.mask&S.mask)===S.mask);
      for(let i=0;i<named.length;i++)for(let j=i+1;j<named.length;j++)if((named[i].mask&named[j].mask)===S.mask)return named[i].label+'·'+named[j].label;
      return 'subfield of degree '+(N/S.size);
    }
    subs.forEach(S=>{S.deg=N/S.size;S.label=label(S);S.real=has(S,n-1);});
    // covering relation: H ⊂ H', prime index
    const isPrime=k=>{if(k<2)return false;for(let p=2;p*p<=k;p++)if(k%p===0)return false;return true;};
    const edges=[];
    subs.forEach((A,i)=>subs.forEach((B,j)=>{if(B.size>A.size&&(A.mask&B.mask)===A.mask&&isPrime(B.size/A.size))edges.push([i,j]);}));
    return {U,N,subs,edges,idx,has};
  }

  // ---------- Demo 1: Galois groups of cyclotomic fields ----------
  GRHW.register('ch20-cyclo',(root,H)=>{
    let n=12,a=5,selH=-1,data=null;
    const sl=H.slider(root,'n',3,30,1,n,v=>{n=v;data=subgroupData(n);a=data.U.length>1?data.U[1]:1;selH=-1;buildButtons();draw();});
    const brow=H.el(root,'div','ctl');
    const cv=H.canvas(root,720,300);
    const out=H.el(root,'div','out');
    const lv=H.canvas(root,720,330);
    let boxes=[];
    function buildButtons(){
      brow.innerHTML='';const lab=H.el(brow,'span',null,'Choose a: ');
      data.U.forEach(u=>{const b=H.el(brow,'button',null,String(u));b.style.margin='2px';b.style.minWidth='34px';
        if(u===a){b.style.background='#fde7d6';b.style.borderColor=ACC;}
        b.onclick=()=>{a=u;buildButtons();draw();};});
    }
    function cycles(){
      const seen={},cs=[];
      data.U.forEach(k=>{if(seen[k])return;const c=[];let x=k;while(!seen[x]){seen[x]=1;c.push(x);x=x*a%n;}if(c.length>1)cs.push(c);});
      return cs;
    }
    function draw(){
      const {ctx,w,h}=cv;ctx.clearRect(0,0,w,h);
      const ox=165,oy=150,R=112;
      ctx.strokeStyle='#d0d7de';ctx.lineWidth=1;ctx.beginPath();ctx.arc(ox,oy,R,0,2*Math.PI);ctx.stroke();
      ctx.beginPath();ctx.moveTo(ox-R-18,oy);ctx.lineTo(ox+R+18,oy);ctx.moveTo(ox,oy-R-18);ctx.lineTo(ox,oy+R+18);ctx.strokeStyle='#eee';ctx.stroke();
      const P=k=>[ox+R*Math.cos(2*Math.PI*k/n),oy-R*Math.sin(2*Math.PI*k/n)];
      // colour by cosets when a subgroup is selected
      const S=selH>=0?data.subs[selH]:null;
      const cosetCol={};
      if(S){let ci=0;const pal=['#1d4ed8','#c2620c','#2f8f46','#8a3b12','#7c3aed','#0e7490','#be185d','#4d7c0f','#b45309','#475569','#9333ea','#0f766e','#dc2626','#2563eb'];
        data.U.forEach(u=>{if(cosetCol[u])return;const col=pal[ci%pal.length];ci++;S.els.forEach(hh=>{cosetCol[u*hh%n]=col;});});}
      // arrows
      data.U.forEach(k=>{const j=k*a%n;if(j===k)return;const [x1,y1]=P(k),[x2,y2]=P(j);
        const mx=(x1+x2)/2,my=(y1+y2)/2;arrow(ctx,x1,y1,ox+(mx-ox)*0.3,oy+(my-oy)*0.3,x2,y2,'rgba(138,59,18,0.75)',1.4);});
      for(let k=0;k<n;k++){const [x,y]=P(k);const prim=gcd(k,n)===1;
        ctx.fillStyle=prim?(S?cosetCol[k]:BLUE):'#c4c9cf';ctx.beginPath();ctx.arc(x,y,prim?5.5:3.5,0,2*Math.PI);ctx.fill();
        if(n<=24||prim){const t=2*Math.PI*k/n;ctx.fillStyle=INK;ctx.font='11px sans-serif';ctx.textAlign='center';
          ctx.fillText(k===0?'1':(k===1?'ζ':'ζ'+sup(k)),ox+(R+17)*Math.cos(t),oy-(R+17)*Math.sin(t)+4);}}
      // text on the right
      ctx.textAlign='left';ctx.fillStyle=INK;ctx.font='bold 14px sans-serif';
      ctx.fillText('ℚ(ζ'+sub(n)+'): degree φ('+n+') = '+data.N,340,40);
      ctx.font='13px sans-serif';
      ctx.fillText('σ'+sub(a)+': ζ ↦ ζ'+sup(a)+', order in (ℤ/'+n+'ℤ)ˣ: '+ordMod(a,n),340,68);
      const cs=cycles();
      let txt=cs.length?cs.map(c=>'('+c.join(' ')+')').join(''):'identity';
      ctx.fillText('action on exponents:'+'',340,94);
      const lines=[];let cur='';for(const part of (cs.length?cs.map(c=>'('+c.join(' ')+')'):['identity'])){if((cur+part).length>40){lines.push(cur);cur='';}cur+=part;}lines.push(cur);
      lines.slice(0,4).forEach((L,i)=>ctx.fillText(L,352,116+i*20));
      let y=116+Math.min(lines.length,4)*20+12;
      if(a===n-1){ctx.fillStyle=ACC;ctx.fillText('a ≡ −1: σ₋₁ is complex conjugation',340,y);y+=22;}
      else if(a===1){ctx.fillStyle=GRAY;ctx.fillText('a = 1: identity automorphism',340,y);y+=22;}
      ctx.fillStyle='#555';ctx.font='12px sans-serif';
      ctx.fillText('blue: primitive n-th roots of unity (roots of Φₙ); grey: non-primitive',340,y+8);
      if(S){ctx.fillText('with a subgroup H selected, same-coloured points form a coset ζ^(uH)',340,y+28);}
      drawLattice();
      const Ssel=S||null;
      if(Ssel)out.textContent='Selected subgroup H = {'+Ssel.els.join(', ')+'}, |H| = '+Ssel.size+'; fixed field: '+Ssel.label+', degree '+Ssel.deg+', '+(Ssel.real?'−1 ∈ H, so it is real':'−1 ∉ H, not real')+'. Click again to cancel.';
      else out.textContent='(ℤ/'+n+'ℤ)ˣ has '+data.subs.length+' subgroups, corresponding to the '+data.subs.length+' intermediate fields of ℚ(ζ'+sub(n)+'). Click a box in the lattice below to see its subgroup and cosets.';
    }
    function drawLattice(){
      const {ctx,w,h}=lv;ctx.clearRect(0,0,w,h);
      const subs=data.subs,N=data.N;
      const degs=[...new Set(subs.map(S=>S.deg))].sort((x,y)=>x-y);
      const top=34,bot=h-30;
      const ypos=d=>N===1?bot:bot-(bot-top)*Math.log(d)/Math.log(N);
      const rows={};subs.forEach((S,i)=>{(rows[S.deg]=rows[S.deg]||[]).push(i);});
      const pos=[];
      for(const d of degs){const r=rows[d];r.forEach((i,k)=>{pos[i]=[w*(k+1)/(r.length+1),ypos(d)];});}
      ctx.strokeStyle='#c4c9cf';ctx.lineWidth=1.2;
      data.edges.forEach(([i,j])=>{ctx.beginPath();ctx.moveTo(pos[i][0],pos[i][1]);ctx.lineTo(pos[j][0],pos[j][1]);ctx.stroke();});
      boxes=[];ctx.font='12px sans-serif';ctx.textAlign='center';
      subs.forEach((S,i)=>{const [x,y]=pos[i];const t=S.label;const bw=Math.max(ctx.measureText(t).width+14,40);
        ctx.fillStyle=i===selH?'#fde7d6':'#fff';ctx.strokeStyle=i===selH?ACC:(S.deg===2?BLUE:(S.real?GREEN:INK));ctx.lineWidth=i===selH?2:1.2;
        ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x-bw/2,y-11,bw,22,5);else ctx.rect(x-bw/2,y-11,bw,22);ctx.fill();ctx.stroke();
        ctx.fillStyle=INK;ctx.fillText(t,x,y+4);
        boxes.push([x-bw/2,y-11,bw,22,i]);});
      ctx.textAlign='left';ctx.fillStyle='#555';ctx.font='11px sans-serif';
      ctx.fillText('top: ℚ(ζₙ) (subgroup {1}); bottom: ℚ (whole group). Height ∝ log(degree). Blue boxes: quadratic fields; green boxes: real fields',8,16);
    }
    lv.c.addEventListener('click',ev=>{const r=lv.c.getBoundingClientRect();const x=(ev.clientX-r.left)*lv.w/r.width,y=(ev.clientY-r.top)*lv.h/r.height;
      for(const [bx,by,bw,bh,i] of boxes){if(x>=bx&&x<=bx+bw&&y>=by&&y<=by+bh){selH=(selH===i?-1:i);draw();return;}}});
    data=subgroupData(n);buildButtons();draw();
  });

  // ---------- Demo 2: Frobenius and the splitting of primes ----------
  const PMAX=100000;
  const sieve=(function(){const s=new Uint8Array(PMAX+1);const P=[];for(let i=2;i<=PMAX;i++){if(!s[i]){P.push(i);for(let j=i*i;j<=PMAX;j+=i)s[j]=1;}}return P;})();
  GRHW.register('ch20-frob',(root,H)=>{
    let n=7,k=60;
    const Xof=k=>Math.round(200*Math.pow(500,k/100));
    const s1=H.slider(root,'n',3,40,1,n,v=>{n=v;draw();});
    const s2=H.slider(root,'Upper bound X',0,100,1,k,v=>{k=v;draw();});
    const c1=H.canvas(root,720,230);
    const c2=H.canvas(root,720,250);
    const out=H.el(root,'div','out');
    function draw(){
      const X=Xof(k);s2.input.parentNode.nextSibling.textContent=String(X);
      const U=units(n),N=U.length;
      const ord={};U.forEach(a=>ord[a]=ordMod(a,n));
      // top: p<200 arranged by residue class
      {const {ctx,w,h}=c1;ctx.clearRect(0,0,w,h);
        const rows=U.slice();rows.sort((x,y)=>ord[x]-ord[y]||x-y);
        const rh=Math.min(22,(h-40)/rows.length);
        ctx.font='bold 13px sans-serif';ctx.fillStyle=INK;ctx.textAlign='left';
        ctx.fillText('primes p < 200 in ℚ(ζ'+sub(n)+'): Frob_p = σ_(p mod '+n+'), f = order, g = φ(n)/f',8,16);
        const fs=[...new Set(U.map(a=>ord[a]))].sort((x,y)=>x-y);
        const pal=[ACC,BLUE,GREEN,ACC2,'#7c3aed','#0e7490','#be185d','#475569','#b45309','#4d7c0f'];
        const colF=f=>pal[fs.indexOf(f)%pal.length];
        rows.forEach((a,i)=>{const y=34+i*rh+rh*0.7;ctx.font=(rh<16?10:12)+'px sans-serif';ctx.fillStyle=colF(ord[a]);
          ctx.fillText('a='+a+'  f='+ord[a]+'  g='+(N/ord[a]),8,y);
          ctx.fillStyle=INK;let x=150;
          for(const p of sieve){if(p>=200)break;if(n%p===0)continue;if(p%n!==a)continue;ctx.fillText(String(p),x,y);x+=ctx.measureText(String(p)).width+7;}});
        const ram=[];for(const p of sieve){if(p>n)break;if(n%p===0)ram.push(p);}
        ctx.fillStyle='#555';ctx.font='11px sans-serif';ctx.fillText('ramified (p | n): '+ram.join(', '),8,h-6);
      }
      // bottom: counts by class for p ≤ X
      {const {ctx,w,h}=c2;ctx.clearRect(0,0,w,h);
        const cnt={};U.forEach(a=>cnt[a]=0);let tot=0;
        for(const p of sieve){if(p>X)break;if(n%p===0)continue;cnt[p%n]++;tot++;}
        const exp=tot/N;const mx=Math.max(exp*1.6,...U.map(a=>cnt[a]))||1;
        const L=50,R=w-200,T=30,B=h-36;const bw=(R-L)/N;
        ctx.strokeStyle='#999';ctx.beginPath();ctx.moveTo(L,T);ctx.lineTo(L,B);ctx.lineTo(R,B);ctx.stroke();
        U.forEach((a,i)=>{const v=cnt[a];const x=L+i*bw+bw*0.15,hh=(B-T)*v/mx;ctx.fillStyle=a===1?ACC:BLUE;ctx.fillRect(x,B-hh,bw*0.7,hh);
          ctx.fillStyle=INK;ctx.font=(N>20?9:11)+'px sans-serif';ctx.textAlign='center';ctx.fillText(String(a),x+bw*0.35,B+13);});
        const ye=B-(B-T)*exp/mx;ctx.strokeStyle=GREEN;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(L,ye);ctx.lineTo(R,ye);ctx.stroke();ctx.setLineDash([]);
        ctx.textAlign='left';ctx.fillStyle=INK;ctx.font='bold 13px sans-serif';ctx.fillText('p ≤ '+X+' (p ∤ n, '+tot+' in all): how often Frob_p = σ_a',L,18);
        ctx.font='11px sans-serif';ctx.fillStyle=GREEN;ctx.fillText('dashed green: uniform prediction '+exp.toFixed(1),L+6,ye-4);
        ctx.fillStyle='#555';ctx.fillText('x-axis a ∈ (ℤ/'+n+'ℤ)ˣ',L,h-8);
        // right: grouped by f
        const fs=[...new Set(U.map(a=>ord[a]))].sort((x,y)=>x-y);
        let y=T+4;ctx.fillStyle=INK;ctx.font='bold 12px sans-serif';ctx.fillText('by residue degree f: actual / predicted',R+14,y);y+=20;
        ctx.font='12px sans-serif';
        for(const f of fs){const els=U.filter(a=>ord[a]===f);const c=els.reduce((s,a)=>s+cnt[a],0);
          ctx.fillText('f='+f+': '+(tot?(c/tot).toFixed(3):'—')+' / '+(els.length/N).toFixed(3),R+14,y);y+=18;if(y>h-10)break;}
        let dev=0;U.forEach(a=>{dev=Math.max(dev,Math.abs(cnt[a]-exp)/Math.max(exp,1));});
        out.textContent='n = '+n+': φ(n) = '+N+'. Largest relative deviation '+(100*dev).toFixed(1)+'%. The completely split primes (f = 1) are exactly p ≡ 1 (mod '+n+'). The larger X, the closer the bars get to the green line: this is the cyclotomic case of the Chebotarev density theorem, i.e. Dirichlet’s theorem.';
      }
    }
    draw();
  });

  // ---------- Demo 3: embeddings of the CM field E = Q(√−7, ζ_n) ----------
  GRHW.register('ch20-cm',(root,H)=>{
    const NS=[3,4,5,6,8,9,10,12];
    let n=12,q0=6,choice={};
    const r1=H.el(root,'div','ctl'),r2=H.el(root,'div','ctl');
    const cv=H.canvas(root,720,380);
    const out=H.el(root,'div','out');
    const out2=H.el(root,'div','out');
    function rad(m){let r=1;for(let p=2;p<=m;p++)if(m%p===0){let isP=true;for(let q=2;q*q<=p;q++)if(p%q===0)isP=false;if(isP)r*=p;}return r;}
    function q0s(m){const r=[];for(let q=2;q<=m;q++)if(m%q===0&&q%rad(m)===0)r.push(q);return r;}
    function reset(){choice={};units(n).forEach(a=>choice[a]=1);const qs=q0s(n);if(!qs.includes(q0))q0=qs[0];}
    function buttons(){
      r1.innerHTML='';H.el(r1,'span',null,'n = ');
      NS.forEach(m=>{const b=H.el(r1,'button',null,String(m));b.style.margin='2px';if(m===n){b.style.background='#fde7d6';b.style.borderColor=ACC;}
        b.onclick=()=>{n=m;reset();buttons();draw();};});
      H.el(r1,'span',null,' (multiples of 7 excluded: then √−7 ∈ ℚ(ζₙ) and E degenerates to a cyclotomic field)');
      r2.innerHTML='';H.el(r2,'span',null,'toy q₀ = ');
      q0s(n).forEach(q=>{const b=H.el(r2,'button',null,String(q));b.style.margin='2px';if(q===q0){b.style.background='#fde7d6';b.style.borderColor=ACC;}
        b.onclick=()=>{q0=q;buttons();draw();};});
      const b=H.el(r2,'button',null,'restore grh-lean’s CM type');b.style.marginLeft='12px';b.onclick=()=>{units(n).forEach(a=>choice[a]=1);draw();};
    }
    let pts=[];
    function draw(){
      const {ctx,w,h}=cv;ctx.clearRect(0,0,w,h);
      const U=units(n),N=U.length,r7=Math.sqrt(7);
      const ox=230,oy=190,sc=34;
      ctx.strokeStyle='#ccc';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(ox-210,oy);ctx.lineTo(ox+210,oy);ctx.moveTo(ox,oy-180);ctx.lineTo(ox,oy+180);ctx.stroke();
      ctx.fillStyle='#888';ctx.font='11px sans-serif';ctx.fillText('Re',ox+196,oy-6);ctx.fillText('Im',ox+6,oy-166);
      const place=(s,a)=>s===1?a:mod(-a,n);
      const cls=pl=>{const r=pl%q0;if(r===1%q0)return 1;if(r===q0-1)return -1;return 0;};
      const colOf=c=>c===1?ACC:(c===-1?GREEN:GRAY);
      pts=[];
      for(const s of [1,-1])for(const a of U){const t=2*Math.PI*a/n;const x=2*Math.cos(t),y=2*Math.sin(t)+s*r7;pts.push({s,a,X:ox+sc*x,Y:oy-sc*y,pl:place(s,a)});}
      // conjugate pairs
      ctx.setLineDash([4,3]);ctx.strokeStyle='#c4c9cf';
      U.forEach(a=>{const p=pts.find(q=>q.s===1&&q.a===a),q=pts.find(q=>q.s===-1&&q.a===mod(-a,n));ctx.beginPath();ctx.moveTo(p.X,p.Y);ctx.lineTo(q.X,q.Y);ctx.stroke();});
      ctx.setLineDash([]);
      pts.forEach(p=>{const inPhi=choice[p.pl]===p.s;const col=colOf(cls(p.pl));
        ctx.beginPath();ctx.arc(p.X,p.Y,6.5,0,2*Math.PI);if(inPhi){ctx.fillStyle=col;ctx.fill();}else{ctx.fillStyle='#fff';ctx.fill();ctx.strokeStyle=col;ctx.lineWidth=2;ctx.stroke();}
        ctx.fillStyle=INK;ctx.font='11px sans-serif';ctx.textAlign='left';ctx.fillText('ι('+(p.s===1?'+':'−')+','+p.a+')',p.X+9,p.Y+4);});
      // explanation on the right
      const L=470;let y=28;ctx.textAlign='left';
      ctx.fillStyle=INK;ctx.font='bold 13px sans-serif';ctx.fillText('E = ℚ(√−7, ζ'+sub(n)+'), degree 2φ('+n+') = '+(2*N),L,y);y+=22;
      ctx.font='12px sans-serif';
      [ 'embedding ι(s,a): √−7 ↦ s·i√7, ζ ↦ e^(2πia/'+n+')',
        'complex conjugation: ι(s,a) ↦ ι(−s,−a) (dashed)',
        N+' infinite places, named by a ∈ (ℤ/'+n+'ℤ)ˣ:',
        '  place a = {ι(+,a), ι(−,−a)}',
        '2^'+N+' = '+Math.pow(2,N)+' CM types; solid = current Φ',
        'click a hollow point to choose it at that place'].forEach(t=>{ctx.fillText(t,L,y);y+=19;});
      y+=6;
      const ca=[1,-1].map(c=>U.filter(a=>cls(a)===c));
      ctx.fillStyle=ACC;ctx.beginPath();ctx.arc(L+5,y-4,5,0,2*Math.PI);ctx.fill();ctx.fillStyle=INK;ctx.fillText('≡ 1 (mod '+q0+'): places '+ca[0].join(', ')+' (like a-places)',L+14,y);y+=19;
      if(q0>2){ctx.fillStyle=GREEN;ctx.beginPath();ctx.arc(L+5,y-4,5,0,2*Math.PI);ctx.fill();ctx.fillStyle=INK;ctx.fillText('≡ −1 (mod '+q0+'): places '+ca[1].join(', '),L+14,y);y+=19;}
      ctx.fillStyle='#555';ctx.fillText('number of places ≡1: '+ca[0].length+' = q₁/q₀ = '+(n/q0)+' (q₀ and q₁ have the same prime factors)',L,y);y+=19;
      ctx.fillText('the picture shows the images of α = 2ζ + √−7',L,y);
      const allPlus=U.every(a=>choice[a]===1);
      out.textContent='current CM type Φ = {'+U.map(a=>'ι('+(choice[a]===1?'+':'−')+','+(choice[a]===1?a:mod(-a,n))+')').join(', ')+'}. '+(allPlus?'This is exactly the one grh-lean uses: all embeddings with √−7 ↦ +i√7 (the CM type induced from K).':'It is not the CM type induced from K (some places chose an embedding with √−7 ↦ −i√7).');
      // Frobenius of inert primes
      const leg=p=>{const r=mod(p,7);return [1,2,4].includes(r)?1:(r===0?0:-1);};
      const items=[];for(const p of sieve){if(p>80)break;if(n%p===0||p===7)continue;if(leg(p)!==-1)continue;const m=mod(-p,n),o=ordMod(m,n),f=lcm(o,2);items.push(p+': −p≡'+m+', f='+f+', g='+(2*N/f));}
      out2.textContent='Frobenius of inert primes ((p/7) = −1) = c∘σ₋ₚ: '+items.join('; ')+'. f = lcm(order of −p, 2).';
    }
    cv.c.addEventListener('click',ev=>{const r=cv.c.getBoundingClientRect();const x=(ev.clientX-r.left)*cv.w/r.width,y=(ev.clientY-r.top)*cv.h/r.height;
      for(const p of pts){if(Math.hypot(p.X-x,p.Y-y)<10){choice[p.pl]=p.s;draw();return;}}});
    reset();buttons();draw();
  });
})();
