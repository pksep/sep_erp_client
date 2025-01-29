import {
  checkResponseStatus,
  checkMultipleResponses,
  checkDeficits
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class DeficitcbedPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/deficitcbed');

    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: 'api/roles/one/1', expectedStatus: 200 },
      { url: '/api/cbed/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    await this.page
      .locator('h3', { hasText: 'Дефицит Сборочных Едениц' })
      .isVisible();

    await this.waitTableBody();
  }

  // Полный цикл запуска в производство сборочных единиц
  async launchIntoCbeds(designation: string) {
    // Поиск по имени сборочных единиц

    const searchDeficitCbed = this.page.getByPlaceholder(
      'Поиск СБ по Артиклу и Наименованию'
    );
    await searchDeficitCbed.fill(designation);
    expect(await searchDeficitCbed.inputValue()).toBe(designation);
    await searchDeficitCbed.press('Enter');

    await checkResponseStatus(this.page, '/api/cbed/deficits', 201);

    // Чекбокс
    const checkbox = this.page.locator(
      '.scroll-table table tbody .td-row .checkbox_block'
    );
    await checkbox.click();

    // Нажатие на кнопку запуск в производство
    const buttonLaunchIntoProduct = this.page.getByRole('button', {
      name: 'Запустить в производство'
    });
    expect(buttonLaunchIntoProduct).toBeVisible();
    await buttonLaunchIntoProduct.click();

    await checkResponseStatus(this.page, '/api/stock-order/count/', 200);

    const modalWindow = this.page.locator('.content-modal-right-menu', {
      hasText: 'Запустить в производство'
    });

    await modalWindow.isVisible();

    // Нажатие на кнопку в производство
    await modalWindow.getByRole('button', { name: ' В производство ' }).click();

    await checkResponseStatus(this.page, '/api/stock-order/', 201);
    await expect(modalWindow).toBeHidden();
  }

  // Поиск по имени сборочных единиц
  async searchCbed(designation: string) {
    await this.waitTableBody();
    const searchDeficitCbed = this.page.getByPlaceholder(
      'Поиск СБ по Артиклу и Наименованию'
    );
    await searchDeficitCbed.fill(designation);
    expect(await searchDeficitCbed.inputValue()).toBe(designation);
    await searchDeficitCbed.press('Enter');

    await checkResponseStatus(this.page, '/api/cbed/deficits', 201);
  }

  // Отмечаем чекбоксом первую запись
  async checkboxMark() {
    const checkbox = this.page.locator(
      '.scroll-table table tbody .td-row .checkbox_block'
    );
    await checkbox.click();
  }

  // Нажатие на кнопку запуск в производство
  async clickButtonLauchIntoProduct() {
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
    await buttonToProduction.click();

    await checkResponseStatus(this.page, '/api/stock-order/', 201);
    await this.hiddenModalWindow();
  }

  // Переработать...
  async checkDateShipment(arrayDescendatsCbeds) {
    for (let i = 0; i < arrayDescendatsCbeds.length; i++) {
      await checkDeficits(this.page, i, arrayDescendatsCbeds);
    }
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

  private async waitTableBody() {
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  async successMessage() {
    const successMessage = this.page.locator('.success-message');
    await expect(successMessage).toBeVisible();
  }
}

module.exports = DeficitcbedPage;
