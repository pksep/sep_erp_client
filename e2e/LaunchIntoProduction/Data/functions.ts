import { expect, Page, Locator } from '@playwright/test';
import { changeDateShipment } from './order-details';
import { categoriesToSkip } from './constants';
import { designationProduct } from './create-product';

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
    .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию')
    .nth(1);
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
  const searchDetail = await page
    .locator('.detal')
    .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');
  await searchDetail.fill(nameDetal);
  await searchDetail.press('Enter');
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
  designation: string
) {
  await page.getByRole('button', { name: 'Создать' }).nth(4).click();

  await checkResponseStatus(page, '/api/users/data/true', 200);

  await page.locator('input[type="text"]').nth(0).fill(designation);
  await page.locator('input[type="text"]').nth(1).fill(nameDescendantsDetail);
  await checkResponseStatus(page, '/api/detal/designation/check', 201);

  await page.getByRole('button', { name: 'Сохранить' }).click();

  await checkMultipleResponses(page, [
    { url: '/api/detal', expectedStatus: 201 },
    { url: '/api/detal/one', expectedStatus: 201 },
    { url: '/api/users/data/true', expectedStatus: 200 },
    { url: /api\/detal\/tech_by_id_detal\/\d+/, expectedStatus: 200 }
  ]);
  await page.getByRole('button', { name: 'В базу' }).click();
}

