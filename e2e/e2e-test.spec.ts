import { test, expect } from '@playwright/test';
import exp from 'constants';
import { stat } from 'fs';
import { waitForDebugger } from 'inspector';

test.setTimeout(15000);

let resultPostShipments;
let searchPostProduct;
let selectinProduct;
let selectinOrder;

let shipmentsOrder;

const nameProduct = 'Изделие Т1 Тест';

test.describe
  .serial('Создание заказа - запуск в производство - отгрузка', async () => {
  test.beforeEach('Авторизация', async ({ page }) => {
    selectinProduct = page.getByPlaceholder(
      'Поиск по Артиклу Артиклу и Наименованию'
    );
    selectinOrder = page.getByPlaceholder(
      'Поиск по Номеру заказа, артиклу или наименованию'
    );

    await page.goto('/');
    expect((await page.waitForResponse('/api/users/data/true')).status()).toBe(
      200
    );

    await page.getByLabel('Пароль').fill('54321');
    await page.getByRole('button', { name: 'Войти' }).click();
    expect((await page.waitForResponse('/api/auth/login')).status()).toBe(201);
    expect((await page.waitForResponse('/api/issue')).status()).toBe(200);
    expect(
      (
        await page.waitForResponse('/api/operation/typeoperation/static/metall')
      ).status()
    ).toBe(200);

    await page.getByRole('list').getByText('Задачи на отгрузку').click();
    await page.waitForLoadState('domcontentloaded');
    resultPostShipments = page.waitForResponse('/api/shipments/pagination');
    await expect(page).toHaveURL('issueshipment');

    expect((await resultPostShipments).status()).toBe(201);

    await expect(page).toHaveURL('issueshipment');
  });

  test('Создание задачи на отгрузку', async ({ page }) => {
    await page.getByRole('heading', { name: 'Задачи на отгрузку' });

    await page.getByRole('button', { name: 'Создать заказ' }).click();

    let buyer = page.waitForResponse('/api/buyer/light/true');

    expect((await buyer).status()).toBe(200);

    await page.getByRole('button', { name: 'Выбрать' }).click();

    searchPostProduct = await page.waitForResponse('/api/product/pagination');
    // expect(
    //   (await page.waitForResponse('/api/product/pagination')).status()
    // ).toBe(201);
    expect((await searchPostProduct).status()).toBe(201);
    expect(
      (await page.waitForResponse('/api/product/operation')).status()
    ).toBe(200);

    await selectinProduct.fill(nameProduct);
    await selectinProduct.press('Enter');
    expect((await searchPostProduct).status()).toBe(201);

    await Promise.all([
      page.getByRole('cell', { name: nameProduct }).nth(1).click(),
      expect((await page.waitForResponse('api/product/one')).status()).toBe(201)
    ]);

    await page.getByRole('button', { name: 'Выбрать' }).nth(1).click();

    // expect(
    //   (await page.waitForResponse('/api/shipments/childrens')).status()
    // ).toBe(201);

    await page.getByText('Изделие Т1 Тест', { exact: true });

    // async function checkTableData(page) {
    //   const rows = await page.$$('table tbody tr');
    // //   const expectedData = [
    // //     ['1', 'СБ', '0Т1.СБ1', 'Сборка1Тест', '2'],
    // //     ['2', 'СБ', '0Т1.СБ2', 'Сборка2Тест', '1'],
    // //     ['3', 'Д', '0Т1.Д1', 'Деталь1Тест', '10'],
    // //     ['4', 'Д', '0Т1.Д2', 'Деталь2Тест', '10']
    // //   ];

    // //   for (let i = 0; i < Math.min(rows.length, expectedData.length); i++) {
    // //     const cells = await rows[i].$$('td');
    // //     for (
    // //       let j = 0;
    // //       j < Math.min(cells.length, expectedData[i].length);
    // //       j++
    // //     ) {
    // //       const cellText = await cells[j].innerText();
    // //       if (cellText !== expectedData[i][j]) {
    // //         console.error(
    // //           `Ошибка в записи ${i + 1}, колонке ${j + 1}: ожидалось "${expectedData[i][j]}", но получено "${cellText}"`
    // //         );
    // //       }
    // //     }
    // //   }
    // // }
    // await checkTableData(page);

    await page.getByRole('combobox').selectOption('5');
    const spinButton = page
      .locator('p')
      .filter({ hasText: 'Дата заказа:Выбрать изделие: Изделие Т1' })
      .getByRole('spinbutton');
    const valueQuantity = await spinButton.inputValue();

    expect(valueQuantity).toBe('1');

    await page.locator('textarea').fill('Безделье суть ересь.');

    await page.getByRole('button', { name: 'Сохранить Заказ' }).click();

    expect((await buyer).status()).toBe(200);
    shipmentsOrder = page.waitForResponse(/api\/shipments\/light\/\d+\/true/);
    expect((await shipmentsOrder).status()).toBe(200);
    expect(
      (await page.waitForResponse(/api\/product\/light\/\d+/)).status()
    ).toBe(200);
    expect(
      (await page.waitForResponse(/api\/shipments\/getinclude\/\d+/)).status()
    ).toBe(201);
  });

  // test('Изменение заказа', async ({ page }) => {
  //   await selectinOrder.fill(nameProduct);
  //   await selectinOrder.press('Enter');

  //   resultPostShipments = page.waitForResponse('/api/shipments/pagination');

  //   expect((await resultPostShipments).status()).toBe(201);

  //   await page.getByRole('cell', { name: nameProduct }).nth(1).click();

  //   await page.getByRole('button', { name: 'Изменить' }).click();

  //   let buyer = page.waitForResponse('/api/buyer/light/true');
  //   expect((await buyer).status()).toBe(200);
  //   shipmentsOrder = page.waitForResponse(/api\/shipments\/light\/\d+\/true/);
  //   expect((await shipmentsOrder).status()).toBe(200);
  //   expect(
  //     (await page.waitForResponse(/api\/product\/light\/\d+/)).status()
  //   ).toBe(200);
  //   expect(
  //     (await page.waitForResponse(/api\/shipments\/getinclude\/\d+/)).status()
  //   ).toBe(201);

  //   expect(page).toHaveURL(/addorder\/true\/false\/\d+/);

  //   await page.getByRole('combobox').selectOption('5');

  //   const spinButton = page
  //     .locator('p')
  //     .filter({ hasText: 'Дата заказа:Выбрать изделие: Изделие Т1' })
  //     .getByRole('spinbutton');
  //   await spinButton.fill('2');
  //   const valueQuantity = await spinButton.inputValue();
  //   await page.getByRole('button', { name: 'Применить изменения' }).click();

  //   expect(valueQuantity).toBe('2');
  // });

  test('Проверка дефицитов', async ({ page }) => {
    await page.getByRole('list').getByText('Склад').click();
    await page.getByText('Дефицит Продукции').click();

    await Promise.all([
      expect(
        (
          await page.waitForResponse(
            '/api/shipments/shipments-list/pagination/true'
          )
        ).status()
      ).toBe(201),
      expect(
        (await page.waitForResponse('/api/product/deficits')).status()
      ).toBe(201),
      expect(
        (
          await page.waitForResponse('/api/stock-order/pagination/false')
        ).status()
      ).toBe(201)
    ]);

    await page.getByPlaceholder('Поиск по Изделия').fill(nameProduct);
    await page.getByPlaceholder('Поиск по Изделия').press('Enter');

    await page.getByRole('cell', { name: nameProduct }).nth(1).click();
    await page.locator('.scroll-table tbody tr .td-row').nth(1).check();
    // const tableCheck = await page.locator('.scroll-table tbody tr .td-row').nth(1).check();
    // await tableCheck.check();

    await page
      .getByLabel('button', { name: 'Запустить в производство' })
      .click();

    expect(
      (await page.waitForResponse('/api/stock-order/count/')).status()
    ).toBe(200);

    await page.getByRole('spinbutton').fill('1');
    await page.getByRole('spinbutton').press('Enter');

    await page.getByLabel('button', { name: 'В Производство' }).click();

    expect((await page.waitForResponse('/api/stock-order/')).status()).s;
  });

  test('Проверка отображение изделия в производстве', async ({ page }) => {
    await page.getByRole('list').getByText('Склад').click();

    await page.getByLabel('Заказ склада на Сборку').click();

    expect(
      (
        await page.waitForResponse(
          '/api/shipments/shipments-list/pagination/true'
        )
      ).status()
    ).toBe(201);
    expect(
      (await page.waitForResponse('/api/stock-order/pagination/false')).status()
    ).toBe(201);
    expect(
      (await page.waitForResponse('/api/assemble/sclad/pagination')).status()
    ).toBe(201);

    await page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .fill(nameProduct);
    await page
      .getByPlaceholder('Поиск по Артиклу и Наименованию')
      .press('Enter');

    expect(
      (await page.waitForResponse('/api/assemble/sclad/pagination')).status()
    ).toBe(201);

    await page.getByRole('cell', { name: nameProduct }).nth(1).click();

    // const rows = await page.$$('.scroll-table table tbody .td-row');
    // const ordersCustomer = await rows.$('td:nth-child(6)');
    const ordersCustomer = await page.locator('td:nth-child(6)');
    const ordersDate = await page.locator('td:nth-child(7)').textContent();

    await page.locator('td:nth-child(8) .link_img').click();

    expect((await page.waitForResponse('/api/cbed/one')).status()).toBe(201);
    expect(await page.waitForResponse(/api\/cbed\/getinclude\/\d+/));

    const modal = page.locator('.content-modal-right-menu');
    await expect(modal).toBeVisible();

    const modalDate = await modal
      .locator('.block tbody tr:first-child td:nth-child(3)')
      .first()
      .textContent();

    const modalText = await modal.locator('text=Всего: ').textContent();
    const modalValue = parseInt(modalText?.match(/Всего:\s*(\d+)/)?.[1] || '0');

    expect(modalDate).toEqual(ordersDate);
    expect(modalValue).toEqual(ordersCustomer);
  });

  test.only('Изменени спецификации изделия', async ({ page }) => {
    await page.getByRole('list').getByText('База деталей').click();

    const responses = await Promise.allSettled([
      page.waitForResponse('/api/product/pagination'),
      page.waitForResponse('/api/product/operation'),
      page.waitForResponse('/api/cbed/pagination'),
      page.waitForResponse('/api/cbed/operation'),
      page.waitForResponse('/api/detal/pagination'),
      page.waitForResponse('/api/detal/operation/include')
    ]);

    responses.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        const status = result.value.status();
        switch (index) {
          case 0:
            expect(status).toBe(201);
            break;
          case 1:
            expect(status).toBe(200);
            break;
          case 2:
            expect(status).toBe(201);
            break;
          case 3:
            expect(status).toBe(200);
            break;
          case 4:
            expect(status).toBe(201);
            break;
          case 5:
            expect(status).toBe(200);
            break;
        }
      }
    });

    const tableProduct = await page
      .locator('.product')
      .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');

    await tableProduct.fill(nameProduct);
    await tableProduct.press('Enter');

    const productPaginationResponse = responses[0];
    expect(productPaginationResponse.value.status()).toBe(201);

    await page.getByRole('cell', { name: nameProduct }).nth(1).click();

    const responsesDescendant = await Promise.all([
      page.waitForResponse('/api/cbed/pagination'),
      page.waitForResponse('/api/detal/pagination')
    ]);

    expect((await responsesDescendant[0]).status()).toBe(201);
    expect((await responsesDescendant[1]).status()).toBe(201);

    // expect((await page.waitForResponse('/api/cbed/pagination')).status()).toBe(
    //   201
    // );
    // expect((await page.waitForResponse('/api/detal/pagination')).status()).toBe(
    //   201
    // );

    // const cbedPaginationResponse = responses[2];
    // expect(cbedPaginationResponse.value.status()).toBe(201);

    // const detalPaginationResponse = responses[4];
    // expect(detalPaginationResponse.value.status()).toBe(201);

    await page.getByRole('button', { name: 'Редактировать' }).nth(0).click();
    await page.waitForLoadState('domcontentloaded');
    expect(page).toHaveURL(
      /http:\/\/dev\.npoamotiv\.ru\/product\/edit\/false\/\d+/
    );

    const x = await page.locator('.tables_bf').textContent();
    console.log(x);

    // const table = document.querySelector('table');
    // const matrix = Array.from(table.rows).map(row =>
    //   Array.from(row.cells).map(cell => cell.textContent.trim())
    // );
    // console.log(matrix);
    await page.getByRole('cell', { name: 'Т1.СБ1' });
    await page.getByRole('cell', { name: 'Т1.СБ1' });

    const responsesEditor = await Promise.all([
      page.waitForResponse('/api/product/one'),
      page.waitForResponse('/api/users/data/true'),
      page.waitForResponse(/\/api\/product\/tech_by_id_product\/\d+/)
    ]);

    expect((await responsesEditor[0]).status()).toBe(201);
    expect((await responsesEditor[1]).status()).toBe(200);
    expect((await responsesEditor[1]).status()).toBe(200);

    expect(
      await page
        .locator('p')
        .filter({ hasText: 'Наименование:' })
        .getByRole('textbox')
        .inputValue()
    ).toEqual(nameProduct);

    await page.getByRole('combobox').nth(1).selectOption('3');

    const responsesAddDetal = await Promise.allSettled([
      page.waitForResponse('/api/product/pagination'),
      page.waitForResponse('/api/product/operation'),
      page.waitForResponse('/api/cbed/pagination'),
      page.waitForResponse('/api/cbed/operation'),
      page.waitForResponse('/api/detal/pagination'),
      page.waitForResponse('/api/detal/operation/include')
    ]);

    responsesAddDetal.forEach((result, index) => {
      if (result.status === 'fulfilled') {
        const status = result.value.status();
        switch (index) {
          case 0:
            expect(status).toBe(201);
            break;
          case 1:
            expect(status).toBe(200);
            break;
          case 2:
            expect(status).toBe(201);
            break;
          case 3:
            expect(status).toBe(200);
            break;
          case 4:
            expect(status).toBe(201);
            break;
          case 5:
            expect(status).toBe(200);
            break;
        }
      }
    });

    const nameDetal = 'Деталь6Тест';
    const searchDetal = await page
      .locator('.detal')
      .getByPlaceholder('Поиск по Артиклу Артиклу и Наименованию');
    await searchDetal.fill(nameDetal);
    await searchDetal.press('Enter');

    expect((await page.waitForResponse('/api/detal/pagination')).status()).toBe(
      201
    );

    await page.getByRole('cell', { name: nameDetal }).nth(1).click();

    expect((await page.waitForResponse('/api/detal/one')).status()).toBe(201);

    await page.getByRole('button', { name: 'Выбрать' }).click();

    await page.getByRole('button', { name: 'Добавить выбранное' }).click();
  });
});
