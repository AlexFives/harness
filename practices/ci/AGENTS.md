## CI

CI runs the same mise tasks as the local checkout. A workflow installs
tools, calls tasks, and caches results. It contains no build logic of its
own.

### Workflows

- Pin every third-party action to a commit SHA, not to a tag.
- Set `permissions: contents: read` unless the job needs more.
- Set `concurrency` with `cancel-in-progress: true` for branch builds.
- Cache the mise tool directory and the language caches: cargo, pnpm, uv.
- Install project dependencies in a step before the checks.
- Keep one job per repository until a matrix earns its cost.
- Do not add CI-only scripts. Add a mise task and call it from the
  workflow.

### Checks

- `ci:github` runs `actionlint` and `zizmor` over `.github/workflows`.
- `ci:gitlab:yaml` runs `yamllint`; `ci:gitlab:lint` runs `glab ci lint`.
  `ci:gitlab` combines both.
- `ci:shell` runs `shellcheck` in POSIX sh mode over `scripts/*.sh`.
- Mutation runs, dependency audits, and container scans belong to
  scheduled jobs, not to every pull request.
- Run a dependency audit in a separate workflow with a weekly cron and
  `mise run audit`.

### Templates

Workflow templates live in the pack and are copied by hand. The project
owns its workflow files and can adapt triggers and branches.
