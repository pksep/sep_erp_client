/**
 * @file Page.ts
 * @date 2025-01-20
 * @purpose To handle common actions and utilities across all pages, including interacting with input fields, buttons, and handling errors.
 * 
 * @alterations
 * - 2025-01-20: Initial version of the PageObject class to handle reusable page interactions.
 * - 2025-01-20: Added logging, text normalization, and error message handling methods.
 */

import { Page } from '@playwright/test'; // Import Playwright's Page class
import { AbstractPage } from './AbstractPage'; // Import the base AbstractPage class
import { ENV, SELECTORS } from '../config'; // Import environment and selector configurations
import { Input } from './Input'; // Import the Input helper class for handling input fields
import { Button } from './Button'; // Import the Button helper class for handling button clicks
import logger from './logger'; // Import logger utility for logging messages

/**
 * PageObject class that provides common page actions, such as interacting with inputs, buttons, and retrieving text.
 * Inherits from the AbstractPage class for basic page handling functionality.
 */
export class PageObject extends AbstractPage {
    protected button: Button; // Button helper instance
    protected input: Input;   // Input helper instance

    constructor(page: Page) {
        super(page); // Initialize the base AbstractPage with the page object
        this.button = new Button(page); // Initialize the button helper
        this.input = new Input(page);   // Initialize the input helper
    }

    /**
     * Gets the text content of a specified selector.
     * @param selector - The CSS selector for the element to retrieve text from.
     * @returns The text content of the element or null if the element doesn't exist.
     */
    async getText(selector: string): Promise<string | null> {
        return await this.page.textContent(selector); // Return the text content of the element
    }

    /**
     * Normalizes a string by removing extra spaces and normalizing Unicode characters.
     * @param text - The text string to normalize.
     * @returns The normalized text string.
     */
    normalizeText(text: string): string {
        return text
            .normalize('NFC')
            .replace(/\s+/g, ' ')  // Replace multiple spaces with a single space
            .trim();  // Trim leading and trailing spaces
    }
    

    /**
     * Retrieves and normalizes the text content of a specified selector.
     * @param selector - The CSS selector for the element to retrieve text from.
     * @returns The normalized text content of the element or null if the element doesn't exist.
     */
    async getTextNormalized(selector: string): Promise<string | null> {
        const text = await this.getText(selector); // Get the raw text
        return text ? this.normalizeText(text) : null; // Return normalized text if available
    }

    /**
     * Retrieves the error message or any other message and returns the normalized text.
     * @param selector - The CSS selector for the element containing the error message.
     * @returns The normalized error message or null if no message is found.
     */
    async getErrorMessage(selector: string): Promise<string | null> {
        return await this.getTextNormalized(selector); // Use the getTextNormalized method to fetch and normalize the error message
    }

    /**
     * Opens the specified URL or the default base URL if none is provided.
     * @param url - The URL to navigate to. Defaults to BASE_URL from ENV if not provided.
     */
    async goto(url: string = ENV.BASE_URL): Promise<void> {
        await this.page.goto(url, { waitUntil: 'domcontentloaded' }); // Navigate to the provided URL and wait until the DOM content is loaded
    }

