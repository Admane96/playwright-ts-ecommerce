import { test, expect } from '../../src/fixtures';
import { buildUser } from '../../src/data/user.factory';

test.describe('API - User account lifecycle', () => {
  test('TC-106 full account lifecycle: create, read, update, verify login, delete', { tag: ['@api', '@smoke'] }, async ({ api }) => {
    const user = buildUser();

    await test.step('Create account', async () => {
      const res = await api.createAccount(user);
      expect(res.responseCode).toBe(201);
      expect(res.body.message).toBe('User created!');
    });

    await test.step('Read the user back by email', async () => {
      const res = await api.getUserByEmail(user.email);
      expect(res.responseCode).toBe(200);
      expect(res.body.user).toMatchObject({ email: user.email, name: user.name, city: user.city });
    });

    await test.step('Update the city', async () => {
      const res = await api.updateAccount({ ...user, city: 'Ottawa' });
      expect(res.responseCode).toBe(200);
      expect(res.body.message).toBe('User updated!');
      const check = await api.getUserByEmail(user.email);
      expect(check.body.user.city).toBe('Ottawa');
    });

    await test.step('Credentials are accepted', async () => {
      const res = await api.verifyLogin(user.email, user.password);
      expect(res.responseCode).toBe(200);
      expect(res.body.message).toBe('User exists!');
    });

    await test.step('Delete account, then login is refused', async () => {
      const res = await api.deleteAccount(user.email, user.password);
      expect(res.responseCode).toBe(200);
      expect(res.body.message).toBe('Account deleted!');

      const after = await api.verifyLogin(user.email, user.password);
      expect(after.responseCode).toBe(404);
    });
  });

  test('TC-107 creating an account with an existing email is refused', { tag: '@api' }, async ({ api, registeredUser }) => {
    const res = await api.createAccount({ ...buildUser(), email: registeredUser.email });
    expect(res.responseCode).toBe(400);
    expect(res.body.message).toBe('Email already exists!');
  });

  const negativeLogins = [
    { case: 'wrong password', email: (u: { email: string }) => u.email, password: 'Wrong-Password-1', code: 404 },
    { case: 'missing password', email: (u: { email: string }) => u.email, password: undefined, code: 400 },
  ];

  for (const data of negativeLogins) {
    test(`TC-108 verifyLogin with ${data.case} returns ${data.code}`, { tag: '@api' }, async ({ api, registeredUser }) => {
      const res = await api.verifyLogin(data.email(registeredUser), data.password);
      expect(res.responseCode).toBe(data.code);
    });
  }

  test('TC-109 the API answers within an acceptable time', { tag: '@api' }, async ({ request }) => {
    const start = Date.now();
    const res = await request.get('/api/productsList');
    const elapsed = Date.now() - start;

    expect(res.ok()).toBeTruthy();
    test.info().annotations.push({ type: 'response time (ms)', description: String(elapsed) });
    expect(elapsed, 'response time budget is 3 s').toBeLessThan(3_000);
  });
});
