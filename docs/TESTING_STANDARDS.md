# Testing Standards

The rules every test in this repository follows. Reviewers enforce them;
lint enforces the mechanical ones.

## Structure

- **Service Object Model.** Endpoints, verbs, headers, and encoding live
  in `src/api/`. A test never builds a URL or calls `request` directly.
- **Separate data layer.** Payloads come from `src/data/` factories.
  A test states only the overrides it cares about.
- **Fixtures for wiring.** Tests receive `petApi`/`storeApi`/`userApi`
  and `cleanup` from `src/fixtures/`; they do not construct clients.
- **Config, not constants.** Base URL, environment, and api key come
  from `src/config/` and the environment. Hard-coded Petstore URLs in
  code fail lint.

## Data independence

- Every test creates its own data with unique IDs/usernames and passes
  regardless of execution order or parallelism.
- Register created resources with
  `cleanup.trackPet/trackUser/trackOrder`; the
  fixture deletes leftovers after the test, pass or fail.
- Never assert on data that merely happens to exist on the shared
  public Petstore instance, beyond contract-level properties (for
  example: every pet returned by `findByStatus=available` is available).
- No secrets in test data. Generated passwords are per-run throwaways
  for demo accounts; real credentials come from the environment only.
- File-upload payloads are generated in memory by the data layer
  (`makePetImage`: unique metadata/file name, 1x1 PNG buffer) — never
  commit binary fixtures; the repo stays text-only and reviewable.

## Assertions

- Assert status **and** contract shape **and** the business behaviour
  (for example: after DELETE, GET returns 404 — not just "DELETE 200").
- Read-after-write assertions poll briefly (`pollUntil`) because the
  public instance is eventually consistent; do not add fixed sleeps.
- Response bodies are validated against the JSON Schemas in
  `src/schemas/` via `expectPetShape`/`expectOrderShape`/
  `expectUserShape`/`expectApiResponseShape`/`expectInventoryShape`.
  A schema change is a contract change: update the schema, its
  matching interface in `src/types/`, its deviation notes, and this
  doc in the same pull request. The schemas are the runtime contract;
  the interfaces are the compile-time mirror. The
  validator supports a documented draft-07 subset and throws on
  unsupported keywords (ADR-0003); `tests/contract.spec.ts` proves it
  can fail.
- Response-time assertions use `expectResponseTimeUnder(response, ms)` to catch order-of-magnitude latency regressions (for example a stalled endpoint jumping from hundreds of milliseconds to tens of seconds). Keep thresholds generous against shared or public environments such as Petstore — latency varies with load and geography, so these checks are coarse smoke guards, not performance benchmarks.
- Negative tests assert the exact error status (for example 404),
  not merely "not 200". Where the live API deviates from its spec,
  pin the verified actual behaviour with a comment recording the
  deviation, as in the unknown-status test.

## Tags and naming

- Tag every test with priority (`@smoke` and/or `@regression`), area
  (`@pet`/`@store`/`@user`), and `@negative`/`@auth` where relevant.
- Name tests by endpoint and behaviour:
  `DELETE /pet/{id} with api_key removes the pet (authorization filter)`.
- Spec files are named by area (`pet.spec.ts`), never numbered —
  numbering implies order dependence that must not exist.

## Hygiene

- No `test.only` (lint error; CI also forbids it). No `test.skip`:
  use `test.fixme` with a written reason and the condition that
  re-enables it, as in `tests/auth.spec.ts`.
- No `console.log` in committed code (lint error).
- Lint and format gates pass before push: `npm run lint`,
  `npm run format`.
- Docs and README change in the same pull request as behaviour or
  structure. A README claim without the file behind it is a defect.
