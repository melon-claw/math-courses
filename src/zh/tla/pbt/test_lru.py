from collections import OrderedDict
from hypothesis import strategies as st
from hypothesis.stateful import RuleBasedStateMachine, rule, invariant

class LRU:
    """容量为 cap 的 LRU 缓存（有一个 bug）"""
    def __init__(self, cap):
        self.cap, self.d = cap, OrderedDict()
    def get(self, k):
        if k not in self.d: return None
        self.d.move_to_end(k)
        return self.d[k]
    def put(self, k, v):
        if len(self.d) >= self.cap:          # bug：更新已有的 key 也会触发淘汰
            self.d.popitem(last=False)
        self.d[k] = v
        self.d.move_to_end(k)

class LRUModel(RuleBasedStateMachine):
    """模型：一个简单得不会错的“参考实现”，每一步都和真实实现对账"""
    def __init__(self):
        super().__init__()
        self.cache = LRU(2)
        self.model = []          # [(k, v)]，越靠后越新

    @rule(k=st.integers(0, 3), v=st.integers())
    def put(self, k, v):
        self.cache.put(k, v)
        self.model = [p for p in self.model if p[0] != k] + [(k, v)]
        self.model = self.model[-2:]

    @rule(k=st.integers(0, 3))
    def get(self, k):
        hit = [v for kk, v in self.model if kk == k]
        got = self.cache.get(k)
        assert got == (hit[0] if hit else None)
        if hit:
            self.model = [p for p in self.model if p[0] != k] + [(k, hit[0])]

    @invariant()
    def size_ok(self):
        assert len(self.cache.d) <= 2

TestLRU = LRUModel.TestCase
