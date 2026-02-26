import { BasePage } from './BasePage.js';

/**
 * SearchResultsPage – /search page (basic + advanced search)
 */
export class SearchResultsPage extends BasePage {
  constructor(page) {
    super(page, 'SearchResultsPage');
    this.headerSearchInput = '#small-searchterms';
    this.headerSearchBtn   = 'input.search-box-button';
    this.pageSearchInput   = '[name="q"]';
    this.advancedCheckbox  = '#advs';
    this.categorySelect    = '#cid';
    this.searchSubCatCheck = '#isc';
    this.priceFromInput    = '#pf';
    this.priceToInput      = '#pt';
    this.searchPageBtn     = 'input[value="Search"]';
    this.productItems      = '.product-item';
    this.productTitles     = '.product-item .product-title a';
    this.noResultMsg       = 'text=No products were found that matched your criteria.';
    this.firstProductLink  = '.product-item .product-title a';
  }

  async navigate(baseUrl) {
    this.logger.step('Navigate to Search page');
    this.logger.info(`Navigating to: ${baseUrl}/search`);
    await this.page.goto(`${baseUrl}/search`, { waitUntil: 'load' });
  }

  async searchOnPage(term, useAdvanced = false) {
    this.logger.step(`Page search: "${term}" | advanced=${useAdvanced}`);
    await this.waitForVisible(this.pageSearchInput);
    await this.fill(this.pageSearchInput, term);
    if (useAdvanced) {
      await this.page.locator(this.advancedCheckbox).check({ force: true });
    }
    await this.click(this.searchPageBtn);
    await this.waitForNavigation();
  }

  async searchWithCategory(term, categoryLabel, includeSubCat = true) {
    this.logger.step(`Advanced search: "${term}" in category "${categoryLabel}"`);
    await this.waitForVisible(this.pageSearchInput);
    await this.fill(this.pageSearchInput, term);
    await this.page.locator(this.advancedCheckbox).check({ force: true });
    await this.selectByText(this.categorySelect, categoryLabel);
    if (includeSubCat) {
      await this.page.locator(this.searchSubCatCheck).check({ force: true });
    }
    await this.click(this.searchPageBtn);
    await this.waitForNavigation();
  }

  async searchWithPriceRange(term, minPrice, maxPrice) {
    this.logger.step(`Price-range search: "${term}" [$${minPrice}–$${maxPrice}]`);
    await this.waitForVisible(this.pageSearchInput);
    await this.fill(this.pageSearchInput, term);
    await this.page.locator(this.advancedCheckbox).check({ force: true });
    await this.fill(this.priceFromInput, minPrice);
    await this.fill(this.priceToInput, maxPrice);
    await this.click(this.searchPageBtn);
    await this.waitForNavigation();
  }

  async getResultCount() {
    await this.page.waitForLoadState('domcontentloaded');
    return this.page.locator(this.productItems).count();
  }

  async getProductTitles() {
    const count = await this.page.locator(this.productTitles).count();
    const titles = [];
    for (let i = 0; i < count; i++) {
      titles.push((await this.page.locator(this.productTitles).nth(i).textContent()) ?? '');
    }
    return titles;
  }

  async hasNoResults()      { return this.isVisible(this.noResultMsg); }
  async getNoResultMessage(){ return this.getText(this.noResultMsg); }

  async clickFirstProduct() {
    this.logger.step('Click first product in results');
    const firstLink = this.page.locator(this.firstProductLink).first();
    await firstLink.waitFor({ state: 'visible' });
    const title = await firstLink.textContent();
    this.logger.info(`Selected product: "${title}"`);
    await firstLink.click();
    await this.waitForNavigation();
    return (title ?? '').trim();
  }

  isOnSearchPage() { return this.currentUrl().includes('/search'); }
}
