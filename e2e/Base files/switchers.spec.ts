import { test, expect } from '@playwright/test';

test.describe.serial('Base-files test', () => {
  async function waitForTableUpdate(page) {
    try {
      const response = await page.waitForResponse(
        response => {
          const url = response.url();
          const status = response.status();
          const isMatch =
            url.includes('/api/documents/') &&
            (status === 200 || status === 304);

          if (isMatch) {
            console.log(`✅ Получен ответ: ${status} ${url}`);
          }
          return isMatch;
        },
        { timeout: 10000 }
      );

      await page.waitForTimeout(1000);
      return response;
    } catch (error) {
      console.error('❌ Ошибка при ожидании ответа:', error);
      throw error;
    }
  }

  async function clickFilterAndWait(page, selector) {
    try {
      const responsePromise = waitForTableUpdate(page);
      await selector.click();
      const response = await responsePromise;
      expect([200, 304]).toContain(response.status());
      return response;
    } catch (error) {
      console.error(`❌ Ошибка при клике по фильтру: ${error}`);
      throw error;
    }
  }

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Пароль').fill('54321');
    await page.waitForTimeout(2000);
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('list').getByText('База файлов').click();
  });

  test('Проверка переключения фильтрации и получения данных', async ({
    page
  }) => {
    const filters = [
      { name: 'Архив', selector: page.getByText('Архив').nth(1) },
      { name: 'Без связи', selector: page.getByText('Без связи') },
      { name: 'Без типа', selector: page.getByText('Без типа') },
      { name: 'DXF', selector: page.getByText('DXF', { exact: true }) },
      {
        name: 'Медиа',
        selector: page.locator('span').filter({ hasText: 'Медиа (тип МД)' })
      },
      {
        name: 'КД',
        selector: page
          .locator('span')
          .filter({ hasText: 'Конструкторская документация (тип КД)' })
      },
      {
        name: 'Чертежи',
        selector: page.locator('span').filter({ hasText: 'Чертежи (тип ЧЖ)' })
      },
      {
        name: 'СД',
        selector: page
          .locator('span')
          .filter({ hasText: 'Сопутствующие документы (тип СД)' })
      },
      { name: 'Все', selector: page.getByText('Все', { exact: true }) },
      { name: 'Архив', selector: page.getByText('Архив').nth(1) }
    ];

    for (const filter of filters) {
      console.log(`🔍 Проверка фильтра: ${filter.name}`);

      await test.step(`Клик по фильтру "${filter.name}"`, async () => {
        await clickFilterAndWait(page, filter.selector);
        console.log(`✅ Фильтр "${filter.name}" проверен`);
      });
    }
  });
});
