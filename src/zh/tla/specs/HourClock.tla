---------------------------- MODULE HourClock ----------------------------
EXTENDS Naturals
VARIABLE hr

HCini  == hr = 1                 \* 从 1 点开始（Lamport 原版是 hr \in 1..12）
HCnxt  == hr' = IF hr # 12 THEN hr + 1 ELSE 1
HC     == HCini /\ [][HCnxt]_hr /\ WF_hr(HCnxt)
EventuallyNoon == []<>(hr = 12)   \* 活性：总会一再走到 12 点

TypeOK == hr \in 1..12
NeverMidnight == hr # 12          \* 故意写错的“性质”，看 TLC 怎么反驳
=============================================================================
