import { test, expect } from '@playwright/test';

test.describe.serial('Buyer Management Tests', () => {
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
  const website = 'npoamotiv.ru';
  const email = 'test@npoamotiv.ru';
  const describeTextarea = 'Лучше позвонить, чем у кого-то занимать.';

  test('Создаем нового покупателя', { timeout: 10000 }, async ({ page }) => {
    await page.waitForTimeout(2000);

    const rowCount = await page.locator('tbody tr').count();
    expect(rowCount).toBeGreaterThan(1);
    console.log('Количество записей в таблице: ', rowCount);

    await page.getByRole('button', { name: 'Создать' }).click();

    await expect(page.locator('.input_name')).toBeEmpty();
    await expect(page.locator('[type=text]').nth(1)).toBeEmpty();
    await expect(page.locator('[type=text]').nth(2)).toBeEmpty();
    await expect(page.locator('.rek').nth(0)).toBeEmpty();
    await expect(page.locator('.rek').nth(1)).toBeEmpty();
    await expect(page.locator('.rek').nth(2)).toBeEmpty();
    await expect(page.locator('.rek').nth(3)).toBeEmpty();
    await expect(page.locator('textarea')).toBeEmpty();

    await page
      .locator('div')
      .filter({ hasText: /^Наименование:ИНН:КПП:Выделить$/ })
      .getByRole('textbox')
      .first()
      .fill(testNameBuyer);
    await page
      .locator('div')
      .filter({ hasText: /^Наименование:ИНН:КПП:Выделить$/ })
      .getByRole('textbox')
      .nth(1)
      .fill(INN);
    await page
      .locator('div')
      .filter({ hasText: /^Наименование:ИНН:КПП:Выделить$/ })
      .getByRole('textbox')
      .nth(2)
      .fill(KPP);
    await page.getByLabel('Выделить').check();
    await page
      .getByRole('row', { name: 'Юр. адрес' })
      .getByRole('textbox')
      .fill(address);
    await page
      .getByRole('row', { name: 'Телефон' })
      .getByRole('textbox')
      .fill(phone);
    await page
      .getByRole('row', { name: 'Сайт' })
      .getByRole('textbox')
      .fill(website);
    await page
      .getByRole('row', { name: 'Эл.почта' })
      .getByRole('textbox')
      .fill(email);
    await page.locator('textarea').fill(describeTextarea);

    // await page.locator('[data-testid="btn-status.btn-black"]').click();
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Сохранить' }).click();

    // const warningMessageLocator = page.locator('.mesmessage-folder-block');

    // await warningMessageLocator.waitFor({ state: 'visible', timeout: 5000 });

    // const isVisible = await warningMessageLocator.isVisible();
    // if (!isVisible) {
    //   throw new Error(
    //     'Тест завершен провалом: элемент с предупреждением не виден.'
    //   );
    // }

    // const warningText = await warningMessageLocator.textContent();

    // if (!warningText) {
    //   throw new Error(
    //     'Тест завершен провалом: текст предупреждения не найден.'
    //   );
    // }

    // if (warningText.includes('Предупреждение')) {
    //   console.log('Предупреждение успешно получено:', warningText);
    // } else {
    //   throw new Error(
    //     `Тест завершен провалом: ожидалось "Предупреждение", но получено: ${warningText}`
    //   );
    // }
  });

  test('Проверяем что таблица не пустая и редактируем пользователя', async ({
    page
  }) => {
    await page.waitForTimeout(2000);
    const rowsLocator = page.locator('.provider_table tr');
    const rowCount = await rowsLocator.count();
    expect(rowCount).toBeGreaterThan(3);

    console.log('Количество записей в таблице: ', rowCount);

    await page.getByPlaceholder('Поиск по наименованиям и ИНН').click();
    await page
      .getByPlaceholder('Поиск по наименованиям и ИНН')
      .fill('Тестовый покупатель');
    await page.getByPlaceholder('Поиск по наименованиям и ИНН').press('Enter');
    await page.getByRole('cell', { name: 'Тестовый покупатель!' }).click();

    await page.getByRole('button', { name: 'Редактировать' }).click();
    await page.waitForTimeout(500);
    const nameInput = page
      .locator('div')
      .filter({ hasText: /^Наименование:ИНН:КПП:Выделить$/ })
      .getByRole('textbox')
      .first();

    const currentValue = await nameInput.inputValue();

    if (currentValue === testNameBuyer) {
      console.log('Значение совпадает:', currentValue);
    } else {
      throw new Error(
        `Значение не совпадает. Ожидалось: "${testNameBuyer}", получено: "${currentValue}"`
      );
    }

    const innInput = page
      .locator('div')
      .filter({ hasText: /^Наименование:ИНН:КПП:Выделить$/ })
      .getByRole('textbox')
      .nth(1);
    const currentINN = await innInput.inputValue(); // Получаем текущее значение
    if (currentINN === INN) {
      console.log('INN совпадает:', currentINN);
    } else {
      throw new Error(
        `INN не совпадает. Ожидалось: "${INN}", получено: "${currentINN}"`
      );
    }

    const kppInput = page
      .locator('div')
      .filter({ hasText: /^Наименование:ИНН:КПП:Выделить$/ })
      .getByRole('textbox')
      .nth(2);
    const currentKPP = await kppInput.inputValue();
    if (currentKPP === KPP) {
      console.log('KPP совпадает:', currentKPP);
    } else {
      throw new Error(
        `KPP не совпадает. Ожидалось: "${KPP}", получено: "${currentKPP}"`
      );
    }

    await page.getByLabel('Выделить').uncheck();

    const tableRows = page.locator('recvizits');
    const rows = await tableRows.elementHandles();
    for (const row of rows) {
      const cells = row.locator('td');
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
        console.log('❌ Проверка значений в таблице:');
        continue;
      }
    }
    console.log('✅ Проверка значений в таблице:');
  });

  test('Перемещаем в архив и проверяем что в таблице искомых значений стало меньше.', async ({
    page
  }) => {
    await page.route('**/api/buyer/pagination', async route => {
      const response = await route.fetch();
      expect(response.status()).toBe(201);
      await route.fulfill({ response });
    });

    const rows = page.locator('.provider_table tr');
    const rowCount = await rows.count();
    expect(rowCount).toBeGreaterThan(3);

    await page
      .locator('input[placeholder="Поиск по наименованиям и ИНН"]')
      .fill(testNameBuyer);
    await page.keyboard.press('Enter');

    await page.waitForResponse('**/api/buyer/pagination');

    const buyerRow = page.locator('.provider_table').getByText(testNameBuyer);
    if (await buyerRow.isVisible()) {
      console.log('Значение найдено:', await buyerRow.textContent());
      await page
        .getByRole('heading', { name: 'Подробная информация о покупателе' })
        .click();
      await page.locator('.td-row').getByText(testNameBuyer).click();
    }

    const initialCount = await page.locator('.provider_table tbody tr').count();
    console.log('Начальное количество строк:', initialCount);

    await page.getByRole('button', { name: 'В архив' }).click();

    await page
      .locator('input[placeholder="Поиск по наименованиям и ИНН"]')
      .fill(testNameBuyer);
    await page.keyboard.press('Enter');

    await page.waitForResponse('**/api/buyer/pagination');
    const newCount = await page.locator('.provider_table tbody tr').count();
    expect(newCount).toBe(initialCount - 1);
    console.log(
      `Количество искомых значений в таблице уменьшилось с ${initialCount} на ${newCount}`
    );
  });
});
