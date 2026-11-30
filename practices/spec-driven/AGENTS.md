## Specs

A spec lives in `docs/specs/<capability>.md` and describes behavior before
implementation.

- After the intro paragraph add `## Contents` with links to sections.
- Describe scenarios, edge cases, and errors.
- In `## Contracts` list the scenario guarantees and interface declarations.
- In `## Acceptance` put verifiable criteria.
- When behavior changes, update the spec together with code and tests.

rumdl checks the heading structure with rule `MD043`, and vale checks style.
The template for a new document lives in the `spec-driven` practice.
