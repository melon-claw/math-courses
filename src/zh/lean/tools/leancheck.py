#!/usr/bin/env python3
"""Compile every ```lean block in src/chNN.md with the real Lean + Mathlib.

Block kinds (pandoc attribute syntax  ```{.lean .steps}  ):
  .lean            compiled; info messages (#eval/#check output) shown under the block
  .steps           also records the goal state after every tactic line (trace_state)
  .fail            expected to produce an error; the error is shown
  .sorry           allowed to contain sorry
  .cont            the previous checked block of the same chapter is prepended
  .excerpt         quoted from grh-lean, NOT compiled here (file="..." attribute)
  .nocheck         shown only (e.g. lakefile, shell)
Writes leancheck/results.json : {key: {...}} with key = sha1(source).
Usage: python3 tools/leancheck.py [N ...]
"""
import re, sys, json, hashlib, pathlib, subprocess, os
from concurrent.futures import ThreadPoolExecutor
ROOT = pathlib.Path(__file__).resolve().parent.parent
SRC = ROOT / 'src'; WORK = pathlib.Path('/home/user/lean/work'); WORK.mkdir(parents=True, exist_ok=True)
RES = ROOT / 'leancheck' / 'results.json'
MATHLIB = pathlib.Path('/home/user/lean/mathlib')
LEAN = '/home/user/lean/lean-4.35.0-linux/bin/lean'
# LEANCORE=1: compile with Lean core only (no Mathlib header), for chapters whose examples need no Mathlib
CORE = os.environ.get('LEANCORE') == '1'
HEADER = '' if CORE else (ROOT / 'tools' / 'header.lean').read_text()
HL = HEADER.count('\n')

FENCE = re.compile(r'^```(\{[^}]*\}|lean)[ \t]*\n(.*?)^```[ \t]*$', re.S | re.M)

def parse_attrs(a):
    if a == 'lean': return {'lean'}, {}
    classes = set(re.findall(r'\.([\w-]+)', a)); kv = dict(re.findall(r'(\w+)="([^"]*)"', a))
    return classes, kv

def blocks(md):
    out = []
    for m in FENCE.finditer(md):
        cl, kv = parse_attrs(m.group(1))
        if 'lean' not in cl: continue
        out.append({'classes': cl, 'kv': kv, 'code': m.group(2).rstrip('\n'), 'start': m.start()})
    return out

def key(code, classes):
    return hashlib.sha1((code + '|' + ','.join(sorted(classes))).encode()).hexdigest()[:16]

def instrument(code):
    """Insert trace_state after each tactic line. Returns (newcode, map newline->origline)."""
    lines = code.split('\n'); out = []; mp = {}
    in_by = False; by_indent = None
    def emit(l, orig, t=False): out.append(l); mp[len(out)] = ('t' if t else 'o', orig)
    for i, l in enumerate(lines):
        emit(l, i + 1)
        s = l.strip()
        if not in_by:
            if re.search(r':=\s*by\s*$', l) or s == 'by':
                in_by = True
                nxt = next((x for x in lines[i+1:] if x.strip()), '')
                by_indent = len(nxt) - len(nxt.lstrip())
                emit(' ' * by_indent + 'trace_state', i + 1, True)  # state before first tactic
            continue
        if not s or s.startswith('--'): continue
        ind = len(l) - len(l.lstrip())
        if ind < by_indent: in_by = False; continue
        # skip if the next non-empty line is a continuation (deeper indent, not a bullet/tactic start)
        nxt = next((x for x in lines[i+1:] if x.strip()), None)
        col = ind + (2 if s.startswith('· ') else 0)
        if nxt is not None:
            ni = len(nxt) - len(nxt.lstrip())
            if ni > col and not s.endswith('=> ') and not s.startswith('·'): continue
            if ni > ind and s.startswith('·') and ni != col: continue
        if s.endswith(' by') or s.endswith('=>') or s.endswith(':= by') or s.endswith(' with'): continue
        if nxt is not None and nxt.strip().startswith('_ '): continue
        if s.startswith('| ') and '=> ' in s:
            col = ind + s.index('=> ') + 3
            emit(' ' * col + 'trace_state', i + 1, True); continue
        if nxt is not None:
            ni = len(nxt) - len(nxt.lstrip())
            if ni < col: col = max(ni, by_indent)
        else:
            col = by_indent
        emit(' ' * col + 'trace_state', i + 1, True)
    return '\n'.join(out), mp

