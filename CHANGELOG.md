# Changelog

All notable changes to this project are documented here. The format is
based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and
this project adheres to [Semantic Versioning](https://semver.org/).

## [Unreleased]

Phase 3 (TypeScript migration) Phases 0–3. No test behaviour
change; the suite is still 17 active tests + 1 `test.fixme`.

### Added

- TypeScript toolchain: `typescript@~6.0` (pinned below 6.1 because
  typescript-eslint 8.76 declares TypeScript `>=4.8.4 <6.1.0`),
  `typescript-eslint`, `@types/node` (Node 22), strict `tsconfig.json`
  (CommonJS retained, `noEmit` — Playwright transpiles natively),
  `npm run typecheck`, and ESLint TypeScript block (`no-explicit-any` and
  `ban-ts-comment` as errors).
- `src/schemas/index.ts` — first converted file, proving mixed
  JS -> TS imports and JSON module imports under Playwright before the
  remaining layers convert in later phases.
- Phase 1 types + config: `src/types/` hand-written interfaces
  mirroring the JSON Schemas (Pet, Order, User, ApiResponse, inventory,
  plus `ApiResult<T>`/`ApiKeyOption`/`JsonSchema` plumbing types), and
  `src/config/` converted to TypeScript (`EnvName` union, `as const`
  profiles, `Readonly<AppConfig>`, runtime env validation unchanged).
  Schema exports are asserted to the `JsonSchema` subset type.
  `any`/`ts-ignore` count stays 0.
- Phase 2 api + data + utils: `src/api/` Service Objects converted
  with generic `ApiResult<T>` returns and `ApiKeyOption` auth selection
  (the single body cast is contained in `BaseApi`; schema assertions
  remain the runtime contract guard), `src/data/factories.ts` typed
  payload factories, and `src/utils/` schema validator/assertions typed
  against `JsonSchema` and the resource interfaces. Fixtures and tests
  remain JavaScript until Phase 3. `any`/`ts-ignore` count stays 0.
- Phase 3 fixtures + tests + config: typed fixtures
  (`test.extend<ApiFixtures>()` with a `CleanupTracker` interface),
  all 5 specs converted to `.spec.ts` (tags and pinned deviations
  unchanged; deliberately malformed payloads and error-envelope
  bodies use documented casts through `unknown`, never
  `any`/`ts-ignore`), and `playwright.config.ts` with `defineConfig`.
  `allowJs`/`checkJs` removed from `tsconfig.json` — the only
  remaining `.js` file is `eslint.config.js`, excluded from the
  TypeScript program. `any`/`ts-ignore` count stays 0.

### Changed

- Visibility and documentation fixes: README keyword hero and current
  tech-stack versions (Playwright Test 1.66, TypeScript migration status),
  `master` references updated to the renamed default branch `main`
  (README, architecture doc, CONTRIBUTING, issue-template links).
- Dependency updates consolidated on Dependabot: grouped weekly npm and
  GitHub Actions updates, with ignore rules holding TypeScript below 6.1
  (until typescript-eslint supports it) and `@types/node` on the Node 22
  line matching CI. `renovate.json` removed — running both bots produced
  duplicate update PRs.

## [2.2.0] - 2026-12-20

Phase 2 remainder (pet image upload) from
`docs/ARCHITECTURE_REVIEW.md`; Phase 2 is now fully delivered.

### Added

- Pet image upload tests: `POST /pet/{id}/uploadImage` multipart
  upload with unique metadata/file name and an in-memory 1x1 PNG (no
  binary fixture committed), asserting the ApiResponse contract and
  the exact echoed message; plus a non-integer pet ID negative case
  (404). Verified live: the demo does not validate pet existence or
  file presence on upload (both 200, `photoUrls` unchanged).
  `PetApi.uploadPetImage`, `makePetImage` factory, multipart support
  in `BaseApi`. Suite is now 17 active tests plus the 1 known-gap
  `test.fixme`.

### Changed

- Prepared workflow paste pack now carries `upload-artifact` v7 in
  both upload steps, clearing the last Node 20 deprecation warning
  once pasted by the repository owner.

## [2.1.0] - 2026-12-20

Phase 2 (order lifecycle + schema contracts) from
`docs/ARCHITECTURE_REVIEW.md`.

### Added

- Store order lifecycle tests: create order for a created pet, GET/
  DELETE/404 lifecycle, non-existent order 404, malformed payload
  rejection (pins the live 500 deviation). Order IDs are large unique
  values; verified live that the public instance deletes them despite
  the spec's below-1000 note. `makeOrder` factory and `trackOrder`
  cleanup.
- JSON Schema response contracts in `src/schemas/` (Pet, Order, User,
  ApiResponse, inventory) with a dependency-free draft-07-subset
  validator (`src/utils/schemaValidator.js`, ADR-0003), wired into pet,
  store, and user assertions, plus an offline test proving the
  validator rejects malformed payloads. Suite is now 15 active tests
  plus the 1 known-gap `test.fixme`.

### Changed

- Hand-written shape assertions replaced by schema validation.
- Prepared workflow action bumps (checkout/setup-node/upload-artifact
  v7, CodeQL v4) for the Node 20 / CodeQL v3 deprecations; workflow
  files still require a manual paste by the repository owner.

## [2.0.0] - 2026-12-20

Complete rebuild following the Senior Test Automation Architect review
in `docs/ARCHITECTURE_REVIEW.md`.

### Added

- Service Object Model: `src/api/` (`BaseApi`, `PetApi`, `StoreApi`,
  `UserApi`), the API equivalent of the Page Object Model.
- Separate data layer (`src/data/factories.js`) with unique,
  data-independent payloads and fixture-tracked cleanup
  (`src/fixtures/apiFixtures.js`).
- Environment profiles for dev/qa/staging/prod (`src/config/`),
  `API_BASE_URL` override, `PETSTORE_API_KEY` from the environment, and
  a shipped `.env.example`.
- 10 unique Swagger Petstore tests (pet CRUD + form update, findByStatus,
  negative cases, store inventory, user lifecycle), tagged
  `@smoke`/`@regression`/area/`@auth`/`@negative`, with authorization
  coverage via the `api_key` header (`special-key` demo key). One
  additional `test.fixme` documents the invalid-key known gap.
- Reporting: list + HTML + JSON + JUnit, uploaded as CI artifacts.
- GitHub Actions (`api-tests.yml` with environment dispatch, `codeql.yml`),
  Dependabot for npm and Actions.
- Issue forms, pull request template, `CONTRIBUTING.md`, `SECURITY.md`,
  `CODE_OF_CONDUCT.md`, ISC `LICENSE`, architecture/standards docs and
  ADRs.
- ESLint flat config and Prettier/EditorConfig gates that pass.

### Changed

- Playwright config is API-only (no Chromium browser project), with
  CI-aware retries/workers and `forbidOnly` in CI.
- `package.json`: truthful description, Node >= 20 engines, pruned
  unused dependencies (`luxon`, `rimraf`, `npm-check-updates`), removed
  stale `main` and headed/hooks scripts.
- README rewritten so every claim matches a shipped file.

### Removed

- All 15 Restful Booker tests (11 numbered spec files), the demo
  Todo-app example spec, static booking test data, empty `.gitkeep`
  scaffolds, the unfinished `.kiro` framework-upgrade plan, the stale
  report screenshot, and `renovate.json` (replaced by Dependabot).
