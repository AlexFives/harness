## Change order

1. **Spec.** For new behavior, add or update the spec in `docs/specs/` first.
   Describe scenarios, errors, and acceptance criteria in the `## Acceptance`
   section.
2. **Contract.** If the project uses an external HTTP contract, update
   TypeSpec and regenerate artifacts first. Check client compatibility
   against the generated OpenAPI. Implement the server and client against
   the contract.
3. **Test.** Declare signatures and types. Write a test for observable
   behavior, confirm it fails for the expected reason, then implement the
   behavior and rerun the test.
4. **Verification.** Run `mise run harness:check`. When the build or startup
   changes, exercise the matching scenario from the README.

## Boundaries and contracts

- The spec, contract, implementation, tests, and dependency lockfiles must
  agree with each other.
- In the spec's `## Contracts` section, list the guarantees of the scenario
  and link the affected interface declarations. For generated interfaces,
  name the source contract.
- Describe a protocol shared by several capabilities in `docs/protocols/` and
  reference it from specs. Record messages, interaction order, state
  transitions, and errors.
- Do not edit generated files by hand: change the source and regenerate.

## Documentation

- Write project files in the language the user chooses. If no language is
  chosen, use English.
- Reply to the user in the language of their request.
- Headings and links must be exact. Internal links are checked together
  with anchors.
- Align terms with the project style; put disputed forms in a glossary.

## Before handoff

- Checks are green and command output is attached to the report.
- The change stays within the agreed scope.
- No temporary files, debug output, or commented-out code remain.
