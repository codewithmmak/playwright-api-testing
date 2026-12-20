# Security Policy

## Reporting a vulnerability

Please do **not** open a public issue for a security problem. Use
GitHub's private vulnerability reporting for this repository
(Security → Report a vulnerability), or contact the maintainer through
their GitHub profile. Include reproduction steps and impact; you will
get an acknowledgement before any public disclosure.

## Scope and posture

This repository is a test-automation framework. It contains no
production service and no real credentials:

- The Petstore api key `special-key` is a **public demo key** documented
  by Swagger for testing authorization filters. It appears only in
  `.env.example` and as a CI fallback; the framework always reads the
  key from `PETSTORE_API_KEY` so a real environment's key stays in
  `.env` files (gitignored) or CI secrets.
- `.env*` files are gitignored (except `.env.example`). Never commit a
  real `.env`, token, or password; if one is committed, rotate it first,
  then report it.
- GitHub Actions workflows run with least-privilege permissions
  (`contents: read`; CodeQL additionally `security-events: write`).
- Dependabot monitors npm and GitHub Actions dependencies weekly, and
  CodeQL analyses the JavaScript on push, pull request, and a weekly
  schedule.
- Tests generate throwaway demo accounts with per-run passwords; no
  real user data is created or stored.

## Supported versions

Only the latest release on `master` is supported. Fixes land on
`master` and are noted in `CHANGELOG.md`.
