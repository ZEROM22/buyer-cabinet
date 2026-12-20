import { defineConfig, devices } from '@playwright/test'

// Against a published site: BASE_URL=https://<owner>.github.io/buyer-cabinet/ npm run test:e2e
// The trailing slash matters: tests navigate to './', which resolves against the base path.
const externalBaseURL = process.env.BASE_URL ? process.env.BASE_URL.replace(/\/?$/, '/') : undefined
const localPort = 4173
// Same base path as the build (vite.config.ts), so a fork under another repository name works too.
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
