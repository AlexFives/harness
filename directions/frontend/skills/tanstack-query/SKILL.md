---
name: tanstack-query
description: Connect server data through TanStack Query with hierarchical keys, invalidation, and no copying into client state.
---

# Server data

1. Define a hierarchical key: `["projects", identity]`,
   `["branch", projectId, name]`.
2. Reads use `useQuery`, writes use `useMutation`.
3. After a mutation invalidate the affected keys, not the whole cache.
4. Do not copy the server response into Reatom; the component reads it from
   Query.
5. Translate the error into a message with the shared module.
6. Cover keys and invalidation with a unit test of the model or scenario.
