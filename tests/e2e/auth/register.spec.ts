import { test, expect } from '../../../src/fixtures';
import { buildUser } from '../../../src/data/user.factory';

test.describe('User registration', () => {
  test('TC-001 a new visitor can register, is logged in, and can delete the account', { tag: ['@smoke', '@regression'] }, async ({ loginPage, signupPage, api }) => {
    const user = buildUser();

    await test.step('Start signup with a name and a new email', async () => {
      await loginPage.goto();
      await expect(loginPage.signupForm).toContainText('New User Signup!');
      await loginPage.startSignup(user.name, user.email);
      await expect(signupPage.heading).toBeVisible();
    });

    await test.step('Fill account information and submit', async () => {
      await signupPage.fillAccountInformation(user);
      await signupPage.submit();
      await expect(signupPage.accountCreated).toHaveText('Account Created!');
    });

    await test.step('User is logged in with the right name', async () => {
      await signupPage.continueButton.click();
      await expect(signupPage.loggedInAs).toContainText(user.name);
    });

    await test.step('Back-end really stored the user (checked through the API)', async () => {
      const details = await api.getUserByEmail(user.email);
      expect(details.responseCode).toBe(200);
      expect(details.body.user).toMatchObject({
        email: user.email,
        first_name: user.firstName,
        last_name: user.lastName,
        city: user.city,
      });
    });

    await test.step('Delete the account', async () => {
      await signupPage.deleteAccountLink.click();
      await expect(signupPage.accountDeleted).toHaveText('Account Deleted!');
    });
  });

  test('TC-002 signup is refused with an email that already exists', { tag: '@regression' }, async ({ loginPage, registeredUser }) => {
    await loginPage.goto();
    await loginPage.startSignup('Another Name', registeredUser.email);
    await expect(loginPage.signupError).toBeVisible();
  });

  test('TC-003 signup form requires name and email', { tag: '@regression' }, async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.signupButton.click();

    // HTML5 validation blocks the submit: we stay on /login and the field reports it is invalid.
    await expect(page).toHaveURL(/\/login$/);
    const isValid = await loginPage.signupName.evaluate((el: HTMLInputElement) => el.checkValidity());
    expect(isValid).toBe(false);
  });
});
