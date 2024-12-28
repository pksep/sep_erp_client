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

  async searchProduct(nameProduct) {
    await this.page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .fill(nameProduct);
    await this.page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .press('Enter');

    await checkResponseStatus(this.page, '/api/assemble/sclad/pagination', 201);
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
}

module.exports = WarehouseOrderForAssembly;
