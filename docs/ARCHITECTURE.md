# Architecture

## Layers

| Layer           | Location        | Responsibility                                                                                                                            |
| --------------- | --------------- | ----------------------------------------------------------------------------------------------------------------------------------------- |
| Tests           | `tests/`        | Behaviour and assertions only. No URLs, no payload literals, no HTTP details.                                                             |
| Fixtures        | `src/fixtures/` | Typed fixtures (`ApiFixtures`) injecting Service Objects and cleanup tracking into every test.                                            |
| Service Objects | `src/api/`      | One class per resource (`PetApi`, `StoreApi`, `UserApi`) over `BaseApi`. Owns paths, verbs, form/JSON encoding, and the `api_key` header. |
| Data            | `src/data/`     | Factories returning unique payloads per call. No secrets.                                                                                 |
| Config          | `src/config/`   | Environment profiles (dev/qa/staging/prod), `.env` loading, validation.                                                                   |
| Schemas         | `src/schemas/`  | JSON Schema response contracts (Pet, Order, User, ApiResponse, inventory).                                                                |
| Types           | `src/types/`    | TypeScript interfaces mirroring the schemas, plus `AppConfig`/`ApiResult<T>` plumbing types. Schema and interface change together.        |
| Utils           | `src/utils/`    | Schema validator, contract assertions, and read-after-write polling.                                                                      |

Dependency direction is one-way: tests → fixtures → api/data/config.
`src/` never imports from `tests/`.

This is the API-testing equivalent of the Page Object Model: just as page
objects hide locators from UI tests, Service Objects hide endpoints and
HTTP mechanics from API tests. See
[ADR-0001](adr/0001-service-object-model.md).

## Request flow

```text
test ──▶ fixture (petApi) ──▶ PetApi ──▶ BaseApi ──▶ Playwright request context
              │                                        baseURL from src/config
              └── cleanup registry ──▶ delete leftovers after the test
```

`BaseApi` normalises every response to `{ status, ok, headers, body }`
so tests assert on a stable shape. Relative paths (`pet/123`) resolve
against the configured base URL, which is normalised to end with `/` so
the `/v2` prefix is preserved.

## Configuration

Resolution order for the base URL: `API_BASE_URL` environment variable,
then the `TEST_ENV` profile in `src/config/environments.ts`. `.env.<env>`
is loaded if present, else `.env`; real environment variables (CI
secrets) always win over files. Unknown `TEST_ENV` values fail fast with
the supported list. See [ADR-0002](adr/0002-environment-profiles.md).

## Reporting

Playwright reporters: list (console), HTML (`playwright-report/`),
JSON (`test-results/results.json`), JUnit
(`test-results/junit-report.xml`). CI uploads the HTML report and the
JUnit/JSON results as artifacts on every run.

## CI

`.github/workflows/api-tests.yml` runs lint, format check, and the suite
on pushes and pull requests to `main`, and manually via workflow
dispatch with an environment-profile choice. The suite is API-only, so
CI does not download Playwright browsers. CodeQL analyses the TypeScript
on push/PR and weekly; Dependabot keeps npm and Actions dependencies
current.
