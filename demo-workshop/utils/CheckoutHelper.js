/**
 * CheckoutHelper.js
 *
 * Modular utility that wraps the multi-step checkout sequence into named helper methods.
 * Keeps spec files concise by encapsulating step-by-step checkout orchestration here.
 *
 * Usage:
 *   const helper = new CheckoutHelper(page, logger);
 *   await helper.runFullCheckout({ address, shippingMethodIndex, paymentMethod });
 */

import { CheckoutPage }          from '../pages/CheckoutPage.js';
import { OrderConfirmationPage } from '../pages/OrderConfirmationPage.js';
import { MESSAGES }              from '../config/constants.js';
import { expect }                from '@playwright/test';

export class CheckoutHelper {
  /**
   * @param {import('@playwright/test').Page} page
   * @param {import('../utils/Logger.js').Logger}  logger
   */
  constructor(page, logger) {
    this.page         = page;
    this.logger       = logger;
    this.checkoutPage = new CheckoutPage(page);
    this.confirmPage  = new OrderConfirmationPage(page);
  }

  /** Step 7 – Fill billing address and click Continue */
  async completeBillingStep(address) {
    await this.checkoutPage.fillNewBillingAddress(address);
    await this.checkoutPage.clickBillingContinue();
    this.logger.info('Billing step complete.');
  }

  /** Step 7b – Confirm shipping address section (if present) */
  async completeShippingAddressStep() {
    await this.checkoutPage.confirmShippingAddress();
    this.logger.info('Shipping address step handled.');
  }

  /** Step 8 – Select shipping method by index */
  async completeShippingMethodStep(index = 0) {
    await this.checkoutPage.selectShippingMethod(index);
    this.logger.info(`Shipping method step complete (index ${index}).`);
  }

  /** Step 9 – Select payment method and click Continue */
  async completePaymentMethodStep(preferredLabel = 'Cash On Delivery (COD)') {
    await this.checkoutPage.selectPaymentMethod(preferredLabel);
    await this.checkoutPage.clickPaymentContinue();
    this.logger.info('Payment method step complete.');
  }

  /** Step 10 – Confirm payment info and click Continue */
  async completePaymentInfoStep() {
    await this.checkoutPage.confirmPaymentInfo();
    await this.checkoutPage.clickPaymentInfoContinue();
    this.logger.info('Payment info step complete.');
  }

  /** Step 11 – Wait for confirm section and click Confirm */
  async placeOrder() {
    await this.checkoutPage.confirmOrder();
    await this.checkoutPage.clickConfirmButton();
    this.logger.info('Order placed.');
  }

  /** Step 12 – Assert order success */
  async assertOrderSuccess() {
    const isSuccess  = await this.confirmPage.isOrderSuccessful();
    expect(isSuccess, 'Order success page should be displayed').toBe(true);
    const successMsg = await this.confirmPage.getSuccessMessage();
    this.logger.info(`Success message: "${successMsg}"`);
    expect(successMsg).toContain(MESSAGES.ORDER_SUCCESS);
    expect(this.confirmPage.isOnConfirmationPage(), 'URL should contain /checkout/completed').toBe(true);
  }

  /**
   * Runs the entire checkout sequence (Steps 7 – 12) in one call.
   *
   * @param {{ address: object, shippingMethodIndex?: number, paymentMethod?: string }} opts
   */
  async runFullCheckout({ address, shippingMethodIndex = 0, paymentMethod = 'Cash On Delivery (COD)' }) {
    await this.completeBillingStep(address);
    await this.completeShippingAddressStep();
    await this.completeShippingMethodStep(shippingMethodIndex);
    await this.completePaymentMethodStep(paymentMethod);
    await this.completePaymentInfoStep();
    await this.placeOrder();
    await this.assertOrderSuccess();
  }
}
