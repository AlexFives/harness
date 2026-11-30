## React

- A component is a function. Hooks are called at the top level and follow
  the React rules.
- Lift state only to the nearest common ancestor that needs it.
- `useEffect` does not sync state; use TanStack Query for server data and
  Reatom for client state.
- Isolate an effect for a DOM library (editor, PDF, ResizeObserver) inside a
  component and clean it up on unmount.
- Render lists with a stable key from the data, not the index.
- Do not create a component inside render: move it out or into `ui/`.
