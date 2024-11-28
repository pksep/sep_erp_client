import { test, expect } from '@playwright/test';

test.setTimeout(1200000);

test.beforeEach(async ({ page }) => {
  await page.goto('/'); // Переход на страницу логина
  await page.getByLabel('Пароль').fill('54321');
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Войти' }).click();
  await page.waitForTimeout(2000);
  await page.getByRole('list').getByText('Склад').click();
  await page.getByText('Дефицит Деталей').click();
  await expect(page).toHaveURL('/deficitdetal');
});

test.only('Проверка дефицита изделий', async ({ page }) => {
  await page.waitForTimeout(2000);

  const checkTableRows = async () => {
    let lastCheckedIndex = 0;
    let newRowsFound = true;

    while (newRowsFound) {
      const rows = await page.$$('#defdet_table tbody .td-row');
      newRowsFound = false; // Сбрасываем флаг

      console.log(`Всего строк для проверки: ${rows.length}`); // Логируем общее количество строк

      for (let index = lastCheckedIndex; index < rows.length; index++) {
        const row = rows[index];

        // Прокручиваем строку в видимую область
        await row.scrollIntoViewIfNeeded();

        const tdDateElement = await row.$('td:nth-child(5)'); // Проверяем 5-ю ячейку
        const tdDate = await tdDateElement.textContent(); // Получаем дату из 5-й ячейки

        const linkImgElement = await row.$('td:nth-child(6) .link_img');

        // Проверяем, если дата равна '-'
        if (tdDate === '-') {
          // Кликаем на иконку в 6-й ячейке
          const modal = await page.locator('.content-modal-right-menu');
          await expect(modal).toBeVisible();

          // Проверяем, содержится ли фраза "Заказов нет" в модальном окне
          const noOrdersText = await modal
            .locator('text=Заказов нет')
            .isVisible();
          if (noOrdersText) {
            console.log(
              `Запись ${index + 1}: В модальном окне фраза "Заказов нет" присутствует.`
            );
            continue; // Переходим к следующей строке
          } else {
            const modal = await page.locator('.content-modal-right-menu');
            await expect(modal).toBeVisible();
            // Получаем дату из 3-й ячейки первой таблицы в модальном окне
            const modalDateElement = await modal
              .locator('.block tbody tr:first-child td:nth-child(3)')
              .first();
            const modalDate = await modalDateElement.textContent();

            // // Проверяем, что обе даты не пустые
            // if (tdDate && modalDate) {
            //   console.log(
            //     `Сравнение дат ${index + 1}: Дата из 5-й ячейки: ${tdDate}, Дата из модального окна: ${modalDate}`
            //   );

            //   expect(modalDate).toEqual(tdDate);
            //   await page.mouse.dblclick(1, 1); // Сравниваем даты
            // } else {
            //   console.log(
            //     `Запись ${index + 1}: Одна из дат пустая: tdDate = ${tdDate}, modalDate = ${modalDate}`
            //   );
            // }
          }
        } else {
          await Promise.all([
            linkImgElement.click(), // Кликаем на иконку в 6-й ячейке
            expect(
              (await page.waitForResponse('/api/detal/one')).status()
            ).toBe(201),
            expect(
              (
                await page.waitForResponse(/api\/detal\/getinclude\/\d+/)
              ).status()
            ).toBe(201)
          ]);
          const modal = await page.locator('.content-modal-right-menu');
          await expect(modal).toBeVisible();

          // Получаем дату из 3-й ячейки первой таблицы в модальном окне
          const modalDateElement = await modal
            .locator('.block tbody tr:first-child td:nth-child(3)')
            .first();
          const modalDate = await modalDateElement.textContent();

          // Проверяем, что обе даты не пустые
          if (tdDate && modalDate) {
            console.log(
              `Сравнение дат ${index + 1}: Дата из 5-й ячейки: ${tdDate}, Дата из модального окна: ${modalDate}`
            );

            expect(modalDate).toEqual(tdDate);
            await page.mouse.dblclick(1, 1); // Сравниваем даты
          } else {
            console.log(
              `Запись ${index + 1}: Одна из дат пустая: tdDate = ${tdDate}, modalDate = ${modalDate}`
            );
          }
        }

        newRowsFound = true; // Обнаружены новые строки
      }

      lastCheckedIndex = rows.length; // Обновляем индекс для следующей итерации
    }
  };

  await checkTableRows(); // Запускаем проверку всех строк
});
