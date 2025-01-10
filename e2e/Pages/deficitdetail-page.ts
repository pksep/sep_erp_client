import {
  checkResponseStatus,
  checkMultipleResponses,
  checkDeficitsDetail,
  checkDeficits
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class DeficitdetailPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async launchIntoDetail(arrayDescendatsDetails: any) {
    for (let i = 0; i < arrayDescendatsDetails.length; i++) {
      await checkDeficitsDetail(this.page, i, arrayDescendatsDetails);

      await this.page
        .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
        .click();

      await this.page
        .getByRole('button', { name: 'Запустить в производство' })
        .click();

      await checkResponseStatus(this.page, '/api/stock-order/count/', 200);

      const modalWindow = this.page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(this.page, '/api/stock-order/', 201);
      await this.page.waitForSelector('.scroll-table tbody .td-row', {
        state: 'visible'
      });
    }
  }

  async checkDateShipment(arrayDescendatsDetails) {
    for (let i = 0; i < arrayDescendatsDetails.length; i++) {
      await checkDeficitsDetail(this.page, i, arrayDescendatsDetails);
    }
  }
}
module.exports = DeficitdetailPage;
