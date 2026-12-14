# Explore delayed outbound acknowledgements after session takeover

One client, packet IDs 1 and 2, at most three connection epochs and four logical publications. Queued ACKs are tagged with the server-side connection epoch at decode time. Within a live TCP connection, ACK order is respected by the model: only the current pending generation may generate a queued ACK. Old connection queues can be delayed across clean/persistent takeover. No wire or native broker implementation claim.

Run `node formal/lifecycle.mjs`. Baseline must pass with nonzero coverage, and deliberately weakened guards must yield the named invariant violations. Bounded host model only.
