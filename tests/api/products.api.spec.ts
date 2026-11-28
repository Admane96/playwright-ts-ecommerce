import { test, expect } from '../../src/fixtures';

test.describe('API - Products & brands', () => {
  test('TC-101 GET /api/productsList returns a well-formed product list', { tag: ['@api', '@smoke'] }, async ({ api }) => {
    const res = await api.getProducts();

    expect(res.httpStatus).toBe(200);
    expect(res.responseCode).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);

    // Contract check on every item: required fields and types.
    for (const product of res.body.products) {
      expect(product).toEqual(
        expect.objectContaining({
          id: expect.any(Number),
          name: expect.any(String),
          price: expect.stringMatching(/^Rs\. \d+$/),
          brand: expect.any(String),
          category: expect.objectContaining({ category: expect.any(String) }),
        }),
      );
    }

    // Product ids must be unique.
    const ids = res.body.products.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  test('TC-102 POST /api/productsList is not allowed', { tag: '@api' }, async ({ api }) => {
    const res = await api.postToProductsList();
    expect(res.responseCode).toBe(405);
    expect(res.body.message).toBe('This request method is not supported.');
  });

  test('TC-103 GET /api/brandsList returns brands', { tag: '@api' }, async ({ api }) => {
    const res = await api.getBrands();
    expect(res.responseCode).toBe(200);
    expect(res.body.brands.length).toBeGreaterThan(0);
    expect(res.body.brands[0]).toEqual({ id: expect.any(Number), brand: expect.any(String) });
  });

  test('TC-104 POST /api/searchProduct returns only matching products', { tag: '@api' }, async ({ api }) => {
    const res = await api.searchProduct('top');
    expect(res.responseCode).toBe(200);
    expect(res.body.products.length).toBeGreaterThan(0);
    for (const product of res.body.products) {
      const haystack = `${product.name} ${product.category.category}`.toLowerCase();
      expect(haystack).toContain('top');
    }
  });

  test('TC-105 POST /api/searchProduct without parameter returns a 400', { tag: '@api' }, async ({ api }) => {
    const res = await api.searchProduct();
    expect(res.responseCode).toBe(400);
    expect(res.body.message).toContain('search_product parameter is missing');
  });
});
