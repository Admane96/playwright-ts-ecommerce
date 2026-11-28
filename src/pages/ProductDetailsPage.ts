import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductDetailsPage extends BasePage {
  readonly info: Locator;
  readonly name: Locator;
  readonly price: Locator;
  readonly quantity: Locator;
  readonly addToCartButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.info = page.locator('.product-information');
    this.name = this.info.locator('h2');
    this.price = this.info.locator('span > span').first();
    this.quantity = page.locator('#quantity');
    this.addToCartButton = this.info.getByRole('button', { name: /Add to cart/i });
    this.viewCartLink = page.locator('#cartModal').getByRole('link', { name: 'View Cart' });
  }

  async goto(productId: number): Promise<void> {
    await this.page.goto(`/product_details/${productId}`);
  }

  detail(label: 'Category' | 'Availability' | 'Condition' | 'Brand'): Locator {
    return this.info.locator('p', { hasText: `${label}:` });
  }

  async addToCartWithQuantity(quantity: number): Promise<void> {
    await this.quantity.fill(String(quantity));
    await this.addToCartButton.click();
  }
}
