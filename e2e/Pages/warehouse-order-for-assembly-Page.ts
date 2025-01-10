import Module from 'module';
import {
  checkResponseStatus,
  checkMultipleResponses
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class WarehouseOrderForAssembly {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async searchProduct(nameProduct: string) {
    await this.page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .fill(nameProduct);
    await this.page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .press('Enter');

    await checkResponseStatus(this.page, '/api/assemble/sclad/pagination', 201);
  }

  // Поиск деталей в массиве + проставление отметок
  async searchCbed(arrayCbed: any) {
    // Перебор деталей из массива
    for (const cbed of arrayCbed) {
      await this.page
        .getByPlaceholder('Поиск по Артиклу и Наименованию')
        .fill(cbed.name);
      await this.page
        .getByPlaceholder('Поиск по Артиклу и Наименованию')
        .press('Enter');

      await checkResponseStatus(
        this.page,
        '/api/assemble/sclad/pagination',
        201
      );

      // Проставление отметки
      await this.page
        .locator(
          'body > div:nth-child(3) > div:nth-child(1) > div:nth-child(1) > div:nth-child(4) > div:nth-child(1) > div:nth-child(4) > div:nth-child(2) > table:nth-child(1) > tbody:nth-child(2) > tr:nth-child(1) > td:nth-child(12) > img:nth-child(2)'
        )
        .click();
    }
  }

  async checkDate(dateCheck: string) {
    const dateProduct = await this.page
      .locator('.scroll-table table tbody .td-row > td:nth-child(7)')
      .textContent();

    expect(dateProduct).toBe(dateCheck);

    await this.page
      .locator('.scroll-table tbody .td-row td:nth-child(8)')
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: /api\/product\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    const modal = await this.page.locator('.content-modal-right-menu');
    await expect(modal).toBeVisible();

    const modalDate = await modal
      .locator('.block tbody tr:first-child td:nth-child(3)')
      .first()
      .textContent();

    expect(modalDate).toEqual(dateProduct);
    console.log(
      `Дата плановой отгрузки со страницы Сборка Склад ${dateProduct} совпадает с датой задачи на отгрузку ${dateCheck}`
    );

    await this.page.mouse.dblclick(1, 1);
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  async removeOrderSclad() {
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await this.page
      .locator('.scroll-table tbody .td-row td:nth-child(15)')
      .click();

    await this.page
      .getByRole('button', { name: 'Переместить в архив' })
      .click();

    const miniModal = await this.page.locator('.mini-modal');
    await expect(miniModal).toBeVisible();

    await this.page.getByRole('button', { name: 'Подтвердить' }).click();

    await checkResponseStatus(this.page, /api\/assemble\/\d+/, 200);
  }

  async removeAllOrderSclad() {
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await this.page.locator('.scroll-table thead tr th:nth-child(15)').click();

    await this.page
      .getByRole('button', { name: 'Переместить в архив' })
      .click();

    const miniModal = await this.page.locator('.mini-modal');
    await expect(miniModal).toBeVisible();

    await this.page.getByRole('button', { name: 'Подтвердить' }).click();

    await checkResponseStatus(this.page, /api\/assemble\/\d+/, 200);
  }
}

module.exports = WarehouseOrderForAssembly;
