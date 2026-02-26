import { BasePage } from './BasePage.js';

/**
 * OrderConfirmationPage – /checkout/completed
 */
export class OrderConfirmationPage extends BasePage {
  constructor(page) {
    super(page, 'OrderConfirmationPage');
    this.successTitle  = '.order-completed .title';
    this.orderNumber   = '.order-completed .details strong';
  }

  async isOrderSuccessful() {
    try {
      await this.waitForVisible(this.successTitle, 15_000);
      return true;
    } catch {
      return false;
    }
  }

  async getSuccessMessage() {
    await this.waitForVisible(this.successTitle, 15_000);
    const text = await this.getText(this.successTitle);
    this.logger.info(`Order success message: "${text.trim()}"`);
    return text.trim();
  }

  async getOrderNumber() {
    try {
      await this.waitForVisible(this.orderNumber, 5_000);
      return (await this.getText(this.orderNumber)).trim();
    } catch {
      return '';
    }
  }

  isOnConfirmationPage() {
    return this.currentUrl().includes('/checkout/completed');
  }
}
