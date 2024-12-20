import {
  checkResponseStatus,
  checkMultipleResponses,
  extractDataFromTableNew,
  extractDataFromTable,
  extractDataFromTableNew2
} from './utils/functions';
import { expect, test } from '@playwright/test';

import {
  nameProductForOrder,
  placeholder,
  quantityProductOrder,
  dateShipment
} from './utils/constants';
import {
  descendants,
  descendantsCbed,
  descendantsDetail,
  descendantsOrder
} from './utils/array';
import { descendantsProduct } from '../Launch into production/utils/array';

test.setTimeout(40000);

test.describe.serial('Отгрузка задачи', () => {
  test.beforeEach('Авторизация', async ({ page }) => {
    // <span style={{color: "red"}}>TODO: Не успеваем догрузить данные и загружается только титульная без данных</span>
    await page.goto('/');

    await page.waitForResponse('/api/users/data/true', {
      timeout: 10000
    });
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('#tabel');

    await page.getByLabel('Пароль').fill('54321');
    await page.getByRole('button', { name: 'Войти' }).click();

    await checkResponseStatus(page, '/api/auth/login', 201);
    await checkResponseStatus(page, '/api/issue', 200);
    await checkResponseStatus(
      page,
      '/api/operation/typeoperation/static/metall',
      200
    );

    await page.waitForLoadState('domcontentloaded');
  });

  test('Сохраняем данные из созданного изделия и создаем задачу на отгрузку', async ({
    page
  }) => {
    await page.getByRole('list').getByText('База деталей').click();

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);

    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page
      .locator('.product')
      .getByPlaceholder(placeholder)
      .fill(nameProductForOrder);
    await page.locator('.product').getByPlaceholder(placeholder).press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page.getByRole('cell', { name: nameProductForOrder }).nth(1).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/detal/pagination', expectedStatus: 201 }
    ]);

    await page.getByRole('button', { name: 'Редактировать' }).nth(0).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: /api\/product\/tech_by_id_product\/\d+/, expectedStatus: 200 }
    ]);

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');
    expect(await rows.count()).toBeGreaterThan(0);

    // await extractDataFromTableNew2(rows, descendantsCbed, descendantsDetail);

    // console.log(descendantsCbed);
    // console.log(descendantsDetail);

    //Для проверки
    await extractDataFromTable(rows, descendants);

    console.log(descendants);

    await page.getByRole('button', { name: 'В базу' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);

    // Создание задачи на отгрузку
    await page.getByRole('list').getByText('Задачи на отгрузку').click();

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page.getByRole('button', { name: 'Создать заказ' }).click();

    await checkResponseStatus(page, '/api/buyer/light/true', 200);

    await page.getByRole('button', { name: 'Выбрать' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 }
    ]);

    const searchProduct = page
      .locator('.product')
      .getByPlaceholder(placeholder);

    await searchProduct.fill(nameProductForOrder);
    await searchProduct.press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page.getByRole('cell', { name: nameProductForOrder }).nth(1).click();

    await checkResponseStatus(page, '/api/product/one', 201);

    await page.getByRole('button', { name: 'Выбрать' }).nth(1).click();

    await page.getByRole('combobox').selectOption('5');

    expect(await page.locator('input[type="number"]')).toHaveValue('1');

    await page.locator('input[type="number"]').fill(quantityProductOrder);

    expect(await page.locator('input[type="number"]')).toHaveValue(
      quantityProductOrder
    );

    function dateCheck(inputValue: any) {
      const date = page.locator('.picter input').nth(inputValue);
      return date;
    }

    await dateCheck(1).fill(dateShipment);

    expect(await dateCheck(1).inputValue()).toBe(dateShipment);

    await page.getByRole('button', { name: 'Применить изменения' }).click();

    await page.getByRole('button', { name: 'Сохранить заказ' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    await extractDataFromTable(rows, descendantsProduct);

    for (let i = 0; i < descendants.length; i++) {
      const initialQuantity = Number(descendants[i].quantity);
      const expectedQuantity = initialQuantity * Number(quantityProductOrder);

      const updatedQuantity = Number(descendantsProduct[i].quantity);

      expect(updatedQuantity).toBe(expectedQuantity);
      console.log(
        `Значение в первом массиве ${expectedQuantity} совпадает со значнение после изменения ${updatedQuantity}`
      );
    }
  });
});
