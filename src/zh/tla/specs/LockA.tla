---------------------------- MODULE LockA ----------------------------
EXTENDS Integers
(* --algorithm LockA
variables flag = [i \in {0,1} |-> FALSE];
process P \in {0,1}
begin
  wait: await ~flag[1 - self];     \* 对方没举旗，我就进
  set:  flag[self] := TRUE;
  cs:   skip;                        \* 临界区
  exit: flag[self] := FALSE;
end process;
end algorithm; *)
\* BEGIN TRANSLATION (chksum(pcal) = "c82165ea" /\ chksum(tla) = "adfda468")
VARIABLES pc, flag

vars == << pc, flag >>

ProcSet == ({0,1})

Init == (* Global variables *)
        /\ flag = [i \in {0,1} |-> FALSE]
        /\ pc = [self \in ProcSet |-> "wait"]

wait(self) == /\ pc[self] = "wait"
              /\ ~flag[1 - self]
              /\ pc' = [pc EXCEPT ![self] = "set"]
              /\ flag' = flag

set(self) == /\ pc[self] = "set"
             /\ flag' = [flag EXCEPT ![self] = TRUE]
             /\ pc' = [pc EXCEPT ![self] = "cs"]

cs(self) == /\ pc[self] = "cs"
            /\ TRUE
            /\ pc' = [pc EXCEPT ![self] = "exit"]
            /\ flag' = flag

exit(self) == /\ pc[self] = "exit"
              /\ flag' = [flag EXCEPT ![self] = FALSE]
              /\ pc' = [pc EXCEPT ![self] = "Done"]

P(self) == wait(self) \/ set(self) \/ cs(self) \/ exit(self)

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
