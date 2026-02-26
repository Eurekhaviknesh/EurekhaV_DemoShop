/**
 * config.js
 * Central configuration file. Values are loaded from environment variables
 * (set in .env) with sensible fallback defaults.
 */

import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const config = {
  // ─── Application URLs ────────────────────────────────────────────────────
  baseUrl: process.env.BASE_URL || 'https://demowebshop.tricentis.com',

  // ─── Credentials ────────────────────────────────────────────────────────
  credentials: {
    email: process.env.USER_EMAIL || 'qa.user123@mailinator.com',
    password: process.env.USER_PASSWORD || 'Engineer@09876',
  },

  // ─── Test Data – New Address ─────────────────────────────────────────────
  newAddress: {
    firstName: process.env.ADDR_FIRST_NAME || 'Test',
    lastName: process.env.ADDR_LAST_NAME || 'Automation',
    email: process.env.ADDR_EMAIL || 'qa.user123@mailinator.com',
    country: process.env.ADDR_COUNTRY || 'United States',
    state: process.env.ADDR_STATE || 'New York',
    city: process.env.ADDR_CITY || 'New York',
    address1: process.env.ADDR_LINE1 || '123 Test Street',
    zipCode: process.env.ADDR_ZIP || '10001',
    phone: process.env.ADDR_PHONE || '9876543210',
  },

  // ─── Browser Options ────────────────────────────────────────────────────
  browser: {
    headless: process.env.HEADLESS !== 'false',
    slowMo: parseInt(process.env.SLOW_MO || '0', 10),
    timeout: parseInt(process.env.TIMEOUT || '60000', 10),
  },

  // ─── Reporter ────────────────────────────────────────────────────────────
  reporter: {
    outputDir: process.env.REPORT_DIR || 'reports',
    reportTitle: process.env.REPORT_TITLE || 'DemoWebShop – Automation Test Report',
  },
};

export default config;
