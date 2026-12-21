import { test, expect } from '../src/fixtures/apiFixtures';
import { makePet, makePetImage, uniqueId } from '../src/data/factories';
import { expectApiResponseShape, expectPetShape, expectResponseTimeUnder, pollUntil } from '../src/utils/assertions';
import type { Pet } from '../src/types';

test.describe('Pet endpoints', () => {
  test(
    'POST /pet creates a pet and returns the full contract',
    { tag: ['@smoke', '@regression', '@pet'] },
    async ({ petApi, cleanup }) => {
      const payload = makePet();
      cleanup.trackPet(payload.id);

      const { status, body } = await petApi.createPet(payload);

      expect(status).toBe(200);
      expectPetShape(body);
      expect(body.id).toBe(payload.id);
      expect(body.name).toBe(payload.name);
      expect(body.status).toBe('available');
      expect(body.category?.name).toBe(payload.category?.name);
    }
  );

  test(
    'GET /pet/{id} with api_key returns the created pet',
    { tag: ['@smoke', '@regression', '@pet', '@auth'] },
    async ({ petApi, cleanup }) => {
      const payload = makePet();
      cleanup.trackPet(payload.id);
      const created = await petApi.createPet(payload);
      expect(created.status).toBe(200);

      // Explicit api_key header: getPetById carries api_key security.
      const { status, body } = await pollUntil(async () => {
        const result = await petApi.getPetById(payload.id, { apiKey: 'required' });
        expect(result.status).toBe(200);
        return result;
      });

      expect(status).toBe(200);
      expectPetShape(body);
      expect(body.id).toBe(payload.id);
      expect(body.name).toBe(payload.name);
    }
  );

  test(
    'PUT /pet updates name and status, verified by GET',
    { tag: ['@regression', '@pet'] },
    async ({ petApi, cleanup }) => {
      const payload = makePet();
      cleanup.trackPet(payload.id);
      expect((await petApi.createPet(payload)).status).toBe(200);

      const updatedPayload: Pet = {
        ...payload,
        name: `${payload.name}-updated`,
        status: 'pending',
      };
      const updated = await petApi.updatePet(updatedPayload);
      expect(updated.status).toBe(200);
      expect(updated.body.name).toBe(updatedPayload.name);
      expect(updated.body.status).toBe('pending');

      await pollUntil(async () => {
        const { status, body } = await petApi.getPetById(payload.id);
        expect(status).toBe(200);
        expect(body.name).toBe(updatedPayload.name);
        expect(body.status).toBe('pending');
      });
    }
  );

  test(
    'GET /pet/findByStatus returns only pets with the requested status',
    { tag: ['@smoke', '@regression', '@pet'] },
    async ({ petApi, cleanup }) => {
      const payload = makePet({ status: 'available' });
      cleanup.trackPet(payload.id);
      expect((await petApi.createPet(payload)).status).toBe(200);

      const { status, body } = await petApi.findPetsByStatus('available');

      expect(status).toBe(200);
      expect(Array.isArray(body)).toBe(true);
      expect(body.length).toBeGreaterThan(0);
      for (const pet of body) {
        expect(pet.status).toBe('available');
      }
    }
  );

  test(
    'GET /pet/findByStatus responds within generous latency budget',
    { tag: ['@regression', '@pet'] },
    async ({ petApi }) => {
      const result = await petApi.findPetsByStatus('available');
      expect(result.status).toBe(200);
      expectResponseTimeUnder(result, 10_000);
    }
  );

  test(
    'GET /pet/{id} for a non-existent pet returns 404',
    { tag: ['@regression', '@pet', '@negative'] },
    async ({ petApi }) => {
      const { status } = await petApi.getPetById(uniqueId());
      expect(status).toBe(404);
    }
  );

  test(
    'POST /pet/{id} form update changes name and status, verified by GET',
    { tag: ['@regression', '@pet'] },
    async ({ petApi, cleanup }) => {
      const payload = makePet();
      cleanup.trackPet(payload.id);
      expect((await petApi.createPet(payload)).status).toBe(200);

      const newName = `${payload.name}-form`;
      const updated = await petApi.updatePetWithForm(payload.id, {
        name: newName,
        status: 'sold',
      });
      expect(updated.status).toBe(200);

      await pollUntil(async () => {
        const { status, body } = await petApi.getPetById(payload.id);
        expect(status).toBe(200);
        expect(body.name).toBe(newName);
        expect(body.status).toBe('sold');
      });
    }
  );

  test(
    'DELETE /pet/{id} with api_key removes the pet (authorization filter)',
    { tag: ['@smoke', '@regression', '@pet', '@auth'] },
    async ({ petApi, cleanup }) => {
      const payload = makePet();
      cleanup.trackPet(payload.id);
      expect((await petApi.createPet(payload)).status).toBe(200);

      // deletePet defaults to requiring the configured api_key
      // (PETSTORE_API_KEY; `special-key` on the public demo).
      const deleted = await petApi.deletePet(payload.id);
      expect(deleted.status).toBe(200);
      expectApiResponseShape(deleted.body);

      await pollUntil(async () => {
        const { status } = await petApi.getPetById(payload.id);
        expect(status).toBe(404);
      });
    }
  );

  test(
    'GET /pet/findByStatus with an unknown status returns an empty list',
    { tag: ['@regression', '@pet', '@negative'] },
    async ({ petApi }) => {
      // Spec deviation, verified live 2026-12-20: the spec documents
      // 400 for an invalid status value, but the public instance
      // returns 200 with an empty array. Pin the actual contract so a
      // behaviour change is caught and reviewed, not silently absorbed.
      const { status, body } = await petApi.findPetsByStatus('not-a-real-status');
      expect(status).toBe(200);
      expect(body).toEqual([]);
    }
  );

  test(
    'POST /pet/{id}/uploadImage uploads an image and echoes metadata',
    { tag: ['@smoke', '@regression', '@pet'] },
    async ({ petApi, cleanup }) => {
      const payload = makePet();
      cleanup.trackPet(payload.id);
      expect((await petApi.createPet(payload)).status).toBe(200);

      const image = makePetImage();
      const { status, body } = await petApi.uploadPetImage(payload.id, image);

      // Verified live 2026-12-20: 200 ApiResponse envelope, message is
      // "additionalMetadata: <value>\nUploaded <file name>, <n> bytes".
      // The upload does not change the pet's photoUrls on the demo.
      expect(status).toBe(200);
      expectApiResponseShape(body);
      expect(body.code).toBe(200);
      expect(body.message).toBe(
        `additionalMetadata: ${image.additionalMetadata}\n` +
          `Uploaded ${image.file.name}, ${image.file.buffer.length} bytes`
      );
    }
  );

  test(
    'POST /pet/{id}/uploadImage with a non-integer pet ID returns 404',
    { tag: ['@regression', '@pet', '@negative'] },
    async ({ petApi }) => {
      // The demo does not validate pet existence or file presence on
      // upload (both return 200, verified live 2026-12-20); a
      // non-integer ID is the deterministic rejection path.
      const { status, body } = await petApi.uploadPetImage('not-a-number', makePetImage());
      expect(status).toBe(404);
      expectApiResponseShape(body);
      expect(body.message).toContain('not-a-number');
    }
  );
});
