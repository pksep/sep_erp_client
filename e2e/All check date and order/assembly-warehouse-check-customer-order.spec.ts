import { test, expect } from '@playwright/test';
import { TABLECHECKSTEP } from '../../tests/playwright/global-setup';

test.describe('Проверка заказов склада на сборку', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Пароль').fill('54321');
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('list').getByText('Склад').click();
    await page.getByText('Заказ склада на Сборку').click();
    await expect(page).toHaveURL('/assemblysclad');
  });

  test('Сверка количества заказов покупателей', async ({ page }) => {
    test.setTimeout(180000);
    await page.waitForTimeout(2000);
    await page.waitForSelector('.table-scroll table tbody .td-row');

    const table = page.locator('.table-scroll table tbody .td-row');
    await table.first().waitFor();
    const rowCount = await table.count();

    console.log(`Шаг проверки: ${TABLECHECKSTEP}`);
    console.log(`Найдено строк в таблице: ${rowCount}`);
    expect(rowCount).toBeGreaterThan(0, 'Таблица пуста');

    for (let index = 0; index < rowCount; index += TABLECHECKSTEP) {
      await test.step(`Проверка строки ${index + 1} из ${rowCount}`, async () => {
        const currentRow = table.nth(index);

        const tableValue = await currentRow
          .locator('td:nth-child(9)')
          .textContent()
          .then(text => parseInt(text || '0'));

        await currentRow.locator('td:nth-child(8) .link_img').click();

        const modal = page.locator('.content-modal-right-menu');
        await expect(modal).toBeVisible();

        const modalText = await modal.locator('text=Всего: ').textContent();
        const modalValue = parseInt(
          modalText?.match(/Всего:\s*(\d+)/)?.[1] || '0'
        );

        console.log(
          `Строка ${index + 1}: Количество заказов в таблице = ${tableValue}, Заказы покупателей в модальном окне=${modalValue}`
        );
        expect(
          modalValue,
          `Несоответствие значений в строке ${index + 1}`
        ).toEqual(tableValue);

        await page.mouse.dblclick(1, 1);
      });
    }
  });
});
