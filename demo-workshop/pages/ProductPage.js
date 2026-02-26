import { BasePage } from './BasePage.js';

/**
 * ProductPage – product detail page (simple and configurable products)
 */
export class ProductPage extends BasePage {
  constructor(page) {
    super(page, 'ProductPage');
    this.productName     = '.product-name h1';
    this.productPrice    = '.product-price span';
    this.radioGroups     = '.product-variant-line input[type="radio"]';
    this.dropdownOptions = '.product-variant-line select';
    this.addToCartBtn    = 'input.add-to-cart-button';
    this.notificationBar = '.bar-notification';
    this.notifContent    = '.bar-notification .content';
    this.notifClose      = '.bar-notification .close';
  }

  async configureProductDefaults() {
    this.logger.step('Configure product with default options');
    const radioCount = await this.page.locator(this.radioGroups).count();
    if (radioCount > 0) {
      this.logger.info(`Found ${radioCount} radio button option(s) – selecting firsts`);
      const radios = this.page.locator(this.radioGroups);
      const seenNames = new Set();
      for (let i = 0; i < radioCount; i++) {
        const radio = radios.nth(i);
        const name  = await radio.getAttribute('name');
        if (name && !seenNames.has(name)) {
          await radio.check();
          seenNames.add(name);
          this.logger.debug(`Checked radio: name="${name}"`);
        }
      }
    }
    const dropCount = await this.page.locator(this.dropdownOptions).count();
    if (dropCount > 0) {
      this.logger.info(`Found ${dropCount} dropdown(s) – selecting index 1`);
      for (let i = 0; i < dropCount; i++) {
        const sel = this.page.locator(this.dropdownOptions).nth(i);
        const options = await sel.locator('option').all();
        if (options.length > 1) {
          const val = await options[1].getAttribute('value');
          if (val) await sel.selectOption({ value: val });
        }
      }
    }
  }

  async addToCart() {
    this.logger.step('Add product to cart');
    await this.configureProductDefaults();
    await this.waitForVisible(this.addToCartBtn);
    await this.click(this.addToCartBtn);
    await this.waitForVisible(this.notificationBar, 10_000);
    const msg = await this.getText(this.notifContent);
    this.logger.info(`Notification: "${msg.trim()}"`);
    return msg.trim();
  }

  async closeNotification() {
    if (await this.isVisible(this.notifClose)) await this.click(this.notifClose);
  }

  async getProductName() {
    await this.waitForVisible(this.productName);
    return (await this.getText(this.productName)).trim();
  }

  async getProductPrice() {
    return (await this.getText(this.productPrice)).trim();
  }
}
