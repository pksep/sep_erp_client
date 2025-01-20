import {
  checkResponseStatus,
  checkMultipleResponses
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

// Металлообработка склад
class WarehouseOrderForParts {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  // Поиск детали по имени
  async searchDetail(nameDetail: string) {
    await this.page
      .getByPlaceholder('Поиск по Артиклу, Наименованию и Заготовки')
      .fill(nameDetail);
    await this.page
      .getByPlaceholder('Поиск по Артиклу, Наименованию и Заготовки')
      .press('Enter');

    await checkResponseStatus(this.page, '/api/metaloworking/pagination', 201);
  }

  // Поиск деталей в массиве + проставление отметок
  async searchDetails(arrayDetails: any) {
    // Перебор деталей из массива
    for (const detail of arrayDetails) {
      await this.page.waitForSelector('.scroll-table table tbody', {
        state: 'visible'
      });

      await this.page
        .getByPlaceholder('Поиск по Артиклу, Наименованию и Заготовки')
        .fill(detail.name);
      await this.page
        .getByPlaceholder('Поиск по Артиклу, Наименованию и Заготовки')
        .press('Enter');

      await checkResponseStatus(
        this.page,
        '/api/metaloworking/pagination',
        201
      );

      // Проставление отметки
      await this.page.locator('//tbody/tr[1]/td[12]/img[1]').click();

      await checkMultipleResponses(this.page, [
        { url: /api\/metaloworking\/\d+/, expectedStatus: 200 },
        { url: '/api/users/data/true', expectedStatus: 200 }
      ]);

      await this.page.locator('.content-modal-right-menu').isVisible();

      const quantityRemaining = await this.page.locator(
        '.table-end tbody .td-row td:nth-child(8)'
      );

      const quantityText = await quantityRemaining.textContent();

      console.log('Количество которое осталось сделать:', quantityText);

      await this.page.locator(".work_operation[rowspan='1']").click();

      await this.page
        .getByRole('button', {
          name: ' Добавить Отметку для выбранной операции '
        })
        .click();

      await checkMultipleResponses(this.page, [
        { url: 'api/users/data/true', expectedStatus: 200 },
        { url: '/api/marks/marks/operations', expectedStatus: 201 },
        { url: '/api/operation/typeoperation', expectedStatus: 200 }
      ]);

      await this.page.locator('.content-modal-right-menu').nth(1).isVisible();

      const trimmedQuantityText = quantityText ? quantityText.trim() : '0'; // Default to '0' if null
      // Убедитесь, что поле ввода доступно
      await this.page.locator("input[value='1']").fill(trimmedQuantityText);

      await this.page
        .getByRole('button', { name: ' Сохранить Отметку ' })
        .click();

      await checkResponseStatus(this.page, '/api/marks/mark', 201);

      await this.page.mouse.dblclick(1, 1);
    }
  }

  async removeAllOrderSclad() {
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await this.page.locator('#th14').nth(0).click();

    await this.page
      .getByRole('button', { name: 'Переместить в архив' })
      .click();

    const miniModal = await this.page.locator('.mini-modal');
    await expect(miniModal).toBeVisible();

    await this.page.getByRole('button', { name: 'Подтвердить' }).click();

    await checkResponseStatus(this.page, /api\/metaloworking\/\d+/, 200);
  }
}

module.exports = WarehouseOrderForParts;
