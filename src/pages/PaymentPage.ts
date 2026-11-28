import { type Download, type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { TEST_CARD } from '../data/user.factory';

export class PaymentPage extends BasePage {
  readonly payButton: Locator;
  readonly orderPlaced: Locator;
  readonly downloadInvoiceLink: Locator;
  readonly continueButton: Locator;

  constructor(page: Page) {
    super(page);
    this.payButton = page.getByTestId('pay-button');
    this.orderPlaced = page.getByTestId('order-placed');
    this.downloadInvoiceLink = page.getByRole('link', { name: 'Download Invoice' });
    this.continueButton = page.getByTestId('continue-button');
  }

  async pay(card: typeof TEST_CARD = TEST_CARD): Promise<void> {
    await this.page.getByTestId('name-on-card').fill(card.nameOnCard);
    await this.page.getByTestId('card-number').fill(card.number);
    await this.page.getByTestId('cvc').fill(card.cvc);
    await this.page.getByTestId('expiry-month').fill(card.expiryMonth);
    await this.page.getByTestId('expiry-year').fill(card.expiryYear);
    await this.payButton.click();
  }

  async downloadInvoice(): Promise<Download> {
    const downloadPromise = this.page.waitForEvent('download');
    await this.downloadInvoiceLink.click();
    return downloadPromise;
  }
}
