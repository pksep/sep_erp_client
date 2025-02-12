/**
 * @file Page.ts
 * @date 2025-01-20
 * @purpose To handle common actions and utilities across all pages, including interacting with input fields, buttons, and handling errors.
 *
 * @alterations
 * - 2025-01-20: Initial version of the PageObject class to handle reusable page interactions.
 * - 2025-01-20: Added logging, text normalization, and error message handling methods.
 */

import { Page, expect, Locator } from '@playwright/test'; // Import Playwright's Page class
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
  protected input: Input; // Input helper instance

  constructor(page: Page) {
    super(page); // Initialize the base AbstractPage with the page object
    this.button = new Button(page); // Initialize the button helper
    this.input = new Input(page); // Initialize the input helper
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
      .replace(/\s+/g, ' ') // Replace multiple spaces with a single space
      .trim(); // Trim leading and trailing spaces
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

  async fillLoginForm(
    page: Page,
    tabel: string,
    login: string,
    password: string
  ): Promise<void> {
    const delay = (ms: number) =>
      new Promise(resolve => setTimeout(resolve, ms));

    // Wait for and select the "tabel" option
    await delay(1000);
    await page.waitForSelector(
      'select[data-testid="Authorization-Form-SelectTabel"]',
      { state: 'visible' }
    );

    const tableSelectElement = await page.$(
      'select[data-testid="Authorization-Form-SelectTabel"]'
    );
    if (!tableSelectElement) {
      throw new Error('Select element with name "tabel" not found');
    }
    await tableSelectElement.selectOption({ value: tabel });

    // Wait for and select the "initial" option
    await page.waitForSelector(
      'select[data-testid="Authorization-Form-SelectInitial"]',
      { state: 'visible' }
    );
    const initialSelectElement = await page.$(
      'select[data-testid="Authorization-Form-SelectInitial"]'
    );
    if (!initialSelectElement) {
      throw new Error('Select element with name "initial" not found');
    }
    await initialSelectElement.selectOption({ value: login });

    // Wait for and fill the password input
    await page.waitForSelector(
      'input[data-testid="Authorization-Form-InputPassword"]',
      { state: 'visible' }
    );
    const passwordInputElement = await page.$(
      'input[data-testid="Authorization-Form-InputPassword"]'
    );
    if (!passwordInputElement) {
      throw new Error('Password input field not found');
    }
    await passwordInputElement.fill(password);

    // Optionally, log the HTML to confirm it was set correctly
    const html = await page.evaluate(el => el.outerHTML, passwordInputElement);

    // Pause the page for inspection (you can remove this in production)
  }

  async readTooltip(
    hoverSelector: string,
    tooltipSelector: string
  ): Promise<string | null> {
    await this.page.hover(hoverSelector);
    await this.page.waitForSelector(tooltipSelector);
    const tooltipText = await this.page.locator(tooltipSelector).textContent();
    return tooltipText;
  }

  async nav(dataTestId: string): Promise<true | string> {
    try {
      const elementHandles = await this.page.$$(
        `[data-testid="${dataTestId}"]`
      );
      // Check if elementHandle is not null
      if (!elementHandles) {
        return `Element with data-testid="${dataTestId}" not found`;
      }

      const elementCount = elementHandles.length;
      //logger.info(dataTestId);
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
        errorMessage =
          'URL path verification failed: An unknown error occurred';
      }

      logger.error(errorMessage);
      return errorMessage;
    }
  }

  async checkTitle(expectedTitle: string): Promise<void> {
    const actualTitle = await this.page.title();
    if (actualTitle !== expectedTitle) {
      throw new Error(
        `Title does not match. Expected: ${expectedTitle}, Actual: ${actualTitle}`
      );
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
      throw new Error(
        `Language does not match. Expected: ${expectedLanguage}, Actual: ${language}`
      );
    }

    logger.info(`Language verification passed: ${language}`);
  }

  async checkBreadCrumb(expectedBreadcrumb: string): Promise<void> {
    const actualBreadcrumb = await this.page.innerText('.breadcrumb');
    if (actualBreadcrumb !== expectedBreadcrumb) {
      throw new Error(
        `Breadcrumb does not match. Expected: ${expectedBreadcrumb}, Actual: ${actualBreadcrumb}`
      );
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
    logger.info(`Waiting for selector: ${selector}`);
    await this.page.waitForSelector(selector, { state: 'visible' });
    logger.info(`Selector is visible: ${selector}`);
  }

  /**
   * Function to check the number of columns in a table with a specific ID.
   * @param page - The Playwright page object.
   * @param tableId - The ID of the table to locate.
   * @returns The column count as a number.
   */
  async checkTableColumns(page: Page, tableId: string): Promise<number> {
    // Locate the table with the specific id
    logger.info(tableId);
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
    logger.info(columnCount);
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

  async checkTableColumnHeaders(
    page: Page,
    tableId: string,
    expectedHeaders: any
  ): Promise<boolean> {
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
          logger.info('The parameter "text" is undefined.');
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
        if (
          headers[key] &&
          typeof headers[key] === 'object' &&
          headers[key].label
        ) {
          flattened.push(this.normalizeText(headers[key].label));

          if (headers[key].subHeaders) {
            for (const subKey in headers[key].subHeaders) {
              flattened.push(
                this.normalizeText(headers[key].subHeaders[subKey])
              );
            }
          }
        } else {
          flattened.push(this.normalizeText(headers[key]));
        }
      }

      return flattened;
    };

    const expectedHeaderLabels = flattenHeaders.call(
      this,
      expectedHeaders.headers
    );

    // Print both actual header texts and expected header labels for inspection
    //logger.info('Actual Header Texts:');
    //headerTexts.forEach((header, index) => {
    //    logger.info(`${index + 1}: [${header}]`);
    //});

    //logger.info('\nExpected Header Labels:');
    //expectedHeaderLabels.forEach((header, index) => {
    //    logger.info(`${index + 1}: [${header}]`);
    //});

    // Compare the actual header texts with the expected header labels for existence
    const actualHeadersExistInExpected = headerTexts.every(text =>
      expectedHeaderLabels.includes(text)
    );
    const expectedHeadersExistInActual = expectedHeaderLabels.every(text =>
      headerTexts.includes(text)
    );

    // Compare the ordering of actual header texts with the expected header labels
    const headersMatchInOrder = headerTexts.every(
      (text, index) => text === expectedHeaderLabels[index]
    );

    // Log the result for debugging purposes
    if (
      actualHeadersExistInExpected &&
      expectedHeadersExistInActual &&
      headersMatchInOrder
    ) {
      logger.info(
        'Header labels match the expected values in both existence and order.'
      );
      return true;
    } else {
      logger.info('Headers do not match in existence and/or order.');
      if (!actualHeadersExistInExpected) {
        logger.info(
          'Missing in Expected:',
          headerTexts.filter(text => !expectedHeaderLabels.includes(text))
        );
      }
      if (!expectedHeadersExistInActual) {
        logger.info(
          'Missing in Actual:',
          expectedHeaderLabels.filter(text => !headerTexts.includes(text))
        );
      }
      if (!headersMatchInOrder) {
        logger.info('Order mismatch between actual and expected headers.');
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
      logger.info('Element is present on the page');

      // Check if the element is visible
      const isVisible = await this.page.isVisible(selector);
      if (isVisible) {
        // Scroll the element into view with a null check
        await this.page.evaluate(selector => {
          const element = document.querySelector(selector);
          if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'center' });
          } else {
            console.warn(`Element with selector "${selector}" not found.`);
          }
        }, selector);

        // Click on the element
        await this.page.click(selector);
        //logger.info('Element clicked');
      } else {
        //logger.info('Element is not visible on the page');
      }
    } else {
      //logger.info('Element is not present on the page');
    }
  }

  async findColumn(
    page: Page,
    tableId: string,
    colId: string
  ): Promise<number | false> {
    console.log('Task started: Finding table and printing header rows HTML.');

    // Find the table with data-testid = tableId, if not found, look for id = tableId
    let table = await page.$(`[data-testid="${tableId}"]`);
    if (!table) {
      table = await page.$(`#${tableId}`);
    }

    if (!table) {
      console.error(`Table with data-testid or id "${tableId}" not found.`);
      return false;
    }

    console.log(`Table with data-testid or id "${tableId}" found.`);

    // Find all rows within the table head
    const headerRows = await table.$$('thead tr');

    // Filter out rows that do not contain any th elements
    const filteredHeaderRows = [];
    for (const row of headerRows) {
      const thElements = await row.$$('th');
      if (thElements.length > 0) {
        filteredHeaderRows.push(row);
      }
    }

    // Log the HTML content of the filtered rows and the row count
    console.log(
      `Extracted ${filteredHeaderRows.length} row(s) with header information.`
    );
    for (let rowIndex = 0; rowIndex < filteredHeaderRows.length; rowIndex++) {
      const row = filteredHeaderRows[rowIndex];
      const rowHtml = await row.evaluate(node => node.innerHTML);
      logger.info(`Row ${rowIndex} HTML: ${rowHtml}<br>`);
    }

    if (filteredHeaderRows.length >= 2) {
      const firstRowHeaders = await filteredHeaderRows[0].$$('th');
      const secondRowHeaders = await filteredHeaderRows[1].$$('th');

      // Identify the starting column and span in the second row
      let startColumn = -1;
      let spanCount = 0;
      for (let i = 0; i < secondRowHeaders.length; i++) {
        const headerText = await secondRowHeaders[i].evaluate(
          node => node.innerText
        );
        const hasUniconDiv =
          (await secondRowHeaders[i].$('div.unicon')) !== null;

        if (headerText.trim() !== '' || hasUniconDiv) {
          if (startColumn === -1) {
            startColumn = i;
          }

          if (hasUniconDiv) {
            await secondRowHeaders[i].evaluate(node => {
              node.innerHTML = 'Tick';
              node.classList.add('center');
            });
          }

          spanCount++;
          logger.info(
            `Column ${i} contains data: "${headerText}" or is replaced with "Tick"`
          );
        }
      }

      logger.info(
        `Data starts at column number: ${startColumn} and spans ${spanCount} columns.`
      );

      // Create a new merged header row element
      const mergedHeaderRow = await page.evaluateHandle(() => {
        const tr = document.createElement('tr');
        return tr;
      });

      // Merge the two rows
      for (let i = 0; i < firstRowHeaders.length; i++) {
        let column = firstRowHeaders[i];
        if (i >= startColumn && i < startColumn + spanCount) {
          column = secondRowHeaders[i - startColumn];
        }
        await page.evaluate(
          ({ tr, column }) => {
            tr.appendChild(column);
          },
          { tr: mergedHeaderRow, column }
        );
      }

      logger.info('Merged header row element created.');

      // Get the updated headers from the merged row
      const updatedHeaders = await mergedHeaderRow.$$('th');

      // Log the new list of columns in the merged header row
      logger.info('New merged row headers:');
      for (let i = 0; i < updatedHeaders.length; i++) {
        const headerHtml = await updatedHeaders[i].evaluate(
          node => node.outerHTML
        );
        logger.info(`Column ${i}: ${headerHtml}`);
      }

      // Find the column index with the specified data-testid
      let colIndex = -1;
      for (let i = 0; i < updatedHeaders.length; i++) {
        const headerDataTestId = await updatedHeaders[i].evaluate(node =>
          node.getAttribute('data-testid')
        );
        logger.info(`Column ${i} data-testid: ${headerDataTestId}`);
        if (headerDataTestId === colId) {
          colIndex = i;
          logger.info(
            `Column with data-testid "${colId}" found at index: ${colIndex}`
          );
          break;
        }
      }

      if (colIndex === -1) {
        console.error(`Column with data-testid "${colId}" not found.`);
        return false;
      }

      logger.info(`Column index with data-testid "${colId}": ${colIndex}`);
      return colIndex;
    }

    console.error('Not enough header rows found.');
    return false;
  }

  async checkTableRowOrdering(
    page: Page,
    tableId: string,
    urgencyColIndex: number,
    plannedShipmentColIndex: number
  ): Promise<{ success: boolean; message?: string }> {
    // Get all rows in the table
    logger.info(urgencyColIndex);

    let table = await page.$(`#${tableId}`);
    if (!table) {
      table = await page.$(`[data-testid="${tableId}"]`);
    }

    if (!table) {
      return {
        success: false,
        message: `Table with id "${tableId}" not found`
      };
    }

    // Get all rows in the table excluding the header rows
    const rows = await table.$$('tbody tr');

    // Debug: Log the count of rows found
    logger.info(`Total rows found in the table: ${rows.length}`);

    const rowData = await Promise.all(
      rows.map(async (row, rowIndex) => {
        const cells = await row.$$('td');

        // Log all column content for the current row
        for (let colIndex = 0; colIndex < cells.length; colIndex++) {
          const cellContent = await cells[colIndex].innerText();
          logger.info(`Row ${rowIndex}, Column ${colIndex}: "${cellContent}"`);
        }

        // Ensure the cells at the specified column indices exist
        const urgencyDate = cells[urgencyColIndex]
          ? (await cells[urgencyColIndex].innerText()).trim()
          : '';
        const plannedShipmentDate = cells[plannedShipmentColIndex]
          ? (await cells[plannedShipmentColIndex].innerText()).trim()
          : '';

        // Log the content of the columns
        logger.info(
          `Row ${rowIndex}: urgencyDate="${urgencyDate}", plannedShipmentDate="${plannedShipmentDate}"`
        );

        return {
          urgencyDate: urgencyDate === '-' ? '' : urgencyDate,
          plannedShipmentDate:
            plannedShipmentDate === '-' ? '' : plannedShipmentDate,
          rowElement: row
        };
      })
    );

    // Debug: Log the count of rows with and without urgencyDate
    logger.info(
      `Rows with urgencyDate: ${rowData.filter(row => row.urgencyDate).length}`
    );
    logger.info(
      `Rows without urgencyDate: ${rowData.filter(row => !row.urgencyDate).length}`
    );

    // Function to parse date strings with various separators
    const parseDate = (dateStr: string): Date => {
      const parts = dateStr.split(/[.\-\/]/); // Split by dots, hyphens, or slashes
      if (parts.length === 3) {
        return new Date(`${parts[2]}-${parts[1]}-${parts[0]}`); // Convert to YYYY-MM-DD
      }
      return new Date(dateStr); // Fallback to default Date parsing
    };

    // Sort rows
    const compareDates = (a: string, b: string) =>
      parseDate(a).getTime() - parseDate(b).getTime();

    // Verify row ordering for urgencyDate
    let lastUrgencyDateIndex = -1;
    for (let i = 0; i < rowData.length; i++) {
      if (rowData[i].urgencyDate) {
        if (
          lastUrgencyDateIndex >= 0 &&
          compareDates(
            rowData[lastUrgencyDateIndex].urgencyDate,
            rowData[i].urgencyDate
          ) > 0
        ) {
          return {
            success: false,
            message: `Row ordering error in urgencyDate at index ${i}`
          };
        }
        lastUrgencyDateIndex = i;
      } else {
        break; // Exit the loop once we encounter a row with an empty urgencyDate
      }
    }

    // Verify row ordering for plannedShipmentDate starting from the next row after the last checked urgencyDate
    for (let i = lastUrgencyDateIndex + 1; i < rowData.length; i++) {
      if (rowData[i].plannedShipmentDate) {
        if (
          i > lastUrgencyDateIndex + 1 &&
          compareDates(
            rowData[i - 1].plannedShipmentDate,
            rowData[i].plannedShipmentDate
          ) > 0
        ) {
          return {
            success: false,
            message: `Row ordering error in plannedShipmentDate at index ${i}`
          };
        }
      }
    }

    logger.info('Row ordering verified successfully.');
    return { success: true, message: 'Row ordering verified successfully.' };
  }

  /**  Нажатие на кнопку
   * @param textButton - текст в кнопке
   * @param locator - локатор селектора [data-testid=**] или класс
   */
  async clickButton(textButton: string, locator: string) {
    const button = this.page.locator(locator, { hasText: textButton });
    await expect(button).toHaveText(textButton);
    await expect(button).toBeVisible();

    await button.click();
  }

  /**  Уведомелние об успешности с проверкой номер заказа в тексте
   * @param orderNumber - проверяем, что в теле сообщения об успехи есть данный текст
   */
  async getMessage(orderNumber: string) {
    const successMessageLocator = this.page.locator(
      '[data-testid="InformFolder-MessageType-Paragraph"]'
    );
    await expect(successMessageLocator).toBeVisible();

    const successMessageText =
      (await successMessageLocator.textContent()) || '';
    expect(successMessageText).toContain(orderNumber);
  }

  // Закрываем уведомление об успешности
  async closeSuccessMessege() {
    const successMessageLocator = this.page.locator(
      '[data-testid="InformFolder-MessageType-DestroyDiv"] .unicon'
    );
    await expect(successMessageLocator).toBeVisible();
    await successMessageLocator.click();
  }

  /**  Поиск в основой таблице
   * @param nameSearch - имя которое вводим в поиск таблицы и осуществляем поиск
   * @param locator - локатор селектора [data-testid=**]
   */
  async searchTable(nameSearch: string, locator: string) {
    const table = this.page.locator(locator);
    const searchTable = table
      .locator('[data-testid="Search-Cover-Input"]')
      .nth(0);
    await searchTable.fill(nameSearch);
    expect(await searchTable.inputValue()).toBe(nameSearch);
    await searchTable.press('Enter');
  }

  /**  Ожидание тела таблицы
   * @param locator - локатор селектора [data-testid=**]
   */
  async waitingTableBody(locator: string) {
    const locatorTable = this.page.locator(locator);

    await this.page.waitForSelector(`${locator} tbody tr`, {
      state: 'visible'
    });
  }

  async checkHeader(header: string, url: string) {
    const checkHeader = this.page.locator(url);
    await expect(checkHeader.locator('h3').nth(0)).toHaveText(header);
  }

  /** Проверка текущей даты в локаторе
   * @param locator - локатор селектора [data-testid=**]
   */
  async checkCurrentDate(locator: string) {
    const orderDateValueSelector = locator;
    await this.page.waitForSelector(orderDateValueSelector, {
      state: 'visible'
    });

    const orderDateText = await this.page
      .locator(orderDateValueSelector)
      .textContent();

    if (!orderDateText) {
      throw new Error('Не удалось получить текст даты из локатора.');
    }

    const trimmedDateText = orderDateText.trim();
    console.log(`Текущая дата из локатора: ${trimmedDateText}`);

    const datePattern = /^\d{2}\.\d{2}\.\d{4}$/;

    if (!datePattern.test(trimmedDateText)) {
      throw new Error(
        `Дата "${trimmedDateText}" не соответствует формату DD.MM.YYYY`
      );
    }

    const [day, month, year] = trimmedDateText.split('.').map(Number);
    const orderDate = new Date(year, month - 1, day);

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const isSameDate = orderDate.getTime() === today.getTime();

    console.log(`Сравнение текущей даты с сегодняшней: ${isSameDate}`);
    expect(isSameDate).toBe(true);
  }

  // Проверка модального окна Запустить в производство
  async checkModalWindowLaunchIntoProduction() {
    const modalWindow = await this.page.locator(
      '[data-testid="ModalStartProduction-ModalContent"]'
    );
    expect(
      await modalWindow
        .locator('h3', { hasText: ' Запустить в производство ' })
        .nth(0)
    ).toBeVisible();

    expect(
      await modalWindow.locator('h3', { hasText: 'Примечание' })
    ).toBeVisible();

    expect(
      await modalWindow.locator('h3', { hasText: ' Комплектация ' })
    ).toBeVisible();

    await this.page
      .locator('[data-testid="ModalStartProduction-NoteTextarea"]')
      .isVisible();

    const buttonCansel = await this.page.locator(
      '[data-testid="ModalStartProduction-ModalContent"] .btn-status',
      { hasText: ' Отмена ' }
    );
    expect(buttonCansel).toBeVisible();

    const buttonLaunchProduction = await this.page.locator(
      '[data-testid="ModalStartProduction-ModalContent"] .btn-status',
      { hasText: ' В производство ' }
    );
    expect(buttonLaunchProduction).toBeVisible();

    await this.page
      .locator(
        '[data-testid="ModalStartProduction-ModalContent"] table tbody tr'
      )
      .isVisible();
  }

  /**  Проверяем и вводим количество в модальном окне Запустить в производство
   * @param qunatity - проверяем чтобы в инпуте было данное значение
   * @param qunatityOrder - если указан данный параметр, то вводим данное значение в поле инпута
   */
  async checkOrderQuantity(qunatity: string, qunatityOrder?: string) {
    const modalWindowLaunchIntoProduction = this.page.locator(
      '[data-testid="ModalStartProduction-ModalContent"]'
    );
    if (qunatityOrder) {
      await modalWindowLaunchIntoProduction
        .locator('input')
        .fill(qunatityOrder);
    }
    expect(
      await modalWindowLaunchIntoProduction.locator('input').inputValue()
    ).toBe(qunatity);
  }

  //  Сохраняем номер заказа из модального окна Запустить в производство
  async checkOrderNumber() {
    const orderNumberValue = this.page.locator(
      '[data-testid="ModalStartProduction-OrderNumberValue"]'
    );
    await expect(orderNumberValue).toBeVisible();
    const orderNumberText = await orderNumberValue.textContent();

    if (!orderNumberText) {
      throw new Error('Номер заказа не найден');
    }

    return orderNumberText?.trim();
  }

  /**  Получаем значение из ячейки первой строки таблицы
   * @param locator - локатор таблицы [data-testid=**]
   * @param cellIndex - номер ячейки из которой извлекаем значение
   * @param clickCell - нужно ли кликнуть по ячейке
   */
  async getValueFromFirstRow(
    locator: string,
    cellIndex: number,
    clickCell: ClickCell = ClickCell.No
  ) {
    const rows = await this.page.locator(`${locator} tbody tr`);

    const rowCount = await rows.count();
    if (rowCount === 0) {
      throw new Error('В таблице нет строк.');
    }

    const firstRow = rows.nth(0);

    const cells = await firstRow.locator('td').allInnerTexts();

    if (cellIndex < 1 || cellIndex > cells.length) {
      throw new Error(
        `Индекс ячейки ${cellIndex} вне диапазона. Доступные ячейки: 1-${cells.length}.`
      );
    }

    const valueInCell = cells[cellIndex - 1];

    console.log(`Значение в ячейке ${cellIndex} первой строки: ${valueInCell}`);

    if (clickCell === ClickCell.Yes) {
      await firstRow
        .locator('td')
        .nth(cellIndex - 1)
        .click();
      console.log(`Кликнули по ячейке ${cellIndex} первой строки.`);
    }

    return valueInCell;
  }

  /** Проверяем, что в первой строке содержится искомое имя
   * @param name - искомое значение
   * @param locator - локатор таблицы [data-testid=**]
   */
  async checkNameInLineFromFirstRow(name: string, locator: string) {
    const cells = await this.page.locator(`${locator} tbody td`);

    const cellTexts = await cells.allInnerTexts();

    const containsSearchValue = cellTexts.some(cellText =>
      cellText.trim().toLowerCase().includes(name.trim().toLowerCase())
    );

    if (containsSearchValue) {
      logger.info('Имя найдено');

      const secondCell = cells.nth(1);
      const isSecondCellVisible = await secondCell.isVisible();

      if (isSecondCellVisible) {
        await secondCell.click();
        logger.info('Кликнули по второй ячейке');
      } else {
        logger.info('Вторая ячейка не видима для клика');
      }
    } else {
      logger.info('Имя не найдено');
    }

    await expect(containsSearchValue).toBe(true);
  }

  /** Получение потомков из спецификации сущности
   *Перебираем таблицу спецификацию сущности и сохраняем в отдельные массивые
   * @param descendantsCbedArray - массив куда планируем сохранить сборки
   * @param descendantsDetailArray - массив куда планируем сохранить детали
   */
  async preservingDescendants(
    descendantsCbedArray: ISpetificationData[],
    descendantsDetailArray: ISpetificationData[]
  ) {
    const rows = this.page.locator('.tables_bf:nth-child(1) tbody tr');
    const rowCount = await rows.count();

    expect(rowCount).toBeGreaterThan(0); // Проверка на наличие строк

    if (rowCount === 0) {
      throw new Error('Нет строк в таблице');
    }

    const { cbeds, detals, materialList, listPokDet } =
      await extractDataSpetification(rows);

    descendantsCbedArray.push(...cbeds);
    descendantsDetailArray.push(...detals);

    console.log(`cbeds: `, descendantsCbedArray);
    console.log(`detals: `, descendantsDetailArray);
    console.log('materialList: ', materialList);
    console.log('listPokDet: ', listPokDet);
  }

  // Проверка модального окна отправить в архив
  async checkModalWindowForTransferringToArchive() {
    const modalWindow = this.page.locator(
      '[data-testid="ModalPromptMini-Modal-Container"]'
    );
    await expect(modalWindow).toBeVisible();
    await expect(modalWindow.locator('.unicon')).toBeVisible();
    await expect(
      modalWindow.locator('button', { hasText: ' Отмена ' })
    ).toBeVisible();
    await expect(
      modalWindow.locator('button', { hasText: ' Подтвердить ' })
    ).toBeVisible();

    const modalText = await modalWindow
      .locator('[data-testid="ModalPromptMini-Cross-Container"]')
      .textContent();

    const regex = /Перенести \d+ в архив\?/;

    if (!modalText || !regex.test(modalText)) {
      throw new Error(
        `Ожидаемый текст "Перенести * в архив?" не найден в модальном окне. Найденный текст: "${modalText}"`
      );
    }

    console.log(
      `Текст "Перенести * в архив?" успешно найден в модальном окне.`
    );
  }
}

