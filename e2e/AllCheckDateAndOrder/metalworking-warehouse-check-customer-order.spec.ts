import { test, expect } from '@playwright/test';
import { TABLECHECKSTEP } from '../../tests/playwright/global-setup';

test.describe('Проверка заказов склада на сборку', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Пароль').fill('54321');
    await page.getByRole('button', { name: 'Войти' }).click();
    await page.waitForTimeout(2000);
    await page.getByRole('list').getByText('Склад').click();
    await page.getByText('Заказ склада на Металлообработку').click();
    await expect(page).toHaveURL('/metalloworkingsclad');
  });

  test('Сверка количества заказов покупателей', async ({ page }) => {
    test.setTimeout(200000);

    await page.waitForTimeout(2000);
    await page.waitForSelector('.scroll-table table tbody .td-row');

    const checkTableRows = async (lastCheckedIndex: number) => {
      const table = page.locator('.scroll-table table tbody .td-row');
      const rowCount = await table.count();
      let newRowsFound = false;

      console.log(
        `Проверка строк с индекса ${lastCheckedIndex}, всего строк: ${rowCount}`
      );

      for (
        let index = lastCheckedIndex;
        index < rowCount;
        index += TABLECHECKSTEP
      ) {
        await test.step(`Проверка строки ${index + 1} из ${rowCount}`, async () => {
          const currentRow = table.nth(index);

          const tableValue = await currentRow
            .locator('td:nth-child(8)')
            .textContent()
            .then(text => parseInt(text || '0'));

          await currentRow.locator('td:nth-child(7) .link_img').click();

          const modal = page.locator('.content-modal-right-menu');
          await expect(modal).toBeVisible();

          const modalText = await modal.locator('text=Всего: ').textContent();
          const modalValue = parseInt(
            modalText?.match(/Всего:\s*(\d+)/)?.[1] || '0'
          );

          console.log(
            `Строка ${index + 1}: Заказы покупателей в таблице = ${tableValue}, в модальном окне = ${modalValue}`
          );
          expect(
            modalValue,
            `Несоответствие значений в строке ${index + 1}`
          ).toEqual(tableValue);

          await page.mouse.dblclick(1, 1);
        });

        newRowsFound = true;
      }

      return { newRowsFound, lastCheckedIndex: rowCount };
    };

    const scrollAndCheck = async (lastCheckedIndex: number) => {
      const { newRowsFound, lastCheckedIndex: updatedIndex } =
        await checkTableRows(lastCheckedIndex);

      const tableScroll = page.locator('.scroll-table');
      await tableScroll.evaluate(element => {
        element.scrollTop = element.scrollHeight;
      });

      await page.waitForTimeout(2000);

      if (newRowsFound) {
        await scrollAndCheck(updatedIndex);
      } else {
        console.log('Проверка завершена: новых строк не найдено');
      }
    };

    await scrollAndCheck(0);
  });
});
