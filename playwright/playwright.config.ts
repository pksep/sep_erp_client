import { defineConfig } from '@playwright/test';
import { ENV } from './config'; // Import environment configuration
import path from 'path'; // Import path module for working with file and directory paths

export default defineConfig({
    testDir: 'D:/Work/sep_erp_client/playwright', // Directory where your test files are located
    timeout: 30000,
    retries: 0,
    use: {
        baseURL: ENV.BASE_URL,
        headless: ENV.HEADLESS,
        viewport: { width: 1280, height: 720 },
        actionTimeout: 10000,
        ignoreHTTPSErrors: true,
        screenshot: 'only-on-failure',
    },
    projects: [
        {
            name: ENV.TEST_SUITE,
            testMatch: '**/main.spec.ts', // Match the dynamically generated test entry point
        }
    ],
    globalSetup: path.resolve(__dirname, 'setupTests.ts'), // Run setupTests.ts before tests
    reporter: [
        ['line'], // Console output
        ['allure-playwright'], // Allure reporter
    ],
});
