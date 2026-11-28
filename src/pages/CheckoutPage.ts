import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class CheckoutPage extends BasePage {
  readonly deliveryAddress: Locator;
  readonly billingAddress: Locator;
  readonly orderTotal: Locator;
  readonly comment: Locator;
  readonly placeOrderButton: Locator;

  constructor(page: Page) {
    super(page);
    this.deliveryAddress = page.locator('#address_delivery');
    this.billingAddress = page.locator('#address_invoice');
    this.orderTotal = page.locator('#cart_info tr', { hasText: 'Total Amount' }).locator('.cart_total_price');
    this.comment = page.locator('textarea[name="message"]');
    this.placeOrderButton = page.getByRole('link', { name: 'Place Order' });
  }

  async placeOrder(comment: string): Promise<void> {
    await this.comment.fill(comment);
    await this.placeOrderButton.click();
  }
}
