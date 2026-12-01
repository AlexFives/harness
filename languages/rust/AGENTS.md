## Rust

The code is built as a Cargo workspace. `mise.toml` sets the Rust version,
and `Cargo.lock` resolves dependencies.

### Commands

- `mise run rust:fmt` — formatting.
- `mise run rust:check` — formatting, Clippy, `cargo-machete`, tests.
- `mise run rust:test` — workspace tests.
- `mise run rust:deny` — dependency policy: advisories, licenses, bans, and
  sources.
- `mise exec -- cargo …` — a one-off command with the pinned toolchain.

### Errors

- The domain and application layer return their own error types.
- `anyhow` is allowed at the binary boundary and in adapters, but does not
  leak into ports and the domain.
- Do not use `unwrap` and `expect` in library code; Clippy forbids them.
- Return errors with context: what was done, which input, what was expected.

### Async

- Do not block the executor: move CPU work and blocking I/O to
  `spawn_blocking`.
- Keep locks and transactions in the smallest scope.
- Document public async functions: cancellation, timeouts, operation order.

### Modules and documentation

- Name a module by purpose, not by file type.
- Document the public API in rustdoc: input limits, errors, guarantees.
- Widen visibility as needed; do not add `pub` without a reason.
- Do not edit generated crates: change the contract or the postprocessing.

### Dependencies

- `cargo-deny` reads `deny.toml` from the repository root.
- Run `rust:deny` on a schedule and before releases, not in the fast check.
- A new license or source needs a deliberate `deny.toml` change.
- Fix an advisory by upgrading; ignore only with a reason and an expiry.

### Tests

- Unit tests live next to the code, integration tests in `tests/`.
- Mark tests with external services with `#[ignore]` and run them as a
  separate task.
- New behavior starts with a failing test of the observable result.
