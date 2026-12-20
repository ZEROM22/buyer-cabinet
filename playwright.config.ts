import { defineConfig, devices } from '@playwright/test'

// To test the live site: BASE_URL=https://<owner>.github.io/buyer-cabinet/ npx playwright test
// Tests open './', so the URL must end with a slash.
const externalBaseURL = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/?$/, '/') : undefined
const localPort = 4173
// The same base path as the build, so a fork with another name works too.
const localBase = process.env.VITE_BASE ?? '/buyer-cabinet/'

export default defineConfig({
  testDir: './e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL: externalBaseURL ?? `http://localhost:${localPort}${localBase}`,
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],
  webServer: externalBaseURL
    ? undefined
    : {
        command: `npm run build && npm run preview -- --port ${localPort} --strictPort`,
        url: `http://localhost:${localPort}${localBase}`,
        reuseExistingServer: !process.env.CI,
        timeout: 120_000,
      },
})
