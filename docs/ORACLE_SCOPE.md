# Executable reference foundation

Run `node formal/oracle.mjs`. Local execution: `{"cases":8,"inflightCapacity":3,"scope":"serialized host QoS 1 outbound"}`.

This is a bounded, serialized host reference with negative cases. It has no Atto compilation, persistence, network client, replication, crash recovery or concurrency claim. One simulated session and two literal retained topics; no MQTT framing, subscriptions, inbound QoS 1, QoS 2, offline queue or real persistence. The epoch fences stale connection operations in memory only.
