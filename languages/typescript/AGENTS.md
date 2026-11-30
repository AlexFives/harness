## TypeScript

The compiler runs in strict mode. `mise.toml` sets Node and pnpm versions,
and the package lockfile resolves dependencies.

### Commands

- `mise run ts:fmt` — formatting.
- `mise run ts:check` — types, linter, formatting, unit tests, Knip.
- `mise run ts:test` — unit tests.
- `mise exec -- pnpm --dir <dir> <script>` — a one-off command.

### Types

- Enable `strict`, `exactOptionalPropertyTypes`, `noUncheckedIndexedAccess`,
  `noPropertyAccessFromIndexSignature`, and `verbatimModuleSyntax`.
- Do not use `any` or the `!` assertion. For an unknown value use `unknown`
  with a shape check.
- A `switch` over a union must cover every variant; a new variant breaks the
  build instead of falling into `default`.
- Declare types and interfaces in the module that defines the contract.
  Describe field meaning and limits in comments.

### Data instead of branches

When branches differ only in data, use a complete `Record<Union, T>` map.
TypeScript reports a missing case when the union grows. Keep only the logic
that actually differs in the code.

### Files and imports

- File and folder names are kebab-case. Exports are PascalCase and camelCase.
- Import types with `import type`.
- Do not edit generated files by hand.

### Checks

- Oxlint runs with type information and fails on warnings.
- Oxfmt defines the format; Knip finds unused files, exports, and
  dependencies.
- Unit tests run with `node --test` and check observable behavior.
