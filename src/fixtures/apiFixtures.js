'use strict';

const base = require('@playwright/test');
const { loadConfig } = require('../config');
const { PetApi } = require('../api/petApi');
const { StoreApi } = require('../api/storeApi');
const { UserApi } = require('../api/userApi');

/**
 * Shared fixtures: Service Objects wired to Playwright's request context,
 * plus cleanup tracking. A test registers every resource it creates with
 * trackPet/trackUser/trackOrder and the fixture deletes leftovers after
 * the test,
 * pass or fail, so the shared Petstore instance is left as found.
 * Cleanup failures are ignored: the resource may already be deleted by
 * the test itself, and cleanup must never mask the real result.
 */
const test = base.test.extend({
  config: async ({}, use) => {
    await use(loadConfig());
  },

  petApi: async ({ request, config }, use) => {
    await use(new PetApi(request, config));
  },

  storeApi: async ({ request, config }, use) => {
    await use(new StoreApi(request, config));
  },

  userApi: async ({ request, config }, use) => {
    await use(new UserApi(request, config));
  },

  cleanup: async ({ petApi, storeApi, userApi }, use) => {
    const petIds = [];
    const usernames = [];
    const orderIds = [];
    await use({
      trackPet: (petId) => petIds.push(petId),
      trackUser: (username) => usernames.push(username),
      trackOrder: (orderId) => orderIds.push(orderId),
    });
    // Orders first: an order references its pet.
    for (const orderId of orderIds) {
      await storeApi.deleteOrder(orderId).catch(() => {});
    }
    for (const petId of petIds) {
      await petApi.deletePet(petId).catch(() => {});
    }
    for (const username of usernames) {
      await userApi.deleteUser(username).catch(() => {});
    }
  },
});

module.exports = { test, expect: base.expect };
