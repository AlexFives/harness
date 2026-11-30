# Harness

Agentic development setup for Rust, TypeScript, and Python projects. The
repository stores the process, language and direction rules, checks, and
templates; projects receive them through `harness sync`.

## Layers

- `core/` — process: spec, contract, test, checks, agent roles.
- `languages/` — how to write code in a language: toolchain, linters, types,
  tests.
- `directions/` — how a product layer is built: backend or frontend.
- `practices/` — cross-stack practices: specs, contracts, documentation,
  observability. Observability blocks are independent and compose in any
  combination: `observability-logs`, `observability-metrics`,
  `observability-traces`. The 12-factor app methodology is the
  `twelve-factor` pack.
- `profiles/` — ready-made pack sets for typical projects.
- `scripts/` — `sync`, `compose`, `doctor`.

Profiles: `rust-ts-fullstack`, `rust-backend`, `ts-react-frontend`,
`python-backend`, `python-cli`, `python-lib`.

Language and direction are independent. A project declares targets in
`harness.toml`:

```toml
packs = ["spec-driven", "contract-first", "docs-quality"]

[[targets]]
dir = "backend"
direction = "backend"
language = "rust"

[[targets]]
dir = "frontend"
direction = "frontend"
language = "typescript"
```

For each target `sync` composes `<dir>/AGENTS.md` from direction and language
rules, and the root `AGENTS.md` from `core` and practices.

## Commands

```text
mise install                 # tools from mise.toml
mise run setup               # script dependencies
mise run check               # harness checks
node scripts/sync.ts --project ../project --check
node scripts/sync.ts --project ../project
node scripts/doctor.ts --validate
```

`sync` updates only managed blocks between `<!-- harness:begin ... -->` and
`<!-- harness:end ... -->` markers. Project text outside the blocks is kept.
Tasks in `mise.toml` get their pack prefix, for example `rust:check`, so they
do not collide with project tasks.

Temporary and helper commands are POSIX sh scripts with the
`#!/usr/bin/env sh` header and `set -eu`. `mise` owns tool versions and
aggregate checks.

The `harness:check` task depends on the checks of the selected packs. A
project can call it from its own `check` task.

## Adding a pack

1. Create a directory under `languages/`, `directions/`, or `practices/`.
2. Add `pack.toml` with `id`, `kind`, and `description`.
3. Put the rules fragment in `AGENTS.md`, tools in `mise.fragment.toml`, and
   tasks in `tasks.fragment.toml`.
4. Skills go to `skills/<name>/SKILL.md`, templates to `templates/`.
5. Run `mise run check:packs` and `node scripts/doctor.ts --validate`.

Composition rules and v0 limits are described in
[docs/architecture.md](docs/architecture.md).
