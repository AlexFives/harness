# Test quality

| Tier | What it checks | Dependencies |
| --- | --- | --- |
| Unit | Invariants, scenarios, pure functions | None |
| Integration | Adapters, storage, external services | Compose or test containers |
| E2E | Full user scenario | Built application |

## Coverage

At least 90% branch coverage for project code. The report must show uncovered
lines. Exceptions are listed in `AGENTS.md` and checked in review.

## Mutations

At least 80% for changed modules. The full run is a separate task. Surviving
mutations are analyzed in `skills/mutation-triage`.

## Language tools

- Python: `pytest-cov` for coverage, `mutmut` for mutations.
- Rust: `cargo-llvm-cov` for coverage, `cargo-mutants` for mutations.
- TypeScript: test runner coverage, StrykerJS for mutations.
