import { test } from '@playwright/test';
import { SELECTORS } from '../config';
import { AbstractPage } from '../lib/AbstractPage';

test('TC002 - Verify Page URL, title, and breadcrumb', async ({ page }) => {
    const testCaseId = 'TC002';
    const pageConfig = SELECTORS.MAINMENU.PRODUCT; // Pass the appropriate configuration object

    // Create an instance of AbstractPage
    const abstractPage = new AbstractPage(page);

    logger.info(`Test Case: ${testCaseId} - Starting test`);

    try {
        await abstractPage.nav(pageConfig.DATA_TESTID);
        await abstractPage.checkUrl(pageConfig.URL);
        await abstractPage.checkTitle(pageConfig.TEXT_RUS);
        await abstractPage.checkBreadCrumb(pageConfig.BREADCRUMB_SELECTOR);
        logger.info(`Test Case: ${testCaseId} - Test Passed`);
    } catch (error) {
        logger.error(`Test Case: ${testCaseId} - Test Failed: ${error.message}`);
        throw error; // Re-throw the error to ensure the test fails
    }

    // Additional assertions if needed
});
