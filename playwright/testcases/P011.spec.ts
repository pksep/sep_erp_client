import { test, expect } from '@playwright/test';
import { runTC000, performLogin } from './TC000.spec'; //
import { CreateLoadingTaskPage } from '../pages/LoadingTaskPage';
import { ISpetificationData } from '../lib/Page'; // Убедитесь, что путь правильный
import { ENV, SELECTORS } from '../config';

export const runP011 = (isSingleTest: boolean, iterations: number) => {
  console.log(`Starting test: Verify Order From Suppliers Page Functionality`);

  test('Test Case - Loading task', async ({ page }) => {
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

    await loadingTaskPage.searchTable(
      nameProduct,
      '[data-testid="TableProduct-BasePaginationTable"]'
    );

    await loadingTaskPage.waitingTableBody(
      '[data-testid="BasePaginationTable-Table-Component"]'
    );

    await loadingTaskPage.choiceProductInModal(nameProduct);

    await page.waitForTimeout(1000);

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
  });
};