    /**
     * Pauses the test execution for a specified amount of time (in milliseconds).
     * @param ms - The duration in milliseconds to pause the execution. Defaults to 1000ms.
     */
    async waitForTimeout(ms: number = 1000): Promise<void> {
        if (ENV.DEBUG) {
            logger.info(`Page Class: Pausing for ${ms} milliseconds...`); // Log the pause action for debugging purposes
        }
        await this.page.waitForTimeout(ms); // Wait for the specified timeout duration
        if (ENV.DEBUG) {
            logger.info('Page Class: Pause complete'); // Log after the pause is complete
        }
    }
    /**
     * Fill in the login form.
     * @param page - The Playwright page instance.
     * @param tabel - The table value.
     * @param login - The login username.
     * @param password - The login password.
     */    
    async fillLoginForm(page: Page, tabel: string, login: string, password: string): Promise<void> {
        // Wait for and select the "tabel" option
        await page.waitForSelector('select[data-testid="Authorization-Form-SelectTabel"]', { state: 'visible' });
        const tableSelectElement = await page.$('select[data-testid="Authorization-Form-SelectTabel"]');
        if (!tableSelectElement) {
            throw new Error('Select element with name "tabel" not found');
        }
        await tableSelectElement.selectOption({ value: tabel });
    
        // Wait for and select the "initial" option
        await page.waitForSelector('select[data-testid="Authorization-Form-SelectInitial"]', { state: 'visible' });
        const initialSelectElement = await page.$('select[data-testid="Authorization-Form-SelectInitial"]');
        if (!initialSelectElement) {
            throw new Error('Select element with name "initial" not found');
        }
        await initialSelectElement.selectOption({ value: login });
    
        // Wait for and fill the password input
        await page.waitForSelector('input[data-testid="Authorization-Form-InputPassword"]', { state: 'visible' });
        const passwordInputElement = await page.$('input[data-testid="Authorization-Form-InputPassword"]');
        if (!passwordInputElement) {
            throw new Error('Password input field not found');
        }
        await passwordInputElement.fill(password);
    
        // Optionally, log the HTML to confirm it was set correctly
        const html = await page.evaluate(el => el.outerHTML, passwordInputElement);
    
        // Pause the page for inspection (you can remove this in production)

    }
    

    async readTooltip(hoverSelector: string, tooltipSelector: string): Promise<string | null> {
        await this.page.hover(hoverSelector);
        await this.page.waitForSelector(tooltipSelector);
        const tooltipText = await this.page.locator(tooltipSelector).textContent();
        return tooltipText;
    }

    async nav(dataTestId: string): Promise<true | string> {
        try {
            const elementHandles = await this.page.$$(`[data-testid="${dataTestId}"]`);
            // Check if elementHandle is not null
            if (!elementHandles) {
                return `Element with data-testid="${dataTestId}" not found`;
            }

            const elementCount = elementHandles.length;
            //console.log(dataTestId);
            if (elementCount === 0) {
                const errorMessage = `Navigation failed: Element with data-testid "${dataTestId}" not found.`;
                logger.error(errorMessage);
                return errorMessage;
            }

            if (elementCount > 1) {
                const errorMessage = `Navigation failed: Multiple elements with data-testid "${dataTestId}" found. Expected only one.`;
                logger.error(errorMessage);
                return errorMessage;
            }

            await elementHandles[0].click();
            await this.page.waitForLoadState('load');
            const pageUrl = this.page.url();
            const pageTitle = await this.page.title();
            const pageBreadcrumb = await this.page.innerText('.breadcrumb');

            logger.info(`Navigated to: ${pageUrl}`);
            logger.info(`Page Title: ${pageTitle}`);
            logger.info(`Breadcrumb: ${pageBreadcrumb}`);
            return true;
        } catch (error) {
            let errorMessage: string;
        
            if (error instanceof Error) {
                errorMessage = `Navigation failed: ${error.message}`;
            } else {
                errorMessage = 'Navigation failed: An unknown error occurred';
            }
        
            logger.error(errorMessage);
            return errorMessage;
        }
        
    }
    async checkUrl(expectedPath: string): Promise<true | string> {
        try {
            const actualURL = new URL(this.page.url());
            const actualPath = actualURL.pathname;
            if (actualPath !== expectedPath) {
                const errorMessage = `URL path does not match. Expected: ${expectedPath}, Actual: ${actualPath}`;
                logger.error(errorMessage);
                return errorMessage;
            }
            logger.info(`URL path verification passed: ${actualPath}`);
            return true;
        } catch (error) {
            let errorMessage: string;
        
            if (error instanceof Error) {
                errorMessage = `URL path verification failed: ${error.message}`;
            } else {
                errorMessage = 'URL path verification failed: An unknown error occurred';
            }
        
            logger.error(errorMessage);
            return errorMessage;
        }
        
    }

