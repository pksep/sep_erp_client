import exp from 'constants';
import {
  checkResponseStatus,
  checkMultipleResponses,
  extractDataSpetification,
  getOrderNumberFromHeader
} from '../LaunchIntoProduction/Data/functions.ts';

import { Page, expect } from '@playwright/test';
import { exec } from 'child_process';

class LoadingtaskPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/issueshipment');

    await checkMultipleResponses(this.page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/shipments/pagination', expectedStatus: 201 }
    ]);

    await this.page
      .locator('h3', { hasText: 'Задачи на отгрузку' })
      .isVisible();

    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  async clickButtonCreate() {
    const buttonCreate = this.page.getByRole('button', {
      name: 'Создать заказ'
    });
    expect(buttonCreate).toBeVisible();
    await buttonCreate.click();

    await checkMultipleResponses(this.page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 }
    ]);
  }

  // Выбор изделия целая операция
  async choiceOrderProduct(name: string) {
    await this.page.getByRole('button', { name: 'Выбрать' }).click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 }
    ]);

    const searchProduct = this.page
      .locator('.product')
      .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');

    await searchProduct.fill(name);
    await searchProduct.press('Enter');

    await checkResponseStatus(this.page, '/api/product/pagination', 201);

    await this.page.getByRole('cell', { name: name }).nth(1).click();

    await checkResponseStatus(this.page, '/api/product/one', 201);

    await this.page.getByRole('button', { name: 'Выбрать' }).nth(1).click();
  }

  // Выбор изделия Разбиваем на составляющие
  async clickSelectButton() {
    const selectButton = this.page.getByRole('button', { name: 'Выбрать' });
    expect(selectButton).toBeVisible();
    await selectButton.click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 }
    ]);
  }

  async searchProductInModal(name: string) {
    const modalWindow = this.page.locator('.content-modal-right-menu');
    expect(modalWindow).toBeVisible();

    await modalWindow.locator('h3', { hasText: 'Выбрать изделие' }).isVisible();

    await this.page.waitForSelector('.product tbody .td-row', {
      state: 'visible'
    });

    const searchProduct = this.page
      .locator('.product')
      .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');

    expect(searchProduct).toBeVisible();
    await searchProduct.fill(name);
    await searchProduct.press('Enter');

    await checkResponseStatus(this.page, '/api/product/pagination', 201);
  }

  async choiceProductInModal(name: string) {
    await this.page.waitForSelector('.product tbody .td-row', {
      state: 'visible'
    });

    await this.page.getByRole('cell', { name: name }).nth(1).click();

    await checkResponseStatus(this.page, '/api/product/one', 201);
  }

  async clickSelectButtonModalWindow() {
    const selectButtonModalWindow = this.page.locator('.btn-status', {
      hasText: 'Выбрать'
    });
    expect(selectButtonModalWindow).toBeVisible();
    await selectButtonModalWindow.click();

    const modalWindow = this.page.locator('.content-modal-right-menu');
    await expect(modalWindow).toBeHidden();
  }

  async preservingDescendants(descendantsCbedArray, descendantsDetailArray) {
    const rows = this.page.locator('.tables_bf:nth-child(1) tbody tr');
    expect(await rows.count()).toBeGreaterThan(0);

    const { cbeds, detals, materialList, listPokDet } =
      await extractDataSpetification(rows);

    descendantsCbedArray.push(...cbeds);
    descendantsDetailArray.push(...detals);

    console.log(`cbeds: `, descendantsCbedArray);
    console.log(`detals: `, descendantsDetailArray);
    console.log('materialList: ', materialList);
    console.log('listPokDet: ', listPokDet);
  }

  async choiceBuyer(number: string) {
    const dropdownBuyer = this.page.locator('.buyer_select');
    expect(await dropdownBuyer.locator('option').count()).toBeGreaterThan(0);
    await expect(dropdownBuyer).toBeVisible();

    await dropdownBuyer.selectOption(number);
  }

  async quantityInOrder(number: string) {
    await this.page.locator('input[type="number"]').fill(number);
  }

  async changeQuantityInOrder(number: string) {
    const numberOrder = await this.page
      .locator('input[type="number"]')
      .textContent();
    console.log('Количество в заказе: ', numberOrder);
    await this.page.locator('input[type="number"]').fill(number);
  }

  private async dateCheck(inputValue: number) {
    const x = this.page.locator('.picter input').nth(inputValue);
    return x;
  }

  async changeDateInOrder(dateOrder: string, dateShipment: string) {
    const date1 = await this.dateCheck(0);
    const date2 = await this.dateCheck(1);

    await date1.fill(dateOrder);
    const dateInputValue1 = await date1.inputValue();
    console.log(dateInputValue1);
    expect(dateInputValue1).toBe(dateOrder);

    await date2.fill(dateShipment);
    const dateInputValue2 = await date2.inputValue();
    console.log(dateInputValue2);
    expect(dateInputValue2).toBe(dateShipment);
  }

  async clickButtonSaveOrder() {
    const buttonSaveOrder = this.page.getByRole('button', {
      name: 'Сохранить Заказ'
    });
    expect(buttonSaveOrder).toBeVisible();
    await buttonSaveOrder.click();

    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);
  }

  async saveNumberOrder() {
    const orderNumber = await getOrderNumberFromHeader(this.page);
    expect(orderNumber).toBeVisible();
    if (orderNumber) {
      console.log('Номер заказа: ', orderNumber);
    }
  }

  async choiceProduct(name: string) {
    const search = this.page.getByPlaceholder(
      'Поиск по Номеру заказа, артиклу или наименованию'
    );
    await search.fill(name);
    await search.press('Enter');

    await checkResponseStatus(this.page, '/api/shipments/pagination', 201);
    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await this.page.getByRole('cell', { name: name }).nth(1).click();
  }

  async clickButtonEdit() {
    await this.page.getByRole('button', { name: 'Изменить' }).click();

    await checkMultipleResponses(this.page, [
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);
  }

  async changeQuantityOrder(number: string) {
    await this.page.locator('input[type="number"]').fill(number);

    await this.page
      .getByRole('button', { name: 'Применить изменения' })
      .click();
  }
  async checkingCbedsDescendantsAfterChanges(
    cbedsFromOrder,
    cbedsFromOrderAfterChange,
    changeQuantityProductOrder
  ) {
    for (let i = 0; i < cbedsFromOrder.length; i++) {
      const initialQuantity = Number(cbedsFromOrder[i].quantity);
      const expectedQuantity =
        initialQuantity * Number(changeQuantityProductOrder);

      const updatedQuantity = Number(cbedsFromOrderAfterChange[i].quantity);

      expect(updatedQuantity).toBe(expectedQuantity);
      console.log(
        `Значение в первом массиве ${expectedQuantity} совпадает со значнение после изменения ${updatedQuantity}`
      );
    }
  }

  async changeProduct(name: string) {
    await this.page.getByRole('button', { name: 'Выбрать' }).click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 }
    ]);

    const searchProduct = this.page
      .locator('.product')
      .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');

    await searchProduct.fill(name);
    await searchProduct.press('Enter');

    await checkResponseStatus(this.page, '/api/product/pagination', 201);

    await this.page.getByRole('cell', { name: name }).nth(1).click();

    await checkResponseStatus(this.page, '/api/product/one', 201);

    await this.page.getByRole('button', { name: 'Выбрать' }).nth(1).click();
  }
}

module.exports = LoadingtaskPage;
