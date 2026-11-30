---
name: config-contract
description: Move service settings into environment variables with startup validation and no secrets in the image.
---

# Config contract

1. Collect the settings list: addresses, credentials, limits, flags.
2. For each define a name in upper case, a type, whether it is mandatory,
   and a safe default.
3. Leave secrets without a default: without them the application fails.
4. Validate config at startup and print all errors at once.
5. Do not read environment variables deep in the code: build config once at
   the entry point.
6. Check that the repository and the image contain no secret values.
7. Add a test: startup without a mandatory variable gives a clear error.
