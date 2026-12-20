'use strict';

const { test, expect } = require('../src/fixtures/apiFixtures');
const { makeUser } = require('../src/data/factories');
const { expectApiResponseShape, expectUserShape, pollUntil } = require('../src/utils/assertions');

test.describe('User endpoints', () => {
  test(
    'user lifecycle: create, read, login, delete, then 404',
    { tag: ['@regression', '@user'] },
    async ({ userApi, cleanup }) => {
      const payload = makeUser();
      cleanup.trackUser(payload.username);

      const created = await userApi.createUser(payload);
      expect(created.status).toBe(200);

      const fetched = await pollUntil(async () => {
        const result = await userApi.getUserByUsername(payload.username);
        expect(result.status).toBe(200);
        return result;
      });
      expectUserShape(fetched.body);
      expect(fetched.body.username).toBe(payload.username);
      expect(fetched.body.email).toBe(payload.email);

      const login = await userApi.login(payload.username, payload.password);
      expect(login.status).toBe(200);
      expectApiResponseShape(login.body);
      expect(String(login.body.message)).toContain('logged in user session');

      const deleted = await userApi.deleteUser(payload.username);
      expect(deleted.status).toBe(200);

      await pollUntil(async () => {
        const { status } = await userApi.getUserByUsername(payload.username);
        expect(status).toBe(404);
      });
    }
  );
});
