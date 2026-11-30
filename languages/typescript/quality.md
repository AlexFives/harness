# TypeScript quality

| Check | Tool |
| --- | --- |
| Types | `tsc --noEmit` |
| Lints | `oxlint --type-aware --deny-warnings` |
| Formatting | `oxfmt` |
| Unused code | `knip` |
| Unit tests | `node --test` |

The package `check` script combines these steps. Playwright and heavy
integration scenarios live in direction rules.
