import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';
import { parsePrice } from '../utils/price';

export interface CartLine {
  productId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  total: number;
}

export class CartPage extends BasePage {
  readonly rows: Locator;
  readonly emptyCartMessage: Locator;
  readonly proceedToCheckoutButton: Locator;
  readonly checkoutModal: Locator;

  constructor(page: Page) {
    super(page);
    this.rows = page.locator('#cart_info_table tbody tr[id^="product-"]');
    this.emptyCartMessage = page.locator('#empty_cart');
    this.proceedToCheckoutButton = page.getByText('Proceed To Checkout');
    this.checkoutModal = page.locator('#checkoutModal');
  }

  async goto(): Promise<void> {
    await this.page.goto('/view_cart');
  }

  row(productId: number): Locator {
    return this.page.locator(`#product-${productId}`);
  }

  async removeProduct(productId: number): Promise<void> {
    await this.page.locator(`.cart_quantity_delete[data-product-id="${productId}"]`).click();
    await this.row(productId).waitFor({ state: 'detached' });
  }

  /** Reads the whole cart table into plain objects, so tests can assert on data, not on HTML. */
  async readLines(): Promise<CartLine[]> {
    const lines: CartLine[] = [];
    for (const row of await this.rows.all()) {
      const id = (await row.getAttribute('id'))?.replace('product-', '') ?? '0';
      lines.push({
        productId: Number(id),
        name: (await row.locator('.cart_description h4').innerText()).trim(),
        unitPrice: parsePrice(await row.locator('.cart_price').innerText()),
        quantity: Number((await row.locator('.cart_quantity button').innerText()).trim()),
        total: parsePrice(await row.locator('.cart_total_price').innerText()),
      });
    }
    return lines;
  }
}
