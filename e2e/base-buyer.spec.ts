import { test, expect } from '@playwright/test';

test.describe('Buyer Management Tests', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/'); // Переход на страницу логина
    await page.getByLabel('Пароль').fill('54321');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('list').getByText('База покупателей').click();
    await expect(page).toHaveURL('/basebuyer');
  });

  const testNameBuyer = 'Тестовый покупатель';
  const address = 'г. Псков, ул. Инженерная 1.';
  const phone = '88005553535';
  const INN = '88005553535';
  const KPP = '88005553535';
  const website = 'npoavtomotiv.ru';
  const email = 'test@npoavtomotiv.ru';
  const describeTextarea = 'Лучше позвонить, чем у кого-то занимать.';

  test('Комплектация Изделий: Проверяем даты отгрузки сравниваем количество заказанных скадом', async ({
    page
  }) => {
    await page.waitForTimeout(2000);

    const rowCount = await page.locator('tbody tr').count();
    expect(rowCount).toBeGreaterThan(1);
    await page.waitForTimeout(500);

    await page.click('.btn-small.btn-add');

    await expect(page.locator('.input_name')).toBeEmpty();
    await page.fill('.input_name', testNameBuyer);

    await expect(page.locator('[type=text]').nth(1)).toBeEmpty();
    await page.fill('[type=text]', INN).nth(1);

    await expect(page.locator('[type=text]').nth(2)).toBeEmpty();
    await page.fill('[type=text]', KPP).nth(2);

    await expect(page.locator('#attention')).toBeEmpty();
    await page.check('#attention');

    await expect(page.locator('.rek').nth(0)).toBeEmpty();
    await page.fill('.rek', address).nth(0);

    await expect(page.locator('.rek').nth(1)).toBeEmpty();
    await page.fill('.rek', phone).nth(1);

    await expect(page.locator('.rek').nth(2)).toBeEmpty();
    await page.fill('.rek', website).nth(2);

    await expect(page.locator('.rek').nth(3)).toBeEmpty();
    await page.fill('.rek', email).nth(3);

    await expect(page.locator('textarea')).toBeEmpty();
    await page.fill('textarea', describeTextarea);

    await page.click('.btn-status.btn-black');

    await expect(page.locator('.message-block-title')).toContainText('Успешно');
  });

  test('Проверяем что таблица не пустая и редактируем пользователя', async ({
    page
  }) => {
    await page.goto('/'); // Замените на URL вашей страницы

    // Перехватываем запрос
    await page.route('**/api/buyer/pagination', route => {
      route.continue();
    });

    const rowsLocator = page.locator('.provider_table tr');
    const rowCount = await rowsLocator.count();
    expect(rowCount).toBeGreaterThan(3);

    // Поиск по наименованиям и ИНН
    await page.fill(
      'input[placeholder="Поиск по наименованиям и ИНН"]',
      `${testNameBuyer}`
    );
    await page.press(
      'input[placeholder="Поиск по наименованиям и ИНН"]',
      'Enter'
    );

    // Ожидание ответа
    const response = await page.waitForResponse(
      response =>
        response.url().includes('/api/buyer/pagination') &&
        response.status() === 201
    );
    expect(response).toBeTruthy();

    // Проверка наличия покупателя в таблице
    const foundRow = await rowsLocator.locator(`text=${testNameBuyer}`).first();
    if ((await foundRow.count()) > 0) {
      console.log('Значение найдено:', await foundRow.textContent());
      await page.click('h3:has-text("Подробная информация о покупателе")');
      await page.click(`.td-row:has-text("${testNameBuyer}")`);
    }

    // Проверка значений
    expect(
      await page.inputValue('.first-block-description [type=text]').nth(0)
    ).toBe(testNameBuyer);
    expect(
      await page.inputValue('.first-block-description [type=text]').nth(1)
    ).toBe(INN);
    expect(
      await page.inputValue('.first-block-description [type=text]').nth(2)
    ).toBe(KPP);

    const tableRows = page.locator('table.table_rek tr');
    await tableRows.each(async row => {
      const cells = await row.locator('td');
      const cellValues = await Promise.all([
        cells.nth(0).textContent(),
        cells.nth(1).textContent(),
        cells.nth(2).textContent(),
        cells.nth(3).textContent()
      ]);

      if (
        !cellValues[0]?.includes(address) ||
        !cellValues[1]?.includes(phone) ||
        !cellValues[2]?.includes(website) ||
        !cellValues[3]?.includes(email)
      ) {
        return; // Прерываем цикл
      }

      console.log('Все значения совпадают для этой строки');
    });

    expect(await page.inputValue('textarea')).toBe(describeTextarea);
  });

  test('Перемещаем покупателя в архив и проверяем, что в таблице данного покупателя больше нет', async ({
    page
  }) => {
    await page.goto('/'); // Замените на URL вашей страницы

    // Перехватываем запрос
    await page.route('POST', '/api/buyer/pagination', route => {
      route.continue();
    });

    const rowsLocator = page.locator('.provider_table tr');
    const rowCount = await rowsLocator.count();
    expect(rowCount).toBeGreaterThan(3);

    // Поиск по наименованиям и ИНН
    await page.fill(
      'input[placeholder="Поиск по наименованиям и ИНН"]',
      `${testNameBuyer}`
    );
    await page.press(
      'input[placeholder="Поиск по наименованиям и ИНН"]',
      'Enter'
    );

    // Ожидание ответа
    const response = await page.waitForResponse(
      response =>
        response.url().includes('/api/buyer/pagination') &&
        response.status() === 201
    );
    expect(response).toBeTruthy();

    // Проверка наличия покупателя в таблице
    const foundRow = await rowsLocator.locator(`text=${testNameBuyer}`).first();
    if ((await foundRow.count()) > 0) {
      console.log('Значение найдено:', await foundRow.textContent());
      await page.click('h3:has-text("Подробная информация о покупателе")');
      await page.click(`.td-row:has-text("${testNameBuyer}")`);
    }

    // Получаем начальное количество строк
    const initialCount = await rowsLocator.count();
    console.log('Начальное количество строк:', initialCount);

    // Перемещаем в архив
    await page.click('.btn-small:has-text("В архив")');

    // Поиск по наименованиям и ИНН
    await page.fill('input[placeholder="Поиск по наименованиям и ИНН"]', '');
    await page.press(
      'input[placeholder="Поиск по наименованиям и ИНН"]',
      'Enter'
    );

    // Ожидание ответа
    const responseAfterArchive = await page.waitForResponse(
      response =>
        response.url().includes('/api/buyer/pagination') &&
        response.status() === 201
    );
    expect(responseAfterArchive).toBeTruthy();

    // Проверяем, что количество строк уменьшилось
    const newRowCount = await rowsLocator.count();
    expect(newRowCount).toBe(initialCount - 1);
  });
});
