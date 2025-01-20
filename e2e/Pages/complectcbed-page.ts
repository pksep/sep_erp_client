import {
  checkResponseStatus,
  checkMultipleResponses,
  openingDescendantsOverlay
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class ComplectcbedPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async searchCbedAndCheckMark(arrayCbed: any) {
    // Перебор сборочных единиц из массива
    for (const cbed of arrayCbed) {
      await this.page
        .locator("input[placeholder='Поиск по Обозначению и Наименованию']")
        .fill(cbed.designation);
      await this.page
        .locator("input[placeholder='Поиск по Обозначению и Наименованию']")
        .press('Enter');

      await checkMultipleResponses(this.page, [
        {
          url: '/api/shipments/shipments-list/pagination/true',
          expectedStatus: 201
        },
        { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
        { url: '/api/assemble/asstoplan', expectedStatus: 201 }
      ]);

      // Проставление отметки
      await this.page
        .locator(
          `(//td[@class="center"][contains(text(), '${cbed.designation}')])[1]`
        )
        .dblclick();

      await checkMultipleResponses(this.page, [
        { url: /api\/assemble\/waybill\/\d+/, expectedStatus: 200 },
        { url: /api\/stock-order\/by_obj_id\/\d+\/cbed/, expectedStatus: 200 },
        { url: 'api/buyer/light/true', expectedStatus: 200 },
        {
          url: /api\/assemble\/complectkit\/getbyassembly\/\d+/,
          expectedStatus: 200
        }
      ]);

      await this.page.locator('.content-modal-right-menu').isVisible();
      const checkbox = await this.page
        .locator('.content-modal-right-menu .checkbox_parent .checkbox_block')
        .nth(0);
      await checkbox.click();

      await this.page
        .getByRole('button', { name: ' Скомплектовать в набор ' })
        .click();

      await checkMultipleResponses(this.page, [
        { url: '/api/assemble/complectkit/create', expectedStatus: 201 },
        { url: '/api/assemble/asstoplan', expectedStatus: 201 }
      ]);

      await this.page.waitForSelector('.table-scroll table tbody', {
        state: 'visible'
      });
    }
  }
}
module.exports = ComplectcbedPage;
