import {
  checkResponseStatus,
  checkMultipleResponses,
  openingDescendantsOverlay
} from '../loading-task/data/functions';

import { Page, expect } from '@playwright/test';

class ComplectizdPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async searchTable(searchName) {
    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });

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

  async dbclickName(name) {
    await this.page.getByRole('cell', { name: name }).nth(1).dblclick();

    await checkMultipleResponses(this.page, [
      { url: /api\/assemble\/waybill\/\d+/, expectedStatus: 200 },
      { url: /api\/stock-order\/by_obj_id\/\d+\/product/, expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      {
        url: /api\/assemble\/complectkit\/getbyassembly\/\d+/,
        expectedStatus: 200
      }
    ]);
  }

  async checkButtonExists() {
    const button = this.page.locator('#add-btn');
    await expect(button).toBeVisible();
  }

  async openingAssemblyDescendant() {
    await this.page.waitForSelector(
      '.content-modal-right-menu .table-scroll table tbody',
      {
        state: 'visible'
      }
    );
    const rows = this.page.locator('.table-scroll table tbody');
    await rows.scrollIntoViewIfNeeded();
    await rows.isVisible;
  }
}

module.exports = ComplectizdPage;
