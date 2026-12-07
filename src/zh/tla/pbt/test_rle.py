from hypothesis import given, strategies as st

def encode(s: str) -> list[tuple[str, int]]:
    out = []
    for ch in s:
        if out and out[-1][0] == ch:
            out[-1] = (ch, out[-1][1] + 1)
        else:
            out.append((ch, 1))
    return out

def decode(pairs) -> str:
    return "".join(ch * n for ch, n in pairs)

def encode_str(s: str) -> str:          # 压缩成 "3a2b" 这样的字符串
    return "".join(f"{n}{ch}" for ch, n in encode(s))

def decode_str(t: str) -> str:
    out, num = [], ""
    for c in t:
        if c.isdigit(): num += c
        else: out.append(c * int(num)); num = ""
    return "".join(out)

# 性质：先压缩再解压，必须还原成原文。对“所有”字符串都要成立
@given(st.text())
def test_roundtrip(s):
    assert decode_str(encode_str(s)) == s
