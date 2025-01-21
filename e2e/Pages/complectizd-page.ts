import {
  checkResponseStatus,
  checkMultipleResponses,
  openingDescendantsOverlay
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class ComplectizdPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async searchName(searchName: string) {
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

  async openDeliveryNote() {
    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });
    await this.page
      .locator('.table-scroll tbody .td-row td:nth-child(2)')
      .dblclick();

    await checkMultipleResponses(this.page, [
      { url: /api\/assemble\/waybill\/\d+/, expectedStatus: 200 },
      { url: /api\/stock-order\/by_obj_id\/\d+\/product/, expectedStatus: 200 },
      { url: 'api/buyer/light/true', expectedStatus: 200 },
      {
        url: /api\/assemble\/complectkit\/getbyassembly\/\d+/,
        expectedStatus: 200
      }
    ]);
  }

  // Допилить, чтобы открывалосись накладные у сборок, а далее создавать приходы.
  async test(arrayCbed) {
    await this.page.locator('.content-modal-right-menu').isVisible();
    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });

    const checkbox = await this.page
      .locator('.content-modal-right-menu .checkbox_parent .checkbox_block')
      .nth(0);
    await checkbox.click();

    const rows = await this.page.$$(
      '.content-modal-right-menu .table-scroll table tbody tr'
    );

    // Перебираем каждую строку
    for (const row of rows) {
      // Получаем текст из ячейки, которая содержит designation
      const designationCell = await row.$('td:nth-child(3)'); // Предположим, что designation находится в первой ячейке
      const designationText = await designationCell?.textContent();

      // Проверяем, совпадает ли значение с любым из значений в массиве
      if (designationText && arrayCbed.includes(designationText.trim())) {
        // Двойной клик по строке
        await row.dblclick();
      }
    }
  }

  async createArrivalAssembly() {
    await this.page.locator('.content-modal-right-menu').isVisible();
    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });

    await this.page.getByRole('button', { name: ' Создать приход ' }).click();

    await checkMultipleResponses(this.page, [
      { url: '/api/waybill/deliveriedcoming', expectedStatus: 200 },
      { url: '/api/stock-order/all/false', expectedStatus: 200 }
    ]);

    await this.page
      .locator('.type-operation', { hasText: ' Металлообработка ' })
      .click();

    await checkResponseStatus(
      this.page,
      'api/metaloworking/coming/pagination',
      201
    );

    await this.page.locator('.fixed_table tr th div.unicon').first().click();

    await this.page
      .getByRole('button', { name: ' Создать приход ' })
      .nth(1)
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/waybill/create', expectedStatus: 201 },
      { url: /api\/waybill\/\d+/, expectedStatus: 200 },
      { url: /api\/sclad\/complitass\/\d+\/product/, expectedStatus: 200 }
    ]);

    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });

    await this.page.getByRole('button', { name: ' Создать приход ' }).click();

    await checkMultipleResponses(this.page, [
      { url: '/api/waybill/deliveriedcoming', expectedStatus: 200 },
      { url: '/api/stock-order/all/false', expectedStatus: 200 }
    ]);

    await this.page.locator('.type-operation', { hasText: ' Сборка ' }).click();

    await checkResponseStatus(
      this.page,
      '/api/assemble/coming/pagination',
      201
    );

    await this.page.locator('.fixed_table tr th .unicon').first().click();

    await checkResponseStatus(
      this.page,
      /api\/assemble\/complectkit\/getbyassembly\/\d+/,
      200
    );

    const modalWindow = this.page.locator(
      '.content-modal-right-menu:last-child'
    );
    await modalWindow.hover();

    await modalWindow.locator('table tbody tr td:first-child').click();

    await this.page.getByRole('button', { name: 'Выбрать' }).click();

    await this.page.locator('.fixed_table tr th .unicon').first().click();

    await checkResponseStatus(
      this.page,
      /api\/assemble\/complectkit\/getbyassembly\/\d+/,
      200
    );

    await modalWindow.locator('table tbody tr td:first-child').first().click();

    await this.page.getByRole('button', { name: 'Выбрать' }).click();

    await this.page
      .getByRole('button', { name: ' Создать приход ' })
      .nth(1)
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/waybill/create', expectedStatus: 201 },
      { url: /api\/waybill\/\d+/, expectedStatus: 200 },
      { url: /api\/sclad\/complitass\/\d+\/product/, expectedStatus: 200 }
    ]);
  }

  async assembleSetProduct() {
    await this.page.locator('.content-modal-right-menu').isVisible();
    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });

    await this.page.locator('.checkbox_block_shipments').first().click();

    await this.page
      .getByRole('button', { name: ' Скомплектовать в набор ' })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/assemble/complectkit/create', expectedStatus: 201 },
      { url: '/api/assemble/asstoplan', expectedStatus: 201 }
    ]);
  }
}

module.exports = ComplectizdPage;
