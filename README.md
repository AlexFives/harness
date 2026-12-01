# qarness

Agentic development setup for software projects. The repository stores the
process, language, and direction rules, checks, and templates; projects
receive them through `qarn sync`. Rust, TypeScript, and Python packs ship
today; more languages and directions follow.

## Install into a project

The qarness writes rules, tool versions, tasks, and skills into an existing
project. Copy this prompt into your coding agent and fill the placeholders:

```text
Install qarness from https://github.com/AlexFives/qarness into this project using the CLI from https://github.com/AlexFives/qarness-cli.

Targets: <directories and layers, e.g. Rust backend in backend/, TypeScript frontend in frontend/>
Packs: <profile or pack list, e.g. rust-ts-fullstack plus observability-logs>
Project language: <language for project docs, default English>

Follow https://github.com/AlexFives/qarness/blob/main/docs/agent-install.md.
Preview with --check, review the diff, run the checks, and commit when they pass.
```

The agent guide in [docs/agent-install.md](docs/agent-install.md) covers the
CLI install, the pinned qarness checkout, `init` from a profile or explicit
targets, the sync preview, check requirements per pack, and the commit. The
same steps work when you install by hand. The CLI lives in
[qarness-cli](https://github.com/AlexFives/qarness-cli) and reads packs from a
qarness checkout.

## Layers

- `core/` — process: spec, contract, test, checks, agent roles.
- `languages/` — how to write code in a language: toolchain, linters, types,
  tests.
- `directions/` — how a product layer is built: backend or frontend.
- `practices/` — cross-stack practices: specs, contracts, documentation,
  observability, testing, CI, security, containers, and 12-factor.
- Observability blocks are independent and compose in any combination:
  `observability-logs`, `observability-metrics`, `observability-traces`.
- The 12-factor methodology is `twelve-factor`; workflow linting is `ci`;
  threat models and secret scanning are `security`; Dockerfile and Compose
  rules are `containers`.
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
mise run check               # qarness checks
qarn sync --project ../project --repo . --check
qarn sync --project ../project --repo .
qarn doctor --repo .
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
