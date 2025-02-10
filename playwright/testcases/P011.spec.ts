import { test, expect } from '@playwright/test';
import { runTC000, performLogin } from './TC000.spec'; //
import { CreateLoadingTaskPage } from '../pages/LoadingTaskPage';
// import { runTC000, performLogin } from './TC000.spec';
import { ENV, SELECTORS } from '../config';

export const runP011 = (isSingleTest: boolean) => {
  console.log(`Starting test: Verify Order From Suppliers Page Functionality`);

  test('Test Case - Loading task', async ({ page }) => {
    const nameProduct = 'Император Человечества';
    const descendantsCbedArray = [];
    const descendantsDetailArray = [];

    const loadingTaskPage = new CreateLoadingTaskPage(page);

    await performLogin(page, '001', 'Перов Д.А.', '54321');
    await page.click('button.btn.blues');

    await loadingTaskPage.goto(SELECTORS.MAINMENU.SHIPPING_TASKS.URL);

    await loadingTaskPage.clickButtonCreate();

    await loadingTaskPage.clickSelectButton();

    await loadingTaskPage.searchTable(
      nameProduct,
      '[data-testid="TableProduct-BasePaginationTable"]'
    );

    await loadingTaskPage.waitingTableBody(
      '[data-testid="TableProduct-BasePaginationTable"]'
    );

    await loadingTaskPage.choiceProductInModal(nameProduct);

    await loadingTaskPage.clickSelectButtonModalWindow();
  });
};
