## Verification

A readiness claim is backed by command output. Run the targeted check for the
changed area first, then the project-wide check. If a check is unavailable,
name the reason and the remaining risk.

- Reproduce a failing test first, then fix the cause.
- Do not replace a check with code reading when the command is available.
- After a failure, run the narrowest relevant check, not the entire suite.
