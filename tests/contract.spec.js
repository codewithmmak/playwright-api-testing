'use strict';

const { test, expect } = require('../src/fixtures/apiFixtures');
const { makeOrder, makePet } = require('../src/data/factories');
const { petSchema, orderSchema, apiResponseSchema } = require('../src/schemas');
const { validateSchema } = require('../src/utils/schemaValidator');

/**
 * The contract layer must be able to fail: a validator that accepts
 * everything would make every schema assertion in the suite vacuous.
 * These checks run offline (no network) against the schemas directly.
 */
test.describe('Schema contract validator', () => {
  test(
    'validator accepts valid payloads and rejects malformed ones with paths',
    { tag: ['@regression', '@contract', '@negative'] },
    async () => {
      expect(validateSchema(petSchema, makePet())).toEqual([]);
      expect(validateSchema(orderSchema, makeOrder())).toEqual([]);

      const malformedPet = { ...makePet(), status: 'unknown-status', photoUrls: 'not-an-array' };
      delete malformedPet.name;
      const petErrors = validateSchema(petSchema, malformedPet);
      expect(petErrors.join('\n')).toContain('missing required property "name"');
      expect(petErrors.join('\n')).toContain('$.status');
      expect(petErrors.join('\n')).toContain('$.photoUrls');

      const orderErrors = validateSchema(orderSchema, { ...makeOrder(), quantity: 'two' });
      expect(orderErrors.join('\n')).toContain('$.quantity');

      const drifted = { ...makeOrder(), surpriseField: true };
      expect(validateSchema(orderSchema, drifted).join('\n')).toContain('surpriseField');

      const envelopeErrors = validateSchema(apiResponseSchema, {
        code: '200',
        type: 'unknown',
        message: 'ok',
      });
      expect(envelopeErrors.join('\n')).toContain('$.code');
    }
  );
});
