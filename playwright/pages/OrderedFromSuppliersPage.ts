import { Page } from '@playwright/test';
import { PageObject } from '../lib/Page';
import logger from '../lib/logger';

export enum Supplier {
  'Сборка',
  'Детали',
  'Изделия',
  'Поставщики'
}

export class CreateOrderedFromSuppliersPage extends PageObject {
  constructor(page: Page) {
    super(page);
    this.page = page;
  }

  async orderFromProduction(supplier: Supplier) {
    const locator = this.page
      .locator('.type-operation')
      .filter({ hasText: Supplier[supplier] });

    await locator.waitFor({ state: 'visible' });

    await locator.click();
  }
}
