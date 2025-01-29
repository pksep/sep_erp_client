import {
  checkResponseStatus,
  checkMultipleResponses,
  checkDeficitsDetail,
  checkDeficits
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class DeficitdetailPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/deficitdetal');

    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/detal/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    await this.page.locator('h3', { hasText: 'Дефицит Деталей' }).isVisible();

    await this.waitTableBody();
  }

  // Полный цикл запуска в производство деталей
  async launchIntoDetail(arrayDescendatsDetails: any) {
    for (let i = 0; i < arrayDescendatsDetails.length; i++) {
      // Поиск по имени деталей
      await this.page.waitForSelector('.scroll-table tbody .td-row', {
        state: 'visible'
      });

      const searchDeficitDetail = this.page.getByPlaceholder(
        'Поиск по Артиклу и Наименованию'
      );
      await searchDeficitDetail.fill(arrayDescendatsDetails[i].name);
      expect(await searchDeficitDetail.inputValue()).toBe(
        arrayDescendatsDetails[i].name
      );
      await searchDeficitDetail.press('Enter');

      await checkResponseStatus(this.page, '/api/detal/deficits', 201);

      // Чекбокс
      const checkbox = this.page.locator(
        '.scroll-table table tbody .td-row .checkbox_block'
      );
      await checkbox.click();

      // Нажатие на кнопку запустить в производство
      const buttonLaunchIntoProduct = this.page.getByRole('button', {
        name: 'Запустить в производство'
      });
      expect(buttonLaunchIntoProduct).toBeVisible();
      await buttonLaunchIntoProduct.click();

      await checkResponseStatus(this.page, '/api/stock-order/count/', 200);

      const modalWindow = this.page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      // Нажатие на кнопку в производство
      const buttonIntoProductModalWindow = this.page.locator('.btn-status', {
        hasText: ' В производство '
      });
      await buttonIntoProductModalWindow.click();

      await checkResponseStatus(this.page, '/api/stock-order/', 201);
      await expect(modalWindow).toBeHidden();
    }
  }

  // Поиск по обозначению детали
  async searchDetail(designation: string) {
    const searchDeficitDetail = this.page.getByPlaceholder(
      'Поиск по Артиклу и Наименованию'
    );
    await searchDeficitDetail.fill(designation);
    expect(await searchDeficitDetail.inputValue()).toBe(designation);
    await searchDeficitDetail.press('Enter');

    await checkResponseStatus(this.page, '/api/detal/deficits', 201);
  }

  // Отмечаем чекбокс первой записи
  async checkboxMark() {
    const checkbox = this.page.locator(
      '.scroll-table table tbody .td-row .checkbox_block'
    );
    await checkbox.click();
  }

  // Нажимаем на кнопку "Запустить в производство"
  async clickButtonLaunchIntoProduct() {
    const buttonLaunchIntoProduct = this.page.getByRole('button', {
      name: 'Запустить в производство'
    });

    expect(buttonLaunchIntoProduct).toBeVisible();
    await buttonLaunchIntoProduct.click();

    await checkResponseStatus(this.page, '/api/stock-order/count/', 200);

    await this.visibleModalWindow();

    const modalWindow = this.page.locator('.content-modal-right-menu', {
      hasText: 'Запустить в производство'
    });

    await modalWindow.isVisible();
  }

  // Нажатие на кнопку в производство
  async clickButtonToProduction() {
    const buttonToProduction = this.page.locator('.btn-status', {
      hasText: ' В производство '
    });
    expect(buttonToProduction).toBeVisible();
    await buttonToProduction.click();

    await checkResponseStatus(this.page, '/api/stock-order/', 201);
    await this.hiddenModalWindow();
  }

  // Переработать...
  async checkDateShipment(arrayDescendatsDetails) {
    for (let i = 0; i < arrayDescendatsDetails.length; i++) {
      await checkDeficitsDetail(this.page, i, arrayDescendatsDetails);
    }
  }

  // Ожидаем отображения тела таблицы
  private async waitTableBody() {
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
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

  async successMessage() {
    const successMessage = this.page.locator('.success-message');
    await expect(successMessage).toBeVisible();
  }
}

module.exports = DeficitdetailPage;