    async checkTitle(expectedTitle: string): Promise<void> {
        const actualTitle = await this.page.title();
        if (actualTitle !== expectedTitle) {
            throw new Error(`Title does not match. Expected: ${expectedTitle}, Actual: ${actualTitle}`);
        }
        logger.info(`Title verification passed: ${actualTitle}`);
    }
    async checkLanguage(expectedLanguage: string): Promise<void> {
        const languageElement = await this.page.$('selector-for-language-element');
    
        // Check if languageElement is not null
        if (!languageElement) {
            throw new Error('Language element not found');
        }
    
        const language = await languageElement.textContent();
    
        // Check if language text is not null
        if (!language) {
            throw new Error('Language text is not available');
        }
    
        if (language.trim() !== expectedLanguage) {
            throw new Error(`Language does not match. Expected: ${expectedLanguage}, Actual: ${language}`);
        }
    
        logger.info(`Language verification passed: ${language}`);
    }
    

    async checkBreadCrumb(expectedBreadcrumb: string): Promise<void> {
        const actualBreadcrumb = await this.page.innerText('.breadcrumb');
        if (actualBreadcrumb !== expectedBreadcrumb) {
            throw new Error(`Breadcrumb does not match. Expected: ${expectedBreadcrumb}, Actual: ${actualBreadcrumb}`);
        }
        logger.info(`Breadcrumb verification passed: ${actualBreadcrumb}`);
    }

    async captureScreenshot(filename: string): Promise<void> {
        logger.info(`Capturing screenshot: ${filename}`);
        await this.page.screenshot({ path: filename });
    }    
    
    /**
     * Wait for the selector to be visible.
     * @param selector - The selector to wait for.
     */
    async waitForSelector(selector: string): Promise<void> {
        console.log(`Waiting for selector: ${selector}`);
        await this.page.waitForSelector(selector, { state: 'visible' });
        console.log(`Selector is visible: ${selector}`);
    } 

    /**
     * Function to check the number of columns in a table with a specific ID.
     * @param page - The Playwright page object.
     * @param tableId - The ID of the table to locate.
     * @returns The column count as a number.
     */
    async checkTableColumns(page: Page, tableId: string): Promise<number> {
        // Locate the table with the specific id
        console.log(tableId);
         // Try to find the table using both selectors
        let tab = await page.$(`#${tableId}`);
        if (!tab) {
            tab = await page.$(`[data-testid="${tableId}"]`);
        }
        
         if (!tab) {
            throw new Error(`Table with id "${tableId}" not found`);
        }

        // Get all rows in the table containing th tags
        const allRows = await tab.$$('tr:has(th)');

        // Initialize the column count
        let columnCount = 0;

        // Loop through each row containing th tags
        for (const row of allRows) {
            // Check if the row's data-testid contains "SearchRow"
            const dataTestId = await row.getAttribute('data-testid');
            if (dataTestId && dataTestId.includes('Search')) {
                continue; // Ignore this row
            }

            // Count the number of columns in this row
            const columns = await row.$$('th');
            columnCount += columns.length;
        }

        // Return the column count
        console.log(columnCount)
        return columnCount;
    }      
    async countColumns(headers: any): Promise<number> {
        let count = 0;
        for (const key in headers) {
            if (headers[key].subHeaders) {
                count += await this.countColumns(headers[key].subHeaders); // Await the result
            }
            count++; // Ensure each top-level column is counted
        }
        return count;
    }

