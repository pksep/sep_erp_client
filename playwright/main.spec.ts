/**
 * @file main.spec.ts
 * @date 2025-01-20
 * @purpose To perform end-to-end tests for various functionalities.
 */

import { test } from '@playwright/test';
import { ENV } from './config'; // Import environment configuration
import { testSuites } from './testSuiteConfig'; // Import the test suite configuration
import logger from './lib/logger'; // Import the logger

// Read the suite name from the config file
const suiteName = ENV.TEST_SUITE;

// Function to get the test files based on suite name
function getTestFiles(suiteName: string): string[] {
    return testSuites[suiteName] || [];
}

logger.info(`Test suite name: ${suiteName}`);

test.describe('Website Testing', () => {
    logger.info(`Starting tests for suite: ${suiteName}`);
    
    /**
     * Discover and run all test files based on the specified suite.
     */
    const files: string[] = suiteName === 'all' ? Object.values(testSuites).flat() : getTestFiles(suiteName);
    
    logger.info(`Files to test: ${JSON.stringify(files)}`);
    
    files.forEach((file: string) => {
        logger.info(`Processing file: ${file}`);
        try {
            if (file.endsWith('.ts')) {
                // eslint-disable-next-line @typescript-eslint/no-var-requires
                require(file); // Dynamically require test files based on the suite
                logger.info(`Successfully required file: ${file}`);
            }
        } catch (error) {
            logger.error(`Failed to require file: ${file}, Error: ${(error as Error).message}`);
        }
    });
    
    logger.info(`Completed processing files for suite: ${suiteName}`);
});
