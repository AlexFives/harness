# 0001. Languages and directions are independent axes

Status: accepted, 2026-11-30.

## Context

The original harness mixed language and layer purpose: Rust was inseparable
from backend, and TypeScript and React from frontend. Rules could not be
reused: a Rust utility got hexagonal architecture, and a backend in another
language could not take the layer rules.

## Decision

Rules are split into independent packs:

- `languages/rust` and `languages/typescript` describe the language,
  toolchain, and checks.
- `directions/backend` and `directions/frontend` describe the layer
  architecture.
- `practices/` describes the process: specs, contracts, and documentation.

A project target in `harness.toml` ties a directory, a direction, and a
language. `sync` composes `AGENTS.md` from direction and language, and
`mise.toml` from pack fragments.

## Consequences

- The same backend can be assembled with another language by adding only the
  language pack.
- Tool versions change in one place and arrive in projects through `sync`.
- Tasks get a pack prefix and do not collide with project tasks.
- In v0 there is one target per language; two TypeScript packages in
  different directories will need task name parameters.
- A tool collision with the project stays with the project and produces a
  warning; during migration the project removes its pins so the harness owns
  versions.
