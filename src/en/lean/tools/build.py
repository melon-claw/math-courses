#!/usr/bin/env python3
"""Build site/ and out/book.pdf from src/chNN.md."""
import json, re, subprocess, sys, html, pathlib, shutil
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from leanhtml import Renderer, postprocess
LR = Renderer()
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC, SITE, OUT, WID = ROOT/'src', ROOT/'site', ROOT/'out', ROOT/'widgets'
CH = json.loads((ROOT/'chapters.json').read_text())
KINDS = {'def':'Definition','thm':'Theorem','lem':'Lemma','cor':'Corollary','ex':'Example','rem':'Remark','proof':'Proof',
         'intuition':'Intuition','link':'Link to the proof','exercises':'Exercises','summary':'Summary','goal':'Goals of this chapter','warn':'Caution','quiz':'Quiz'}

def strip_fm(t):
    if t.startswith('---'):
        e = t.index('\n---', 3); return t[e+4:]
    return t

def pandoc(md):
    r = subprocess.run(['pandoc','-f','markdown+tex_math_dollars+fenced_divs+pipe_tables+raw_html-implicit_figures',
        '-t','html5','--mathjax','--wrap=none'], input=md, capture_output=True, text=True)
    if r.returncode: sys.exit(r.stderr)
    return r.stdout

MATH = re.compile(r'<span class="math (inline|display)">\\[\(\[](.*?)\\[\)\]]</span>', re.S)
def katexify(h, fname, errs):
    items = [{'tex': html.unescape(m.group(2)), 'display': m.group(1)=='display', 'file': fname} for m in MATH.finditer(h)]
    if not items: return h
    r = subprocess.run(['node', str(ROOT/'tools/katex_render.js')], input=json.dumps(items), capture_output=True, text=True)
    res = json.loads(r.stdout); errs += res['errs']; it = iter(res['out'])
    return MATH.sub(lambda m: next(it), h)

def boxes(h):
    def rep(m):
        cls, rest = m.group(1), m.group(2) or ''
        first = cls.split()[0]
        if first not in KINDS: return m.group(0)
        t = re.search(r'(?:data-)?title="([^"]*)"', rest); rest = re.sub(r' (?:data-)?title="[^"]*"', '', rest)
        label = KINDS[first] + (f'<span class="bt">: {t.group(1)}</span>' if t else '')
        return f'<div class="box {cls}"{rest}><div class="bl">{label}</div>'
    h = re.sub(r'<div class="([^"]+)"([^>]*)>', rep, h)
    h = re.sub(r'<div id="([^"]+)" class="widget"', r'<div class="widget" id="\1"', h)
    # widgets
    def wrep(m):
        attrs = m.group(1)
        idm = re.search(r'id="([^"]+)"', attrs); cap = re.search(r'data-caption="([^"]*)"', attrs)
        wid = idm.group(1) if idm else ''
        return (f'<div class="widget" data-wid="{wid}"><div class="wcap">Interactive demo: {cap.group(1) if cap else wid}'
                f'<span class="pdfonly"> (see the web version)</span></div><div class="wroot"></div>')
    h = re.sub(r'<div class="widget"([^>]*)>', wrep, h)
    return h

def headings(h, n):
    toc = []; c = [0]
    def rep(m):
        lvl, attrs, txt = m.group(1), m.group(2), m.group(3)
        c[0] += 1; i = f's{n}-{c[0]}'
        if lvl == '2': toc.append((i, re.sub(r'<annotation.*?</annotation>|<span class="katex-mathml">.*?</math></span>', '', txt, flags=re.S)))
        return f'<h{lvl} id="{i}">{txt}</h{lvl}>'
    h = re.sub(r'<h([23])([^>]*)>(.*?)</h\1>', rep, h)
    return h, toc

RAW = {}; RAWTOC = {}
def build():
    errs = []; chaps = {}
    for f in sorted(SRC.glob('ch*.md')):
        n = int(f.stem[2:]); md = strip_fm(f.read_text())
        md = re.sub(r'^# .*\n', '', md, count=1, flags=re.M)
        md, store = LR.preprocess(md, f.name)
        raw = boxes(pandoc(md))
        h = katexify(raw, f.name, errs)
        raw = postprocess(raw, store); h = postprocess(h, store)
        h, toc = headings(h, n)
        hr, rtoc = headings(raw, n)
        chaps[n] = (h, toc); RAW[n] = hr; RAWTOC[n] = rtoc
    for e in errs: print('KATEX', e)
    for m in LR.missing: print('NO LEAN RESULT', m)
    return chaps, errs

