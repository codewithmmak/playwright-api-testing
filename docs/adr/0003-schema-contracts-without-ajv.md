# ADR-0003: Schema contracts with a dependency-free validator

Status: Accepted (Phase 2, v2.1.0)

## Context

Phase 1 asserted response shapes with hand-written
`expect.objectContaining` checks. They could not express enums,
required-vs-optional fields, nested items, map value types, or
unexpected-field drift, and each new resource meant more bespoke
assertion code. The architecture review called for contract validation
against schemas instead of hand-written shapes.

Options considered:

1. **ajv** — the standard JSON Schema validator. Full draft support,
   but a new runtime dependency (plus its transitive tree) in a
   framework whose dependency surface is deliberately small, for five
   small schemas.
2. **Hand-rolled draft-07 subset** — schemas stay standard JSON Schema
   files; a small validator supports exactly the keywords they use.
3. **Generate assertions from the OpenAPI spec** — attractive, but the
   live Petstore deviates from its spec in verified ways (unknown
   `findByStatus` returns `200 []`, malformed order returns 500, order
   delete accepts large IDs), so generated contracts would need a
   deviation layer anyway.

## Decision

Option 2. Contracts live as JSON Schema files in `src/schemas/`
(Pet, Order, User, ApiResponse, inventory), each recording in its
`description` how it was verified against the live instance and which
deviations it pins. `src/utils/schemaValidator.ts` supports `type`,
`required`, `properties`, `additionalProperties` (boolean or schema),
`items`, `enum`, `pattern`, `minimum`, and `minLength` — and **throws
on any other keyword**, so a schema can never claim a check that does
not run. `tests/contract.spec.ts` proves the validator rejects
malformed payloads (missing required field, enum violation, wrong
type, unexpected field), so the contract layer cannot pass vacuously.

## Consequences

- No new dependency; schemas remain portable — adopting ajv later is a
  validator swap, not a schema rewrite.
- `additionalProperties: false` makes response-field drift a failing,
  reviewed event rather than silent absorption.
- The subset is a deliberate ceiling: needing `$ref`, `oneOf`, or
  `format` means extending the validator with tests, or adopting ajv
  at that point (supersede this ADR).