def chain_prefix(st, cl, kv, code):
    """st: per-chapter state. .cont -> previous block's full source; session=X -> all earlier blocks of X."""
    if 'session' in kv:
        x = kv['session']; prefix = st.get(('s', x), '')
        st[('s', x)] = prefix + code + '\n'
    elif 'cont' in cl:
        prefix = st.get('prev', '')
    else:
        prefix = ''
    st['prev'] = prefix + code + '\n'
    return prefix

_env = None
def env():
    global _env
    if _env is None and CORE:
        _env = dict(os.environ)
    if _env is None:
        r = subprocess.run(['lake', 'env', 'printenv', 'LEAN_PATH'], cwd=MATHLIB, capture_output=True, text=True,
                           env=dict(os.environ, PATH='/home/user/lean/lean-4.35.0-linux/bin:' + os.environ['PATH']))
        _env = dict(os.environ, LEAN_PATH=r.stdout.strip())
    return _env

def run(job):
    k, src, mp, prefix_lines = job
    f = WORK / f'{k}.lean'; f.write_text(src)
    r = subprocess.run([LEAN, '--json', str(f)], capture_output=True, text=True, env=env(), timeout=900)
    msgs = []
    for line in r.stdout.splitlines():
        try: m = json.loads(line)
        except Exception: continue
        ln = m['pos']['line'] - HL - prefix_lines
        msgs.append({'line': ln, 'col': m['pos']['column'], 'sev': m['severity'], 'text': m['data'].rstrip()})
    if r.stderr.strip(): msgs.append({'line': 0, 'col': 0, 'sev': 'error', 'text': r.stderr.strip()[:2000]})
    return k, msgs, mp

def main(chs):
    res = json.loads(RES.read_text()) if RES.exists() else {}
    jobs = []; meta = {}
    files = sorted(SRC.glob('ch*.md'))
    if chs: files = [f for f in files if int(f.stem[2:]) in chs]
    for f in files:
        st = {}
        for b in blocks(f.read_text()):
            cl = b['classes']
            if cl & {'excerpt', 'nocheck'}: continue
            code = b['code']
            prefix = chain_prefix(st, cl, b['kv'], code)
            k = key(prefix + code, cl)
            mp = None
            body = code
            if 'steps' in cl: body, mp = instrument(code)
            src = HEADER + prefix + body + '\n'
            meta[k] = (f.name, cl, code)
            jobs.append((k, src, mp, prefix.count('\n')))
    print(f'{len(jobs)} blocks')
    bad = 0
    with ThreadPoolExecutor(4) as ex:
        for k, msgs, mp in ex.map(run, jobs):
            fname, cl, code = meta[k]
            entry = {'file': fname, 'classes': sorted(cl)}
            if mp:
                steps = {}; other = []
                for m in msgs:
                    o = mp.get(m['line'])
                    if o and o[0] == 't' and m['sev'] == 'information':
                        steps[str(o[1])] = steps.get(str(o[1]), '') + m['text']
                    else:
                        if o: m = dict(m, line=o[1])
                        other.append(m)
                entry['steps'] = steps; msgs = other
            entry['msgs'] = [m for m in msgs if m['line'] >= 1 or m['line'] == 0 and m['sev'] == 'error']
            errs = [m for m in entry['msgs'] if m['sev'] == 'error']
            sorry = [m for m in entry['msgs'] if 'sorry' in m['text'] and m['sev'] == 'warning']
            warns = [m for m in entry['msgs'] if m['sev'] == 'warning' and m not in sorry]
            ok = (bool(errs) == ('fail' in cl)) and (not sorry or 'sorry' in cl)
            entry['ok'] = ok; res[k] = entry
            if not ok or warns:
                bad += not ok
                print(('FAIL ' if not ok else 'WARN ') + fname, '\n  ' + code[:300].replace('\n', '\n  '))
                for m in entry['msgs']: print(f"  [{m['sev']} L{m['line']}] {m['text'][:600]}")
    RES.write_text(json.dumps(res, ensure_ascii=False, indent=0))
    print('bad blocks:', bad)

def _is_trace(m, mp):
    # a trace_state message sits on an inserted line (mp value negative = before first tactic, or inserted line)
    return True

if __name__ == '__main__':
    main([int(x) for x in sys.argv[1:]])
