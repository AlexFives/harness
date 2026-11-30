---
name: python-async
description: Write asyncio code with TaskGroup, timeouts, to_thread, and correct cancellation without ownerless background tasks.
---

# Async in Python

1. Start a group of related tasks with `asyncio.TaskGroup`.
2. Bound waiting with `asyncio.timeout`.
3. Move a blocking call to `asyncio.to_thread`.
4. Propagate `CancelledError`; do not swallow it in an adapter.
5. Create a background task only with an owner that awaits or cancels it.
6. Test async code with `pytest-asyncio` and `asyncio_mode = "auto"`.
7. Run `mise run python:check`; Ruff `ASYNC` rules catch blocking calls.
