# Installing the harness into a project

Instructions for a coding agent. The install syncs rules, tasks, and skills
into an existing project and leaves application code unchanged. Use the
[harness CLI](https://github.com/AlexFives/harness-cli); the Node scripts in
this repository remain for harness development.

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
- Rust 1.100 or newer for the CLI.
- mise in the project for the checks.

## Steps

### 1. Inspect the project

- List top-level directories and language manifests: `Cargo.toml`,
  `package.json`, `pyproject.toml`.
- Read an existing `AGENTS.md` and `mise.toml` before editing anything.
- Search for `<!-- harness:begin` markers. Their presence means the harness
  is already installed, and sync updates it instead of installing fresh.
- Check that `README.md` exists and create a minimal one if it does not.

### 2. Get the harness checkout

The CLI reads packs from a harness checkout.

```sh
git clone https://github.com/AlexFives/harness ../harness
git -C ../harness checkout <commit>
git -C ../harness rev-parse HEAD
```

Keep the checkout outside the project. Record the printed SHA for the report.
Prefer a pinned commit over a moving branch.

### 3. Install the CLI

```sh
cargo install --git https://github.com/AlexFives/harness-cli --locked
harness --version
```

Without a global Rust toolchain, run the install through mise from the
harness checkout:

```sh
cd ../harness
mise x -- cargo install --git https://github.com/AlexFives/harness-cli --locked
```

Pass `--repo <harness>` to each command, or set `HARNESS_REPO` once:

```sh
export HARNESS_REPO="$(cd ../harness && pwd)"
```

### 4. Initialize harness.toml

From a profile:

```sh
harness init --project <project> --repo <harness> --profile rust-ts-fullstack
```

With explicit packs and targets:

```sh
harness init --project <project> --repo <harness> \
  --pack spec-driven --pack observability-logs \
  --target backend:backend:rust
```

`init` writes `harness.toml` and runs `sync`; add `--no-sync` to write only
the manifest. Profiles: `rust-ts-fullstack`, `rust-backend`,
`ts-react-frontend`, `python-backend`, `python-cli`, `python-lib`.

Add practices only when the project can satisfy their checks: `testing`,
`observability-logs`, `observability-metrics`, `observability-traces`,
`twelve-factor`. Add `ci` when the project has GitHub Actions or GitLab CI
workflows to lint. Add `security` for threat models, access control, and
secret scanning. Add `containers` for Dockerfiles and Compose files.

If `harness.toml` already exists, skip `init`, edit the file, and continue
with the sync.

### 5. Preview the sync

```sh
harness sync --project <project> --repo <harness> --check
```

The command lists created and updated files, writes nothing, and exits 1
when the project differs. Exit code 1 is expected on a first install. Show
the list to the user.

To preview one rules file:

```sh
harness compose --project <project> --repo <harness> --target backend
```

### 6. Sync

```sh
harness sync --project <project> --repo <harness>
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
harness check --project <project> --repo <harness>
```

Expect `harness: project matches packs` and exit code 0.

### 11. Commit

Commit the synced files: `AGENTS.md`, target `AGENTS.md` files, `mise.toml`,
`.agents/skills`, and copied configs. Do not commit the harness checkout.
Mention the harness revision in the commit message.

## Rules

- Prefer the CLI over the Node scripts; the scripts stay for harness
  development.
- Harness packs are English. Project files use the language the user chose,
  with English as the default.
- Do not edit managed blocks by hand; change `harness.toml` or the pack and
  rerun sync.
- Do not change application code during installation.
- Reply to the user in the language of their request.

## Troubleshooting

- `No .../harness.toml` — run `harness init --profile <name>`.
- `No harness repository found` — pass `--repo` or set `HARNESS_REPO`.
- `harness: command not found` — install the CLI and add the cargo bin
  directory to `PATH`.
- `Task ... is already declared` — rename the project task or drop the pack.
- `Tool ... is already set in the project` — sync keeps the project version;
  confirm the pin with the user.
- A docs check fails on a missing `docs/` — create the first spec or drop
  `docs-quality`.
- `no config file found` from vale — add `spec-driven` or provide a
  `.vale.ini`.
- Cargo fails on an old toolchain — install Rust 1.100, for example with
  `mise install rust` in the harness checkout.
