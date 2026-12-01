# CI quality

| Check | Tool |
| --- | --- |
| GitHub workflow syntax | `actionlint` |
| GitHub workflow security | `zizmor` |
| GitLab CI syntax | `yamllint`, `glab ci lint` |
| POSIX sh scripts | `shellcheck -s sh` |

The workflow calls `mise run` tasks and keeps repository permissions at
`contents: read`. Every third-party action is pinned to a commit SHA.
