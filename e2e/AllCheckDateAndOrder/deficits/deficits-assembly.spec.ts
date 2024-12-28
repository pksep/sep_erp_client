import { test, expect } from '@playwright/test';

test.setTimeout(300000);

test.beforeEach(async ({ page }) => {
  await page.goto('/'); // Переход на страницу логина
  await page.getByLabel('Пароль').fill('54321');
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Войти' }).click();
  await page.waitForTimeout(2000);
  await page.getByRole('list').getByText('Склад').click();
  await page.getByText('Дефицит Сборочных Единиц').click();
  await expect(page).toHaveURL('/deficitcbed');
});

test.only('Проверка дефицита изделий', async ({ page }) => {
  await page.waitForTimeout(2000);

  const checkTableRows = async (lastCheckedIndex: number) => {
    const rows = await page.$$('.scroll-table table tbody .td-row');
    let newRowsFound = false;

    for (let index = lastCheckedIndex; index < rows.length; index++) {
      const tdDateElement = await rows[index].$('td:nth-child(6)');
      const tdDate = await tdDateElement.textContent(); // Получаем дату из 6-й ячейки

      const linkImgElement = await rows[index].$('td:nth-child(7) .link_img');

      await linkImgElement.click(); // Кликаем на иконку в 7-й ячейке
      const modal = await page.locator('.content-modal-right-menu');
      await expect(modal).toBeVisible();

      // Получаем дату из 3-й ячейки первой таблицы в модальном окне
      const modalDateElement = await modal
        .locator('.block tbody tr:first-child td:nth-child(3)')
        .first();
      const modalDate = await modalDateElement.textContent();

      // Проверяем, что обе даты не пустые
      if (tdDate && modalDate) {
        // Выводим результат сравнения
        console.log(
          `Сравнение дат ${index + 1}: Дата из 6-й ячейки: ${tdDate}, Дата из модального окна: ${modalDate}`
        );

        expect(modalDate).toEqual(tdDate); // Сравниваем даты
      } else {
        console.log(
          `Запись ${index + 1}: Одна из дат пустая: tdDate = ${tdDate}, modalDate = ${modalDate}`
        );
      }

      await page.mouse.dblclick(1, 1); // Двойной клик, если это необходимо

      newRowsFound = true; // Обнаружены новые строки
    }

    return { newRowsFound, lastCheckedIndex: rows.length }; // Возвращаем флаг и индекс
  };

  const scrollAndCheck = async (lastCheckedIndex: number) => {
    const { newRowsFound, lastCheckedIndex: updatedIndex } =
      await checkTableRows(lastCheckedIndex);

    // Прокручиваем таблицу вниз
    const tableScroll = await page.locator('.scroll-table');
    await tableScroll.evaluate(element => {
      element.scrollTop = element.scrollHeight; // Прокрутка до конца таблицы
    });

    await page.waitForTimeout(2000); // Ждем, чтобы контент успел загрузиться

    if (newRowsFound) {
      await scrollAndCheck(updatedIndex); // Продолжаем, если новые строки найдены
    } else {
      console.log(
        'Тест завершился успешно: больше нет новых строк для проверки.'
      );
    }
  };

  await scrollAndCheck(0); // Запускаем проверку с начального индекса
});
