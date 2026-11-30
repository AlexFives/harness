---
name: ts-strict-types
description: Remove any, assertions, and incomplete switch statements in TypeScript, replacing them with checks, unknown, and complete union maps.
---

# Strict TypeScript types

1. Find `any`, `as`, and `!` in the changed code. For an external value use
   `unknown` and a shape check.
2. Replace an `if`/`switch` ladder over a discriminant with a complete
   `Record<Union, T>` map when branches differ only in data.
3. Check that a new union variant breaks the build instead of falling into
   `default`.
4. For optional fields respect `exactOptionalPropertyTypes`: `undefined` is
   not the same as a missing field.
5. Run `mise run ts:check`.
