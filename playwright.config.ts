import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

/* En local, les identifiants sont lus dans .env (ignore par git).
   En CI, ils viennent des secrets GitHub (voir .github/workflows/playwright.yml). */
dotenv.config({ path: path.resolve(__dirname, '.env'), quiet: true });

/**
 * Site sous test.
 *
 * Pour changer de site : modifier uniquement BASE_URL_PAR_DEFAUT ci-dessous,
 * ou passer une variable d'environnement sans toucher au code :
 *   BASE_URL=https://mon-site/ npx playwright test
 * Les tests appellent page.goto('...') avec un chemin relatif.
 */
const BASE_URL_PAR_DEFAUT = 'https://www.saucedemo.com/';
const BASE_URL = process.env.BASE_URL ?? BASE_URL_PAR_DEFAUT;

export default defineConfig({
  testDir: './tests',

  /* Tests independants : executes en parallele, dans un ordre non garanti */
  fullyParallel: true,
  /* En CI, un test.only oublie fait echouer le run */
  forbidOnly: !!process.env.CI,
  /* En CI, deux relances : un test qui passe au retry est signale "flaky" */
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  /* En CI : annotations dans GitHub + rapport HTML telechargeable en artefact */
  reporter: process.env.CI ? [['github'], ['html']] : 'html',

  use: {
    baseURL: BASE_URL,
    /* SauceDemo marque ses elements avec data-test : getByTestId('...') les cible */
    testIdAttribute: 'data-test',
    /* Trace enregistree a la premiere relance, consultable dans le rapport */
    trace: 'on-first-retry',
  },

  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] } },
    { name: 'webkit', use: { ...devices['Desktop Safari'] } },
  ],
});