// Получение потомков из спецификации сущности
async function extractDataSpetification(
  rows: Locator
): Promise<ISpetificationReturnData> {
  const cbedListData: ISpetificationData[] = [];
  const detalListData: ISpetificationData[] = [];
  const listPokDetListData: ISpetificationData[] = [];
  const materialListData: ISpetificationData[] = [];

  let currentCarrige = 0;

  const rowsCount = await rows.count();

  for (let i = 0; i < rowsCount; i++) {
    const row = await rows.nth(i);
    const classList = await row.getAttribute('class');

    if (!classList?.includes('td-row')) {
      currentCarrige++;
      continue;
    }

    const rowData = row.locator('td');

    if (!(await rowData.count())) continue;

    const cell2 = (await rowData.nth(1).textContent()) || '';
    const cell3 = (await rowData.nth(2).textContent()) || '';
    const cell5 = (await rowData.nth(4).textContent()) || '0';

    const designation = cell2?.trim() || '';
    const name = cell3?.trim() || '';
    const quantity = Number(cell5?.trim()) || 0;

    if (currentCarrige === 0) {
      cbedListData.push({ designation, name, quantity });
    }

    if (currentCarrige === 1) {
      detalListData.push({ designation, name, quantity });
    }
    if (currentCarrige === 2) {
      listPokDetListData.push({ designation, name, quantity });
    }
    if (currentCarrige === 3) {
      materialListData.push({ designation, name, quantity });
    }
  }

  return {
    cbeds: cbedListData,
    detals: detalListData,
    listPokDet: listPokDetListData,
    materialList: materialListData
  };
}
export interface ISpetificationData {
  designation: string;
  name: string;
  quantity: number; // Убедитесь, что все необходимые поля указаны
}
interface ISpetificationReturnData {
  cbeds: ISpetificationData[];
  detals: ISpetificationData[];
  listPokDet: ISpetificationData[];
  materialList: ISpetificationData[];
}

export enum ClickCell {
  Yes = 1,
  No = 0
}
