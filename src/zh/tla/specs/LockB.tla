---------------------------- MODULE LockB ----------------------------
EXTENDS Integers
(* --algorithm LockB
variables flag = [i \in {0,1} |-> FALSE];
process P \in {0,1}
begin
  set:  flag[self] := TRUE;          \* 先举旗
  wait: await ~flag[1 - self];       \* 再等对方放下
  cs:   skip;
  exit: flag[self] := FALSE;
end process;
end algorithm; *)
\* BEGIN TRANSLATION (chksum(pcal) = "eec926f3" /\ chksum(tla) = "a6c98310")
VARIABLES pc, flag

vars == << pc, flag >>

ProcSet == ({0,1})

Init == (* Global variables *)
        /\ flag = [i \in {0,1} |-> FALSE]
        /\ pc = [self \in ProcSet |-> "set"]

set(self) == /\ pc[self] = "set"
             /\ flag' = [flag EXCEPT ![self] = TRUE]
             /\ pc' = [pc EXCEPT ![self] = "wait"]

wait(self) == /\ pc[self] = "wait"
              /\ ~flag[1 - self]
              /\ pc' = [pc EXCEPT ![self] = "cs"]
              /\ flag' = flag

cs(self) == /\ pc[self] = "cs"
            /\ TRUE
            /\ pc' = [pc EXCEPT ![self] = "exit"]
            /\ flag' = flag

exit(self) == /\ pc[self] = "exit"
              /\ flag' = [flag EXCEPT ![self] = FALSE]
              /\ pc' = [pc EXCEPT ![self] = "Done"]

P(self) == set(self) \/ wait(self) \/ cs(self) \/ exit(self)

(* Allow infinite stuttering to prevent deadlock on termination. *)
Terminating == /\ \A self \in ProcSet: pc[self] = "Done"
               /\ UNCHANGED vars

Next == (\E self \in {0,1}: P(self))
           \/ Terminating

Spec == Init /\ [][Next]_vars

Termination == <>(\A self \in ProcSet: pc[self] = "Done")

\* END TRANSLATION 
MutualExclusion == ~(pc[0] = "cs" /\ pc[1] = "cs")
=============================================================================
