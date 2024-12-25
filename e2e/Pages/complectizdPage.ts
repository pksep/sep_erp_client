import {
  checkResponseStatus,
  checkMultipleResponses
} from '../loading-task/data/functions';

import { Page } from '@playwright/test';

class ComplectizdPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async searchTable(searchName) {
    const placeholder = 'Поиск по Обозначению и Наименованию';
    await this.page
      .locator('.table-scroll table')
      .getByPlaceholder(placeholder)
      .fill(searchName);
    await this.page
      .locator('.table-scroll table')
      .getByPlaceholder(placeholder)
      .press('Enter');

    await checkMultipleResponses(this.page, [
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/asstoplan', expectedStatus: 201 }
    ]);
  }

  async openComplectizdClick() {
    await this.page
      .locator('.type-operation', { hasText: 'Комплектация Изделей на план' })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/asstoplan', expectedStatus: 201 }
    ]);
  }

  async checkButtonExists() {
    const button = this.page.locator('#add-btn');
    await expect(button).toBeVisible();
  }
}

module.exports = ComplectizdPage;
