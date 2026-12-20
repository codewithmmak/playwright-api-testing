# Senior Test Automation Architect Review

Review of `codewithmmak/playwright-api-testing` at `master` @ `4a3f3e9`
(38 tracked files), followed by the rebuild delivered in v2.0.0. This
document is the audit record and the phased plan; the "after" column is
what now ships in this repository.

## Verdicts on the seven checks

| #   | Check                          | Before (evidence)                                                                                                                                                                                                                                                                                                                                                                                                                | After (v2.0.0)                                                                                                                                                                                                                                                   |
| --- | ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Page Object Model              | **No.** One shared helper (`tests/support/booking-api.js`, 146 lines) mixed auth, payload building, HTTP calls, and assertions. `src/api/`, `src/config/`, `src/data/`, `src/schemas/` were empty `.gitkeep` scaffolds.                                                                                                                                                                                                          | **Service Object Model** (the API equivalent of POM): `src/api/` has `BaseApi` + `PetApi`/`StoreApi`/`UserApi`. Endpoints and HTTP details live there; tests express behaviour only. See ADR-0001.                                                               |
| 2   | Separate data layer            | **Partial.** Faker payloads inside the shared helper plus a static `test-data/booking-details.json` with fixed values. No factories, no uniqueness guarantee, no cleanup tracking.                                                                                                                                                                                                                                               | `src/data/factories.js`: `makePet`/`makeUser` with unique IDs/usernames per call, overrides for the fields a test cares about, and fixture-tracked cleanup. No secrets in test data.                                                                             |
| 3   | Config / env (dev/qa/stg/prod) | **Partial and misleading.** `TEST_ENV` scripts existed and the config loaded `.env.<env>`, but the README's `.env.example` and `.env.dev.example` … `.env.prod.example` templates did not exist, so first-run setup could not be completed as documented. Base URL defaulted to Restful Booker in config code.                                                                                                                   | `src/config/environments.js` profiles for dev/qa/staging/prod, `API_BASE_URL` override, `PETSTORE_API_KEY` from environment, validated `TEST_ENV` with a clear error, `.env.example` shipped, `.env*` gitignored.                                                |
| 4   | Reporting module               | **Basic.** List/HTML/JUnit reporters were configured, but with no JSON results, no artifact upload (no CI), and a stale `assets/html-test-report.PNG` screenshot as the only report evidence.                                                                                                                                                                                                                                    | List + HTML + JSON + JUnit reporters; CI uploads HTML report and JUnit/JSON artifacts on every run (14-day retention). `npm run test:report` opens the HTML report.                                                                                              |
| 5   | GitHub Actions                 | **No.** `.github/workflows/` contained only `.gitkeep`, while the README claimed a matrix CI workflow with artifacts. Every CI claim in the README was untrue.                                                                                                                                                                                                                                                                   | `.github/workflows/api-tests.yml`: push/PR to `main`, manual dispatch with environment choice, `npm ci`, lint, format check, tests, report artifacts. Plus `codeql.yml` and Dependabot (npm + Actions).                                                          |
| 6   | Coding standards               | **Broken gates.** ESLint 10 installed but no `eslint.config.js`, so `npm run lint` failed; Prettier check failed on 17 files; a Chromium browser project was configured for API tests; numbered spec files (`01_…`–`11_…`) implied order dependence; unused deps (`luxon`, `rimraf`, `npm-check-updates`); junk `description`/`main` in `package.json`; stale `.kiro` plan and a Windows Python path in `.vscode/settings.json`. | ESLint flat config (bans `test.only`, `test.skip`, hard-coded Petstore URLs), Prettier + EditorConfig enforced in CI, API-only Playwright project, area-named specs with tags, pruned deps, truthful `package.json`, VS Code settings/extensions for this stack. |
| 7   | Security standards             | **Weak.** `.gitignore` did not ignore `.env` (one `git add .` from committing credentials); no LICENSE, SECURITY, CONTRIBUTING, or CHANGELOG; no Dependabot/CodeQL; README referenced Copilot instruction/skill/agent files and `.githooks/pre-commit` that did not exist.                                                                                                                                                       | `.env*` gitignored (example excepted), api key only from environment/CI secrets, `SECURITY.md`, ISC `LICENSE` matching `package.json`, Dependabot, CodeQL, least-privilege workflow permissions. No doc claims a missing file.                                   |

## Test suite: before and after

- **Before:** 15 tests in 11 numbered spec files against Restful Booker,
  including a demo Todo-app example spec under `tests-examples/`.
