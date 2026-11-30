---
name: integration-tier
description: Choose a backend test tier — unit, adapter, Compose integration, or a full pilot scenario — without mixing them in one run.
---

# Integration test tier

1. Unit tests check invariants and scenarios on fakes, without network or
   disk.
2. Adapter tests check HTTP or MCP against the contract without external
   services.
3. Integration tests start only the needed Compose service and check the
   adapter.
4. Pilot tests run the full scenario through the API and check the observable
   result.
5. Mark external tests with `#[ignore]` and run them as a separate mise task.

Each tier must fail for its own reason. If a test needs the whole Compose
stack for one adapter, lower the tier.
