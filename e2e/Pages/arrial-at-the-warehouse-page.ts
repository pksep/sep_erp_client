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

  // Открытие страницы Приход на склад от поставщика и производства
  async open() {
    await this.page.goto('/comingsclad');
    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/waybill/pagination',
        expectedStatus: 201
      }
    ]);
  }

  // Поиск в основной таблице
  async searchNameProduct(nameProduct: string) {
    const placeholder = 'Поиск по Артиклу и Наименованию';
    const searchTable = this.page.getByPlaceholder(placeholder);
    await searchTable.fill(nameProduct);
    await searchTable.press('Enter');
    await checkResponseStatus(this.page, '/api/waybill/pagination', 201);
  }

  // Нажимаем на кнопку Создать приход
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

    await this.visibleModalWindow();
  }

  // В окне выбора от кого ожидаем поступления выбираем сборку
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

    await this.visibleModalWindow();

    await this.page.locator('.header_block', { hasText: 'Сборка' }).isVisible();

    await this.visibleModalWindowTableBody();
  }

  // В окне выбора от кого ожидаем поступления выбираем металлообработку
  async selectAdmissionMetalworking() {
    const buttonsSelectAdmission = this.page.waitForSelector(
      '.select_type_coming .type-operation'
    );
    (await buttonsSelectAdmission).isVisible();

    await this.page
      .locator('.select_type_coming .type-operation')
      .filter({ hasText: ' Металлообработка ' })
      .click();
    await checkResponseStatus(
      this.page,
      '/api/metaloworking/coming/pagination',
      201
    );

    await this.visibleModalWindow();

    await this.page
      .locator('.header_block', { hasText: 'Металлообработка' })
      .isVisible();

    await this.visibleModalWindowTableBody();
  }

  async searchNameProductModalWindow(nameProduct: string) {
    await this.visibleModalWindowTableBody();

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

    // await this.page.waitForSelector(
    //   '.content-modal-right-menu .table-scroll table tbody',
    //   {
    //     state: 'visible'
    //   }
    // );
    await this.visibleModalWindowTableBody();

    await this.page
      .locator('.content-modal-right-menu .table-scroll table tbody', {
        hasText: nameProduct
      })
      .isVisible();
  }

  async searchNameProductArrayDetailsModalWindow(designation: string) {
    await this.visibleModalWindowTableBody();

    const placeholder = this.page
      .locator('.content-modal-right-menu')
      .getByPlaceholder('Поиск по Артиклу и Наименованию');
    await placeholder.isVisible();
    await placeholder.fill(designation);
    await this.page.waitForTimeout(500);

    await placeholder.press('Enter');

    await checkResponseStatus(
      this.page,
      '/api/metaloworking/coming/pagination',
      201
    );
    await this.page.waitForTimeout(500);

    await this.visibleModalWindowTableBody();

    await this.page
      .locator('.content-modal-right-menu .table-scroll table tbody', {
        hasText: designation
      })
      .isVisible();
  }

  async createComingAssembly() {
    await this.page.waitForTimeout(500);

    await this.visibleModalWindowTableBody();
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

  private async visibleModalWindow() {
    await this.page.locator('.content-modal-right-menu').isVisible();
  }

  private async visibleModalWindowTableBody() {
    await this.page.waitForSelector(
      '.content-modal-right-menu .table-scroll table tbody',
      {
        state: 'visible'
      }
    );
  }
}

module.exports = ArrialAtTheWarehousePage;
