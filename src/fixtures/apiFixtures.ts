import { test as base, expect } from '@playwright/test';
import { loadConfig } from '../config';
import { PetApi } from '../api/petApi';
import { StoreApi } from '../api/storeApi';
import { UserApi } from '../api/userApi';
import type { AppConfig } from '../types';

/** Registers created resources for post-test cleanup (see below). */
export interface CleanupTracker {
  trackPet: (petId: number) => void;
  trackUser: (username: string) => void;
  trackOrder: (orderId: number) => void;
}

/**
 * Typed fixture surface injected into every spec. This is the
 * highest-value typing in the suite: a renamed fixture or Service
 * Object method now fails typecheck instead of a live run.
 */
export interface ApiFixtures {
  config: Readonly<AppConfig>;
  petApi: PetApi;
  storeApi: StoreApi;
  userApi: UserApi;
  cleanup: CleanupTracker;
}

/**
 * Shared fixtures: Service Objects wired to Playwright's request context,
 * plus cleanup tracking. A test registers every resource it creates with
 * trackPet/trackUser/trackOrder and the fixture deletes leftovers after
 * the test,
 * pass or fail, so the shared Petstore instance is left as found.
 * Cleanup failures are ignored: the resource may already be deleted by
 * the test itself, and cleanup must never mask the real result.
 */
export const test = base.extend<ApiFixtures>({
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
    const petIds: number[] = [];
    const usernames: string[] = [];
    const orderIds: number[] = [];
    await use({
      trackPet: (petId) => {
        petIds.push(petId);
      },
      trackUser: (username) => {
        usernames.push(username);
      },
      trackOrder: (orderId) => {
        orderIds.push(orderId);
      },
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

export { expect };
