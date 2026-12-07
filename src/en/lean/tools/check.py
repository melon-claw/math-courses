#!/usr/bin/env python3
"""Usage: python3 tools/check.py N [--shot]
Render one chapter alone to /tmp/check_N/, report KaTeX errors and JS console errors.
--shot also saves full-page screenshots /tmp/check_N/page.png and /tmp/check_N/print.pdf."""
import sys, pathlib, shutil, json
sys.path.insert(0, str(pathlib.Path(__file__).parent))
import build as B
n = int(sys.argv[1]); f = B.SRC/f'ch{n:02d}.md'
md = B.strip_fm(f.read_text()); import re
md = re.sub(r'^# .*\n', '', md, count=1, flags=re.M)
md, store = B.LR.preprocess(md, f.name)
errs = []; h = B.katexify(B.boxes(B.pandoc(md)), f.name, errs); h = B.postprocess(h, store); h, toc = B.headings(h, n)
for m in B.LR.missing: print('NO LEAN RESULT', m)
d = pathlib.Path(f'/tmp/check_{n}'); (d/'widgets').mkdir(parents=True, exist_ok=True)
tpl = (B.ROOT/'tools/page.html').read_text().replace('https://cdnjs.cloudflare.com/ajax/libs/KaTeX/0.16.11/katex.min.css','file:///home/user/build/node_modules/katex/dist/katex.min.css')
(d/'p.html').write_text(B.page(tpl, n, {n:(h,toc)}))
for x in ['style.css','common.js']: shutil.copy(B.ROOT/'tools'/x, d/x)
w = B.WID/f'ch{n:02d}.js'
if w.exists(): shutil.copy(w, d/'widgets'/w.name)
for e in errs: print('KATEX ERROR', e)
from playwright.sync_api import sync_playwright
with sync_playwright() as p:
    b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
    pg = b.new_page(viewport={'width':1200,'height':900}); logs=[]
    pg.on('console', lambda m: logs.append(f'{m.type}: {m.text}') if m.type in ('error','warning') else None)
    pg.on('pageerror', lambda e: logs.append(f'pageerror: {e}'))
    pg.goto((d/'p.html').as_uri()); pg.wait_for_timeout(1500)
    for l in logs: print('JS', l)
    missing = pg.eval_on_selector_all('.wroot', 'els=>els.filter(e=>e.textContent.includes("not implemented")||e.textContent.includes("failed to load")).map(e=>e.closest(".widget").dataset.wid)')
    for m in missing: print('WIDGET PROBLEM', m)
    if '--shot' in sys.argv:
        pg.screenshot(path=str(d/'page.png'), full_page=True)
        for i, el in enumerate(pg.query_selector_all('.widget')):
            el.screenshot(path=str(d/f'widget{i}.png'))
    b.close()
print(f'chars={len(md)} katex_errors={len(errs)} sections={len(toc)} -> {d}/p.html')
