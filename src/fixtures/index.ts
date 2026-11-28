import { test as base, expect } from '@playwright/test';
import * as allure from 'allure-js-commons';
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
import { AutomationExerciseApi, EnvironmentUnavailableError } from '../api/AutomationExerciseApi';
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

/**
 * Business labels for the Allure report ("Behaviors" view): Epic > Feature > Story.
 * They are derived from the folder structure, so every new test file is labelled automatically.
 */
const FEATURES: Record<string, { epic: string; feature: string }> = {
  'e2e/auth': { epic: 'Web shop (UI)', feature: 'Authentication' },
  'e2e/products': { epic: 'Web shop (UI)', feature: 'Product catalogue' },
  'e2e/cart': { epic: 'Web shop (UI)', feature: 'Shopping cart' },
  'e2e/checkout': { epic: 'Web shop (UI)', feature: 'Checkout' },
  'e2e/contact': { epic: 'Web shop (UI)', feature: 'Contact & newsletter' },
  'api/products': { epic: 'REST API', feature: 'Products & brands' },
  'api/users': { epic: 'REST API', feature: 'User accounts' },
  visual: { epic: 'Quality checks', feature: 'Visual regression' },
  a11y: { epic: 'Quality checks', feature: 'Accessibility' },
};

function labelsFor(file: string): { epic: string; feature: string } {
  const path = file.replace(/\\/g, '/');
  const key = Object.keys(FEATURES).find((k) => path.includes(`/tests/${k}`));
  return key ? FEATURES[key] : { epic: 'Other', feature: 'Other' };
}

type AutoFixtures = {
  /** Runs automatically for every test: adds the business labels to the report. */
  allureLabels: void;
  /** Runs automatically for every test: skips it with a clear reason if the environment is blocked. */
  environmentGuard: void;
};

type WorkerFixtures = {
  /** Checked once per worker: is the site reachable from this CI machine? */
  environmentStatus: { available: boolean; reason: string };
};

type TestFixtures = Pages & AutoFixtures & {
  api: AutomationExerciseApi;
  /** A unique user created through the API before the test and deleted after it. */
  registeredUser: User;
  /** Same as registeredUser, but the browser is already logged in. */
  loggedInUser: User;
};

export const test = base.extend<TestFixtures, WorkerFixtures>({
  allureLabels: [
    async ({}, use, testInfo) => {
      const { epic, feature } = labelsFor(testInfo.file);
      await allure.epic(epic);
      await allure.feature(feature);
      // Story = the describe block title, e.g. "Login & logout".
      const story = testInfo.titlePath.length > 2 ? testInfo.titlePath[1] : feature;
      await allure.story(story);
      await use();
    },
    { auto: true },
  ],

  context: async ({ context }, use) => {
    await context.route(BLOCKED_HOSTS, (route) => route.abort());
    await use(context);
  },

  /**
   * Environment health check, done once per worker before any test.
   * The public demo site sometimes blocks the IP address of a CI machine with a bot-protection page.
   * In that case every test of this worker is SKIPPED with the reason written in the report,
   * instead of being reported as a product defect. A real API error still fails the tests normally.
   */
  environmentStatus: [
    async ({ playwright }, use, workerInfo) => {
      const baseURL = workerInfo.project.use.baseURL ?? 'https://automationexercise.com';
      const context = await playwright.request.newContext({ baseURL });
      let status = { available: true, reason: '' };
      try {
        await new AutomationExerciseApi(context).getProducts();
      } catch (error) {
        if (error instanceof EnvironmentUnavailableError) {
          status = { available: false, reason: error.message };
        }
      } finally {
        await context.dispose();
      }
      await use(status);
    },
    { scope: 'worker' },
  ],

  environmentGuard: [
    async ({ environmentStatus }, use, testInfo) => {
      testInfo.skip(!environmentStatus.available, environmentStatus.reason);
      await use();
    },
    { auto: true },
  ],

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

  registeredUser: async ({ api }, use, testInfo) => {
    const user = buildUser();
    try {
      const created = await api.createAccount(user);
      expect(created.responseCode, `Test data setup failed: ${created.body.message}`).toBe(201);
    } catch (error) {
      // The environment got blocked during the run: skip with the reason, do not report a defect.
      if (error instanceof EnvironmentUnavailableError) testInfo.skip(true, error.message);
      throw error;
    }

    await use(user);

    // Teardown runs even if the test fails: no leftover accounts on the shared environment.
    try {
      await api.deleteAccount(user.email, user.password);
    } catch (error) {
      if (!(error instanceof EnvironmentUnavailableError)) throw error;
    }
  },

  loggedInUser: async ({ registeredUser, loginPage }, use) => {
    await loginPage.goto();
    await loginPage.login(registeredUser.email, registeredUser.password);
    await expect(loginPage.loggedInAs).toContainText(registeredUser.name);
    await use(registeredUser);
  },
});

export { expect };
