import { BasePage } from './BasePage.js';

/**
 * CheckoutPage – multi-step checkout
 * Steps: Billing → Shipping Address (optional) → Shipping Method → Payment Method → Payment Info → Confirm
 */
export class CheckoutPage extends BasePage {
  constructor(page) {
    super(page, 'CheckoutPage');
    this.billingSection      = '#checkout-step-billing';
    this.shippingAddrSec      = '#checkout-step-shipping';
    this.shippingAddrContinue = '#shipping-buttons-container input[value="Continue"]';
    this.shippingMethodSec   = '#checkout-step-shipping-method';
    this.paymentMethodSec    = '#checkout-step-payment-method';
    this.confirmSec          = '#checkout-step-confirm-order';
    this.billingAddrSelect   = '#billing-address-select';
    this.billingState        = '#BillingNewAddress_StateProvinceId';
    this.billingFirstName    = '#BillingNewAddress_FirstName';
    this.billingLastName     = '#BillingNewAddress_LastName';
    this.billingEmail        = '#BillingNewAddress_Email';
    this.billingCountry      = '#BillingNewAddress_CountryId';
    this.billingCity         = '#BillingNewAddress_City';
    this.billingAddr1        = '#BillingNewAddress_Address1';
    this.billingZip          = '#BillingNewAddress_ZipPostalCode';
    this.billingPhone        = '#BillingNewAddress_PhoneNumber';
    this.billingContinue     = '#billing-buttons-container input[value="Continue"]';
    this.shippingMethods     = '#checkout-step-shipping-method .method-name';
    this.shippingRadios      = '#checkout-step-shipping-method input[type="radio"]';
    this.shippingContinue    = '#shipping-method-buttons-container input[value="Continue"]';
    this.paymentMethods      = '#checkout-step-payment-method .payment-details';
    this.paymentRadios       = '#checkout-step-payment-method input[type="radio"]';
    this.paymentContinue     = '#payment-method-buttons-container input[value="Continue"]';
    this.paymentInfoContinue = '#payment-info-buttons-container input[value="Continue"]';
    this.confirmButton       = '#confirm-order-buttons-container input[value="Confirm"]';
  }

  async fillNewBillingAddress(address) {
    this.logger.step('Fill new billing address');
    await this.waitForVisible(this.billingSection);
    const selectVisible = await this.isVisible(this.billingAddrSelect);
    if (selectVisible) {
      this.logger.info('Selecting "New Address" from billing address dropdown');
      await this.page.locator(this.billingAddrSelect).selectOption({ label: 'New Address' });
      await this.waitForVisible(this.billingFirstName);
    }
    await this.fill(this.billingFirstName, address.firstName);
    await this.fill(this.billingLastName,  address.lastName);
    await this.fill(this.billingEmail,     address.email);
    await this.selectByText(this.billingCountry, address.country);
    if (address.state) {
      // Wait for state options to be populated by the country-change AJAX call
      await this.page.locator(`${this.billingState} option[value]:not([value="0"])`).first().waitFor({ state: 'attached', timeout: 10_000 });
      const stateVisible = await this.isVisible(this.billingState);
      if (stateVisible) {
        this.logger.info(`Selecting state: ${address.state}`);
        await this.selectByText(this.billingState, address.state);
      }
    }
    await this.fill(this.billingCity,  address.city);
    await this.fill(this.billingAddr1, address.address1);
    await this.fill(this.billingZip,   address.zipCode);
    await this.fill(this.billingPhone, address.phone);
    this.logger.info('Billing address filled.');
  }

  async clickBillingContinue() {
    this.logger.step('Click Continue on billing address');
    // Start listening for the billing AJAX response BEFORE clicking
    await Promise.all([
      this.page.waitForResponse(
        resp => resp.url().includes('/checkout/') && resp.status() === 200,
        { timeout: 30_000 }
      ),
      this.click(this.billingContinue),
    ]);
    this.logger.info('Billing Continue clicked – proceeding to next step.');
  }

