import {
  checkMultipleResponses,
  checkResponseStatus
} from '../LoadingTask/Data/functions';
import { Page, expect } from 'playwright/test';

class WarehouseShippingTasksPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  // Открытие страницы Склад: Задачи на отгрузку
  async open() {
    await this.page.goto('/issuetopull');
    await checkMultipleResponses(this.page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      {
        url: '/api/shipments/pagination',
        expectedStatus: 201
      }
    ]);

    await this.page
      .locator('h3', {
        hasText: 'Склад: Задачи на отгрузку'
      })
      .isVisible();

    await this.visibleTableBody();
  }

  // Поиск в таблице по имени изделия
  async searchNameProduct(nameProduct: string) {
    await this.page.waitForSelector('.scroll-table table tbody', {
      state: 'visible'
    });

    const placeholder = 'Поиск по Номеру заказа, артиклу или наименованию';
    const searchTable = this.page.getByPlaceholder(placeholder);
    await searchTable.fill(nameProduct);
    expect(await searchTable.inputValue()).toBe(nameProduct);
    await searchTable.press('Enter');
    await checkResponseStatus(this.page, '/api/shipments/pagination', 201);
  }

  // Отмечаем чекбокс первой записи
  async clickCheckBox() {
    await this.page.locator('.checkbox_block').nth(0).click();
    await checkResponseStatus(
      this.page,
      /api\/shipments\/light\/\d+\/true/,
      200
    );

    // Открывается модальное окно комплектации - это баг ждем как поправят
    await this.visibleModalWindow();
    await this.page.mouse.dblclick(1, 1);
    await this.hiddenModalWindow();
  }

  // Нажимаем на кнопку отгрузить
  async clickButtonShip() {
    await this.page.getByRole('button', { name: 'Отгрузить' }).click();

    await checkResponseStatus(
      this.page,
      /api\/shipments\/light\/\d+\/true/,
      200
    );

    await this.visibleModalWindow();
    const modalShip = this.page.locator('.content-modal-right-menu');
    await modalShip.locator('h3', { hasText: 'Отгрузка' }).isVisible();
  }

  // Нажимаем на кнопку отгрузить в модальном окне
  async clickButtonShipModalWindow() {
    const buttonShipModalWindow = this.page.locator('.btn-status', {
      hasText: 'Отгрузить'
    });
    expect(buttonShipModalWindow).toBeVisible();
    await buttonShipModalWindow.click();

    await checkMultipleResponses(this.page, [
      { url: '/api/shipments/shcheck', expectedStatus: 201 },
      { url: '/api/shipments/pagination', expectedStatus: 201 }
    ]);
    await this.hiddenModalWindow();
  }

  private async visibleModalWindow() {
    await this.page.locator('.content-modal-right-menu').isVisible();
  }

  private async visibleTableBody() {
    await (
      await this.page.waitForSelector('.scroll-table table tbody')
    ).isVisible();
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

  async successMessage() {
    const successMessage = this.page.locator('.success-message');
    await expect(successMessage).toBeVisible();
  }
}

module.exports = WarehouseShippingTasksPage;
