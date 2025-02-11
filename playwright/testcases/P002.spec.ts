import { test, expect } from '@playwright/test';
import { runTC000, performLogin } from './TC000.spec'; // Adjust the import path as necessary
import { CreateProductShortagePage } from '../pages/ProductShortagePage'; 
import { ENV, SELECTORS } from '../config'; // Import the configuration
import testData from '../testdata/DD18-T2.json'; // Import your test data
import testData2 from '../testdata/DD18-T1.json'; // Import your test data
import logger from '../lib/logger';
import { allure } from 'allure-playwright';

export const runP002 = () => {
    logger.info(`Starting test: Verify Product Shortage Page Functionality`);

    test('Test Case - Verify Product Shortage Page Column Count and Order Check for RIGHT table', async ({ page }) => {


        allure.label('severity', 'normal');
        allure.label('epic', 'Склад');
        allure.label('feature', 'Дефицит Продукции');
        allure.label('story', 'Verify Column count and order');
        allure.description('Verify Product Shortage Page Column Count and Order Check for RIGHT table.');

        const shortagePage = new CreateProductShortagePage(page);

        await allure.step('Step 1: Open the login page and login', async () => {
            // Perform the login using the performLogin function (imported from TC000.spec)
            await performLogin(page, '001', 'Перов Д.А.', '54321');
            await page.click('button.btn.blues');
            // Wait for navigation to complete after login
        });

        await allure.step('Step 2: Navigate to Склад', async () => {
             // Navigate to the materials page
             await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        });


        await allure.step('Step 3: Find and click the Дефицит Продукции button', async () => {
            // Define the selector for the element
            const selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';//Дефицит Продукции button on warehouse page
            await shortagePage.findTable(selector);
            await page.waitForLoadState('networkidle');
       });
       let columnCount = 0;
       await allure.step('Step 4: Count the number of columns in the table and their order', async () => {
            // Capture the number of columns from the checkTableColumns method
            columnCount = await shortagePage.checkTableColumns(page, 'defizd_table');
            logger.info(`Column count: ${columnCount}`);
        });          

        await allure.step('Step 5: Check table column count from the test data and compare to the page', async () => {
            logger.info('STEP 5: Check table column count from the test data and compare to the page'); 
            const expectedColumnCount = await shortagePage.countColumns(testData.headers);
            logger.info(`Expected column count: ${expectedColumnCount}`);
            expect(columnCount).toBe(expectedColumnCount);
            logger.info('Navigation to materials page completed');
        });



    });
    test('Test Case - Verify Product Shortage Page Column Count and Order Check for LEFT table', async ({ page }) => {
        allure.label('severity', 'normal');
        allure.label('epic', 'Склад');
        allure.label('feature', 'Дефицит Продукции');
        allure.label('story', 'Verify Column count and order');
        allure.description('Verify Product Shortage Page Column Count and Order Check for LEFT table.');

        const shortagePage = new CreateProductShortagePage(page);
        await allure.step('Step 1: Open the login page and login', async () => {
            logger.info('STEP 1: Open the login page and login'); 
            // Perform the login using the performLogin function (imported from TC000.spec)
            await performLogin(page, '001', 'Перов Д.А.', '54321');
            await page.click('button.btn.blues');
        });
        await allure.step('Step 2: Navigate to Склад.', async () => { 
            logger.info('STEP 2: Navigate to Склад.'); 
            // Navigate to the materials page
            await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        });
        let selector = '';
        await allure.step('Step 3: click Дефицит Продукции button', async () => {
            logger.info('STEP 3: click Дефицит Продукции button');
            // Define the selector for the element
            selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';//Дефицит Продукции button on warehouse page
            await shortagePage.findTable(selector);
            await page.waitForLoadState('networkidle');            
        });


        let columnCount = 0;
        await allure.step('Step 4: Count the number of columns in the table and their order', async () => {
            const isVisible = await page.isVisible(selector);
            if (!isVisible){
                const tableSelector = '[data-testid="ShipmentsListTable-Table"]';
                await page.click('button:has-text("Показать Задачи на отгрузку")');
                await page.waitForSelector(tableSelector, { state: 'visible' });
            }            
            logger.info('STEP 4: Count the number of columns in the table and their order');        
            columnCount = await shortagePage.checkTableColumns(page, 'ShipmentsListTable-Table');
            logger.info(`Column count: ${columnCount}`);
        });

        await allure.step('Step 5: Check table column count from the test data and compare to the page', async () => {
            logger.info('STEP 5: Check table column count from the test data and compare to the page'); 
            const expectedColumnCount = await shortagePage.countColumns(testData2.headers);
            logger.info(`Expected column count: ${expectedColumnCount}`);
            expect(columnCount).toBe(expectedColumnCount);
        });  
        logger.info('Navigation to materials page completed');
    });
    test('Test Case - Verify Product Shortage Page Column header values Check for RIGHT table', async ({ page }) => {
        allure.label('severity', 'normal');
        allure.label('epic', 'Склад');
        allure.label('feature', 'Дефицит Продукции');
        allure.label('story', 'Verify Column header values check');
        allure.description('Verify Product Shortage Page Column header values Check for RIGHT table.');

        const shortagePage = new CreateProductShortagePage(page);
        await allure.step('Step 1: Open the login page and login', async () => {
            logger.info('STEP 1: Open the login page and login'); 
            // Perform the login using the performLogin function (imported from TC000.spec)
            await performLogin(page, '001', 'Перов Д.А.', '54321');
            await page.click('button.btn.blues');
            // Wait for navigation to complete after login
        });
        await allure.step('Step 2: Navigate to Склад.', async () => { 
            logger.info('STEP 2: Navigate to Склад.'); 
            // Navigate to the materials page
            await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        });
        await allure.step('Step 3: click Дефицит Продукции button', async () => {
            logger.info('STEP 3: click Дефицит Продукции button');
            // Define the selector for the element
            const selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';//Дефицит Продукции button on warehouse page
            await shortagePage.findTable(selector);
            await page.waitForLoadState('networkidle');
        });

        await allure.step('Step 4: Check table column Header values', async () => {
            logger.info('STEP 4: Check table column Header values');
            // Capture the number of columns from the checkTableColumns method
            const columnsVerified = await shortagePage.checkTableColumnHeaders(page, 'defizd_table',testData);
            expect(columnsVerified).toBe(true);
        });            

    });

    test('Test Case - Verify Product Shortage Page Column header values Check for LEFT table', async ({ page }) => {
        allure.label('severity', 'normal');
        allure.label('epic', 'Склад');
        allure.label('feature', 'Дефицит Продукции');
        allure.label('story', 'Verify Column header values check');
        allure.description('Verify Product Shortage Page Column header values Check for LEFT table.');        
        const shortagePage = new CreateProductShortagePage(page);

        await allure.step('Step 1: Open the login page and login', async () => {
            logger.info('STEP 1: Open the login page and login'); 
            await performLogin(page, '001', 'Перов Д.А.', '54321');
            await page.click('button.btn.blues');
            // Wait for navigation to complete after login
        });
        await allure.step('Step 2: Navigate to Склад.', async () => { 
            logger.info('STEP 2: Navigate to Склад.'); 
            // Navigate to the materials page
            await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        });
        let selector = '';
        await allure.step('Step 3: click Дефицит Продукции button', async () => {
            logger.info('STEP 3: click Дефицит Продукции button');
            // Define the selector for the element
            selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';//Дефицит Продукции button on warehouse page
            await shortagePage.findTable(selector);
            await page.waitForLoadState('networkidle');
        });


        await allure.step('Step 4: Check table column Header values', async () => {
            // Capture the number of columns from the checkTableColumns method
            const isVisible = await page.isVisible(selector);
            if (!isVisible){
                const tableSelector = '[data-testid="ShipmentsListTable-Table"]';
                await page.click('button:has-text("Показать Задачи на отгрузку")');
                await page.waitForSelector(tableSelector, { state: 'visible' });
            }
            logger.info('STEP 4: Check table column Header values');
            const columnsVerified = await shortagePage.checkTableColumnHeaders(page, 'ShipmentsListTable-Table',testData2);
            expect(columnsVerified).toBe(true);
        });    

    }); 


    test('Test Case - Verify Product Shortage Page Row Ordering for RIGHT table', async ({ page }) => {
        allure.label('severity', 'normal');
        allure.label('epic', 'Склад');
        allure.label('feature', 'Дефицит Продукции');
        allure.label('story', 'Verify row sort ordering');
        allure.description('Verify Product Shortage Page Row Ordering for RIGHT table.');        
        const shortagePage = new CreateProductShortagePage(page);

        await allure.step('Step 1: Open the login page and login', async () => {
            logger.info('STEP 1: Open the login page and login'); 
            await performLogin(page, '001', 'Перов Д.А.', '54321');
            await page.click('button.btn.blues');
            // Wait for navigation to complete after login
        }); 

        await allure.step('Step 2: Navigate to Склад.', async () => { 
            logger.info('STEP 2: Navigate to Склад.'); 
            // Navigate to the materials page
            await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        });

        // Define the selector for the element
        await allure.step('Step 3: click Дефицит Продукции button', async () => {
            logger.info('STEP 3: click Дефицит Продукции button');
            const selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]'; // Дефицит Продукции button on warehouse page
            await shortagePage.findTable(selector);
            await page.waitForLoadState('networkidle');
            logger.info('Page loaded. Starting column identification.');
        });



        await allure.step('Step 4: Check Row ordering', async () => {
            logger.info('STEP 4: Page loaded. Starting column identification.');
            // Call the method for the 'DateByUrgency' header
            logger.info('Finding column for DateByUrgency');
            const urgencyColId = await shortagePage.findColumn(page, 'DeficitIzd-ScrollTable-Table', 'DeficitIzd-ScrollTable-TableSubHeader-DateByUrgency');
            logger.info(`Urgency Column Index: ${urgencyColId}`);

            // Refresh the page to reset the state
            await page.reload({ waitUntil: 'networkidle' });
            logger.info('Page reloaded. Starting next column identification.');

            // Call the method for the 'DateShipmentsPlan' header
            logger.info('Finding column for DateShipmentsPlan');
            const plannedShipmentColId = await shortagePage.findColumn(page, 'DeficitIzd-ScrollTable-Table', 'DeficitIzd-ScrollTable-TableSubHeader-DateShipmentsPlan');
            logger.info(`Planned Shipment Column Index: ${plannedShipmentColId}`);

            // Check if both columns are found
            if (urgencyColId !== false && plannedShipmentColId !== false) {
                logger.info('Both columns found. Checking table row ordering.');
                const sortedCorrect = await shortagePage.checkTableRowOrdering(page, 'DeficitIzd-ScrollTable-Table', urgencyColId, plannedShipmentColId);

                // Log the return value
                logger.info('Check Table Row Ordering Result:', sortedCorrect);

                // Assert the result
                expect(sortedCorrect).toBeDefined();
                expect(sortedCorrect.success).toBe(true);

                if (!sortedCorrect.success) {
                    logger.info(`Error: ${sortedCorrect.message}`);
                }
            } else {
                const missingCol = urgencyColId === false ? 'Дата по срочности' : 'Дата план. отгрузки';
                throw new Error(`Column "${missingCol}" not found`);
            }
        });            
    });
    test('Test Case - Verify Product Shortage Page Row Ordering for LEFT table', async ({ page }) => {
        allure.label('severity', 'normal');
        allure.label('epic', 'Склад');
        allure.label('feature', 'Дефицит Продукции');
        allure.label('story', 'Verify row sort ordering');
        allure.description('Verify Product Shortage Page Row Ordering for LEFT table.');    
        const shortagePage = new CreateProductShortagePage(page);
        await allure.step('Step 1: Open the login page and login', async () => {
            logger.info('STEP 1: Open the login page and login'); 
            
            await performLogin(page, '001', 'Перов Д.А.', '54321');
            await page.click('button.btn.blues');

            // Wait for navigation to complete after login
        });        
        await allure.step('Step 2: Navigate to Склад.', async () => {   
            logger.info('STEP 2: Navigate to Склад.'); 
            // Navigate to the materials page
            await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        });
        const selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';//Дефицит Продукции button on warehouse page
        await allure.step('Step 3: click Дефицит Продукции button', async () => {
            logger.info('STEP 3: click Дефицит Продукции button');
            // Define the selector for the element
           
            await shortagePage.findTable(selector);
        });        
        await allure.step('Step 4: Find if show left table button is visible and click it', async () => {
            logger.info('STEP 4: Find if show left table button is visible and click it');
            await page.waitForLoadState('networkidle');
            // Capture the number of columns from the checkTableColumns method
            const button = '[data-testid="DeficitIzd-ShipmentList-ShipmentsShow"]';
            const isVisible = await page.isVisible(button);
            if (isVisible){
                const tableSelector = '[data-testid="ShipmentsListTable-Table"]';
                await page.click('[data-testid="DeficitIzd-ShipmentList-ShipmentsShow"]');
                await page.waitForSelector(tableSelector, { state: 'visible' });
            }
        });  
                  
        await allure.step('Step 5: Check Row ordering', async () => {
            logger.info('STEP 5: Page loaded. Starting column identification.');

            // Call the method for the 'DateByUrgency' header
            logger.info('Finding column for DateByUrgency');
            const urgencyColId = await shortagePage.findColumn(page, 'ShipmentsListTable-Table', 'ShipmentsListTable-TableRow-HeaderDateByUrgency');
            logger.info(`Urgency Column Index: ${urgencyColId}`);
            await page.reload({ waitUntil: 'networkidle' });
            const button = '[data-testid="DeficitIzd-ShipmentList-ShipmentsShow"]';
            const isVisible = await page.isVisible(button);
            if (isVisible){
                const tableSelector = '[data-testid="ShipmentsListTable-Table"]';
                await page.click('[data-testid="DeficitIzd-ShipmentList-ShipmentsShow"]');
                await page.waitForSelector(tableSelector, { state: 'visible' });
            }
            // Call the method for the 'DateShipmentsPlan' header
            logger.info('Finding column for DateShipmentsPlan');
            const plannedShipmentColId = await shortagePage.findColumn(page, 'ShipmentsListTable-Table', 'ShipmentsListTable-TableRow-HeaderDateShipmentPlan');
            logger.info(`Planned Shipment Column Index: ${plannedShipmentColId}`);
    
            // Check if both columns are found
            if (urgencyColId !== false && plannedShipmentColId !== false) {
                logger.info('Both columns found. Checking table row ordering.');
                const sortedCorrect = await shortagePage.checkTableRowOrdering(page, 'ShipmentsListTable-Table', urgencyColId, plannedShipmentColId);
    
                // Log the return value
                logger.info('Check Table Row Ordering Result:', sortedCorrect);
    
                // Assert the result
                expect(sortedCorrect).toBeDefined();
                expect(sortedCorrect.success).toBe(true);
    
                if (!sortedCorrect.success) {
                    logger.info(`Error: ${sortedCorrect.message}`);
                }
            } else {
                const missingCol = urgencyColId === false ? 'Дата по срочности' : 'Дата план. отгрузки';
                throw new Error(`Column "${missingCol}" not found`);
            }

        }); 
    });
    test('Test Case - Verify Product Shortage Page search functionality LEFT table', async ({ page }) => {
        allure.label('severity', 'normal');
        allure.label('epic', 'Склад');
        allure.label('feature', 'Дефицит Продукции');
        allure.label('story', 'Verify row sort ordering');
        allure.description('Verify Product Shortage Page search functionality for LEFT table.');    
        const shortagePage = new CreateProductShortagePage(page);
        await allure.step('Step 1: Open the login page and login', async () => {
            logger.info('STEP 1: Open the login page and login'); 
            
            await performLogin(page, '001', 'Перов Д.А.', '54321');
            await page.click('button.btn.blues');

            // Wait for navigation to complete after login
        });        
        await allure.step('Step 2: Navigate to Склад.', async () => {   
            logger.info('STEP 2: Navigate to Склад.'); 
            // Navigate to the materials page
            await shortagePage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);
        });
        const selector = '[data-testid="Sclad-deficitProduction-deficitProduction"]';//Дефицит Продукции button on warehouse page
        await allure.step('Step 3: click Дефицит Продукции button', async () => {
            logger.info('STEP 3: click Дефицит Продукции button');
            // Define the selector for the element
           
            await shortagePage.findTable(selector);
        });        
        await allure.step('Step 4: Find if show left table button is visible and click it', async () => {
            logger.info('STEP 4: Find if show left table button is visible and click it');
            await page.waitForLoadState('networkidle');
            // Capture the number of columns from the checkTableColumns method
            const button = '[data-testid="DeficitIzd-ShipmentList-ShipmentsShow"]';
            const isVisible = await page.isVisible(button);
            if (isVisible){
                const tableSelector = '[data-testid="ShipmentsListTable-Table"]';
                await page.click('[data-testid="DeficitIzd-ShipmentList-ShipmentsShow"]');
                await page.waitForSelector(tableSelector, { state: 'visible' });
            }
        });  
                  
        await allure.step('Step 5: Check Search Functionality', async () => {
            const searchQuery = 'Обозначение';
            const tableId = 'deficit_table';
            const searchFieldId = 'Search-Cover-Input'; // Adjust as needed
            const searchFields = ['Обозначение', 'Наименование', 'Артикул']; // Adjust as needed
        
            // 5.1 Basic Search Functionality
            await allure.step('5.1: Input a search query and press Enter', async () => {
              await shortagePage.searchTable(searchQuery, `#${tableId}`);
            });
        
            // 5.2 Search with Different Fields
            await allure.step('5.2: Perform searches using different fields', async () => {
              for (const field of searchFields) {
                const results = page.locator(`[data-testid="Search-Result-${field}"]`);
                expect(await results.count()).toBeGreaterThan(0);
              }
            });
        
            // 5.3 Search History Dropdown
            await allure.step('5.3: Check search history functionality', async () => {
              await shortagePage.checkSearchHistory(page, tableId, searchFieldId, searchQuery);
            });
        
            // 5.4 Result Verification and Date Ordering
            await allure.step('5.4: Verify search results and their date ordering', async () => {
              const results = page.locator('[data-testid="Search-Results"]');
              expect(await results.count()).toBeGreaterThan(0);
        
              // Verify date ordering
              const dates = await results.evaluateAll(nodes => nodes.map(node => new Date(node.textContent || '')));
              const isSorted = dates.every((date, i) => i === 0 || date >= dates[i - 1]);
              expect(isSorted).toBe(true);
            });
        
            // 5.5 Boundary and Edge Cases
            await allure.step('5.5: Perform boundary and edge case tests', async () => {
              await shortagePage.performNegativeSearchTests(page, tableId, searchFieldId);
            });
        
            // 5.6 Performance Testing
            await allure.step('5.6: Measure the performance of the search functionality', async () => {
              const table = page.locator(`#${tableId}`);
              const searchTable = table.locator(`#${searchFieldId}`);
        
              const start = Date.now();
              await searchTable.fill(searchQuery);
              await searchTable.press('Enter');
              const results = page.locator('[data-testid="Search-Results"]');
              await results.waitFor();
              const end = Date.now();
              const timeTaken = end - start;
              console.log(`Time taken for search results: ${timeTaken}ms`);
            });
        
            // 5.7 Localization and Accessibility
            await allure.step('5.7: Verify localization and accessibility', async () => {
              const searchQueries = ['Обозначение', 'Название', 'Artículo', 'Name'];
              const table = page.locator(`#${tableId}`);
              const searchTable = table.locator(`#${searchFieldId}`);
        
              for (const query of searchQueries) {
                await searchTable.fill(query);
                await searchTable.press('Enter');
                const results = page.locator('[data-testid="Search-Results"]');
                expect(await results.count()).toBeGreaterThan(0);
              }
        
              // Verify accessibility
              const searchInput = page.locator(`#${searchFieldId}`);
              const ariaLabel = await searchInput.getAttribute('aria-label');
              expect(ariaLabel).toBeTruthy();
            });
        
            // 5.8 Security Considerations
            await allure.step('5.8: Test for security vulnerabilities', async () => {
              const table = page.locator(`#${tableId}`);
              const searchTable = table.locator(`#${searchFieldId}`);
        
              const sqlInjectionQuery = "' OR '1'='1";
              await searchTable.fill(sqlInjectionQuery);
              await searchTable.press('Enter');
              const results = page.locator('[data-testid="Search-Results"]');
              expect(await results.count()).toBe(0); // Expect no results or appropriate handling
        
              const xssQuery = "<script>alert('XSS')</script>";
              await searchTable.fill(xssQuery);
              await searchTable.press('Enter');
              expect(await page.isVisible('text=alert')).toBe(false); // Ensure alert is not triggered
            });
        
            // 5.9 Negative Testing
            await allure.step('5.9: Perform negative testing', async () => {
              await shortagePage.performNegativeSearchTests(page, tableId, searchFieldId);
            });
        
            // Additional: Execute search using the icon
            await allure.step('5.10: Verify search can be executed using the search icon', async () => {
              const table = page.locator(`#${tableId}`);
              const searchTable = table.locator(`#${searchFieldId}`);
              const searchIcon = page.locator('[data-testid="Search-Icon"]');
        
              await searchTable.fill(searchQuery);
              await searchIcon.click();
              const results = page.locator('[data-testid="Search-Results"]');
              expect(await results.count()).toBeGreaterThan(0);
            });
        
            // Additional: Validate search functionality with multiple filters
            await allure.step('5.11: Verify search works with multiple filters', async () => {
              const table = page.locator(`#${tableId}`);
              const searchTable = table.locator(`#${searchFieldId}`);
        
              await searchTable.fill(searchQuery);
              await searchTable.press('Enter');
              const results = page.locator('[data-testid="Search-Results"]');
              expect(await results.count()).toBeGreaterThan(0);
        
              const additionalFilter = page.locator('[data-testid="Additional-Filter"]');
              await additionalFilter.click();
              const filteredResults = page.locator('[data-testid="Filtered-Results"]');
              expect(await filteredResults.count()).toBeGreaterThan(0);
            });
        });
    });     
};