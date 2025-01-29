import { expect, Locator, Page } from '@playwright/test';

import { categoriesToSkip, nameProductForOrder } from './constants';

type PlaywrightUrl =
  | string
  | RegExp
  | ((response: Response) => boolean | Promise<boolean>);

export async function checkResponseStatus(
  page: Page,
  url: PlaywrightUrl,
  expectedStatus: unknown
): Promise<void> {
  const response = await page.waitForResponse(url);
  expect(response.status()).toBe(expectedStatus);
}

type PlaywrightResponse = { url: PlaywrightUrl; expectedStatus: unknown };

export async function checkMultipleResponses(
  page: Page,
  responses: PlaywrightResponse[]
): Promise<void> {
  const responsePromises = responses.map(({ url }) =>
    page.waitForResponse(url)
  );

  const results = await Promise.allSettled(responsePromises);

  results.forEach((result, index) => {
    if (result.status === 'fulfilled') {
      const response = result.value;
      console.log(`Response for ${responses[index].url}: ${response.status()}`); // Логируем статус ответа
      expect(response.status()).toBe(responses[index].expectedStatus);
    } else {
      console.error(`Request ${index} failed:`, result.reason);
    }
  });
}

export async function selectCbed(
  page: Page,
  nameCbed: string,
  quantity: string
) {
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

export async function selectDetail(
  page: Page,
  nameDetal: string,
  quantity: string
) {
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

export async function extractDataFromTable(rows: any, targetArray) {
  for (let i = 0; i < (await rows.count()); i++) {
    const row = await rows.nth(i);
    const rowData = await row.locator('td');

    const firstCellText = await rowData.nth(0).textContent();

    if (
      firstCellText &&
      firstCellText.trim() === 'Стандартные или покупные детали (Тип ПД)'
    ) {
      break;
    }

    const rowText = await row.innerText();
    if (categoriesToSkip.some(category => rowText.includes(category))) {
      continue;
    }

    const cell2 = await rowData.nth(1).textContent();
    const cell3 = await rowData.nth(2).textContent();
    const cell5 = await rowData.nth(4).textContent();

    const designation = cell2 ? cell2.trim() : '';
    const name = cell3 ? cell3.trim() : '';
    const quantity = cell5 ? cell5.trim() : '';

    targetArray.push({ designation, name, quantity }); // Сохраняем данные в переданный массив
  }
}

export async function checkProductFields(
  page: Page,
  expectedValues: {
    name: string;
    article: string;
    designation: string;
  }
): Promise<void> {
  const nameField = page
    .locator('p')
    .filter({ hasText: 'Наименование:' })
    .getByRole('textbox');

  const articleField = page
    .locator('p')
    .filter({ hasText: 'Артикул:' })
    .getByRole('textbox');

  const designationField = page
    .locator('p')
    .filter({ hasText: 'Обозначение:' })
    .getByRole('textbox');

  await expect(nameField).toHaveValue(expectedValues.name);
  await expect(articleField).toHaveValue(expectedValues.article);
  await expect(designationField).toHaveValue(expectedValues.designation);
}

export async function createNewRecordDetail(
  page: Page,
  nameDescendantsDetail: string,
  article: string
) {
  await page.getByRole('button', { name: 'Создать' }).nth(4).click();

  await checkResponseStatus(page, '/api/users/data/true', 200);

  await page.locator('input[type="text"]').nth(1).fill(nameDescendantsDetail);
  await page.locator('input[type="text"]').nth(0).fill(article);

  await page.getByRole('button', { name: 'Сохранить' }).click();

  await checkMultipleResponses(page, [
    { url: '/api/detal', expectedStatus: 201 },
    { url: '/api/detal/one', expectedStatus: 201 },
    { url: '/api/users/data/true', expectedStatus: 200 },
    { url: /api\/detal\/tech_by_id_detal\/\d+/, expectedStatus: 200 }
  ]);
  await page.getByRole('button', { name: 'В базу' }).click();
}

export async function createNewRecordCbed(
  page: Page,
  nameDescendantsCbed: string,
  article: string,
  details: { name: string; quantity: string }[],
  cbeds: { name: string; quantity: string }[]
) {
  await page.getByRole('button', { name: 'Создать' }).nth(2).click();

  await checkResponseStatus(page, '/api/users/data/true', 200);

  await page.locator('input[type="text"]').nth(1).fill(nameDescendantsCbed);
  await page.locator('input[type="text"]').nth(0).fill(article);

  if (details.length > 0) {
    for (const detail of details) {
      await selectDetail(page, detail.name, detail.quantity);
    }
  }

  if (cbeds.length > 0) {
    for (const cbed of cbeds) {
      await selectCbed(page, cbed.name, cbed.quantity);
    }
  }
  await page.getByRole('button', { name: 'Сохранить' }).click();

  await checkMultipleResponses(page, [
    { url: '/api/detal', expectedStatus: 201 },
    { url: '/api/detal/one', expectedStatus: 201 },
    { url: '/api/users/data/true', expectedStatus: 201 },
    { url: /api\/detal\/tech_by_id_detal\/\d+/, expectedStatus: 200 }
  ]);
}

export const checkDeficits = async (
  page: Page,
  index: number,
  arrayofdescendants: any[]
) => {
  for (const descendant of arrayofdescendants)
    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });
  await page.waitForTimeout(1000);

  const searchDeficitCbed = page.getByPlaceholder(
    'Поиск СБ по Артиклу и Наименованию'
  );
  await searchDeficitCbed.fill(arrayofdescendants[index].name);
  await searchDeficitCbed.press('Enter');

  await checkResponseStatus(page, '/api/cbed/deficits', 201);

  const dateDeficitCbed = await page
    .locator('.scroll-table table tbody .td-row > td:nth-child(7)')
    .textContent();

  console.log(`Дата плановой отгрузки: ${dateDeficitCbed}`);
  await page
    .locator('.scroll-table table tbody .td-row td:nth-child(8)')
    .click();

  await checkMultipleResponses(page, [
    { url: '/api/cbed/one', expectedStatus: 201 },
    { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 }
  ]);

  const modal = await page.locator('.content-modal-right-menu');
  await expect(modal).toBeVisible();

  const modalDate = await modal
    .locator('.block tbody tr:first-child td:nth-child(4)')
    .first()
    .textContent();

  console.log(
    `Дата плановой отгрузки ${dateDeficitCbed} совпадает с датой из модального окна ${modalDate}`
  );
  expect(dateDeficitCbed).toBe(modalDate);

  await page.mouse.dblclick(1, 1);

  const warehouseOrderDemand = page.locator(
    '.scroll-table table tbody .td-row td:nth-child(10)'
  );

  const quantityWarehouseOrderDemand = await warehouseOrderDemand.textContent();
  await warehouseOrderDemand.click();

  await checkResponseStatus(
    page,
    /api\/sclad\/needs_by_parents\/cbed\/\d+/,
    200
  );

  const modal1 = page.locator('.content-modal-right-menu');
  await expect(modal1).toBeVisible();

  const modalText = await modal1
    .locator('p', { hasText: 'Итого: ' })
    .textContent();

  const modalValue = modalText?.match(/Итого:\s*(\d+)/)?.[1] || '0';
  console.log(
    `Значение из потребностей склада ${quantityWarehouseOrderDemand} совпадает по заказам склада ${modalValue}`
  );

  expect(quantityWarehouseOrderDemand).toBe(modalValue);
  await page.mouse.dblclick(1, 1);
  await page.waitForSelector('.scroll-table tbody .td-row', {
    state: 'visible'
  });
};

