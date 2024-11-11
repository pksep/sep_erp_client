import { test, expect } from '@playwright/test';

test.describe('Base materials', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Пароль').fill('54321');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('list').getByText('База материалов').click();
    await expect(page).toHaveURL('/basematerial');
  });

  test('PW3 Проверка отображения элементов на странице', async ({ page }) => {
    // Ждем загрузку страницы
    await page.waitForLoadState('domcontentloaded');
    // Список элементов для проверки
    const elements = {
      // Заголовок
      title: page.getByRole('heading', { name: 'База материалов' }),
      // Фильтры
      filters: [
        page.getByText('Все', { exact: true }),
        page.getByText('Материалы для деталей'),
        page.getByText('Покупные детали'),
        page.getByText('Расходные материалы')
      ],
      // Колонки таблицы
      columns: [
        page.getByText('Тип (Тип профиля заготовки)'),
        page.getByText('Подтип (Материал заготовки)'),
        page.getByText('Наименование (Марка / типоразмер')
      ],
      // Кнопки
      buttons: [
        page.getByRole('button', { name: 'Создать', exact: true }),
        page.getByRole('button', { name: 'Создать копированием' }),
        page.getByRole('button', { name: 'Редактировать' }),
        page.getByRole('button', { name: 'В архив' })
      ]
    };
    // Проверяем каждый элемент
    for (const [category, items] of Object.entries(elements)) {
      console.log(`Проверка категории: ${category}`);

      if (Array.isArray(items)) {
        // Для массивов элементов
        for (const item of items) {
          await expect(item).toBeVisible({ timeout: 5000 });
        }
      } else {
        // Для одиночных элементов
        await expect(items).toBeVisible({ timeout: 5000 });
      }
    }
  });

  test('PW4 Проверка таблиц материалов', async ({ page }) => {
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
    await page.waitForLoadState('domcontentloaded');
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
    await page.waitForLoadState('domcontentloaded');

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

      // 5. Проверяем что данные вообще есть
      expect(initialCount).toBeGreaterThan(0, `Таблица ${table.name} пуста`);

      // 6. Мягкая проверка подгрузки
      if (initialCount > 35) {
        // Если изначально много данных
        expect(afterScrollCount).toBeGreaterThan(
          initialCount,
          `В таблице ${table.name} должны были подгрузиться новые данные`
        );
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
    await page.waitForLoadState('domcontentloaded');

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

      // Проверяем что данные вообще есть
      expect(result.totalCount).toBeGreaterThan(
        0,
        `Таблица ${table.name} пуста`
      );
    }

    // Выводим общую статистику
    console.log('📊 Итоговая статистика:');
    results.forEach(result => {
      console.log(`${result.name}: ${result.count} записей`);
    });
  });

  test('Провека что свитчера функционируют', async ({ page }) => {
    await page.waitForLoadState('domcontentloaded');

    // Элементы свитчера
    const switcherItems = [
      { name: 'Все', isDefault: true },
      { name: 'Материалы для деталей' },
      { name: 'Покупные детали' },
      { Name }
    ];

    await page.route('**/');
  });
});
