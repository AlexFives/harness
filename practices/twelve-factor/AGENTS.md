## 12-factor app

A web application follows the 12-factor methodology. The factors describe
the service as a whole: from repository to admin commands.

### I. Codebase

- An application is one build root and one release. Backend and frontend
  from `harness.toml` are different applications even when they share a
  repository.
- Shared code goes into a library instead of being copied between
  applications.
- One codebase is deployed to several environments. The environment does not
  define a separate branch.

### II. Dependencies

- Dependencies are declared and pinned by a lockfile: `Cargo.lock`,
  `pnpm-lock.yaml`, `uv.lock`.
- Implicit system packages are banned: everything the application needs is
  described in the image or the dev environment.
- The application does not rely on globally installed libraries.

### III. Config

- Environment settings are environment variables: addresses, credentials,
  flags, limits.
- Secrets are not stored in the repository and do not enter the image.
- Config is validated at startup: without a mandatory value the application
  fails with a clear error.
- The built frontend contains no environment addresses or secrets: config
  arrives at runtime.

### IV. Backing services

- Databases, queues, caches, and external APIs are backing resources.
  Addresses and credentials come from config.
- Replacing a resource needs no code change: a local database and a managed
  one differ only in config.

### V. Build, release, run

- A build creates an immutable artifact from a commit.
- A release binds the artifact to environment config and is not rebuilt.
- Run does not modify the artifact.
- A rollback runs the previous release.

### VI. Processes

- A process keeps no state between requests: sessions, files, and cache live
  in backing services.
- Any instance handles any request. Sticky sessions are banned.

### VII. Port binding

- The application listens on a port from config and needs no external web
  server to start.
- The port becomes a service for other applications.

### VIII. Concurrency

- Scaling means adding processes, not threads inside one process.
- Processes share no memory and run independently.
- Background work runs as a separate process type.

### IX. Disposability

- Startup is fast: the application accepts traffic within seconds.
- Shutdown is graceful: the process stops taking requests, finishes current
  ones, and releases resources.
- Work is idempotent: an abrupt termination and a retry are safe.

### X. Dev/prod parity

- Development, staging, and production use the same service types and
  versions.
- Differences are only scale and configuration.
- Migrations and background tasks are checked under the same conditions as
  in production.

### XI. Logs

- The application writes events to stdout and stderr, not to files.
- Collection, rotation, and storage are the platform's job.
- Format and fields are defined by the `observability-logs` pack when it is
  enabled.

### XII. Admin processes

- Migrations, one-off scripts, and maintenance run from the same release as
  the application.
- An admin command does not edit data around the code.
