# Harness architecture

## Composition

Rules are assembled from independent packs. A direction answers "how is the
layer built", a language answers "how to write code", a practice answers
"with what process". The same backend can be assembled with Rust or Go
without changing direction rules.

The block order in `AGENTS.md` is fixed: `core`, practices in list order,
direction, language. Each target uses its own directory: `backend/`,
`frontend/`, or another one from `harness.toml`.

## Markers

Managed regions are wrapped in markers:

```html
<!-- harness:begin blocks -->
...
<!-- harness:end blocks -->
```

In `mise.toml`, `tools` and `tasks` are managed separately. Everything
outside the markers belongs to the project and is never overwritten.

## Tasks

Task names include the pack: `rust:check`, `ts:check`, `frontend:e2e`,
`contract:generate`, `docs:check`. Project tasks keep their names. `sync`
assembles `harness:check` from the tasks that packs declare in
`[checks] tasks`.

## Contracts

The `contract-first` practice is not tied to HTTP. The source can be TypeSpec,
`.proto`, or a WebSocket specification. Generation, committing artifacts, and
the `contract:check` gate stay common, including compatibility and golden
examples.

## Checks

When a check needs to parse source syntax, it is expressed as declarative
ast-grep rules in the language pack, not as a separate Python script. Scripts
remain for tasks without syntax parsing: mutation thresholds, reports,
generation.

## v0 limits

- One target per language: tasks with `{{dir}}` are substituted from
  `harness.toml`.
- A target with `dir = "."` adds direction and language rules to the root
  `AGENTS.md`; no separate file is created for it.
- Skills are copied to `.agents/skills`. The Claude adapter will arrive as a
  separate layer.
- Practice config files are copied only from `files/` and can overwrite
  same-named project files; `sync` prints the changes.
- The `contract-first` practice calls `contracts/generate.sh`; the check runs
  with the `--check` flag, and the script template lives in the pack.
- Python profiles cover backend, CLI, and library. A `data` direction for
  ML/DL/DS will arrive separately.
- A task or tool name collision with the project is an error for tasks and a
  warning for tools.
