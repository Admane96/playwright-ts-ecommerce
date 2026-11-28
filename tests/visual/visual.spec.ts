import { type Locator, type Page } from '@playwright/test';
import { test, expect } from '../../src/fixtures';

/**
 * Visual regression tests.
 * Baseline images live next to this file (visual.spec.ts-snapshots/).
 * They are generated on Linux by the "Update baselines" GitHub Action,
 * so they always match the CI environment.
 *
 * Only stable areas are compared; moving parts (images, ads) are masked.
 */

/** Waits until the component is visible and web fonts are loaded, so the screenshot is stable. */
async function waitForStableComponent(page: Page, component: Locator): Promise<void> {
  await expect(component).toBeVisible({ timeout: 30_000 });
  await page.evaluate(() => document.fonts.ready);
  await component.scrollIntoViewIfNeeded();
}

const SCREENSHOT_TIMEOUT = 30_000;

test.describe('Visual regression', () => {
  test('TC-201 login and signup forms look as expected', { tag: '@visual' }, async ({ loginPage, page }) => {
    await loginPage.goto();
    const forms = page.locator('#form .container');
    await waitForStableComponent(page, forms);
    await expect(forms).toHaveScreenshot('login-signup-forms.png', { timeout: SCREENSHOT_TIMEOUT });
  });

  test('TC-202 header navigation looks as expected', { tag: '@visual' }, async ({ homePage, page }) => {
    await homePage.goto();
    await waitForStableComponent(page, homePage.header);
    await expect(homePage.header).toHaveScreenshot('header.png', { timeout: SCREENSHOT_TIMEOUT });
  });

  test('TC-203 product information card looks as expected', { tag: '@visual' }, async ({ productDetailsPage, page }) => {
    await productDetailsPage.goto(1);
    await waitForStableComponent(page, productDetailsPage.info);
    await expect(productDetailsPage.info).toHaveScreenshot('product-information.png', { timeout: SCREENSHOT_TIMEOUT });
  });
});