export const checkDeficitsDetail = async (
  page: Page,
  index: number,
  arrayofdescendants: any[]
) => {
  await page.waitForSelector('.scroll-table tbody .td-row', {
    state: 'visible'
  });
  await page.waitForTimeout(1000);

  const checkDeficitsDetail = page.getByPlaceholder(
    'Поиск по Артиклу и Наименованию'
  );
  await checkDeficitsDetail.fill(arrayofdescendants[index].name);
  await checkDeficitsDetail.press('Enter');

  await checkResponseStatus(page, '/api/detal/deficits', 201);

  const dateDeficitDetail = await page
    .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
    .textContent();

  console.log(`Дата плановой отгрузки: ${dateDeficitDetail}`);
  await page
    .locator('.scroll-table table tbody .td-row td:nth-child(7)')
    .click();

  await checkMultipleResponses(page, [
    { url: '/api/detal/one', expectedStatus: 201 },
    { url: /api\/detal\/getinclude\/\d+\//, expectedStatus: 201 }
  ]);

  const modal = await page.locator('.content-modal-right-menu');
  await expect(modal).toBeVisible();

  const modalDate = await modal
    .locator('.block tbody tr:first-child td:nth-child(4)')
    .first()
    .textContent();

  console.log(
    `Дата плановой отгрузки ${dateDeficitDetail} совпадает с датой из модального окна ${modalDate}`
  );
  expect(dateDeficitDetail).toBe(modalDate);

  await page.mouse.dblclick(1, 1);

  const warehouseOrderDemand = page.locator(
    '.scroll-table table tbody .td-row td:nth-child(9)'
  );

  const quantityWarehouseOrderDemand = await warehouseOrderDemand.textContent();
  await warehouseOrderDemand.click();

  await checkResponseStatus(
    page,
    /api\/sclad\/needs_by_parents\/detal\/\d+/,
    200
  );

  const modal1 = page.locator('.content-modal-right-menu');
  await expect(modal1).toBeVisible();

  const modalText = await modal1
    .locator('p', { hasText: 'Итого: ' })
    .textContent();

  const modalValue = modalText?.match(/Итого:\s*(\d+)/)?.[1] || '0';
  console.log(
    `Значение из потребностей склада ${quantityWarehouseOrderDemand} совпадает по заказам склада ${modalValue}`
  );

  expect(quantityWarehouseOrderDemand).toBe(modalValue);
  await page.mouse.dblclick(1, 1);
  await page.waitForSelector('.scroll-table tbody .td-row', {
    state: 'visible'
  });
};

export const checkDeficitsZerg = async (
  page: Page,
  index: number,
  arrayofdescendants: any[]
) => {
  await page.waitForSelector('.scroll-table tbody .td-row', {
    state: 'visible'
  });

  await page.waitForTimeout(1000);

  const searchDeficitCbed = page.getByPlaceholder(
    'Поиск СБ по Артиклу и Наименованию'
  );
  await searchDeficitCbed.fill(arrayofdescendants[index].name);
  await searchDeficitCbed.press('Enter');

  await checkResponseStatus(page, '/api/cbed/deficits', 201);

  const dateDeficitCbed = await page
    .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
    .textContent();
  console.log(`Дата плановой отгрузки: ${dateDeficitCbed}`);
  if (dateDeficitCbed === '-') {
    await page
      .locator('.scroll-table table tbody .td-row td:nth-child(7)')
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/one', expectedStatus: 201 },
      { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    const modal = await page.locator('.content-modal-right-menu');
    await expect(modal).toBeVisible();
    await modal.locator('.block tbody').getByText('Заказов нет').first();

    const text = await modal.locator('text=Всего: ').textContent();

    if (!text) {
      throw new Error('Не удалось получить текст "Осталось сделать"');
    }

    const match = text.match(/Всего: \s*(\d+)/);

    if (!match) throw new Error('Число не найдено в строке');

    const actualValue = parseInt(match[1], 10);

    console.log(
      `Запись ${index + 1}: Количество заказов: ${dateDeficitCbed}, в модальном окне ${actualValue}`
    );

    await page.mouse.dblclick(1, 1);

    // const warehouseOrderDemand = page.locator(
    //   '.scroll-table table tbody .td-row td:nth-child(9)'
    // );

    // const quantityWarehouseOrderDemand = await warehouseOrderDemand.textContent();
    // await warehouseOrderDemand.click();

    // await checkResponseStatus(
    //   page,
    //   /api\/sclad\/needs_by_parents\/cbed\/\d+/,
    //   200
    // );

    // const modal1 = page.locator('.content-modal-right-menu');
    // await expect(modal1).toBeVisible();

    // const modalText = await modal1
    //   .locator('p', { hasText: 'Итого: ' })
    //   .textContent();

    // const modalValue = modalText?.match(/Итого:\s*(\d+)/)?.[1] || '0';
    // console.log(
    //   `Значение из потребностей склада ${quantityWarehouseOrderDemand} совпадает по заказам склада ${modalValue}`
    // );

    // expect(quantityWarehouseOrderDemand).toBe(modalValue);
    // await page.mouse.dblclick(1, 1);
    // await page.waitForSelector('.scroll-table tbody .td-row', {
    //   state: 'visible'
    // });
  }
};

export async function searchAndArchive(page, designation) {
  await page.waitForSelector('.scroll-table tbody .td-row', {
    state: 'visible'
  });

  await page
    .getByPlaceholder('Поиск по Артиклу и Наименованию')
    .fill(designation);
  await page.getByPlaceholder('Поиск по Артиклу и Наименованию').press('Enter');

  await checkResponseStatus(page, '/api/assemble/sclad/pagination', 201);

  await page.locator('.scroll-table thead #th15').click();
  await page.getByRole('button', { name: 'Переместить в архив' }).click();

  const miniModal = await page.locator('.mini-modal');
  await expect(miniModal).toBeVisible();

  await page.getByRole('button', { name: 'Подтвердить' }).click();
  await checkResponseStatus(page, /api\/assemble\/\d+/, 200);
}

export async function extractDataFromTableNew2(
  rows: any,
  descendantsCbed: any[],
  descendantsDetail: any[]
) {
  let currentCarrige = 0; // Инициализация счетчика

  const countRows = await rows.count();

  for (let i = 0; i < (await rows.count()); i++) {
    const row = await rows.nth(i);
    const rowData = await row.locator('td');

    // Проверяем, что строка содержит ячейки
    if ((await rowData.count()) === 0) {
      continue; // Пропускаем пустые строки
    }

    // Если это строка с данными, добавляем в соответствующий массив
    if (currentCarrige === 0) {
      const cell2 = await rowData.nth(1).textContent(); // 2-я ячейка
      const cell3 = await rowData.nth(2).textContent(); // 3-я ячейка
      const cell5 = await rowData.nth(4).textContent(); // 5-я ячейка

      // Проверяем, что значения не пустые
      if (cell2 || cell3 || cell5) {
        const designation = cell2 ? cell2.trim() : '';
        const name = cell3 ? cell3.trim() : '';
        const quantity = cell5 ? cell5.trim() : '';

        descendantsCbed.push({ designation, name, quantity }); // Добавляем в массив "Сборочные Единицы"
      }
    } else if (currentCarrige === 1) {
      const cell2 = await rowData.nth(1).textContent(); // 2-я ячейка
      const cell3 = await rowData.nth(2).textContent(); // 3-я ячейка
      const cell5 = await rowData.nth(4).textContent(); // 5-я ячейка

      // Проверяем, что значения не пустые
      if (cell2 || cell3 || cell5) {
        const designation = cell2 ? cell2.trim() : '';
        const name = cell3 ? cell3.trim() : '';
        const quantity = cell5 ? cell5.trim() : '';

        descendantsDetail.push({ designation, name, quantity }); // Добавляем в массив "Детали"
      }
    }
  }
}

interface ISpetificationData {
  designation: string;
  name: string;
  quantity: number;
}

interface ISpetificationReturnData {
  cbeds: ISpetificationData[];
  detals: ISpetificationData[];
  listPokDet: ISpetificationData[];
  materialList: ISpetificationData[];
}

export async function extractDataSpetification(
  rows: Locator
): Promise<ISpetificationReturnData> {
  const cbedListData: ISpetificationData[] = [];
  const detalListData: ISpetificationData[] = [];
  const listPokDetListData: ISpetificationData[] = [];
  const materialListData: ISpetificationData[] = [];

  let currentCarrige = 0;

  const rowsCount = await rows.count();

  for (let i = 0; i < rowsCount; i++) {
    const row = await rows.nth(i);
    const classList = await row.getAttribute('class');

    if (!classList?.includes('td-row')) {
      currentCarrige++;
      continue;
    }

    const rowData = row.locator('td');

    if (!(await rowData.count())) continue;

    const cell2 = await rowData.nth(1).textContent();
    const cell3 = await rowData.nth(2).textContent();
    const cell5 = await rowData.nth(4).textContent();

    const designation = cell2?.trim() || '';
    const name = cell3?.trim() || '';
    const quantity = Number(cell5?.trim()) || 0;

    if (currentCarrige === 0) {
      cbedListData.push({ designation, name, quantity });
    }

    if (currentCarrige === 1) {
      detalListData.push({ designation, name, quantity });
    }
    if (currentCarrige === 2) {
      listPokDetListData.push({ designation, name, quantity });
    }
    if (currentCarrige === 3) {
      materialListData.push({ designation, name, quantity });
    }
  }

  return {
    cbeds: cbedListData,
    detals: detalListData,
    listPokDet: listPokDetListData,
    materialList: materialListData
  };
}

export const openingDescendantsOverlay = async (
  page: Page,
  index: number,
  arrayofdescendants: ISpetificationData[]
) => {
  await page.waitForSelector(
    '.content-modal-right-menu .table-scroll table tbody',
    {
      state: 'visible'
    }
  );
  await page
    .locator('.content-modal-right-menu .table-scroll table tbody tr.td-row')
    .nth(2)
    .scrollIntoViewIfNeeded();

  await page.locator(
    '.content-modal-right-menu .table-scroll table tbody tr.td-row',
    {
      hasText: arrayofdescendants[index].name
    }
  );
  await page
    .getByRole('cell', { name: arrayofdescendants[index].name })
    .dblclick();

  await checkMultipleResponses(page, [
    { url: '/api/cbed/one', expectedStatus: 201 },
    { url: /api\/cbed\tech_by_id_cbed\/\d+\//, expectedStatus: 200 }
  ]);

  await page
    .getByRole('cell', { name: arrayofdescendants[index].name })
    .dblclick();
  await page
    .getByRole('cell', { name: arrayofdescendants[index].name })
    .dblclick();

  await checkMultipleResponses(page, [
    { url: /api\/cbed\tech_by_id_cbed\/\d+/, expectedStatus: 200 },
    { url: /api\/stock-order\/by_obj_id\/\d+\/cbed/, expectedStatus: 200 },
    { url: '/api/buyer/light/true', expectedStatus: 200 },
    {
      url: /api\/assemble\/complectkit\/getbyassembly\/\d+/,
      expectedStatus: 200
    }
  ]);
};
