# Metric quality

## Minimum

| Signal | Metric |
| --- | --- |
| Traffic | `<domain>_requests_total` |
| Errors | `<domain>_errors_total` |
| Latency | `<domain>_request_duration_seconds` |
| Saturation | queue, connection pool, memory |

## Cardinality

Labels are bounded by the product of known sets. Route, status, and error
type fit. User, request, and session identifiers do not: they give unbounded
cardinality.

## Buckets

The latency histogram is built for the SLO. Starting set: 50, 100, 250, 500,
1000, and 2500 milliseconds.

## Export

Export runs in batches in the background; a request does not wait for it. On
shutdown buffers are flushed with a timeout. An exporter failure does not
crash the application.

## Language tools

- Rust: `opentelemetry` and `opentelemetry-otlp` with OTLP metrics.
- TypeScript: `@opentelemetry/sdk-node` with OTLP metrics.
- Python: `opentelemetry-sdk` with OTLP metrics.
