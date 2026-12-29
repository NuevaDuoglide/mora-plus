import { defineConfig } from '@playwright/test';
const hostedOrigin = process.env.MORA_HOSTED_ORIGIN;
const hostedEvidence = process.env.MORA_HOSTED_EVIDENCE;
export default defineConfig({
  testDir: 'tests/e2e',
  reporter: [
    ['list'],
    [
      'json',
      {
        outputFile: hostedEvidence
          ? hostedEvidence + '/playwright.json'
          : 'test-results/playwright.json',
      },
    ],
  ],
  use: {
    baseURL: hostedOrigin ?? 'http://127.0.0.1:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    {
      name: 'chromium-desktop',
      use: { viewport: { width: 1440, height: 900 } },
    },
    {
      name: 'chromium-tablet',
      testMatch: '**/quality.spec.ts',
      use: {
        viewport: { width: 768, height: 1024 },
        isMobile: true,
        hasTouch: true,
      },
    },
    {
      name: 'chromium-mobile',
      use: {
        viewport: { width: 390, height: 844 },
        isMobile: true,
        hasTouch: true,
      },
    },
    ...(process.env.MORA_CROSS_BROWSER === '1'
      ? [
          {
            name: 'firefox-release',
            testMatch: '**/{release-audit,stage8}.spec.ts',
            use: {
              browserName: 'firefox' as const,
              viewport: { width: 1280, height: 900 },
            },
          },
          {
            name: 'webkit-release',
            testMatch: '**/{release-audit,stage8}.spec.ts',
            use: {
              browserName: 'webkit' as const,
              viewport: { width: 390, height: 844 },
              isMobile: true,
              hasTouch: true,
            },
          },
        ]
      : []),
  ],
  webServer: hostedOrigin
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4173 --strictPort',
        url: 'http://127.0.0.1:4173',
        reuseExistingServer: !process.env.CI,
      },
});
