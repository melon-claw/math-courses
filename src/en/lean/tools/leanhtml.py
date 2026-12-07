"""Turn ```lean fences into HTML using leancheck/results.json."""
import re, json, html, pathlib, urllib.parse, sys
sys.path.insert(0, str(pathlib.Path(__file__).parent))
from leancheck import FENCE, parse_attrs, key, ROOT, chain_prefix

RES = ROOT / 'leancheck' / 'results.json'
KW = r'theorem|lemma|def|example|abbrev|structure|class|instance|inductive|where|namespace|section|end|open|variable|import|noncomputable|private|protected|universe|set_option|attribute|omit|in|at|with|fun|by|have|show|from|calc|let|if|then|else|match|do|return|for|mutual|deriving|extends|local|scoped|this|Type|Prop|Sort'
TAC = r'intro|intros|exact|apply|refine|rfl|rw|rwa|simp|simpa|simp_all|norm_num|ring|ring_nf|linarith|nlinarith|positivity|omega|decide|constructor|cases|rcases|obtain|use|exists|left|right|exfalso|contradiction|by_contra|by_cases|push_neg|induction|unfold|specialize|field_simp|gcongr|grw|norm_cast|push_cast|exact_mod_cast|filter_upwards|split_ifs|subst|set|trivial|assumption|congr|ext|funext|aesop|tauto|split|change|calc|nth_rw|symm|trans|bound|grind|interval_cases|fin_cases|exact\?|apply\?|rw\?|sorry|trace_state|refine\'|conv|repeat|first|try|all_goals|any_goals|on_goal|next|case|clear|rename_i|choose|lift|zify|qify|push|absurd|simp_rw|apply_fun|contrapose|wlog|suffices|haveI|letI|mod_cast|show_term|exists_between'
TOK = re.compile(r'(--.*$)|("(?:[^"\\]|\\.)*")|(#\w+)|\b(' + KW + r')\b|\b(' + TAC + r')(?![\w.\'?])|(\b\d+\b)', re.M)

def toks(seg):
    out = []; p = 0
    for m in TOK.finditer(seg):
        out.append(html.escape(seg[p:m.start()]))
        cls = 'c' if m.group(1) else 's' if m.group(2) else 'h' if m.group(3) else 'k' if m.group(4) else 't' if m.group(5) else 'n'
        out.append(f'<span class="{cls}">{html.escape(m.group(0))}</span>'); p = m.end()
    out.append(html.escape(seg[p:])); return ''.join(out)

def hl_line(s, ib):
    out = []; i = 0
    while i < len(s):
        if ib:
            j = s.find('-/', i)
            if j < 0: out.append(f'<span class="c">{html.escape(s[i:])}</span>'); return ''.join(out), True
            out.append(f'<span class="c">{html.escape(s[i:j+2])}</span>'); i = j + 2; ib = False; continue
        j = s.find('/-', i); k = s.find('--', i)
        if k >= 0 and (j < 0 or k < j):
            out.append(toks(s[i:k])); out.append(f'<span class="c">{html.escape(s[k:])}</span>'); return ''.join(out), False
        if j >= 0:
            out.append(toks(s[i:j])); i = j; ib = True; continue
        out.append(toks(s[i:])); break
    return ''.join(out), ib

def highlight(code):
    lines = []; ib = False
    for l in code.split('\n'):
        h, ib = hl_line(l, ib); lines.append(h)
    return lines

def run_url(code):
    header = 'import Mathlib\n\n'
    return 'https://live.lean-lang.org/#code=' + urllib.parse.quote(header + code, safe='')

