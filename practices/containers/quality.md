# Container quality

| Area | Minimum |
| --- | --- |
| Image | pinned base, minimal runtime, non-root |
| Build | multi-stage, `.dockerignore`, lockfiles first |
| Runtime | env config, stdout logs, graceful shutdown |
| Compose | healthchecks, pinned images, env-file secrets |
| Checks | `containers:lint`, `containers:compose` |
