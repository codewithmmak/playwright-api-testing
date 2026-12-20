'use strict';

// @ts-check
const { defineConfig } = require('@playwright/test');
const { loadConfig } = require('./src/config');

const config = loadConfig();

/**
 * API-only suite: no browser project, no browser download needed.
 * Base URL and environment come from src/config (TEST_ENV profile,
 * API_BASE_URL override); see docs/ARCHITECTURE.md.
 *
 * @see https://playwright.dev/docs/test-configuration
 */
module.exports = defineConfig({
  testDir: './tests',
  timeout: 60 * 1000,
  expect: { timeout: 10000 },
  fullyParallel: true,
  forbidOnly: config.isCi,
  // The target is a shared public demo API; one CI retry absorbs a
  // transient blip without hiding a deterministic failure.
  retries: config.isCi ? 1 : 0,
  workers: config.isCi ? 2 : undefined,
  reporter: [
    ['list'],
    ['html', { open: 'never', outputFolder: 'playwright-report' }],
    ['json', { outputFile: 'test-results/results.json' }],
    ['junit', { outputFile: 'test-results/junit-report.xml' }],
  ],
  use: {
    baseURL: config.baseUrl,
    extraHTTPHeaders: { Accept: 'application/json' },
    trace: 'on-first-retry',
  },
  projects: [{ name: 'api' }],
  outputDir: 'test-results/artifacts',
});
