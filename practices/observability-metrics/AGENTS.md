## Metrics

A metric answers how the system changes over time. It is added when it has a
panel, an alert, or an owner.

- Collect metrics at boundaries: handlers, clients, queues, connection
  pools. The domain and application layer do not increment counters.
- Metric name: `<domain>_<object>_<unit>`. A counter ends with `_total`,
  time with `_seconds`, size with `_bytes`.
- The minimum for a service: traffic, errors, latency, saturation.
- Labels come from a known set: method, route template, status class, error
  type.
- User data values in labels are banned: they give unbounded cardinality.
- The route in a label is a template `/orders/{id}`, not a concrete path.
- Latency is a histogram with buckets for the SLO. The metrics backend
  computes percentiles, not the application.
- Count an error with a separate counter labeled by type instead of deriving
  it from status.
- Enable a `trace_id` exemplar on latency histograms when the service writes
  traces.
- A metric without a panel, an alert, or an owner is not added.
- Web Vitals and client metrics are sent as a batch with bounded
  cardinality.
