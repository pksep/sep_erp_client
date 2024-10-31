import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.goto('/'); // Переход на страницу логина
  await page.getByLabel('Пароль').fill('54321');
  await page.waitForTimeout(2000);
  await page.getByRole('button', { name: 'Войти' }).click();
  await page.waitForTimeout(2000);
  await page.getByRole('list').getByText('Производство').click();
  await page
    .locator('div')
    .filter({ hasText: /^Металлообработка$/ })
    .click();
  await expect(page).toHaveURL('/metalloworking');
});

test('Комплектация Сборок: Проверяем даты отгрузки сравниваем количество заказанных скадом', async ({
  page
}: {
  page: any;
}) => {
  await page.waitForTimeout(2000);

  const checkTableRows = async (lastCheckedIndex: number) => {
    const rows = await page.$$('.scroll-table table tbody .td-row');
    let newRowsFound = false;

    for (let index = lastCheckedIndex; index < rows.length; index++) {
      const step = 10;
      const conditions = !index || !((index + 1) % step);
      if (!conditions) continue;

      const tdDateElement = await rows[index].$('td:nth-child(6)');
      const tdDate = await tdDateElement.textContent();

      const numberOrdersElement = await rows[index].$('td:nth-child(5)'); // Получаем элемент
      const numberOrdersText = await numberOrdersElement.textContent(); // Получаем текст ячейки
      const numberOrders = parseInt(numberOrdersText);

      const linkImgElement = await rows[index].$('td:nth-child(7) .link_img');

      if (tdDate === '-') {
        await linkImgElement.click();
        const modal = await page.locator('.content-modal-right-menu');
        await modal.locator('.block tbody').first();
        await page.getByText('Заказов нет').click();

        console.log(
          `Запись ${index + 1}: Дата плановой отгрузки: Заказов покупателей нет ${tdDate}`
        );

        const text = await modal
          .locator('text=Осталось сделать: ')
          .textContent();

        const match = text.match(/Осталось сделать:\s*(\d+)/);

        if (!match) throw new Error('Число не найдено в строке');

        const actualValue = parseInt(match[1], 10);

        console.log(
          `Запись ${index + 1}: Количество заказов: ${numberOrders}, в модальном окне ${actualValue}`
        );

        expect(actualValue).toEqual(numberOrders);
        await page.mouse.dblclick(1, 1);
      } else {
        await linkImgElement.click();

        const modal = await page.locator('.content-modal-right-menu');
        await expect(modal).toBeVisible();

        const modalDate = await modal
          .locator('.block tbody tr:first-child td:nth-child(3)')
          .first()
          .textContent();

        console.log(
          `Запись ${index + 1}: Дата плановой отгрузки: ${tdDate} совпадает со значением из модального окна ${modalDate}`
        );

        expect(modalDate).toEqual(tdDate);

        const text = await modal
          .locator('text=Осталось сделать: ')
          .textContent();
        const match = text.match(/Осталось сделать:\s*(\d+)/);
        if (!match) throw new Error('Число не найдено в строке');

        const actualValue = parseInt(match[1]);
        console.log(
          `Запись ${index + 1}: Количество заказов: ${numberOrders}, в модальном окне ${actualValue}`
        );
        expect(actualValue).toEqual(numberOrders);

        await page.mouse.dblclick(1, 1);
      }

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