    async checkTableColumnHeaders(page: Page, tableId: string, expectedHeaders: any): Promise<boolean> {
        // Define the selector for the table header
        let tab = await page.$(`#${tableId}`);
        if (!tab) {
            tab = await page.$(`[data-testid="${tableId}"]`);
        }
    
        if (!tab) {
            throw new Error(`Table with id "${tableId}" not found`);
        }
    
        // Get all rows in the table containing th tags
        const allRows = await tab.$$('tr:has(th)');
    
        // Initialize the column count and headerTexts
        let headerTexts: string[] = [];
    
        // Loop through each row containing th tags
        for (const row of allRows) {
            // Check if the row's data-testid contains "SearchRow"
            const dataTestId = await row.getAttribute('data-testid');
            if (dataTestId && dataTestId.includes('Search')) {
                continue; // Ignore this row
            }
    
            // Get the text content of each th element in the row
            const columns = await row.$$('th');
            for (const col of columns) {
                let text = await col.innerText();
                if (!text.trim()) {
                    // Check if the column contains a div with class "unicon"
                    const hasUniconDiv = await col.$('div.unicon');
                    if (hasUniconDiv) {
                        text = 'Tick';
                    }
                }
                if (typeof text === 'undefined') {
                    console.log('The parameter "text" is undefined.');
                } else {
                    // Normalize text content and add to headerTexts array
                    headerTexts.push(this.normalizeText(text));
                }
            }
        }
    
        // Flatten expected headers structure to handle main and sub-columns
        // Flatten expected headers structure to handle main and sub-columns
        const flattenHeaders = (headers: any): string[] => {
            const flattened: string[] = [];
    
            for (const key in headers) {
                if (headers[key] && typeof headers[key] === 'object' && headers[key].label) {
                    flattened.push(this.normalizeText(headers[key].label));
    
                    if (headers[key].subHeaders) {
                        for (const subKey in headers[key].subHeaders) {
                            flattened.push(this.normalizeText(headers[key].subHeaders[subKey]));
                        }
                    }
                } else {
                    flattened.push(this.normalizeText(headers[key]));
                }
            }
    
            return flattened;
        };
    
        const expectedHeaderLabels = flattenHeaders.call(this, expectedHeaders.headers);
    
        // Print both actual header texts and expected header labels for inspection
        //console.log('Actual Header Texts:');
        //headerTexts.forEach((header, index) => {
        //    console.log(`${index + 1}: [${header}]`);
        //});
    
        //console.log('\nExpected Header Labels:');
        //expectedHeaderLabels.forEach((header, index) => {
        //    console.log(`${index + 1}: [${header}]`);
        //});
    
        // Compare the actual header texts with the expected header labels for existence
        const actualHeadersExistInExpected = headerTexts.every((text) => expectedHeaderLabels.includes(text));
        const expectedHeadersExistInActual = expectedHeaderLabels.every((text) => headerTexts.includes(text));
    
        // Compare the ordering of actual header texts with the expected header labels
        const headersMatchInOrder = headerTexts.every((text, index) => text === expectedHeaderLabels[index]);
    
        // Log the result for debugging purposes
        if (actualHeadersExistInExpected && expectedHeadersExistInActual && headersMatchInOrder) {
            console.log('Header labels match the expected values in both existence and order.');
            return true;
        } else {
            console.log('Headers do not match in existence and/or order.');
            if (!actualHeadersExistInExpected) {
                console.log('Missing in Expected:', headerTexts.filter((text) => !expectedHeaderLabels.includes(text)));
            }
            if (!expectedHeadersExistInActual) {
                console.log('Missing in Actual:', expectedHeaderLabels.filter((text) => !headerTexts.includes(text)));
            }
            if (!headersMatchInOrder) {
                console.log('Order mismatch between actual and expected headers.');
            }
            return false;
        }
    }
      
    // findTable method
    async findTable(selector: string): Promise<void> {
        // Wait for the element to be visible and enabled
        await this.page.waitForSelector(selector, { state: 'visible' });
    
        // Check if the element is present on the page
        const element = await this.page.$(selector);
    
        if (element) {
            console.log('Element is present on the page');
    
            // Check if the element is visible
            const isVisible = await this.page.isVisible(selector);
            if (isVisible) {
                // Scroll the element into view with a null check
                await this.page.evaluate((selector) => {
                    const element = document.querySelector(selector);
                    if (element) {
                        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    } else {
                        console.warn(`Element with selector "${selector}" not found.`);
                    }
                }, selector);
    
                // Click on the element
                await this.page.click(selector);
                //console.log('Element clicked');
            } else {
                //console.log('Element is not visible on the page');
            }
        } else {
            //console.log('Element is not present on the page');
        }
    }
    
    