- **After:** all old tests removed. **10 active, unique, data-independent
  tests** against Swagger Petstore (`https://petstore.swagger.io/v2`),
  each creating and cleaning up its own data, plus **1 `test.fixme`**
  known-gap test for invalid-api-key rejection (below). The full table is
  in the README.

Authorization coverage uses the documented demo api key `special-key`,
supplied via `PETSTORE_API_KEY` and sent as the `api_key` header:
delete-pet, get-pet, and store-inventory exercise the filter's positive
path. The spec marks `api_key` optional on `DELETE /pet/{id}` and
negative-path enforcement (401/403) is absent on the public demo
(verified live 2026-12-20: DELETE with an invalid key returned 200 and
removed the pet), so that case is `test.fixme` with the reason recorded in
`tests/auth.spec.js` instead of a permanently red CI.

## Target architecture

```text
tests/                 behaviour only, tagged, data-independent
  pet.spec.js  store.spec.js  user.spec.js  auth.spec.js (fixme)
src/
  fixtures/            Service Objects + cleanup tracking injected into tests
  api/                 Service Objects (BaseApi, PetApi, StoreApi, UserApi)
  data/                factories: unique payloads, no secrets
  config/              environment profiles, env loading, validation
  utils/               contract assertions, read-after-write polling
playwright.config.js   API-only project, reporters, CI-aware retries/workers
.github/               Actions (tests + CodeQL), Dependabot, issue/PR templates
docs/                  this review, architecture, testing standards, ADRs
```

Dependency direction is one-way: tests → fixtures → api/data/config.
Nothing in `src/` imports from `tests/`.

## Phased plan

### Phase 1 — this rebuild (v2.0.0, delivered)

Layered framework (Service Objects, data, fixtures, config), 10 Petstore
tests + 1 fixme, lint/format gates that pass, GitHub Actions + CodeQL +
Dependabot, issue/PR templates, CONTRIBUTING/SECURITY/CODE_OF_CONDUCT/
CHANGELOG/LICENSE, README and docs reconciled with shipped files.

### Phase 2 — deepen coverage (v2.1.0–v2.2.0, delivered)

Trigger met: Phase 1 CI green on `master` (API Tests and CodeQL).

- **Store order lifecycle — delivered.** Create/GET/DELETE/404 plus
  negative cases. The collision concern was resolved by evidence, not
  an isolated instance: probed live 2026-12-20, the public instance
  accepts, returns, and deletes orders with large unique IDs despite
  the spec note restricting delete to IDs below 1000, so orders use
  the same unique-ID strategy as pets. A malformed order payload
  returns 500 (not a documented 400); pinned as a deviation.
- **Schema contracts — delivered.** Hand-written shapes replaced by
  JSON Schemas in `src/schemas/` validated by a dependency-free
  draft-07-subset validator (ADR-0003), including an offline test
  proving the validator rejects malformed payloads. Schemas pin the
  verified live contract; generating them from the OpenAPI spec
  remains a possible later step, not a gap in enforcement.
- **Pet image upload — delivered (v2.2.0).** Multipart upload with an
  in-memory 1x1 PNG from the data layer (no binary fixture committed),
  asserting the ApiResponse contract and exact echoed
  metadata/file-name/byte-count message, plus a non-integer-ID 404
  negative case. Probed live 2026-12-20: the demo does not validate
  pet existence or file presence on upload (both return 200) and does
  not update the pet's `photoUrls`; pinned in test comments.
- **Invalid-api-key test — still `test.fixme`.** Enforcement was
  verified _absent_ on the public demo in Phase 1, so the enable
  condition has not occurred.

### Phase 3 — scale and typing (trigger: suite grows past ~50 tests or a second API)

- TypeScript migration for typed payloads and Service Objects.
- Allure or hosted report publishing if HTML/JUnit artifacts stop being
  enough for stakeholders.
- Parallel sharding in CI and a nightly run against staging profile.

Each phase keeps the same rule: docs and README are updated in the same
change as the code, and no claim ships without the file behind it.

## Risks and caveats

- **Shared public API.** Petstore data is world-writable and resets
  unpredictably. Tests therefore use unique IDs/usernames, poll
  read-after-write, and clean up; a rare failure caused by another user's
  data is possible and is what the single CI retry absorbs.
- **One public instance.** All four environment profiles currently point
  at `https://petstore.swagger.io/v2`. The profiles prove the mechanism;
  real dev/qa/staging/prod URLs are configuration, not code changes.
  The suite mutates data — do not point `prod` at a real production
  system without explicit approval.
- **`special-key` is a public demo key**, documented by Swagger for
  testing authorization filters. It is not a secret, but it is still
  supplied through the environment so the same code path carries a real
  key against a real environment.
