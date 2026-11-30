## Backend

The backend follows hexagonal architecture. Dependencies point inward, to the
domain and application scenarios.

### Layers

- `domain` holds business types and invariants without I/O.
- `application` holds scenarios and ports. An inbound port defines an
  operation, its input, and its result. An outbound port describes behavior
  the core needs.
- `adapters` translate HTTP, MCP, and external data into core types. Outbound
  adapters implement ports.
- The entry point sets configuration and wires adapters to scenarios.

Transport types, storage models, and external service calls belong to
adapters. The domain and application layer use their own types.

### Flow

- An inbound adapter calls an application scenario through an inbound port.
- A scenario depends on outbound ports and knows nothing about specific
  adapters.
- Translate an adapter error into a port error, keeping the cause.
- The HTTP interface and MCP use the same application scenario.

### Contracts

- HTTP models and the server interface are generated from TypeSpec.
- The adapter implements the generated interface and maps it to scenario
  types.
- A contract change starts in TypeSpec and ends with an adapter test.

### Tests

- The domain is covered by unit tests of invariants.
- Scenarios are covered by tests on fake ports.
- Adapters are covered by observable behavior: HTTP codes, bodies, errors.
- Mark tests with PostgreSQL, S3, queues, and external APIs with `#[ignore]`
  or a separate tier and run them against Compose.

### Security

- The inbound adapter completes authentication; the scenario checks
  authorization.
- Secrets come from the environment or a file, never from the repository.
- Tokens, passwords, and contents of private artifacts never reach logs.
