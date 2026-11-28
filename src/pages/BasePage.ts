import { type Locator, type Page } from '@playwright/test';

/**
 * Shared behaviour for every page object: the header navigation,
 * which is the same on all pages of the site.
 */
export abstract class BasePage {
  readonly header: Locator;
  readonly loggedInAs: Locator;
  readonly logoutLink: Locator;
  readonly deleteAccountLink: Locator;
  readonly cartLink: Locator;
  readonly productsLink: Locator;
  readonly contactLink: Locator;
  readonly signupLoginLink: Locator;

  constructor(protected readonly page: Page) {
    this.header = page.locator('#header');
    this.loggedInAs = this.header.getByText(/Logged in as/);
    this.logoutLink = this.header.locator('a[href="/logout"]');
    this.deleteAccountLink = this.header.locator('a[href="/delete_account"]');
    this.cartLink = this.header.locator('a[href="/view_cart"]');
    this.productsLink = this.header.locator('a[href="/products"]');
    this.contactLink = this.header.locator('a[href="/contact_us"]');
    this.signupLoginLink = this.header.locator('a[href="/login"]');
  }

  async logout(): Promise<void> {
    await this.logoutLink.click();
  }
}
