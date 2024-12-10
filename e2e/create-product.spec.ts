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
import { exec } from 'child_process';

test.setTimeout(20000);

const nameDescendantsCbed1 = 'Дети Императора';
const nameDescendantsCbed2 = 'Железные Воины';
const nameDescendatnsDetal1 = 'Мортарион';
const nameDescendatnsDetal2 = 'Магнус Красный';
const quantityProductOrder = '3';
const numberLaunchedProduction = '2';
const dateOrder = '25.12.2024';
const dateShipment = '30.12.2024';
let orderNumber = '24-3041';

const nameProduct = 'Альфа Легион';
const articleProduct = '0Т1.WH12';
const designationProduct = '0Т1.WH12';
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
      .fill(articleProduct);
    await page
      .locator('p')
      .filter({ hasText: 'Выделить' })
      .getByRole('checkbox')
      .check();
    await page
      .locator('p')
      .filter({ hasText: 'Обозначение:' })
      .getByRole('textbox')
      .fill(designationProduct);

    await page.getByRole('combobox').nth(1).selectOption('2');

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 }
    ]);

    await selectCbed(page, nameDescendantsCbed1, '1');
    await selectCbed(page, nameDescendantsCbed2, '2');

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
      .fill(designationProduct);
    await page.locator('.product').getByPlaceholder(placeholder).press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page.getByRole('cell', { name: designationProduct }).nth(1).click();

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
      .fill(articleProduct);

    expect(
      page.locator('p').filter({ hasText: 'Обозначение:' }).getByRole('textbox')
    ).toHaveValue(designationProduct);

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
      { url: '/api/cbed/operation', expectedStatus: 200 }
    ]);

    const inputField = page
      .getByRole('row', { name: nameDescendantsCbed1 })
      .getByRole('spinbutton');
    await inputField.scrollIntoViewIfNeeded();
    await inputField.fill('2');

    await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    await extractDataFromTable(rows, changeDescendants);

    console.log(changeDescendants);

    await page.getByRole('button', { name: 'Сохранить' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/update', expectedStatus: 201 },
      { url: /product\/edit\/false\/\d+/, expectedStatus: 200 },
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: /api\/product\/tech_by_id_product\/\d+/, expectedStatus: 200 }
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

    await searchProduct.fill(designationProduct);
    await searchProduct.press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page.getByRole('cell', { name: designationProduct }).nth(1).click();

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
      const initialQuantity = Number(equipmentOrder[i].quantity); // Исходное значение
      const expectedQuantity = initialQuantity * Number(quantityProductOrder); // Ожидаемое значение

      const updatedQuantity = Number(equipmentOrderChangeQuantity[i].quantity); // Обновленное значение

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

    await page.getByPlaceholder('Поиск по Изделия').fill(designationProduct);
    await page.getByPlaceholder('Поиск по Изделия').press('Enter');

    await checkResponseStatus(page, '/api/product/deficits', 201);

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

    expect(modalNameComparison).toBe(designationProduct);

    await page
      .locator('.content-modal-right-menu')
      .getByRole('spinbutton')
      .fill(numberLaunchedProduction);

    await modalWindow.getByRole('button', { name: ' В производство ' }).click();

    await checkResponseStatus(page, '/api/stock-order/', 201);
  });

  test.only('Проверка потомков и запуск в производсвто', async ({ page }) => {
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

    const searchDeficitCbed = page.getByPlaceholder(
      'Поиск СБ по Артиклу и Наименованию'
    );
    await searchDeficitCbed.fill(nameDescendantsCbed1);
    await searchDeficitCbed.press('Enter');

    await checkResponseStatus(page, '/api/cbed/deficits', 201);

    const deficitCbed = await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(8)')
      .textContent();
    const deficitCbed1 = Number(deficitCbed);
    const deficitCbedQuintity = Math.abs(deficitCbed1);
    console.log(deficitCbedQuintity);

    /* Необходимо проверить есть ли в нашем массиве descendants потомок nameDescendantsCbed1, 
    если есть, то необходимо проверить значение в quantity умноженное на numberLaunchedProduction
    */
    // const descendantExists = descendants.some(
    //   descendant => descendant.name === nameDescendantsCbed1
    // );
    // if (descendantExists) {
    //   const meaningDescendant = Number(
    //     descendants.find(descendant => descendant.name === nameDescendantsCbed1)
    //       .quantity
    //   );

    //   console.log(meaningDescendant);
    //   const meaningDescendant2 =
    //     meaningDescendant * Number(numberLaunchedProduction);
    //   console.log(meaningDescendant2);

    //   // Проверка на совпадение значений
    //   expect(deficitCbedQuintity).toBe(meaningDescendant2);
    //   console.log(`Значение совпадает: ${deficitCbed} и ${meaningDescendant2}`);
    // } else {
    //   console.error(
    //     `Потомок ${nameDescendantsCbed1} не найден в массиве descendants.`
    //   );
    // }

    const dateDeficitCbed = await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
      .textContent();
    console.log(`Дата плановой отгрузки: ${dateDeficitCbed}`);
    await page
      .locator('.scroll-table table tbody .td-row td:nth-child(7)')
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/one', expectedStatus: 201 },
      { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    const modal = await page.locator('.content-modal-right-menu');
    await expect(modal).toBeVisible();

    const modalDate = await modal
      .locator('.block tbody tr:first-child td:nth-child(3)')
      .first()
      .textContent();

    console.log(
      `Дата плановой отгрузки ${dateDeficitCbed} совпадает с датой из модального окна ${modalDate}`
    );

    expect(dateDeficitCbed).toBe(modalDate);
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

    await page.getByRole('cell', { name: designationProduct }).nth(0).click();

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
  });
});
