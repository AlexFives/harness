## CLI

A utility is a set of commands with predictable behavior. The main scenario
must work non-interactively.

### Streams

- Result data goes to `stdout`.
- Diagnostics and progress go to `stderr`.
- Exit code `0` means success, `1` an expected error, `2` a usage error.
- `Ok` from `Result` yields `0`; `Err` yields `1` and a message on `stderr`.

### Commands

- A command is named with a verb: `build`, `sync`, `check`.
- Every command has `--help` and `--version`.
- Flags are validated before side effects.
- Rerunning an idempotent command does not change the result.

### Configuration

Priority: flags → environment variables → config file → defaults. State the
source of each value in `--help` or the docs.

### Interactivity

- By default a command asks no questions.
- A destructive action requires `--yes` or explicit confirmation.
- `Ctrl+C` exits with code `130` without leaving temporary files.

### Tests

Check the exit code, `stdout`, and `stderr` as a contract. For commands that
touch files, use a temporary directory and check the final state.
