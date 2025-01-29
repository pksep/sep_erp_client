import exp from 'constants';
import {
  checkResponseStatus,
  checkMultipleResponses,
  extractDataSpetification
} from '../LoadingTask/Data/functions';

import { Page, expect } from 'playwright/test';

class DeficitizdPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/deficitizd');

    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/product/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      }
    ]);

    await this.page.locator('h3', { hasText: 'Дефицит Продукции' }).isVisible();

    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  // Поиск по имени в таблице
  async searchProduct(name: string) {
    const search = this.page.getByPlaceholder('Поиск по Изделия');
    expect(search).toBeVisible();
    await search.fill(name);
    const searchValue = await search.inputValue();

    expect(searchValue).toBe(name);

    await search.press('Enter');

    await checkResponseStatus(this.page, '/api/product/deficits', 201);

    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  // Полный цикл проверки дат плановой отгрузки
  async checkOrderDate(dateOrder: string) {
    const dateDeficit = await this.page
      .locator('.scroll-table table tbody .td-row > td:nth-child(7)')
      .textContent();

    console.log('Дата плановой отгрузки:', dateDeficit);

    await this.page
      .locator('.scroll-table table tbody .td-row td:nth-child(8)')
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: /api\/product\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    const modal = this.page.locator('.content-modal-right-menu');
    await expect(modal).toBeVisible();

    const modalDate = await modal
      .locator('.block tbody tr:first-child td:nth-child(4)')
      .first()
      .textContent();

    expect(dateDeficit).toBe(dateOrder);
    expect(dateDeficit).toBe(modalDate);
    console.log('Дата план. отгрузки со страницы дефицитов: ', dateDeficit);
    await this.page.mouse.dblclick(1, 1);
    expect(modal).toBeHidden();
  }

  // Разбили цикл проверки даты плановой отгрузки
  async compareShipmentDate(dateShipment: string) {
    const dateDeficit = await this.page
      .locator('.scroll-table table tbody .td-row > td:nth-child(7)')
      .textContent();

    expect(dateDeficit).toBe(dateShipment);
  }

  async clickOnOrderIcon(dateShipment: string) {
    await this.page
      .locator('.scroll-table table tbody .td-row td:nth-child(8)')
      .click();
    const modal = this.page.locator('.content-modal-right-menu');
    await expect(modal).toBeVisible();

    const modalDate = await modal
      .locator('.block tbody tr:first-child td:nth-child(4)')
      .first()
      .textContent();

    expect(dateShipment).toBe(modalDate);
  }

  async closeModalWindow() {
    const modal = this.page.locator('.content-modal-right-menu');
    await this.page.mouse.dblclick(1, 1);
    expect(modal).toBeHidden();
  }

  // Полный цикл запуск в производство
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

    const modalWindowNameProduct = this.page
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

  // Разбиваем цикл на составляющие
  async markCheckbox() {
    const checkbox = this.page.locator(
      '.scroll-table table tbody .td-row .checkbox_block'
    );
    await checkbox.click();
  }

  async clickButtonLaunchIntoProduct() {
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
  }

  async enterQuantityModalWindow(number: string) {
    const enterQuantity = this.page
      .locator('.content-modal-right-menu')
      .getByRole('spinbutton');

    await enterQuantity.fill(number);
    expect(await enterQuantity.inputValue()).toBe(number);
  }

  async clickButtonIntoProductModalWindow() {
    const modalWindow = this.page.locator('.content-modal-right-menu');
    const buttonIntoProductModalWindow = this.page.locator('.btn-status', {
      hasText: ' В производство '
    });
    expect(buttonIntoProductModalWindow).toBeVisible();
    await buttonIntoProductModalWindow.click();

    await checkResponseStatus(this.page, '/api/stock-order/', 201);
    await expect(modalWindow).toBeHidden();
  }

  // Уведомление об успешности
  async successMessage() {
    const successMessage = this.page.locator('.success-message');
    await expect(successMessage).toBeVisible();
  }
}

module.exports = DeficitizdPage;
