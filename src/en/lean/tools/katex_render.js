// reads JSON array of {tex, display} from stdin, writes array of html
const katex = require('/home/user/build/node_modules/katex');
let data='';process.stdin.on('data',d=>data+=d);process.stdin.on('end',()=>{
  const items=JSON.parse(data);const out=[];const errs=[];
  const macros={"\\R":"\\mathbb{R}","\\C":"\\mathbb{C}","\\Z":"\\mathbb{Z}","\\Q":"\\mathbb{Q}","\\N":"\\mathbb{N}","\\F":"\\mathbb{F}","\\Re":"\\operatorname{Re}","\\Im":"\\operatorname{Im}"};
  for(const it of items){try{out.push(katex.renderToString(it.tex,{displayMode:it.display,throwOnError:true,macros:{...macros},strict:false}));}
  catch(e){errs.push(it.file+': '+e.message);out.push('<span class="katex-err">'+it.tex.replace(/</g,'&lt;')+'</span>');}}
  process.stdout.write(JSON.stringify({out,errs}));});