  async confirmShippingAddress() {
    this.logger.step('Confirm shipping address step (if present)');
    try {
      // Poll briefly for the shipping address Continue button to appear after billing AJAX completes
      await this.page.locator(this.shippingAddrContinue).waitFor({ state: 'visible', timeout: 8_000 });
      this.logger.info('Shipping address step detected – clicking Continue');
      await this.click(this.shippingAddrContinue);
      // Wait for shipping method section to load after AJAX
      await this.page.locator(this.shippingRadios).first().waitFor({ state: 'visible', timeout: 30_000 });
    } catch {
      this.logger.info('Shipping address step not present – skipping');
    }
  }

  async selectShippingMethod(index = 0) {
    this.logger.step(`Select shipping method at index ${index}`);
    // Wait for the shipping method radios to appear first; the Continue button is hidden until a radio is selected
    await this.page.locator(this.shippingRadios).first().waitFor({ state: 'visible', timeout: 30_000 });
    const radios = this.page.locator(this.shippingRadios);
    const count  = await radios.count();
    this.logger.info(`Found ${count} shipping option(s)`);
    if (count === 0) throw new Error('No shipping methods found on checkout page');
    await radios.nth(index).check();
    const label = await this.page.locator(this.shippingMethods).nth(index).textContent();
    this.logger.info(`Selected: "${(label ?? '').trim()}"`);
    await this.click(this.shippingContinue);
  }

  async selectPaymentMethod(preferredLabel = 'Cash On Delivery (COD)') {
    this.logger.step(`Select payment method: "${preferredLabel}"`);
    await this.page.locator(this.paymentContinue).waitFor({ state: 'visible', timeout: 30_000 });
    const radios = this.page.locator(this.paymentRadios);
    const count  = await radios.count();
    this.logger.info(`Found ${count} payment method(s)`);
    if (count === 0) throw new Error('No payment methods found');
    let selected = false;
    for (let i = 0; i < count; i++) {
      const label = await this.page.locator(this.paymentMethods).nth(i).textContent() ?? '';
      if (label.toLowerCase().includes(preferredLabel.toLowerCase())) {
        await radios.nth(i).check();
        this.logger.info(`Selected payment method: "${label.trim()}"`);
        selected = true;
        break;
      }
    }
    if (!selected) {
      this.logger.warn(`"${preferredLabel}" not found – selecting first available`);
      await radios.nth(0).check();
    }
    this.logger.info('Payment method selected.');
  }

  async clickPaymentContinue() {
    this.logger.step('Click Continue on payment method');
    await Promise.all([
      this.page.waitForResponse(
        resp => resp.url().includes('/checkout/') && resp.status() === 200,
        { timeout: 30_000 }
      ),
      this.click(this.paymentContinue),
    ]);
    this.logger.info('Payment method Continue clicked.');
  }

  async confirmPaymentInfo() {
    this.logger.step('Verify Payment Info step');
    try {
      await this.page.locator(this.paymentInfoContinue).waitFor({ state: 'visible', timeout: 8_000 });
      this.logger.info('Payment info step present.');
    } catch {
      this.logger.info('Payment info step not present – skipping');
    }
  }

  async clickPaymentInfoContinue() {
    this.logger.step('Click Continue on payment info');
    try {
      await Promise.all([
        this.page.waitForResponse(
          resp => resp.url().includes('/checkout/') && resp.status() === 200,
          { timeout: 30_000 }
        ),
        this.click(this.paymentInfoContinue),
      ]);
      this.logger.info('Payment info Continue clicked.');
    } catch {
      this.logger.info('Payment info Continue not present – skipping');
    }
  }

  async confirmOrder() {
    this.logger.step('Wait for order confirmation section');
    await this.waitForVisible(this.confirmSec);
    await this.waitForVisible(this.confirmButton);
    this.logger.info('Order confirmation section ready.');
  }

  async clickConfirmButton() {
    this.logger.step('Click Confirm to place order');
    await this.click(this.confirmButton);
    await this.waitForNavigation();
    this.logger.info('Order confirmation submitted.');
  }
}
