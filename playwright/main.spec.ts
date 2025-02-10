// main.spec.ts
import { ENV } from './config'; // Import the selected suite from configuration
import { testSuites } from './testSuiteConfig'; // Import all test suites
import { test } from '@playwright/test'; // Import Playwright's test module

// Define the type for the keys of testSuites
type TestSuiteKeys = keyof typeof testSuites;

// Ensure selectedSuite is typed as one of the keys of testSuites
const selectedSuite: TestSuiteKeys = ENV.TEST_SUITE as TestSuiteKeys; // Type assertion

// Check if the selected suite exists
if (testSuites[selectedSuite]) {
    // Create a test.describe block for the selected test suite
    test.describe(selectedSuite, () => {
        // Loop through each test function in the suite and call it
        testSuites[selectedSuite].forEach(testFunc => {
            if (typeof testFunc === 'function') {
                // Directly invoke the test function without wrapping in test()
                testFunc(); // Ensure your test functions are set up to run independently
            } else {
                console.error(`Test function for suite "${selectedSuite}" is not a valid function.`);
            }
        });
    });
} else {
    console.error(`Test suite "${selectedSuite}" not found.`);
}
