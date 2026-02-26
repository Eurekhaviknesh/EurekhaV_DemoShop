/**
 * constants.js
 * Immutable test data and application-level constants used across tests.
 */

export const URLS = Object.freeze({
  HOME: '/',
  LOGIN: '/login',
  LOGOUT: '/logout',
  SEARCH: '/search',
  CART: '/cart',
  CHECKOUT: '/checkout',
  ORDER_COMPLETED: '/checkout/completed',
});

export const SEARCH = Object.freeze({
  // Valid search terms
  VALID_TERM: 'Computer',
  PARTIAL_TERM: 'Comp',
  LOWERCASE_TERM: 'computer',
  UPPERCASE_TERM: 'COMPUTER',
  MIXED_CASE_TERM: 'cOmPuTeR',

  // Edge-case / negative search terms
  NO_RESULT_TERM: 'XYZ999NotAProduct',
  SPECIAL_CHARS_TERM: 'comp@ter!',
  WHITESPACE_ONLY: '   ',

  // Advanced search
  CATEGORY_COMPUTERS: 'Computers',
  MIN_PRICE: '100',
  MAX_PRICE: '1500',

  // Expected messages
  NO_RESULTS_MSG: 'No products were found that matched your criteria.',
});

export const MESSAGES = Object.freeze({
  LOGIN_SUCCESS_INDICATOR: 'qa.user123@mailinator.com',
  ADD_TO_CART_SUCCESS: 'The product has been added to your',
  ORDER_SUCCESS: 'Your order has been successfully processed!',
  EMPTY_SEARCH_VALIDATION: 'Search term minimum length is 3 characters',
});

export const PRODUCT = Object.freeze({
  SEARCH_TERM: 'Computer',
  EXPECTED_NAME_CONTAINS: 'computer',
});

export const CHECKOUT = Object.freeze({
  PAYMENT_METHOD: 'Cash On Delivery (COD)',
  SHIPPING_METHOD_INDEX: 0,
});

export const TIMEOUTS = Object.freeze({
  SHORT: 5_000,
  DEFAULT: 30_000,
  LONG: 60_000,
  NAVIGATION: 45_000,
});
