# ADR-0001: Service Object Model instead of Page Object Model

- Status: accepted
- Date: 2026-12-20

## Context

The review asked whether the project supports the Page Object Model.
This is an API-testing framework: there are no pages or locators. The
previous code had a single helper module mixing auth, payload building,
HTTP calls, and assertions, with empty `src/api`/`src/data` scaffolds.

## Decision

Adopt the Service Object Model, the API equivalent of POM:

- One class per API resource (`PetApi`, `StoreApi`, `UserApi`) over a
  shared `BaseApi` that owns auth-header handling and response
  normalisation (`{ status, ok, headers, body }`).
- Payloads move to a separate data layer (`src/data/factories.ts`).
- Fixtures inject Service Objects and cleanup tracking into tests.
- Tests contain behaviour and assertions only.

## Consequences

- Endpoint changes touch one Service Object, not every test.
- Tests read as API behaviour specifications and stay data-independent.
- New resources follow a known pattern: Service Object + factory +
  fixture entry + tagged spec file.
