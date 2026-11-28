import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export class ProductsPage extends BasePage {
  readonly title: Locator;
  readonly searchInput: Locator;
  readonly searchButton: Locator;
  readonly productCards: Locator;
  readonly productNames: Locator;
  readonly cartModal: Locator;
  readonly continueShoppingButton: Locator;
  readonly viewCartLink: Locator;

  constructor(page: Page) {
    super(page);
    this.title = page.locator('.features_items h2.title');
    this.searchInput = page.locator('#search_product');
    this.searchButton = page.locator('#submit_search');
    this.productCards = page.locator('.features_items .product-image-wrapper');
    this.productNames = this.productCards.locator('.productinfo p');
    this.cartModal = page.locator('#cartModal');
    this.continueShoppingButton = this.cartModal.getByRole('button', { name: 'Continue Shopping' });
    this.viewCartLink = this.cartModal.getByRole('link', { name: 'View Cart' });
  }

  async goto(): Promise<void> {
    await this.page.goto('/products');
  }

  async search(term: string): Promise<void> {
    await this.searchInput.fill(term);
    await this.searchButton.click();
  }

  /** Adds a product from the list and closes the confirmation modal. */
  async addToCart(productId: number): Promise<void> {
    await this.page.locator(`.productinfo a.add-to-cart[data-product-id="${productId}"]`).click();
    await this.cartModal.waitFor({ state: 'visible' });
    await this.continueShoppingButton.click();
    await this.cartModal.waitFor({ state: 'hidden' });
  }

  async openCategory(parent: 'Women' | 'Men' | 'Kids', child: string): Promise<void> {
    await this.page.locator(`a[href="#${parent}"]`).click();
    await this.page.locator(`#${parent}`).getByRole('link', { name: child }).click();
  }

  async openProductDetails(productId: number): Promise<void> {
    await this.page.locator(`a[href="/product_details/${productId}"]`).click();
  }
}