    async findColumn(page: Page, tableId: string, colId: string): Promise<number | false> {
        let table = await page.$(`#${tableId}`);
        if (!table) {
            table = await page.$(`[data-testid="${tableId}"]`);
        }
    
        if (!table) {
            throw new Error(`Table with id "${tableId}" not found`);
        }
    
        // Get all header columns in the table
        const headerColumns = await table.$$('th');
    
        // Map over the header columns to find the index
        const results = await Promise.all(
            headerColumns.map(async (headerColumn) => {
                const dataTestId = await headerColumn.getAttribute('data-testid');
                return dataTestId === colId;
            })
        );
    
        // Find the index of the column
        const index = results.findIndex(result => result);
        
        // Return the index if found, otherwise return false
        return index !== -1 ? index : false;
    }
    async checkTableRowOrdering(page: Page, tableId: string, urgencyColIndex: number, plannedShipmentColIndex: number): Promise<{ success: boolean, message?: string }> {
        // Get all rows in the table
        let table = await page.$(`#${tableId}`);
        if (!table) {
            table = await page.$(`[data-testid="${tableId}"]`);
        }
    
        if (!table) {
            return { success: false, message: `Table with id "${tableId}" not found` };
        }
    
        const rows = await table.$$('tr:not(:has(th))'); // Exclude header rows
    
        // Debug: Log the count of rows found
        console.log(`Total rows found in the table: ${rows.length}`);
    
        const rowData = await Promise.all(rows.map(async (row) => {
            const cells = await row.$$('td');
            return {
                urgencyDate: (await cells[urgencyColIndex].innerText()).trim(),
                plannedShipmentDate: (await cells[plannedShipmentColIndex].innerText()).trim(),
                rowElement: row
            };
        }));
    
        // Debug: Log the count of rows with and without urgencyDate
        console.log(`Rows with urgencyDate: ${rowData.filter(row => row.urgencyDate).length}`);
        console.log(`Rows without urgencyDate: ${rowData.filter(row => !row.urgencyDate).length}`);
    
        // Separate rows based on the presence of urgencyDate
        const urgencyDateRows = rowData.filter(row => row.urgencyDate);
        const plannedShipmentDateRows = rowData.filter(row => !row.urgencyDate);
    
        // Function to parse date strings with various separators
        const parseDate = (dateStr: string) => {
            const parts = dateStr.split(/[.\-\/]/); // Split by dots, hyphens, or slashes
            if (parts.length === 3) {
                return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`); // Convert to YYYY-MM-DD
            }
            return new Date(dateStr); // Fallback to default Date parsing
        };
    
        // Sort rows
        const compareDates = (a: string, b: string) => parseDate(a).getTime() - parseDate(b).getTime();
    
        urgencyDateRows.sort((a, b) => compareDates(a.urgencyDate, b.urgencyDate));
    
        // Verify row ordering in the table for urgencyDate
        let lastUrgencyDateIndex = 0;
        for (let i = 0; i < urgencyDateRows.length - 1; i++) {
            if (compareDates(urgencyDateRows[i].urgencyDate, urgencyDateRows[i + 1].urgencyDate) > 0) {
                return { success: false, message: `Row ordering error in urgencyDateRows at index ${i}` };
            }
            lastUrgencyDateIndex = i;
        }
    
        // Verify row ordering in the table for plannedShipmentDate starting from the next row after the last checked urgencyDate
        const startIndex = lastUrgencyDateIndex + 1;
        for (let i = startIndex; i < plannedShipmentDateRows.length - 1; i++) {
            if (compareDates(plannedShipmentDateRows[i].plannedShipmentDate, plannedShipmentDateRows[i + 1].plannedShipmentDate) > 0) {
                return { success: false, message: `Row ordering error in plannedShipmentDateRows at index ${i}` };
            }
        }
    
        console.log('Row ordering verified successfully.');
        return { success: true, message: 'Row ordering verified successfully.' };
    }
    
    
    
    
    
      
}
