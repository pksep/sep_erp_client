import { expect, Page } from '@playwright/test';
import { SELECTORS } from '../config';
import { AbstractPage } from '../lib/AbstractPage';
import logger from '../lib/logger';

export async function createTC001(page: Page, dataTestId: string) {  
    const testCaseId = 'TC001';
    console.log(`inside TC001 with ${dataTestId}`);

    const pageConfig = Object.values(SELECTORS.MAINMENU).find(config => config.DATA_TESTID === dataTestId);

    if (!pageConfig) {
        logger.error(`Test Case: ${testCaseId} - Configuration not found for data-testid: ${dataTestId}`);
        expect(pageConfig).toBeDefined();
        return;
    } else {
        console.log('Found pageConfig');
    }

    const abstractPage = new AbstractPage(page);
    //console.log(abstractPage);
    logger.info(`Test Case: ${testCaseId} - Starting test for data-testid: ${dataTestId}`);

    const navigationResult = await abstractPage.nav(dataTestId);

    if (navigationResult !== true) {
        logger.error(`Test Case: ${testCaseId} - Navigation failed for data-testid: ${dataTestId} with message: ${navigationResult}`);
        expect(navigationResult).toBe(true); 
    } else {
        logger.info(`Test Case: ${testCaseId} - Navigation succeeded for data-testid: ${dataTestId}`);
    }
}
