import { BasePage } from './BasePage.js';

/**
 * CartPage – /cart
 */
export class CartPage extends BasePage {
  constructor(page) {
    super(page, 'CartPage');
    this.cartItemRows     = '.cart tbody tr.cart-item-row';
    this.productNameLinks = '.cart .product a';
    this.emptyCartMsg     = '.no-data';
    this.termsCheckbox    = '#termsofservice';
    this.checkoutBtn      = '#checkout';
  }

  async navigate(baseUrl) {
    this.logger.step('Navigate to Cart');
    await this.goto(`${baseUrl}/cart`);
    await this.waitForNavigation();
  }

  async getItemCount() {
    return this.page.locator(this.cartItemRows).count();
  }

  async getProductNames() {
    const count = await this.page.locator(this.productNameLinks).count();
    const names = [];
    for (let i = 0; i < count; i++) {
      const text = await this.page.locator(this.productNameLinks).nth(i).textContent();
      names.push((text ?? '').trim());
    }
    this.logger.info(`Cart items: ${names.join(', ')}`);
    return names;
  }

  async isEmpty() { return this.isVisible(this.emptyCartMsg); }

  async containsProduct(productName) {
    const names = await this.getProductNames();
    return names.some(n => n.toLowerCase().includes(productName.toLowerCase()));
  }

  async proceedToCheckout() {
    this.logger.step('Proceed to Checkout');
    const termsVisible = await this.isVisible(this.termsCheckbox);
    if (termsVisible) {
      this.logger.info('Accepting Terms of Service');
      await this.page.locator(this.termsCheckbox).check();
    }
    await this.waitForVisible(this.checkoutBtn);
    await this.click(this.checkoutBtn);
    await this.waitForNavigation();
  }
}
