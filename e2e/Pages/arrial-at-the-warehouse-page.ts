import exp from 'constants';
import {
  checkResponseStatus,
  checkMultipleResponses,
  openingDescendantsOverlay
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class ArrialAtTheWarehousePage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async searchNameProduct(nameProduct: string) {
    const placeholder = 'Поиск по Артиклу и Наименованию';
    const searchTable = this.page.getByPlaceholder(placeholder);
    await searchTable.fill(nameProduct);
    await searchTable.press('Enter');
    await checkResponseStatus(this.page, '/api/waybill/pagination', 201);
  }

  async buttonCreateArrialClick() {
    const buttonCreateArrial = this.page.getByRole('button', {
      name: ' Создать Приход '
    });
    expect(buttonCreateArrial).toBeVisible();
    await buttonCreateArrial.click();

    await checkMultipleResponses(this.page, [
      { url: '/api/waybill/deliveriedcoming', expectedStatus: 200 },
      { url: '/api/stock-order/all/false', expectedStatus: 200 }
    ]);
  }

  async selectAdmissionCbed() {
    const buttonsSelectAdmission = this.page.waitForSelector(
      '.select_type_coming .type-operation'
    );
    (await buttonsSelectAdmission).isVisible();

    await this.page
      .locator('.select_type_coming .type-operation')
      .filter({ hasText: ' Сборка ' })
      .click();
    await checkResponseStatus(
      this.page,
      '/api/assemble/coming/pagination',
      201
    );

    await this.page.locator('.content-modal-right-menu').isVisible();

    await this.page.locator('.header_block', { hasText: 'Сборка' }).isVisible();

    await this.page.waitForSelector('.table-scroll table tbody', {
      state: 'visible'
    });
  }

  async searchNameProductModalWindow(nameProduct: string) {
    await this.page.waitForSelector(
      '.content-modal-right-menu .table-scroll table tbody',
      {
        state: 'visible'
      }
    );

    const placeholder = this.page
      .locator('.content-modal-right-menu')
      .getByPlaceholder('Поиск по Артиклу и Наименованию');
    await placeholder.isVisible();
    await placeholder.fill(nameProduct);
    await this.page.waitForTimeout(500);

    await placeholder.press('Enter');

    await checkResponseStatus(
      this.page,
      '/api/assemble/coming/pagination',
      201
    );
    await this.page.waitForTimeout(500);

    await this.page.waitForSelector(
      '.content-modal-right-menu .table-scroll table tbody',
      {
        state: 'visible'
      }
    );

    await this.page
      .locator('.content-modal-right-menu .table-scroll table tbody', {
        hasText: nameProduct
      })
      .isVisible();
  }

  async createComing() {
    await this.page.waitForTimeout(500);

    await this.page.waitForSelector(
      '.content-modal-right-menu .table-scroll table tbody',
      {
        state: 'visible'
      }
    );
    await this.page.locator('.checkbox_block').click();

    await checkResponseStatus(
      this.page,
      /api\/assemble\/complectkit\/getbyassembly\/\d+/,
      200
    );

    await this.page
      .locator('.content-modal-right-menu', {
        hasText: 'Скомплектованные наборы'
      })
      .isVisible();
    await this.page
      .locator('.content-modal-right-menu', {
        hasText: 'Скомплектованные наборы'
      })
      .locator('.checkbox_block')
      .click();
    await this.page.getByRole('button', { name: 'Выбрать' }).click();
    await this.page
      .locator('.btn-status', { hasText: ' Создать приход ' })
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/waybill/create', expectedStatus: 201 },
      { url: /api\/waybill\/\d+/, expectedStatus: 200 }
    ]);
  }
}

module.exports = ArrialAtTheWarehousePage;
