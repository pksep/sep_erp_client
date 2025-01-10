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
      await this.page
        .locator(
          'body > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(4) > div:nth-child(2) > table:nth-child(1) > tbody:nth-child(2) > tr:nth-child(1) > td:nth-child(11) > img:nth-child(2)'
        )
        .click();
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
