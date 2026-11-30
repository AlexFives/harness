## Library

A library exposes a public API and produces no side effects on import.

### API

- Export public names from the root module of the package.
- Expected errors are returned as `Result`; exceptions are not part of the
  API.
- Do not add a Pythonic wrapper that turns `Result` into exceptions.
- Describe the public API in the docstring: arguments, result, and `Err`
  variants.
- A breaking change to the public API requires a new major version.
- Mark a deprecated name with `@deprecated` and keep it for one minor
  release.

### Package

- Add the `py.typed` marker so consumers see the types.
- Minimize dependencies; move optional ones into extras.
- Importing the package does not read files, touch the network, or configure
  logging.
- Do not export internal modules without a need.

### Tests

- Check behavior through the public API.
- Check `Err` variants and input boundaries separately.
- Documentation examples must run.
