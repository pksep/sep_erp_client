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

  async searchNameProduct(nameProduct) {
    await this.page.waitForSelector('.scroll-table table tbody', {
      state: 'visible'
    });

    const placeholder = 'Поиск по Номеру заказа, артиклу или наименованию';
    const searchTable = this.page.getByPlaceholder(placeholder);
    await searchTable.fill(nameProduct);
    await searchTable.press('Enter');
    await checkResponseStatus(this.page, '/api/shipments/pagination', 201);
  }

  async clickCheckBox() {
    await this.page.locator('.checkbox_block').nth(1).click();
    await checkResponseStatus(
      this.page,
      /api\/shipments\/light\/\d+\/true/,
      200
    );

    await this.page.locator('.content-modal-right-menu').isVisible();
    await this.page.mouse.dblclick(1, 1);
  }

  async buttonShipClick() {
    await this.page.getByRole('button', { name: 'Отгрузить' }).click();

    await checkResponseStatus(
      this.page,
      /api\/shipments\/light\/\d+\/true/,
      200
    );

    const modalShip = await this.page.locator('.content-modal-right-menu');
    await modalShip.isVisible();
    await modalShip.locator('h3', { hasText: 'Отгрузка' }).isVisible();
  }

  async buttonShipModalWindowClick() {
    await this.page.locator('.btn-status', { hasText: 'Отгрузить' }).click();

    await checkMultipleResponses(this.page, [
      { url: '/api/shipments/shcheck', expectedStatus: 201 },
      { url: '/api/shipments/pagination', expectedStatus: 201 }
    ]);
    await this.page.locator('.success-message').isVisible();
  }
}

module.exports = WarehouseShippingTasksPage;
