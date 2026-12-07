// 第 21 章交互演示：p 进树与距离、乘积公式计算器、Hensel 牛顿迭代、p 进指数级数的各项大小
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GREY='#9aa0a6';
  const SUP='⁰¹²³⁴⁵⁶⁷⁸⁹', SUPM='⁻';
  function sup(n){return String(n).split('').map(c=>c==='-'?SUPM:SUP[+c]).join('');}
  function button(parent,label,on){const b=document.createElement('button');b.textContent=label;b.addEventListener('click',on);parent.appendChild(b);return b;}
  function vp(n,p){if(n===0)return Infinity;n=Math.abs(n);let k=0;while(n%p===0){n/=p;k++;}return k;}
  function powStr(p,e){ // p^e 写成分数形式
    if(e===0)return '1'; if(e>0)return '1/'+p+(e>1?sup(e):''); return p+(-e>1?sup(-e):'');}
  function frac(p,v){return v===0?'1':(v>0?('1/'+Math.pow(p,v)):String(Math.pow(p,-v)));}

  // ---------- 演示 1：p 进树 ----------
  GRHW.register('ch21-tree',(root,H)=>{
    const W=720,Hh=400,L=36,R=690,T=40,B=300;
    let p=3,K=3,sel=[0,9,4],ballJ=2;
    const KMAX={2:6,3:4,5:3};
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span','out','素数 p：');
    const pbtn={};
    [2,3,5].forEach(q=>{pbtn[q]=button(ctl,'p = '+q,()=>{p=q;K=Math.min(K,KMAX[p]);if(p===5)K=3;kS.input.max=KMAX[p];kS.set(K);});});
    const kS=H.slider(root,'层数 k（画出 0 … pᵏ−1）',2,KMAX[p],1,K,v=>{K=v;const N=Math.pow(p,K);sel=sel.filter(x=>x<N);if(sel.length===0)sel=[0];bS.input.max=K;if(ballJ>K)ballJ=K;bS.set(ballJ);});
    const bS=H.slider(root,'球的半径 p^(−j)，j =',0,K,1,ballJ,v=>{ballJ=v;draw();});
    const cv=H.canvas(root,W,Hh);const ctx=cv.ctx;
    const o1=H.el(root,'div','out'),o2=H.el(root,'div','out'),o3=H.el(root,'div','out');
    H.el(root,'div','out','点击叶子选点（最多三个，第四次点击重新开始）。第一个点 A 所在的绿色子树就是球 B(A, p^(−j))；换任何一点当中心，球不变。');
    function idx(n){let s=0;for(let i=0;i<K;i++){s=s*p+Math.floor(n/Math.pow(p,i))%p;}return s;}
    function leafX(n){const N=Math.pow(p,K);return L+(R-L)*(idx(n)+0.5)/N;}
    function nodeX(r,j){const N=Math.pow(p,K),m=Math.pow(p,j);let s=0,c=0;for(let n=r;n<N;n+=m){s+=leafX(n);c++;}return s/c;}
    function y(j){return T+(B-T)*j/K;}
    function draw(){
      const N=Math.pow(p,K);
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      for(const q in pbtn)pbtn[q].style.fontWeight=(+q===p)?'bold':'normal';
      // 球
      if(sel.length){const A=sel[0],m=Math.pow(p,ballJ),r=A%m;let x0=1e9,x1=-1e9;for(let n=r;n<N;n+=m){x0=Math.min(x0,leafX(n));x1=Math.max(x1,leafX(n));}
        ctx.fillStyle='rgba(47,143,70,0.10)';ctx.strokeStyle='rgba(47,143,70,0.6)';ctx.lineWidth=1.2;
        const yy=y(ballJ)-14;ctx.beginPath();if(ctx.roundRect)ctx.roundRect(x0-8,yy,x1-x0+16,B-yy+30,8);else ctx.rect(x0-8,yy,x1-x0+16,B-yy+30);ctx.fill();ctx.stroke();}
      // 边
      ctx.strokeStyle='#c8c8c8';ctx.lineWidth=1;
      for(let j=0;j<K;j++){const m=Math.pow(p,j);for(let r=0;r<m;r++)for(let d=0;d<p;d++){ctx.beginPath();ctx.moveTo(nodeX(r,j),y(j));ctx.lineTo(nodeX(r+d*m,j+1),y(j+1));ctx.stroke();}}
      const cols=[ACC2,BLUE,ACC];
      sel.slice().reverse().forEach((n,ii)=>{const i=sel.length-1-ii;ctx.strokeStyle=cols[i];ctx.lineWidth=3-i*0.5;for(let j=0;j<K;j++){const m=Math.pow(p,j),m2=m*p;ctx.beginPath();ctx.moveTo(nodeX(n%m,j),y(j));ctx.lineTo(nodeX(n%m2,j+1),y(j+1));ctx.stroke();}});
      // 节点
      ctx.fillStyle=INK;for(let j=0;j<K;j++){const m=Math.pow(p,j);if(m>60)continue;for(let r=0;r<m;r++){ctx.beginPath();ctx.arc(nodeX(r,j),y(j),2.5,0,7);ctx.fill();}}
      // 层标
      ctx.font='11px sans-serif';ctx.fillStyle='#777';ctx.textAlign='left';
      for(let j=0;j<=K;j++){ctx.fillText('第 '+j+' 层',2,y(j)-6);}
      // 叶子
      const sp=(R-L)/N;ctx.textAlign='center';
      for(let n=0;n<N;n++){const x=leafX(n),i=sel.indexOf(n);ctx.fillStyle=i>=0?cols[i]:INK;ctx.beginPath();ctx.arc(x,B,i>=0?5:Math.min(3.5,sp/2.5),0,7);ctx.fill();
        if(sp>=11||i>=0){ctx.font=(i>=0?'bold ':'')+(sp>=16?'11px':'9px')+' sans-serif';ctx.fillText(String(n),x,B+(i>=0&&sp<11?30:17)+(sp<16&&sp>=11&&idx(n)%2?11:0));}}
      // 选中点之间的公共节点
      for(let a=0;a<sel.length;a++)for(let b=a+1;b<sel.length;b++){const v=Math.min(vp(sel[a]-sel[b],p),K);const m=Math.pow(p,v);ctx.fillStyle=GREEN;ctx.beginPath();ctx.arc(nodeX(sel[a]%m,v),y(v),5,0,7);ctx.fill();}
      // 文字
      const names=['A','B','C'];
      o1.textContent='选中：'+sel.map((n,i)=>names[i]+' = '+n+'（'+p+' 进各位，从低到高：'+digits(n).join(' ')+'）').join('；');
      if(sel.length>=2){const ds=[];const parts=[];
        for(let a=0;a<sel.length;a++)for(let b=a+1;b<sel.length;b++){const v=vp(sel[a]-sel[b],p);ds.push(v);parts.push('|'+names[a]+'−'+names[b]+'|'+sub(p)+' = '+frac(p,v)+'（'+(sel[a]-sel[b])+' 含 '+p+sup(v)+'）');}
        o2.textContent=parts.join('；');
        if(sel.length===3){const s=ds.slice().sort((a,b)=>a-b);// 小的 v = 大的距离
          o3.textContent='三边按 '+p+' 进距离从大到小：'+s.map(v=>frac(p,v)).join(' ≥ ')+(s[0]===s[1]?'。最长的两条边相等：等腰三角形（强三角不等式的推论）。':'。');}
        else o3.textContent='再点一个叶子，看三角形的三条边。路径分开前的最后一个公共节点（绿色）在第 v 层，距离就是 1/'+p+'^v。';
      } else {o2.textContent='';o3.textContent='再点一个叶子。';}
      if(sel.length){const A=sel[0],m=Math.pow(p,ballJ);const mem=[];for(let n=A%m;n<N;n+=m)mem.push(n);
        o3.textContent+=' 球 B(A, '+powStr(p,ballJ)+') = {n : n ≡ '+(A%m)+' (mod '+m+')} 在图中有 '+mem.length+' 个点'+(mem.length<=12?'：'+mem.join(', '):'')+'。';}
    }
    function sub(p){return '₀₁₂₃₄₅₆₇₈₉'[p]||'_'+p;}
    function digits(n){const d=[];for(let i=0;i<K;i++){d.push(Math.floor(n/Math.pow(p,i))%p);}return d;}
    cv.c.addEventListener('click',e=>{const r=cv.c.getBoundingClientRect();const x=(e.clientX-r.left)*W/r.width,yy=(e.clientY-r.top)*Hh/r.height;
      if(yy<B-25)return;const N=Math.pow(p,K);let best=-1,bd=1e9;for(let n=0;n<N;n++){const d=Math.abs(leafX(n)-x);if(d<bd){bd=d;best=n;}}
      if(best<0||bd>Math.max(6,(R-L)/N))return;if(sel.length>=3)sel=[];if(sel.indexOf(best)<0)sel.push(best);draw();});
    kS.fire();
  });

  // ---------- 演示 2：乘积公式计算器 ----------
  function factorBig(n){ // n>0 BigInt，n<10¹² 时试除到 1e6 即可完全分解（剩下的 >1 部分必为素数）
    const f=[];let m=n;for(let p=2n;p<=1000000n&&p*p<=m;p+=(p===2n?1n:2n)){if(m%p===0n){let k=0;while(m%p===0n){m/=p;k++;}f.push([p,k]);}}
    if(m>1n)f.push([m,1]);return f;}
  function gcdB(a,b){a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a;}
  GRHW.register('ch21-product',(root,H)=>{
    const W=720,Hh=250;
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span','out','有理数 x =');
    const inp=document.createElement('input');inp.type='text';inp.value='2401/17424';inp.size=16;ctl.appendChild(inp);
    button(ctl,'计算',()=>run());
    ['-12/35','600/49','2401/17424','1024','3/2'].forEach(s=>button(ctl,s,()=>{inp.value=s;run();}));
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')run();});
    const cv=H.canvas(root,W,Hh);const ctx=cv.ctx;const out=H.el(root,'div','out');
    function parse(s){s=s.replace(/\s/g,'').replace('−','-');const m=s.match(/^(-?\d{1,12})(?:\/(\d{1,12}))?$/);if(!m)return null;let a=BigInt(m[1]),b=BigInt(m[2]||'1');if(b===0n||a===0n)return null;const g=gcdB(a,b);return [a/g,b/g];}
    function run(){
      const q=parse(inp.value);if(!q){out.textContent='请输入非零有理数 a/b（分子分母各不超过 12 位，以保证试除到 10⁶ 能完全分解）。';ctx.clearRect(0,0,W,Hh);return;}
      const [a,b]=q;const A=a<0n?-a:a;
      const rows=[];// [名称, log10|x|_v, 文本]
      const absx=Number(A)/Number(b);
      rows.push(['∞',Math.log10(Number(A))-Math.log10(Number(b)),(b===1n||String(A).length+String(b).length<8)?((b===1n?String(A):A+'/'+b)+(b===1n?'':' ≈ '+fmtNum(absx))):'≈ '+fmtNum(absx)]);
      const fa=factorBig(A),fb=factorBig(b);const pr=[];fa.forEach(([p,k])=>pr.push([p,k]));fb.forEach(([p,k])=>pr.push([p,-k]));pr.sort((x,y)=>x[0]<y[0]?-1:1);
      pr.forEach(([p,k])=>{rows.push([String(p),-k*Math.log10(Number(p)),k>0?('1/'+p+(k>1?sup(k):'')):(p+(-k>1?sup(-k):''))]);});
      // 画条形图
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      const n=rows.length,mx=Math.max(1,...rows.map(r=>Math.abs(r[1])));const y0=Hh/2+5,sc=(Hh/2-40)/mx;
      const bw=Math.min(70,(W-80)/n-10);
      ctx.strokeStyle='#999';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(30,y0);ctx.lineTo(W-10,y0);ctx.stroke();
      ctx.font='11px sans-serif';ctx.fillStyle='#777';ctx.textAlign='left';ctx.fillText('log₁₀|x|_v',4,14);
      let cum=0;
      rows.forEach((r,i)=>{const x=50+i*(bw+10);const h=r[1]*sc;ctx.fillStyle=i===0?BLUE:(r[1]<0?ACC2:GREEN);
        ctx.fillRect(x,h>0?y0-h:y0,bw,Math.abs(h)||1);
        ctx.fillStyle=INK;ctx.textAlign='center';ctx.font='bold 12px sans-serif';ctx.fillText('v = '+r[0],x+bw/2,h>0?y0+16:y0-8);
        ctx.font='11px sans-serif';ctx.fillText(r[2].length>18?r[2].slice(0,18)+'…':r[2],x+bw/2,h>0?y0-h-6:y0-h+14);cum+=r[1];});
      out.textContent='在 '+n+' 个位上 |x|_v ≠ 1（其余所有素数处 |x|_p = 1）。各条高度（log₁₀）之和 = '+cum.toFixed(10).replace(/^-?0\.0+$/,'0')+'，所以 ∏_v |x|_v = 1。蓝色是实数绝对值，橙色是“可除性”让它变小的素数，绿色是分母让它变大的素数。';
    }
    function fmtNum(x){if(x>=1e5||x<1e-4)return x.toExponential(4);return (+x.toPrecision(6)).toString();}
    run();

    // 第二部分：可除性对大小
    H.el(root,'div','out','—— 可除性对大小：要求非零整数 N 被 2^a₂·3^a₃·5^a₅·7^a₇ 整除，并且 |N| ≤ A ——');
    const ex={2:3,3:2,5:1,7:0};let logA=4;
    const sls=[];[2,3,5,7].forEach(p=>{sls.push(H.slider(root,'a'+p+' =',0,8,1,ex[p],v=>{ex[p]=v;draw2();}));});
    sls.push(H.slider(root,'上界 A = 10 的幂：log₁₀ A =',0,8,0.5,logA,v=>{logA=v;draw2();}));
    const cv2=H.canvas(root,W,150);const c2=cv2.ctx;const out2=H.el(root,'div','out');
    function draw2(){
      let M=1;for(const p in ex)M*=Math.pow(+p,ex[p]);const lM=Math.log10(M);
      c2.clearRect(0,0,W,150);c2.fillStyle='#fcfcfa';c2.fillRect(0,0,W,150);
      const sc=(W-120)/9;const x0=60;
      c2.font='12px sans-serif';c2.textAlign='left';
      c2.fillStyle=ACC2;c2.fillRect(x0,30,lM*sc,26);c2.fillStyle=INK;c2.fillText('可除性要求：log₁₀ ∏ p^a = '+lM.toFixed(3)+'（这是 |N| 的最小可能值 '+M+' 的对数）',x0,24);
      c2.fillStyle=BLUE;c2.fillRect(x0,92,logA*sc,26);c2.fillStyle=INK;c2.fillText('大小上界：log₁₀ A = '+logA,x0,86);
      c2.strokeStyle='#999';c2.beginPath();c2.moveTo(x0,128);c2.lineTo(x0+9*sc,128);c2.stroke();
      for(let t=0;t<=9;t++){c2.fillText(String(t),x0+t*sc-3,143);}
      const ok=M<=Math.pow(10,logA);
      out2.innerHTML='';out2.textContent=(ok?'可以：N = '+M+' 满足两个要求。':'不可能：任何被 '+M+' 整除的非零整数都有 |N| ≥ '+M+' > A。')+' 用乘积公式说：∏_p |N|_p ≤ B = 1/'+M+'，|N|_∞ ≤ A，而 1 = |N|_∞·∏_p|N|_p ≤ AB，所以必须 A ≥ '+M+'。橙条必须不长于蓝条。';
    }
    sls.forEach(t=>t.fire());
  });

  // ---------- 演示 3：Hensel 牛顿迭代 ----------
  function modB(a,m){a%=m;return a<0n?a+m:a;}
  function invB(a,m){let [r0,r1]=[modB(a,m),m],[s0,s1]=[1n,0n];while(r1){const q=r0/r1;[r0,r1]=[r1,r0-q*r1];[s0,s1]=[s1,s0-q*s1];}return modB(s0,m);}
  GRHW.register('ch21-hensel',(root,H)=>{
    let p=7,a=2,branch=0,steps=0;const MAXS=5;
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span','out','p：');const pb={};
    [3,5,7,11,13].forEach(q=>{pb[q]=button(ctl,String(q),()=>{p=q;reset();});});
    const aS=H.slider(root,'a =',-20,30,1,a,v=>{a=v;reset();});
    const ctl2=H.el(root,'div','ctl');
    const bNext=button(ctl2,'牛顿一步（精度翻倍）',()=>{if(steps<MAXS){steps++;draw();}});
    button(ctl2,'走到底',()=>{steps=MAXS;draw();});
    button(ctl2,'重来',()=>{steps=0;draw();});
    const bBr=button(ctl2,'换另一个根',()=>{branch=1-branch;steps=0;draw();});
    const o0=H.el(root,'div','out');
    const cv=H.canvas(root,720,150);const ctx=cv.ctx;
    const tbl=document.createElement('table');tbl.style.fontSize='0.82em';tbl.style.borderCollapse='collapse';tbl.style.margin='0.4em 0';root.appendChild(tbl);
    function reset(){steps=0;branch=0;draw();}
    function legendre(a,p){const r=((a%p)+p)%p;if(r===0)return 0;let x=1;for(let i=0;i<(p-1)/2;i++)x=(x*r)%p;return x===1?1:-1;}
    function draw(){
      for(const q in pb)pb[q].style.fontWeight=(+q===p)?'bold':'normal';
      ctx.clearRect(0,0,720,150);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,720,150);tbl.innerHTML='';
      const L=legendre(a,p);
      if(L===0){o0.textContent=p+' 整除 '+a+'：这里不讨论（Hensel 引理要求 f′(a₀)=2a₀ 不被 p 整除）。换一个 a。';bNext.disabled=true;return;}
      if(L===-1){o0.textContent='Legendre 符号 ('+a+'/'+p+') = −1：x² ≡ '+a+' (mod '+p+') 无解，所以 √'+a+' 不在 ℚ_'+p+' 中（若 x² = '+a+'，则 |x|='+'1，取 x 的个位就得到模 '+p+' 的平方根）。换一个 a 或 p。';bNext.disabled=true;
        ctx.fillStyle=INK;ctx.font='13px sans-serif';ctx.fillText('模 '+p+' 的非零平方：'+[...new Set(Array.from({length:p-1},(_,i)=>((i+1)*(i+1))%p))].sort((x,y)=>x-y).join(', ')+'；'+(((a%p)+p)%p)+' 不在其中。',20,70);return;}
      bNext.disabled=steps>=MAXS;
      const r0s=[];for(let x=1;x<p;x++)if((x*x-a)%p===0||((x*x-a)%p+p)%p===0)r0s.push(x);
      const x0=r0s[branch%r0s.length];
      o0.textContent='('+a+'/'+p+') = 1，模 '+p+' 的平方根是 '+r0s.join(' 和 ')+'。从 a₀ = '+x0+' 出发，迭代 aₙ₊₁ = aₙ − (aₙ² − '+a+')/(2aₙ)，每步在模 '+p+'^(2ⁿ⁺¹) 下计算。';
      const P=BigInt(p),A=BigInt(a);let x=BigInt(x0);const hist=[[0,x,1]];
      for(let n=0;n<steps;n++){const prec=2**(n+1);const m=P**BigInt(prec);x=modB(x-(x*x-A)*invB(2n*x,m),m);hist.push([n+1,x,prec]);}
      // 数字条
      const prec=hist[hist.length-1][2];const prevPrec=hist.length>1?hist[hist.length-2][2]:0;
      let y=x;const dg=[];for(let i=0;i<32;i++){dg.push(Number(y%P));y/=P;}
      const bw=20;ctx.font='11px sans-serif';ctx.textAlign='center';
      ctx.fillStyle='#777';ctx.textAlign='left';ctx.fillText('√'+a+' 在 ℤ_'+p+' 中的各位数字 a₀ a₁ a₂ …（从低位到高位），已确定 '+prec+' 位：',10,18);ctx.textAlign='center';
      for(let i=0;i<32;i++){const xx=40+i*bw,yy=34;const known=i<prec;ctx.fillStyle=known?(i>=prevPrec&&steps>0?'rgba(194,98,12,0.25)':'rgba(29,78,216,0.12)'):'#f2f2f2';ctx.fillRect(xx,yy,bw-2,30);
        ctx.fillStyle=known?INK:'#bbb';ctx.font='bold 13px sans-serif';ctx.fillText(known?String(dg[i]):'?',xx+bw/2-1,yy+20);ctx.font='9px sans-serif';ctx.fillStyle='#888';ctx.fillText(String(i),xx+bw/2-1,yy+44);}
      // 精度图
      ctx.fillStyle='#777';ctx.textAlign='left';ctx.font='11px sans-serif';ctx.fillText('已知位数：',10,104);
      hist.forEach(([n,,pr],i)=>{const xx=80+i*120;ctx.fillStyle=i===hist.length-1?ACC2:BLUE;ctx.fillRect(xx,90,Math.min(110,pr*3.4),16);ctx.fillStyle=INK;ctx.fillText('第 '+n+' 步：'+pr+' 位',xx,124);});
      ctx.fillStyle='#777';ctx.fillText('逐位提升每步只得 1 位；牛顿法每步翻倍：1, 2, 4, 8, 16, 32。',10,143);
      // 表格
      const hd=document.createElement('tr');['步 n','模数','aₙ（十进制，取模后）','aₙ 的各位（低位 → 高位）'].forEach(t=>{const th=document.createElement('th');th.textContent=t;th.style.padding='2px 10px';th.style.borderBottom='1px solid #ccc';hd.appendChild(th);});tbl.appendChild(hd);
      hist.forEach(([n,v,pr])=>{const tr=document.createElement('tr');let z=v;const ds=[];for(let i=0;i<pr;i++){ds.push(String(z%P));z/=P;}
          const vs=String(v);const cells=[String(n),p+'^'+pr,(vs.length>30?vs.slice(0,30)+'…':vs),ds.join(' ')];
          cells.forEach(t=>{const td=document.createElement('td');td.textContent=t;td.style.padding='2px 10px';td.style.fontFamily='monospace';tr.appendChild(td);});tbl.appendChild(tr);});
      bBr.disabled=false;
    }
    aS.fire();steps=3;draw();
  });

  // ---------- 演示 4：p 进指数级数各项的大小 ----------
  GRHW.register('ch21-exp',(root,H)=>{
    const W=720,Hh=320;let p=3,v=1,NMAX=60;
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span','out','p：');const pb={};
    [2,3,5,7].forEach(q=>{pb[q]=button(ctl,String(q),()=>{p=q;draw();});});
    const vS=H.slider(root,'12·v_p(x) =（v 可取分数）',1,30,1,12,t=>{v=t/12;draw();});
    const cv=H.canvas(root,W,Hh);const ctx=cv.ctx;const out=H.el(root,'div','out');
    function vfact(n,p){let s=0,q=p;while(q<=n){s+=Math.floor(n/q);q*=p;}return s;}
    function draw(){
      for(const q in pb)pb[q].style.fontWeight=(+q===p)?'bold':'normal';
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      const pts=[];for(let n=1;n<=NMAX;n++)pts.push([n,n*v-vfact(n,p)]);
      const ymax=Math.max(4,...pts.map(q=>q[1]))*1.05,ymin=Math.min(-1,...pts.map(q=>q[1]))-0.3;
      const X0=50,X1=W-20,Y0=Hh-35,Y1=20;const sx=n=>X0+(X1-X0)*n/NMAX,sy=t=>Y0-(Y0-Y1)*(t-ymin)/(ymax-ymin);
      ctx.strokeStyle='#bbb';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(X0,sy(0));ctx.lineTo(X1,sy(0));ctx.stroke();
      ctx.beginPath();ctx.moveTo(X0,Y0);ctx.lineTo(X0,Y1);ctx.stroke();
      ctx.font='11px sans-serif';ctx.fillStyle='#666';ctx.textAlign='center';
      for(let n=10;n<=NMAX;n+=10)ctx.fillText(String(n),sx(n),Y0+14);ctx.fillText('n',X1-5,Y0+28);
      ctx.textAlign='right';const st=Math.max(1,Math.ceil((ymax-ymin)/8));for(let t=Math.ceil(ymin/st)*st;t<=ymax;t+=st)ctx.fillText(String(t),X0-5,sy(t)+4);
      // 下界直线 n v − (n−1)/(p−1)
      const lb=n=>n*v-(n-1)/(p-1);
      ctx.strokeStyle=GREEN;ctx.setLineDash([5,4]);ctx.beginPath();ctx.moveTo(sx(1),sy(lb(1)));ctx.lineTo(sx(NMAX),sy(lb(NMAX)));ctx.stroke();ctx.setLineDash([]);
      // p 的幂处
      for(let q=p;q<=NMAX;q*=p){ctx.strokeStyle='rgba(138,59,18,0.25)';ctx.beginPath();ctx.moveTo(sx(q),Y0);ctx.lineTo(sx(q),Y1);ctx.stroke();ctx.fillStyle=ACC;ctx.textAlign='center';ctx.fillText(p+sup(Math.round(Math.log(q)/Math.log(p))),sx(q),Y1-4);}
      pts.forEach(([n,t])=>{const isP=Math.abs(lb(n)-t)<1e-9;ctx.fillStyle=isP?ACC2:BLUE;ctx.beginPath();ctx.arc(sx(n),sy(t),isP?4:3,0,7);ctx.fill();});
      ctx.textAlign='right';ctx.fillStyle=GREEN;ctx.fillText('绿虚线：n·v − (n−1)/(p−1)，由 v_p(n!) ≤ (n−1)/(p−1) 得到的下界；橙点是取等号的 n = 1, p, p², …',X1-4,Y0-26);
      ctx.fillStyle=BLUE;ctx.fillText('蓝点：v_p(xⁿ/n!) = n·v − v_p(n!)',X1-4,Y0-10);
      const thr=1/(p-1);const conv=v>thr+1e-12;
      out.textContent='v = '+(+v.toFixed(4))+'，门槛 1/(p−1) = '+(+thr.toFixed(4))+'。'+(conv?'v 大于门槛：各项的 p 进赋值趋于 +∞，级数 Σ xⁿ/n! 在 p 进意义下收敛。':'v 不超过门槛：在 n = pᵏ 处，项的赋值停在 ≤ 1/(p−1)，项不趋于 0，级数发散。')+'（在 ℚ_'+p+' 本身里 v 只能取整数；分数 v 出现在扩张里，例如 v('+p+'^(1/2)) = 1/2。）';
    }
    vS.fire();
  });
})();
