# 12-factor quality

| Factor | Check |
| --- | --- |
| Codebase | one build root per application, releases from commits |
| Dependencies | lockfile in the repository, image built from scratch |
| Config | startup without a mandatory variable fails with a clear error |
| Backing services | addresses and credentials only from config |
| Build, release, run | artifact immutable, release not rebuilt |
| Processes | no state on disk between requests |
| Port binding | the application listens on a port from config |
| Concurrency | a second instance runs unchanged |
| Disposability | `SIGTERM` finishes the process within the deadline |
| Dev/prod parity | the same service versions in development and production |
| Logs | writes to stdout and stderr, no files |
| Admin processes | migrations and scripts from the same release |

## Deviations

A deviation from a factor is recorded in the service spec with a reason and
a remediation plan. A silent exception is banned.

## Checks

What can be checked automatically goes into `mise run` or the deploy
pipeline. The rest is checked in review against this list.
