import { test, expect } from '@playwright/test';
import {
  CreateOrderedFromSuppliersPage,
  Supplier
} from '../pages/OrderedFromSuppliersPage';
import { runTC000, performLogin } from './TC000.spec';
import { ENV, SELECTORS } from '../config';

export const runP010 = (isSingleTest: boolean, iterations: number) => {
  console.log(`Starting test: Verify Assembly Warehouse Page Functionality`);

  test('Test Case - Create Metalworking Work', async ({ page }) => {
    const orderedFromSuppliersPage = new CreateOrderedFromSuppliersPage(page);

    // Perform the login using the performLogin function (imported from TC000.spec)
    await performLogin(page, '001', 'Перов Д.А.', '54321');
    await page.click('button.btn.blues');

    await orderedFromSuppliersPage.goto(SELECTORS.MAINMENU.WAREHOUSE.URL);

    const selector = '[data-testid="Sclad-orderingSuppliers"]';
    await orderedFromSuppliersPage.findTable(selector);

    await page.waitForLoadState('networkidle');

    await page.click('.btn-small btn-add');

    await orderedFromSuppliersPage.orderFromProduction(Supplier.Детали);
  });
};
