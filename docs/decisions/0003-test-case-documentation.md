# 0003. Test case documentation with six fields

Status: accepted, 2026-11-30.

## Context

A test name and its code do not always show what is checked, which data is
prepared, and which effects are expected. As a result, review and failure
analysis require reading the implementation.

## Decision

Each test case is described by a short behavior and five fields: `Entity`,
`Given`, `Input`, `Then`, `Side effects`. Fields are mandatory, follow the
given order, and cannot be empty; when there are no effects, the value is
`none`. The format is defined in `practices/testing/AGENTS.md`.

In Python the description lives in the test docstring and is checked by the
declarative ast-grep rules `test-case-requires-docstring` and
`test-case-docstring-fields` in the `python:check:tests` task. The rules find
`test_*` functions through the shared `python-test-case` util and require a
docstring with non-empty fields in the right order.

## Consequences

- A test case reads without parsing code and looks the same in every project.
- A new test without a description fails `python:check`.
- Language packs without ast-grep rules check the format in review; the rule
  remains mandatory for them.
