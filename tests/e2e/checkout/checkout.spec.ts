import { readFile } from 'node:fs/promises';
import { test, expect } from '../../../src/fixtures';
import { parsePrice } from '../../../src/utils/price';

test.describe('Checkout', () => {
  test('TC-015 a logged-in user places an order and downloads the invoice', { tag: ['@smoke', '@regression'] }, async ({
    loggedInUser,
    productsPage,
    cartPage,
    checkoutPage,
    paymentPage,
  }) => {
    let expectedTotal = 0;

    await test.step('Add two products to the cart', async () => {
      await productsPage.goto();
      await productsPage.addToCart(1);
      await productsPage.addToCart(3);
      await cartPage.goto();
      const lines = await cartPage.readLines();
      expectedTotal = lines.reduce((sum, l) => sum + l.total, 0);
    });

    await test.step('Checkout shows the user address and the right total', async () => {
      await cartPage.proceedToCheckoutButton.click();
      const fullName = `${loggedInUser.firstName} ${loggedInUser.lastName}`;
      for (const address of [checkoutPage.deliveryAddress, checkoutPage.billingAddress]) {
        await expect(address).toContainText(fullName);
        await expect(address).toContainText(loggedInUser.address1);
        await expect(address).toContainText(loggedInUser.city);
        await expect(address).toContainText(loggedInUser.country);
      }
      expect(parsePrice(await checkoutPage.orderTotal.innerText())).toBe(expectedTotal);
    });

    await test.step('Pay with a test card', async () => {
      await checkoutPage.placeOrder('Automated order - please ignore.');
      await paymentPage.pay();
      await expect(paymentPage.orderPlaced).toHaveText('Order Placed!');
    });

    await test.step('The invoice is downloaded and mentions the total amount', async () => {
      const download = await paymentPage.downloadInvoice();
      const path = test.info().outputPath('invoice.txt');
      await download.saveAs(path);
      const invoice = await readFile(path, 'utf-8');

      expect(invoice).toContain(loggedInUser.firstName);
      expect(invoice).toContain(String(expectedTotal));
      await test.info().attach('invoice', { path, contentType: 'text/plain' });
    });
  });
});
