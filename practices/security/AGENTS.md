## Security

Security rules apply to every layer. The threat model decides which controls
are required; the default answer is deny.

### Threat model

- Keep a short model in `docs/security/threat-model.md` for each external
  capability: assets, actors, trust boundaries, and data classes.
- Update the model when an interface, a data flow, or an actor changes.
- Use the `threat-model` skill and the pack template to draft it.

### Boundaries and input

- Validate input at the boundary: type, length, range, and format.
- Prefer allowlists. Reject unknown fields and unknown states.
- Limit request size, file size, time, and concurrency.
- Resolve paths against a fixed root and reject traversal.
- Do not fetch user-supplied URLs without an egress allowlist.

### Authentication and authorization

- Authenticate in the inbound adapter; authorize in the scenario.
- Deny by default. Every action checks the actor, the resource, and the
  operation.
- Check object ownership, not only the route. A missing and a forbidden
  object return the same error.
- Use short-lived tokens and hash passwords with Argon2id.
- Use CSRF tokens for cookie sessions and a CORS allowlist for browsers.

### Secrets

- Read secrets from the environment or a secret store, never from code.
- A secret has no default value.
- Secrets never reach logs, traces, error responses, or client bundles.
- Mask secret fields in the logger and cover masking with a test.
- Rotate secrets and keep the smallest scope.
- Run `security:secrets` and enable platform secret scanning.

### Data

- Classify data as public, internal, personal, or secret.
- Collect the minimum, keep it for a defined period, and delete on request.
- Encrypt in transit and at rest.
- Personal data never reaches logs, metrics labels, or traces.

### Errors and responses

- Return a stable error code and a generic message; keep details in logs.
- Do not expose stack traces, SQL, file paths, or upstream responses.
- Rate-limit authentication, password reset, and expensive operations.
- Fail closed when a check cannot run.

### Cryptography

- Use standard libraries; do not invent schemes.
- Use a CSPRNG for tokens, salts, and nonces.
- Store keys in a KMS or secret store, not in the image.
- Set password hashing parameters explicitly and record the chosen values.

### Web and API

- Send security headers: CSP, HSTS, X-Content-Type-Options, frame-ancestors.
- Set cookies HttpOnly, Secure, and SameSite.
- Encode output for its context; do not build HTML by concatenation.
- Verify webhook signatures and reject replayed requests.
- Return generic authentication errors.

### Tests

- Cover the authorization matrix: role, resource, and action.
- Test denial paths: 401, 403, and 404 semantics.
- Test that secrets and personal data do not appear in responses and logs.
- Add a regression test for every fixed security defect.
