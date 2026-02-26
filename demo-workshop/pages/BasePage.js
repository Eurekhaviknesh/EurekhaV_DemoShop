import { Logger } from '../utils/Logger.js';

/**
 * BasePage
 * Parent class for all page objects. Provides common helpers such as
 * navigation, waiting, and screenshot capture.
 */
export class BasePage {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {string} [context] - Logger context label
   */
  constructor(page, context = 'BasePage') {
    this.page   = page;
    this.logger = new Logger(context);
  }

  async goto(url) {
    this.logger.info(`Navigating to: ${url}`);
    await this.page.goto(url, { waitUntil: 'domcontentloaded' });
  }

  currentUrl() { return this.page.url(); }

  async getTitle() { return this.page.title(); }

  async click(selector) {
    this.logger.debug(`Click: ${selector}`);
    await this.page.locator(selector).click();
  }

  async fill(selector, value) {
    this.logger.debug(`Fill "${value}" → ${selector}`);
    await this.page.locator(selector).fill(value);
  }

  async selectByText(selector, label) {
    this.logger.debug(`Select "${label}" in ${selector}`);
    await this.page.locator(selector).selectOption({ label });
  }

  async selectByValue(selector, value) {
    this.logger.debug(`SelectByValue "${value}" in ${selector}`);
    await this.page.locator(selector).selectOption({ value });
  }

  async waitForVisible(selector, timeout = 30_000) {
    this.logger.debug(`Wait visible: ${selector}`);
    await this.page.locator(selector).waitFor({ state: 'visible', timeout });
  }

  async waitForNavigation(timeout = 45_000) {
    await this.page.waitForLoadState('domcontentloaded', { timeout });
  }

  async sleep(ms) { await this.page.waitForTimeout(ms); }

  async getText(selector) {
    return (await this.page.locator(selector).textContent()) ?? '';
  }

  async isVisible(selector) {
    return this.page.locator(selector).isVisible();
  }

  async takeScreenshot() {
    return this.page.screenshot({ fullPage: true });
  }
}
