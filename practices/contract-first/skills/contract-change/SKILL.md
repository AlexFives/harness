---
name: contract-change
description: Change an HTTP, gRPC, or WebSocket contract through the source, regenerate artifacts, and check compatibility.
---

# Contract change

1. Identify the transport and source: TypeSpec for HTTP, `.proto` for gRPC,
   protocol and message schemas for WebSocket.
2. Change the source: model, operation, message, or error.
3. Run `mise run contract:generate`.
4. Check the diff and compatibility: OpenAPI, `buf breaking`, message
   schemas, and golden examples. Look for wrong edits in the generated files
   in the source.
5. If the generator loses a contract constraint, add a narrow postprocessing
   step with an input shape check.
6. Run `mise run contract:check` and the tests of the adapter that uses the
   changed interface.
