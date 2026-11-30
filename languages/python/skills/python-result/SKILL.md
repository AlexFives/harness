---
name: python-result
description: Return an expected error as a Result value from returns, compose pure functions, and do not raise domain exceptions.
---

# Result instead of exceptions

1. For an operation that can end with an expected error, declare
   `-> Result[T, E]` from `returns.result` and return `Success(value)` or
   `Failure(error)`.
2. Describe the error as a frozen dataclass or an enum with a `Literal` code.
3. In the domain and application do not use `raise` and `try/except`;
   validation returns `Failure`.
4. At an adapter boundary wrap an external library call in `@safe` or
   `@safe(exceptions=(...))` so the exception becomes `Failure`. Narrow the
   exception set when it is known.
5. Compose operations from pure functions: `.map`, `.bind`, `.alt`, `flow`,
   `pipe`; use `Maybe` instead of `None` for an expected absent value.
6. Analyze the result with `match` and add
   `case _ as unreachable: assert_never(unreachable)`. `value_or` returns a
   default.
7. In a test check the `Failure` variant and its fields, not exception text.

Do not use `unwrap` and `failure` in production: they raise. Tests may use
them. ty checks `match` exhaustiveness but does not notice an ignored result;
`python:check:boundaries` checks the syntax bans.
