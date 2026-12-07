const fs=require('fs'),katex=require('katex');
const [,,inp,out]=process.argv;
let h=fs.readFileSync(inp,'utf8');
const dec=s=>s.replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&quot;/g,'"').replace(/&#39;/g,"'").replace(/&amp;/g,'&');
let n=0;
h=h.replace(/<span class="math (inline|display)">([\s\S]*?)<\/span>/g,(m,k,tex)=>{
  try{n++;return katex.renderToString(dec(tex),{displayMode:k==='display',throwOnError:true,strict:false});}
  catch(e){console.error('KATEX ERR',e.message,tex);return m;}
});
console.error('rendered',n);
fs.writeFileSync(out,h);