def title(n): return next(c for c in CH if c['n']==n)['title']
def chlabel(n): return 'Introduction' if n==0 else f'Chapter {n}'

def sidebar(cur, chaps):
    out, part = [], None
    for c in CH:
        if c['part'] != part:
            part = c['part']; out.append(f'<div class="sp">{part}</div>')
        n = c['n']; cls = 'cur' if n==cur else ''
        if n in chaps: out.append(f'<a class="{cls}" href="ch{n:02d}.html"><b>{n}</b> {c["short"]}</a>')
        else: out.append(f'<span class="todo"><b>{n}</b> {c["short"]}</span>')
    return '\n'.join(out)

def page(tpl, n, chaps):
    h, toc = chaps[n]; ns = sorted(chaps); i = ns.index(n)
    prev = f'<a href="ch{ns[i-1]:02d}.html">← {chlabel(ns[i-1])} {title(ns[i-1])}</a>' if i>0 else '<a href="index.html">← Home</a>'
    nxt = f'<a href="ch{ns[i+1]:02d}.html">{chlabel(ns[i+1])} {title(ns[i+1])} →</a>' if i+1<len(ns) else ''
    wjs = f'<script src="widgets/ch{n:02d}.js"></script>' if (WID/f'ch{n:02d}.js').exists() else ''
    ltoc = ''.join(f'<a href="#{a}">{t}</a>' for a, t in toc)
    return (tpl.replace('{{TITLE}}', f'{chlabel(n)} {title(n)}').replace('{{SIDEBAR}}', sidebar(n, chaps))
        .replace('{{BODY}}', f'<div class="chhead"><div class="chn">{chlabel(n)}</div><h1>{title(n)}</h1></div><nav class="ltoc">{ltoc}</nav>{h}')
        .replace('{{PREVNEXT}}', f'<div class="pn">{prev}<span></span>{nxt}</div>').replace('{{WJS}}', wjs))

def site(chaps):
    tpl = (ROOT/'tools/page.html').read_text()
    SITE.mkdir(exist_ok=True); (SITE/'widgets').mkdir(exist_ok=True)
    for n in chaps: (SITE/f'ch{n:02d}.html').write_text(page(tpl, n, {k:(RAW[k], RAWTOC[k]) for k in chaps}))
    for f in WID.glob('*.js'): shutil.copy(f, SITE/'widgets'/f.name)
    shutil.copy(ROOT/'tools/style.css', SITE/'style.css'); shutil.copy(ROOT/'tools/common.js', SITE/'common.js')
    idx = (ROOT/'tools/index.html').read_text()
    meta = [dict(c, done=c['n'] in chaps) for c in CH]
    (SITE/'index.html').write_text(idx.replace('{{SIDEBAR}}', sidebar(-1, chaps)).replace('{{CHJSON}}', json.dumps(meta, ensure_ascii=False)))

def book(chaps):
    parts = []
    for n in sorted(chaps):
        h, _ = chaps[n]
        parts.append(f'<section class="chapter"><div class="chhead"><div class="chn">{chlabel(n)}</div><h1 id="ch{n}">{title(n)}</h1></div>{h}</section>')
    toc = ''.join(f'<div class="tocl"><a href="#ch{n}">{chlabel(n)}&ensp;{title(n)}</a></div>' for n in sorted(chaps))
    planned = ''.join(f'<div class="tocl todo">Chapter {c["n"]}&ensp;{c["title"]} (planned)</div>' for c in CH if c['n'] not in chaps)
    tpl = (ROOT/'tools/book.html').read_text()
    hb = tpl.replace('{{TOC}}', toc + planned).replace('{{BODY}}', '\n'.join(parts))
    OUT.mkdir(exist_ok=True); (OUT/'book.html').write_text(hb)
    shutil.copy(ROOT/'tools/style.css', OUT/'style.css')
    from playwright.sync_api import sync_playwright
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        pg = b.new_page(); pg.set_default_timeout(0); pg.goto((OUT/'book.html').as_uri(), timeout=0); pg.wait_for_timeout(3000)
        pg.pdf(path=str(OUT/'lean4-intro.pdf'), format='A4', print_background=True, display_header_footer=True,
               header_template='<span></span>',
               footer_template='<div style="font-size:8px;width:100%;text-align:center;color:#888;font-family:Noto Sans CJK SC"><span class="pageNumber"></span></div>',
               margin={'top':'18mm','bottom':'18mm','left':'20mm','right':'20mm'})
        b.close()

if __name__ == '__main__':
    chaps, errs = build(); site(chaps)
    if '--nopdf' not in sys.argv: book(chaps)
    print('chapters:', sorted(chaps), 'katex errors:', len(errs))
