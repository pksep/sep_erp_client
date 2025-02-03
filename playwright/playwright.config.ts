import { defineConfig } from '@playwright/test';
import { ENV } from './config'; // Import environment configuration

export default defineConfig({
    testDir: 'D:/Work/sep_erp_client/playwright', // Directory where your test files are located
    timeout: 30000,
    retries: 2,
    use: {
        headless: true,
        viewport: { width: 1280, height: 720 },
        actionTimeout: 10000,
        ignoreHTTPSErrors: true,
    },
    projects: [
        {
            name: ENV.TEST_SUITE,
            testMatch: '**/testEntryPoint.ts', // Match the dynamically generated test entry point
        }
    ],
});
