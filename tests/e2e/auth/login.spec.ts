import { test, expect } from '../../../src/fixtures';

test.describe('Login & logout', () => {
  test('TC-004 a registered user can log in and log out', { tag: ['@smoke', '@regression'] }, async ({ loginPage, registeredUser, page }) => {
    await loginPage.goto();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(loginPage.loggedInAs).toContainText(registeredUser.name);

    await loginPage.logout();
    await expect(page).toHaveURL(/\/login$/);
    await expect(loginPage.loggedInAs).toBeHidden();
  });

  // Data-driven test: one scenario, several invalid combinations.
  const invalidCredentials = [
    { case: 'unknown email', email: 'nobody.qa.portfolio@example.com', password: 'whatever123' },
    { case: 'wrong password', email: '__REGISTERED__', password: 'WrongPassword!' },
  ];

  for (const data of invalidCredentials) {
    test(`TC-005 login is refused with ${data.case}`, { tag: '@regression' }, async ({ loginPage, registeredUser }) => {
      const email = data.email === '__REGISTERED__' ? registeredUser.email : data.email;

      await loginPage.goto();
      await loginPage.login(email, data.password);

      await expect(loginPage.loginError).toBeVisible();
      await expect(loginPage.loggedInAs).toBeHidden();
    });
  }
});
