// Chapter 19 demos: prime factorisation browser, ideals as lattices, reduced quadratic forms and class numbers
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GREY='#9aa0a6', RED='#c0392b';
  const mod=(a,n)=>((a%n)+n)%n;
  const fm=n=>n<0?'−'+(-n):''+n;
  function gcd(a,b){a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b];}return a;}
  function isPrime(n){if(n<2)return false;for(let p=2;p*p<=n;p++)if(n%p===0)return false;return true;}
  function primeFactors(n){n=Math.abs(n);const f=[];for(let p=2;p*p<=n;p++){if(n%p===0){f.push(p);while(n%p===0)n/=p;}}if(n>1)f.push(n);return f;}
  // Kronecker symbol (a/n), n>0
  function kron(a,n){
    let res=1;
    while(n%2===0){n/=2;if(mod(a,2)===0)return 0;const r=mod(a,8);res*=(r===1||r===7)?1:-1;}
    if(n===1)return res;
    let A=mod(a,n),N=n,t=1;
    while(A!==0){
      while(A%2===0){A/=2;const r=N%8;if(r===3||r===5)t=-t;}
      [A,N]=[N,A];
      if(A%4===3&&N%4===3)t=-t;
      A=A%N;
    }
    return N===1?res*t:0;
  }
  function button(parent,label,on){const b=document.createElement('button');b.textContent=label;b.addEventListener('click',on);parent.appendChild(b);return b;}
  // quadratic field data: omega^2 = t*omega - n
  function field(D){
    const one=mod(D,4)===1;
    return {D,one,t:one?1:0,n:one?(1-D)/4:-D,dK:one?D:4*D};
  }
  const sq=D=>D===-1?'i':(D<0?'√−'+(-D):'√'+D);
  const omegaStr=F=>F.one?'(1+'+sq(F.D)+')/2':sq(F.D);
  function sgn(v,first){if(first)return v<0?'−'+(-v):''+v;return v<0?' − '+(-v):' + '+v;}
  // write x + y*omega as (u + v√D)/2 or u + v√D
  function elemStr(F,x,y){
    let u,v,den;
    if(F.one){u=2*x+y;v=y;den=2;if(u%2===0&&v%2===0){u/=2;v/=2;den=1;}}else{u=x;v=y;den=1;}
    let s='';
    const r=sq(F.D);
    if(v===0)s=fm(u);
    else{
      const vv=Math.abs(v)===1?r:Math.abs(v)+r;
      if(u===0)s=(v<0?'−':'')+vv;else s=(u<0?'−'+(-u):''+u)+(v<0?' − ':' + ')+vv;
    }
    if(den===2)s='('+s+')/2';
    return s;
  }
  const normF=(F,x,y)=>x*x+F.t*x*y+F.n*y*y;

  // ---------- Demo 1: prime factorisation browser ----------
  GRHW.register('ch19-split',(root,H)=>{
    const Ds=[-1,-2,-3,-5,-6,-7,-11,-14,-23,-163,2,3,5,10];
    let F=field(-7),sel=null;
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span',null,'D =');
    const btns={};
    for(const D of Ds){btns[D]=button(ctl,D<0?'−'+(-D):''+D,()=>{F=field(D);sel=null;draw();});}
    const info=H.el(root,'div','out');info.style.margin='.3em 0';
    const grid=H.el(root,'div');grid.style.cssText='display:grid;grid-template-columns:repeat(auto-fill,minmax(128px,1fr));gap:5px;margin:.4em 0';
    const det=H.el(root,'div','out');det.style.cssText='min-height:3.2em;padding:.4em .6em;background:#f6f8fa;border-radius:6px;margin:.3em 0';
    const sl=H.slider(root,'Statistics up to N = 10^k, k =',2,6,1,5,()=>stats());
    const st=H.el(root,'div','out');
    const bar=H.canvas(root,720,46);
    // generator search: returns [x,y] with N(x+yω)=±p and x+yω in the ideal ℤp+ℤ(ω−r) (not required when r=null)
    function findGen(p,r){
      const Y=F.D<0?Math.floor(2*Math.sqrt(p/Math.abs(F.dK)))+1:60;
      let best=null;
      for(let y=0;y<=Y;y++){
        for(const e of (F.D<0?[1]:[1,-1])){
          const disc=F.t*F.t*y*y-4*(F.n*y*y-e*p);
          if(disc<0)continue;const s=Math.round(Math.sqrt(disc));if(s*s!==disc)continue;
          for(const sg of [1,-1]){
            const num=-F.t*y+sg*s;if(num%2!==0)continue;const x=num/2;
            for(const [X,YY] of [[x,y],[x+F.t*y,-y]]){ // itself and conjugate
              if(r!==null&&mod(X+YY*r,p)!==0)continue;
              const sc=Math.abs(YY)*1000+Math.abs(X);
              if(!best||sc<best[2])best=[X,YY,sc];
            }
          }
        }
        if(best&&F.D<0)break;
      }
      return best;
    }
    function analyse(p){
      const roots=[];for(let r=0;r<p;r++)if(mod(r*r-F.t*r+F.n,p)===0)roots.push(r);
      const k=kron(F.dK,p);
      const type=k===1?'split':k===-1?'inert':'ramified';
      const res={p,k,type,roots,ideals:[],gens:[]};
      if(k===-1){res.ideals=['('+p+')'];return res;}
      // how to write the ideals
      let names=[];
      if(p===2){
        if(k===0)names=[mod(F.D,4)===2?'(2, '+sq(F.D)+')':'(2, 1 + '+sq(F.D)+')'];
        else names=['(2, (1+'+sq(F.D)+')/2)','(2, (1−'+sq(F.D)+')/2)'];
      }else if(k===0)names=['('+p+', '+sq(F.D)+')'];
      else{let a=0;for(let x=0;x<=p/2;x++)if(mod(x*x-F.D,p)===0){a=x;break;}names=['('+p+', '+a+' + '+sq(F.D)+')','('+p+', '+a+' − '+sq(F.D)+')'];
        // correspondence with roots: (p, a+√D) ↔ root r ≡ ?; ω−r in the ideal
        const r1=F.one?mod((1-a)*((p+1)/2),p):mod(-a,p);res.rmain=r1;}
      res.ideals=names;
      let rr;
      if(p===2&&k===1)rr=0; // (2, ω): ω in the ideal ⇔ root 0
      else if(k===0)rr=roots[0];
      else rr=res.rmain;
      const g=findGen(p,rr);
      res.gen=g?elemStr(F,g[0],g[1]):null;
      if(g&&k===1){res.genbar=elemStr(F,g[0]+F.t*g[1],-g[1]);}
      return res;
    }
    function draw(){
      for(const D in btns)btns[D].style.fontWeight=(+D===F.D)?'bold':'normal';
      const fx=F.one?'x² − x + '+((1-F.D)/4<0?'('+(1-F.D)/4+')':(1-F.D)/4):'x² '+(F.D<0?'+ '+(-F.D):'− '+F.D);
      const nf=F.one?('x² + xy '+(F.n<0?'− '+(-F.n):'+ '+F.n)+'y²'):('x² '+(F.n<0?'− '+(-F.n):'+ '+F.n)+'y²');
      info.textContent='K = ℚ('+sq(F.D)+'), ω = '+omegaStr(F)+', f(x) = '+fx+', d_K = '+fm(F.dK)+', N(x+yω) = '+nf+'. Click a prime below for details.';
      grid.innerHTML='';
      const ps=[];for(let p=2;p<100;p++)if(isPrime(p))ps.push(p);
      let firstSplit=null;
      for(const p of ps){
        const A=analyse(p);if(A.k===1&&firstSplit===null)firstSplit=p;
        const c=document.createElement('div');
        const col=A.k===1?GREEN:A.k===-1?ACC:BLUE;
        c.style.cssText='border:1.5px solid '+col+';border-radius:6px;padding:3px 6px;cursor:pointer;font-size:12.5px;line-height:1.35;background:'+(A.k===1?'#eef7f0':A.k===-1?'#fbf1ea':'#eef2fd');
        const t1=document.createElement('div');t1.innerHTML='<b>'+p+'</b> <span style="color:'+col+'">'+A.type+'</span>';
        const t2=document.createElement('div');t2.style.color='#444';
        if(A.k===-1)t2.textContent='('+p+') is a prime ideal';
        else t2.textContent=A.gen?('𝔭 = ('+A.gen+')'):'𝔭 not principal';
        c.appendChild(t1);c.appendChild(t2);
        c.addEventListener('click',()=>{sel=p;detail();});
        grid.appendChild(c);
      }
      if(sel===null)sel=firstSplit||2;
      detail();stats();
    }
    function detail(){
      const A=analyse(sel);
      let s='p = '+sel+': χ_K(p) = ('+fm(F.dK)+'/'+sel+') = '+fm(A.k)+', '+A.type+'. Roots of f mod '+sel+': '+(A.roots.length?A.roots.join(', '):'none')+'.';
      if(A.k===1){
        s+=' ('+sel+') = 𝔭𝔭̄, 𝔭 = '+A.ideals[0]+', 𝔭̄ = '+A.ideals[1]+'.';
        s+=A.gen?(' 𝔭 is principal: 𝔭 = ('+A.gen+'), 𝔭̄ = ('+A.genbar+'), norm ±'+sel+'.'):' There is no element of norm ±'+sel+', so neither 𝔭 nor 𝔭̄ is principal.';
      }else if(A.k===0){
        s+=' ('+sel+') = 𝔭², 𝔭 = '+A.ideals[0]+'.'+(A.gen?(' 𝔭 = ('+A.gen+').'):' There is no element of norm ±'+sel+', so 𝔭 is not principal.');
      }else s+=' ('+sel+') is itself a prime ideal, of norm '+sel+'² = '+sel*sel+'; the residue field has '+sel*sel+' elements.';
      det.textContent=s;
    }
    let sieve=null;
    function stats(){
      const N=Math.pow(10,+sl.input.value);
      if(!sieve){sieve=new Uint8Array(1000001);sieve[0]=sieve[1]=1;for(let i=2;i*i<=1000000;i++)if(!sieve[i])for(let j=i*i;j<=1000000;j+=i)sieve[j]=1;}
      let S=0,I=0,R=0;
      for(let p=2;p<=N;p++)if(!sieve[p]){const k=kron(F.dK,p);if(k===1)S++;else if(k===-1)I++;else R++;}
      st.textContent='p ≤ '+N.toLocaleString()+': split '+S+', inert '+I+', ramified '+R+'; among unramified primes, '+(S/(S+I)*100).toFixed(2)+'% split (the limit is 50%).';
      const {ctx,w,h}=bar;ctx.clearRect(0,0,w,h);
      const x0=20,x1=w-20,fr=S/(S+I);
      ctx.fillStyle=GREEN;ctx.fillRect(x0,10,(x1-x0)*fr,22);
      ctx.fillStyle=ACC;ctx.fillRect(x0+(x1-x0)*fr,10,(x1-x0)*(1-fr),22);
      ctx.strokeStyle=INK;ctx.setLineDash([4,3]);ctx.beginPath();ctx.moveTo((x0+x1)/2,4);ctx.lineTo((x0+x1)/2,40);ctx.stroke();ctx.setLineDash([]);
      ctx.fillStyle='#fff';ctx.font='12px sans-serif';ctx.textBaseline='middle';
      ctx.fillText('split '+(fr*100).toFixed(1)+'%',x0+6,21);
      ctx.textAlign='right';ctx.fillText('inert '+((1-fr)*100).toFixed(1)+'%',x1-6,21);ctx.textAlign='left';
    }
    draw();
  });

  // ---------- Demo 2: ideals as lattices ----------
  GRHW.register('ch19-ideal',(root,H)=>{
    const presets={
      '-1':[[2,1,'(1+i)'],[5,2,'(5, 2+i)'],[5,3,'(5, 3+i)'],[10,3,'(10, 3+i)']],
      '-2':[[2,0,'(√−2)'],[3,1,'(3, 1+√−2)'],[6,4,'(6, 4+√−2)']],
      '-5':[[2,1,'𝔭=(2, 1+√−5)'],[3,1,'𝔮=(3, 1+√−5)'],[3,2,'𝔮̄=(3, 2+√−5)'],[6,1,'(1+√−5)'],[7,3,'(7, 3+√−5)'],[14,3,'(3+√−5)']],
      '-6':[[2,0,'(2, √−6)'],[3,0,'(3, √−6)'],[5,2,'(5, 2+√−6)'],[10,2,'(2+√−6)']],
      '-7':[[2,0,'(2, ω)=(ω)'],[2,1,'(2, ω−1)'],[7,3,'(√−7)'],[11,6,'(11, 6+ω)']],
      '-23':[[2,0,'𝔭₂=(2, ω)'],[4,2,'𝔭₂²'],[8,6,'𝔭₂³'],[3,0,'𝔭₃=(3, ω)'],[6,0,'(ω)']]
    };
    let F=field(-5),a=2,b=1;
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span',null,'D =');
    const dbtn={};
    for(const D of [-1,-2,-5,-6,-7,-23])dbtn[D]=button(ctl,'−'+(-D),()=>{F=field(D);const p=presets[D][0];setAB(p[0],p[1]);mkPresets();});
    const pc=H.el(root,'div','ctl');
    const sa=H.slider(root,'a (index)',1,30,1,a,v=>{a=v;sb.input.max=Math.max(0,a-1);if(b>a-1){b=a-1;sb.input.value=b;sb.input.parentNode.nextSibling.textContent=b;}draw();});
    const sb=H.slider(root,'b',0,29,1,b,v=>{b=v;draw();});
    const out=H.el(root,'div','out');out.style.margin='.3em 0';
    const cv=H.canvas(root,720,400);
    function setAB(A,B){a=A;b=B;sa.input.value=a;sb.input.max=Math.max(0,a-1);sb.input.value=b;sa.input.parentNode.nextSibling.textContent=a;sb.input.parentNode.nextSibling.textContent=b;draw();}
    function mkPresets(){pc.innerHTML='';H.el(pc,'span',null,'Presets: ');for(const p of presets[F.D])button(pc,p[2],()=>setAB(p[0],p[1]));}
    function draw(){
      for(const D in dbtn)dbtn[D].style.fontWeight=(+D===F.D)?'bold':'normal';
      const {ctx,w,h}=cv;ctx.clearRect(0,0,w,h);
      const wr=F.one?0.5:0, wi=F.one?Math.sqrt(-F.D)/2:Math.sqrt(-F.D);
      const sc=F.D===-23?30:36, cx=w/2, cy=h/2;
      const P=(x,y)=>[cx+(x+y*wr)*sc, cy-(y*wi)*sc]; // screen coordinates of x+yω
      const Nb=normF(F,b,1), isIdeal=(Nb%a===0);
      // axes
      ctx.strokeStyle='#e3e6ea';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,cy);ctx.lineTo(w,cy);ctx.moveTo(cx,0);ctx.lineTo(cx,h);ctx.stroke();
      // circle of radius sqrt(a)
      ctx.strokeStyle=GREEN;ctx.setLineDash([5,4]);ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(cx,cy,Math.sqrt(a)*sc,0,2*Math.PI);ctx.stroke();ctx.setLineDash([]);
      // fundamental parallelogram 0, a, a+(b+ω), b+ω
      const p0=P(0,0),p1=P(a,0),p2=P(a+b,1),p3=P(b,1);
      ctx.fillStyle='rgba(194,98,12,0.16)';ctx.strokeStyle=ACC2;ctx.beginPath();ctx.moveTo(...p0);ctx.lineTo(...p1);ctx.lineTo(...p2);ctx.lineTo(...p3);ctx.closePath();ctx.fill();ctx.stroke();
      // lattice points
      const Ymax=Math.ceil(h/2/(wi*sc))+1, Xmax=Math.ceil(w/2/sc)+Ymax+2;
      for(let y=-Ymax;y<=Ymax;y++)for(let x=-Xmax;x<=Xmax;x++){
        const [X,Y]=P(x,y);if(X<-5||X>w+5||Y<-5||Y>h+5)continue;
        const inL=mod(x-y*b,a)===0; // x+yω ∈ ℤa+ℤ(b+ω)
        ctx.fillStyle=inL?ACC:'#c3c8ce';ctx.beginPath();ctx.arc(X,Y,inL?4.2:2.3,0,2*Math.PI);ctx.fill();
      }
      // basis vectors
      function arrow(x1,y1,x2,y2,col){ctx.strokeStyle=col;ctx.fillStyle=col;ctx.lineWidth=2.2;const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);if(L<1)return;const ux=dx/L,uy=dy/L,hh=Math.min(10,L*0.4);
        ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x2-ux*hh*0.8,y2-uy*hh*0.8);ctx.stroke();ctx.beginPath();ctx.moveTo(x2,y2);ctx.lineTo(x2-ux*hh-uy*hh*0.45,y2-uy*hh+ux*hh*0.45);ctx.lineTo(x2-ux*hh+uy*hh*0.45,y2-uy*hh-ux*hh*0.45);ctx.closePath();ctx.fill();}
      arrow(...p0,...p1,BLUE);arrow(...p0,...p3,BLUE);
      // ω(b+ω) = -n + (b+t)ω
      const qx=-F.n, qy=b+F.t, inQ=mod(qx-qy*b,a)===0;
      const [QX,QY]=P(qx,qy);
      ctx.strokeStyle=inQ?GREEN:RED;ctx.lineWidth=2.5;
      if(inQ){ctx.beginPath();ctx.arc(QX,QY,7.5,0,2*Math.PI);ctx.stroke();}
      else{ctx.beginPath();ctx.moveTo(QX-7,QY-7);ctx.lineTo(QX+7,QY+7);ctx.moveTo(QX+7,QY-7);ctx.lineTo(QX-7,QY+7);ctx.stroke();}
      ctx.font='12px sans-serif';ctx.fillStyle=inQ?GREEN:RED;
      if(QX>0&&QX<w&&QY>0&&QY<h)ctx.fillText('ω·(b+ω)',QX+9,QY-8);
      ctx.fillStyle=BLUE;ctx.fillText('a',p1[0]+4,p1[1]+14);ctx.fillText('b+ω',p3[0]+6,p3[1]-6);
      // text
      let s='ω = '+omegaStr(F)+'; lattice ℤ·'+a+' + ℤ·('+elemStr(F,b,1)+'). N(b+ω) = '+Nb+', ';
      if(!isIdeal){s+=a+' ∤ '+Nb+': not an ideal. The red cross ω·(b+ω) = '+elemStr(F,qx,qy)+' is not in this sublattice.';}
      else{
        s+=a+' | '+Nb+': an ideal (the green circle ω·(b+ω) = '+elemStr(F,qx,qy)+' is still in the sublattice), index = norm = '+a+'.';
        // shortest nonzero element
        let best=null;
        for(let j=-30;j<=30;j++)for(let i=-40;i<=40;i++){if(i===0&&j===0)continue;const x=i*a+j*b,y=j;const nn=normF(F,x,y);if(!best||nn<best[0])best=[nn,x,y];}
        if(best[0]===a)s+=' The circle contains a point of the ideal, '+elemStr(F,best[1],best[2])+' (norm '+a+'), so it is principal: = ('+elemStr(F,best[1],best[2])+').';
        else s+=' The shortest nonzero element of the ideal, '+elemStr(F,best[1],best[2])+', has norm '+best[0]+' > '+a+'; no point of the ideal lies on the circle, so it is not principal.';
      }
      out.textContent=s;
    }
    mkPresets();setAB(2,1);
  });

  // ---------- Demo 3: reduced quadratic forms and class numbers ----------
  GRHW.register('ch19-forms',(root,H)=>{
    let d=-23;
    const ctl=H.el(root,'div','ctl');
    const lab=document.createElement('label');lab.textContent='Discriminant d = ';const inp=document.createElement('input');inp.type='number';inp.value=d;inp.style.width='7em';inp.max=-3;lab.appendChild(inp);ctl.appendChild(lab);
    button(ctl,'Compute',()=>{d=parseInt(inp.value,10);run();});
    inp.addEventListener('change',()=>{d=parseInt(inp.value,10);run();});
    const pre=H.el(root,'div','ctl');H.el(pre,'span',null,'Examples: ');
    for(const v of [-3,-4,-7,-15,-20,-23,-47,-71,-84,-103,-163,-191])button(pre,''+v,()=>{d=v;inp.value=v;run();});
    const out=H.el(root,'div','out');out.style.margin='.3em 0';
    const list=H.el(root,'div','out');list.style.cssText='margin:.3em 0;line-height:1.7';
    const cv=H.canvas(root,720,400);
    function fundamental(d){
      if(mod(d,4)===1){for(let p=2;p*p<=-d;p++)if((-d)%(p*p)===0)return false;return true;}
      if(mod(d,4)===0){const D=d/4;if(!(mod(D,4)===2||mod(D,4)===3))return false;for(let p=2;p*p<=-D;p++)if((-D)%(p*p)===0)return false;return true;}
      return false;
    }
    function forms(d){
      const r=[];
      for(let a=1;3*a*a<=-d;a++)for(let b=-a+1;b<=a;b++){
        if((b*b-d)%(4*a)!==0)continue;const c=(b*b-d)/(4*a);
        if(c<a)continue;if(b<0&&a===c)continue;if(gcd(gcd(a,b),c)!==1)continue;r.push([a,b,c]);
      }
      return r;
    }
    function run(){
      if(!Number.isInteger(d)||d>=0||!(mod(d,4)===0||mod(d,4)===1)||d>-3){out.textContent='Please enter a negative integer d ≤ −3 with d ≡ 0 or 1 (mod 4).';list.textContent='';cv.ctx.clearRect(0,0,cv.w,cv.h);return;}
      if(d<-40000){out.textContent='|d| is too large; please enter |d| ≤ 40000.';return;}
      const fs=forms(d),h=fs.length,fund=fundamental(d);
      let s='d = '+fm(d)+': '+h+' reduced primitive forms, '+(fund?'h(K) = '+h+' (K = ℚ('+sq(mod(d,4)===0?d/4:d)+')).':'d is not a fundamental discriminant (not the discriminant of a quadratic field); this counts classes of primitive forms of discriminant d.');
      if(fund){
        const w=d===-3?6:d===-4?4:2;let S=0;for(let x=1;x<-d;x++)S+=kron(d,x)*x;
        const hf=-w*S/(2*(-d)), L1=2*Math.PI*h/(w*Math.sqrt(-d));
        s+=' Class number formula check: w = '+w+', −(w/2|d|)·Σχ(a)a = '+fm(hf)+'; L(1,χ) = 2πh/(w√|d|) = '+L1.toFixed(6)+'.';
        const pf=primeFactors(d),t=pf.length;
        s+=' Prime factors of d: '+pf.join(', ')+' (t = '+t+'); genus theory: the class group has 2^(t−1) = '+Math.pow(2,t-1)+' elements with c² = 1, '+(t===1?'so h is odd.':'so h is even.');
      }
      out.textContent=s;
      list.textContent='Reduced forms (a, b, c): '+fs.map(f=>'('+f.map(fm).join(', ')+')').join('  ');
      // drawing
      const {ctx,w:W,h:Hh}=cv;ctx.clearRect(0,0,W,Hh);
      const ymax=Math.max(1.6,Math.sqrt(-d)/2*1.12);
      const sc=Math.min(170,(Hh-50)/ymax), ox=W/2, oy=Hh-28;
      const P=(x,y)=>[ox+x*sc,oy-y*sc];
      // fundamental domain
      ctx.fillStyle='rgba(29,78,216,0.08)';ctx.beginPath();ctx.moveTo(...P(-0.5,ymax));ctx.lineTo(...P(-0.5,Math.sqrt(3)/2));
      for(let i=0;i<=40;i++){const th=2*Math.PI/3-Math.PI/3*i/40;ctx.lineTo(...P(Math.cos(th),Math.sin(th)));}
      ctx.lineTo(...P(0.5,ymax));ctx.closePath();ctx.fill();
      ctx.strokeStyle='#999';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(0,oy);ctx.lineTo(W,oy);ctx.stroke();
      ctx.strokeStyle='#bbb';ctx.setLineDash([3,3]);ctx.beginPath();ctx.arc(ox,oy,sc,Math.PI,2*Math.PI);ctx.stroke();ctx.setLineDash([]);
      ctx.strokeStyle=BLUE;ctx.lineWidth=1.6;ctx.beginPath();ctx.arc(ox,oy,sc,-2*Math.PI/3,-Math.PI/3);ctx.stroke();
      for(const x of [-0.5,0.5]){ctx.beginPath();ctx.moveTo(...P(x,Math.sqrt(3)/2));ctx.lineTo(...P(x,ymax));ctx.stroke();}
      ctx.fillStyle=INK;ctx.font='11px sans-serif';ctx.textAlign='center';
      for(const [x,l] of [[-1,'−1'],[-0.5,'−½'],[0,'0'],[0.5,'½'],[1,'1']]){const [X,Y]=P(x,0);if(X>10&&X<W-10)ctx.fillText(l,X,Y+15);}
      ctx.textAlign='right';
      const step=ymax>8?2:1;
      for(let y=step;y<ymax;y+=step){const [X,Y]=P(-Math.max(1.2,0),y);ctx.fillText(y+'i',Math.min(X,ox-0.6*sc-8),Y+4);}
      ctx.textAlign='left';
      ctx.font='12px sans-serif';
      for(const [a,b,c] of fs){
        const x=-b/(2*a),y=Math.sqrt(-d)/(2*a);const [X,Y]=P(x,y);
        ctx.fillStyle=a===1?ACC:GREEN;ctx.beginPath();ctx.arc(X,Y,4.5,0,2*Math.PI);ctx.fill();
        if(h<=14){ctx.textAlign=b>0?'right':'left';ctx.fillText('('+a+','+fm(b)+','+c+')',X+(b>0?-7:7),Y+4);ctx.textAlign='left';}
      }
      ctx.fillStyle='#57606a';ctx.fillText('points τ = (−b+√d)/(2a); brown is the principal form (1, ·, ·); blue region |Re τ| ≤ ½, |τ| ≥ 1',12,18);
    }
    run();
  });
})();
