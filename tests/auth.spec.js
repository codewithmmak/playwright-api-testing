'use strict';

const { test, expect } = require('../src/fixtures/apiFixtures');
const { makePet } = require('../src/data/factories');

test.describe('Authorization filter (known gap)', () => {
  // KNOWN GAP — not counted in the 10 active tests.
  // The Petstore spec documents `special-key` for testing the
  // authorization filters, but marks the api_key header optional on
  // DELETE /pet/{id}, and enforcement (401/403 for a missing/invalid
  // key) is not enforced on the public demo instance: verified live
  // 2026-12-20, DELETE with an invalid key returned 200 and removed
  // the pet. Asserting
  // rejection today could turn CI red for a demo limitation rather
  // than a framework defect, so this stays fixme until enforcement is
  // verified against the target environment. Enable it (remove .fixme)
  // the first time a run proves the filter rejects invalid keys.
  test.fixme(
    'DELETE /pet/{id} with an invalid api_key is rejected',
    { tag: ['@regression', '@pet', '@auth', '@negative'] },
    async ({ petApi, cleanup }) => {
      const payload = makePet();
      cleanup.trackPet(payload.id);
      expect((await petApi.createPet(payload)).status).toBe(200);

      const rejected = await petApi.deletePet(payload.id, { apiKey: 'invalid-key' });
      expect([401, 403]).toContain(rejected.status);

      const stillThere = await petApi.getPetById(payload.id);
      expect(stillThere.status).toBe(200);
    }
  );
});
