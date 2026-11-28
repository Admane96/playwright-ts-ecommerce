import { test as base, expect } from '@playwright/test';
import {
  CartPage,
  CheckoutPage,
  ContactPage,
  HomePage,
  LoginPage,
  PaymentPage,
  ProductDetailsPage,
  ProductsPage,
  SignupPage,
} from '../pages';
import { AutomationExerciseApi } from '../api/AutomationExerciseApi';
import { buildUser, type User } from '../data/user.factory';

/**
 * Third-party ads and cookie-consent pop-ups are not part of the system under test
 * and are the #1 source of flaky UI tests on this site: block them at network level.
 */
const BLOCKED_HOSTS =
  /(googlesyndication|doubleclick|googleadservices|google-analytics|googletagmanager|adservice\.google|fundingchoicesmessages|amazon-adsystem)/;

type Pages = {
  homePage: HomePage;
  loginPage: LoginPage;
  signupPage: SignupPage;
  productsPage: ProductsPage;
  productDetailsPage: ProductDetailsPage;
  cartPage: CartPage;
  checkoutPage: CheckoutPage;
  paymentPage: PaymentPage;
  contactPage: ContactPage;
};

type TestFixtures = Pages & {
  api: AutomationExerciseApi;
  /** A unique user created through the API before the test and deleted after it. */
  registeredUser: User;
  /** Same as registeredUser, but the browser is already logged in. */
  loggedInUser: User;
};

export const test = base.extend<TestFixtures>({
  context: async ({ context }, use) => {
    await context.route(BLOCKED_HOSTS, (route) => route.abort());
    await use(context);
  },

  homePage: async ({ page }, use) => use(new HomePage(page)),
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  signupPage: async ({ page }, use) => use(new SignupPage(page)),
  productsPage: async ({ page }, use) => use(new ProductsPage(page)),
  productDetailsPage: async ({ page }, use) => use(new ProductDetailsPage(page)),
  cartPage: async ({ page }, use) => use(new CartPage(page)),
  checkoutPage: async ({ page }, use) => use(new CheckoutPage(page)),
  paymentPage: async ({ page }, use) => use(new PaymentPage(page)),
  contactPage: async ({ page }, use) => use(new ContactPage(page)),

  api: async ({ request }, use) => use(new AutomationExerciseApi(request)),

  registeredUser: async ({ api }, use) => {
    const user = buildUser();
    const created = await api.createAccount(user);
    expect(created.responseCode, `Test data setup failed: ${created.body.message}`).toBe(201);

    await use(user);

    // Teardown runs even if the test fails: no leftover accounts on the shared environment.
    await api.deleteAccount(user.email, user.password);
  },

  loggedInUser: async ({ registeredUser, loginPage }, use) => {
    await loginPage.goto();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(loginPage.loggedInAs).toContainText(registeredUser.name);
    await use(registeredUser);
  },
});

export { expect };
