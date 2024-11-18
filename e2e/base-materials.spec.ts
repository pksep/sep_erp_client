import { test, expect } from '@playwright/test';
import { optionalResponse } from './utils/wait-optional-request';
import exp from 'constants';
import { promises } from 'dns';
import { only } from 'node:test';

test.setTimeout(20000);

let searchTypeMaterial;
let searchSubtypeMaterial;
let searchMaterial;

let resultPostTypeMaterial;
let resultPostSubtypeMaterial;
let resultPostMaterial;

let resultGetSubtypeMaterial;
let resultGetMaterial;
let resultGetMaterialInclude;

test.describe('Base materials', () => {
  test.beforeEach(async ({ page }) => {
    searchTypeMaterial = await page
      .locator('.typeMaterial tbody')
      .filter({ hasText: 'Тип (Тип профиля заготовки)' })
      .getByPlaceholder('Поиск по наименованиям');
    searchSubtypeMaterial = await page
      .locator('.subtypeMaterial tbody')
      .filter({ hasText: 'Подтип (Материал заготовки)' })
      .getByPlaceholder('Поиск по наименованиям');
    searchMaterial = await page
      .locator('.material tbody')
      .getByPlaceholder('Поиск по наименованиям');

    resultPostTypeMaterial = page.waitForResponse(
      '/api/material/pagination/type-material'
    );
    resultPostSubtypeMaterial = page.waitForResponse(
      '/api/material/pagination/subtype-materials'
    );
    resultPostMaterial = page.waitForResponse(
      '/api/material/material/pagination'
    );

    resultGetMaterial = page.waitForResponse(
      /api\/material\/material\/get\/\d+\/true/
    );
    resultGetMaterialInclude = page.waitForResponse(
      /api\/material\/material\/include/
    );

    await page.goto('/');
    await page.getByLabel('Пароль').fill('54321');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('list').getByText('База материалов').click();
    expect((await resultPostTypeMaterial).status()).toBe(201);
    expect((await resultPostSubtypeMaterial).status()).toBe(201);
    expect((await resultPostMaterial).status()).toBe(201);
    await expect(page).toHaveURL('/basematerial');
  });

  test('PW3 Проверка отображения элементов на странице', async ({ page }) => {
    const elements = {
      title: page.getByRole('heading', { name: 'База материалов' }),

      filters: [
        page.getByText('Все', { exact: true }),
        page.getByText('Материалы для деталей'),
        page.getByText('Покупные детали'),
        page.getByText('Расходные материалы')
      ],

      columns: [
        page.getByText('Тип (Тип профиля заготовки)'),
        page.getByText('Подтип (Материал заготовки)'),
        page.getByText('Наименование (Марка / типоразмер')
      ],

      buttons: [
        page.getByRole('button', { name: 'Создать', exact: true }),
        page.getByRole('button', { name: 'Создать копированием' }),
        page.getByRole('button', { name: 'Редактировать' }),
        page.getByRole('button', { name: 'В архив' })
      ]
    };

    for (const [category, items] of Object.entries(elements)) {
      console.log(`Проверка категории: ${category}`);

      if (Array.isArray(items)) {
        for (const item of items) {
          await expect(item).toBeVisible({ timeout: 5000 });
        }
      } else {
        await expect(items).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('PW4 Проверка что в таблицах есть записи и вывод в логи', async ({
    page
  }) => {
    const tables = {
      Тип: '.typeMaterial',
      Подтип: '.subtypeMaterial',
      Материал: '.material'
    };

    for (const [tableName, selector] of Object.entries(tables)) {
      await test.step(`Проверка таблицы ${tableName}`, async () => {
        await page.waitForSelector(`${selector} tbody .td-row`);

        const rows = page.locator(`${selector} tbody .td-row`);
        const count = await rows.count();

        console.log(`Количество записей в таблице ${tableName}: ${count}`);
        expect(count).toBeGreaterThan(0);
      });
    }
  });

  test('PW5 Проверка что таблицы не пустые', async ({ page }) => {
    await page.waitForTimeout(2000);
    await page.waitForSelector('.typeMaterial tbody .td-row', {
      timeout: 5000
    });
    const typeMaterial = await page.locator('.typeMaterial tbody .td-row');
    const typeMaterialCount = await typeMaterial.count();
    console.log(`Количество записей в таблице Типов: ${typeMaterialCount}`);
    expect(typeMaterialCount).toBeGreaterThan(0);

    await page.waitForSelector('.subtypeMaterial tbody .td-row', {
      timeout: 5000
    });
    const subtypeMaterial = await page.locator(
      '.subtypeMaterial tbody .td-row'
    );
    const subtypeMaterialCount = await subtypeMaterial.count();
    console.log(
      `Количество записей в таблице Подтипов: ${subtypeMaterialCount}`
    );
    expect(subtypeMaterialCount).toBeGreaterThan(5);

    await page.waitForSelector('.material tbody .td-row', {
      timeout: 5000
    });
    const material = await page.locator('.material tbody .td-row');
    const materialCount = await material.count();
    console.log(`Количество записей в таблице Материалов: ${materialCount}`);
    expect(materialCount).toBeGreaterThan(5);
  });

  test('PW6 Проверка подгрузки данных при прокрутке таблиц', async ({
    page
  }) => {
    // Функция для подсчета строк в таблице
    async function getRowsCount(selector: string) {
      const rows = page.locator(`${selector} table .td-row`);
      return await rows.count();
    }

    // Функция для прокрутки таблицы
    async function scrollTable(selector: string) {
      const table = page.locator(selector);
      await table.evaluate(element => {
        element.scrollTop = element.scrollHeight;
      });
      await page.waitForTimeout(1000);
    }

    // Проверяем каждую таблицу
    const tables = [
      { name: 'Тип', selector: '.typeMaterial' },
      { name: 'Подтип', selector: '.subtypeMaterial' },
      { name: 'Материал', selector: '.material' }
    ];

    for (const table of tables) {
      console.log(`\nПроверка таблицы: ${table.name}`);
      await page.waitForTimeout(1000);
      // 1. Считаем начальное количество строк
      const initialCount = await getRowsCount(table.selector);
      console.log(`Начальное количество строк = ${initialCount}`);

      // 2. Прокручиваем таблицу вниз
      await scrollTable(table.selector);

      // 3. Считаем количество строк после прокрутки
      const afterScrollCount = await getRowsCount(table.selector);
      console.log(`Количество строк после прокрутки = ${afterScrollCount}`);

      // 4. Проверяем результат
      if (afterScrollCount > initialCount) {
        console.log('✅ Данные подгрузились');
        console.log('');
      } else {
        console.log(
          'ℹ️ Количество строк не изменилось. Возможно, это все доступные данные'
        );
      }

      // 5. Проверяем что данные вообще есть, `Таблица ${table.name} пуста`
      expect(initialCount).toBeGreaterThan(0);

      // 6. Мягкая проверка подгрузки
      if (initialCount > 35) {
        // Если изначально много данных, `В таблице ${table.name} должны были подгрузиться новые данные`
        expect(afterScrollCount).toBeGreaterThan(initialCount);
      } else {
        console.log(
          `ℹ️ Таблица ${table.name} содержит мало записей, пропускаем проверку подгрузки`
        );
        console.log('');
      }
    }
  });

  test('PW7 Проверка подгрузки и подсчет всех записей в таблицах', async ({
    page
  }) => {
    test.setTimeout(50000);

    // Функция для подсчета строк в таблице
    async function getRowsCount(selector: string) {
      const rows = page.locator(`${selector} table .td-row`);
      return await rows.count();
    }

    // Функция для прокрутки таблицы и подсчета всех записей
    async function scrollAndCountAll(selector: string, tableName: string) {
      const table = page.locator(selector);
      let previousCount = 0;
      let currentCount = await getRowsCount(selector);
      let scrollCount = 0;
      const maxScrolls = 25; // Защита от бесконечного цикла

      console.log(`Подсчет записей в таблице: ${tableName}`);
      console.log(`Начальное количество записей: ${currentCount}`);

      // Крутим пока появляются новые записи
      while (currentCount > previousCount && scrollCount < maxScrolls) {
        previousCount = currentCount;

        // Прокручиваем таблицу
        await table.evaluate(element => {
          element.scrollTop = element.scrollHeight;
        });

        // Ждем подгрузку
        await page.waitForTimeout(1000);

        // Считаем новое количество
        currentCount = await getRowsCount(selector);
        scrollCount++;

        console.log(
          `Прокрутка #${scrollCount}: найдено записей - ${currentCount}`
        );
      }

      return {
        totalCount: currentCount,
        scrollCount: scrollCount,
        hasMore: scrollCount >= maxScrolls
      };
    }

    // Проверяем каждую таблицу
    const tables = [
      { name: 'Тип', selector: '.typeMaterial' },
      { name: 'Подтип', selector: '.subtypeMaterial' },
      { name: 'Материал', selector: '.material' }
    ];

    const results = [];

    for (const table of tables) {
      const result = await scrollAndCountAll(table.selector, table.name);

      console.log(`Итоги для таблицы ${table.name}:`);
      console.log(`✅ Всего записей: ${result.totalCount}`);
      console.log(`ℹ️ Количество прокруток: ${result.scrollCount}`);

      if (result.hasMore) {
        console.log('⚠️ Возможно, есть еще записи');
      } else {
        console.log('✅ Все записи загружены');
      }

      results.push({
        name: table.name,
        count: result.totalCount
      });

      // Проверяем что данные вообще есть. Таблица ${table.name} пуста
      expect(result.totalCount).toBeGreaterThan(0);
    }

    // Выводим общую статистику
    console.log('📊 Итоговая статистика:');
    results.forEach(result => {
      console.log(`${result['name']}: ${result['count']} записей`);
    });
  });

  test('PW8!! Проверка переключения свитчера и обновления данных в таблицах', async ({
    page
  }) => {
    // TODO: Необходимо добавить проверку полученных статусов с трех запросов.
    // http://dev.npoamotiv.ru/api/material/pagination/type-material
    // http://dev.npoamotiv.ru/api/material/pagination/subtype-materials
    // http://dev.npoamotiv.ru/api/material/material/pagination
    // Статус 201 у всех

    // TODO2: Проверить что в таблицах данные соответствуют выбранному типу фильтрации. (instance_type)

    const switcherItems = [
      'Материалы для деталей',
      'Покупные детали',
      'Расходные материалы',
      'Все'
    ];
    await page.pause();

    const getFirstRowData = async (selector: string) => {
      const firstRow = await page.locator(`${selector} tbody tr`).first();
      return await firstRow.innerText();
    };

    const tables = [
      { selector: '.typeMaterial' },
      { selector: '.subtypeMaterial' },
      { selector: '.material' }
    ];

    for (const name of switcherItems) {
      await page.locator('.type-issue').getByText(name).click();
      expect((await resultPostTypeMaterial).status()).toBe(201);
      expect((await resultPostSubtypeMaterial).status()).toBe(201);
      expect((await resultPostMaterial).status()).toBe(201);

      const tableData = await Promise.all(
        tables.map(table => getFirstRowData(table.selector))
      );

      console.log(`Данные для свитчера "${name}":`);
      tableData.forEach((data, index) => {
        console.log(`Таблица ${index + 1}:`, data);
      });
    }
  });

  test.only('PW9!! Создания материала', async ({ page }) => {
    // TODO: Разобраться почему тест провалился и ошибка на 44 строке.
    const searchTypeMaterial = await page
      .locator('.type tbody')
      .filter({ hasText: 'Тип (Тип профиля заготовки)' })
      .getByPlaceholder('Поиск по ');
    const searchSubtypeMaterial = await page
      .locator('.subtypeMaterial tbody')
      .filter({ hasText: 'Подтип (Материал заготовки)' })
      .getByPlaceholder('Поиск по ');

    await page.getByRole('button', { name: 'Создать', exact: true }).click();

    await page.waitForURL('http://dev.npoamotiv.ru/material/add/create/0');

    expect(
      (
        await page.waitForResponse('/api/material/subtype-material/all')
      ).status()
    ).toBe(200);
    await page.pause();

    await page.locator('h3', { hasText: 'Создать материал' }).isVisible();
    const currentUrl = await page.url();
    expect(currentUrl).toBe('http://dev.npoamotiv.ru/material/add/create/0');

    await page
      .locator('textarea')
      .fill('На далекой планете, при свете костра...');
    await searchTypeMaterial.fill('Тестовый тип материала');
    await searchTypeMaterial.press('Enter');

    await searchSubtypeMaterial.fill('Тестовый подтип');
    await searchSubtypeMaterial.press('Enter');

    await page
      .getByRole('cell', { name: 'Тестовый тип материала' })
      .nth(1)
      .click();

    const [checkNameMaterial] = await Promise.all([
      page.waitForResponse(/\/api\/material\/typematerialid\/\d+/),
      page.getByRole('cell', { name: 'Тестовый подтип' }).nth(1).click()
    ]);
    expect(checkNameMaterial.status()).toBe(200);

    await page.getByRole('textbox').first().fill('Тестовый материал1');
    expect((await checkNameMaterial).status()).toBe(200);
    await page.getByLabel('Выделить').check();

    await page.getByRole('button', { name: 'Сохранить' }).click();

    const [createNewMaterial] = await Promise.all([
      page.waitForResponse('/api/material/material/'),
      page.getByRole('button', { name: 'Сохранить' }).click()
    ]);

    expect(createNewMaterial.status()).toBe(201);

    const successMessage = await page.locator('.success-message');
    await expect(successMessage).toBeVisible();
    await expect(successMessage).toHaveText('УспешноУспешно!');

    await page.waitForLoadState('domcontentloaded');
    await page.waitForURL('http://dev.npoamotiv.ru/basematerial');

    expect((await resultPostTypeMaterial).status()).toBe(201);
    expect((await resultPostSubtypeMaterial).status()).toBe(201);
    expect((await resultPostMaterial).status()).toBe(201);

    const currentUrlAfter = await page.url();
    expect(currentUrlAfter).toBe('http://dev.npoamotiv.ru/basematerial');
  });

  test('PW10!! Проверка поиска в таблицах', async ({ page }) => {
    await searchTypeMaterial.fill('Тестовый тип материала');
    await searchTypeMaterial.press('Enter');

    expect((await resultPostTypeMaterial).status()).toBe(201);

    await page
      .locator('.typeMaterial')
      .getByText('Тестовый тип материала')
      .nth(0)
      .click();

    expect((await resultPostSubtypeMaterial).status()).toBe(201);
    expect((await resultPostMaterial).status()).toBe(201);

    await page
      .locator('.subtypeMaterial')
      .getByText('Тестовый подтип материала')
      .nth(0)
      .click();

    await searchSubtypeMaterial.fill('Криокапсула');
    await searchSubtypeMaterial.press('Enter');

    expect((await resultPostSubtypeMaterial).status()).toBe(201);

    await page
      .locator('.subtypeMaterial')
      .getByText('Криокапсула')
      .nth(0)
      .click();

    expect((await resultPostMaterial).status()).toBe(201);

    await page.locator('.material').getByText('Жидкий азот').nth(0).click();

    await searchMaterial.fill('Жидкий азот');
    await searchMaterial.press('Enter');

    expect((await resultPostMaterial).status()).toBe(201);

    await page.locator('.material').getByText('Жидкий азот').nth(0).click();
  });

  test('PW11!! Провека работы поиска в таблицах', async ({ page }) => {
    await searchMaterial.fill('"Счастливый" подопечный');
    await searchMaterial.press('Enter');

    await page.waitForResponse(
      response =>
        response.url().includes('/api/material/material/pagination') &&
        response.status() === 201
    );

    await page
      .locator('.material')
      .getByText('"Счастливый" подопечный')
      .nth(0)
      .click();

    const [fetchMaterial, fetchMaterialInclude, fetchMaterialDocument] =
      await Promise.all([
        resultGetMaterial,
        resultGetMaterialInclude,
        optionalResponse(page, /api\/documents\/\d+\/false/, 5000)
      ]);

    expect(fetchMaterial.status()).toBe(200);
    expect(fetchMaterialInclude.status()).toBe(201);
    fetchMaterialDocument && expect(fetchMaterialDocument.status()).toBe(200);

    await page.waitForSelector('.btn-control');

    const editButton = page
      .locator('.btn-small')
      .getByText('Редактировать')
      .nth(0);

    await editButton.click();

    await expect(page).toHaveURL(
      /http:\/\/dev\.npoamotiv\.ru\/material\/add\/edit\/\d+/
    );
  });
});
