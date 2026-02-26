/**
 * shoppingFlow.spec.js
 *
 * Data-driven E2E shopping flow for demowebshop.tricentis.com.
 *
 * Each entry in `scenarios` (data/testData.js) produces one independent test that runs
 * the complete 13-step journey:
 *   Step 1:  Attempt login with invalid credentials → verify error
 *   Step 2:  Login with valid credentials → verify logged in
 *   Step 3:  Search for a product
 *   Step 4:  Add product to cart & verify cart badge
 *   Step 5:  Verify cart contents
 *   Step 6:  Proceed to checkout
 *   Step 7:  Fill new billing address + Continue
 *   Step 7b: Confirm shipping address (if present)
 *   Step 8:  Select shipping method
 *   Step 9:  Select payment method (COD) + Continue
 *   Step 10: Confirm payment info + Continue
 *   Step 11: Confirm the order
 *   Step 12: Verify order success message
 *   Step 13: Logout
 *
 * To add a new test scenario, append an entry to demo-workshop/data/testData.js.
 * No changes to this spec are needed.
 */

import { test, expect } from '@playwright/test';

import config              from '../../config/config.js';
import { Logger }          from '../../utils/Logger.js';
import { CheckoutHelper }  from '../../utils/CheckoutHelper.js';
import { scenarios }       from '../../data/testData.js';

import { LoginPage }           from '../../pages/LoginPage.js';
import { HomePage }            from '../../pages/HomePage.js';
import { SearchResultsPage }   from '../../pages/SearchResultsPage.js';
import { ProductPage }         from '../../pages/ProductPage.js';
import { CartPage }            from '../../pages/CartPage.js';

