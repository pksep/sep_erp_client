import { test, expect } from '@playwright/test';
import {
  checkMultipleResponses,
  checkResponseStatus,
  extractDataFromTable,
  selectCbed,
  selectDetail,
  createNewRecordDetail,
  createNewRecordCbed,
  createNewRecordCbedNew,
  processCbed,
  fillInputField,
  searchPlaceholder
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
  changeDescendants,
  details,
  detailsDescendants1,
  detailsDescendants2,
  cbedsDescendants2,
  cbedsDescendants1,
  detailForProduct,
  cbeds,
  cbedsForProduct
} from './utils/array.js';

test.setTimeout(40000);
test.describe.serial('Создание изделия', async () => {
  test.beforeEach('Авторизация', async ({ page }) => {
    await page.goto('/');
    await checkResponseStatus(page, '/api/users/data/true', 200);
    await page.waitForTimeout(1000);

    await page.getByLabel('Пароль').fill('54321');
    await page.getByRole('button', { name: 'Войти' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/auth/login', expectedStatus: 201 },
      { url: '/api/issue', expectedStatus: 200 },
      { url: '/api/operation/typeoperation/static/metall', expectedStatus: 200 }
    ]);

    await page.getByRole('list').getByText('База деталей').click();

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 }
    ]);

    await expect(page).toHaveURL('basedetals');
  });

  test.only('Создание изделия', async ({ page }) => {
    // // Создаем детали
    let counter = 1;
    // for (const detail of details) {
    //   const newDesignation = `${designationProduct}.${counter.toString().padStart(2, '0')}`;
    //   await createNewRecordDetail(page, detail, newDesignation);
    //   counter++;
    // }

    // // Создаем Сборки
    // for (const cbed of cbeds) {
    //   const newDesignation = `${designationProduct}.${counter.toString().padStart(2, '0')}`;
    //   await createNewRecordCbedNew(page, cbed, newDesignation);
    //   counter++;
    // }

    // Создаем связи между сборками и деталями
    // await createNewRecordCbed(
    //   page,
    //   nameDescendantsCbed1,
    //   detailsDescendants1,
    //   cbedsDescendants1
    // );
    // await createNewRecordCbed(
    //   page,
    //   nameDescendantsCbed2,
    //   detailsDescendants2,
    //   cbedsDescendants2
    // );
    // await createNewRecordCbed(
    //   page,
    //   nameDescendantsCbed3,
    //   detailsDescendants3,
    //   cbedsDescendants3
    // );

    // // Добавление потомков к сборке cbeds[0]
    // await page.getByPlaceholder(placeholder).nth(1).fill(cbeds[0]);
    // await page.getByPlaceholder(placeholder).nth(1).press('Enter');

    // await checkResponseStatus(page, '/api/cbed/pagination', 201);

    // await page.getByRole('cell', { name: cbeds[0] }).nth(1).click();

    // await checkMultipleResponses(page, [
    //   { url: '/api/cbed/one', expectedStatus: 201 },
    //   { url: /api\/cbed\/belongs\/\d+\//, expectedStatus: 200 },
    //   { url: '/api/detal/pagination', expectedStatus: 201 }
    // ]);

    // await page.getByRole('button', { name: 'Редактировать' }).nth(1).click();

    // await checkMultipleResponses(page, [
    //   { url: '/api/roles/one/1', expectedStatus: 200 },
    //   { url: '/api/cbed/one', expectedStatus: 201 },
    //   { url: '/api/users/data/true', expectedStatus: 200 },
    //   { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 },
    //   { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
    // ]);

    // // Добавление потомков сборок
    // await page.getByRole('combobox').nth(1).selectOption('2');

    // await checkMultipleResponses(page, [
    //   { url: '/api/product/operation', expectedStatus: 200 },
    //   { url: '/api/product/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/operation', expectedStatus: 200 }
    // ]);

    // const searchCbed = await page
    //   .locator('.cbed')
    //   .getByPlaceholder(placeholder);

    // await searchCbed.fill(cbedsDescendants1[0].name);
    // await searchCbed.press('Enter');

    // await checkResponseStatus(page, '/api/cbed/pagination', 201);

    // await page
    //   .getByRole('cell', { name: cbedsDescendants1[0].name })
    //   .nth(1)
    //   .click();
    // await checkResponseStatus(page, '/api/cbed/one', 201);
    // await page.getByRole('button', { name: 'Выбрать' }).click();

    // const inputField = page
    //   .getByRole('row', { name: cbedsDescendants1[0].name })
    //   .getByRole('spinbutton');
    // await inputField.scrollIntoViewIfNeeded();
    // await inputField.fill(cbedsDescendants1[0].quantity);

    // await searchCbed.fill(cbedsDescendants1[1].name);
    // await searchCbed.press('Enter');

    // await checkResponseStatus(page, '/api/cbed/pagination', 201);

    // await page
    //   .getByRole('cell', { name: cbedsDescendants1[1].name })
    //   .nth(1)
    //   .click();
    // await checkResponseStatus(page, '/api/cbed/one', 201);
    // await page.getByRole('button', { name: 'Выбрать' }).click();

    // const inputField2 = page
    //   .getByRole('row', { name: cbedsDescendants1[1].name })
    //   .getByRole('spinbutton');
    // await inputField2.scrollIntoViewIfNeeded();
    // await inputField2.fill(cbedsDescendants1[1].quantity);

    // await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    // // Добавление потомков деталей
    // await page.getByRole('combobox').nth(1).selectOption('3');

    // await checkMultipleResponses(page, [
    //   { url: '/api/product/operation', expectedStatus: 200 },
    //   { url: '/api/product/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/operation', expectedStatus: 200 },
    //   { url: '/api/detal/pagination', expectedStatus: 201 },
    //   { url: '/api/detal/operation/include', expectedStatus: 200 }
    // ]);

    // const searchDetail = await page
    //   .locator('.detal')
    //   .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');
    // await searchDetail.fill(detailsDescendants1[0].name);
    // await searchDetail.press('Enter');

    // await checkResponseStatus(page, '/api/detal/pagination', 201);
    // await page.waitForSelector('.detal tbody .td-row', {
    //   state: 'visible'
    // });

    // await page
    //   .getByRole('cell', { name: detailsDescendants1[0].name })
    //   .nth(1)
    //   .click();

    // await checkResponseStatus(page, '/api/detal/one', 201);

    // await page.getByRole('button', { name: 'Выбрать' }).click();
    // const inputField3 = page
    //   .getByRole('row', { name: detailsDescendants1[0].name })
    //   .getByRole('spinbutton');
    // await inputField3.scrollIntoViewIfNeeded();
    // await inputField3.fill(detailsDescendants1[0].quantity);

    // // Вторая деталь
    // await searchDetail.fill(detailsDescendants1[1].name);
    // await searchDetail.press('Enter');

    // await checkResponseStatus(page, '/api/detal/pagination', 201);
    // await page
    //   .getByRole('cell', { name: detailsDescendants1[1].name })
    //   .nth(1)
    //   .click();
    // await checkResponseStatus(page, '/api/detal/one', 201);
    // await page.getByRole('button', { name: 'Выбрать' }).click();
    // const inputField4 = page
    //   .getByRole('row', { name: detailsDescendants1[1].name })
    //   .getByRole('spinbutton');
    // await inputField4.scrollIntoViewIfNeeded();
    // await inputField4.fill(detailsDescendants1[1].quantity);

    // await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    // await page.getByRole('button', { name: 'Обновить' }).click();

    // await checkMultipleResponses(page, [
    //   { url: '/api/cbed/update', expectedStatus: 201 },
    //   { url: '/api/users/data/true', expectedStatus: 200 },
    //   { url: '/api/roles/one/1', expectedStatus: 200 },
    //   { url: '/api/cbed/one', expectedStatus: 201 },
    //   { url: '/api/users/data/true', expectedStatus: 200 },
    //   { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 },
    //   { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
    // ]);

    // // Добавление потомков к сборке cbeds[1]

    // await page.getByRole('list').getByText('База деталей').click();

    // await checkMultipleResponses(page, [
    //   { url: '/api/product/pagination', expectedStatus: 201 },
    //   { url: '/api/product/operation', expectedStatus: 200 },
    //   { url: '/api/cbed/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/operation', expectedStatus: 200 }
    // ]);

    // await page.getByPlaceholder(placeholder).nth(1).fill(cbeds[1]);
    // await page.getByPlaceholder(placeholder).nth(1).press('Enter');

    // await checkResponseStatus(page, '/api/cbed/pagination', 201);

    // await page.getByRole('cell', { name: cbeds[1] }).nth(1).click();

    // await checkMultipleResponses(page, [
    //   { url: '/api/cbed/one', expectedStatus: 201 },
    //   { url: /api\/cbed\/belongs\/\d+\//, expectedStatus: 200 },
    //   { url: '/api/detal/pagination', expectedStatus: 201 }
    // ]);

    // await page.getByRole('button', { name: 'Редактировать' }).nth(1).click();

    // await checkMultipleResponses(page, [
    //   { url: '/api/roles/one/1', expectedStatus: 200 },
    //   { url: '/api/cbed/one', expectedStatus: 201 },
    //   { url: '/api/users/data/true', expectedStatus: 200 },
    //   { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 },
    //   { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
    // ]);

    // // Добавление потомков сборок
    // await page.getByRole('combobox').nth(1).selectOption('2');

    // await checkMultipleResponses(page, [
    //   { url: '/api/product/operation', expectedStatus: 200 },
    //   { url: '/api/product/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/operation', expectedStatus: 200 }
    // ]);

    // await searchCbed.fill(cbedsDescendants2[0].name);
    // await searchCbed.press('Enter');

    // await checkResponseStatus(page, '/api/cbed/pagination', 201);

    // await page
    //   .getByRole('cell', { name: cbedsDescendants2[0].name })
    //   .nth(1)
    //   .click();
    // await checkResponseStatus(page, '/api/cbed/one', 201);
    // await page.getByRole('button', { name: 'Выбрать' }).click();

    // const inputField5 = page
    //   .getByRole('row', { name: cbedsDescendants2[0].name })
    //   .getByRole('spinbutton');
    // await inputField5.scrollIntoViewIfNeeded();
    // await inputField5.fill(cbedsDescendants2[0].quantity);

    // await searchCbed.fill(cbedsDescendants2[1].name);
    // await searchCbed.press('Enter');

    // await checkResponseStatus(page, '/api/cbed/pagination', 201);

    // await page
    //   .getByRole('cell', { name: cbedsDescendants2[1].name })
    //   .nth(1)
    //   .click();
    // await checkResponseStatus(page, '/api/cbed/one', 201);
    // await page.getByRole('button', { name: 'Выбрать' }).click();

    // const inputField6 = page
    //   .getByRole('row', { name: cbedsDescendants2[1].name })
    //   .getByRole('spinbutton');
    // await inputField6.scrollIntoViewIfNeeded();
    // await inputField6.fill(cbedsDescendants2[1].quantity);

    // await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    // // Добавление потомков деталей
    // await page.getByRole('combobox').nth(1).selectOption('3');

    // await checkMultipleResponses(page, [
    //   { url: '/api/product/operation', expectedStatus: 200 },
    //   { url: '/api/product/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/operation', expectedStatus: 200 },
    //   { url: '/api/detal/pagination', expectedStatus: 201 },
    //   { url: '/api/detal/operation/include', expectedStatus: 200 }
    // ]);

    // await searchDetail.fill(detailsDescendants2[0].name);
    // await searchDetail.press('Enter');

    // await checkResponseStatus(page, '/api/detal/pagination', 201);
    // await page.waitForSelector('.detal tbody .td-row', {
    //   state: 'visible'
    // });

    // await page
    //   .getByRole('cell', { name: detailsDescendants2[0].name })
    //   .nth(1)
    //   .click();

    // await checkResponseStatus(page, '/api/detal/one', 201);

    // await page.getByRole('button', { name: 'Выбрать' }).click();
    // const inputField7 = page
    //   .getByRole('row', { name: detailsDescendants2[0].name })
    //   .getByRole('spinbutton');
    // await inputField7.scrollIntoViewIfNeeded();
    // await inputField7.fill(detailsDescendants1[0].quantity);

    // // Вторая деталь
    // await searchDetail.fill(detailsDescendants2[1].name);
    // await searchDetail.press('Enter');

    // await checkResponseStatus(page, '/api/detal/pagination', 201);
    // await page
    //   .getByRole('cell', { name: detailsDescendants2[1].name })
    //   .nth(1)
    //   .click();
    // await checkResponseStatus(page, '/api/detal/one', 201);
    // await page.getByRole('button', { name: 'Выбрать' }).click();
    // const inputField8 = page
    //   .getByRole('row', { name: detailsDescendants2[1].name })
    //   .getByRole('spinbutton');
    // await inputField8.scrollIntoViewIfNeeded();
    // await inputField8.fill(detailsDescendants2[1].quantity);

    // await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    // await page.getByRole('button', { name: 'Обновить' }).click();

    // await checkMultipleResponses(page, [
    //   { url: '/api/cbed/update', expectedStatus: 201 },
    //   { url: '/api/users/data/true', expectedStatus: 200 },
    //   { url: '/api/roles/one/1', expectedStatus: 200 },
    //   { url: '/api/cbed/one', expectedStatus: 201 },
    //   { url: '/api/users/data/true', expectedStatus: 200 },
    //   { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 },
    //   { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
    // ]);

    // await page.getByRole('list').getByText('База деталей').click();

    // await checkMultipleResponses(page, [
    //   { url: '/api/product/pagination', expectedStatus: 201 },
    //   { url: '/api/product/operation', expectedStatus: 200 },
    //   { url: '/api/cbed/pagination', expectedStatus: 201 },
    //   { url: '/api/cbed/operation', expectedStatus: 200 }
    // ]);

    // Создание изделия nameProduct

    await expect(page).toHaveURL('basedetals');

    await page.getByRole('button', { name: 'Создать' }).nth(0).click();

    await checkMultipleResponses(page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/users/data/true', expectedStatus: 200 }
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
    await page
      .locator('p')
      .filter({ hasText: 'Обозначение:' })
      .getByRole('textbox')
      .fill(designationProduct);

    await page.getByRole('combobox').nth(1).selectOption('2');

    await checkMultipleResponses(page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 }
    ]);

    const searchCbed1 = await page
      .locator('.cbed')
      .getByPlaceholder(placeholder);

    await searchCbed1.fill(cbedsForProduct[0].name);
    await searchCbed1.press('Enter');

    await checkResponseStatus(page, '/api/cbed/pagination', 201);

    await page
      .getByRole('cell', { name: cbedsForProduct[0].name })
      .nth(1)
      .click();
    await checkResponseStatus(page, '/api/cbed/one', 201);
    await page.getByRole('button', { name: 'Выбрать' }).click();

    await fillInputField(page, cbedsForProduct[0]);

    await searchCbed1.fill(cbeds[1]);
    await searchCbed1.press('Enter');
    await checkResponseStatus(page, '/api/cbed/pagination', 201);

    await page
      .getByRole('cell', { name: cbedsForProduct[1].name })
      .nth(1)
      .click();
    await checkResponseStatus(page, '/api/cbed/one', 201);
    await page.getByRole('button', { name: 'Выбрать' }).click();

    await fillInputField(page, cbedsForProduct[1]);
    await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    await page.getByRole('combobox').nth(1).selectOption('3');

    await checkMultipleResponses(page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);

    await page.waitForSelector('.detal tbody .td-row', {
      state: 'visible'
    });

    // Добавляем первую деталь в изделие
    await searchPlaceholder(
      page,
      '.detal',
      placeholder,
      detailForProduct[0].name
    );

    await checkResponseStatus(page, '/api/detal/pagination', 201);
    await page.waitForSelector('.detal tbody .td-row', {
      state: 'visible'
    });
    await page
      .getByRole('cell', { name: detailForProduct[0].name })
      .nth(1)
      .click();

    await checkResponseStatus(page, '/api/detal/one', 201);

    await page.getByRole('button', { name: 'Выбрать' }).click();
    await fillInputField(page, detailForProduct[0]);

    // Добавляем вторую деталь в изделие
    await searchPlaceholder(
      page,
      '.detal',
      placeholder,
      detailForProduct[1].name
    );

    await checkResponseStatus(page, '/api/detal/pagination', 201);
    await page.waitForSelector('.detal tbody .td-row', {
      state: 'visible'
    });
    await page
      .getByRole('cell', { name: detailForProduct[1].name })
      .nth(1)
      .click();

    await checkResponseStatus(page, '/api/detal/one', 201);

    await page.getByRole('button', { name: 'Выбрать' }).click();
    await fillInputField(page, detailForProduct[1]);

    await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    await page.getByRole('button', { name: 'Сохранить' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product', expectedStatus: 201 },
      { url: '/api/roles/one/1', expectedStatus: 200 },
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
