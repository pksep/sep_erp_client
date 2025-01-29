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

    await this.page
      .locator('h3', {
        hasText: 'Приход на склад от поставщика и производства'
      })
      .isVisible();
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
  async clickButtonCreateArrial() {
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
    const buttonsSelectAdmissionCbed = this.page
      .locator('.select_type_coming .type-operation')
      .filter({ hasText: ' Сборка ' });

    await expect(buttonsSelectAdmissionCbed).toBeVisible();
    await buttonsSelectAdmissionCbed.click();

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
    const buttonsSelectAdmission = this.page
      .locator('.select_type_coming .type-operation')
      .filter({ hasText: ' Металлообработка ' });

    expect(buttonsSelectAdmission).toBeVisible();
    await buttonsSelectAdmission.click();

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

  // // Перепроверить..
  // async searchNameProductModalWindow(nameProduct: string) {
  //   const searchTable = this.page
  //     .locator('.content-modal-right-menu')
  //     .getByPlaceholder('Поиск по Артиклу и Наименованию');
  //   await searchTable.isVisible();
  //   await searchTable.fill(nameProduct);
  //   await this.page.waitForTimeout(500);

  //   await searchTable.press('Enter');

  //   await checkResponseStatus(
  //     this.page,
  //     '/api/assemble/coming/pagination',
  //     201
  //   );
  //   await this.page.waitForTimeout(500);

  //   // await this.page.waitForSelector(
  //   //   '.content-modal-right-menu .table-scroll table tbody',
  //   //   {
  //   //     state: 'visible'
  //   //   }
  //   // );
  //   await this.visibleModalWindowTableBody();

  //   await this.page
  //     .locator('.content-modal-right-menu .table-scroll table tbody', {
  //       hasText: nameProduct
  //     })
  //     .isVisible();
  // }

  // Поиск в модальном окне по обозначению Детали
  async searchNameDetailModalWindow(designation: string) {
    await this.visibleModalWindowTableBody();
    const searchTable = this.page
      .locator('.content-modal-right-menu')
      .getByPlaceholder('Поиск по Артиклу и Наименованию');
    await searchTable.isVisible();
    await searchTable.fill(designation);
    expect(await searchTable.inputValue()).toBe(designation);
    await this.page.waitForTimeout(500);

    await searchTable.press('Enter');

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

  // Поиск в модальном окне по обознчению Сборки
  async searchNameProductCbedsModalWindow(designation: string) {
    await this.visibleModalWindowTableBody();
    const searchTable = this.page
      .locator('.content-modal-right-menu')
      .getByPlaceholder('Поиск по Артиклу и Наименованию');
    await searchTable.isVisible();
    await searchTable.fill(designation);
    expect(await searchTable.inputValue()).toBe(designation);
    await this.page.waitForTimeout(500);

    await searchTable.press('Enter');

    await checkResponseStatus(
      this.page,
      '/api/assemble/coming/pagination',
      201
    );

    await this.page.waitForTimeout(500);

    await this.page
      .locator('.content-modal-right-menu .table-scroll table tbody', {
        hasText: designation
      })
      .isVisible();
  }

  // Выбор чекбокса у детали
  async checkMark() {
    await this.page.locator('.checkbox_block').click();
  }

  // Выбор чекбокса у сборки
  async checkMarkCbed() {
    await this.page.locator('.checkbox_block').click();
    await checkResponseStatus(
      this.page,
      /api\/assemble\/complectkit\/getbyassembly\/\d+/,
      200
    );
    const modalWindow = this.page.locator('.content-modal-right-menu h3', {
      hasText: 'Скомплектованные наборы'
    });
    expect(modalWindow).toBeVisible();
  }

  // Выбор чекбокса в модальном окне Скомплектованные наборы
  async checkMarkCbedCompleteSets() {
    const modalWindowCompleteSet = this.page.locator(
      '.content-modal-right-menu:last-child'
    );
    await modalWindowCompleteSet.locator('.checkbox_block').nth(0).click();
  }

  // Нажатие на кнопку "Выбрать" в модальном окне скомплектованных наборов
  async clickButtonSelect() {
    const buttonSelect = this.page.getByRole('button', { name: 'Выбрать' });
    expect(buttonSelect).toBeVisible();
    await buttonSelect.click();
  }

  // Нажатие на кнопку в модальном окне "Создать приход" деталей
  async clickButtonComingDetail() {
    await this.page.waitForTimeout(500);

    const buttonComingModalWindow = this.page.locator('.btn-status', {
      hasText: ' Создать приход '
    });
    await buttonComingModalWindow.isVisible();
    await buttonComingModalWindow.click();

    await checkMultipleResponses(this.page, [
      { url: '/api/waybill/create', expectedStatus: 201 },
      { url: /api\/waybill\/\d+/, expectedStatus: 200 }
    ]);

    await this.hiddenModalWindow();
  }

  // Нажатие на кнопку в модальном окне "Создать приход" сборки -Проверить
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

  // Проверка, что модальное окно отображается
  private async visibleModalWindow() {
    await this.page.locator('.content-modal-right-menu').isVisible();
  }

  // Проверка, что тело таблицы в модальном окне отображается
  private async visibleModalWindowTableBody() {
    await this.page.waitForSelector(
      '.content-modal-right-menu .table-scroll table tbody',
      {
        state: 'visible'
      }
    );
  }

  // Проверка, что модальное окно не отображается
  private async hiddenModalWindow() {
    await expect(this.page.locator('.content-modal-right-menu')).toBeHidden();
  }
}

module.exports = ArrialAtTheWarehousePage;
