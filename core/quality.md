# Quality

Each pack declares its checks in `quality.md` and its tasks in
`tasks.fragment.toml`. The aggregate `harness:check` task is assembled from
the `[checks] tasks` of the selected packs.

| Layer | What it checks |
| --- | --- |
| Language | Formatting, linters, types, unit tests |
| Direction | Layer boundaries, integration tiers, e2e |
| Practice | Specs, contract generation, documentation |

Checks are added together with the first scenario they protect. A tool
without a scenario is not part of the required set.
