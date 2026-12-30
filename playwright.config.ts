import { defineConfig, devices } from '@playwright/test';

/** Parcours critiques, sur les émulateurs Firebase : npm run test:e2e. */
export default defineConfig({
  testDir: 'tests/e2e',
  // Les parcours partagent la même base : elle est vidée avant chacun.
  workers: 1,
  timeout: 45_000,
  expect: { timeout: 10_000 },
  reporter: [['list']],
  use: {
    // Navigateur déjà installé, si on ne veut pas celui de Playwright.
    launchOptions: process.env.E2E_CHROMIUM ? { executablePath: process.env.E2E_CHROMIUM } : {},
    baseURL: 'http://127.0.0.1:5175',
    locale: 'fr-FR',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'ordinateur', use: { ...devices['Desktop Chrome'] } },
    { name: 'téléphone', use: { ...devices['Pixel 7'] } },
  ],
  webServer: {
    command: 'npx vite --mode emulator --port 5175 --strictPort',
    // Comme en ligne : la connexion passe par le domaine de l'app, donc par la redirection sur téléphone.
    env: { VITE_FIREBASE_AUTH_DOMAIN: '127.0.0.1:5175' },
    url: 'http://127.0.0.1:5175',
    reuseExistingServer: !process.env.CI,
  },
});
