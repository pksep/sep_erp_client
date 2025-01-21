import {
  checkResponseStatus,
  checkMultipleResponses
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class ScladPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  // Склад
  async open() {
    await this.page.goto('/sclad');
    await checkResponseStatus(this.page, '/api/roles/one/1', 200);
    await this.page.waitForSelector('.type-operation', { state: 'visible' });
  }

  // Сборка Склад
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

  // Металлообработка склад
  async openWarehouseOrderForParts() {
    await this.page
      .locator('.type-operation', {
        hasText: 'Заказ склада на Металлообработку'
      })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/metaloworking/pagination', expectedStatus: 201 }
    ]);
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  // Дефицит Сборочных Едениц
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

  // Дефицит Продукции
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

  // Дефицит Деталей
  async openDeficitDetailPage() {
    await this.page
      .locator('.type-operation', { hasText: 'Дефицит Деталей' })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/detal/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);
  }

  // Комплектация Изделий на план
  async openComplectizdToPlan() {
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

  // Комплектация сборок на план
  async openCompletcbedToPlan() {
    await this.page
      .locator('.type-operation', { hasText: 'Комплектация сборок на план' })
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
    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });
  }

  async openWarehouseShippingTasks() {
    await this.page
      .locator('.type-operation', { hasText: 'Задачи на отгрузку' })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/shipments/pagination',
        expectedStatus: 201
      }
    ]);
  }

  async openArrialAtTheWarehouse() {
    await this.page
      .locator('.type-operation', {
        hasText: 'Приход на склад от поставщиков и производства'
      })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/waybill/pagination',
        expectedStatus: 201
      }
    ]);
  }
}

module.exports = ScladPage;
