import {
  checkResponseStatus,
  checkMultipleResponses,
  extractDataFromTable,
  checkProductFields,
  checkDeficits,
  checkDeficitsZerg
} from './utils/functions.js';
import { test, expect } from '@playwright/test';

import {
  nameProductFromBase,
  articleProductFromBase,
  designationProductFromBase
} from './utils/product-from-the-base.js';
import {
  quantityProductOrder,
  changeQuantityProductOrder,
  dateOrder,
  dateShipment,
  changeDateShipment
} from './utils/order-details.js';
import {
  descendantsProduct,
  equipmentOrderChangeQuantity,
  equipmentCheck,
  equipmentOrder,
  preservingDescendants,
  descendatsZergs,
  descandatsQueen
} from './utils/array.js';

let orderNumber;

import { placeholder, numberLaunchedProduction } from './utils/constants.js';

test.setTimeout(40000);

// let context;
// let page;
// test.beforeAll(async ({ browser }) => {
//   // Создаем новый контекст и страницу
//   context = await browser.newContext();
//   page = await context.newPage();

//   // Выполняем авторизацию
//   await page.goto('/');
//   await page.waitForURL('/');
//   await checkResponseStatus(page, '/api/users/data/true', 200);

//   await page.getByLabel('Пароль').fill('54321');
//   await page.getByRole('button', { name: 'Войти' }).click();

//   await checkResponseStatus(page, '/api/auth/login', 201);
//   await checkResponseStatus(page, '/api/issue', 200);
//   await checkResponseStatus(
//     page,
//     '/api/operation/typeoperation/static/metall',
//     200
//   );

//   await page.waitForLoadState('domcontentloaded');
// });

// test.afterAll(async () => {
//   // Закрываем контекст после всех тестов
//   await context.close();
// });

