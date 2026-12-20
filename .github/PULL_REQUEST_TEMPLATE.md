## Summary

<!-- What changed and why. Link the issue: Closes #123 -->

## Type of change

- [ ] New test case(s)
- [ ] Framework / Service Object / data / config change
- [ ] Bug fix
- [ ] CI / tooling
- [ ] Documentation

## Verification

<!-- Exact commands and results. A green claim without output is not verification. -->

- [ ] `npm run lint` passes
- [ ] `npm run format` passes
- [ ] `npm test` passes (state environment profile and pass count)
- [ ] HTML/JUnit report checked if a test changed

## Standards checklist

- [ ] Endpoints live in `src/api` Service Objects, not in tests
- [ ] Test data comes from `src/data` factories; unique per run, cleaned up
- [ ] No hard-coded base URLs, IDs, credentials, or api keys
- [ ] Tags applied (`@smoke`/`@regression`, area, `@negative`/`@auth` where relevant)
- [ ] No `test.only`; any `test.fixme` has a documented reason
- [ ] README/docs/CHANGELOG updated if behaviour or structure changed