export async function createNewRecordCbedNew(
  page: Page,
  nameDescendantsDetail: string,
  designation: string
) {
  await page.getByRole('button', { name: 'Создать' }).nth(2).click();

  await checkResponseStatus(page, '/api/users/data/true', 200);

  await page.locator('input[type="text"]').nth(0).fill(designation);
  await page.locator('input[type="text"]').nth(1).fill(nameDescendantsDetail);
  await checkResponseStatus(page, '/api/cbed/designation/check', 201);

  await page.getByRole('button', { name: 'Сохранить' }).click();

  await checkMultipleResponses(page, [
    { url: '/api/cbed', expectedStatus: 201 },
    { url: '/api/roles/one/1', expectedStatus: 200 },
    { url: '/api/cbed/one', expectedStatus: 201 },
    { url: '/api/users/data/true', expectedStatus: 200 },
    { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 },
    { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
  ]);

  await page.getByRole('button', { name: 'В базу' }).click();
}

export async function createNewRecordCbed(
  page: Page,
  nameDescendantsCbed: string,
  details: { name: string; quantity: string }[],
  cbeds: { name: string; quantity: string }[]
) {
  await page.getByRole('button', { name: 'Создать' }).nth(2).click();

  await checkMultipleResponses(page, [
    { url: '/api/roles/one/1', expectedStatus: 200 },
    { url: '/api/users/data/true', expectedStatus: 200 }
  ]);

  await page.locator('input[type="text"]').nth(1).fill(nameDescendantsCbed);
  await checkResponseStatus(page, '/api/cbed/designation/check', 201);

  if (details.length > 0) {
    for (const detail of details) {
      await page.getByRole('combobox').nth(1).selectOption('3');

      await selectDetail(page, detail.name, detail.quantity);
    }
  }

  await page.mouse.dblclick(1, 1);
  if (cbeds.length > 0) {
    for (const cbed of cbeds) {
      await page.getByRole('combobox').nth(1).selectOption('2');
      await checkMultipleResponses(page, [
        { url: '/api/product/operation', expectedStatus: 200 },
        { url: '/api/product/pagination', expectedStatus: 201 },
        { url: '/api/cbed/pagination', expectedStatus: 201 },
        { url: '/api/cbed/operation', expectedStatus: 200 }
      ]);
      await selectCbed(page, cbed.name, cbed.quantity);
    }
  }
  await page.mouse.dblclick(1, 1);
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
  await page.waitForSelector('.scroll-table tbody .td-row', {
    state: 'visible'
  });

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
  console.log(
    `Дата плановой отгрузки ${dateDeficitCbed} совпадает с датой из модального окна ${changeDateShipment}`
  );
  expect(dateDeficitCbed).toBe(modalDate);
  expect(dateDeficitCbed).toBe(changeDateShipment);

  await page.mouse.dblclick(1, 1);
  await page.waitForSelector('.scroll-table tbody .td-row', {
    state: 'visible'
  });

  const warehouseOrderDemand = page.locator(
    '.scroll-table table tbody .td-row td:nth-child(9)'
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
// export const checkNoRecordsForDescendants = async (
//   page: Page,
//   preservingDescendants: any[]
// ) => {
//   // Перебираем до 3 объектов из массива
//   for (let i = 0; i < Math.min(preservingDescendants.length, 3); i++) {
//     const descendantName = preservingDescendants[i].name;
//     await page.waitForSelector('.scroll-table tbody .td-row', {
//       state: 'visible'
//     });
//     // Ожидание загрузки поля поиска
//     const searchField = page.getByPlaceholder(
//       'Поиск СБ по Артиклу и Наименованию'
//     );
//     await searchField.fill(descendantName); // Заполняем поле поиска
//     await searchField.press('Enter'); // Нажимаем Enter для поиска

//     // Ожидание загрузки таблицы
//     await page.waitForSelector('.scroll-table tbody .td-row', {
//       state: 'visible'
//     });

//     // Получение количества строк в таблице
//     const rowsCount = await page.locator('.scroll-table tbody .td-row').count();

//     // Проверка, что количество строк равно 0
//     expect(rowsCount).toBe(0); // Убедитесь, что в таблице нет записей
//   }
// };

// export async function extractDataFromTableNew(
//   rows: any,
//   assemblyUnitsArray: any[],
//   detailsArray: any[]
// ) {
//   let isInAssemblyUnitsSection = false;
//   let isInDetailsSection = false;

//   for (let i = 0; i < (await rows.count()); i++) {
//     const row = await rows.nth(i);
//     const rowData = await row.locator('td');

//     const firstCellText = await rowData.nth(0).textContent();

//     // Проверяем, достигли ли мы конца нужных секций
//     if (firstCellText && firstCellText.trim() === 'Норма времени на сборку') {
//       break; // Завершаем перебор, если достигли конца
//     }

//     // Проверяем, находимся ли мы в секции "Сборочные Единицы (Тип СБ)"
//     if (
//       firstCellText &&
//       firstCellText.trim() === 'Сборочные Единицы (Тип СБ)'
//     ) {
//       isInAssemblyUnitsSection = true;
//       continue; // Пропускаем заголовок
//     }

//     // Проверяем, находимся ли мы в секции "Детали (Тип Д)"
//     if (firstCellText && firstCellText.trim() === 'Детали (Тип Д)') {
//       isInAssemblyUnitsSection = false; // Выходим из секции "Сборочные Единицы"
//       isInDetailsSection = true;
//       continue; // Пропускаем заголовок
//     }

//     // Проверяем, находимся ли мы в секции "Стандартные или покупные детали (Тип ПД)"
//     if (
//       firstCellText &&
//       firstCellText.trim() === 'Стандартные или покупные детали (Тип ПД)'
//     ) {
//       break; // Завершаем перебор, если достигли конца
//     }

//     // Если мы находимся в секции "Сборочные Единицы", сохраняем данные в первый массив
//     if (isInAssemblyUnitsSection) {
//       const cell2 = await rowData.nth(1).textContent();
//       const cell3 = await rowData.nth(2).textContent();
//       const cell5 = await rowData.nth(4).textContent();

//       const designation = cell2 ? cell2.trim() : '';
//       const name = cell3 ? cell3.trim() : '';
//       const quantity = cell5 ? cell5.trim() : '';

//       assemblyUnitsArray.push({ designation, name, quantity });
//     }

//     // Если мы находимся в секции "Детали", сохраняем данные во второй массив
//     if (isInDetailsSection) {
//       const cell2 = await rowData.nth(1).textContent();
//       const cell3 = await rowData.nth(2).textContent();
//       const cell5 = await rowData.nth(4).textContent();

//       const designation = cell2 ? cell2.trim() : '';
//       const name = cell3 ? cell3.trim() : '';
//       const quantity = cell5 ? cell5.trim() : '';

//       detailsArray.push({ designation, name, quantity });
//     }
//   }
// }

// const assemblyUnitsArray = [];
// const detailsArray = [];

// await extractDataFromTable(rows, assemblyUnitsArray, detailsArray);

// // Теперь у вас есть два массива с данными
// console.log('Сборочные единицы:', assemblyUnitsArray);
// console.log('Детали:', detailsArray);

export async function processCbed(page, cbeds, cbedsDescendants, placeholder) {
  for (let i = 0; i < cbeds.length; i++) {
    console.log(cbeds[i]);
    await page.getByPlaceholder(placeholder).nth(1).fill(cbeds[i]);
    await page.getByPlaceholder(placeholder).nth(1).press('Enter');

    await checkResponseStatus(page, '/api/cbed/pagination', 201);

    await page.getByRole('cell', { name: cbeds[i] }).nth(1).click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/one', expectedStatus: 201 },
      { url: /api\/cbed\/belongs\/\d+\//, expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 }
    ]);

    await page.getByRole('button', { name: 'Редактировать' }).nth(1).click();

    await checkMultipleResponses(page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/cbed/one', expectedStatus: 201 },
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: /api\/cbed\/getinclude\/\d+\//, expectedStatus: 201 },
      { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
    ]);

    // Добавление потомков сборок
    await page.getByRole('combobox').nth(1).selectOption('2');

    await checkMultipleResponses(page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 }
    ]);

    // Обработка потомков
    for (let j = 0; j < cbedsDescendants[i].length; j++) {
      const descendant = cbedsDescendants[i][j];
      const searchCbed = await page
        .locator('.cbed')
        .getByPlaceholder(placeholder);

      await searchCbed.fill(descendant.name);
      await searchCbed.press('Enter');

      await checkResponseStatus(page, '/api/cbed/pagination', 201);

      await page.getByRole('cell', { name: descendant.name }).nth(1).click();
      await checkResponseStatus(page, '/api/cbed/one', 201);
      await page.getByRole('button', { name: 'Выбрать' }).click();

      const inputField = page
        .getByRole('row', { name: descendant.name })
        .getByRole('spinbutton');
      await inputField.scrollIntoViewIfNeeded();
      await inputField.fill(descendant.quantity);
    }

    await page.getByRole('button', { name: 'Добавить выбранное' }).click();
  }
}