test.describe('DemoWebShop – Full E2E Shopping Flow', () => {

  test.use({ baseURL: config.baseUrl });

  for (const scenario of scenarios) {
    test(`Full E2E [${scenario.name}]: Login → Search → Cart → Checkout → Order → Logout`, async ({ page }) => {
      const logger  = new Logger(`shoppingFlow – ${scenario.name}`);
      logger.info('='.repeat(60));
      logger.info(`Starting scenario: ${scenario.name}`);

      let selectedProductName = '';

      // ── Step 1: Attempt login with invalid credentials ──────────────────────
      await test.step('Step 1: Attempt login with invalid credentials', async () => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate(config.baseUrl);
        await loginPage.login(scenario.credentials.email, 'WrongPassword!');
        const hasError = await loginPage.hasError();
        expect(hasError, 'Error block should be visible for wrong credentials').toBe(true);
        logger.info('[PASS] Step 1: Login error displayed correctly');
      });

      // ── Step 2: Login with valid credentials ───────────────────────────────
      await test.step('Step 2: Login with valid credentials', async () => {
        const loginPage = new LoginPage(page);
        await loginPage.navigate(config.baseUrl);
        await loginPage.login(scenario.credentials.email, scenario.credentials.password);
        const loggedIn = await loginPage.isLoggedIn();
        expect(loggedIn, 'User should be logged in after valid credentials').toBe(true);
        const email = await loginPage.getLoggedInEmail();
        expect(email.toLowerCase()).toContain(scenario.credentials.email.toLowerCase());
        logger.info('[PASS] Step 2: Login verified');
      });

      // ── Step 3: Search for a product ───────────────────────────────────────
      await test.step(`Step 3: Search for "${scenario.searchTerm}"`, async () => {
        const homePage    = new HomePage(page);
        const resultsPage = new SearchResultsPage(page);
        await homePage.searchFor(scenario.searchTerm);
        expect(resultsPage.isOnSearchPage(), 'Should be on /search URL').toBe(true);
        const count = await resultsPage.getResultCount();
        logger.info(`Search results count: ${count}`);
        expect(count, `At least one result for "${scenario.searchTerm}"`).toBeGreaterThan(0);
        selectedProductName = await resultsPage.clickFirstProduct();
        logger.info(`[PASS] Step 3: Product selected: "${selectedProductName}"`);
      });

      // ── Step 4: Add product to cart & verify cart badge ────────────────────
      await test.step('Step 4: Add product to cart & verify cart badge', async () => {
        const productPage = new ProductPage(page);
        const notifMsg    = await productPage.addToCart();
        expect(notifMsg.toLowerCase()).toContain('cart');
        logger.info(`Add-to-cart notification: "${notifMsg}"`);
        const homePage  = new HomePage(page);
        const badgeText = await homePage.getCartCount();
        logger.info(`Cart badge: "${badgeText}"`);
        const qty = parseInt(badgeText.replace(/\D/g, ''), 10);
        expect(qty, 'Cart badge count should be > 0').toBeGreaterThan(0);
        logger.info('[PASS] Step 4: Product added to cart, badge updated');
      });

      // ── Step 5: Verify cart contents ───────────────────────────────────────
      await test.step('Step 5: Verify cart contents', async () => {
        const cartPage = new CartPage(page);
        await cartPage.navigate(config.baseUrl);
        const itemCount = await cartPage.getItemCount();
        expect(itemCount, 'Cart should have at least 1 item').toBeGreaterThan(0);
        const cartNames = await cartPage.getProductNames();
        logger.info(`Cart contents: ${cartNames.join(', ')}`);
        expect(cartNames.length, 'Product names array should not be empty').toBeGreaterThan(0);
        if (selectedProductName) {
          const found = cartNames.some(n =>
            n.toLowerCase().includes(selectedProductName.toLowerCase()) ||
            selectedProductName.toLowerCase().includes(n.toLowerCase())
          );
          expect(found, `"${selectedProductName}" should be in cart`).toBe(true);
        }
        logger.info('[PASS] Step 5: Cart verified');
      });

      // ── Step 6: Proceed to checkout ────────────────────────────────────────
      await test.step('Step 6: Proceed to Checkout', async () => {
        const cartPage = new CartPage(page);
        await cartPage.proceedToCheckout();
        logger.info('[PASS] Step 6: Navigated to Checkout');
      });

      // ── Steps 7 – 12: Full checkout via CheckoutHelper ─────────────────────
      await test.step('Step 7: Fill new billing address + Continue', async () => {
        const helper = new CheckoutHelper(page, logger);
        await helper.completeBillingStep(scenario.address);
        logger.info('[PASS] Step 7: Billing address filled and Continue clicked');
      });

      await test.step('Step 7b: Confirm shipping address (if present)', async () => {
        const helper = new CheckoutHelper(page, logger);
        await helper.completeShippingAddressStep();
        logger.info('[PASS] Step 7b: Shipping address step handled');
      });

      await test.step('Step 8: Select shipping method', async () => {
        const helper = new CheckoutHelper(page, logger);
        await helper.completeShippingMethodStep(scenario.shippingMethodIndex);
        logger.info('[PASS] Step 8: Shipping method selected');
      });

      await test.step('Step 9: Select payment method (COD) + Continue', async () => {
        const helper = new CheckoutHelper(page, logger);
        await helper.completePaymentMethodStep(scenario.paymentMethod);
        logger.info('[PASS] Step 9: Payment method selected and Continue clicked');
      });

      await test.step('Step 10: Confirm payment info + Continue', async () => {
        const helper = new CheckoutHelper(page, logger);
        await helper.completePaymentInfoStep();
        logger.info('[PASS] Step 10: Payment info confirmed and Continue clicked');
      });

      await test.step('Step 11: Confirm the order', async () => {
        const helper = new CheckoutHelper(page, logger);
        await helper.placeOrder();
        logger.info('[PASS] Step 11: Order confirmed');
      });

      await test.step('Step 12: Verify order success message', async () => {
        const helper = new CheckoutHelper(page, logger);
        await helper.assertOrderSuccess();
        logger.info('[PASS] Step 12: Order success verified');
      });

      // ── Step 13: Logout ────────────────────────────────────────────────────
      await test.step('Step 13: Logout', async () => {
        const loginPage    = new LoginPage(page);
        await loginPage.logout();
        const stillLoggedIn = await loginPage.isLoggedIn();
        expect(stillLoggedIn, 'User should be logged out').toBe(false);
        logger.info('[PASS] Step 13: Logout successful');
      });

      logger.info('='.repeat(60));
      logger.info(`Scenario "${scenario.name}" PASSED`);
    });
  }
});
