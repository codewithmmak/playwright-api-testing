# Playwright API Testing Framework

[![API Tests](https://github.com/codewithmmak/playwright-api-testing/actions/workflows/api-tests.yml/badge.svg)](https://github.com/codewithmmak/playwright-api-testing/actions/workflows/api-tests.yml)
[![CodeQL](https://github.com/codewithmmak/playwright-api-testing/actions/workflows/codeql.yml/badge.svg)](https://github.com/codewithmmak/playwright-api-testing/actions/workflows/codeql.yml)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

An industry-standard API test automation framework built with
[Playwright Test](https://playwright.dev/) and JavaScript, demonstrated
against the [Swagger Petstore](https://petstore.swagger.io/) API.

It is structured the way a production test-automation project should be:
a **Service Object Model** (the API equivalent of the Page Object Model),
a **separate data layer**, **environment profiles** for dev/qa/staging/prod,
**reporting** (HTML/JSON/JUnit with CI artifacts), **GitHub Actions** CI,
and enforced **coding and security standards**. The architect review that
produced this structure is recorded in
[docs/ARCHITECTURE_REVIEW.md](docs/ARCHITECTURE_REVIEW.md).

## Highlights

- Service Objects per resource (`PetApi`, `StoreApi`, `UserApi`) — tests
  express behaviour, never URLs or HTTP mechanics
- Data factories with unique IDs/usernames per run; every test creates
  and cleans up its own data, order-independent and parallel-safe
- Environment profiles (`TEST_ENV=dev|qa|staging|prod`) with
  `API_BASE_URL` override; api key from the environment, never hard-coded
- Authorization-filter coverage using the documented Petstore demo key
  `special-key`, sent as the `api_key` header via `PETSTORE_API_KEY`
- Tagged tests (`@smoke`, `@regression`, `@pet`, `@store`, `@user`,
  `@auth`, `@negative`) for slice runs
- ESLint flat config + Prettier gates, CodeQL, Dependabot
- API-only Playwright project: no browser download needed to run

## Tech stack

- Node.js 20+ (CI uses Node 22)
- Playwright Test 1.65 (API request context)
- Faker for dynamic payloads, dotenv + cross-env for configuration
- ESLint 10 (flat config) + Prettier

## Quick start

```bash
git clone https://github.com/codewithmmak/playwright-api-testing.git
cd playwright-api-testing
npm ci
cp .env.example .env   # contains the public demo api key, special-key
npm test
```

No browser install step is required: the suite is API-only.

## Running tests

| Command                   | What it runs                                   |
| ------------------------- | ---------------------------------------------- |
| `npm test`                | Full suite (default `dev` profile)             |
| `npm run test:smoke`      | `@smoke` slice                                 |
| `npm run test:regression` | `@regression` slice (all 10 active tests)      |
| `npm run test:dev`        | Full suite, `dev` profile                      |
| `npm run test:qa`         | Full suite, `qa` profile                       |
| `npm run test:staging`    | Full suite, `staging` profile                  |
| `npm run test:prod`       | Full suite, `prod` profile (see warning below) |
| `npm run test:list`       | List tests without running them                |
| `npm run test:report`     | Open the last HTML report                      |
| `npm run lint`            | ESLint                                         |
| `npm run format`          | Prettier check (`format:write` to apply)       |

Any slice also works directly, e.g. `npx playwright test --grep @auth`.

## Environments and configuration

| Variable           | Purpose                                                         |
| ------------------ | --------------------------------------------------------------- |
| `TEST_ENV`         | Profile: `dev` (default), `qa`, `staging`, `prod`               |
| `API_BASE_URL`     | Overrides the profile base URL                                  |
| `PETSTORE_API_KEY` | Sent as the `api_key` header; `special-key` for the public demo |

Profiles live in `src/config/environments.js`. Petstore has a single
public instance, so all profiles currently resolve to
`https://petstore.swagger.io/v2`; pointing the suite at a real
environment is a configuration change only. Local values go in `.env` or
`.env.<env>` (gitignored; start from `.env.example`). In CI, set
`PETSTORE_API_KEY` as a repository secret and optionally `API_BASE_URL`
as a repository variable.

> **Warning:** the suite creates and deletes data. Do not point the
> `prod` profile at a real production system without explicit approval.

## Test cases

10 active, unique, data-independent tests, plus 1 known-gap `test.fixme`:

| #   | Test                                                               | Tags                   |
| --- | ------------------------------------------------------------------ | ---------------------- |
| 1   | `POST /pet` creates a pet and returns the full contract            | `@smoke @pet`          |
| 2   | `GET /pet/{id}` with `api_key` returns the created pet             | `@smoke @pet @auth`    |
| 3   | `PUT /pet` updates name/status, verified by GET                    | `@pet`                 |
| 4   | `GET /pet/findByStatus` returns only pets with that status         | `@smoke @pet`          |
| 5   | `GET /pet/{id}` for a non-existent pet returns 404                 | `@pet @negative`       |
| 6   | `POST /pet/{id}` form update changes name/status, verified by GET  | `@pet`                 |
| 7   | `DELETE /pet/{id}` with `api_key` removes the pet (auth filter)    | `@smoke @pet @auth`    |
| 8   | `GET /pet/findByStatus` with an unknown status returns empty list  | `@pet @negative`       |
| 9   | `GET /store/inventory` with `api_key` returns numeric counts       | `@smoke @store @auth`  |
| 10  | User lifecycle: create, read, login, delete, then 404              | `@user`                |
| —   | `DELETE /pet/{id}` with an invalid `api_key` is rejected (`fixme`) | `@pet @auth @negative` |

The `fixme` case is a documented known gap, not a skipped failure: the
spec marks `api_key` optional on delete and negative-path enforcement is
not present on the public demo (verified live: an invalid key deleted
successfully). Test 8 likewise pins a verified spec deviation: unknown
status returns `200 []`, not the documented 400. See `tests/auth.spec.js`.

## Project structure

```text
tests/                    behaviour only, tagged, data-independent
  pet.spec.js             pet endpoints (8 tests)
  store.spec.js           store inventory (1 test)
  user.spec.js            user lifecycle (1 test)
  auth.spec.js            authorization known-gap (1 fixme)
src/
  api/                    Service Objects: BaseApi, PetApi, StoreApi, UserApi
  config/                 environment profiles, env loading, validation
  data/                   factories: unique payloads, no secrets
  fixtures/               Service Objects + cleanup injected into tests
  utils/                  contract assertions, read-after-write polling
docs/                     architecture review, architecture, standards, ADRs
.github/                  Actions workflows, Dependabot, issue/PR templates
playwright.config.js      API-only project, reporters, CI-aware settings
```

## Reports

Every run produces a list report on the console, an HTML report in
`playwright-report/` (`npm run test:report` to open), JSON results in
`test-results/results.json`, and JUnit XML in
`test-results/junit-report.xml`. CI uploads the HTML report and the
JUnit/JSON results as artifacts on every run.

## CI

[GitHub Actions](.github/workflows/api-tests.yml) runs lint, format
check, and the suite on pushes and pull requests to `master`, and can be
dispatched manually with an environment-profile choice. CodeQL analyses
the JavaScript, and Dependabot keeps npm and Actions dependencies
current.

## Documentation

- [Architect review and phased plan](docs/ARCHITECTURE_REVIEW.md)
- [Architecture](docs/ARCHITECTURE.md)
- [Testing standards](docs/TESTING_STANDARDS.md)
- [Decision records](docs/adr/0001-service-object-model.md)
- [Contributing](CONTRIBUTING.md) · [Security](SECURITY.md) ·
  [Changelog](CHANGELOG.md)

## License

[ISC](LICENSE) © Code with MMAK
