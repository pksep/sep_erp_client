import { test, expect } from '@playwright/test';
import {
  checkMultipleResponses,
  checkResponseStatus,
  extractDataFromTable,
  selectCbed,
  selectDetail,
  createNewRecordDetail,
  createNewRecordCbed
} from './utils/functions';
import {
  nameProduct,
  nameDescendantsCbed1,
  nameDescendantsCbed2,
  nameDescendantsCbed3,
  nameDescendantsCbed4,
  nameDescendatnsDetail1,
  nameDescendatnsDetail2,
  nameDescendatnsDetail3,
  nameDescendatnsDetail4,
  nameDescendatnsDetail5,
  nameDescendatnsDetail6,
  articleProduct,
  designationProduct
} from './utils/create-product';
import { placeholder } from './utils/constants.js';
import {
  descendants,
  comparisonDescendants,
  changeDescendants
} from './utils/array.js';

test.setTimeout(120000);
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
    // const details = [
    //   nameDescendatnsDetail1,
    //   nameDescendatnsDetail2,
    //   nameDescendatnsDetail3,
    //   nameDescendatnsDetail4,
    //   nameDescendatnsDetail5,
    //   nameDescendatnsDetail6
    // ];

    // let counter = 1;

    // for (const detail of details) {
    //   const newDesignation = `${designationProduct}.${counter.toString().padStart(2, '0')}`;
    //   await createNewRecordDetail(page, detail, newDesignation);
    //   counter++;
    // }

    const detailsDescendants1 = [
      { name: nameDescendatnsDetail1, quantity: '1' },
      { name: nameDescendatnsDetail2, quantity: '1' }
    ];
    const cbedsDescendants1 = [
      { name: nameDescendantsCbed1, quantity: '1' },
      { name: nameDescendantsCbed2, quantity: '1' }
    ];

    const detailsDescendants2 = [
      { name: nameDescendatnsDetail2, quantity: '2' },
      { name: nameDescendatnsDetail3, quantity: '2' }
    ];
    const cbedsDescendants2 = [
      { name: nameDescendantsCbed2, quantity: '2' },
      { name: nameDescendantsCbed3, quantity: '2' }
    ];

    const detailsDescendants3 = [
      { name: nameDescendatnsDetail2, quantity: '3' },
      { name: nameDescendatnsDetail3, quantity: '3' }
    ];
    const cbedsDescendants3 = [
      { name: nameDescendantsCbed2, quantity: '3' },
      { name: nameDescendantsCbed3, quantity: '3' }
    ];

    // await createNewRecordCbed(
    //   page,
    //   nameDescendantsCbed1,
    //   designationProduct,
    //   detailsDescendants1,
    //   cbedsDescendants1
    // );
    // await createNewRecordCbed(
    //   page,
    //   nameDescendantsCbed2,
    //   designationProduct,
    //   detailsDescendants2,
    //   cbedsDescendants2
    // );
    // await createNewRecordCbed(
    //   page,
    //   nameDescendantsCbed3,
    //   designationProduct,
    //   detailsDescendants3,
    //   cbedsDescendants3
    // );

    const details = [
      { name: nameDescendatnsDetail1, quantity: '1' },
      { name: nameDescendatnsDetail2, quantity: '1' },
      { name: nameDescendatnsDetail3, quantity: '1' },
      { name: nameDescendatnsDetail4, quantity: '1' },
      { name: nameDescendatnsDetail5, quantity: '1' },
      { name: nameDescendatnsDetail6, quantity: '1' }
    ];

    const cbedsDetails = [
      {
        name: nameDescendantsCbed1,
        details: detailsDescendants1,
        cbeds: cbedsDescendants1
      },
      {
        name: nameDescendantsCbed2,
        details: detailsDescendants2,
        cbeds: cbedsDescendants2
      },
      {
        name: nameDescendantsCbed3,
        details: detailsDescendants3,
        cbeds: cbedsDescendants3
      }
    ];

    // Счетчик для обозначения
    let counter1 = 1;

    // Использование цикла для создания новых записей с увеличением обозначения
    // Добавление деталей

    for (const detail of details) {
      await page
        .getByRole('button', { name: 'Создать', exact: true })
        .nth(1)
        .click();
      await page.getByRole('combobox').nth(1).selectOption('3'); // Выбор для деталей

      const newDesignation = `${designationProduct}.${counter1.toString().padStart(2, '0')}`; // Форматируем обозначение
      await createNewRecordDetail(page, detail.name, newDesignation);
      counter1++; // Увеличиваем счетчик
    }

    // Добавление сборок (cbeds)
    await page.getByRole('combobox').nth(1).selectOption('2'); // Выбор для сборок

    for (const { name, details, cbeds } of cbedsDetails) {
      const newDesignation = `${designationProduct}.${counter1.toString().padStart(2, '0')}`; // Форматируем обозначение
      await createNewRecordCbed(page, name, newDesignation, details, cbeds);
      counter1++; // Увеличиваем счетчик
    }

    // Выполняем действия один раз после добавления всех сущностей
    await page.getByRole('button', { name: 'Добавить выбранное' }).click();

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

    await selectDetail(page, nameDescendatnsDetail1, '10');
    await selectDetail(page, nameDescendatnsDetail2, '10');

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
});
