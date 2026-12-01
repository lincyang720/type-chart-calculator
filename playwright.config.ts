import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4138';

export default defineConfig({
  testDir: './tests/browser',
  use: { baseURL },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1280, height: 800 } } },
    { name: 'mobile-width', use: { viewport: { width: 390, height: 844 } } },
  ],
  webServer: {
    command: 'npm run start -- --hostname 127.0.0.1 --port 4138',
    url: baseURL + '/type-coverage-calculator',
  },
});
