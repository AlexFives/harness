## Temporary scripts

- Write one-off and helper commands as POSIX sh scripts with the
  `#!/usr/bin/env sh` header and `set -eu`.
- Do not use bash, fish, or zsh syntax: only POSIX sh features.
- Move complex logic into a program in the project language: Node/TypeScript
  or Rust. Keep the script as the entry point.
- Keep permanent checks and builds in `mise` tasks; use scripts for temporary
  and helper commands.
