import { defineConfig } from '@playwright/test';

import { readEnvironment } from './config/environment';

const { baseURLs, isCI, projectPrefix } = readEnvironment();

export default defineConfig({
  fullyParallel: false,
  forbidOnly: isCI,
  workers: isCI ? 3 : 1,
  retries: isCI ? 2 : 1,
  outputDir: 'test-results',
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    trace: 'on',
  },
  projects: [
    {
      name: `${projectPrefix}-ui`,
      testDir: './tests/ui',
      workers: 1,
      use: { browserName: 'chromium', baseURL: baseURLs.ui },
    },
    {
      name: `${projectPrefix}-api`,
      testDir: './tests/api',
      workers: 1,
      use: { baseURL: baseURLs.api },
    },
    {
      name: `${projectPrefix}-mock`,
      testDir: './tests/mock',
      workers: 1,
      use: { browserName: 'chromium', baseURL: baseURLs.mock },
    },
  ],
});
