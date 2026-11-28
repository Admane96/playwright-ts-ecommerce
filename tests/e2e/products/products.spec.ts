import { test, expect } from '../../../src/fixtures';

test.describe('Product catalogue', () => {
  test('TC-006 the products page lists all products', { tag: '@smoke' }, async ({ productsPage, page }) => {
    await productsPage.goto();
    await expect(page).toHaveTitle(/All Products/);
    await expect(productsPage.title).toHaveText(/All Products/i);
    await expect(productsPage.productCards.first()).toBeVisible();
    expect(await productsPage.productCards.count()).toBeGreaterThan(10);
  });

  test('TC-007 search returns only matching products, consistent with the API', { tag: '@regression' }, async ({ productsPage, api }) => {
    const term = 'jeans';

    await productsPage.goto();
    await productsPage.search(term);
    await expect(productsPage.title).toHaveText(/Searched Products/i);

    const uiNames = await productsPage.productNames.allInnerTexts();
    expect(uiNames.length).toBeGreaterThan(0);
    for (const name of uiNames) {
      expect(name.toLowerCase()).toContain(term);
    }

    // Cross-layer check: UI and back-end must return the same number of results.
    const apiResult = await api.searchProduct(term);
    expect(uiNames).toHaveLength(apiResult.body.products.length);
  });

  test('TC-008 search with no match shows an empty list', { tag: '@regression' }, async ({ productsPage }) => {
    await productsPage.goto();
    await productsPage.search('zzz-no-such-product-zzz');
    await expect(productsPage.title).toHaveText(/Searched Products/i);
    await expect(productsPage.productCards).toHaveCount(0);
  });

  test('TC-009 a category filter shows the matching category title', { tag: '@regression' }, async ({ productsPage }) => {
    await productsPage.goto();
    await productsPage.openCategory('Women', 'Dress');
    await expect(productsPage.title).toHaveText(/Women - Dress Products/i);
    await expect(productsPage.productCards.first()).toBeVisible();
  });

  test('TC-010 the product detail page shows all product information', { tag: '@regression' }, async ({ productsPage, productDetailsPage, page }) => {
    await productsPage.goto();
    await productsPage.openProductDetails(1);

    await expect(page).toHaveURL(/\/product_details\/1$/);
    await expect(productDetailsPage.name).not.toBeEmpty();
    await expect(productDetailsPage.price).toHaveText(/Rs\. \d+/);
    for (const label of ['Category', 'Availability', 'Condition', 'Brand'] as const) {
      await expect(productDetailsPage.detail(label)).toBeVisible();
    }
  });
});
