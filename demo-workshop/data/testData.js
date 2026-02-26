/**
 * testData.js
 *
 * Parameterized test scenarios for the E2E shopping flow.
 * Each scenario drives one full test run (credentials, address, product, checkout options).
 * Add or modify entries here to run data-driven iterations without touching the spec.
 */

export const scenarios = [
  {
    name: 'NY Address – Computer',
    credentials: {
      email: 'qa.user123@mailinator.com',
      password: 'Engineer@09876',
    },
    searchTerm: 'Computer',
    address: {
      firstName: 'Test',
      lastName: 'Automation',
      email: 'qa.user123@mailinator.com',
      country: 'United States',
      state: 'New York',
      city: 'New York',
      address1: '123 Test Street',
      zipCode: '10001',
      phone: '9876543210',
    },
    shippingMethodIndex: 0,
    paymentMethod: 'Cash On Delivery (COD)',
  },
  {
    name: 'TX Address – Computer',
    credentials: {
      email: 'qa.user123@mailinator.com',
      password: 'Engineer@09876',
    },
    searchTerm: 'Computer',
    address: {
      firstName: 'QA',
      lastName: 'Tester',
      email: 'qa.user123@mailinator.com',
      country: 'United States',
      state: 'Texas',
      city: 'Austin',
      address1: '456 Automation Ave',
      zipCode: '73301',
      phone: '5551234567',
    },
    shippingMethodIndex: 0,
    paymentMethod: 'Cash On Delivery (COD)',
  },
];
