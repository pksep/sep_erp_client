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

    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  // Полный цикл запуска в производство сборочных единиц
  async launchIntoCbeds(arrayDescendatsCbeds) {
    for (let i = 0; i < arrayDescendatsCbeds.length; i++) {
      // Поиск по имени сборочных единиц
      await this.page.waitForSelector('.scroll-table tbody .td-row', {
        state: 'visible'
      });

      const searchDeficitCbed = this.page.getByPlaceholder(
        'Поиск СБ по Артиклу и Наименованию'
      );
      await searchDeficitCbed.fill(arrayDescendatsCbeds[i].name);
      expect(await searchDeficitCbed.inputValue()).toBe(
        arrayDescendatsCbeds[i].name
      );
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
      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(this.page, '/api/stock-order/', 201);
      await expect(modalWindow).toBeHidden();
    }
  }

  async checkDateShipment(arrayDescendatsCbeds) {
    for (let i = 0; i < arrayDescendatsCbeds.length; i++) {
      await checkDeficits(this.page, i, arrayDescendatsCbeds);
    }
  }

  async successMessage() {
    const successMessage = this.page.locator('.success-message');
    await expect(successMessage).toBeVisible();
  }
}

module.exports = DeficitcbedPage;
