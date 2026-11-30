---
name: uv-workflow
description: Work with a Python project through uv — initialization, dependencies, lockfile, and command execution without pip or global Python.
---

# Working with uv

1. Check `requires-python` and `.python-version`; the project sets the
   version, not the harness.
2. Install dependencies: `uv sync --locked`.
3. Add a dependency with `uv add` or `uv add --dev`; do not edit the lock by
   hand.
4. Run code and tools through `uv run`.
5. Check the lock with `uv lock --check`.
6. Build with `uv build`.

Do not call `python`, `python3`, or `pip` directly and do not create a
`requirements.txt` next to `pyproject.toml`.
