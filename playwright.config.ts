import { defineConfig } from '@playwright/test'

// Not the default preview port, so that a preview left running is not in the way.
const url = 'http://localhost:4187'

export default defineConfig({
  // Emptied before the test runs, but not if the build fails first.
  outputDir: 'verify-results',
  reporter: 'list',
  testDir: './test',
  use: {
    // Shorter than the test timeout, which would close the page before the
    // failure could be described.
    actionTimeout: 5_000,
    baseURL: url,
    browserName: 'chromium',
    navigationTimeout: 10_000,
    trace: 'retain-on-failure',
    viewport: { height: 600, width: 1000 },
  },
  webServer: {
    command: `npm run preview -- --port ${new URL(url).port} --strictPort`,
    url,
  },
})
