------------------------------ MODULE Transfer ------------------------------
EXTENDS Integers, TLC
CONSTANT N            \* 同时发起的转账请求个数

(* --algorithm transfer
variables alice = 10, bob = 0;

process Wire \in 1..N
variables amount \in 1..10;
begin
  Check:
    if alice >= amount then        \* 先检查余额 ……
  Withdraw:
      alice := alice - amount;      \* …… 再扣款：两步之间别人能插进来
  Deposit:
      bob := bob + amount;
    end if;
end process;
end algorithm; *)
\* BEGIN TRANSLATION (chksum(pcal) = "85e58abd" /\ chksum(tla) = "2559f51d")
VARIABLES pc, alice, bob, amount

vars == << pc, alice, bob, amount >>

ProcSet == (1..N)

Init == (* Global variables *)
        /\ alice = 10
        /\ bob = 0
        (* Process Wire *)
        /\ amount \in [1..N -> 1..10]
        /\ pc = [self \in ProcSet |-> "Check"]

Check(self) == /\ pc[self] = "Check"
               /\ IF alice >= amount[self]
                     THEN /\ pc' = [pc EXCEPT ![self] = "Withdraw"]
                     ELSE /\ pc' = [pc EXCEPT ![self] = "Done"]
               /\ UNCHANGED << alice, bob, amount >>

Withdraw(self) == /\ pc[self] = "Withdraw"
                  /\ alice' = alice - amount[self]
                  /\ pc' = [pc EXCEPT ![self] = "Deposit"]
                  /\ UNCHANGED << bob, amount >>

Deposit(self) == /\ pc[self] = "Deposit"
                 /\ bob' = bob + amount[self]
                 /\ pc' = [pc EXCEPT ![self] = "Done"]
                 /\ UNCHANGED << alice, amount >>

Wire(self) == Check(self) \/ Withdraw(self) \/ Deposit(self)

(* Allow infinite stuttering to prevent deadlock on termination. *)
Terminating == /\ \A self \in ProcSet: pc[self] = "Done"
               /\ UNCHANGED vars

Next == (\E self \in 1..N: Wire(self))
           \/ Terminating

Spec == Init /\ [][Next]_vars

Termination == <>(\A self \in ProcSet: pc[self] = "Done")

\* END TRANSLATION 

NoOverdraft == alice >= 0
MoneyConserved == alice + bob = 10
=============================================================================
