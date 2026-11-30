---
name: python-typing
description: Write strict Python 3.12 annotations without Any, with Protocol for ports and suppressions only at external library boundaries.
---

# Strict types

1. Annotate public functions, methods, and fields.
2. Replace `Any` with `object` plus a check, `Protocol`, `TypedDict`, or a
   generic.
3. For a port use `Protocol`; for domain data use a frozen dataclass;
   pydantic only at the boundary.
4. For generics and aliases use PEP 695: `class Ok[T]` and
   `type Result[T, E] = …`.
5. Allow `# ty: ignore[rule]` and `typing.cast` only in adapters, with a
   comment about the library and the reason.
6. A bare `# type: ignore` is banned.
7. Run `mise run python:typecheck`.

If the project chose basedpyright, use `# pyright: ignore[rule]` and do not
mix it with ty in one project.
