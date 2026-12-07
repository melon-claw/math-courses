// Chapter 18 demos: Euclid's algorithm for polynomials, cyclotomic polynomials, norm forms of imaginary quadratic fields
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GREY='#9aa0a6';
  const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹', SUB='₀₁₂₃₄₅₆₇₈₉';
  const sup=n=>String(n).split('').map(c=>SUP[+c]).join('');
  const sub=n=>String(n).split('').map(c=>SUB[+c]).join('');
  function gcdN(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function button(parent,label,on){const b=document.createElement('button');b.textContent=label;b.addEventListener('click',on);parent.appendChild(b);return b;}
  function isPrime(n){if(n<2)return false;for(let p=2;p*p<=n;p++)if(n%p===0)return false;return true;}

  // ---------- coefficient fields: ℚ (BigInt fractions) and 𝔽_p ----------
  function bgcd(a,b){if(a<0n)a=-a;if(b<0n)b=-b;while(b){[a,b]=[b,a%b];}return a;}
  function QQ(){
    const mk=(n,d)=>{if(d===0n)throw new Error('denominator is 0');if(d<0n){n=-n;d=-d;}const g=bgcd(n,d)||1n;return [n/g,d/g];};
    return {name:'ℚ',p:0,zero:[0n,1n],one:[1n,1n],
      add:(a,b)=>mk(a[0]*b[1]+b[0]*a[1],a[1]*b[1]),sub:(a,b)=>mk(a[0]*b[1]-b[0]*a[1],a[1]*b[1]),
      mul:(a,b)=>mk(a[0]*b[0],a[1]*b[1]),div:(a,b)=>{if(b[0]===0n)throw new Error('division by 0');return mk(a[0]*b[1],a[1]*b[0]);},
      isZero:a=>a[0]===0n,isOne:a=>a[0]===1n&&a[1]===1n,neg:a=>[-a[0],a[1]],
      from:(n,d)=>mk(BigInt(n),BigInt(d)),
      str:a=>a[1]===1n?String(a[0]):(a[0]+'/'+a[1]),
      isNeg:a=>a[0]<0n};
  }
  function FP(p){
    const md=a=>((a%p)+p)%p;
    const inv=a=>{a=md(a);if(a===0)throw new Error('division by 0 in 𝔽'+sub(p));let [r0,r1,s0,s1]=[p,a,0,1];while(r1){const q=Math.floor(r0/r1);[r0,r1]=[r1,r0-q*r1];[s0,s1]=[s1,s0-q*s1];}return md(s0);};
    return {name:'𝔽'+sub(p),p:p,zero:0,one:1,add:(a,b)=>md(a+b),sub:(a,b)=>md(a-b),mul:(a,b)=>md(a*b),div:(a,b)=>md(a*inv(b)),
      isZero:a=>a===0,isOne:a=>a===1,neg:a=>md(-a),
      from:(n,d)=>{const dd=md(d);if(dd===0)throw new Error('coefficient denominator is 0 in 𝔽'+sub(p));return md(md(n)*inv(dd));},
      str:a=>String(a),isNeg:a=>false};
  }
  // polynomials: coefficient arrays, low degree first
  function trim(F,a){a=a.slice();while(a.length&&F.isZero(a[a.length-1]))a.pop();return a;}
  const deg=a=>a.length-1;
  function padd(F,a,b){const n=Math.max(a.length,b.length),r=[];for(let i=0;i<n;i++)r.push(F.add(i<a.length?a[i]:F.zero,i<b.length?b[i]:F.zero));return trim(F,r);}
  function psub(F,a,b){const n=Math.max(a.length,b.length),r=[];for(let i=0;i<n;i++)r.push(F.sub(i<a.length?a[i]:F.zero,i<b.length?b[i]:F.zero));return trim(F,r);}
  function pmul(F,a,b){if(!a.length||!b.length)return [];const r=new Array(a.length+b.length-1).fill(F.zero);for(let i=0;i<a.length;i++)for(let j=0;j<b.length;j++)r[i+j]=F.add(r[i+j],F.mul(a[i],b[j]));return trim(F,r);}
  function pscale(F,a,c){return trim(F,a.map(x=>F.mul(x,c)));}
  function pmono(F,c,k){const r=new Array(k+1).fill(F.zero);r[k]=c;return trim(F,r);}
  function pdivmod(F,f,g){
    if(!g.length)throw new Error('divisor is 0');
    let r=f.slice(),q=[];const steps=[];const lg=g[g.length-1];
    while(r.length&&deg(r)>=deg(g)){
      const c=F.div(r[r.length-1],lg),k=deg(r)-deg(g);const t=pmono(F,c,k);const sbt=pmul(F,t,g);
      q=padd(F,q,t);r=psub(F,r,sbt);steps.push({t,sbt,r:r.slice()});
    }
    return {q,r,steps};
  }
  function pstr(F,a){
    if(!a.length)return '0';
    let s='';
    for(let i=a.length-1;i>=0;i--){
      const c=a[i];if(F.isZero(c))continue;
      let neg=F.isNeg(c);let cs=F.str(neg?F.neg(c):c);
      const xs=i===0?'':(i===1?'x':'x'+sup(i));
      if(i>0&&cs==='1')cs='';
      if(i>0&&cs.indexOf('/')>=0)cs='('+cs+')';
      const term=cs+xs;
      if(s==='')s=(neg?'−':'')+term;else s+=(neg?' − ':' + ')+term;
    }
    return s;
  }
  function parse(F,txt){
    let t=txt.replace(/\s+/g,'').replace(/\*/g,'').replace(/−/g,'-').replace(/X/g,'x');
    if(!t)throw new Error('empty polynomial');
    const terms=t.match(/[+-]?[^+-]+/g);if(!terms||terms.join('')!==t)throw new Error('cannot parse: '+txt);
    let res=[];
    for(const term of terms){
      const m=term.match(/^([+-])?(\d+)?(?:\/(\d+))?(x(?:\^(\d+))?)?$/);
      if(!m||(!m[2]&&!m[4]))throw new Error('cannot parse term: '+term);
      if(m[3]&&!m[2])throw new Error('cannot parse term: '+term);
      let num=m[2]?parseInt(m[2]):1,den=m[3]?parseInt(m[3]):1;if(m[1]==='-')num=-num;
      const k=m[4]?(m[5]?parseInt(m[5]):1):0;if(k>40)throw new Error('degree too high (≤ 40)');
      res=padd(F,res,pmono(F,F.from(num,den),k));
    }
    return res;
  }

  // ---------- Demo 1: Euclid's algorithm ----------
  GRHW.register('ch18-euclid',(root,H)=>{
    const ctl=H.el(root,'div','ctl');
    const lf=document.createElement('label');lf.textContent='f = ';const inf=document.createElement('input');inf.type='text';inf.size=26;inf.value='x^4+x^3+2x^2+x+1';lf.appendChild(inf);ctl.appendChild(lf);
    const lg=document.createElement('label');lg.textContent='  g = ';const ing=document.createElement('input');ing.type='text';ing.size=22;ing.value='x^3-1';lg.appendChild(ing);ctl.appendChild(lg);
    const lfld=document.createElement('label');lfld.textContent='  Coefficient field ';const sel=document.createElement('select');
    [['0','ℚ'],['2','𝔽₂'],['3','𝔽₃'],['5','𝔽₅'],['7','𝔽₇'],['11','𝔽₁₁'],['13','𝔽₁₃']].forEach(([v,l])=>{const o=document.createElement('option');o.value=v;o.textContent=l;sel.appendChild(o);});
    lfld.appendChild(sel);ctl.appendChild(lfld);
    const ctl2=H.el(root,'div','ctl');H.el(ctl2,'span',null,'Examples: ');
    const presets=[['example from the text','x^4+x^3+2x^2+x+1','x^3-1','0'],['long division','2x^4+3x^3-x+5','x^2+x+1','0'],['x²+1 and x+2 (try p=5, 7)','x^2+1','x+2','5'],
      ['x¹²−1 and x⁸−1','x^12-1','x^8-1','0'],['irreducibles over 𝔽₂','x^4+x+1','x^2+x+1','2'],['coefficient growth','x^5+3x^4-2x+7','2x^4-x^3+5x+1','0']];
    presets.forEach(([lab,a,b,p])=>button(ctl2,lab,()=>{inf.value=a;ing.value=b;sel.value=p;run();}));
    const stepS=H.slider(root,'Show the first k steps of Euclid’s algorithm: k =',1,12,1,12,()=>render());
    const cv=H.canvas(root,720,120);const ctx=cv.ctx;
    const box=H.el(root,'div','out');box.style.overflowX='auto';
    const res=H.el(root,'div','out');
    let state=null;
    function run(){
      try{
        const F=sel.value==='0'?QQ():FP(+sel.value);
        const f=parse(F,inf.value),g=parse(F,ing.value);
        if(!g.length)throw new Error('g cannot be 0');if(!f.length)throw new Error('f cannot be 0');
        const div=pdivmod(F,f,g);
        // extended Euclid
        const rows=[{r:f,s:[F.one],t:[]},{r:g,s:[],t:[F.one]}];
        let guard=0;
        while(rows[rows.length-1].r.length&&guard++<60){
          const a=rows[rows.length-2],b=rows[rows.length-1];
          const dm=pdivmod(F,a.r,b.r);b.q=dm.q;
          rows.push({r:dm.r,s:psub(F,a.s,pmul(F,dm.q,b.s)),t:psub(F,a.t,pmul(F,dm.q,b.t))});
        }
        state={F,f,g,div,rows};
        stepS.input.max=Math.max(1,rows.length-2);stepS.input.value=Math.max(1,rows.length-2);
        stepS.fire();
      }catch(e){state=null;box.innerHTML='';res.textContent='Error: '+e.message;ctx.clearRect(0,0,720,120);}
    }
    function esc(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;');}
    function render(){
      if(!state)return;const {F,f,g,div,rows}=state;const k=+stepS.input.value;
      let h='<div style="margin:4px 0"><b>Long division</b>  ('+esc(pstr(F,f))+') ÷ ('+esc(pstr(F,g))+'), coefficients in '+F.name+'</div>';
      h+='<table style="border-collapse:collapse;font-size:13px"><tr><th style="padding:2px 8px;text-align:left">step</th><th style="padding:2px 8px;text-align:left">new quotient term</th><th style="padding:2px 8px;text-align:left">subtract</th><th style="padding:2px 8px;text-align:left">remainder</th></tr>';
      div.steps.forEach((s,i)=>{h+='<tr><td style="padding:2px 8px">'+(i+1)+'</td><td style="padding:2px 8px">'+esc(pstr(F,s.t))+'</td><td style="padding:2px 8px">'+esc(pstr(F,s.sbt))+'</td><td style="padding:2px 8px">'+esc(pstr(F,s.r))+'</td></tr>';});
      if(!div.steps.length)h+='<tr><td colspan="4" style="padding:2px 8px">deg f &lt; deg g, quotient 0</td></tr>';
      h+='</table><div style="margin:2px 0 8px">quotient q = '+esc(pstr(F,div.q))+', remainder r = '+esc(pstr(F,div.r))+'</div>';
      h+='<div style="margin:4px 0"><b>Extended Euclidean algorithm</b>  r₍ᵢ₋₁₎ = qᵢ rᵢ + r₍ᵢ₊₁₎, maintaining rᵢ = sᵢ f + tᵢ g</div>';
      h+='<table style="border-collapse:collapse;font-size:13px"><tr><th style="padding:2px 8px">i</th><th style="padding:2px 8px;text-align:left">rᵢ</th><th style="padding:2px 8px;text-align:left">qᵢ</th><th style="padding:2px 8px;text-align:left">sᵢ</th><th style="padding:2px 8px;text-align:left">tᵢ</th></tr>';
      const show=Math.min(rows.length,k+2);
      for(let i=0;i<show;i++){const r=rows[i];h+='<tr style="'+(i===show-1&&r.r.length===0?'color:#9aa0a6':'')+'"><td style="padding:2px 8px">'+i+'</td><td style="padding:2px 8px">'+esc(pstr(F,r.r))+'</td><td style="padding:2px 8px">'+(r.q&&i<show-1?esc(pstr(F,r.q)):'')+'</td><td style="padding:2px 8px">'+esc(pstr(F,r.s))+'</td><td style="padding:2px 8px">'+esc(pstr(F,r.t))+'</td></tr>';}
      h+='</table>';box.innerHTML=h;
      // result
      const done=show===rows.length;
      if(done){
        const last=rows[rows.length-2];const lc=last.r[last.r.length-1];const inv=F.div(F.one,lc);
        const d=pscale(F,last.r,inv),s=pscale(F,last.s,inv),t=pscale(F,last.t,inv);
        const chk=padd(F,pmul(F,s,f),pmul(F,t,g));const ok=pstr(F,chk)===pstr(F,d);
        res.innerHTML='<b>gcd(f, g) = '+esc(pstr(F,d))+'</b> (last nonzero remainder, made monic)<br>Bézout: ('+esc(pstr(F,s))+')·f + ('+esc(pstr(F,t))+')·g = '+esc(pstr(F,d))+'  '+(ok?'✓ checked by substitution':'✗')+(deg(d)===0?'<br>gcd = 1: f and g are coprime, and s is the inverse of f mod g (if g is irreducible, this is inversion in the field '+F.name+'[x]/(g)).':'');
      }else res.textContent='Not finished yet: increase k until some remainder is 0.';
      // degree staircase
      ctx.clearRect(0,0,720,120);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,720,120);
      const degs=rows.slice(0,show).map(r=>r.r.length?deg(r.r):-1);const mx=Math.max(1,...degs);
      ctx.fillStyle=INK;ctx.font='12px sans-serif';ctx.textAlign='left';ctx.fillText('degrees of remainders: strictly decreasing, so the algorithm stops',10,16);
      const bw=Math.min(60,(700-80)/Math.max(1,degs.length));
      degs.forEach((dg,i)=>{const x=80+i*bw,hh=dg<0?0:(dg/mx)*62;ctx.fillStyle=dg<0?GREY:(i===degs.length-2&&done?ACC:BLUE);
        ctx.fillRect(x+4,105-hh,bw-8,hh);ctx.fillStyle=INK;ctx.textAlign='center';ctx.fillText(dg<0?'= 0':'deg '+dg,x+bw/2,dg<0?100:100-hh-4);ctx.fillText('r'+sub(i),x+bw/2,118);});
    }
    inf.addEventListener('change',run);ing.addEventListener('change',run);sel.addEventListener('change',run);
    run();
  });

  // ---------- Demo 2: cyclotomic polynomials ----------
  function divisors(n){const d=[];for(let i=1;i<=n;i++)if(n%i===0)d.push(i);return d;}
  function mobius(n){let m=1;for(let p=2;p*p<=n;p++){if(n%p===0){n/=p;if(n%p===0)return 0;m=-m;}}if(n>1)m=-m;return m;}
  function phi(n){let r=n;for(let p=2;p*p<=n;p++){if(n%p===0){while(n%p===0)n/=p;r-=r/p;}}if(n>1)r-=r/n;return r;}
  function cyclo(n){ // Φ_n = ∏ (x^d − 1)^{μ(n/d)}, integer arithmetic
    let num=[1];const dens=[];
    for(const d of divisors(n)){const m=mobius(n/d);if(m===0)continue;
      if(m===1){const r=new Array(num.length+d).fill(0);for(let i=0;i<num.length;i++){r[i+d]+=num[i];r[i]-=num[i];}num=r;}else dens.push(d);}
    for(const d of dens){ // divide by x^d − 1 (monic, exact)
      const a=num.slice();const q=new Array(a.length-d).fill(0);
      for(let i=a.length-1;i>=d;i--){const c=a[i];q[i-d]=c;a[i]-=c;a[i-d]+=c;}
      num=q;}
    if(n===1)return [-1,1];
    return num;
  }
  const PAL=['#1f2328','#9aa0a6','#2f8f46','#1d4ed8','#c2620c','#8a3b12','#7c3aed','#0e7490','#b45309','#be185d','#4d7c0f','#475569'];
  GRHW.register('ch18-cyclo',(root,H)=>{
    let N=12,hi=null;
    const sl=H.slider(root,'n =',1,120,1,12,v=>{N=v;hi=null;draw();});
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span',null,'Jump to: ');
    [6,8,12,15,30,36,64,105].forEach(v=>button(ctl,String(v),()=>sl.set(v)));
    const cv=H.canvas(root,720,380);const ctx=cv.ctx;
    const o1=H.el(root,'div','out'),o2=H.el(root,'div','out');
    H.el(root,'div','out','Click a segment Φ_d in the colour bar below to highlight only the roots of unity of order d; click again to cancel.');
    let segs=[];
    cv.c.addEventListener('click',ev=>{const r=cv.c.getBoundingClientRect();const x=(ev.clientX-r.left)*720/r.width,y=(ev.clientY-r.top)*380/r.height;
      for(const s of segs)if(x>=s.x0&&x<=s.x1&&y>=s.y0&&y<=s.y1){hi=(hi===s.d)?null:s.d;draw();return;}});
    function polyStr(c){let s='';for(let i=c.length-1;i>=0;i--){const a=c[i];if(!a)continue;const xs=i===0?'':(i===1?'x':'x'+sup(i));let cs=Math.abs(a)===1&&i>0?'':String(Math.abs(a));
      if(s==='')s=(a<0?'−':'')+cs+xs;else s+=(a<0?' − ':' + ')+cs+xs;}return s;}
    function draw(){
      const n=N,ds=divisors(n),col={};ds.forEach((d,i)=>col[d]=PAL[i%PAL.length]);
      ctx.clearRect(0,0,720,380);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,720,380);
      // unit circle
      const cx=160,cy=165,R=120;
      ctx.strokeStyle='#ddd';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(cx-145,cy);ctx.lineTo(cx+145,cy);ctx.moveTo(cx,cy-145);ctx.lineTo(cx,cy+145);ctx.stroke();
      ctx.strokeStyle='#bbb';ctx.beginPath();ctx.arc(cx,cy,R,0,2*Math.PI);ctx.stroke();
      for(let k=0;k<n;k++){const d=n/gcdN(k,n);const a=2*Math.PI*k/n;const x=cx+R*Math.cos(a),y=cy-R*Math.sin(a);
        const prim=d===n;const faded=hi!==null&&hi!==d;
        ctx.globalAlpha=faded?0.15:1;ctx.fillStyle=col[d];ctx.beginPath();ctx.arc(x,y,prim?(n>60?4:6):(n>60?2.5:4),0,2*Math.PI);ctx.fill();
        if(prim&&!faded){ctx.strokeStyle=INK;ctx.lineWidth=1.2;ctx.stroke();}
        ctx.globalAlpha=1;}
      ctx.fillStyle=INK;ctx.font='12px sans-serif';ctx.textAlign='center';
      ctx.fillText(n+'-th roots of unity (bold = primitive, φ('+n+') = '+phi(n)+' of them)',cx,cy+150);
      // bar chart of Φ_n coefficients
      const c=cyclo(n);const x0=330,y0=40,w=370,h=120;
      ctx.textAlign='left';ctx.fillText('Φ'+sub(n)+'(x) coefficients (constant term to x'+sup(c.length-1)+')',x0,y0-14);
      const mxc=Math.max(1,...c.map(Math.abs));const zy=y0+h/2;const sc=(h/2-6)/Math.max(2,mxc);
      ctx.strokeStyle='#ccc';ctx.beginPath();ctx.moveTo(x0,zy);ctx.lineTo(x0+w,zy);ctx.stroke();
      [1,-1,2,-2].forEach(v=>{if(Math.abs(v)<=Math.max(2,mxc)){ctx.strokeStyle='#eee';ctx.beginPath();ctx.moveTo(x0,zy-v*sc);ctx.lineTo(x0+w,zy-v*sc);ctx.stroke();ctx.fillStyle=GREY;ctx.textAlign='right';ctx.fillText(String(v),x0-4,zy-v*sc+4);}});
      const bw=w/c.length;
      c.forEach((a,i)=>{if(!a)return;ctx.fillStyle=Math.abs(a)>1?ACC:(a>0?BLUE:ACC2);const hh=a*sc;ctx.fillRect(x0+i*bw+bw*0.15,zy-Math.max(hh,0),Math.max(1,bw*0.7),Math.abs(hh));});
      // factorisation colour bar
      const by=230,bh=34,bx=330,bwid=370;
      ctx.fillStyle=INK;ctx.textAlign='left';ctx.fillText('x'+sup(n)+' − 1 = ∏ Φ_d (d over divisors of '+n+'), segment width = φ(d)',bx,by-10);
      segs=[];let xx=bx;
      ds.forEach(d=>{const ww=bwid*phi(d)/n;const faded=hi!==null&&hi!==d;ctx.globalAlpha=faded?0.25:1;ctx.fillStyle=col[d];ctx.fillRect(xx,by,ww,bh);
        ctx.strokeStyle='#fff';ctx.lineWidth=1;ctx.strokeRect(xx,by,ww,bh);ctx.globalAlpha=1;
        if(ww>22){ctx.fillStyle='#fff';ctx.textAlign='center';ctx.fillText('Φ'+sub(d),xx+ww/2,by+bh/2+4);}
        segs.push({d,x0:xx,x1:xx+ww,y0:by,y1:by+bh});xx+=ww;});
      // text list
      ctx.fillStyle=INK;ctx.textAlign='left';ctx.font='12px sans-serif';
      const items=ds.map(d=>'Φ'+sub(d)+'('+phi(d)+')');let line='',ly=by+bh+20;
      for(const it of items){if(ctx.measureText(line+it+' · ').width>bwid){ctx.fillText(line,bx,ly);ly+=16;line='';}line+=it+' · ';}
      ctx.fillText(line.replace(/ · $/,'')+'  (degrees in parentheses)',bx,ly);
      ly+=18;ctx.fillText('Σ φ(d) = '+ds.map(phi).join(' + ').slice(0,60)+(ds.length>14?' …':'')+' = '+n,bx,ly);
      // output
      let s=polyStr(c);if(s.length>420)s=s.slice(0,420)+' …';
      o1.textContent='Φ'+sub(n)+'(x) = '+s;
      const big=c.map((a,i)=>[a,i]).filter(([a])=>Math.abs(a)>1);
      let msg='degree φ('+n+') = '+phi(n)+'; largest absolute coefficient = '+mxc+'.';
      if(big.length)msg+=' Coefficients of absolute value > 1 appear: '+big.map(([a,i])=>String(a).replace('-','−')+'·x'+sup(i)).join(', ')+' (n = 105 is the first such n).';
      if(isPrime(n))msg+=' n is prime: Φ'+sub(n)+' = x'+sup(n-1)+' + … + x + 1, irreducible by Eisenstein’s criterion (after x→x+1).';
      else{for(const p of [2,3,5,7]){if(n%(p*p)===0){msg+=' '+p+' | '+(n/p)+', so Φ'+sub(n)+'(x) = Φ'+sub(n/p)+'(x'+sup(p)+').';break;}}
        if(n%2===0&&(n/2)%2===1&&n>2)msg+=' n = 2·'+(n/2)+' (odd), so Φ'+sub(n)+'(x) = Φ'+sub(n/2)+'(−x).';}
      o2.textContent=msg;
    }
    sl.fire();
  });

  // ---------- Demo 3: norm forms of imaginary quadratic fields ----------
  function kron(D,p){ // Kronecker symbol (D/p), p prime
    if(p===2){if(D%2===0)return 0;const r=((D%8)+8)%8;return (r===1||r===7)?1:-1;}
    const m=((D%p)+p)%p;if(m===0)return 0;let e=(p-1)/2,b=m,r=1;while(e){if(e&1)r=r*b%p;b=b*b%p;e>>=1;}return r===1?1:-1;
  }
  GRHW.register('ch18-norm',(root,H)=>{
    const opts=[1,2,3,5,7,11,19,23,43];const cls={1:1,2:1,3:1,5:2,7:1,11:1,19:1,23:3,43:1};
    let d=7,Nsel=11;const NMAX=60;
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span',null,'K = ℚ(√−d), d = ');
    const btns={};opts.forEach(v=>{btns[v]=button(ctl,String(v),()=>{d=v;draw();});});
    const sl=H.slider(root,'Norm N =',1,NMAX,1,11,v=>{Nsel=v;draw();});
    const cv=H.canvas(root,720,400);const ctx=cv.ctx;
    const o1=H.el(root,'div','out'),grid=H.el(root,'div','out'),o2=H.el(root,'div','out');
    H.el(root,'div','out','Click a lattice point in the picture to set N to its norm.');
    let geo=null;
    function setup(){
      const half=(d%4===3);const w=half?[0.5,Math.sqrt(d)/2]:[0,Math.sqrt(d)];
      const c=half?(1+d)/4:d; // N(a+bω)=a²+(half?ab:0)+c b²
      const nf=(a,b)=>half?a*a+a*b+c*b*b:a*a+c*b*b;
      return {half,w,c,nf,wname:half?'ω = (1+√−'+d+')/2':'√−'+d,form:half?('a² + ab + '+c+'b²'):('a² + '+c+'b²')};
    }
    cv.c.addEventListener('click',ev=>{if(!geo)return;const r=cv.c.getBoundingClientRect();const x=(ev.clientX-r.left)*720/r.width,y=(ev.clientY-r.top)*400/r.height;
      let best=null,bd=1e9;for(const p of geo.pts){const dd=Math.hypot(p.x-x,p.y-y);if(dd<bd){bd=dd;best=p;}}
      if(best&&bd<14&&best.N>=1&&best.N<=NMAX){sl.set(best.N);}});
    function draw(){
      for(const v of opts)btns[v].style.fontWeight=(v===d)?'bold':'normal';
      const G=setup();const W=720,Hh=400,cx=260,cy=200,sc=23;
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      ctx.strokeStyle='#e4e4e4';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(520,cy);ctx.moveTo(cx,0);ctx.lineTo(cx,Hh);ctx.stroke();
      ctx.fillStyle=GREY;ctx.font='11px sans-serif';ctx.textAlign='left';ctx.fillText('Re',505,cy-5);ctx.fillText('Im',cx+5,12);
      // set of norms and r(N)
      const cnt=new Array(NMAX+1).fill(0);const pts=[];
      for(let b=-30;b<=30;b++)for(let a=-40;a<=40;a++){
        const N=G.nf(a,b);const zx=a+b*G.w[0],zy=b*G.w[1];const x=cx+sc*zx,y=cy-sc*zy;
        if(N>=1&&N<=NMAX)cnt[N]++;
        if(x>-5&&x<525&&y>-5&&y<Hh+5)pts.push({a,b,N,x,y});}
      // level curves: faint circles for all N that are norms
      for(let N=1;N<=NMAX;N++){if(!cnt[N])continue;const r=sc*Math.sqrt(N);ctx.strokeStyle='rgba(29,78,216,0.13)';ctx.lineWidth=1;ctx.beginPath();ctx.arc(cx,cy,r,0,2*Math.PI);ctx.stroke();}
      // selected N
      const rs=sc*Math.sqrt(Nsel);ctx.strokeStyle=cnt[Nsel]?ACC:GREY;ctx.lineWidth=2;ctx.setLineDash(cnt[Nsel]?[]:[5,4]);ctx.beginPath();ctx.arc(cx,cy,rs,0,2*Math.PI);ctx.stroke();ctx.setLineDash([]);
      // lattice points
      for(const p of pts){const on=p.N===Nsel;ctx.fillStyle=on?ACC:(p.N===0?INK:'#6b7280');ctx.beginPath();ctx.arc(p.x,p.y,on?5.5:(p.N===0?4:2.6),0,2*Math.PI);ctx.fill();}
      // basis vectors
      const e1=[cx+sc,cy],e2=[cx+sc*G.w[0],cy-sc*G.w[1]];
      ctx.strokeStyle=GREEN;ctx.lineWidth=2;ctx.beginPath();ctx.moveTo(cx,cy);ctx.lineTo(e1[0],e1[1]);ctx.moveTo(cx,cy);ctx.lineTo(e2[0],e2[1]);ctx.stroke();
      ctx.fillStyle=GREEN;ctx.font='12px sans-serif';ctx.textAlign='left';ctx.fillText('1',e1[0]+3,e1[1]+14);ctx.fillText(G.half?'ω':'√−'+d,e2[0]+5,e2[1]-4);
      // info on the right
      ctx.fillStyle='#fff';ctx.fillRect(530,0,190,Hh);ctx.strokeStyle='#e4e4e4';ctx.beginPath();ctx.moveTo(530,0);ctx.lineTo(530,Hh);ctx.stroke();
      ctx.fillStyle=INK;ctx.font='13px sans-serif';let y=24;const L=s=>{ctx.fillText(s,540,y);y+=19;};
      L('𝒪_K = ℤ['+(G.half?'ω':'√−'+d)+']');ctx.font='12px sans-serif';
      L(G.half?'ω = (1+√−'+d+')/2':'(−d ≢ 1 mod 4)');
      L('N(a + b'+(G.half?'ω':'√−'+d)+') =');L('   '+G.form);L('= |a + b'+(G.half?'ω':'√−'+d)+'|²');y+=6;
      ctx.font='bold 13px sans-serif';L('N = '+Nsel+': '+(cnt[Nsel]?cnt[Nsel]+' lattice points':'no lattice points'));ctx.font='12px sans-serif';
      const sols=pts.filter(p=>p.N===Nsel).slice(0,8);
      for(const p of sols){const bs=p.b===0?'':((p.b<0?' − ':' + ')+(Math.abs(p.b)===1?'':Math.abs(p.b))+(G.half?'ω':'√−'+d));L('  '+(p.a===0&&p.b!==0?(p.b<0?'−':'')+(Math.abs(p.b)===1?'':Math.abs(p.b))+(G.half?'ω':'√−'+d):String(p.a).replace('-','−')+bs));}
      if(cnt[Nsel]>8)L('  …');
      y=Math.max(y,300);
      if(isPrime(Nsel)){const D=G.half?-d:-4*d;const ch=kron(D,Nsel);L('N is prime, χ_K('+Nsel+') = '+(ch>0?'+1':(ch<0?'−1':'0')));}
      geo={pts};
      // output: which integers are norms
      o1.textContent='Discriminant D = −'+(G.half?d:4*d)+', class number h = '+cls[d]+' (Chapter 19). Grey circles are the level curves of all N that are norms; the red circle is the current N (dashed if there are no lattice points on it).';
      let h='<div style="display:flex;flex-wrap:wrap;gap:3px;margin:4px 0">';
      for(let N=1;N<=NMAX;N++){const isn=cnt[N]>0,pr=isPrime(N);const bg=isn?(pr?ACC:BLUE):'#eceff1';const fg=isn?'#fff':(pr?ACC:'#666');
        h+='<span style="display:inline-block;width:30px;text-align:center;padding:2px 0;border-radius:3px;font-size:12px;cursor:pointer;background:'+bg+';color:'+fg+';'+(N===Nsel?'outline:2px solid #1f2328;':'')+(pr&&!isn?'font-weight:bold;':'')+'" data-n="'+N+'">'+N+'</span>';}
      h+='</div><div style="font-size:12px">red: primes that are norms; blue: composites that are norms; grey: not norms (bold red = primes that are not norms). Click a number to select it.</div>';
      grid.innerHTML=h;grid.querySelectorAll('span[data-n]').forEach(s=>s.addEventListener('click',()=>sl.set(+s.dataset.n)));
      const D=G.half?-d:-4*d;const primes=[];for(let p=2;p<=NMAX;p++)if(isPrime(p))primes.push(p);
      const pn=primes.filter(p=>cnt[p]>0),pc=primes.filter(p=>kron(D,p)!==-1);
      const same=pn.join(',')===pc.join(',');
      o2.textContent='≤ '+NMAX+': primes that are norms: '+pn.join(', ')+'. Primes with χ_K(p) ≠ −1: '+pc.join(', ')+'.'+(same?' They agree: with class number 1, "p is not inert" is equivalent to "p is the norm of an element of 𝒪_K" (Chapter 7, Section 7.9; Chapter 19).':' They disagree: class number h = '+cls[d]+' > 1, and for some non-inert primes (split or ramified) the prime ideals above them are not principal, so p is not the norm of any element of 𝒪_K (Chapter 19).');
    }
    sl.fire();
  });
})();
