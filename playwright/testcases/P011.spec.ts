export const runP011 = (isSingleTest: boolean, iterations: number) => {
  console.log(`Starting test: Verify Order From Suppliers Page Functionality`);

  test.skip('Test Case - Loading task', async ({ page }) => {
    const nameProduct = 'Император Человечества';
    const descendantsCbedArray: ISpetificationData[] = [];
    const descendantsDetailArray: ISpetificationData[] = [];

    const loadingTaskPage = new CreateLoadingTaskPage(page);

    await performLogin(page, '001', 'Перов Д.А.', '54321');
    await page.click('button.btn.blues');

    await loadingTaskPage.goto(SELECTORS.MAINMENU.SHIPPING_TASKS.URL);

    await page.waitForLoadState('networkidle');

    await loadingTaskPage.clickButton(
      ' Создать заказ ',
      '[data-testid="IssueShipment-Button-CreateOrder"]'
    );

    await loadingTaskPage.clickButton(
      ' Выбрать ',
      '[data-testid="AddAddOrder-SelectProductButton"]'
    );

    await loadingTaskPage.waitingTableBody(
      '[data-testid="BasePaginationTable-Table-Component"]'
    );
    await page.waitForTimeout(1000);
    await loadingTaskPage.searchTable(
      nameProduct,
      '[data-testid="TableProduct-BasePaginationTable"]'
    );
    await page.waitForTimeout(1000);
    await loadingTaskPage.waitingTableBody(
      '[data-testid="BasePaginationTable-Table-Component"]'
    );

    await loadingTaskPage.choiceProductInModal(nameProduct);

    await page.waitForTimeout(2000);

    await loadingTaskPage.clickButton(
      ' Выбрать ',
      '[data-testid="ModalAllProducts-btn-Select"]'
    );

    await loadingTaskPage.checkProduct(nameProduct);

    await loadingTaskPage.choiceBuyer('5');

    await page.waitForLoadState('networkidle');

    await loadingTaskPage.preservingDescendants(
      descendantsCbedArray,
      descendantsDetailArray
    );

    await loadingTaskPage.clickButton(
      ' Сохранить Заказ ',
      '[data-testid="AddOrder-Button-SaveOrder"]'
    );
  });

  test.skip('Test Case - Launch Into Production Product', async ({ page }) => {
    const nameProduct = 'Император Человечества';

    const shortageProduct = new CreatShortageProductPage(page);
    await performLogin(page, '001', 'Перов Д.А.', '54321');
    await page.click('button.btn.blues');

    await shortageProduct.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);

    const selector =
      '[data-testid="Sclad-deficitProduction-deficitProduction"]';
    await shortageProduct.findTable(selector);

    await page.waitForLoadState('networkidle');

    const deficitTable = '[data-testid="DeficitIzd-ScrollTable"]';
    await shortageProduct.waitingTableBody(deficitTable);

    await shortageProduct.searchTable(nameProduct, deficitTable);

    await shortageProduct.waitingTableBody(deficitTable);

    await shortageProduct.checkNameInLineFromFirstRow(
      nameProduct,
      deficitTable
    );

    await shortageProduct.waitingTableBody(deficitTable);

    await shortageProduct.getValueFromFirstRow(deficitTable, 17);

    await shortageProduct.clickButton(
      ' Запустить в производство ',
      '[data-testid="DeficitIzd-StartButton"]'
    );

    await shortageProduct.checkModalWindowLaunchIntoProduction();

    await shortageProduct.checkCurrentDate(
      '[data-testid="ModalStartProduction-OrderDateValue"]'
    );

    await shortageProduct.checkOrderQuantity('1', '1');

    const checkOrderNumber = await shortageProduct.checkOrderNumber();
    console.log(`Полученный номер заказа: ${checkOrderNumber}`);

    await shortageProduct.clickButton(' В производство ', '.btn-status');

    await shortageProduct.getMessage(checkOrderNumber);
  });

  test.skip('Test Case - Launch Into Production Assemply', async ({ page }) => {
    const nameProduct = 'Император Человечества';
    const descendantsCbedArray: ISpetificationData[] = [];
    const descendantsDetailArray: ISpetificationData[] = [];
    await performLogin(page, '001', 'Перов Д.А.', '54321');
    await page.click('button.btn.blues');

    const shortageAssemblies = new CreatShortageAssembliesPage(page);

    await shortageAssemblies.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);

    const selector = '[data-testid="Sclad-deficitCbed-deficitCbed"]';
    await shortageAssemblies.findTable(selector);

    const deficitTable = '[data-testid="DeficitCbed-ScrollTable"]';
    await shortageAssemblies.waitingTableBody(deficitTable);

    for (const cbed of descendantsCbedArray) {
      await shortageAssemblies.searchTable(cbed.designation, deficitTable);

      await shortageAssemblies.waitingTableBody(deficitTable);

      await shortageAssemblies.checkNameInLineFromFirstRow(
        cbed.designation,
        deficitTable
      );

      await shortageAssemblies.waitingTableBody(deficitTable);

      await shortageAssemblies.getValueFromFirstRow(deficitTable, 18);

      await shortageAssemblies.clickButton(
        ' Запустить в производство ',
        '[data-testid="DeficitCbed-StartButton"]'
      );

      await shortageAssemblies.checkModalWindowLaunchIntoProduction();

      await shortageAssemblies.checkCurrentDate(
        '[data-testid="ModalStartProduction-OrderDateValue"]'
      );

      await shortageAssemblies.checkOrderQuantity('1', '1');

      const checkOrderNumber = await shortageAssemblies.checkOrderNumber();
      console.log(`Полученный номер заказа: ${checkOrderNumber}`);

      await shortageAssemblies.clickButton(' В производство ', '.btn-status');

      await shortageAssemblies.getMessage(checkOrderNumber);
      await shortageAssemblies.closeSuccessMessege();
    }
  });

  test('Test Case - Launch Into Production Parts', async ({ page }) => {
    const nameProduct = 'Император Человечества';
    const descendantsCbedArray: ISpetificationData[] = [];
    const descendantsDetailArray: ISpetificationData[] = [];
    await performLogin(page, '001', 'Перов Д.А.', '54321');
    await page.click('button.btn.blues');

    // Удалить после успеха
    const loadingTaskPage = new CreateLoadingTaskPage(page);

    await loadingTaskPage.goto(SELECTORS.MAINMENU.SHIPPING_TASKS.URL);
    await loadingTaskPage.clickButton(
      ' Создать заказ ',
      '[data-testid="IssueShipment-Button-CreateOrder"]'
    );

    await loadingTaskPage.clickButton(
      ' Выбрать ',
      '[data-testid="AddAddOrder-SelectProductButton"]'
    );

    await loadingTaskPage.waitingTableBody(
      '[data-testid="BasePaginationTable-Table-Component"]'
    );
    await page.waitForTimeout(1000);
    await loadingTaskPage.searchTable(
      nameProduct,
      '[data-testid="TableProduct-BasePaginationTable"]'
    );
    await page.waitForTimeout(1000);
    await loadingTaskPage.waitingTableBody(
      '[data-testid="BasePaginationTable-Table-Component"]'
    );

    await loadingTaskPage.choiceProductInModal(nameProduct);

    await page.waitForTimeout(2000);

    await loadingTaskPage.clickButton(
      ' Выбрать ',
      '[data-testid="ModalAllProducts-btn-Select"]'
    );

    await loadingTaskPage.checkProduct(nameProduct);

    await loadingTaskPage.choiceBuyer('5');

    await page.waitForLoadState('networkidle');

    await loadingTaskPage.preservingDescendants(
      descendantsCbedArray,
      descendantsDetailArray
    );

    // Удалить после успеха

    const shortageParts = new CreatShortagePartsPage(page);

    await shortageParts.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);

    const selector = '[data-testid="Sclad-deficitDetal-deficitDetal"]';
    await shortageParts.findTable(selector);

    const deficitTable = '.scroll-table';
    await shortageParts.waitingTableBody(deficitTable);

    for (const part of descendantsDetailArray) {
      await page.waitForLoadState('networkidle');
      await shortageParts.searchTable(part.designation, deficitTable);
      await page.waitForLoadState('networkidle');

      await page.waitForTimeout(1000);

      await shortageParts.waitingTableBody(deficitTable);

      await shortageParts.checkNameInLineFromFirstRowBUG(
        part.designation,
        deficitTable
      );

      await shortageParts.waitingTableBody(deficitTable);

      // await shortageParts.getValueFromFirstRow(deficitTable, 20);

      await shortageParts.clickButton(
        ' Запустить в производство ',
        '[data-testid="DeficitDetal-StartButton"]'
      );

      await shortageParts.checkModalWindowLaunchIntoProduction();

      await shortageParts.checkCurrentDate(
        '[data-testid="ModalStartProduction-OrderDateValue"]'
      );

      await shortageParts.checkOrderQuantity('1', '1');

      const checkOrderNumber = await shortageParts.checkOrderNumber();
      console.log(`Полученный номер заказа: ${checkOrderNumber}`);

      await shortageParts.clickButton(' В производство ', '.btn-status');

      await shortageParts.getMessage(checkOrderNumber);
      await shortageParts.closeSuccessMessege();
    }
  });

  test.skip('Test Case - Archive warehouse task', async ({ page }) => {
    const nameProduct = 'Император Человечества';

    const assemblyWarehouse = new CreateAssemblyWarehousePage(page);
    await performLogin(page, '001', 'Перов Д.А.', '54321');
    await page.click('button.btn.blues');

    await assemblyWarehouse.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);

    const selector = '[data-testid="Sclad-stockOrderAssembly"]';
    await assemblyWarehouse.findTable(selector);

    await page.waitForLoadState('networkidle');

    const WarehouseTable = '[data-testid="AssemblySclad-Table"]';
    await assemblyWarehouse.waitingTableBody(WarehouseTable);

    await assemblyWarehouse.searchTable(nameProduct, WarehouseTable);

    await assemblyWarehouse.waitingTableBody(WarehouseTable);

    await assemblyWarehouse.checkNameInLineFromFirstRow(
      nameProduct,
      WarehouseTable
    );

    await assemblyWarehouse.getValueFromFirstRow(
      WarehouseTable,
      16,
      ClickCell.Yes
    );

    await assemblyWarehouse.clickButton(
      ' Переместить в архив ',
      '[data-testid="AssemblySclad-PrintControls-ArchiveButton"]'
    );

    await assemblyWarehouse.clickButton(
      ' Подтвердить ',
      '[data-testid="ModalPromptMini-Button-Confirm"]'
    );
  });
};

import { test, expect } from '@playwright/test';
import { runTC000, performLogin } from './TC000.spec';
import { CreateLoadingTaskPage } from '../pages/LoadingTaskPage';
import { CreateAssemblyWarehousePage } from '../pages/AssemplyWarehousePage';
import { CreatShortageAssembliesPage } from '../pages/ShortageAssembliesPage';
import { CreatShortagePartsPage } from '../pages/ShortagePartsPage';
import { CreatShortageProductPage } from '../pages/ShortageProductPage';
import { ISpetificationData, ClickCell } from '../lib/Page';
import { ENV, SELECTORS } from '../config';
