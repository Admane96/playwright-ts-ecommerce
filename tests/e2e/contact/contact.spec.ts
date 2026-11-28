import path from 'node:path';
import { test, expect } from '../../../src/fixtures';

test.describe('Contact & newsletter', () => {
  test('TC-016 the contact form is sent with an attachment', { tag: '@regression' }, async ({ contactPage }) => {
    await contactPage.goto();
    await expect(contactPage.heading).toBeVisible();

    await contactPage.send({
      name: 'QA Portfolio',
      email: 'qa.portfolio@example.com',
      subject: 'Automated test',
      message: 'This message was sent by an automated Playwright test.',
      attachmentPath: path.join(__dirname, '../../assets/sample-attachment.txt'),
    });

    await expect(contactPage.successMessage).toHaveText('Success! Your details have been submitted successfully.');
  });

  test('TC-017 a visitor can subscribe to the newsletter from the footer', { tag: '@regression' }, async ({ homePage }) => {
    await homePage.goto();
    await homePage.footer.scrollIntoViewIfNeeded();
    await homePage.subscribe(`qa.newsletter.${Date.now()}@example.com`);
    await expect(homePage.subscribeSuccess).toContainText('You have been successfully subscribed!');
  });
});
