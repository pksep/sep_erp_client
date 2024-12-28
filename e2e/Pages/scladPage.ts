import {
  checkResponseStatus,
  checkMultipleResponses
} from '../loading-task/data/functions';

import { Page, expect } from '@playwright/test';

class ScladPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }
  async open() {
    await this.page.goto('/sclad');
    await checkResponseStatus(this.page, '/api/roles/one/1', 200);
    await this.page.waitForSelector('.type-operation', { state: 'visible' });
  }

  async openWarhouseOrderForAssembly() {
    await this.page
      .locator('.type-operation', { hasText: 'Заказ склада на Сборку' })
      .click();

    await checkMultipleResponses(this.page, [
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/sclad/pagination', expectedStatus: 201 }
    ]);
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  async openDeficitCbedPage() {
    await this.page
      .locator('.type-operation', { hasText: 'Дефицит Сборочных Единиц' })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/cbed/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  async openDeficitizdPage() {
    await this.page
      .locator('.type-operation', { hasText: 'Дефицит Продукции' })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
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

module.exports = ScladPage;
