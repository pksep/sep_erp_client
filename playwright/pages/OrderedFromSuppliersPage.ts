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

  // async orderFromProduction(supplier: Supplier) {
  //   const typeOpetations = this.page.$$('.type-operation');
  //   for (const typeOpetation of typeOpetations) {
  //     const nameOperation = typeOpetation.textContent().trim();
  //     if (nameOperation == supplier) {
  //     }
  //   }
  // }
}
