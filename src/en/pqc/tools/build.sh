set -e
cd /tmp/build-en
OUT=${1:-book1}
SRC=${2:-src}
mkdir -p /tmp/build-en/prep_$SRC
python3 tools/prep.py $SRC
pandoc prep_$SRC/[0-9]*.md -f markdown-smart --wrap=none -t html5 --katex --toc --toc-depth=2 --template=tools/tpl.html --metadata title="x" -o work.html
sed -i "s#NM/#file:///tmp/build-en/node_modules/#g" work.html
# move TOC after title page
python3 - <<'PY'
t=open('/tmp/build-en/work.html').read()
import re
i=t.index('<nav id="TOC"'); j=t.index('</nav>',i)+6
toc=t[i:j]; t=t[:i]+t[j:]
toc=re.sub(r'<li><a href="#from-high-school-math-to-post-quantum-cryptography"[^\n]*</li>\n','',toc)
k=t.index('</section>', t.index('titlepage">'))+10
toc=toc.replace('<nav id="TOC" role="doc-toc">','<nav id="TOC" role="doc-toc"><h1 class="unnumbered">Contents</h1>')
t=t[:k]+toc+t[k:]
open('/tmp/build-en/work.html','w').write(t)
PY
node tools/render.js work.html book.html
google-chrome --headless=new --no-sandbox --disable-gpu --no-pdf-header-footer --virtual-time-budget=20000 --print-to-pdf=/tmp/build-en/$OUT.pdf file:///tmp/build-en/book.html 2>/dev/null
ls -la /tmp/build-en/$OUT.pdf
