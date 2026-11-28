import { type Locator, type Page } from '@playwright/test';
import { BasePage } from './BasePage';

export interface ContactMessage {
  name: string;
  email: string;
  subject: string;
  message: string;
  attachmentPath?: string;
}

export class ContactPage extends BasePage {
  readonly heading: Locator;
  readonly submitButton: Locator;
  readonly successMessage: Locator;

  constructor(page: Page) {
    super(page);
    this.heading = page.getByRole('heading', { name: 'Get In Touch' });
    this.submitButton = page.getByTestId('submit-button');
    this.successMessage = page.locator('#contact-page .status.alert-success');
  }

  async goto(): Promise<void> {
    await this.page.goto('/contact_us');
  }

  async send(msg: ContactMessage): Promise<void> {
    await this.page.getByTestId('name').fill(msg.name);
    await this.page.getByTestId('email').fill(msg.email);
    await this.page.getByTestId('subject').fill(msg.subject);
    await this.page.getByTestId('message').fill(msg.message);
    if (msg.attachmentPath) {
      await this.page.locator('input[name="upload_file"]').setInputFiles(msg.attachmentPath);
    }
    // The site asks for confirmation with a native browser dialog: accept it.
    this.page.once('dialog', (dialog) => dialog.accept());
    await this.submitButton.click();
  }
}
