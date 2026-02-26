import { BasePage } from './BasePage.js';

/**
 * LoginPage – /login interactions
 */
export class LoginPage extends BasePage {
  constructor(page) {
    super(page, 'LoginPage');
    this.emailInput    = '#Email';
    this.passwordInput = '#Password';
    this.loginButton   = 'input[value="Log in"]';
    this.errorMessage  = '.validation-summary-errors';
    this.accountLink   = '.header-links .account';
    this.logoutLink    = 'a[href="/logout"]';
  }

  async navigate(baseUrl) {
    this.logger.step('Navigate to Login page');
    await this.goto(`${baseUrl}/login`);
    await this.waitForVisible(this.emailInput);
  }

  async login(email, password) {
    this.logger.step(`Login as: ${email}`);
    await this.fill(this.emailInput, email);
    await this.fill(this.passwordInput, password);
    this.logger.info('Clicking Log in button');
    await this.click(this.loginButton);
    await this.waitForNavigation();
  }

  async logout() {
    this.logger.step('Logout');
    await this.waitForVisible(this.logoutLink);
    await this.click(this.logoutLink);
    await this.waitForNavigation();
    this.logger.info('Logged out successfully');
  }

  async isLoggedIn()       { return this.isVisible(this.accountLink); }
  async getLoggedInEmail() { return this.getText(this.accountLink); }
  async hasError()         { return this.isVisible(this.errorMessage); }
  async getErrorMessage() {
    await this.waitForVisible(this.errorMessage);
    return this.getText(this.errorMessage);
  }
}