export async function fillInputField(page: Page, descendant) {
  const inputField = page
    .getByRole('row', { name: descendant.name })
    .getByRole('spinbutton');
  await inputField.scrollIntoViewIfNeeded();
  await inputField.fill(descendant.quantity);
}

export async function searchPlaceholder(
  page: Page,
  locator,
  placeholder,
  searchName
) {
  const searchCbed = page.locator(locator).getByPlaceholder(placeholder);

  await searchCbed.fill(searchName);
  await searchCbed.press('Enter');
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

export async function getOrderNumberFromHeader(page: Page) {
  const headerText = await page
    .locator('h3')
    .getByText('Изменить заказ №')
    .innerText();

  const orderNumberPattern = /Изменить заказ № (\d{2}-\d{4})/; // Регулярное выражение для извлечения номера заказа
  const match = headerText.match(orderNumberPattern);

  let orderNumber; // Объявляем переменную

  if (match && match[1]) {
    // Проверяем, что есть совпадение и извлекаем номер заказа
    orderNumber = match[1]; // Извлекаем номер заказа из совпадения
    console.log('Полученный номер заказа:', orderNumber); // Выводим номер заказа в логи
  } else {
    console.error('Не удалось получить номер заказа.');
  }

  return orderNumber; // Возвращаем номер заказа
}

// export
