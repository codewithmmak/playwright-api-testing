'use strict';

const { expect } = require('@playwright/test');
const { PET_STATUSES } = require('../data/factories');

/** Assert the Pet contract shape (status + schema, not just status). */
function expectPetShape(pet) {
  expect(pet).toEqual(
    expect.objectContaining({
      id: expect.any(Number),
      name: expect.any(String),
      photoUrls: expect.any(Array),
      tags: expect.any(Array),
      status: expect.stringMatching(new RegExp(`^(${PET_STATUSES.join('|')})$`)),
    })
  );
}

/** Assert the User contract shape. */
function expectUserShape(user) {
  expect(user).toEqual(
    expect.objectContaining({
      id: expect.any(Number),
      username: expect.any(String),
      firstName: expect.any(String),
      lastName: expect.any(String),
      email: expect.stringContaining('@'),
    })
  );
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

module.exports = { expectPetShape, expectUserShape, pollUntil };
