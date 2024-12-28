import { nameProduct } from '../Launch-into-production/data/create-product';
import {
  checkResponseStatus,
  checkMultipleResponses,
  extractDataSpetification
} from '../Launch-into-production/data/functions';

import { Page, expect } from 'playwright/test';

class DeficitizdPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async searchProduct(name: string) {
    await this.page.getByPlaceholder('Поиск по Изделия').fill(name);
    await this.page.getByPlaceholder('Поиск по Изделия').press('Enter');

    await checkResponseStatus(this.page, '/api/product/deficits', 201);

    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  async checkOrderDate(dateOrder: string) {
    console.log(
      await this.page
        .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
        .textContent()
    );

    const dateDeficit = await this.page
      .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
      .textContent();

    await this.page
      .locator('.scroll-table table tbody .td-row td:nth-child(7)')
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: /api\/product\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    const modal = this.page.locator('.content-modal-right-menu');
    await expect(modal).toBeVisible();

    const modalDate = await modal
      .locator('.block tbody tr:first-child td:nth-child(3)')
      .first()
      .textContent();

    expect(dateDeficit).toBe(dateOrder);
    expect(dateDeficit).toBe(modalDate);
    console.log('Дата план. отгрузки со страницы дефицитов: ', dateDeficit);
    await this.page.mouse.dblclick(1, 1);
  }

  async launchIntoProduction(number: string) {
    const nameProduct = await this.page
      .locator('.scroll-table table tbody .td-row > td:nth-child(5)')
      .textContent();

    await this.page
      .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
      .click();

    await this.page
      .getByRole('button', { name: 'Запустить в производство' })
      .click();

    await checkResponseStatus(this.page, '/api/stock-order/count/', 200);

    const modalWindow = this.page.locator('.content-modal-right-menu');

    await modalWindow.isVisible();

    const modalWindowNameProduct = await this.page
      .locator(
        '.content-modal-right-menu table tbody tr:first-child td:nth-child(3)'
      )
      .first();
    const modalNameComparison = await modalWindowNameProduct.textContent();

    expect(modalNameComparison).toBe(nameProduct);

    await this.page
      .locator('.content-modal-right-menu')
      .getByRole('spinbutton')
      .fill(number);

    await modalWindow.getByRole('button', { name: ' В производство ' }).click();

    await checkResponseStatus(this.page, '/api/stock-order/', 201);
  }
}

module.exports = DeficitizdPage;
