import { expect } from '@playwright/test';
import { expectSchema } from './schemaValidator';
import { petSchema, orderSchema, userSchema, apiResponseSchema, inventorySchema } from '../schemas';
import type { ApiResponse, Inventory, Order, Pet, User } from '../types';

/**
 * Contract assertions: each response body is validated against its JSON
 * Schema in src/schemas/ (status + schema + behaviour, never status
 * alone). Schemas pin the verified live contract, including documented
 * spec deviations. See docs/TESTING_STANDARDS.md.
 *
 * The parameter types are the compile-time interface mirrors; the
 * runtime schema check is what actually guards against contract drift
 * in live responses (whose bodies arrive as the ApiResult<T> claim).
 */
export function expectPetShape(pet: Pet): void {
  expectSchema(petSchema, pet, 'Pet');
}

export function expectOrderShape(order: Order): void {
  expectSchema(orderSchema, order, 'Order');
}

export function expectUserShape(user: User): void {
  expectSchema(userSchema, user, 'User');
}

export function expectApiResponseShape(body: ApiResponse): void {
  expectSchema(apiResponseSchema, body, 'ApiResponse');
}

export function expectInventoryShape(body: Inventory): void {
  expectSchema(inventorySchema, body, 'Inventory');
}

export interface PollOptions {
  timeoutMs?: number;
  intervalMs?: number;
}

/**
 * Poll an async check until it passes or the timeout expires.
 * The public Petstore is a shared, eventually-consistent demo instance,
 * so read-after-write assertions poll briefly instead of assuming
 * immediate visibility. The last assertion error is rethrown on timeout.
 */
export async function pollUntil<T>(
  check: () => Promise<T>,
  { timeoutMs = 10000, intervalMs = 500 }: PollOptions = {}
): Promise<T> {
  const deadline = Date.now() + timeoutMs;
  let lastError: unknown;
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

/**
 * Guard against order-of-magnitude latency regressions without turning
 * functional API tests into brittle benchmarks. Keep thresholds generous
 * against shared or public environments (see docs/TESTING_STANDARDS.md).
 */
export function expectResponseTimeUnder(
  response: Pick<{ durationMs: number }, 'durationMs'>,
  maxMs: number
): void {
  expect(
    response.durationMs,
    `Expected response time ${response.durationMs}ms to be under ${maxMs}ms`
  ).toBeLessThan(maxMs);
}
