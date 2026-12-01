## Containers

Images follow the same rules as the service: config at runtime, logs to
stdout, and one process per container.

### Images

- Pin the base image tag; use a digest when the registry supports it.
- Base images may come from an internal registry; pin them and record the
  source.
- Build in stages; keep compilers and dev dependencies out of the runtime.
- Prefer a minimal runtime base: distroless or a slim distribution.
- Run as a non-root user with a fixed UID.
- Add OCI labels: source, revision, and version.

### Build

- Keep `.dockerignore` next to the Dockerfile and exclude `.git`, `target`,
  `node_modules`, `.mise`, and secrets.
- Copy lockfiles before source files to reuse layers.
- Do not pass secrets as build arguments.
- Build one image per commit and deploy it everywhere; environment
  differences live in config.

### Runtime

- Read configuration from environment variables at start.
- Write logs to stdout and stderr; do not write log files.
- Handle `SIGTERM` and exit within the stop timeout.
- Use a read-only root filesystem and drop capabilities where the app
  allows.
- Never run as root and never use `--privileged`.

### Compose

- Keep `compose.yaml` for local development; production runs on the platform.
- Pin image tags and avoid `latest`.
- Add healthchecks and `depends_on` with `condition: service_healthy`.
- Keep secrets in an ignored env file, not in the compose file.
- Use named volumes for state and `profiles` for optional services.
- Set a restart policy and log rotation.

### Checks

- `containers:lint` runs hadolint over every `Dockerfile*`.
- `containers:compose` runs `docker compose config` over compose files.
- Image scanning belongs to scheduled CI, not to every pull request.
