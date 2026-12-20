import { test, expect } from '../src/fixtures/apiFixtures';
import { makeOrder, makePet, uniqueId } from '../src/data/factories';
import {
  expectApiResponseShape,
  expectInventoryShape,
  expectOrderShape,
  pollUntil,
} from '../src/utils/assertions';
import type { ApiResponse, Order } from '../src/types';

test.describe('Store endpoints', () => {
  test(
    'GET /store/inventory with api_key returns numeric counts by status',
    { tag: ['@smoke', '@regression', '@store', '@auth'] },
    async ({ storeApi }) => {
      // getInventory carries api_key security in the spec and defaults
      // to requiring the configured key.
      const { status, body } = await storeApi.getInventory();

      expect(status).toBe(200);
      expectInventoryShape(body);
      expect(Object.keys(body).length).toBeGreaterThan(0);
    }
  );

  test(
    'POST /store/order creates an order for a created pet and returns the full contract',
    { tag: ['@smoke', '@regression', '@store'] },
    async ({ petApi, storeApi, cleanup }) => {
      const pet = makePet();
      cleanup.trackPet(pet.id);
      expect((await petApi.createPet(pet)).status).toBe(200);

      const payload = makeOrder({ petId: pet.id });
      cleanup.trackOrder(payload.id);
      const { status, body } = await storeApi.createOrder(payload);

      expect(status).toBe(200);
      expectOrderShape(body);
      expect(body.id).toBe(payload.id);
      expect(body.petId).toBe(pet.id);
      expect(body.quantity).toBe(payload.quantity);
      expect(body.status).toBe('placed');
      expect(body.complete).toBe(false);
    }
  );

  test(
    'order lifecycle: GET returns the order, DELETE removes it, then GET 404s',
    { tag: ['@regression', '@store'] },
    async ({ petApi, storeApi, cleanup }) => {
      const pet = makePet();
      cleanup.trackPet(pet.id);
      expect((await petApi.createPet(pet)).status).toBe(200);

      const payload = makeOrder({ petId: pet.id, status: 'approved', complete: true });
      cleanup.trackOrder(payload.id);
      expect((await storeApi.createOrder(payload)).status).toBe(200);

      const fetched = await pollUntil(async () => {
        const result = await storeApi.getOrderById(payload.id);
        expect(result.status).toBe(200);
        return result;
      });
      expectOrderShape(fetched.body);
      expect(fetched.body.petId).toBe(pet.id);
      expect(fetched.body.status).toBe('approved');
      expect(fetched.body.complete).toBe(true);

      const deleted = await storeApi.deleteOrder(payload.id);
      expect(deleted.status).toBe(200);
      expectApiResponseShape(deleted.body);
      expect(deleted.body.message).toBe(String(payload.id));

      await pollUntil(async () => {
        const { status, body } = await storeApi.getOrderById(payload.id);
        expect(status).toBe(404);
        // Error path returns the ApiResponse envelope, not an Order.
        expectApiResponseShape(body as unknown as ApiResponse);
      });
    }
  );

  test(
    'GET /store/order/{id} for a non-existent order returns 404',
    { tag: ['@regression', '@store', '@negative'] },
    async ({ storeApi }) => {
      const { status, body } = await storeApi.getOrderById(uniqueId());

      expect(status).toBe(404);
      // Error path returns the ApiResponse envelope, not an Order.
      const envelope = body as unknown as ApiResponse;
      expectApiResponseShape(envelope);
      expect(envelope.message).toContain('not found');
    }
  );

  test(
    'POST /store/order with a malformed payload is rejected',
    { tag: ['@regression', '@store', '@negative'] },
    async ({ storeApi }) => {
      // Spec deviation, verified live 2026-12-20: a payload with
      // non-integer id/petId/quantity returns 500 ("something bad
      // happened") instead of a documented 400. Pin the actual
      // contract so a behaviour change is caught and reviewed.
      // Deliberately malformed payload: the cast through unknown is
      // the documented negative-path escape hatch,
      // so the live rejection behaviour stays pinned.
      const malformed = {
        id: 'not-an-integer',
        petId: 'not-an-integer',
        quantity: 'two',
      } as unknown as Order;
      const { status, body } = await storeApi.createOrder(malformed);

      expect(status).toBe(500);
      // Error path returns the ApiResponse envelope, not an Order.
      expectApiResponseShape(body as unknown as ApiResponse);
    }
  );
});
