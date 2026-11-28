import { test, expect } from '../../../src/fixtures';

test.describe('Shopping cart', () => {
  test('TC-011 adding two products computes the right line totals', { tag: ['@smoke', '@regression'] }, async ({ productsPage, cartPage }) => {
    await productsPage.goto();
    await productsPage.addToCart(1);
    await productsPage.addToCart(2);

    await cartPage.goto();
    const lines = await cartPage.readLines();

    expect(lines.map((l) => l.productId)).toEqual([1, 2]);
    for (const line of lines) {
      expect(line.quantity).toBe(1);
      expect(line.total).toBe(line.unitPrice * line.quantity);
    }
  });

  test('TC-012 the quantity chosen on the product page is kept in the cart', { tag: '@regression' }, async ({ productDetailsPage, cartPage }) => {
    await productDetailsPage.goto(1);
    await productDetailsPage.addToCartWithQuantity(4);
    await productDetailsPage.viewCartLink.click();

    const [line] = await cartPage.readLines();
    expect(line.quantity).toBe(4);
    expect(line.total).toBe(line.unitPrice * 4);
  });

  test('TC-013 a product can be removed until the cart is empty', { tag: '@regression' }, async ({ productsPage, cartPage }) => {
    await productsPage.goto();
    await productsPage.addToCart(1);

    await cartPage.goto();
    await expect(cartPage.rows).toHaveCount(1);
    await cartPage.removeProduct(1);

    await expect(cartPage.rows).toHaveCount(0);
    await expect(cartPage.emptyCartMessage).toContainText('Cart is empty!');
  });

  test('TC-014 a guest is asked to log in before checkout', { tag: '@regression' }, async ({ productsPage, cartPage }) => {
    await productsPage.goto();
    await productsPage.addToCart(1);

    await cartPage.goto();
    await cartPage.proceedToCheckoutButton.click();
    await expect(cartPage.checkoutModal).toContainText('Register / Login account to proceed on checkout.');
  });
});
