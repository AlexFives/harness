---
name: span-instrumentation
description: Wrap an operation at a service boundary in a span with a name, attributes, and an error status.
---

# Span

1. Define the boundary and the operation visible from outside.
2. Name the span by operation, not by function.
3. Set attributes from semantic conventions: method, route, system, storage
   operation.
4. Check context propagation: `traceparent` for HTTP, metadata for gRPC.
5. Mark a failure with the `error` status and an exception event.
6. Do not create spans for private methods and internal domain calls.
7. Run the scenario and check the span tree and durations.
