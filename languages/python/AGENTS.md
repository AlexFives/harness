## Python

The project is managed by `uv`. The external project sets the interpreter
version through `requires-python` and `.python-version`; harness code is
compatible with Python 3.12.

### Commands

- `mise run python:fmt` — formatting.
- `mise run python:check` — lockfile, format, lints, types, boundaries, test
  descriptions, complexity, and coverage.
- `mise run python:coverage` — tests with branch coverage.
- `mise run python:complexity` — cyclomatic complexity threshold via xenon.
- `mise run python:complexity:report` — radon report on complexity and
  maintainability.
- `mise run python:mutation` — mutation run, separate from `harness:check`.
- `uv run …` — a one-off command in the project environment.

### Pure code and Result

The main building block is a pure function: the result depends only on
arguments, and I/O, time, and randomness live at the boundary. Expected errors
are returned as `Result[T, E]` from `returns`.

- `returns` is the main tool: `Result` for expected errors, `Maybe` for an
  absent value, `IO` for a deferred effect, `flow` and `pipe` for composition,
  `returns.pointfree` for pointfree chains.
- Prefer composition with `.map`, `.bind`, and `.alt` over a chain of
  conditional checks when it reads simpler.
- Do not wrap calls in `Result` and `Maybe` when they cannot end with an
  expected error or an absent value.
- `domain/` and `application/` do not use `raise` and `try/except`.
- A factory returns `Failure` instead of raising.
- `adapters/`, `infrastructure/`, and `main.py` catch exceptions from external
  libraries and translate them into `Failure`; use `@safe` or
  `@safe(exceptions=(...))` from `returns.result`.
- `@safe` without arguments catches `Exception`; narrow it with
  `@safe(exceptions=(...))` when the exception type is known.
- Do not catch `BaseException` or `CancelledError`.
- Analyze the result with `match`; end it with
  `case _ as unreachable: assert_never(unreachable)`.
- An error is a frozen dataclass or an enum with a `Literal` code. A string
  is not an error type.
- `unwrap` and `failure` are banned in production code: they raise. Tests may
  use them. `value_or` returns a default.

### Types

- `ty` by default; all warnings count as errors.
- `basedpyright` is the alternative described in `basedpyright.md`.
- `Any` is banned outside boundaries. For an external value use `object`,
  `Protocol`, or `TypedDict`.
- Public functions and methods are annotated.
- `# ty: ignore[rule]` and `typing.cast` are allowed only in adapters. State
  the reason and the library in a comment.
- A bare `# type: ignore` is banned.
- Shape ports with `Protocol`, the domain with frozen dataclasses, and use
  pydantic at boundaries.
- For generics and aliases use the PEP 695 syntax: `class Cache[K, V]` and
  `type Handler = Callable[[Request], Result[Response, Error]]`.

### Async

- Start a task group with `asyncio.TaskGroup`, set timeouts with
  `asyncio.timeout`.
- Move a blocking call to `asyncio.to_thread`.
- Do not create a background task without an owner and a way to await it.
- Propagate `CancelledError`.

### Structure

- `src/<package>/` — code, `tests/` — tests, `scripts/` — harness checks.
- Name a module by purpose, not by file type. Keep `__init__.py` minimal.
- Imports point inward: adapters → application → domain.

### Tests

- pytest; unit tests do not touch the network or write to disk.
- Mark integration tests with `@pytest.mark.integration`.
- Each test case is described by a six-field docstring: a short description,
  `Entity`, `Given`, `Input`, `Then`, `Side effects`. The format is defined
  in `practices/testing` and checked by ast-grep rules in
  `python:check:tests`.
- Project branch coverage is at least 90%.
- Mutation score is at least 80% on changed modules.
- New behavior starts with a failing test.

### Documentation

- Write docstrings and comments in English; write user-facing documentation
  in the project language the user chose.
- In a public function docstring describe arguments, result, and `Failure`
  variants.
