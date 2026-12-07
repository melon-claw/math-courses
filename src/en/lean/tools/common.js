// Widget registry. Each widgets/chNN.js calls GRHW.register(id, fn(root, helpers)).
window.GRHW = (function(){
  const reg = {};
  function canvas(root, w, h){const c=document.createElement('canvas');const r=window.devicePixelRatio||1;
    c.width=w*r;c.height=h*r;c.style.width='100%';c.style.maxWidth=w+'px';c.style.aspectRatio=w+'/'+h;
    const ctx=c.getContext('2d');ctx.scale(r,r);root.appendChild(c);return {c,ctx,w,h};}
  function slider(root,label,min,max,step,val,on){const d=document.createElement('div');d.className='ctl';
    const l=document.createElement('label');l.textContent=label+' ';const i=document.createElement('input');
    i.type='range';i.min=min;i.max=max;i.step=step;i.value=val;const s=document.createElement('span');s.className='out';
    const f=()=>{s.textContent=(+i.value).toString();on(+i.value);};i.addEventListener('input',f);l.appendChild(i);d.appendChild(l);d.appendChild(s);root.appendChild(d);
    return {input:i,fire:f,set:v=>{i.value=v;f();}};}
  function el(root,tag,cls,text){const e=document.createElement(tag);if(cls)e.className=cls;if(text!=null)e.textContent=text;root.appendChild(e);return e;}
  function register(id,fn){reg[id]=fn;}
  function renderMath(){if(!window.katex)return;const M={"\\R":"\\mathbb{R}","\\C":"\\mathbb{C}","\\Z":"\\mathbb{Z}","\\Q":"\\mathbb{Q}","\\N":"\\mathbb{N}","\\F":"\\mathbb{F}","\\Re":"\\operatorname{Re}","\\Im":"\\operatorname{Im}"};
    document.querySelectorAll('span.math').forEach(e=>{let t=e.textContent.trim();const d=e.classList.contains('display');t=t.replace(/^\\[\(\[]/,'').replace(/\\[\)\]]$/,'');
      try{katex.render(t,e,{displayMode:d,throwOnError:false,strict:false,macros:Object.assign({},M)});}catch(x){}});}
  function mountAll(){renderMath();document.querySelectorAll('.widget').forEach(w=>{const id=w.dataset.wid;const root=w.querySelector('.wroot');
    if(reg[id]){try{reg[id](root,{canvas,slider,el});}catch(e){root.textContent='Demo failed to load: '+e.message;console.error(e);}}
    else root.textContent='(demo '+id+' not implemented yet)';});}
  return {register,mountAll,canvas,slider,el};
})();
// Lean step viewer + quizzes
(function(){
 function init(){
  document.querySelectorAll('.lb.steps').forEach(b=>{
    const panel=b.querySelector('.stp'); if(!panel)return; const st=JSON.parse(panel.dataset.steps); const v=panel.querySelector('.stv');
    const lines=[...b.querySelectorAll('.ln.hs')];
    function show(el){lines.forEach(x=>x.classList.remove('cur'));el.classList.add('cur');const s=(st[el.dataset.l]||'').trim();
      v.textContent=s||'(No goals left after this step: the current branch or the whole proof is done.)';}
    lines.forEach(el=>el.addEventListener('click',()=>show(el)));
    if(lines.length)show(lines[0]);
    b.tabIndex=0;b.addEventListener('keydown',e=>{const c=lines.findIndex(x=>x.classList.contains('cur'));
      if(e.key==='ArrowDown'&&c<lines.length-1){show(lines[c+1]);e.preventDefault();}
      if(e.key==='ArrowUp'&&c>0){show(lines[c-1]);e.preventDefault();}});
  });
  document.querySelectorAll('.quiz').forEach(q=>{
    const ps=[...q.querySelectorAll(':scope > p')]; const ans=ps.find(p=>/^Answer:/.test(p.textContent));
    if(!ans)return; ans.classList.add('qa'); const k=parseInt(ans.textContent.replace(/^Answer:\s*/,''));
    const ol=q.querySelector('ol'); if(!ol)return;
    const h=document.createElement('div');h.className='qhint';h.textContent='Click an option to answer';ol.after(h);
    [...ol.children].forEach((li,i)=>li.addEventListener('click',()=>{
      [...ol.children].forEach(x=>x.classList.remove('right','wrong'));
      li.classList.add(i+1===k?'right':'wrong'); if(i+1===k){q.classList.add('done');h.textContent='Correct!';}
      else h.textContent='Think again, or click another option';}));
  });
 }
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init);else init();
})();
