# Python quality

| Check | Tool |
| --- | --- |
| Formatting | `ruff format --check` |
| Lints | `ruff check` |
| Types | `ty check --error-on-warning` |
| Error boundaries | `ast-grep` with rules from `sgconfig.yml` and `rules/` |
| Test case descriptions | `ast-grep` rules `test-case-*` |
| Complexity | `xenon`, report via `radon` |
| Dependencies | `deptry` |
| Tests and coverage | `pytest --cov --cov-branch --cov-fail-under=90` |
| Mutations | `mutmut` |

`python:check` runs coverage, ast-grep over `src` and `tests`, xenon, and the
fast checks. Xenon forbids blocks more complex than B at an average of A;
`python:complexity:report` shows the detailed radon report. Mutations run as
the separate `python:mutation` task with an 80% threshold.

Coverage excludes generated code, migrations, `if TYPE_CHECKING`, `Protocol`
bodies, and `@overload`. `# pragma: no cover` requires a justification.
