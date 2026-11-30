# 0002. Python: errors as values, exceptions only at the boundary

Status: accepted, 2026-11-30.

## Context

Exceptions are not part of a function signature and are not checked by the
type checker. Callers may not learn about a possible error until runtime. In
Python this leads to hidden branches and untested scenarios.

## Decision

- The default style is pure functions. I/O, time, and randomness live at the
  boundary; a function result depends on its arguments.
- Expected errors use `Result[T, E]` from `returns`, absence of a value uses
  `Maybe`, and a deferred effect uses `IO`. Composition goes through `flow`,
  `pipe`, `.map`, `.bind`, and `.alt`.
- `domain/` and `application/` return `Result[T, E]` and do not use `raise`
  or `try/except`.
- An error is a frozen dataclass or an enum with a `Literal` code.
- `adapters/`, `infrastructure/`, and `main.py` catch exceptions from
  external libraries and translate them into `Failure`; `@safe` and
  `@safe(exceptions=(...))` cover the typical case. This is the only place
  for `try/except`.
- `BaseException` and `CancelledError` are never caught.
- Result analysis goes through `match` with
  `case _ as unreachable: assert_never(unreachable)`.
- A library's public API returns `Result` and does not wrap it in exceptions.
- `unwrap` and `failure` raise and are banned in production code; tests may
  use them. `value_or` returns a default.
- `# ty: ignore[rule]` and `typing.cast` are allowed only in adapters, with
  the rule code and a reason. A bare `# type: ignore` is banned.
- Code is compatible with Python 3.12. The external project sets the
  interpreter version.

Boundaries are checked by `ast-grep` with the `sgconfig.yml` config and rules
in `rules/` in the `python:check:boundaries` task. Declarative YAML rules ban
`raise`, `try`, `cast`, `# ty: ignore`, and `unwrap`/`failure` calls outside
allowed paths. Ruff catches a bare `except` and a broad `except Exception`.

Existing `Result` libraries were compared before the choice. `returns` is the
most mature option with typed `Result`, `Maybe`, `IO`, and composition;
`expression` is a whole FP library, `safe-result` and `result` are simpler
but develop slower and do not offer the same composition. Harness projects
use `returns`, and no home-grown `result.py` is shipped.

`easement` solves a neighboring task: it checks the dependency graph between
components — layers, public APIs, and cycles. It does not express syntax bans
on `raise`, `try`, or type suppressions, so v0 keeps ast-grep; easement can
be added as a separate pack when rules for dependencies between directories
appear.

## Consequences

- Error propagation becomes more verbose; `.map`, `.bind`, `.alt`, `flow`,
  and `pipe` from `returns` help.
- `ty` checks `match` exhaustiveness but does not notice an ignored `Result`.
  An AST check catches simple calls; review catches calls through attributes.
- Interpreter and library exceptions remain; their area is limited to
  adapters.
- Tests check the `Err` variant, not exception text.
- Branch coverage is at least 90%, mutation score at least 80% on changed
  modules. Mutations run as a separate task.
