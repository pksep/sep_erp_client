import { test, expect } from '@playwright/test';
import { SELECTORS } from '../config';
import { AbstractPage } from '../lib/AbstractPage';
import logger from '../lib/logger';

function createTC002(dataTestId: string) {
    test(`TC002 - Verify Navigation for data-testid: ${dataTestId}`, async ({ page }) => {
        const testCaseId = 'TC001';

        // Check if the data-testid is in the SELECTORS list
        const pageConfig = Object.values(SELECTORS.MAINMENU).find(config => config.DATA_TESTID === dataTestId);

        if (!pageConfig) {
            logger.error(`Test Case: ${testCaseId} - Configuration not found for data-testid: ${dataTestId}`);
            expect(pageConfig).toBeDefined(); // This will fail the test case
            return;
        }

        // Create an instance of AbstractPage
        const abstractPage = new AbstractPage(page);

        logger.info(`Test Case: ${testCaseId} - Starting test for data-testid: ${dataTestId}`);

        const navigationResult = await abstractPage.nav(dataTestId);

        if (navigationResult !== true) {
            logger.error(`Test Case: ${testCaseId} - Navigation failed for data-testid: ${dataTestId} with message: ${navigationResult}`);
            expect(navigationResult).toBe(true); // This will fail the test case
        } else {
            logger.info(`Test Case: ${testCaseId} - Navigation succeeded for data-testid: ${dataTestId}`);
        }
    });
}

// Example usage:
//createTC002('product-data-testid'); // Replace 'product-data-testid' with the actual data-testid
