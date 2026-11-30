---
name: playwright-tier
description: Choose a fast Playwright scenario with a mocked API or a heavy one against Compose, and write selectors by role and label.
---

# Playwright scenario

1. If the test checks UI and controlled API responses, use the fast mocked
   tier.
2. If the test checks integration with the real API and services, use the
   heavy tier against Compose.
3. Selectors are `getByRole`, `getByLabel`, and `getByText`. Do not use CSS
   classes.
4. Keep mock state between page requests, including reload.
5. Do not add a fast scenario to the shared `harness:check`: it runs as the
   separate `frontend:e2e` task.
