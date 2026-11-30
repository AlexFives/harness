## Contracts

The external interface defines the contract, not the implementation. The
approach is the same for HTTP, gRPC, and WebSocket: one source, generated
artifacts, committed results, and an up-to-date check in
`mise run contract:check`.

| Transport | Source | Artifacts |
| --- | --- | --- |
| HTTP/REST | TypeSpec | OpenAPI, TS types, server interface |
| gRPC | `.proto` | server stubs and clients |
| WebSocket | protocol and message schemas | event types and validators |

Common order:

1. Update the contract source.
2. Run `mise run contract:generate`.
3. Check compatibility and the diff of generated files.
4. Implement the server and client against the generated interfaces.
5. Commit the artifacts together with the source.

### Entry points

The project keeps `contracts/generate.sh`. `mise run contract:generate` runs
it without flags, `mise run contract:check` with `--check`. The script
orchestrates the transport generator; keep complex postprocessing in a
program in the project language.

### HTTP/REST

TypeSpec in `contracts/` is the source of OpenAPI, TS types, and the server
interface. Check compatibility against `contracts/openapi.yaml`.

### gRPC

`.proto` is the only source. Check compatibility with `buf breaking` against
the base branch, and style with `buf lint`. `buf` is part of the practice
tools. Commit generated stubs. The adapter implements the service interface
and translates gRPC statuses into scenario errors.

### WebSocket

Describe the handshake, authentication, messages, order, state transitions,
and close codes in `docs/protocols/`. Message schemas are the source of types
and validators. `contract:check` compares schemas and golden messages; an
integration test checks the real channel.

Do not edit generated files: change the contract or the postprocessing.