test.describe.serial('Запуск в производство и проверка дефицитов', async () => {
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

  test('Сохраняем данные из созданного изделия', async ({ page }) => {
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
      .fill(designationProductFromBase);
    await page.locator('.product').getByPlaceholder(placeholder).press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page
      .getByRole('cell', { name: designationProductFromBase })
      .nth(1)
      .click();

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

    await checkProductFields(page, {
      name: nameProductFromBase,
      article: articleProductFromBase,
      designation: designationProductFromBase
    });

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');
    expect(await rows.count()).toBeGreaterThan(0);

    await extractDataFromTable(rows, descendantsProduct);

    console.log(descendantsProduct);

    await page.getByRole('button', { name: 'В базу' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);
  });

  test('Создание задачи на отгрузку', async ({ page }) => {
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

    await searchProduct.fill(designationProductFromBase);
    await searchProduct.press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page
      .getByRole('cell', { name: designationProductFromBase })
      .nth(1)
      .click();

    await checkResponseStatus(page, '/api/product/one', 201);

    await page.getByRole('button', { name: 'Выбрать' }).nth(1).click();

    expect(await page.locator('.select_span_href')).toHaveText(
      nameProductFromBase
    );

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');

    await extractDataFromTable(rows, equipmentOrder);

    console.log(equipmentOrder);

    expect(descendantsProduct).toEqual(equipmentOrder);

    await page.getByRole('combobox').selectOption('5');

    expect(await page.locator('input[type="number"]')).toHaveValue('1');

    await page.locator('input[type="number"]').fill(quantityProductOrder);

    expect(await page.locator('input[type="number"]')).toHaveValue(
      quantityProductOrder
    );

    await extractDataFromTable(rows, equipmentOrderChangeQuantity);

    for (let i = 0; i < equipmentOrder.length; i++) {
      const initialQuantity = Number(equipmentOrder[i].quantity);
      const expectedQuantity = initialQuantity * Number(quantityProductOrder);

      const updatedQuantity = Number(equipmentOrderChangeQuantity[i].quantity);

      // Проверка, что обновленное значение равно ожидаемому
      expect(updatedQuantity).toBe(expectedQuantity);
      console.log(
        `Значение в первом массиве ${expectedQuantity} совпадает со значнение после изменения ${updatedQuantity}`
      );
    }

    function dateCheck(inputValue) {
      const x = page.locator('.picter input').nth(inputValue);
      return x;
    }

    await dateCheck(0).fill(dateOrder);
    console.log(await dateCheck(0).inputValue());

    await dateCheck(1).fill(dateShipment);
    console.log(await dateCheck(1).inputValue());

    await page.getByRole('button', { name: 'Сохранить Заказ' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    async function getOrderNumberFromHeader(page) {
      const headerText = await page
        .locator('h3')
        .getByText('Изменить заказ')
        .innerText();

      const orderNumberPattern = /Изменить заказ № (\d{2}-\d{4})/;
      const match = headerText.match(orderNumberPattern);

      if (match && match[1]) {
        return match[1];
      } else {
        throw new Error('Номер заказа не найден в заголовке');
      }
    }
    orderNumber = await getOrderNumberFromHeader(page);
    console.log(`Номер заказа: ${orderNumber}`);
  });

  test('Проверка дефицитов изделия и запуск в производство', async ({
    page
  }) => {
    await page.getByRole('list').getByText('Склад').click();
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Продукции' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/product/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);
    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page
      .getByPlaceholder('Поиск по Изделия')
      .fill(designationProductFromBase);
    await page.getByPlaceholder('Поиск по Изделия').press('Enter');

    await checkResponseStatus(page, '/api/product/deficits', 201);

    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    console.log(
      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
        .textContent()
    );

    const dateDeficit = await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
      .textContent();

    expect(dateDeficit).toBe(dateShipment);

    await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
      .click();

    await page
      .getByRole('button', { name: 'Запустить в производство' })
      .click();

    await checkResponseStatus(page, '/api/stock-order/count/', 200);

    const modalWindow = page.locator('.content-modal-right-menu');

    await modalWindow.isVisible();

    const modalWindowNameProduct = await page
      .locator(
        '.content-modal-right-menu table tbody tr:first-child td:nth-child(2)'
      )
      .first();
    const modalNameComparison = await modalWindowNameProduct.textContent();

    expect(modalNameComparison).toBe(designationProductFromBase);

    await page
      .locator('.content-modal-right-menu')
      .getByRole('spinbutton')
      .fill(numberLaunchedProduction);

    await modalWindow.getByRole('button', { name: ' В производство ' }).click();

    await checkResponseStatus(page, '/api/stock-order/', 201);
  });

  test('Проверка потомков в дефицитах и даты плановой отгрузки', async ({
    page
  }) => {
    // <span style={{color: "red"}}>TODO: Не прогружается склад </span>

    await page.getByRole('list').getByText('Склад').click();
    await checkResponseStatus(page, '/api/roles/one/1', 200);
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Сборочных Единиц' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    for (let i = 0; i < 2; i++) {
      await checkDeficits(page, i, descendantsProduct);

      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
        .click();

      await page
        .getByRole('button', { name: 'Запустить в производство' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/count/', 200);

      const modalWindow = page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      await page
        .locator('.content-modal-right-menu')
        .getByRole('spinbutton')
        .fill(numberLaunchedProduction);

      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/', 201);
    }
  });

  test('Изменение созданной задачи на отгрузку №1', async ({ page }) => {
    await page.getByRole('list').getByText('Задачи на отгрузку').click();

    await checkMultipleResponses(page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/shipments/pagination', expectedStatus: 201 }
    ]);

    await page
      .getByPlaceholder('Поиск по Номеру заказа, артиклу или наименованию')
      .fill(nameProductFromBase);
    await page
      .getByPlaceholder('Поиск по Номеру заказа, артиклу или наименованию')
      .press('Enter');

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page.getByRole('cell', { name: nameProductFromBase }).nth(1).click();

    await page.getByRole('button', { name: 'Изменить' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    function dateCheck(inputValue: any) {
      const date = page.locator('.picter input').nth(inputValue);
      return date;
    }

    expect(await dateCheck(0).inputValue()).toBe(dateOrder);
    expect(await dateCheck(1).inputValue()).toBe(dateShipment);

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');

    await dateCheck(0).fill('27.12.2024');
    await dateCheck(1).fill(changeDateShipment);

    await extractDataFromTable(rows, equipmentOrder);

    await page.locator('input[type="number"]').fill(changeQuantityProductOrder);

    await page.getByRole('button', { name: 'Применить изменения' }).click();

    await page.getByRole('button', { name: 'Сохранить заказ' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    await expect(page.locator('input[type="number"]')).toHaveValue(
      changeQuantityProductOrder
    );

    await extractDataFromTable(rows, equipmentCheck);

    for (let i = 0; i < descendantsProduct.length; i++) {
      const initialQuantity = Number(descendantsProduct[i].quantity);
      const expectedQuantity =
        initialQuantity * Number(changeQuantityProductOrder);

      const updatedQuantity = Number(equipmentCheck[i].quantity);

      expect(updatedQuantity).toBe(expectedQuantity);
      console.log(
        `Значение в первом массиве ${expectedQuantity} совпадает со значнение после изменения ${updatedQuantity}`
      );
    }
  });

  test('Проверка дефицитов Изд и Сб после изменения даты и количества', async ({
    page
  }) => {
    await page.getByRole('list').getByText('Склад').click();

    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Продукции' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/product/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page
      .getByPlaceholder('Поиск по Изделия')
      .fill(designationProductFromBase);
    await page.getByPlaceholder('Поиск по Изделия').press('Enter');

    // Ожидание завершения запроса
    await page.waitForResponse('/api/product/deficits');

    // Ожидание появления элемента, который указывает на завершение загрузки данных
    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page.waitForLoadState('domcontentloaded');

    console.log(
      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
        .textContent()
    );

    const dateDeficit = await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
      .textContent();

    expect(dateDeficit).toBe(changeDateShipment);

    await page.getByRole('list').getByText('Склад').click();
    await page.waitForTimeout(1000);

    await page
      .locator('.type-operation', { hasText: 'Дефицит Сборочных Единиц' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    for (let i = 0; i < 2; i++) {
      await checkDeficits(page, i, equipmentCheck);
    }
  });

  test('Изменение созданной задачи на отгрузку №2', async ({ page }) => {
    await page.getByRole('list').getByText('Задачи на отгрузку').click();

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page
      .getByPlaceholder('Поиск по Номеру заказа, артиклу или наименованию')
      .fill(nameProductFromBase);
    await page
      .getByPlaceholder('Поиск по Номеру заказа, артиклу или наименованию')
      .press('Enter');

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page.getByRole('cell', { name: nameProductFromBase }).nth(1).click();

    await page.getByRole('button', { name: 'Изменить' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    function dateCheck(inputValue: any) {
      const date = page.locator('.picter input').nth(inputValue);
      return date;
    }

    await dateCheck(1).fill(dateShipment);

    expect(await dateCheck(1).inputValue()).toBe(dateShipment);

    // await page.locator('input[type="number"]').fill(changeQuantityProductOrder);

    // await page.getByRole('button', { name: 'Применить изменения' }).click();

    await page.getByRole('button', { name: 'Сохранить заказ' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    await expect(page.locator('input[type="number"]')).toHaveValue(
      changeQuantityProductOrder
    );
    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');

    await extractDataFromTable(rows, preservingDescendants);
  });

  test('Удаление задачи склада на производство родителя', async ({ page }) => {
    await page.getByRole('list').getByText('Склад').click();
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Заказ склада на Сборку' })
      .click();

    await checkMultipleResponses(page, [
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/sclad/pagination', expectedStatus: 201 }
    ]);
    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .fill(nameProductFromBase);
    await page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .press('Enter');

    await checkResponseStatus(page, '/api/assemble/sclad/pagination', 201);

    const dateProduct = await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(7)')
      .textContent();

    expect(dateProduct).toBe(dateShipment);

    await page.locator('.scroll-table tbody .td-row td:nth-child(8)').click();

    await checkMultipleResponses(page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: /api\/product\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    const modal = await page.locator('.content-modal-right-menu');
    await expect(modal).toBeVisible();

    const modalDate = await modal
      .locator('.block tbody tr:first-child td:nth-child(3)')
      .first()
      .textContent();

    expect(modalDate).toEqual(dateProduct);

    await page.mouse.dblclick(1, 1);

    await page.locator('.scroll-table tbody .td-row td:nth-child(15)').click();

    await page.getByRole('button', { name: 'Переместить в архив' }).click();

    const miniModal = await page.locator('.mini-modal');
    await expect(miniModal).toBeVisible();

    await page.getByRole('button', { name: 'Подтвердить' }).click();

    await checkResponseStatus(page, /api\/assemble\/\d+/, 200);
  });

  test('Проверка дефицитов и запуск в производство Родителя, проверка дефицитов потомков СБ №3', async ({
    page
  }) => {
    await page.getByRole('list').getByText('Склад').click();
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Продукции' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/product/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page
      .getByPlaceholder('Поиск по Изделия')
      .fill(designationProductFromBase);
    await page.getByPlaceholder('Поиск по Изделия').press('Enter');

    await checkResponseStatus(page, '/api/product/deficits', 201);

    console.log(
      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
        .textContent()
    );

    const dateDeficit = await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
      .textContent();

    expect(dateDeficit).toBe(dateShipment);

    await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
      .click();

    await page
      .getByRole('button', { name: 'Запустить в производство' })
      .click();

    await checkResponseStatus(page, '/api/stock-order/count/', 200);

    const modalWindow = page.locator('.content-modal-right-menu');

    await modalWindow.isVisible();

    const modalWindowNameProduct = await page
      .locator(
        '.content-modal-right-menu table tbody tr:first-child td:nth-child(2)'
      )
      .first();
    const modalNameComparison = await modalWindowNameProduct.textContent();

    expect(modalNameComparison).toBe(designationProductFromBase);

    await page
      .locator('.content-modal-right-menu')
      .getByRole('spinbutton')
      .fill(quantityProductOrder);

    await modalWindow.getByRole('button', { name: ' В производство ' }).click();

    await checkResponseStatus(page, '/api/stock-order/', 201);

    await page.mouse.dblclick(1, 1);

    await page.getByRole('list').getByText('Склад').click();
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Сборочных Единиц' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    for (let i = 0; i < 2; i++) {
      await checkDeficits(page, i, preservingDescendants);
    }
  });

  test('Изменение изделия в задаче склада', async ({ page }) => {
    await page.getByRole('list').getByText('Задачи на отгрузку').click();

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page
      .getByPlaceholder('Поиск по Номеру заказа, артиклу или наименованию')
      .fill(nameProductFromBase);
    await page
      .getByPlaceholder('Поиск по Номеру заказа, артиклу или наименованию')
      .press('Enter');

    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page.getByRole('cell', { name: nameProductFromBase }).nth(1).click();

    await page.getByRole('button', { name: 'Изменить' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');

    // Далее удалить так как такой массив уже есть
    await extractDataFromTable(rows, descendantsProduct);

    await page.getByRole('button', { name: 'Выбрать' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 }
    ]);

    const searchProduct = page
      .locator('.product')
      .getByPlaceholder(placeholder);

    await searchProduct.fill('0Т2');
    await searchProduct.press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    const designationZerg = '0Т2';
    const nameZerg = 'Queen';

    await page.getByRole('cell', { name: designationZerg }).nth(1).click();

    await checkResponseStatus(page, '/api/product/one', 201);

    await page.getByRole('button', { name: 'Выбрать' }).nth(1).click();

    expect(await page.locator('.select_span_href')).toHaveText(nameZerg);

    function dateCheck(inputValue) {
      const x = page.locator('.picter input').nth(inputValue);
      return x;
    }

    const dateZergOrder = await dateCheck(1).inputValue();
    console.log(dateZergOrder);

    await extractDataFromTable(rows, descendatsZergs);

    console.log(descendatsZergs);

    await page.getByRole('combobox').selectOption('5');

    await page.getByRole('button', { name: 'Сохранить Заказ' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    // Запуск в производство изделия Зергов -----

    await page.getByRole('list').getByText('Склад').click();
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Продукции' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/product/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);
    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page.getByPlaceholder('Поиск по Изделия').fill(designationZerg);
    await page.getByPlaceholder('Поиск по Изделия').press('Enter');

    await checkResponseStatus(page, '/api/product/deficits', 201);

    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    console.log(
      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
        .textContent()
    );

    const dateDeficit1 = await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
      .textContent();

    expect(dateDeficit1).toBe(dateZergOrder);

    await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
      .click();

    await page
      .getByRole('button', { name: 'Запустить в производство' })
      .click();

    await checkResponseStatus(page, '/api/stock-order/count/', 200);

    const modalWindow = page.locator('.content-modal-right-menu');

    await modalWindow.isVisible();

    const modalWindowNameProduct = await page
      .locator(
        '.content-modal-right-menu table tbody tr:first-child td:nth-child(3)'
      )
      .first();
    const modalNameComparison = await modalWindowNameProduct.textContent();

    expect(modalNameComparison).toBe(nameZerg);

    await page
      .locator('.content-modal-right-menu')
      .getByRole('spinbutton')
      .fill(numberLaunchedProduction);

    await modalWindow.getByRole('button', { name: ' В производство ' }).click();

    await checkResponseStatus(page, '/api/stock-order/', 201);

    await page.getByRole('list').getByText('Склад').click();
    await checkResponseStatus(page, '/api/roles/one/1', 200);
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Сборочных Единиц' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    for (let i = 0; i < 2; i++) {
      await checkDeficits(page, i, descendatsZergs);

      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
        .click();

      await page
        .getByRole('button', { name: 'Запустить в производство' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/count/', 200);

      const modalWindow = page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      await page
        .locator('.content-modal-right-menu')
        .getByRole('spinbutton')
        .fill(numberLaunchedProduction);

      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/', 201);
    }

    for (let i = 0; i < 2; i++) {
      await checkDeficitsZerg(page, i, descendantsProduct);
    }

    await page.getByRole('list').getByText('Склад').click();
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Заказ склада на Сборку' })
      .click();

    await checkMultipleResponses(page, [
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/sclad/pagination', expectedStatus: 201 }
    ]);
    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .fill(designationZerg);
    await page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .press('Enter');

    await checkResponseStatus(page, '/api/assemble/sclad/pagination', 201);

    await page.locator('.scroll-table thead #th15').click();

    await page.getByRole('button', { name: 'Переместить в архив' }).click();

    const miniModal = await page.locator('.mini-modal');
    await expect(miniModal).toBeVisible();

    await page.getByRole('button', { name: 'Подтвердить' }).click();

    await checkResponseStatus(page, /api\/assemble\/\d+/, 200);

    await page.getByRole('list').getByText('Склад').click();
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Заказ склада на Сборку' })
      .click();

    await checkMultipleResponses(page, [
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 },
      { url: '/api/assemble/sclad/pagination', expectedStatus: 201 }
    ]);
    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .fill(designationProductFromBase);
    await page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .press('Enter');

    await checkResponseStatus(page, '/api/assemble/sclad/pagination', 201);

    await page.locator('.scroll-table thead #th15').click();

    await page.getByRole('button', { name: 'Переместить в архив' }).click();

    await expect(miniModal).toBeVisible();

    await page.getByRole('button', { name: 'Подтвердить' }).click();

    await checkResponseStatus(page, /api\/assemble\/\d+/, 200);
  });
});
