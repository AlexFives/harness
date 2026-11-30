## Traces

A trace shows the path of a request through services and the time spent at
each step. A span describes one operation at a boundary.

- Use OpenTelemetry. Context travels in the `traceparent` header and gRPC
  metadata.
- A span is created at a boundary: an inbound request, an outbound call, a
  storage request, a message handling.
- There are no spans inside the domain and application layer: time is spent
  at boundaries.
- A span name is an operation: `GET /orders/{id}`, `orders.find`,
  `orders.created`.
- Attributes follow OpenTelemetry semantic conventions:
  `http.request.method`, `db.system`, `messaging.system`.
- Mark an error with the `error` status and one exception event.
- Head sampling is low; errors and slow requests are always sampled.
- The current `trace_id` and `span_id` are passed to the logger when the
  service writes logs.
- Do not duplicate operation duration in attributes: the span measures it.
