# Trace quality

## Minimum

- A span for every inbound request and outbound call.
- Attributes follow OpenTelemetry semantic conventions.
- Failed spans carry the `error` status.

## Sampling

The head is sampled at a low rate. Errors and requests slower than the
threshold are always kept. The threshold is set against the service SLO.

## Export

Export runs in batches in the background; a request does not wait for it. On
shutdown buffers are flushed with a timeout. An exporter failure does not
crash the application.

## Language tools

- Rust: `tracing-opentelemetry` and `opentelemetry-otlp`.
- TypeScript: `@opentelemetry/sdk-node` with HTTP auto-instrumentation.
- Python: `opentelemetry-sdk` and `opentelemetry-instrumentation-*` packages.
