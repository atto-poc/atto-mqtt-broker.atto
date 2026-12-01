# atto-mqtt-broker.atto

MQTT sessions, topic subscriptions, retained messages and bounded delivery queues.

## Proof of concept

Disconnect a durable subscriber and verify delivery behavior on reconnect.

## Status

This repository currently documents the proposed scope.

<!-- atto-poc-roadmap-v1 -->
## Implementation roadmap

Proposed work, not verified functionality. Preserve existing evidence and holds.

**First executable demo:** Connect simulated devices, subscribe, publish, reconnect and recover session.

### Architecture
- session registry
- topic trie
- QoS state machine
- transport

Use typed operations, explicit state ownership, bounded queues and replaceable I/O adapters.

### Milestones
1. Define state, operations, errors, package entry point and deterministic reference fixture.
2. Implement the components above and compare the demo against the reference.
3. Add applicable concurrency, cancellation, backpressure, resource bounds and negative tests.
4. Add applicable persistence and networking; exercise interruption, duplication and recovery.
5. Check domain invariants through property tests and bounded model checking or SMT where appropriate; record assumptions and counterexamples.
6. Qualify real guest execution and benchmark throughput, p50/p95/p99 latency, peak memory and allocations on pinned workloads.

### Acceptance
- QoS transitions and duplicate handling obey selected protocol subset.
- Distinguish planned, implemented, executed, host-only, unsupported and NOT_EXECUTED; zero-step CI is not evidence.
- Test applicable Java, Rust, LLVM, Forge, Cranelift, .NET, WASM and JS independently. AOT/zero guest GC are targets where supported; pin source/compiler SHAs and runner receipts.
- Keep reproducible fixtures and report compiler/runtime/library gaps upstream.

Layout: `src/` domain/adapters, `tests/` fixtures, `formal/` models, `bench/` workloads, `docs/` evidence. See [spec](https://github.com/atto-lang/atto-spec) and [POC conformance](https://github.com/atto-poc/atto-poc-conformance).
<!-- /atto-poc-roadmap-v1 -->

<!-- atto-poc-implementation-v2 -->
## Detailed implementation design (proposed)

### Components and ownership
Session registry, topic tree, inflight ledger, retained store. Typed message contracts, explicit owners, bounded buffers.

### Algorithm and implementation order
Start with local QoS 0 then QoS 1 packet IDs, reconnect and retransmit unacknowledged deliveries; separate retained messages from offline session queues. Add QoS 2 only after state-machine verification.

### Executable acceptance workload
Use pinned MQTT client; publish and subscribe, reconnect mid-delivery, verify retained state and duplicate policy; reject invalid topic/filter and expired session.

### Formal obligations
Model QoS state transitions, scoped packet IDs and session fencing; prove no unauthorized state transitions. Document assumptions, bounds, solver and counterexamples; model results do not certify compiled guests.

### Benchmark
Message rate, reconnect latency and inflight memory. Pin workload, source/compiler SHA, environment and actual runner; report raw samples, allocation and peak memory.

### Delivery gates
- Deterministic Atto fixture and independent oracle; negative cases.
- Execute real guest, then add persistence/transport and interruption tests as applicable.
- Formal checks and applicable backend parity; AOT/zero-guest-GC require evidence. Host-only and zero-step CI are not executed guest evidence.
<!-- /atto-poc-implementation-v2 -->
