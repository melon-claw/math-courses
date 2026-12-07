/-! ## 例 3：转账。pending = 还没执行的转账请求，flight = 已扣款、还没入账的金额 -/
structure Bank where
  alice   : Int
  bob     : Int
  pending : List Int
  flight  : List Int

/-- 修好的版本：检查 + 扣款是一个原子步骤 -/
inductive Step : Bank → Bank → Prop
  | checkOk {a b l₁ l₂ fl} (amt : Int) (h : amt ≤ a) :
      Step ⟨a, b, l₁ ++ amt :: l₂, fl⟩ ⟨a - amt, b, l₁ ++ l₂, amt :: fl⟩
  | checkNo {a b l₁ l₂ fl} (amt : Int) (h : a < amt) :
      Step ⟨a, b, l₁ ++ amt :: l₂, fl⟩ ⟨a, b, l₁ ++ l₂, fl⟩
  | deposit {a b p f₁ f₂} (amt : Int) :
      Step ⟨a, b, p, f₁ ++ amt :: f₂⟩ ⟨a, b + amt, p, f₁ ++ f₂⟩

inductive Reach (init : Bank) : Bank → Prop
  | refl : Reach init init
  | step {x y} : Reach init x → Step x y → Reach init y

/-- 归纳不变式：不透支，且 alice + bob + 在途金额 = 10 -/
def BankInv (s : Bank) : Prop := 0 ≤ s.alice ∧ s.alice + s.bob + s.flight.sum = 10

/-- 对任意多个进程、任意金额、任意交错都成立 —— TLC 只能检查 N = 3 -/
theorem safe (reqs : List Int) (s : Bank)
    (r : Reach ⟨10, 0, reqs, []⟩ s) : BankInv s := by
  induction r with
  | refl => simp [BankInv]
  | step _ st ih =>
    cases st with
    | checkOk amt h => simp_all [BankInv, List.sum_cons]; omega
    | checkNo amt h => exact ih
    | deposit amt => simp_all [BankInv, List.sum_append, List.sum_cons]; omega

/-! 有 bug 的版本：检查（进入 checked）和扣款是两个步骤 -/
structure Bank2 where
  alice   : Int
  pending : List Int
  checked : List Int

inductive BStep : Bank2 → Bank2 → Prop
  | check {a l₁ l₂ c} (amt : Int) (h : amt ≤ a) :
      BStep ⟨a, l₁ ++ amt :: l₂, c⟩ ⟨a, l₁ ++ l₂, amt :: c⟩
  | withdraw {a p c₁ c₂} (amt : Int) :
      BStep ⟨a, p, c₁ ++ amt :: c₂⟩ ⟨a - amt, p, c₁ ++ c₂⟩

inductive BReach (init : Bank2) : Bank2 → Prop
  | refl : BReach init init
  | step {x y} : BReach init x → BStep x y → BReach init y

/-- 反例：两个请求 [1, 10] 可以让 alice 变成 -1。轨迹和 TLC 打印的一模一样 -/
theorem overdraft : BReach ⟨10, [1, 10], []⟩ ⟨-1, [], []⟩ := by
  have s1 : BReach ⟨10, [1, 10], []⟩ ⟨10, [10], [1]⟩ :=
    .step .refl (BStep.check (l₁ := []) 1 (by decide))
  have s2 : BReach ⟨10, [1, 10], []⟩ ⟨10, [], [10, 1]⟩ :=
    .step s1 (BStep.check (l₁ := []) 10 (by decide))
  have s3 : BReach ⟨10, [1, 10], []⟩ ⟨9, [], [10]⟩ :=
    .step s2 (BStep.withdraw (c₁ := [10]) (c₂ := []) 1)
  exact .step s3 (BStep.withdraw (c₁ := []) (c₂ := []) 10)
