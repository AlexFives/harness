---
name: factor-audit
description: Check a service against the twelve factors, find deviations, and record them in the spec.
---

# 12-factor audit

1. Walk the factors in order: codebase, dependencies, config, backing
   services, build and release, processes, port, concurrency, disposability,
   dev/prod parity, logs, admin processes.
2. For each factor find evidence: a file, a command, or output.
3. State a deviation as observable behavior, not as an opinion.
4. Propose the smallest fix and the check that will lock it in.
5. Record deviations and the plan in the service spec.
6. Run the checks from `mise run` and the deploy pipeline.

Do not describe a factor without a deviation: the report contains only
findings.
