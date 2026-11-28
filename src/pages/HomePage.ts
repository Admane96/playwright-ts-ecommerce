import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class HomePage extends BasePage {
  readonly logo: Locator;
  readonly featuredItems: Locator;
  readonly footer: Locator;
  readonly subscriptionEmail: Locator;
  readonly subscribeButton: Locator;
  readonly subscribeSuccess: Locator;

  constructor(page: Page) {
    super(page);
    this.logo = page.locator('.logo img');
    this.featuredItems = page.locator('.features_items');
    this.footer = page.locator('#footer');
    this.subscriptionEmail = page.locator('#susbscribe_email'); // (sic) id spelled this way on the site
    this.subscribeButton = page.locator('#subscribe');
    this.subscribeSuccess = page.locator('#success-subscribe');
  }

  async goto(): Promise<void> {
    await this.page.goto('/');
  }

  async subscribe(email: string): Promise<void> {
    await this.subscriptionEmail.fill(email);
    await this.subscribeButton.click();
  }
}
