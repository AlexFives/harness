# Security quality

| Area | Minimum |
| --- | --- |
| Threat model | assets, actors, boundaries, data classes per capability |
| Input | boundary validation, size limits, allowlists |
| Access | deny by default, object-level checks, matrix tests |
| Secrets | env or store, no defaults, no leaks, clean `security:secrets` |
| Data | classification, retention, encryption, no PII in signals |
| Dependencies | lockfiles, pinned actions, scheduled audits |
| Headers | CSP, HSTS, content type, frame ancestors |
| Errors | generic responses, rate limits, fail closed |

A security-relevant change is ready when the threat model is updated, denial
tests pass, and the secret scan is clean.
