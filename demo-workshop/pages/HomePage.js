import { BasePage } from './BasePage.js';

/**
 * HomePage – header search bar and cart badge
 */
export class HomePage extends BasePage {
  constructor(page) {
    super(page, 'HomePage');
    this.searchInput  = '#small-searchterms';
    this.searchButton = 'input.search-box-button';
    this.cartLink     = 'a[href="/cart"]';
    this.cartQtyBadge = '#topcartlink .cart-qty';
    this.logoutLink   = 'a[href="/logout"]';
  }

  async navigate(baseUrl) {
    this.logger.step('Navigate to Home page');
    await this.goto(baseUrl);
    await this.waitForNavigation();
  }

  async searchFor(term) {
    this.logger.step(`Search header: "${term}"`);
    await this.waitForVisible(this.searchInput);
    await this.fill(this.searchInput, term);
    await this.click(this.searchButton);
    await this.waitForNavigation();
  }

  async getCartCount() { return this.getText(this.cartQtyBadge); }

  async goToCart() {
    this.logger.step('Navigate to Cart');
    await this.click(this.cartLink);
    await this.waitForNavigation();
  }
}
