---
name: hexagonal-port
description: Add an inbound or outbound port to the backend without leaking transport types and adapters into the application layer.
---

# Adding a port

1. State the scenario operation: input, result, and errors in business
   terms.
2. Declare the inbound port next to the scenario. Shape the outbound port as
   a trait or interface with a minimal set of methods.
3. Implement the scenario against ports, without adapter or transport
   imports.
4. In the adapter, translate external types to port types and back.
5. Test the scenario on a fake port and the adapter by observable behavior.

If a port starts to require an adapter type, the boundary is drawn wrong.
