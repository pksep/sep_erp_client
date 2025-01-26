import { exec } from 'child_process';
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

  async open() {
    await this.page.goto('/metalloworkingsclad');

    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/metaloworking/pagination', expectedStatus: 201 }
    ]);

    await this.page
      .locator('h3', { hasText: 'Металлообработка склад' })
      .isVisible();

    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  // Поиск детали по имени
  async searchDetail(nameDetail: string) {
    await this.page.waitForSelector('.scroll-table table tbody', {
      state: 'visible'
    });

    const searchDetail = this.page.getByPlaceholder(
      'Поиск по Артиклу, Наименованию и Заготовки'
    );
    await searchDetail.fill(nameDetail);
    expect(await searchDetail.inputValue()).toBe(nameDetail);
    await searchDetail.press('Enter');

    await checkResponseStatus(this.page, '/api/metaloworking/pagination', 201);
  }

  // Поиск деталей в массиве + проставление отметок
  async searchDetails(arrayDetails: any[]) {
    // Перебор деталей из массива
    for (const detail of arrayDetails) {
      await this.page.waitForSelector('.scroll-table table tbody', {
        state: 'visible'
      });

      const searchDetail = this.page.getByPlaceholder(
        'Поиск по Артиклу, Наименованию и Заготовки'
      );
      await searchDetail.fill(detail.name);
      expect(await searchDetail.inputValue()).toBe(detail.name);
      await searchDetail.press('Enter');

      await checkResponseStatus(
        this.page,
        '/api/metaloworking/pagination',
        201
      );

      // Нажимаем на иконку в столбце Операции
      await this.clickOperatonIcon();

      // Проверка отображения модального окна Производственного пути
      await this.modalWindowProductionPathVisible();

      // Получение количества которое осталось сделать
      await this.fetchRemainingCount(0);

      // Выбираем первую технологическую операцию
      await this.selectTechnologicalOperation(0);

      // Нажимаем на конпку добавления отметки
      await this.clickButtonAddCheckMark();

      // Проверяем, что модальное окно Отметки о выполнении отображается
      await this.modalWindowCherMarkVisible();

      // Вводим количество которое осталось сделать в поле инпута количество для выполненных деталей
      await this.setCompletedPartsCount();

      // Нажимаем на кнопку сохранить отметку
      await this.clickButtonSaveMark();

      // Закрываем модальное окно производтвенного пути детали
      await this.closeModalWindow();
    }
  }

  // Нажимаем на иконку в столбце Операции
  async clickOperatonIcon() {
    const iconOperation = this.page.locator('//tbody/tr[1]/td[12]/img[1]');
    await iconOperation.isVisible();
    await iconOperation.click();

    await checkMultipleResponses(this.page, [
      { url: /api\/metaloworking\/\d+/, expectedStatus: 200 },
      { url: '/api/users/data/true', expectedStatus: 200 }
    ]);
  }

  // Проверяем, что модальное окно Производвенного пути отображается
  private async modalWindowProductionPathVisible() {
    const modalWidow = this.page.locator('.content-modal-right-menu', {
      hasText: 'Производственный путь Детали'
    });
    await modalWidow.isVisible();
  }

  // Переменная для получения значения из ячейки осталось сделать модального окна Производственного пути fetchRemainingCount
  private quantityLeftToDo: string | null = null;

  // Сохраняем данные из ячейки Осталось сделать
  private async fetchRemainingCount(numberProcess: number) {
    const quantityRemaining = this.page
      .locator('.table-end tbody .td-row td:nth-child(8)')
      .nth(numberProcess);

    this.quantityLeftToDo = await quantityRemaining.textContent();

    console.log('Количество которое осталось сделать:', this.quantityLeftToDo);
  }

  // Вводим количество которое осталось сделать в поле инпута количество для выполненных деталей
  private async setCompletedPartsCount() {
    const trimmedQuantity = this.quantityLeftToDo
      ? this.quantityLeftToDo.trim()
      : '0';

    const inputQuantityDetails = this.page
      .locator("input[type='number']")
      .nth(0);

    expect(await inputQuantityDetails.inputValue()).toBe('1');
    await inputQuantityDetails.fill(trimmedQuantity);
    expect(await inputQuantityDetails.inputValue()).toBe(trimmedQuantity);
  }

  // Нажимаем на ячейку статуса технелогической операции для того чтобы выделить операцию
  private async selectTechnologicalOperation(numberProcess: number) {
    await this.page
      .locator("td[class='work_operation']")
      .nth(numberProcess)
      .click();
  }

  // Нажимаем на кнопку Добавить отметку для выбранной операции
  private async clickButtonAddCheckMark() {
    const buttonMark = this.page.getByRole('button', {
      name: ' Добавить Отметку для выбранной операции '
    });
    await buttonMark.isVisible();
    await buttonMark.click();

    await checkMultipleResponses(this.page, [
      { url: 'api/users/data/true', expectedStatus: 200 },
      { url: '/api/marks/marks/operations', expectedStatus: 201 },
      { url: '/api/operation/typeoperation', expectedStatus: 200 }
    ]);
  }

  // Проверка, что модальное окно Отметка о выполнении отображается
  private async modalWindowCherMarkVisible() {
    const modalWindowCheckMark = this.page.locator(
      '.content-modal-right-menu h3',
      {
        hasText: 'Отметка о выполнении'
      }
    );
    await modalWindowCheckMark.isVisible();
  }

  // Проверка, что модальное окно Отметка о выполнении закрылось
  private async modalWindowCherMarkHidden() {
    const modalWindowCheckMark = this.page.locator(
      '.content-modal-right-menu h3',
      {
        hasText: 'Отметка о выполнении'
      }
    );
    await modalWindowCheckMark.isHidden();
  }

  // Нажатие на кнопку Сохранить отметку модального окна Отметка о выполнении
  private async clickButtonSaveMark() {
    const buttonSaveMark = this.page.getByRole('button', {
      name: ' Сохранить Отметку '
    });

    expect(buttonSaveMark).toBeVisible();
    await buttonSaveMark.click();

    await checkResponseStatus(this.page, '/api/marks/mark', 201);
    await this.modalWindowCherMarkHidden();
  }

  // Закрытие модального окна
  private async closeModalWindow() {
    await this.page.mouse.dblclick(1, 1);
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
