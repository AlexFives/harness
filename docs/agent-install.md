# Installing the harness into a project

Instructions for a coding agent. The install syncs rules, tasks, and skills
into an existing project and leaves application code unchanged.

## Inputs

Collect these inputs before changing files:

| Input | Values |
| --- | --- |
| Targets | directory, direction (`backend`, `frontend`, `cli`, `library`), language (`rust`, `typescript`, `python`) |
| Packs | a profile from `profiles/` or an explicit pack list |
| Project language | language for project docs; harness packs stay English |
| Harness revision | commit SHA to pin |

v0 allows one target per language. A root target uses `dir = "."`.

## Prerequisites

- git and network access to GitHub.
- mise, or Node.js 24 with pnpm 12.

## Steps

### 1. Inspect the project

- List top-level directories and language manifests: `Cargo.toml`,
  `package.json`, `pyproject.toml`.
- Read an existing `AGENTS.md` and `mise.toml` before editing anything.
- Search for `<!-- harness:begin` markers. Their presence means the harness
  is already installed, and sync updates it instead of installing fresh.
- Check that `README.md` exists and create a minimal one if it does not.

### 2. Clone the harness

```sh
git clone https://github.com/AlexFives/harness ../harness
git -C ../harness checkout <commit>
git -C ../harness rev-parse HEAD
```

Keep the checkout outside the project. Record the printed SHA for the report.
Prefer a pinned commit over a moving branch.

### 3. Install harness dependencies

```sh
cd ../harness
mise install
mise run setup
```

Without mise, install Node.js 24 and pnpm 12, then run
`pnpm install --frozen-lockfile`.

### 4. Write harness.toml

Copy a profile from `profiles/` or write the manifest by hand:

```toml
packs = ["spec-driven", "contract-first", "docs-quality"]

[[targets]]
dir = "backend"
direction = "backend"
language = "rust"
```

Available profiles: `rust-ts-fullstack`, `rust-backend`,
`ts-react-frontend`, `python-backend`, `python-cli`, `python-lib`.

Add practices only when the project can satisfy their checks: `testing`,
`observability-logs`, `observability-metrics`, `observability-traces`,
`twelve-factor`.

### 5. Preview the sync

```sh
node scripts/sync.ts --project <project> --check
```

The command lists created and updated files, writes nothing, and exits 1
when the project differs. Exit code 1 is expected on a first install. Show
the list to the user.

To preview one rules file:

```sh
node scripts/compose.ts --project <project> --target backend
```

### 6. Sync

```sh
node scripts/sync.ts --project <project>
```

### 7. Review the result

- `sync` owns content between `<!-- harness:begin ... -->` and
  `<!-- harness:end ... -->` markers; text outside them is preserved.
- Files from a pack's `files/` directory can overwrite same-named project
  files; read the change list before committing.
- Warnings about tool versions or task collisions need a decision from the
  user.

### 8. Prepare check prerequisites

`harness:check` runs the checks of the selected packs. A missing prerequisite
makes the install fail.

| Pack | Check | Needs |
| --- | --- | --- |
| `docs-quality` | `docs:check` | `README.md`, `AGENTS.md`, `docs/` with Markdown, and a Vale config |
| `contract-first` | `contract:check` | `contracts/` with `generate.sh`, `package.json`, `main.tsp`, `tspconfig.yaml` |
| `rust` | `rust:check` | a Cargo workspace with tests |
| `typescript` | `ts:check` | package scripts `fmt`, `test`, `build`, `check` |
| `python` | `python:check` | a uv project with `src/`, tests, and docstrings |

Copy the contracts scaffold from `practices/contract-first/templates/` and
the first spec from `practices/spec-driven/templates/spec.md`. If a
prerequisite is out of scope, remove that pack from `harness.toml` and sync
again.

The `.vale.ini` and Harness styles ship with `spec-driven`. A project without
that pack needs its own Vale config for `docs-quality`.

### 9. Install tools and run checks

```sh
cd <project>
mise install
mise run harness:check
```

Report failures with command output. Do not hide a failing check by deleting
it.

### 10. Verify idempotency

```sh
node scripts/sync.ts --project <project> --check
```

Expect `harness: project matches packs` and exit code 0.

### 11. Commit

Commit the synced files: `AGENTS.md`, target `AGENTS.md` files, `mise.toml`,
`.agents/skills`, and copied configs. Do not commit the harness checkout.
Mention the harness revision in the commit message.

## Rules

- Harness packs are English. Project files use the language the user chose,
  with English as the default.
- Do not edit managed blocks by hand; change `harness.toml` or the pack and
  rerun sync.
- Do not change application code during installation.
- Reply to the user in the language of their request.

## Troubleshooting

- `No .../harness.toml` — create the manifest from a profile.
- `Task ... is already declared` — rename the project task or drop the pack.
- `Tool ... is already set in the project` — sync keeps the project version;
  confirm the pin with the user.
- A docs check fails on a missing `docs/` — create the first spec or drop
  `docs-quality`.
- `no config file found` from vale — add `spec-driven` or provide a
  `.vale.ini`.
- Node below 24 fails on `.ts` scripts — install Node 24, preferably through
  mise.
