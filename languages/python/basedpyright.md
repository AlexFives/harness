# basedpyright

`basedpyright` is a mature alternative to `ty` with a strict mode and
detailed rules for untyped values. The pack uses `ty` by default; this
document describes a project that chooses `basedpyright`.

## Installation

```toml
[dependency-groups]
pyright = ["basedpyright"]
```

```sh
uv sync --group pyright
```

## Configuration

```toml
[tool.basedpyright]
typeCheckingMode = "strict"
reportAny = "error"
reportExplicitAny = "error"
reportUnknownMemberType = "error"
reportUnknownVariableType = "error"
reportUnknownArgumentType = "error"
reportUnusedIgnore = "error"
reportIgnoreCommentWithoutRule = "error"
```

Run: `mise run python:typecheck:basedpyright`.

## Suppressions

- Syntax: `# pyright: ignore[reportAny]` with a comment about the library.
- A suppression is allowed only in adapters and only for a poorly typed
  external library.
- `reportUnusedIgnore` prevents leaving a stale suppression.
- Files without annotations are not excluded: `reportUnknown*` must be an
  error.

`ty` and `basedpyright` use different suppression comments. A project picks
one checker and does not mix `# ty: ignore` with `# pyright: ignore`.
