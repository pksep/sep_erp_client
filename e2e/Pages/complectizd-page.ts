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

  private async visibleTableBody() {
    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });
  }

  async open() {
    await this.page.goto('/complectizd');
    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      {
        url: '/api/stock-order/pagination/false',
        expectedStatus: 201
      },
      {
        url: '/api/assemble/asstoplan',
        expectedStatus: 201
      }
    ]);

    await this.page
      .locator('h3', {
        hasText: 'Комплектация Изделий на план'
      })
      .isVisible();

    await this.visibleTableBody();
  }

  async searchName(searchName: string) {
    const searchProduct = this.page
      .locator('.table-scroll table')
      .getByPlaceholder('Поиск по Обозначению и Наименованию');
    await searchProduct.fill(searchName);
    expect(await searchProduct.inputValue()).toBe(searchName);
    await searchProduct.press('Enter');

    await checkMultipleResponses(this.page, [
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/asstoplan', expectedStatus: 201 }
    ]);
  }

  // Проверить на необходимость..
  async dbclickName(nameProduct: string) {
    await this.page.getByRole('cell', { name: nameProduct }).nth(1).dblclick();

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

  // Проверить ...
  async checkButtonExists() {
    const button = this.page.locator('#add-btn');
    await expect(button).toBeVisible();
  }

  // Создать приход сборок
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

  // Двойнок клик по третье ячейки первой записи в таблице и открытие накладной на комплектацию
  async openTheInvoice() {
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
    await this.visibleModalWindow();

    const modalTitle = this.page.locator('.content-modal-right-menu h3').nth(0);
    await expect(modalTitle).toHaveText(
      /Накладная на комплектацию Изделия № от \d{2}\.\d{2}\.\d{4}/
    );
  }

  // Содать приход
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

  // Отметка чекбокса первого заказа
  async checkMarkOrder() {
    await this.page.locator('.checkbox_block_shipments').first().click();
  }

  // Нажатие на кнопку "Скомплектовать в набор"
  async clickButtonComplesteSet() {
    const buttonCompletesSet = this.page.getByRole('button', {
      name: ' Скомплектовать в набор '
    });
    expect(buttonCompletesSet).toBeVisible();
    await buttonCompletesSet.click();

    await checkMultipleResponses(this.page, [
      { url: '/api/assemble/complectkit/create', expectedStatus: 201 },
      { url: '/api/assemble/asstoplan', expectedStatus: 201 }
    ]);

    await this.hiddenModalWindow();
  }

  private async visibleModalWindow() {
    await this.page.locator('.content-modal-right-menu').isVisible();
  }
  private async hiddenModalWindow() {
    await this.page.locator('.content-modal-right-menu').isHidden();
  }

  // Уведомление об успешности
  async successMessage() {
    const successMessage = this.page.locator('.success-message');
    await expect(successMessage).toBeVisible();
  }
}

module.exports = ComplectizdPage;
