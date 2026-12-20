'use strict';

const { faker } = require('@faker-js/faker');

/**
 * Test-data factories: the separate data layer.
 *
 * Rules (see docs/TESTING_STANDARDS.md):
 * - Every call returns fresh, unique data. Tests never share IDs or
 *   usernames, never depend on execution order, and never rely on data
 *   that happens to exist on the shared public Petstore instance.
 * - No secrets in test data. Credentials/keys come from configuration.
 * - Overrides let a test state only the fields it cares about.
 */

let sequence = 0;

/**
 * Unique numeric ID that stays within JavaScript's safe-integer range and
 * Petstore's int64 IDs: epoch seconds (10 digits) + per-process sequence
 * and randomness (5 digits).
 */
function uniqueId() {
  sequence = (sequence + 1) % 100;
  const suffix = sequence * 1000 + faker.number.int({ min: 0, max: 999 });
  return Number(`${Math.floor(Date.now() / 1000)}${String(suffix).padStart(5, '0')}`);
}

function uniqueUsername() {
  return `qa_${Date.now().toString(36)}_${faker.string.alphanumeric(8).toLowerCase()}`;
}

const PET_STATUSES = ['available', 'pending', 'sold'];

function makePet(overrides = {}) {
  return {
    id: uniqueId(),
    category: { id: faker.number.int({ min: 1, max: 100 }), name: faker.animal.type() },
    name: faker.animal.dog(),
    photoUrls: [faker.image.url()],
    tags: [{ id: faker.number.int({ min: 1, max: 100 }), name: faker.word.noun() }],
    status: 'available',
    ...overrides,
  };
}

function makeUser(overrides = {}) {
  return {
    id: uniqueId(),
    username: uniqueUsername(),
    firstName: faker.person.firstName(),
    lastName: faker.person.lastName(),
    email: faker.internet.email(),
    // Generated per run for a throwaway demo account; not a real secret.
    password: faker.internet.password({ length: 16 }),
    phone: faker.phone.number(),
    userStatus: 1,
    ...overrides,
  };
}

// 1x1 transparent PNG, generated in memory so the repo stays text-only
// (no binary fixtures to review, diff, or push).
const ONE_PIXEL_PNG_BASE64 =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8Xw8AAwMCAO+ip1sAAAAASUVORK5CYII=';

/**
 * Multipart payload for POST /pet/{id}/uploadImage: unique metadata and
 * file name per call so the echoed ApiResponse message can be asserted
 * exactly, plus the in-memory PNG as a Playwright file part.
 */
function makePetImage(overrides = {}) {
  const token = `${Date.now().toString(36)}-${faker.string.alphanumeric(6).toLowerCase()}`;
  return {
    additionalMetadata: `qa-upload-${token}`,
    file: {
      name: `pet-${token}.png`,
      mimeType: 'image/png',
      buffer: Buffer.from(ONE_PIXEL_PNG_BASE64, 'base64'),
    },
    ...overrides,
  };
}

const ORDER_STATUSES = ['placed', 'approved', 'delivered'];

/**
 * Order payload. The ID is a large unique value, not a small integer:
 * the spec note restricts order delete to IDs below 1000, but that
 * range is shared by every user of the public demo and collisions are
 * guaranteed. Verified live 2026-12-20: the public instance accepts,
 * returns, and deletes orders with large unique IDs, so uniqueness
 * (and therefore data independence and cleanup) wins over the note.
 * Pass petId of a pet the test created.
 */
function makeOrder(overrides = {}) {
  return {
    id: uniqueId(),
    petId: uniqueId(),
    quantity: faker.number.int({ min: 1, max: 5 }),
    shipDate: faker.date.soon({ days: 7 }).toISOString(),
    status: 'placed',
    complete: false,
    ...overrides,
  };
}

module.exports = {
  makePet,
  makeUser,
  makeOrder,
  makePetImage,
  uniqueId,
  uniqueUsername,
  PET_STATUSES,
  ORDER_STATUSES,
};
