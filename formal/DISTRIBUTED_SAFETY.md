# Distributed safety obligations

One serialized outbound session, positive connection epoch, packet ID range 1..65535, three inflight slots. Pending is modeled for one packet; count reflects all pending packets. No authentication, wire, durable sessions or native refinement claim.

Run `z3 formal/distributed-safety.smt2`. Expected results: unsat, unsat, unsat, sat, sat. UNSAT checks exclude invariant violations under the stated assumptions; SAT checks are positive or weakened-rule witnesses, not production test receipts. Integer arithmetic is mathematical, with explicit bounds where modeled. These are abstract safety obligations, not a compiler refinement proof.
