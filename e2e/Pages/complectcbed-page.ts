import { exec } from 'child_process';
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

  async open() {
    await this.page.goto('/completcbed');

    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/asstoplan', expectedStatus: 201 }
    ]);

    await this.page
      .locator('h3', {
        hasText: 'Комплектация сборок на план'
      })
      .isVisible();

    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });
  }

  // Полный цикл открытия накладной и комплектации набора
  async searchCbedAndCheckMark(arrayCbed: any[]) {
    // Перебор сборочных единиц из массива
    for (const cbed of arrayCbed) {
      const searchCbed = this.page.locator(
        "input[placeholder='Поиск по Обозначению и Наименованию']"
      );
      await searchCbed.fill(cbed.designation);
      expect(await searchCbed.inputValue()).toBe(cbed.designation);
      await searchCbed.press('Enter');

      await checkMultipleResponses(this.page, [
        {
          url: '/api/shipments/shipments-list/pagination/true',
          expectedStatus: 201
        },
        { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
        { url: '/api/assemble/asstoplan', expectedStatus: 201 }
      ]);

      // Двойной клик по обозначению сборки для открытия накладной на комплектацию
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

      // Проставление отметки в чекбоксе для первого заказчика
      await this.page.locator('.content-modal-right-menu').isVisible();
      const checkbox = await this.page
        .locator('.content-modal-right-menu .checkbox_parent .checkbox_block')
        .nth(0);
      await checkbox.click();

      // Нажатие на кнопку Скомплектовать в набор
      const buttonAssembleSetAwait = this.page.getByRole('button', {
        name: ' Скомплектовать в набор '
      });
      expect(buttonAssembleSetAwait).toBeVisible();
      await buttonAssembleSetAwait.click();

      await checkMultipleResponses(this.page, [
        { url: '/api/assemble/complectkit/create', expectedStatus: 201 },
        { url: '/api/assemble/asstoplan', expectedStatus: 201 }
      ]);

      await this.page.waitForSelector('.table-scroll table tbody', {
        state: 'visible'
      });
    }
  }

  // Поиск в основной таблице
  async searchCbed(designationCbed: string) {
    const searchCbed = this.page.locator(
      "input[placeholder='Поиск по Обозначению и Наименованию']"
    );
    await searchCbed.fill(designationCbed);
    expect(await searchCbed.inputValue()).toBe(designationCbed);
    await searchCbed.press('Enter');

    await checkMultipleResponses(this.page, [
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/asstoplan', expectedStatus: 201 }
    ]);
  }

  // Дважды кликаем по обозначению для открытия Накладной на комплектацию
  async openModalWindowInvoice(designationCbed: string) {
    await this.page
      .locator(
        `(//td[@class="center"][contains(text(), '${designationCbed}')])[1]`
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

    await this.visibleModalWindow();
    const modalTitle = this.page.locator('.content-modal-right-menu h3').nth(0);
    await expect(modalTitle).toHaveText(
      /Накладная на комплектацию Сборки № от \d{2}\.\d{2}\.\d{4}/
    );
  }

  // Проставление отметки в чекбоксе для первого заказчика
  async checkMarkFirstOrder() {
    const checkbox = await this.page
      .locator('.content-modal-right-menu .checkbox_parent .checkbox_block')
      .nth(0);
    await checkbox.click();
  }

  // Нажатие на кнопку Скомплектовать в набор
  async clickButtonAssembleSetAwait() {
    const buttonAssembleSetAwait = this.page.getByRole('button', {
      name: ' Скомплектовать в набор '
    });
    expect(buttonAssembleSetAwait).toBeVisible();
    await buttonAssembleSetAwait.click();

    await checkMultipleResponses(this.page, [
      { url: '/api/assemble/complectkit/create', expectedStatus: 201 },
      { url: '/api/assemble/asstoplan', expectedStatus: 201 }
    ]);

    await this.hidenModalWindow();
    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });
  }

  private async visibleModalWindow() {
    await this.page.locator('.content-modal-right-menu').isVisible();
  }
  private async hidenModalWindow() {
    await this.page.locator('.content-modal-right-menu').isHidden();
  }
}
module.exports = ComplectcbedPage;
