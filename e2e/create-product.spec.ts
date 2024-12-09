import exp from 'constants';
import {
  descendants,
  comparisonDescendants,
  checkResponseStatus,
  checkMultipleResponses,
  selectCbed,
  selectDetal,
  changeDescendants,
  extractDataFromTable,
  equipmentOrder,
  equipmentOrderChangeQuantity,
  equipmentCheck
} from './utils/create-edit-product.js';
import { test, expect } from '@playwright/test';
import { url } from 'inspector';

test.setTimeout(20000);

const nameDescendatnsCbed1 = 'Сборка1Тест';
const nameDescendatnsCbed2 = 'Сборка2Тест';
const nameDescendatnsDetal1 = 'Деталь1Тест';
const nameDescendatnsDetal2 = 'Деталь2Тест';
const quantityProductOrder = '3';
const dateOrder = '20.12.2024';
const dateShipment = '25.12.2024';
let orderNumber = '24-3041';

const nameProduct = 'Изделие Т2 Тест ';
const placeholder = 'Поиск по Артиклу Артиклу и Наименованию';

test.describe.serial('Создание изделия', async () => {
  test.beforeEach('Авторизация', async ({ page }) => {
    await page.goto('/');
    expect((await page.waitForResponse('/api/users/data/true')).status()).toBe(
      200
    );

    await page.getByLabel('Пароль').fill('54321');
    await page.getByRole('button', { name: 'Войти' }).click();

    await checkResponseStatus(page, '/api/auth/login', 201);
    await checkResponseStatus(page, '/api/issue', 200);
    await checkResponseStatus(
      page,
      '/api/operation/typeoperation/static/metall',
      200
    );

    await page.getByRole('list').getByText('База деталей').click();

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 }
    ]);

    await expect(page).toHaveURL('basedetals');
  });

  test('Создание изделия', async ({ page }) => {
    await page.getByRole('button', { name: 'Создать' }).nth(0).click();

    await checkResponseStatus(page, '/api/users/data/true', 200);

    await page
      .locator('p')
      .filter({ hasText: 'Наименование:' })
      .getByRole('textbox')
      .fill(nameProduct);
    await page
      .locator('p')
      .filter({ hasText: 'Артикул' })
      .getByRole('textbox')
      .fill('0Т2');
    await page
      .locator('p')
      .filter({ hasText: 'Выделить' })
      .getByRole('checkbox')
      .check();

    await page.getByRole('combobox').nth(1).selectOption('2');

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 }
    ]);

    await selectCbed(page, nameDescendatnsCbed1, '1');
    await selectCbed(page, nameDescendatnsCbed2, '2');

    await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    await page.getByRole('combobox').nth(1).selectOption('3');

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);

    await selectDetal(page, nameDescendatnsDetal1, '10');
    await selectDetal(page, nameDescendatnsDetal2, '10');

    await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');

    await extractDataFromTable(rows, descendants);

    console.log('Сохраненные данные:', descendants);

    await page.getByRole('button', { name: 'Сохранить' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product', expectedStatus: 201 },
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: /api\/product\/tech_by_id_product\/\d+/, expectedStatus: 200 }
    ]);
  });

  test('Редактирование Изделия', async ({ page }) => {
    await page
      .locator('.product')
      .getByPlaceholder(placeholder)
      .fill(nameProduct);
    await page.locator('.product').getByPlaceholder(placeholder).press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page.getByRole('cell', { name: nameProduct }).nth(1).click();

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

    await page
      .locator('p')
      .filter({ hasText: 'Наименование:' })
      .getByRole('textbox')
      .fill(nameProduct);
    await page
      .locator('p')
      .filter({ hasText: 'Артикул:' })
      .getByRole('textbox')
      .fill('0Т2');
    expect(
      page.locator('p').filter({ hasText: 'Обозначение:' }).getByRole('textbox')
    ).toHaveValue('');

    expect(page.locator('.textarea')).toHaveValue('');

    expect(
      page.locator('p').filter({ hasText: 'Выделить' }).getByRole('checkbox')
    ).toBeChecked();

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');
    expect(await rows.count()).toBeGreaterThan(0);

    await extractDataFromTable(rows, comparisonDescendants);

    expect(descendants).toEqual(comparisonDescendants);
    console.log('Данные успешно проверены:', {
      descendants,
      comparisonDescendants
    });

    await page.getByRole('combobox').nth(1).selectOption('2');

    await checkMultipleResponses(page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 201 }
    ]);

    // await selectCbed(page, nameDescendatnsCbed1, 2);

    const inputField = page
      .getByRole('row', { name: nameDescendatnsCbed1 })
      .getByRole('spinbutton');
    await inputField.scrollIntoViewIfNeeded();
    await inputField.fill(2);

    await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    await extractDataFromTable(rows, changeDescendants);

    console.log(changeDescendants);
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

    await searchProduct.fill(nameProduct);
    await searchProduct.press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page.getByRole('cell', { name: nameProduct }).nth(1).click();

    await checkResponseStatus(page, '/api/product/one', 201);

    await page.getByRole('button', { name: 'Выбрать' }).nth(1).click();

    expect(await page.locator('.select_span_href')).toHaveText(nameProduct);

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');

    await extractDataFromTable(rows, equipmentOrder);

    console.log(equipmentOrder);

    await page.getByRole('combobox').selectOption('5');

    expect(await page.locator('input[type="number"]')).toHaveValue('1');

    await page.locator('input[type="number"]').fill(quantityProductOrder);

    await page.getByRole('button', { name: 'Применить изменения' }).click();

    expect(await page.locator('input[type="number"]')).toHaveValue(
      quantityProductOrder
    );

    await extractDataFromTable(rows, equipmentOrderChangeQuantity);

    for (let i = 0; i < equipmentOrder.length; i++) {
      const initialValue5 = Number(equipmentOrder[i].value5); // Исходное значение
      const expectedValue5 = initialValue5 * Number(quantityProductOrder); // Ожидаемое значение

      const updatedValue5 = Number(equipmentOrderChangeQuantity[i].value5); // Обновленное значение

      // Проверка, что обновленное значение равно ожидаемому
      expect(updatedValue5).toBe(expectedValue5);
      console.log(
        `Значение в первом массиве ${expectedValue5} совпадает со значнение после изменения ${updatedValue5}`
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
      // Получаем текст заголовка
      const headerText = await page
        .locator('h3')
        .getByText('Изменить заказ')
        .innerText(); // Предположим, что заголовок находится в элементе <h1>

      // Используем регулярное выражение для извлечения номера заказа
      const orderNumberPattern = /Изменить заказ № (\d{2}-\d{4})/; // Шаблон для поиска номера заказа
      const match = headerText.match(orderNumberPattern); // Ищем совпадения

      if (match && match[1]) {
        return match[1]; // Возвращаем номер заказа
      } else {
        throw new Error('Номер заказа не найден в заголовке');
      }
    }
    orderNumber = await getOrderNumberFromHeader(page);
    console.log(`Номер заказа: ${orderNumber}`);
  });

  test('Проверка дефицитов и запуск в производство', async ({ page }) => {
    await page.getByRole('list').getByText('Склад').click();
    await page.waitForTimeout(1000);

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

    await page.getByPlaceholder('Поиск по Изделия').fill(nameProduct);
    await page.getByPlaceholder('Поиск по Изделия').press('Enter');

    await checkResponseStatus(page, '/api/product/deficits', 201);

    // await page.locator('.scroll-table table tbody').nth(0).check();

    await page.getByRole('cell', { name: nameProduct }).nth(1).check();
  });

  test('Проверка созданной задачи на отгрузку', async ({ page }) => {
    await page.getByRole('list').getByText('Задачи на отгрузку').click();

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page
      .getByPlaceholder('Поиск по Номеру заказа, артиклу или наименованию')
      .fill(orderNumber);
    await page
      .getByPlaceholder('Поиск по Номеру заказа, артиклу или наименованию')
      .press('Enter');

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page.getByRole('cell', { name: nameProduct }).nth(0).click();

    await page.getByRole('button', { name: 'Изменить' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    function dateCheck(inputValue) {
      const date = page.locator('.picter input').nth(inputValue);
      return date;
    }

    expect(await dateCheck(0).inputValue()).toBe(dateOrder);
    expect(await dateCheck(1).inputValue()).toBe(dateShipment);

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr.td-row');
    await extractDataFromTable(rows, equipmentCheck);

    // expect(equipmentOrderChangeQuantity).toBe(equipmentCheck);
  });
});
