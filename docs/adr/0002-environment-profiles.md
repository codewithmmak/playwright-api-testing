# ADR-0002: Environment profiles with a single public target

- Status: accepted
- Date: 2026-12-20

## Context

The framework must support dev, qa, staging, and prod environment
details. The system under test, Swagger Petstore, exposes one public
instance (`https://petstore.swagger.io/v2`); there are no real
per-environment deployments to point at.

## Decision

- Keep four named profiles in `src/config/environments.js`, selected by
  `TEST_ENV`, each currently resolving to the public Petstore URL.
- Allow `API_BASE_URL` to override the profile URL and
  `PETSTORE_API_KEY` to supply the `api_key` header, both from the
  environment or `.env.<env>` / `.env` files.
- Validate `TEST_ENV` and the resolved URL at startup; fail fast with a
  clear message instead of testing the wrong target.
- Document honestly that profiles share one target today, and that the
  mutating suite must not be pointed at a real production system
  without explicit approval.

## Consequences

- The same suite runs against a real environment by configuration only.
- CI can dispatch any profile; secrets stay in CI, never in the repo.
- JavaScript is retained for this rebuild to keep the change reviewable;
  a TypeScript migration is a Phase 3 decision (see
  `docs/ARCHITECTURE_REVIEW.md`), not a silent rewrite.
