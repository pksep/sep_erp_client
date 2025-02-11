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

  test('Test Case - Launch Into Product', async ({ page }) => {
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

    await shortageProduct.checkNameInLine(nameProduct);

    await shortageProduct.clickButton(
      ' Запустить в производство ',
      '[data-testid="DeficitIzd-StartButton"]'
    );

    await shortageProduct.checkModalWindowLaunchIntoProduction();

    await shortageProduct.checkOrderQuantity('1', '1');

    const orderNumber = await shortageProduct.orderNumber();
    console.log(`Полученный номер заказа: ${orderNumber}`);

    await shortageProduct.clickButton(' В производство ', '.btn-status');

    await shortageProduct.getMessage(orderNumber);
  });
};

import { test, expect } from '@playwright/test';
import { runTC000, performLogin } from './TC000.spec';
import { CreateLoadingTaskPage } from '../pages/LoadingTaskPage';
import { CreatShortageProductPage } from '../pages/ShortageProductPage';
import { ISpetificationData } from '../lib/Page';
import { ENV, SELECTORS } from '../config';
