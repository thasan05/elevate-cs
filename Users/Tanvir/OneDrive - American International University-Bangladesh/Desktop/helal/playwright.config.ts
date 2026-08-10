import { defineConfig, devices } from '@playwright/test'

/**
 * Playwright configuration.
 *
 * Three projects, deliberately separate so a failure names its own category in
 * the checks list — "accessibility failed" and "visual regression failed" are
 * different conversations, and a single merged suite hides which one happened.
 *
 * Reference: 04-TECHNICAL-ARCHITECTURE.md §13
 */

const BASE_URL = process.env.PLAYWRIGHT_BASE_URL ?? 'http://localhost:3000'

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,

  // Provisions the account the e2e suite signs in with. Non-destructive: it
  // creates and resets one user, and truncates nothing, so it is safe against
  // the same database the a11y suite reads content from.
  globalSetup: './tests/e2e/global-setup.ts',

  // No `.only` reaches main. It is the most common way a suite silently stops
  // covering anything.
  forbidOnly: Boolean(process.env.CI),

  // Retries mask flake rather than fixing it, but zero retries in CI turns one
  // network hiccup into a blocked merge. One, and a retried test is treated as
  // a defect to investigate, not a pass.
  retries: process.env.CI ? 1 : 0,
  // Conditional spread rather than `workers: undefined`. Under
  // `exactOptionalPropertyTypes`, passing an explicit `undefined` is not the
  // same as omitting the key — and here omission is what selects Playwright's
  // own default.
  ...(process.env.CI ? { workers: 2 } : {}),

  reporter: process.env.CI
    ? [['github'], ['html', { open: 'never' }]]
    : [['list'], ['html', { open: 'never' }]],

  use: {
    baseURL: BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
    // Deterministic locale and timezone. Dates render throughout the admin
    // surface, and a snapshot that depends on the runner's timezone is a
    // guaranteed flake.
    locale: 'en-GB',
    timezoneId: 'Asia/Dhaka',
  },

  projects: [
    {
      name: 'a11y',
      testMatch: /tests\/a11y\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'e2e',
      testMatch: /tests\/e2e\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'visual',
      testMatch: /tests\/visual\/.*\.spec\.ts/,
      use: { ...devices['Desktop Chrome'] },
      // Near-zero tolerance. In a design system whose central claim is that a
      // 1px misalignment reads as incompetence, a permissive threshold defeats
      // the point of having the check. (02-DESIGN-SYSTEM.md Law 3)
      expect: { toHaveScreenshot: { maxDiffPixelRatio: 0.001 } },
    },
  ],

  webServer: {
    command: 'pnpm start',
    url: BASE_URL,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
})
