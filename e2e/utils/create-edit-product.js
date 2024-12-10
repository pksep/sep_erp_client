import { expect } from '@playwright/test';
export const comparisonDescendants = [];
export const descendants = [];
export const changeDescendants = [];
export const equipmentOrder = [];
export const equipmentOrderChangeQuantity = [];
export const equipmentCheck = [];
const categoriesToSkip = [
    'Сборочные Единицы (Тип СБ)',
    'Детали (Тип Д)',
    'Стандартные или покупные детали (Тип ПД)',
    'Расходные материалы (Тип РМ)',
    'Норма времени на сборку'
  ];

export async function checkResponseStatus(page, url, expectedStatus) {
  const response = await page.waitForResponse(url);
  expect(response.status()).toBe(expectedStatus);
}

export async function checkMultipleResponses(page, responses) {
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

export async function selectCbed(page, nameCbed, quantity) {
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
  
export async function selectDetal(page, nameDetal, quantity) {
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
  
  export async function extractDataFromTable(rows, targetArray) {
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