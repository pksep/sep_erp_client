import { test, expect,ElementHandle } from '@playwright/test';
import { runTC000, performLogin } from './TC000.spec'; // Adjust the import path as necessary
import { CreateProductShortagePage } from '../pages/ProductShortagePage'; 
import { ENV, SELECTORS } from '../config'; // Import the configuration
import testData from '../testdata/DD18-T2.json'; // Import your test data
import testData2 from '../testdata/DD18-T1.json'; // Import your test data
import logger from '../lib/logger';
import { allure } from 'allure-playwright';

export const runP002 = () => {
    logger.info(`Starting test: Verify Product Shortage Page Functionality`);

    test.skip('Test Case - Verify Product Shortage Page Column Count and Order Check for RIGHT table', async ({ page }) => {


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
    test.skip('Test Case - Verify Product Shortage Page Column Count and Order Check for LEFT table', async ({ page }) => {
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
    test.skip('Test Case - Verify Product Shortage Page Column header values Check for RIGHT table', async ({ page }) => {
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

    test.skip('Test Case - Verify Product Shortage Page Column header values Check for LEFT table', async ({ page }) => {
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


    test.skip('Test Case - Verify Product Shortage Page Row Ordering for RIGHT table', async ({ page }) => {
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
    test.skip('Test Case - Verify Product Shortage Page Row Ordering for LEFT table', async ({ page }) => {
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
            const tableId = 'ShipmentsListTable-Table';
            const searchFieldId = 'Search-Cover-Input'; // Adjust as needed
            const searchFields = ['ShipmentsListTable-TableRow-HeaderOrder']; // Adjust as needed

            await allure.step('5.1: Reset Filters', async () => {
                // Reset filters on the page
                await shortagePage.clickButton(' Сбросить все фильтры ', '[data-testid="DeficitIzd-ShipmentList-ClearFilters"]');
            });
            // Find column IDs for specified search fields
            const columnIds: number[] = [];
            await allure.step('5.2: Determine searchable columns', async () => {
                for (const field of searchFields) {
                const columnId = await shortagePage.findColumn(page, tableId, field);
                if (columnId !== false) {
                    columnIds.push(columnId);
                } else {
                    // Handle the case where the column is not found
                    console.warn(`Column not found for field: ${field}`);
                }
                }
            });
            let firstRowData: string[] = [];
            await allure.step('5.3: Extract text from searchable columns of the first valid row for testing data', async () => {
                let rowIndex = 1;
                let found = false;
            
                while (!found) {
                    const row = await page.locator(`[data-testid="${tableId}"] tbody tr:nth-child(${rowIndex})`);
                    const cells = await row.locator('td');
                    const cellCount = await cells.count();
            
                    if (cellCount > 0) {
                        found = true;
                        for (const columnId of columnIds) {
                            if (columnId < cellCount) {
                                const cellValue = await cells.nth(columnId).innerText();
                                firstRowData.push(cellValue);
                            } else {
                                console.warn(`Column index ${columnId} is out of bounds for row ${rowIndex}`);
                            }
                        }
                    } else {
                        rowIndex++;
                    }
            
                    if (rowIndex > await page.locator(`[data-testid="${tableId}"] tbody tr`).count()) {
                        console.error('No valid rows found');
                        break;
                    }
                }
            });



            for (let i = 0; i < firstRowData.length; i++) {
                await allure.step(`5.4: Testing search results for text ${firstRowData[i]}`, async () => {
                    const searchValue = firstRowData[i];

                    await allure.step(`5.4.1: Reset the page before checking results`, async () => {
                        // Perform search using the first cell's value
                        await page.reload({ waitUntil: 'networkidle' });
                        const button = '[data-testid="DeficitIzd-ShipmentList-ShipmentsShow"]';
                        const isVisible = await page.isVisible(button);
                        if (isVisible) {
                            const tableSelector = '[data-testid="ShipmentsListTable-Table"]';
                            await page.click(button);
                            await page.waitForSelector(tableSelector, { state: 'visible' });
                        }
                    });

                    await allure.step(`5.4.2: Performing search with ${searchValue}`, async () => {
                        await shortagePage.searchTable(searchValue, `[data-testid="${tableId}"]`);
                        await shortagePage.waitingTableBody(`[data-testid="${tableId}"]`);
                    });

                    let validRows: ElementHandle<Element>[] = [];
                    let rowCount = 0;

                    await allure.step(`5.4.3: Retrieve results`, async () => {
                        const allRows = await page.locator(`[data-testid="${tableId}"] tbody tr`).elementHandles() as ElementHandle<Element>[];
                        const headerRows: ElementHandle<Element>[] = [];

                        for (const row of allRows) {
                            const thCount = await row.$$('th');
                            if (thCount.length > 0) {
                                headerRows.push(row);
                            }
                        }

                        validRows = allRows.filter(row => !headerRows.includes(row));
                        rowCount = validRows.length;
                        logger.info(`Total header rows found: ${headerRows.length}`);
                        logger.info(`Total valid rows found: ${rowCount}`);
                    });

                    await allure.step(`5.4.4: Confirm results are valid`, async () => {
                        // Log the HTML content of each valid row
                        for (let j = 0; j < rowCount; j++) {
                            const rowHtml = await validRows[j].evaluate(node => (node as HTMLElement).outerHTML);
                            logger.info(`Row ${j + 1} HTML:`, rowHtml);

                            // Uncomment the following line to make the test fail for testing purposes
                            // await validRows[j].$eval(`td:nth-child(${columnIds[0] + 1})`, node => (node as HTMLElement).innerText = 'Invalid Value');

                            // Verify that all results contain the search value in the respective column
                            const cellValue = await validRows[j].$eval(`td:nth-child(${columnIds[0] + 1})`, node => (node as HTMLElement).innerText);
                            expect(cellValue).toContain(searchValue);
                        }
                    });

                    await allure.step(`5.4.5: Confirm search input contains search text`, async () => {
                        logger.info(`5.4.5: Confirm search input contains search text`);
                        const searchInputSelector = '[data-testid="Search-Cover-Input"]'; // Update this selector to match your search input element
                        const inputValue = await page.$eval(searchInputSelector, input => (input as HTMLInputElement).value);
                        //expect(inputValue).toBe(searchValue);
                    });
                });
            }

            logger.info("finished result checking");

            // 5.5 Search History Dropdown
            await allure.step('5.5: Check search history functionality', async () => {
              await shortagePage.checkSearchHistory(page, tableId, searchFieldId, firstRowData);
            });
          
          
            // 5.6 Boundary and Edge Cases
            await allure.step('5.6: Perform boundary and edge case tests', async () => {
              await shortagePage.performNegativeSearchTests(page, tableId, searchFieldId);
            });
          
            // 5.7 Performance Testing
            await allure.step('5.7: Measure the performance of the search functionality', async () => {
              const table = page.locator(`[data-testid="${tableId}"]`);
              const searchTable = table.locator(`[data-testid="${searchFieldId}"]`);
          
              const start = Date.now();
              console.log(searchQuery);
              await searchTable.fill(searchQuery);
              await searchTable.press('Enter');
              const results = await page.locator('[data-testid="ShipmentsListTable-orderRow"]');
              //await results.waitFor();
              const end = Date.now();
              const timeTaken = end - start;
              console.log(`Time taken for search results: ${timeTaken}ms`);
            });
          
            // 5.8 // Verify accessibility
            await allure.step('5.8: Verify Accessibility', async () => {
              const table = page.locator(`[data-testid="${tableId}"]`);
              const searchInput = page.locator(`[data-testid="${searchFieldId}"]`);
              const ariaLabel = await searchInput.getAttribute('aria-label');
              //expect(ariaLabel).toBeTruthy();
            });
          
            // 5.9 Security Considerations
            await allure.step('5.9: Test for security vulnerabilities', async () => {
                const table = page.locator(`[data-testid="${tableId}"]`);
                const searchTable = table.locator(`[data-testid="${searchFieldId}"]`);

                // Function to filter out rows with `th` elements
                async function getValidRows(): Promise<ElementHandle<Element>[]> {
                    const allRows = await table.locator('tbody tr').elementHandles() as ElementHandle<Element>[];
                    const validRows: ElementHandle<Element>[] = [];
                    
                    for (const row of allRows) {
                        const thCount = await row.$$('th');
                        if (thCount.length === 0) {
                            validRows.push(row);
                        }
                    }
                    return validRows;
                }

                // SQL Injection Test
                const sqlInjectionQuery = "' OR '1'='1";
                await searchTable.fill(sqlInjectionQuery);
                await searchTable.press('Enter');
                await page.waitForTimeout(2000); // Wait for results to update
                const validRowsAfterSqlInjection = await getValidRows();
                expect(validRowsAfterSqlInjection.length).toBe(0); // Expect no valid rows or appropriate handling

                // XSS Test
                const xssQuery = "<script>alert('XSS')</script>";
                await searchTable.fill(xssQuery);
                await searchTable.press('Enter');
                await page.waitForTimeout(2000); // Wait for results to update
                const validRowsAfterXss = await getValidRows();
                
                expect(validRowsAfterXss.length).toBe(0); // Expect no valid rows or appropriate handling
            });

            // Additional: Execute search using the icon
            await allure.step('5.12: Verify search can be executed using the search icon', async () => {
              const table = page.locator(`[data-testid="${tableId}"]`);
              const searchTable = table.locator(`[data-testid="${searchFieldId}"]`);
              const searchIcon = page.locator('[data-testid="Search-Icon"]');
          
              await searchTable.fill(searchQuery);
              await searchIcon.click();
              const results = page.locator('[data-testid="Search-Results"]');
              expect(await results.count()).toBeGreaterThan(0);
            });
          
            // Additional: Validate search functionality with multiple filters
            await allure.step('5.13: Verify search works with multiple filters', async () => {
              const table = page.locator(`[data-testid="${tableId}"]`);
              const searchTable = table.locator(`[data-testid="${searchFieldId}"]`);
          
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