## Testing

A test describes observable behavior, not implementation details. One test
checks one failure reason.

- Unit tests do not touch the network, write to disk, or depend on wall-clock
  time.
- External dependencies are replaced by fakes; real services are checked only
  in the integration tier.
- A bug is reproduced by a failing test first, then fixed.
- A flaky test is a defect: fix or delete it; do not rerun it.
- Test data is built by factories; shared mutable fixtures are not used.

### Test case format

Every test case is documented next to the test: a short description of the
checked behavior and five mandatory fields.

- `Entity:` — the tested entity: a function, method, or scenario.
- `Given:` — preparation data and state before the call.
- `Input:` — input data of the call.
- `Then:` — expected result.
- `Side effects:` — observable side effects; `none` if there are none.

```python
def test_expired_token_is_rejected() -> None:
    """Reject an expired token.

    Entity: TokenValidator.validate
    Given: token expired one minute ago
    Input: token = expired_token
    Then: TokenExpired error
    Side effects: none
    """
```

Fields are mandatory, follow the given order, and cannot be empty. The
language pack checks the format with its own task, for example
`python:check:tests`.

### Coverage

- Project branch coverage is at least 90%.
- Generated code, migrations, `if TYPE_CHECKING`, `Protocol` bodies, and
  `@overload` are excluded.
- `# pragma: no cover` is allowed for unreachable or platform branches and
  requires a justification in review.
- Coverage does not replace behavior checks: a test without an assertion does
  not count.

### Mutations

- Mutation score is at least 80% on changed modules.
- A surviving mutation needs a new test or a documented equivalence proof.
- The mutation run is a separate language task, not part of the fast
  `harness:check`.

### Properties

Use property-based tests for invariants and input parsing when they give more
than examples. The generator must be reproducible by seed.
