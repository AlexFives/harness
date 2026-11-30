# Log quality

## Mandatory fields

| Field | Meaning |
| --- | --- |
| `time` | event time in UTC, ISO 8601 |
| `level` | `debug`, `info`, `warn`, `error` |
| `event` | stable `snake_case` name |
| `message` | human-readable text |
| `service` | service name |

If the service writes traces, records also carry `trace_id` and `span_id`.

## Levels

`debug` is off in production. `info` describes scenario steps. `warn` is a
recoverable anomaly. `error` is a failure that needs investigation.

## Masking

Fields with secrets, tokens, cookies, and personal data are masked in the
logger. The field set is defined once and covered by a test.

## Language tools

- Rust: `tracing` and `tracing-subscriber` with a JSON formatter.
- TypeScript: `pino`.
- Python: `structlog`.
