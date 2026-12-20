'use strict';

const { expectSchema } = require('./schemaValidator');
const {
  petSchema,
  orderSchema,
  userSchema,
  apiResponseSchema,
  inventorySchema,
} = require('../schemas');

/**
 * Contract assertions: each response body is validated against its JSON
 * Schema in src/schemas/ (status + schema + behaviour, never status
 * alone). Schemas pin the verified live contract, including documented
 * spec deviations. See docs/TESTING_STANDARDS.md.
 */
function expectPetShape(pet) {
  expectSchema(petSchema, pet, 'Pet');
}

function expectOrderShape(order) {
  expectSchema(orderSchema, order, 'Order');
}

function expectUserShape(user) {
  expectSchema(userSchema, user, 'User');
}

function expectApiResponseShape(body) {
  expectSchema(apiResponseSchema, body, 'ApiResponse');
}

function expectInventoryShape(body) {
  expectSchema(inventorySchema, body, 'Inventory');
}

/**
 * Poll an async check until it passes or the timeout expires.
 * The public Petstore is a shared, eventually-consistent demo instance,
 * so read-after-write assertions poll briefly instead of assuming
 * immediate visibility. The last assertion error is rethrown on timeout.
 */
async function pollUntil(check, { timeoutMs = 10000, intervalMs = 500 } = {}) {
  const deadline = Date.now() + timeoutMs;
  let lastError;
  for (;;) {
    try {
      return await check();
    } catch (error) {
      lastError = error;
      if (Date.now() >= deadline) {
        throw lastError;
      }
      await new Promise((resolve) => setTimeout(resolve, intervalMs));
    }
  }
}

module.exports = {
  expectPetShape,
  expectOrderShape,
  expectUserShape,
  expectApiResponseShape,
  expectInventoryShape,
  pollUntil,
};
