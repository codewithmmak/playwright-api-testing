# Playwright API Testing Framework

[![API Tests](https://github.com/codewithmmak/playwright-api-testing/actions/workflows/api-tests.yml/badge.svg)](https://github.com/codewithmmak/playwright-api-testing/actions/workflows/api-tests.yml)
[![CodeQL](https://github.com/codewithmmak/playwright-api-testing/actions/workflows/codeql.yml/badge.svg)](https://github.com/codewithmmak/playwright-api-testing/actions/workflows/codeql.yml)
[![License: ISC](https://img.shields.io/badge/License-ISC-blue.svg)](LICENSE)

A Playwright API testing framework for REST API automation and
contract testing, built with [Playwright Test](https://playwright.dev/)
and demonstrated against the [Swagger Petstore](https://petstore.swagger.io/)
API. JavaScript today, with a TypeScript migration in progress
(Phase 0 toolchain, Phase 1 types/config, and Phase 2 api/data/utils
landed; fixtures and tests convert next — see the architect review).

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
- JSON Schema contract validation (`src/schemas/`) on pet/order/user/
  inventory/ApiResponse bodies, so response drift fails the suite
- Store order lifecycle coverage with unique, collision-proof order IDs
- Pet image upload (multipart) with an in-memory PNG — no binary
  fixtures committed to the repo
- Tagged tests (`@smoke`, `@regression`, `@pet`, `@store`, `@user`,
  `@auth`, `@negative`, `@contract`) for slice runs
- ESLint flat config + Prettier gates, CodeQL, Dependabot
- API-only Playwright project: no browser download needed to run

## Architecture at a glance

```mermaid
flowchart LR
  Tests[tests/ tagged specs] --> Fixtures[src/fixtures cleanup + injection]
  Fixtures --> API[src/api Service Objects]
  Tests --> Data[src/data factories]
  API --> Config[src/config env profiles]
  API --> Petstore[(Swagger Petstore API)]
  Tests --> Schemas[src/schemas JSON Schema contracts]
  Schemas --> Validator[src/utils schema validator]
```

## Tech stack

- Node.js 20+ (CI uses Node 22)
- Playwright Test 1.66 (API request context)
- TypeScript 6.0 toolchain (strict, typecheck-only; migration in progress)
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
| `npm run test:regression` | `@regression` slice (all 17 active tests)      |
| `npm run test:dev`        | Full suite, `dev` profile                      |
| `npm run test:qa`         | Full suite, `qa` profile                       |
| `npm run test:staging`    | Full suite, `staging` profile                  |
| `npm run test:prod`       | Full suite, `prod` profile (see warning below) |
| `npm run test:list`       | List tests without running them                |
| `npm run test:report`     | Open the last HTML report                      |
| `npm run lint`            | ESLint                                         |
| `npm run typecheck`       | TypeScript check (`tsc --noEmit`, strict)      |
| `npm run format`          | Prettier check (`format:write` to apply)       |

Any slice also works directly, e.g. `npx playwright test --grep @auth`.

## Environments and configuration

| Variable           | Purpose                                                         |
| ------------------ | --------------------------------------------------------------- |
| `TEST_ENV`         | Profile: `dev` (default), `qa`, `staging`, `prod`               |
| `API_BASE_URL`     | Overrides the profile base URL                                  |
| `PETSTORE_API_KEY` | Sent as the `api_key` header; `special-key` for the public demo |

Profiles live in `src/config/environments.ts`. Petstore has a single
public instance, so all profiles currently resolve to
`https://petstore.swagger.io/v2`; pointing the suite at a real
environment is a configuration change only. Local values go in `.env` or
`.env.<env>` (gitignored; start from `.env.example`). In CI, set
`PETSTORE_API_KEY` as a repository secret and optionally `API_BASE_URL`
as a repository variable.

> **Warning:** the suite creates and deletes data. Do not point the
> `prod` profile at a real production system without explicit approval.

## Test cases

17 active, unique, data-independent tests, plus 1 known-gap `test.fixme`:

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
| 11  | `POST /store/order` creates an order, full contract                | `@smoke @store`        |
| 12  | Order lifecycle: GET, DELETE, then GET 404s                        | `@store`               |
| 13  | `GET /store/order/{id}` for a non-existent order returns 404       | `@store @negative`     |
| 14  | `POST /store/order` with a malformed payload is rejected (500)     | `@store @negative`     |
| 15  | Schema validator accepts valid, rejects malformed (offline)        | `@contract @negative`  |
| 16  | `POST /pet/{id}/uploadImage` uploads image, echoes metadata        | `@smoke @pet`          |
| 17  | `POST /pet/{id}/uploadImage` non-integer pet ID returns 404        | `@pet @negative`       |
| —   | `DELETE /pet/{id}` with an invalid `api_key` is rejected (`fixme`) | `@pet @auth @negative` |

The `fixme` case is a documented known gap, not a skipped failure: the
spec marks `api_key` optional on delete and negative-path enforcement is
not present on the public demo (verified live: an invalid key deleted
successfully). Test 8 likewise pins a verified spec deviation: unknown
status returns `200 []`, not the documented 400. Test 14 pins another:
a malformed order payload returns 500, not a documented 400. Order IDs
are large unique values — the spec note restricts order delete to IDs
below 1000, but that range is shared by every demo user; verified live,
the instance accepts and deletes large unique IDs, so data independence
wins. Image upload (tests 16–17) pins another verified behaviour: the
demo does not validate pet existence or file presence on upload (both
return 200 and the pet's `photoUrls` are unchanged); only a
non-integer pet ID is rejected, with 404. See `tests/auth.spec.js`
and `src/data/factories.ts`.

## Schema contracts

Response bodies are validated against JSON Schemas in `src/schemas/`
(Pet, Order, User, ApiResponse, inventory map) by a dependency-free
validator (`src/utils/schemaValidator.ts`) supporting a documented
draft-07 subset; unsupported keywords throw rather than silently pass.
Schemas pin the verified live contract, including deviations recorded
in each schema's description, and `additionalProperties: false` makes
field drift a reviewed failure. Test 15 proves the validator can fail.
Rationale: [ADR-0003](docs/adr/0003-schema-contracts-without-ajv.md).

## Project structure

```text
tests/                    behaviour only, tagged, data-independent
  pet.spec.js             pet endpoints incl. image upload (10 tests)
  store.spec.js           store inventory + order lifecycle (5 tests)
  user.spec.js            user lifecycle (1 test)
  contract.spec.js        schema validator can fail (1 test, offline)
  auth.spec.js            authorization known-gap (1 fixme)
src/
  api/                    Service Objects (TypeScript): BaseApi, Pet/Store/UserApi
  config/                 environment profiles, env loading, validation (TypeScript)
  data/                   factories (TypeScript): unique payloads, no secrets
  fixtures/               Service Objects + cleanup injected into tests
  schemas/                JSON Schema response contracts
  types/                  TypeScript interfaces mirroring the schemas
  utils/                  schema validator, contract assertions, polling (TypeScript)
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
check, typecheck, and the suite on pushes and pull requests to `main`, and can be
dispatched manually with an environment-profile choice. CodeQL analyses
the JavaScript/TypeScript, and Dependabot keeps npm and Actions dependencies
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
