import {
  checkResponseStatus,
  checkMultipleResponses,
  checkDeficits
} from '../loading-task/data/functions';

import { Page, expect } from '@playwright/test';

class DeficitcbedPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async launchIntoCbeds(arrayDescendatsCbeds) {
    for (let i = 0; i < arrayDescendatsCbeds.length; i++) {
      await checkDeficits(this.page, i, arrayDescendatsCbeds);

      await this.page
        .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
        .click();

      await this.page
        .getByRole('button', { name: 'Запустить в производство' })
        .click();

      await checkResponseStatus(this.page, '/api/stock-order/count/', 200);

      const modalWindow = this.page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      // await this.page
      //   .locator('.content-modal-right-menu')
      //   .getByRole('spinbutton')
      //   .fill(numberLaunchedProduction);

      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(this.page, '/api/stock-order/', 201);
      await this.page.waitForSelector('.scroll-table tbody .td-row', {
        state: 'visible'
      });
    }
  }

  async checkDateShipment(arrayDescendatsCbeds) {
    for (let i = 0; i < arrayDescendatsCbeds.length; i++) {
      await checkDeficits(this.page, i, arrayDescendatsCbeds);
    }
  }
}

module.exports = DeficitcbedPage;
