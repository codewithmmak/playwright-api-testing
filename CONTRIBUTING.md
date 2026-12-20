# Contributing

Thanks for helping improve this framework. The short version: follow the
layers, keep tests data-independent, prove your change with command
output, and update docs in the same pull request.

## Setup

```bash
git clone https://github.com/codewithmmak/playwright-api-testing.git
cd playwright-api-testing
npm ci
cp .env.example .env
npm test
```

Requirements: Node.js 20+. No Playwright browser download is needed; the
suite is API-only. Recommended VS Code extensions are listed in
`.vscode/extensions.json`.

## Workflow

1. Open an issue first for anything beyond a small fix (templates are
   provided; blank issues are disabled so reports carry evidence).
2. Branch from `master`: `feat/<short-name>`, `fix/<short-name>`, or
   `docs/<short-name>`.
3. Make the change, run the gates below, and open a pull request using
   the template. Link the issue (`Closes #123`).
4. CI (lint, format, tests, CodeQL) must be green before merge.

Commit messages follow Conventional Commits, e.g.
`feat(pet): add upload-image coverage`, `fix(config): validate TEST_ENV`,
`docs(readme): document environment profiles`.

## Adding a test

Read [docs/TESTING_STANDARDS.md](docs/TESTING_STANDARDS.md) first. In
practice:

1. Add or extend the Service Object in `src/api/` if the endpoint is new.
   Tests never build URLs or call `request` directly.
2. Add factory support in `src/data/factories.js` if a new payload shape
   is needed. Data must be unique per run; no secrets in test data.
3. Write the test in the area spec (`tests/pet.spec.js`,
   `tests/store.spec.js`, `tests/user.spec.js`), tagged with priority,
   area, and `@negative`/`@auth` where relevant.
4. Register created resources with `cleanup.trackPet/trackUser` so the
   shared Petstore instance is left as found.
5. Assert status + contract shape + business behaviour. Poll
   read-after-write with `pollUntil`; never add fixed sleeps.
6. Update the README test table and `CHANGELOG.md` in the same PR.

## Quality gates

All of these must pass locally and in CI:

```bash
npm run lint
npm run format
npm test
```

- No `test.only` (lint error). No `test.skip`: use `test.fixme` with a
  written reason and the condition that re-enables it.
- No hard-coded base URLs, IDs, credentials, or api keys. Configuration
  comes from `src/config/` and the environment.
- No `console.log` in committed code.

## Documentation rule

README and docs change in the same pull request as behaviour or
structure. A documented claim without the file behind it is treated as a
bug.

## Code of conduct

Participation is governed by [CODE_OF_CONDUCT.md](CODE_OF_CONDUCT.md).
Security issues go through [SECURITY.md](SECURITY.md), never public
issues.