class Renderer:
    def __init__(self):
        self.res = json.loads(RES.read_text()) if RES.exists() else {}
        self.missing = []

    def preprocess(self, md, fname):
        """replace lean fences by placeholders; return md, dict placeholder->html"""
        store = {}; st = {}
        def rep(m):
            cl, kv = parse_attrs(m.group(1))
            if 'lean' not in cl: return m.group(0)
            code = m.group(2).rstrip('\n')
            entry = None
            if not cl & {'excerpt', 'nocheck'}:
                prefix = chain_prefix(st, cl, kv, code)
                k = key(prefix + code, cl); entry = self.res.get(k)
                if entry is None: self.missing.append((fname, code[:60]))
                full = prefix + code
            else:
                full = code
            ph = f'LEANBLK{len(store)}X{abs(hash(fname))%100000}'
            store[ph] = self.render(code, cl, kv, entry, full)
            return '\n' + ph + '\n'
        md = FENCE.sub(rep, md)
        return md, store

    def render(self, code, cl, kv, entry, full):
        lines = highlight(code)
        steps = (entry or {}).get('steps', {}) if 'steps' in cl else {}
        head = []
        if 'excerpt' in cl:
            head.append(f'<span class="lbt">From {html.escape(kv.get("from","grh-lean"))}: <code>{html.escape(kv.get("file",""))}</code></span>')
        elif 'nocheck' in cl:
            head.append('<span class="lbt">Illustration, not a complete Lean file</span>')
        else:
            if 'fail' in cl: head.append('<span class="lbt bad">This code fails on purpose</span>')
            if 'steps' in cl: head.append('<span class="lbt">Proof state per line<span class="scr">: click any line on the left</span></span>')
            if 'cont' in cl or 'session' in kv: head.append('<span class="lbt">Continues the code above</span>')
            if entry is not None and entry.get('ok'): head.append('<span class="lbt ok">✓ Compiled</span>')
            head.append(f'<a class="run" href="{html.escape(run_url(full))}" target="_blank">Run online ↗</a>')
        body = []
        for i, h in enumerate(lines, 1):
            has = str(i) in steps
            body.append(f'<span class="ln{" hs" if has else ""}" data-l="{i}">{h or " "}</span>')
        out = [f'<div class="lb{" steps" if steps else ""}">', f'<div class="lbh">{"".join(head)}</div>',
               f'<pre class="lc"><code>{"".join(body)}</code></pre>']
        if steps:
            js = html.escape(json.dumps(steps, ensure_ascii=False))
            out.append(f'<div class="stp" data-steps="{js}"><div class="sth">Proof state</div><pre class="stv"></pre></div>')
            rows = []
            plain = code.split('\n')
            for i in sorted(steps, key=int):
                st = steps[i].strip() or '(No goals left after this step: the current branch or the whole proof is done.)'
                rows.append(f'<tr><td><code>{html.escape(plain[int(i)-1].strip())}</code></td><td><pre>{html.escape(st)}</pre></td></tr>')
            out.append('<table class="sttab"><tr><th>After this line</th><th>Proof state</th></tr>' + ''.join(rows) + '</table>')
        if entry:
            msgs = entry.get('msgs', [])
            info = [m for m in msgs if m['sev'] == 'information']
            errs = [m for m in msgs if m['sev'] == 'error']
            warns = [m for m in msgs if m['sev'] == 'warning']
            if info:
                txt = '\n'.join((f'line {m["line"]} ▸ ' if len(lines) > 1 else '') + m['text'] for m in info)
                out.append(f'<div class="lo"><div class="loh">Lean output</div><pre>{html.escape(txt)}</pre></div>')
            if warns:
                txt = '\n'.join(f'line {m["line"]} ▸ ' + m['text'] for m in warns)
                out.append(f'<div class="lo warn"><div class="loh">Lean warning</div><pre>{html.escape(txt)}</pre></div>')
            if errs:
                txt = '\n'.join(f'line {m["line"]} ▸ ' + m['text'] for m in errs)
                out.append(f'<div class="lo err"><div class="loh">Lean error</div><pre>{html.escape(txt)}</pre></div>')
        out.append('</div>')
        return ''.join(out)

def postprocess(h, store):
    for ph, blk in store.items():
        h = h.replace(f'<p>{ph}</p>', blk).replace(ph, blk)
    return h
