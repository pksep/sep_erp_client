import { test, expect } from '@playwright/test';

test.setTimeout(20000);

async function checkResponseStatus(page, url, expectedStatus) {
  const response = await page.waitForResponse(url);
  expect(response.status()).toBe(expectedStatus);
}

async function checkMultipleResponses(page, responses) {
  const responsePromises = responses.map(({ url }) =>
    page.waitForResponse(url)
  );
  const results = await Promise.allSettled(responsePromises);

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      expect(result.value.status()).toBe(responses[index].expectedStatus);
    } else {
      console.error(`Request ${index} failed:`, result.reason);
    }
  });
}

const nameProduct = 'Издели Т2 Тест ';
const placeholder = 'Поиск по Артиклу Артиклу и Наименованию';

test.describe('Создание изделия', async () => {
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

    // const responses = await Promise.allSettled([
    //   page.waitForResponse('/api/product/pagination'),
    //   page.waitForResponse('/api/product/operation'),
    //   page.waitForResponse('/api/cbed/pagination'),
    //   page.waitForResponse('/api/cbed/operation'),
    //   page.waitForResponse('/api/detal/pagination'),
    //   page.waitForResponse('/api/detal/operation/include')
    // ]);

    // responses.forEach((result, index) => {
    //   if (result.status === 'fulfilled') {
    //     const status = result.value.status();
    //     switch (index) {
    //       case 0:
    //         expect(status).toBe(201);
    //         break;
    //       case 1:
    //         expect(status).toBe(200);
    //         break;
    //       case 2:
    //         expect(status).toBe(201);
    //         break;
    //       case 3:
    //         expect(status).toBe(200);
    //         break;
    //       case 4:
    //         expect(status).toBe(201);
    //         break;
    //       case 5:
    //         expect(status).toBe(200);
    //         break;
    //     }
    //   }
    // });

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

    await selectCbed(page, 'Сборка1Тест', '1');
    await selectCbed(page, 'Сборка2Тест', '2');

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

    await selectDetal(page, 'Деталь1Тест', '10');
    await selectDetal(page, 'Деталь2Тест', '10');

    await page.getByRole('button', { name: 'Добавить выбранное' }).click();

    await page.getByRole('button', { name: 'Сохранить' }).click();

    // await checkResponseStatus(page, '/api/product', 201);

    await checkMultipleResponses(page, [
      { url: '/api/product', expectedStatus: 201 },
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: /api\/product\/tech_by_id_product\/\d+/, expectedStatus: 200 }
    ]);
  });

  test.only('Редактирование Изделия', async ({ page }) => {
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
      await page
        .locator('p')
        .filter({ hasText: 'Обозначение:' })
        .getByRole('textbox')
    ).toHaveValue('');

    expect(await page.locator('.textarea')).toHaveValue('');

    expect(
      await page
        .locator('p')
        .filter({ hasText: 'Выделить' })
        .getByRole('checkbox')
    ).toBeChecked();

    const categoriesToSkip = [
      'Сборочные Единицы (Тип СБ)',
      'Детали (Тип Д)',
      'Стандартные или покупные детали (Тип ПД)',
      'Расходные материалы (Тип РМ)',
      'Норма времени на сборку'
    ];

    const rows = await page.locator('.tables_bf:nth-child(1) tbody tr.td-row');
    const data = [];

    for (let i = 0; i < (await rows.count()); i++) {
      const row = await rows.nth(i);
      const rowData = await row.locator('td');

      const isSecondTableRow = await row.evaluate(node => {
        return node.closest('table').classList.contains('tr_haracteristic');
      });

      if (isSecondTableRow) {
        console.log('Достигнута вторая таблица, завершение теста.');
        break;
      }

      const firstCellText = await rowData.nth(0).textContent();

      if (firstCellText && firstCellText.trim() === 'Норма времени на сборку') {
        break;
      }

      const rowText = await row.innerText();
      if (categoriesToSkip.some(category => rowText.includes(category))) {
        continue;
      }

      const cell2 = await rowData.nth(1).textContent();
      const cell3 = await rowData.nth(2).textContent();
      const cell5 = await rowData.nth(4).textContent();

      const value2 = cell2 ? cell2.trim() : '';
      const value3 = cell3 ? cell3.trim() : '';
      const value5 = cell5 ? cell5.trim() : '';

      data.push({ value2, value3, value5 });
    }

    console.log('Сохраненные данные:', data);
  });
});

async function selectCbed(page, nameCbed, quantity) {
  const searchCbed = await page
    .locator('.cbed')
    .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');
  await searchCbed.fill(nameCbed);
  await searchCbed.press('Enter');
  await checkResponseStatus(page, '/api/cbed/pagination', 201);
  await page.getByRole('cell', { name: nameCbed }).nth(1).click();
  await checkResponseStatus(page, '/api/cbed/one', 201);
  await page.getByRole('button', { name: 'Выбрать' }).click();
  const inputField = page
    .getByRole('row', { name: nameCbed })
    .getByRole('spinbutton');
  await inputField.scrollIntoViewIfNeeded();
  await inputField.fill(quantity);
}

async function selectDetal(page, nameDetal, quantity) {
  const searchCbed = await page
    .locator('.detal')
    .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');
  await searchCbed.fill(nameDetal);
  await searchCbed.press('Enter');
  await checkResponseStatus(page, '/api/detal/pagination', 201);
  await page.getByRole('cell', { name: nameDetal }).nth(1).click();
  await checkResponseStatus(page, '/api/detal/one', 201);
  await page.getByRole('button', { name: 'Выбрать' }).click();
  const inputField = page
    .getByRole('row', { name: nameDetal })
    .getByRole('spinbutton');
  await inputField.scrollIntoViewIfNeeded();
  await inputField.fill(quantity);
}
