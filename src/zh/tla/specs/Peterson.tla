---------------------------- MODULE Peterson ----------------------------
EXTENDS Integers
(* --algorithm Peterson
variables flag = [i \in {0,1} |-> FALSE], turn = 0;
fair process P \in {0,1}
begin
  loop: while TRUE do
    set:  flag[self] := TRUE;
    give: turn := 1 - self;          \* 谦让：让对方先
    wait: await ~flag[1 - self] \/ turn = self;
    cs:   skip;
    exit: flag[self] := FALSE;
  end while;
end process;
end algorithm; *)
\* BEGIN TRANSLATION (chksum(pcal) = "8cfd85b" /\ chksum(tla) = "d7489240")
VARIABLES pc, flag, turn

vars == << pc, flag, turn >>

ProcSet == ({0,1})

Init == (* Global variables *)
        /\ flag = [i \in {0,1} |-> FALSE]
        /\ turn = 0
        /\ pc = [self \in ProcSet |-> "loop"]

loop(self) == /\ pc[self] = "loop"
              /\ pc' = [pc EXCEPT ![self] = "set"]
              /\ UNCHANGED << flag, turn >>

set(self) == /\ pc[self] = "set"
             /\ flag' = [flag EXCEPT ![self] = TRUE]
             /\ pc' = [pc EXCEPT ![self] = "give"]
             /\ turn' = turn

give(self) == /\ pc[self] = "give"
              /\ turn' = 1 - self
              /\ pc' = [pc EXCEPT ![self] = "wait"]
              /\ flag' = flag

wait(self) == /\ pc[self] = "wait"
              /\ ~flag[1 - self] \/ turn = self
              /\ pc' = [pc EXCEPT ![self] = "cs"]
              /\ UNCHANGED << flag, turn >>

cs(self) == /\ pc[self] = "cs"
            /\ TRUE
            /\ pc' = [pc EXCEPT ![self] = "exit"]
            /\ UNCHANGED << flag, turn >>

exit(self) == /\ pc[self] = "exit"
              /\ flag' = [flag EXCEPT ![self] = FALSE]
              /\ pc' = [pc EXCEPT ![self] = "loop"]
              /\ turn' = turn

P(self) == loop(self) \/ set(self) \/ give(self) \/ wait(self) \/ cs(self)
              \/ exit(self)

Next == (\E self \in {0,1}: P(self))

Spec == /\ Init /\ [][Next]_vars
        /\ \A self \in {0,1} : WF_vars(P(self))

\* END TRANSLATION 
MutualExclusion == ~(pc[0] = "cs" /\ pc[1] = "cs")
StarvationFree == \A i \in {0,1} : []<>(pc[i] = "cs")
=============================================================================
