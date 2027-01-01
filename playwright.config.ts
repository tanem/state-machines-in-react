import { defineConfig } from '@playwright/test'

// Not the default preview port, so that a preview left running is never what
// gets tested.
const url = 'http://localhost:4187'

export default defineConfig({
  // Emptied at the start of each run, so its screenshots are never old ones.
  outputDir: 'verify-results',
  reporter: 'list',
  testDir: './test',
  use: {
    // Shorter than the test timeout, which would close the page before the
    // failure could be described.
    actionTimeout: 10_000,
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
