/-! ## 例 1：时钟 -/
def next (h : Nat) : Nat := if h = 12 then 1 else h + 1

/-- 可达状态：从 1 出发、走若干步 next 能到的钟点 -/
inductive Reach : Nat → Prop
  | init : Reach 1
  | step {h : Nat} : Reach h → Reach (next h)

/-- TypeOK：所有可达状态都在 1..12 里（对应 TLC 的 INVARIANT TypeOK） -/
theorem typeOK {h : Nat} (r : Reach h) : 1 ≤ h ∧ h ≤ 12 := by
  induction r with
  | init => decide
  | step _ ih => unfold next; split <;> omega

/-- NeverMidnight 是错的：12 点可达。反例要自己构造出来 -/
theorem reach_succ : ∀ k, k < 12 → Reach (k + 1)
  | 0, _ => Reach.init
  | k + 1, hk => by
      have r := Reach.step (reach_succ k (by omega))
      have e : next (k + 1) = k + 2 := by unfold next; split <;> omega
      rwa [e] at r

theorem not_neverMidnight : ¬ (∀ h, Reach h → h ≠ 12) :=
  fun H => H 12 (reach_succ 11 (by decide)) rfl

/-! ## 例 2：水壶 —— 在 Lean 里自己写一个小小的 BFS 模型检查器 -/
abbrev St := Nat × Nat   -- (big, small)

def succs : St → List St
  | (b, s) =>
    [ (b, 3), (5, s), (b, 0), (0, s),
      (min (b + s) 5, s - (min (b + s) 5 - b)),
      (b - (min (b + s) 3 - s), min (b + s) 3) ]

/-- 广度优先搜索，返回到达目标的路径（倒序拼接） -/
partial def bfs (goal : St → Bool) : List (List St) → List St → Option (List St)
  | [], _ => none
  | path :: rest, seen =>
    match path with
    | [] => none
    | cur :: _ =>
      if goal cur then some path.reverse else
      let nexts := (succs cur).filter (fun t => !seen.contains t)
      bfs goal (rest ++ nexts.map (· :: path)) (seen ++ nexts)

#eval bfs (fun (b, _) => b == 4) [[(0, 0)]] [(0, 0)]

/-- 把这条路径写成证明：4 加仑可达 -/
inductive JReach : St → Prop
  | init : JReach (0, 0)
  | step {x y : St} : JReach x → y ∈ succs x → JReach y

theorem four_reachable : ∃ s, JReach (4, s) :=
  ⟨3, by
    refine .step (x := (5, 2)) ?_ (by decide)
    refine .step (x := (0, 2)) ?_ (by decide)
    refine .step (x := (2, 0)) ?_ (by decide)
    refine .step (x := (2, 3)) ?_ (by decide)
    refine .step (x := (5, 0)) ?_ (by decide)
    exact .step .init (by decide)⟩
