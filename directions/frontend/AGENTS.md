## Frontend

The interface is built from modules around user scenarios. The entry point
and routes connect scenarios; each scenario keeps components, state, and
tests together.

### Stack

- React 19, Vite, TypeScript in strict mode.
- Tailwind CSS v4 and shadcn/ui on Radix primitives.
- Reatom for client state, TanStack Query for server state.
- react-hook-form and zod for forms, `openapi-fetch` for the API.
- Playwright for browser scenarios.

### Modules

- `src/api/` — HTTP client, contract types, error mapping. UI does not
  import it.
- `src/components/ui/` — shadcn components.
- `src/workspace/` or a shared layer — primitives for several scenarios.
- `src/<scenario>/` — a user scenario.
- Dependencies go one way: scenarios → shared UI → api. The shared layer does
  not import scenarios, and scenarios do not import each other.
- A complex scenario is split into `ui/`, `model/`, `lib/`, and `config/`
  segments.

### State

- Client state is Reatom atoms in `*.model.ts`. Effects whose inputs are all
  atoms live in the model.
- TanStack Query stores server data. Keys are hierarchical; mutations
  invalidate related keys. Server responses are not copied into atoms.
- `useEffect` is used only for DOM and the React lifecycle.
- Persistence goes through Reatom extensions, not manual `localStorage` in
  components.

### API and errors

- There is one client: `src/api/client.ts`. Scenario methods live in
  `src/api/<scenario>.ts`.
- HTTP errors are translated into messages by one module; 401 starts the
  expired session scenario.
- A new endpoint appears in TypeSpec first, then types are regenerated.

### Forms

- react-hook-form with `zodResolver`; schemas in `*.schema.ts`.
- Fields are shadcn `Form`, `Input`, `Label`, and `Textarea`. Submit errors
  go through the shared error translator.

### UI and accessibility

- Use shadcn components; do not recreate shared components inline.
- Colors and sizes come from theme tokens. Numeric data uses a monospace
  font and `tabular-nums`.
- Keep `role`, `aria-label`, and `<output>` for statuses: e2e finds elements
  by role and label.

### Tests

- Unit tests check models and pure functions.
- Fast Playwright scenarios run with a mocked API and do not start Compose.
- Heavy scenarios run against the real stack and live in a separate tier.
- Selectors are `getByRole`, `getByLabel`, and `getByText`; CSS classes are
  not a test contract.

### Before handoff

- `mise run frontend:check` is green; for cross-cutting changes, run
  `mise run harness:check`.
- Generated files were not edited by hand, and roles and labels for e2e are
  kept.
