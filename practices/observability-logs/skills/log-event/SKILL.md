---
name: log-event
description: Add a structured log event at a service boundary with mandatory fields and no leaks.
---

# Log event

1. Define the boundary and the event: operation start, completion, or
   rejection.
2. Choose the level by consequences, not by the call site.
3. Set a stable `event` name in `snake_case`.
4. Put data into fields: identifiers, `duration_ms`, status, error code.
5. Pass `trace_id` and `span_id` from the current context.
6. Check fields for secrets, tokens, cookies, and personal data.
7. Add a test for the record format and masking.
