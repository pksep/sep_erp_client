import {
  checkResponseStatus,
  checkMultipleResponses,
  extractDataSpetification
} from '../LoadingTask/Data/functions';

import { Page, expect } from '@playwright/test';

class BasedetalsPage {
  private page: Page;
  constructor(page) {
    this.page = page;
  }

  async open() {
    await this.page.goto('/basedetals');

    await checkMultipleResponses(this.page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);

    await this.page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  }

  async searchProductAndChoice(name) {
    const placeholder = await this.page
      .locator('.product')
      .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');

    await placeholder.fill(name);
    await placeholder.press('Enter');

    await checkResponseStatus(this.page, '/api/product/pagination', 201);

    await this.page.getByRole('cell', { name: name }).nth(1).click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/detal/pagination', expectedStatus: 201 }
    ]);
  }

  async clickButtonEditProduct() {
    await this.page
      .getByRole('button', { name: 'Редактировать' })
      .nth(0)
      .click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: /api\/product\/tech_by_id_product\/\d+/, expectedStatus: 200 }
    ]);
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

  async clickButtonReturnBase() {
    await this.page.getByRole('button', { name: 'В базу' }).click();

    await checkMultipleResponses(this.page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);
  }

  // Доделать: Функция должна захватывать потомков сборки в отдельный массив
  async processDescendantsCbed(descendantsCbed: any) {
    const results = {
      cbedData: {},
      detailData: {}
    };

    for (const cbed of descendantsCbed) {
      await this.page.waitForSelector('.tables_bf tbody tr.td-row', {
        state: 'visible'
      });

      await this.page
        .locator('.tables_bf tbody tr.td-row', { hasText: cbed.name })
        .nth(0)
        .click();

      const modal = this.page.locator('.content-modal-right-menu');
      await checkMultipleResponses(this.page, [
        { url: '/api/cbed/one', expectedStatus: 201 },
        { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
      ]);
      await expect(modal).toBeVisible();

      const rows = this.page.locator(
        '.right_info_block .tables_bf:nth-child(1) tbody tr'
      );

      if ((await rows.count()) > 0) {
        const { cbeds, detals } = await extractDataSpetification(rows);

        if (cbeds.length > 0) {
          results.cbedData[cbed.name] = cbeds;
        }
        if (detals.length > 0) {
          results.detailData[cbed.name] = detals;
        }

        console.log(`cbeds for ${cbed.name}: `, results.cbedData[cbed.name]);
        console.log(`detals for ${cbed.name}: `, results.detailData[cbed.name]);
      }

      await this.page.mouse.dblclick(1, 1);
      await this.page.waitForSelector('.tables_bf tbody tr.td-row', {
        state: 'visible'
      });
      await expect(modal).not.toBeVisible();
    }

    return results;
  }
}

module.exports = BasedetalsPage;
