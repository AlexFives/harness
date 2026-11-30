## Logs

A log event answers what happened to a specific request. Boundaries log; the
domain does not.

- Log at boundaries: HTTP and gRPC handlers, external service clients,
  queues, storages, background tasks.
- The domain and application layer do not log: they return values and
  `Result`. The boundary that handled the error logs it.
- Format is JSON, one record per line, stable field names.
- Mandatory fields: `time`, `level`, `event`, `message`, `service`.
- If the service writes traces, every record includes `trace_id` and
  `span_id`.
- `event` is a stable `snake_case` name; `message` is human-readable text.
- Put variable data into separate fields instead of concatenating it into
  `message`.
- Levels: `debug` for diagnostics, `info` for scenario steps, `warn` for
  recoverable anomalies, `error` for failures that need investigation.
- An expected validation rejection is `warn` with an error code, not
  `error`.
- One error, one record. A layer that returned `Result` does not log it.
- Secrets, tokens, cookies, request bodies, and personal data are never
  logged.
- The logger masks data, not every call site. Masking is covered by a test.
- Batch processing writes counters and duration, not one record per item.
- Browser and mobile application errors go to a tracker, not only to the
  console.
