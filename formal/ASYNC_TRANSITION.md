# Model persistent inbound QoS 2 handshakes and reconnect loss

One client and one packet ID reused for two sequential logical publications. Sender phases await PUBREC and PUBCOMP; responses may be lost; persistent reconnect preserves receiver pending state. Application effect is modeled atomically with durable PUBREL processing. No claim of MQTT wire integration, arbitrary malicious sender behavior, QoS 2 broker implementation, or real exactly-once storage.

Run `node formal/async-transition.mjs`. Baseline must pass, non-vacuity counters must be nonzero, and each deliberately unsafe mutation must produce its expected violation. This is an executable finite host model; native runtime refinement is separate.
