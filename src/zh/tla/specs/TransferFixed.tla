------------------------------ MODULE TransferFixed ------------------------------
EXTENDS Integers, TLC
CONSTANT N            \* 同时发起的转账请求个数

(* --algorithm transfer
variables alice = 10, bob = 0;

fair process Wire \in 1..N
variables amount \in 1..10;
begin
  Check:
    if alice >= amount then        \* 检查和扣款在同一个标签里
      alice := alice - amount;      \* = 一个原子步骤
  Deposit:
      bob := bob + amount;
    end if;
end process;
end algorithm; *)
\* BEGIN TRANSLATION (chksum(pcal) = "984832df" /\ chksum(tla) = "7a55864")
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
                     THEN /\ alice' = alice - amount[self]
                          /\ pc' = [pc EXCEPT ![self] = "Deposit"]
                     ELSE /\ pc' = [pc EXCEPT ![self] = "Done"]
                          /\ alice' = alice
               /\ UNCHANGED << bob, amount >>

Deposit(self) == /\ pc[self] = "Deposit"
                 /\ bob' = bob + amount[self]
                 /\ pc' = [pc EXCEPT ![self] = "Done"]
                 /\ UNCHANGED << alice, amount >>

Wire(self) == Check(self) \/ Deposit(self)

(* Allow infinite stuttering to prevent deadlock on termination. *)
Terminating == /\ \A self \in ProcSet: pc[self] = "Done"
               /\ UNCHANGED vars

Next == (\E self \in 1..N: Wire(self))
           \/ Terminating

Spec == /\ Init /\ [][Next]_vars
        /\ \A self \in 1..N : WF_vars(Wire(self))

Termination == <>(\A self \in ProcSet: pc[self] = "Done")

\* END TRANSLATION 

NoOverdraft == alice >= 0
MoneyConserved == alice + bob = 10
EventuallyBalanced == <>[](alice + bob = 10)
=============================================================================
