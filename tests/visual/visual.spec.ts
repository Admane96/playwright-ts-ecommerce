import { test, expect } from '../../src/fixtures';

/**
 * Visual regression tests.
 * Baseline images live next to this file (visual.spec.ts-snapshots/).
 * They are generated on Linux by the "Update visual baselines" GitHub Action,
 * so they always match the CI environment.
 *
 * Only stable areas are compared; moving parts (carousel, ads) are masked.
 */
test.describe('Visual regression', () => {
  test('TC-201 login and signup forms look as expected', { tag: '@visual' }, async ({ loginPage, page }) => {
    await loginPage.goto();
    await expect(page.locator('#form .container')).toHaveScreenshot('login-signup-forms.png');
  });

  test('TC-202 header navigation looks as expected', { tag: '@visual' }, async ({ homePage }) => {
    await homePage.goto();
    await expect(homePage.header).toHaveScreenshot('header.png');
  });

  test('TC-203 product detail card looks as expected', { tag: '@visual' }, async ({ productDetailsPage, page }) => {
    await productDetailsPage.goto(1);
    await expect(page.locator('.product-details')).toHaveScreenshot('product-details.png', {
      mask: [page.locator('.view-product img')],
    });
  });
});
