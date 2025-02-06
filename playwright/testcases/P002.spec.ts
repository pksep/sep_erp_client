import { test, expect } from '@playwright/test';
import { runTC000, performLogin } from './TC000.spec'; // Adjust the import path as necessary
import { CreateProductShortagePage } from '../pages/ProductShortagePage'; 
import { ENV, SELECTORS } from '../config'; // Import the configuration
import testData from '../testdata/DD18-T2.json'; // Import your test data
import testData2 from '../testdata/DD18-T1.json'; // Import your test data

export const runP002 = (isSingleTest: boolean, iterations: number) => {
    console.log(`Starting test: Verify Product Shortage Page Functionality`);

    test.skip('Test Case - Verify Product Shortage Page Column Count Check for RIGHT table', async ({ page }) => {
        const shortagePage = new CreateProductShortagePage(page);

        // Perform the login using the performLogin function (imported from TC000.spec)
        await performLogin(page, '001', 'Перов Д.А.', '54321');
        await page.click('button.btn.blues');
        // Wait for navigation to complete after login
        //await page.waitForNavigation();

        // Navigate to the materials page
        await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        

        // Define the selector for the element
        const selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';

        // Wait for the element to be visible and enabled
        await page.waitForSelector(selector, { state: 'visible' });

        // Check if the element is present on the page
        const element = await page.$(selector);
    
        if (element) {
            console.log('Element is present on the page');
    
            // Check if the element is visible
            const isVisible = await page.isVisible(selector);
            if (isVisible) {
                console.log('Element is visible');
    
                // Scroll the element into view
                await page.evaluate((selector) => {
                    document.querySelector(selector).scrollIntoViewIfNeeded();
                }, selector);
    
                // Click on the element
                await page.click(selector);
                console.log('Element clicked');
            } else {
                console.log('Element is not visible on the page');
            }
        } else {
            console.log('Element is not present on the page');
        }
        await page.waitForLoadState('networkidle');
        // Capture the number of columns from the checkTableColumns method
        const columnCount = await shortagePage.checkTableColumns(page, 'defizd_table');

        console.log(`Column count: ${columnCount}`);
        const expectedColumnCount = await shortagePage.countColumns(testData.headers);
        console.log(`Expected column count: ${expectedColumnCount}`);
        expect(columnCount).toBe(expectedColumnCount);
        console.log('Navigation to materials page completed');
    });
    test.skip('Test Case - Verify Product Shortage Page Column header count Check for LEFT table', async ({ page }) => {
        const shortagePage = new CreateProductShortagePage(page);

        // Perform the login using the performLogin function (imported from TC000.spec)
        await performLogin(page, '001', 'Перов Д.А.', '54321');
        await page.click('button.btn.blues');
        // Wait for navigation to complete after login
        //await page.waitForNavigation();

        // Navigate to the materials page
        await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        

        // Define the selector for the element
        const selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';

        // Wait for the element to be visible and enabled
        await page.waitForSelector(selector, { state: 'visible' });

        // Check if the element is present on the page
        const element = await page.$(selector);
    
        if (element) {
            console.log('Element is present on the page');
    
            // Check if the element is visible
            const isVisible = await page.isVisible(selector);
            if (isVisible) {
                console.log('Element is visible');
    
                // Scroll the element into view
                await page.evaluate((selector) => {
                    document.querySelector(selector).scrollIntoViewIfNeeded();
                }, selector);
    
                // Click on the element
                await page.click(selector);
                console.log('Element clicked');
            } else {
                console.log('Element is not visible on the page');
            }
        } else {
            console.log('Element is not present on the page');
        }
        await page.waitForLoadState('networkidle');
        // Capture the number of columns from the checkTableColumns method
        const isVisible = await page.isVisible(selector);
        if (!isVisible){
            const tableSelector = '[data-testid="ShipmentsListTable-Table"]';
            await page.click('button:has-text("Показать Задачи на отгрузку")');
            await page.waitForSelector(tableSelector, { state: 'visible' });
        }
        const columnCount = await shortagePage.checkTableColumns(page, 'ShipmentsListTable-Table');

        console.log(`Column count: ${columnCount}`);
        const expectedColumnCount = await shortagePage.countColumns(testData2.headers);
        console.log(`Expected column count: ${expectedColumnCount}`);
        expect(columnCount).toBe(expectedColumnCount);
        console.log('Navigation to materials page completed');
    });
    test('Test Case - Verify Product Shortage Page Column header values Check for LEFT table', async ({ page }) => {
        const shortagePage = new CreateProductShortagePage(page);

        // Perform the login using the performLogin function (imported from TC000.spec)
        await performLogin(page, '001', 'Перов Д.А.', '54321');
        await page.click('button.btn.blues');
        // Wait for navigation to complete after login
        //await page.waitForNavigation();

        // Navigate to the materials page
        await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        

        // Define the selector for the element
        const selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';

        // Wait for the element to be visible and enabled
        await page.waitForSelector(selector, { state: 'visible' });

        // Check if the element is present on the page
        const element = await page.$(selector);
    
        if (element) {
            console.log('Element is present on the page');
    
            // Check if the element is visible
            const isVisible = await page.isVisible(selector);
            if (isVisible) {
                console.log('Element is visible');
    
                // Scroll the element into view
                await page.evaluate((selector) => {
                    document.querySelector(selector).scrollIntoViewIfNeeded();
                }, selector);
    
                // Click on the element
                await page.click(selector);
                console.log('Element clicked');
            } else {
                console.log('Element is not visible on the page');
            }
        } else {
            console.log('Element is not present on the page');
        }
        await page.waitForLoadState('networkidle');
        // Capture the number of columns from the checkTableColumns method
        const isVisible = await page.isVisible(selector);
        if (!isVisible){
            const tableSelector = '[data-testid="ShipmentsListTable-Table"]';
            await page.click('button:has-text("Показать Задачи на отгрузку")');
            await page.waitForSelector(tableSelector, { state: 'visible' });
        }
        //const columnCount = await shortagePage.checkTableColumns(page, 'ShipmentsListTable-Table');
        const columnsVerified = await shortagePage.checkTableColumnHeaders(page, 'ShipmentsListTable-Table',testData2);
        //console.log(`Column count: ${columnCount}`);
        //const expectedColumnCount = await shortagePage.countColumns(testData2.headers);
        //console.log(`Expected column count: ${expectedColumnCount}`);
        //expect(columnCount).toBe(expectedColumnCount);
        //console.log('Navigation to materials page completed');
    });         
};

// Example usage of the runP002 function
//runP002(true, 1);
