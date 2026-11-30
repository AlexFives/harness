---
name: library-api
description: Design a library's public API on Result without exceptions, with py.typed, semver, and runnable examples.
---

# Library public API

1. Define the minimal set of public names and export them from the root.
2. Use `Result` for expected errors, without wrapping them in exceptions.
3. Write the docstring: arguments, result, and `Err` variants.
4. Add `py.typed` and check types from the consumer's side.
5. Rate the change by semver; breaking changes only in a major version.
6. Add a runnable example for the main scenario.
7. Check that import has no side effects and no network access.
