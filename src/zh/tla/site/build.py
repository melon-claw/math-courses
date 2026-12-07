import re, html, sys, pathlib
src = pathlib.Path(sys.argv[1]).read_text()
def inc(m):
    path, lo, hi = m.group(1), m.group(2), m.group(3)
    lines = pathlib.Path(path).read_text().rstrip('\n').split('\n')
    if lo: lines = lines[int(lo)-1:int(hi)]
    txt = html.escape('\n'.join(lines))
    # light highlighting for comments
    if ' hl' in m.group(0):
        pat = {'.tla': r'(\\\*[^\n]*)', '.lean': r'(--[^\n]*)', '.py': r'(#[^\n]*)'}.get(pathlib.Path(path).suffix)
        if pat: txt = re.sub(pat, r'<span class="c">\1</span>', txt)
    return txt
out = re.sub(r'@@INC ([^ @]+)(?: (\d+)-(\d+))?(?: hl)?@@', inc, src)
pathlib.Path(sys.argv[2]).write_text(out)
print(len(out))
