'use strict';

const { test, expect } = require('../src/fixtures/apiFixtures');

test.describe('Store endpoints', () => {
  test(
    'GET /store/inventory with api_key returns numeric counts by status',
    { tag: ['@smoke', '@regression', '@store', '@auth'] },
    async ({ storeApi }) => {
      // getInventory carries api_key security in the spec and defaults
      // to requiring the configured key.
      const { status, body } = await storeApi.getInventory();

      expect(status).toBe(200);
      expect(body).toEqual(expect.any(Object));
      const entries = Object.entries(body);
      expect(entries.length).toBeGreaterThan(0);
      for (const [, count] of entries) {
        expect(typeof count).toBe('number');
      }
    }
  );
});
