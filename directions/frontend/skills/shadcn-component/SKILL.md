---
name: shadcn-component
description: Add a shadcn/ui component through the CLI, connect it to theme tokens, and avoid unused components.
---

# shadcn/ui component

1. Check whether `src/components/ui/` already has a suitable component.
2. Add a new one with `pnpm dlx shadcn@latest add <name>` in the frontend
   directory.
3. Use `cn()` and CVA for variants; colors and sizes come from theme tokens.
4. Do not add a component without use: Knip is part of the check.
5. Check accessibility: role, label, keyboard.
6. Run `mise run frontend:check`.
