// 第 24 章交互演示：质量公式计算器、p-邻居图与 Hecke 矩阵、有限表格上的 Hecke 作用
(function(){
  const INK='#1f2328', ACC='#8a3b12', ACC2='#c2620c', BLUE='#1d4ed8', GREEN='#2f8f46', GREY='#9aa0a6';
  const COLS=[ACC2,BLUE,GREEN];
  function button(parent,label,on){const b=document.createElement('button');b.textContent=label;
    b.style.cssText='font-size:.85em;padding:.15em .6em;margin:0 .3em .2em 0;border:1px solid #bbb;border-radius:5px;background:#f6f6f6;cursor:pointer';
    b.addEventListener('click',on);parent.appendChild(b);return b;}
  function pick(bs,k){bs.forEach((b,i)=>{b.style.background=i===k?'#fde7d6':'#f6f6f6';b.style.fontWeight=i===k?'bold':'normal';});}
  // ---------- BigInt 分数 ----------
  const bgcd=(a,b)=>{a=a<0n?-a:a;b=b<0n?-b:b;while(b){[a,b]=[b,a%b];}return a;};
  function Fr(n,d){n=BigInt(n);d=BigInt(d===undefined?1:d);if(d<0n){n=-n;d=-d;}const g=bgcd(n,d)||1n;return {n:n/g,d:d/g};}
  const fmul=(x,y)=>Fr(x.n*y.n,x.d*y.d), fadd=(x,y)=>Fr(x.n*y.d+y.n*x.d,x.d*y.d);
  const fabs=x=>Fr(x.n<0n?-x.n:x.n,x.d);
  const feq=(x,y)=>x.n===y.n&&x.d===y.d;
  function blog10(b){if(b<0n)b=-b;const s=b.toString();const k=Math.min(15,s.length);return Math.log10(+s.slice(0,k))+(s.length-k);}
  const flog10=x=>blog10(x.n)-blog10(x.d);
  function sci(l){const e=Math.floor(l),m=Math.pow(10,l-e);return m.toFixed(3)+' × 10^'+e;}
  function fstr(x,maxlen){const s=x.n.toString()+(x.d===1n?'':'/'+x.d.toString());if(!maxlen||s.length<=maxlen)return s;return '≈ '+sci(flog10(x));}
  const fact=n=>{let r=1n;for(let i=2n;i<=BigInt(n);i++)r*=i;return r;};
  const fmtInt=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,',');

  // ---------- 两个亏格的数据（python 计算，见正文 24.5 节） ----------
  const W8=696729600n;
  const GENERA=[
    {name:'秩 16 偶幺模，p = 2',p:2,cls:['E₈⊕E₈','D₁₆⁺'],aut:[2n*W8*W8,(2n**15n)*fact(16)],autTxt:['2·696729600²','2¹⁵·16!'],
     T:[[14670,18225],[12870,20025]],N:32895,ell:691,
     eig:[{lam:32895,u:[1,1]},{lam:1800,u:[405,-286]}],
     inv:'区分方法：根系（480 个根）连成一块还是两块',
     extra:['E₈⊕E₈ 的 32895 个 2-邻居按 v=(v₁,v₂) 的类型：(迷向,0) 或 (0,迷向) 270 个 → E₈⊕E₈；(根类,根类) 120×120 = 14400 个 → E₈⊕E₈；(迷向,迷向) 135×135 = 18225 个 → D₁₆⁺。',
            'D₁₆⁺ 这一行可以不数：由 T₂₁·|Aut E₈⊕E₈| = T₁₂·|Aut D₁₆⁺| 解出 T₂₁ = 12870，再用行和 32895 得 T₂₂ = 20025（程序直接穷举 D₁₆⁺ 的 32895 个邻居，结果相同）。']},
    {name:'秩 12 奇幺模（ℤ¹² 的亏格），p = 3',p:3,cls:['ℤ¹²','E₈⊕ℤ⁴','D₁₂⁺'],aut:[(2n**12n)*fact(12),W8*384n,(2n**11n)*fact(12)],autTxt:['2¹²·12!','696729600·2⁴·4!','2¹¹·12!'],
     T:[[30448,56320,2048],[7680,65776,15360],[1024,56320,31472]],N:88816,ell:31,
     eig:[{lam:88816,u:[1,1,1]},{lam:29424,u:[-2,0,1]},{lam:9456,u:[22,-9,22]}],
     inv:'区分方法：范数 1 向量的个数（24、8、0）',
     extra:['对每个格穷举 L/3L 中全部 88816 条迷向直线，构造邻居 L′ = L_v + ℤ·v/3，数 L′ 中范数 1 的向量（24 → ℤ¹²，8 → E₈⊕ℤ⁴，0 → D₁₂⁺）。','三行都是直接数出来的；对称恒等式是独立的检验。']}
  ];

  // ---------- 演示 1：质量公式 ----------
  GRHW.register('ch24-mass',(root,H)=>{
    const B={2:[1,6],4:[-1,30],6:[1,42],8:[-1,30],10:[5,66],12:[-691,2730],14:[7,6],16:[-3617,510],18:[43867,798],20:[-174611,330],22:[854513,138],24:[-236364091,2730],26:[8553103,6],28:[-23749461029,870],30:[8615841276005,14322]};
    const bern=k=>Fr(BigInt(B[k][0]),BigInt(B[k][1]));
    const ctl=H.el(root,'div','ctl');H.el(ctl,'span','out','秩 n：');
    const ns=[8,16,24,32];let n=16;const bs=ns.map((m,k)=>button(ctl,'n = '+m,()=>{n=m;pick(bs,k);draw();}));
    const cv=H.canvas(root,720,250);const ctx=cv.ctx;
    const o1=H.el(root,'div','out'),o2=H.el(root,'div','out'),o3=H.el(root,'div','out');
    function draw(){
      // 因子：|B_{n/2}|/n，以及 |B_{2j}|/(4j)，j=1..n/2-1
      const fac=[{lab:'|B'+(n/2)+'|/'+n,v:fmul(fabs(bern(n/2)),Fr(1,n))}];
      for(let j=1;j<n/2;j++)fac.push({lab:'|B'+(2*j)+'|/'+(4*j),v:fmul(fabs(bern(2*j)),Fr(1,4*j))});
      let cum=Fr(1),cums=[];fac.forEach(f=>{cum=fmul(cum,f.v);cums.push(cum);});
      const W=720,Hh=250,L=60,R=700,T=24,Bm=200;
      ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      const logs=cums.map(flog10),flog=fac.map(f=>flog10(f.v));
      let lo=Math.min(0,...logs,...flog),hi=Math.max(0,...logs,...flog);lo=Math.floor(lo-0.5);hi=Math.ceil(hi+0.5);
      const y=v=>Bm-(v-lo)/(hi-lo)*(Bm-T);const step=(R-L)/fac.length;
      ctx.strokeStyle='#ddd';ctx.fillStyle='#666';ctx.font='11px sans-serif';ctx.textAlign='right';
      const gstep=(hi-lo)>30?10:((hi-lo)>12?4:2);
      for(let g=Math.ceil(lo/gstep)*gstep;g<=hi;g+=gstep){ctx.beginPath();ctx.moveTo(L,y(g));ctx.lineTo(R,y(g));ctx.stroke();ctx.fillText('10^'+g,L-4,y(g)+4);}
      ctx.strokeStyle='#999';ctx.beginPath();ctx.moveTo(L,y(0));ctx.lineTo(R,y(0));ctx.stroke();
      fac.forEach((f,i)=>{const x=L+step*(i+0.5);ctx.fillStyle=i===0?'rgba(138,59,18,0.55)':'rgba(29,78,216,0.35)';
        const y0=y(0),y1=y(flog[i]);ctx.fillRect(x-step*0.3,Math.min(y0,y1),step*0.6,Math.abs(y1-y0));
        if(fac.length<=12||i%2===0){ctx.save();ctx.translate(x,Bm+8);ctx.rotate(-Math.PI/5);ctx.textAlign='right';ctx.fillStyle='#444';ctx.fillText(f.lab,0,8);ctx.restore();}});
      ctx.strokeStyle=ACC2;ctx.lineWidth=2.2;ctx.beginPath();logs.forEach((l,i)=>{const x=L+step*(i+0.5);if(i===0)ctx.moveTo(x,y(l));else ctx.lineTo(x,y(l));});ctx.stroke();
      logs.forEach((l,i)=>{ctx.fillStyle=ACC2;ctx.beginPath();ctx.arc(L+step*(i+0.5),y(l),3,0,7);ctx.fill();});
      ctx.lineWidth=1;ctx.fillStyle=INK;ctx.textAlign='left';ctx.font='12px sans-serif';
      ctx.fillText('柱：每个因子的大小（对数刻度）；橙线：逐个乘起来的部分积，最后一点就是质量',L,14);
      o1.textContent='质量公式右边 '+((cum.n.toString().length+cum.d.toString().length>90)?'≈ '+sci(flog10(cum))+'（精确分数的分子分母太长，不全部显示）':'= '+fstr(cum)+'  ≈ '+sci(flog10(cum)));
      if(n===8){const s=Fr(1n,W8);o2.textContent='已知的类：E₈，1/|Aut| = 1/696729600。';
        o3.textContent=feq(s,cum)?'两边相等 ⇒ 亏格里只有 E₈ 一类（再有别的类，质量就不够分了）。':'不相等？';}
      else if(n===16){const a1=2n*W8*W8,a2=(2n**15n)*fact(16);const s1=Fr(1n,a1),s=fadd(s1,Fr(1n,a2));
        o2.textContent='已知的类：E₈⊕E₈ 贡献 1/'+fmtInt(a1)+'，D₁₆⁺ 贡献 1/'+fmtInt(a2)+'；和 = '+fstr(s)+'。';
        o3.textContent=(feq(s,cum)?'两边精确相等 ⇒ 恰有这两类。':'不相等？')+' 分子 691 来自 B₁₂ = −691/2730。';}
      else if(n===24){const co0=8315553613086720000n;const share=fmul(Fr(1n,co0),Fr(cum.d,cum.n));
        o2.textContent='秩 24 恰有 24 个类（Niemeier 格，其中之一是 Leech 格，|Aut| = |Co₀| = '+fmtInt(co0)+'）。';
        o3.textContent='Leech 格占总质量的比例 ≈ '+sci(flog10(share))+'：对称越多的格，在质量里的份额越小。';}
      else{const lb=fmul(cum,Fr(2));o2.textContent='秩 32 的类没有人列全。每个格都有对称 −1，所以每项 1/|Aut| ≤ 1/2。';
        o3.textContent='于是类数 ≥ 2·质量 ≈ '+sci(flog10(lb))+'：至少八千万个类。';}
    }
    pick(bs,1);draw();
  });

  // ---------- 演示 2：邻居图 ----------
  GRHW.register('ch24-neighbors',(root,H)=>{
    let gi=0,sel=0;
    const ctl=H.el(root,'div','ctl');const bs=GENERA.map((g,k)=>button(ctl,g.name,()=>{gi=k;sel=0;pick(bs,k);draw();}));
    const cv=H.canvas(root,720,340);const ctx=cv.ctx;const c=cv.c;
    const o1=H.el(root,'div','out'),o2=H.el(root,'div','out'),o3=H.el(root,'div','out');
    const tbl=H.el(root,'div','out');const o4=H.el(root,'div','out');
    H.el(root,'div','out','点击图中的圆圈（类）选中它。');
    function pos(g){const h=g.cls.length;if(h===2)return [[150,180],[390,180]];return [[270,100],[130,278],[410,278]];}
    function arrow(x0,y0,x1,y1,curv,col,w,label,lcol){
      const mx=(x0+x1)/2,my=(y0+y1)/2,dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);const nx=-dy/len,ny=dx/len;
      const cx=mx+nx*curv,cy=my+ny*curv;
      ctx.strokeStyle=col;ctx.lineWidth=w;ctx.beginPath();ctx.moveTo(x0,y0);ctx.quadraticCurveTo(cx,cy,x1,y1);ctx.stroke();
      const t=0.999,ax=2*(1-t)*(cx-x0)+2*t*(x1-cx),ay=2*(1-t)*(cy-y0)+2*t*(y1-cy),al=Math.hypot(ax,ay);
      const ux=ax/al,uy=ay/al;ctx.fillStyle=col;ctx.beginPath();ctx.moveTo(x1,y1);ctx.lineTo(x1-10*ux+5*uy,y1-10*uy-5*ux);ctx.lineTo(x1-10*ux-5*uy,y1-10*uy+5*ux);ctx.closePath();ctx.fill();
      const lx=0.25*x0+0.5*cx+0.25*x1,ly=0.25*y0+0.5*cy+0.25*y1;
      ctx.font=(w>2?'bold ':'')+'13px sans-serif';ctx.textAlign='center';ctx.fillStyle='#fcfcfa';const tw=ctx.measureText(label).width;ctx.fillRect(lx-tw/2-3,ly-11,tw+6,16);ctx.fillStyle=lcol;ctx.fillText(label,lx,ly+2);
    }
    function draw(){
      const g=GENERA[gi],P=pos(g),h=g.cls.length,r=40;
      ctx.clearRect(0,0,720,340);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,720,340);
      // 边
      for(let i=0;i<h;i++)for(let j=0;j<h;j++){if(i===j)continue;
        const [x0,y0]=P[i],[x1,y1]=P[j],dx=x1-x0,dy=y1-y0,len=Math.hypot(dx,dy);
        const sx=x0+dx/len*r,sy=y0+dy/len*r,ex=x1-dx/len*r,ey=y1-dy/len*r;
        const on=i===sel;arrow(sx,sy,ex,ey,-28,on?ACC:'#c8c8c8',on?2.6:1.2,fmtInt(g.T[i][j]),on?ACC:'#888');}
      // 自环
      for(let i=0;i<h;i++){const [x,y]=P[i];const on=i===sel;const cx=h===2?(i===0?x-r-26:x+r+26):(i===0?x:(i===1?x-r-24:x+r+24));const cy=h===2?y:(i===0?y-r-14:y+12);
        ctx.strokeStyle=on?ACC:'#c8c8c8';ctx.lineWidth=on?2.6:1.2;ctx.beginPath();ctx.arc(cx,cy,24,0,7);ctx.stroke();
        ctx.font=(on?'bold ':'')+'13px sans-serif';ctx.textAlign='center';const lab=fmtInt(g.T[i][i]);const lx=h===2?(i===0?cx-30:cx+30):(i===0?cx+58:(i===1?cx-4:cx+4)),ly=h===2?cy-30:(i===0?cy+4:cy+40);
        const tw=ctx.measureText(lab).width;ctx.fillStyle='#fcfcfa';ctx.fillRect(lx-tw/2-3,ly-11,tw+6,16);ctx.fillStyle=on?ACC:'#888';ctx.fillText(lab,lx,ly+2);}
      // 节点
      for(let i=0;i<h;i++){const [x,y]=P[i];ctx.fillStyle=i===sel?'#fde7d6':'#eef2fb';ctx.strokeStyle=COLS[i];ctx.lineWidth=i===sel?3:1.6;
        ctx.beginPath();ctx.arc(x,y,r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle=INK;ctx.font='bold 15px sans-serif';ctx.textAlign='center';ctx.fillText(g.cls[i],x,y+5);}
      // 右侧：选中类的邻居分布条形图
      const bx=540,bw=160,by=60,bh=220;ctx.fillStyle=INK;ctx.font='12px sans-serif';ctx.textAlign='left';
      ctx.fillText(g.cls[sel]+' 的 '+fmtInt(g.N)+' 个 '+g.p+'-邻居：',bx-20,by-20);
      let acc=0;for(let j=0;j<h;j++){const f=g.T[sel][j]/g.N;ctx.fillStyle=COLS[j];ctx.globalAlpha=0.75;ctx.fillRect(bx,by+acc*bh,40,f*bh);ctx.globalAlpha=1;
        ctx.fillStyle=INK;ctx.fillText('≅ '+g.cls[j]+'：'+fmtInt(g.T[sel][j]),bx+48,by+(acc+f/2)*bh+4);ctx.fillStyle='#666';ctx.fillText((100*f).toFixed(1)+'%',bx+48,by+(acc+f/2)*bh+19);acc+=f;}
      ctx.strokeStyle='#888';ctx.strokeRect(bx,by,40,bh);
      // 文字
      o1.textContent=g.inv+'。'+(gi===0?(sel===0?g.extra[0]:g.extra[1]):g.extra.join(''));
      o2.textContent='(T'+g.p+'f)('+g.cls[sel]+') = '+g.T[sel].map((t,j)=>fmtInt(t)+'·f('+g.cls[j]+')').join(' + ')+'。';
      o3.textContent='对称群阶：'+g.cls.map((cname,i)=>'|Aut '+cname+'| = '+g.autTxt[i]).join('，')+'。';
      // 矩阵表
      let s='<table style="border-collapse:collapse;margin:.3em 0;font-size:.9em"><tr><td></td>'+g.cls.map(x=>'<td style="padding:2px 8px;text-align:right;color:#666">'+x+'</td>').join('')+'<td style="padding:2px 8px;color:#666">行和</td></tr>';
      g.T.forEach((row,i)=>{s+='<tr style="'+(i===sel?'background:#fde7d6;font-weight:bold':'')+'"><td style="padding:2px 8px;color:#666">'+g.cls[i]+'</td>'+row.map(t=>'<td style="padding:2px 8px;text-align:right">'+fmtInt(t)+'</td>').join('')+'<td style="padding:2px 8px;text-align:right">'+fmtInt(row.reduce((a,b)=>a+b,0))+'</td></tr>';});
      tbl.innerHTML=s+'</table>';
      const chk=[];for(let j=0;j<h;j++){if(j===sel)continue;const L=BigInt(g.T[sel][j])*g.aut[j],R=BigInt(g.T[j][sel])*g.aut[sel];
        chk.push('T('+g.cls[sel]+','+g.cls[j]+')·|Aut '+g.cls[j]+'| = '+fmtInt(L)+(L===R?' = ':' ≠ ')+'T('+g.cls[j]+','+g.cls[sel]+')·|Aut '+g.cls[sel]+'|'+(L===R?' ✓':''));}
      o4.textContent='对称恒等式：'+chk.join('；');
    }
    c.addEventListener('click',ev=>{const rc=c.getBoundingClientRect();const x=(ev.clientX-rc.left)*720/rc.width,y=(ev.clientY-rc.top)*340/rc.height;
      const P=pos(GENERA[gi]);P.forEach((q,i)=>{if(Math.hypot(q[0]-x,q[1]-y)<44){sel=i;draw();}});});
    pick(bs,0);draw();
  });

  // ---------- 演示 3：有限表格上的 Hecke 作用 ----------
  GRHW.register('ch24-table',(root,H)=>{
    let gi=0,f=[3,-1,0],k=0;
    const ctl=H.el(root,'div','ctl');const bs=GENERA.map((g,j)=>button(ctl,g.name,()=>{gi=j;pick(bs,j);build();}));
    const box=H.el(root,'div','');
    const cv=H.canvas(root,720,250);const ctx=cv.ctx;
    const o1=H.el(root,'div','out'),o2=H.el(root,'div','out'),o3=H.el(root,'div','out'),o4=H.el(root,'div','out');
    let sliders=[];
    function wts(g){ // 以 1/a_1 为单位的权 a_1/a_i（用 T 的对称性：a_1/a_i = T_{1i}/T_{i1}）
      return g.cls.map((_,i)=>i===0?1:g.T[0][i]/g.T[i][0]);}
    function build(){
      box.innerHTML='';const g=GENERA[gi];sliders=[];
      if(f.length<g.cls.length)f.push(0);
      g.cls.forEach((cname,i)=>{sliders.push(H.slider(box,'f('+cname+')',-10,10,1,f[i]||0,v=>{f[i]=v;draw();}));});
      sliders.push(H.slider(box,'作用次数 k（画 T^k f / λ₁^k）',0,6,1,k,v=>{k=v;draw();}));
      sliders.forEach(sl=>sl.fire());
    }
    function draw(){
      const g=GENERA[gi],h=g.cls.length,w=wts(g),ff=f.slice(0,h);
      // 注意：⟨u,v⟩ = Σ u_i v_i / a_i = (1/a_1) Σ u_i v_i · (a_1/a_i)
      const ipw=(u,v)=>u.reduce((s,ui,i)=>s+ui*v[i]*w[i],0);
      const coef=g.eig.map(e=>ipw(e.u,ff)/ipw(e.u,e.u));
      const Tf=g.T.map(row=>row.reduce((s,t,j)=>s+t*ff[j],0));
      // T^k f / λ1^k = Σ c_e (λ_e/λ1)^k u_e
      const lam1=g.eig[0].lam;const Tk=ff.map((_,i)=>g.eig.reduce((s,e,m)=>s+coef[m]*Math.pow(e.lam/lam1,k)*e.u[i],0));
      // 画柱状图
      const W=720,Hh=250,L=40,R=700,T=30,B=210;ctx.clearRect(0,0,W,Hh);ctx.fillStyle='#fcfcfa';ctx.fillRect(0,0,W,Hh);
      const M=Math.max(1,...ff.map(Math.abs),...Tk.map(Math.abs));const y0=(T+B)/2,sc=(B-T)/2/M;
      ctx.strokeStyle='#999';ctx.beginPath();ctx.moveTo(L,y0);ctx.lineTo(R,y0);ctx.stroke();
      const gw=(R-L)/h;
      for(let i=0;i<h;i++){const x=L+gw*i+gw/2;
        ctx.fillStyle='rgba(29,78,216,0.45)';ctx.fillRect(x-46,Math.min(y0,y0-ff[i]*sc),40,Math.abs(ff[i]*sc));
        ctx.fillStyle='rgba(194,98,12,0.75)';ctx.fillRect(x+6,Math.min(y0,y0-Tk[i]*sc),40,Math.abs(Tk[i]*sc));
        ctx.fillStyle=INK;ctx.font='bold 13px sans-serif';ctx.textAlign='center';ctx.fillText(g.cls[i],x,B+30);
        ctx.font='11px sans-serif';ctx.fillStyle=BLUE;ctx.fillText(String(ff[i]),x-26,ff[i]>=0?y0-ff[i]*sc-4:y0-ff[i]*sc+13);
        ctx.fillStyle=ACC;ctx.fillText(Tk[i].toFixed(3),x+26,Tk[i]>=0?y0-Tk[i]*sc-4:y0-Tk[i]*sc+13);}
      ctx.textAlign='left';ctx.font='12px sans-serif';ctx.fillStyle=BLUE;ctx.fillText('■ f',L,16);ctx.fillStyle=ACC;ctx.fillText('■ T'+g.p+'^'+k+' f / '+fmtInt(lam1)+'^'+k,L+40,16);
      ctx.fillStyle='#666';ctx.fillText('k 增大时橙柱趋向常函数（最大本征值对应的本征形式）上的投影',L+230,16);
      o1.textContent='T'+g.p+'f = ('+Tf.map(fmtInt).join(', ')+')　　（f = ('+ff.join(', ')+')）';
      o2.textContent='按 Hecke 本征形式分解：f = '+g.eig.map((e,m)=>coef[m].toFixed(4)+'·('+e.u.join(', ')+')').join(' + ')+'；本征值依次为 '+g.eig.map(e=>fmtInt(e.lam)).join('、')+'。系数 c = ⟨u,f⟩/⟨u,u⟩ 用 Petersson 内积 Σ ūᵢfᵢ/|Aut Lᵢ| 计算。';
      const ell=g.ell;const md=x=>((x%ell)+ell)%ell;
      o3.textContent='模 '+ell+'：'+g.eig.map(e=>'('+e.u.join(', ')+') ≡ ('+e.u.map(md).join(', ')+')').join('；')+'。';
      const cong=g.eig.slice(1).filter(e=>e.u.every(x=>md(x)===md(e.u[0])));
      o4.textContent=cong.length?('本征向量 ('+cong[0].u.join(', ')+') 模 '+ell+' 是常向量，所以它的本征值与常函数的同余：'+fmtInt(g.eig[0].lam)+' − '+fmtInt(cong[0].lam)+' = '+fmtInt(g.eig[0].lam-cong[0].lam)+' = '+ell+' × '+fmtInt((g.eig[0].lam-cong[0].lam)/ell)+'。'):'';
    }
    pick(bs,0);build();
  });
})();
