import {
  checkResponseStatus,
  checkMultipleResponses,
  extractDataFromTable,
  openingDescendantsOverlay,
  checkDeficits,
  checkDeficitsDetail,
  extractDataSpetification
} from './Data/functions';
import { expect, test } from '@playwright/test';

import {
  nameProductForOrder,
  placeholder,
  quantityProductOrder,
  dateShipment
} from './Data/constants';
import {
  descendants,
  descendantsCbed,
  descendantsDetail,
  descendantsOrder,
  descendantsProduct,
  cbedsTest,
  detailTest
} from './Data/array';
const ScladPage = require('../Pages/scladPage');
const ComplectizdPage = require('../Pages/complectizdPage');
const BasedetalsPage = require('../Pages/basedetalsPage');

test.setTimeout(15000);
test.use({ storageState: 'e2e/temp/.auth-state.json' });
test.describe.serial('Отгрузка задачи', () => {
  test('Сохраняем данные из созданного изделия и создаем задачу на отгрузку', async ({
    page
  }) => {
    await page.goto('/basedetals');

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);

    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page
      .locator('.product')
      .getByPlaceholder(placeholder)
      .fill(nameProductForOrder);
    await page.locator('.product').getByPlaceholder(placeholder).press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page.getByRole('cell', { name: nameProductForOrder }).nth(1).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/detal/pagination', expectedStatus: 201 }
    ]);

    await page.getByRole('button', { name: 'Редактировать' }).nth(0).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/one', expectedStatus: 201 },
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: /api\/product\/tech_by_id_product\/\d+/, expectedStatus: 200 }
    ]);

    const rows = page.locator('.tables_bf:nth-child(1) tbody tr');
    expect(await rows.count()).toBeGreaterThan(0);

    const { cbeds, detals, materialList, listPokDet } =
      await extractDataSpetification(rows);

    console.log('cbeds: ', cbeds);
    console.log('detals: ', detals);
    console.log('materialList: ', materialList);
    console.log('listPokDet: ', listPokDet);

    //  Открываем сборки с сохраняем потомков сборок

    await page
      .locator('.tables_bf tbody tr.td-row', { hasText: cbeds[0].name })
      .click();

    const modal = page.locator('.content-modal-right-menu');
    await checkMultipleResponses(page, [
      { url: '/api/cbed/one', expectedStatus: 201 },
      { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
    ]);
    await expect(modal).toBeVisible();

    const rowsModal = page.locator(
      '.right_info_block .tables_bf:nth-child(1) tbody tr.td-row'
    );

    await extractDataFromTable(rowsModal, descendantsCbed);

    console.log(descendantsCbed);

    await page.mouse.dblclick(1, 1);

    await page
      .locator('.tables_bf tbody tr.td-row', { hasText: descendants[1].name })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/one', expectedStatus: 201 },
      { url: /api\/cbed\/tech_by_id_cbed\/\d+/, expectedStatus: 200 }
    ]);
    await expect(modal).toBeVisible();

    await extractDataFromTable(rowsModal, descendantsDetail);

    console.log(descendantsDetail);

    await page.getByRole('button', { name: 'В базу' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/pagination', expectedStatus: 201 },
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/cbed/pagination', expectedStatus: 201 },
      { url: '/api/cbed/operation', expectedStatus: 200 },
      { url: '/api/detal/pagination', expectedStatus: 201 },
      { url: '/api/detal/operation/include', expectedStatus: 200 }
    ]);

    // Создание задачи на отгрузку
    await page.getByRole('list').getByText('Задачи на отгрузку').click();

    await checkResponseStatus(page, '/api/shipments/pagination', 201);

    await page.getByRole('button', { name: 'Создать заказ' }).click();

    await checkResponseStatus(page, '/api/buyer/light/true', 200);

    await page.getByRole('button', { name: 'Выбрать' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/product/operation', expectedStatus: 200 },
      { url: '/api/product/pagination', expectedStatus: 201 }
    ]);

    const searchProduct = page
      .locator('.product')
      .getByPlaceholder(placeholder);

    await searchProduct.fill(nameProductForOrder);
    await searchProduct.press('Enter');

    await checkResponseStatus(page, '/api/product/pagination', 201);

    await page.getByRole('cell', { name: nameProductForOrder }).nth(1).click();

    await checkResponseStatus(page, '/api/product/one', 201);

    await page.getByRole('button', { name: 'Выбрать' }).nth(1).click();

    await page.getByRole('combobox').selectOption('5');

    expect(await page.locator('input[type="number"]')).toHaveValue('1');

    // Если хотим создать задачу с большим количество

    // await page.locator('input[type="number"]').fill(quantityProductOrder);

    // expect(await page.locator('input[type="number"]')).toHaveValue(
    //   quantityProductOrder
    // );

    function dateCheck(inputValue: any) {
      const date = page.locator('.picter input').nth(inputValue);
      return date;
    }

    await dateCheck(1).fill(dateShipment);

    expect(await dateCheck(1).inputValue()).toBe(dateShipment);

    // await page.getByRole('button', { name: 'Применить изменения' }).click();

    await page.getByRole('button', { name: 'Сохранить заказ' }).click();

    await checkMultipleResponses(page, [
      { url: '/api/users/data/true', expectedStatus: 200 },
      { url: '/api/buyer/light/true', expectedStatus: 200 },
      { url: /api\/shipments\/light\/\d+\/true/, expectedStatus: 200 },
      { url: /api\/product\/light\/\d+/, expectedStatus: 200 },
      { url: /api\/shipments\/getinclude\/\d+\//, expectedStatus: 201 }
    ]);

    await extractDataFromTable(rows, descendantsProduct);

    // for (let i = 0; i < descendants.length; i++) {
    //   const initialQuantity = Number(descendants[i].quantity);
    //   const expectedQuantity = initialQuantity * Number(quantityProductOrder);

    //   const updatedQuantity = Number(descendantsProduct[i].quantity);

    //   expect(updatedQuantity).toBe(expectedQuantity);
    //   console.log(
    //     `Значение в первом массиве ${expectedQuantity} совпадает со значнение после изменения ${updatedQuantity}`
    //   );
    // }

    // Проверка дефицитов и запуск в производство Родителя

    await page.goto('/sclad');
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Продукции' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/product/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);
    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    await page.getByPlaceholder('Поиск по Изделия').fill(nameProductForOrder);
    await page.getByPlaceholder('Поиск по Изделия').press('Enter');

    await checkResponseStatus(page, '/api/product/deficits', 201);

    await page.waitForSelector('.scroll-table tbody .td-row', {
      state: 'visible'
    });

    const dateDeficit = await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(6)')
      .textContent();

    expect(dateDeficit).toBe(dateShipment);

    console.log(
      `Дата плановой отгрузки со страницы дефицитов ${dateDeficit} совпадает с датой задачи на отгрузку ${dateShipment}`
    );

    await page
      .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
      .click();

    await page
      .getByRole('button', { name: 'Запустить в производство' })
      .click();

    await checkResponseStatus(page, '/api/stock-order/count/', 200);

    const modalWindow = page.locator('.content-modal-right-menu');

    await modalWindow.isVisible();

    const modalWindowNameProduct = await page
      .locator(
        '.content-modal-right-menu table tbody tr:first-child td:nth-child(3)'
      )
      .first();

    const modalNameComparison = await modalWindowNameProduct.textContent();

    expect(modalNameComparison).toBe(nameProductForOrder);
    console.log(
      `Название запускаемой сущности в производство ${modalNameComparison} совпадает с именем сущности созданной в задаче на отгрузку ${nameProductForOrder}`
    );

    const quantityLaunchProduct = await page
      .locator('.content-modal-right-menu')
      .getByRole('spinbutton')
      .textContent();

    console.log(quantityLaunchProduct);

    await modalWindow.getByRole('button', { name: ' В производство ' }).click();

    await checkResponseStatus(page, '/api/stock-order/', 201);

    // Запуск в производство Потомков Сборок

    await page.getByRole('list').getByText('Склад').click();
    await checkResponseStatus(page, '/api/roles/one/1', 200);
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Сборочных Единиц' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/cbed/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    for (let i = 0; i < 2; i++) {
      await checkDeficits(page, i, descendantsProduct);

      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
        .click();

      await page
        .getByRole('button', { name: 'Запустить в производство' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/count/', 200);

      const modalWindow = page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      const quantityLaunchCbed = await page
        .locator('.content-modal-right-menu')
        .getByRole('spinbutton')
        .textContent();
      console.log(quantityLaunchCbed);

      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/', 201);
    }

    // Запуск в производство Деталей

    await page.getByRole('list').getByText('Склад').click();

    await checkResponseStatus(page, '/api/roles/one/1', 200);
    await page.waitForSelector('.type-operation', { state: 'visible' });

    await page
      .locator('.type-operation', { hasText: 'Дефицит Деталей' })
      .click();

    await checkMultipleResponses(page, [
      { url: '/api/roles/one/1', expectedStatus: 200 },
      { url: '/api/detal/deficits', expectedStatus: 201 },
      {
        url: '/api/shipments/shipments-list/pagination/true',
        expectedStatus: 201
      },
      { url: '/api/stock-order/pagination/false', expectedStatus: 201 }
    ]);

    for (let i = 2; i < 4; i++) {
      await checkDeficitsDetail(page, i, descendantsProduct);

      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
        .click();

      await page
        .getByRole('button', { name: 'Запустить в производство' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/count/', 200);

      const modalWindow = page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      // await page
      //   .locator('.content-modal-right-menu')
      //   .getByRole('spinbutton')
      //   .fill(numberLaunchedProduction);

      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/', 201);
    }

    for (let i = 0; i < 2; i++) {
      await checkDeficitsDetail(page, i, descendantsCbed);

      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
        .click();

      await page
        .getByRole('button', { name: 'Запустить в производство' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/count/', 200);

      const modalWindow = page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      // await page
      //   .locator('.content-modal-right-menu')
      //   .getByRole('spinbutton')
      //   .fill(numberLaunchedProduction);

      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/', 201);
    }

    for (let i = 0; i < 2; i++) {
      await checkDeficitsDetail(page, i, descendantsDetail);

      await page
        .locator('.scroll-table table tbody .td-row > td:nth-child(2)')
        .click();

      await page
        .getByRole('button', { name: 'Запустить в производство' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/count/', 200);

      const modalWindow = page.locator('.content-modal-right-menu');

      await modalWindow.isVisible();

      // await page
      //   .locator('.content-modal-right-menu')
      //   .getByRole('spinbutton')
      //   .fill(numberLaunchedProduction);

      await modalWindow
        .getByRole('button', { name: ' В производство ' })
        .click();

      await checkResponseStatus(page, '/api/stock-order/', 201);
    }
  });

  test.only('Проставление отметок и оприходование', async ({ page }) => {
    const basedetals = new BasedetalsPage(page);
    const scladPage = new ScladPage(page);
    const complectizdPage = new ComplectizdPage(page);
    const namePTest = 'WH4000';

    await basedetals.open();
    await basedetals.searchProductAndChoice(namePTest);
    await basedetals.clickButtonEditProduct();
    await basedetals.preservingDescendants(cbedsTest, detailTest);

    await scladPage.open();

    await scladPage.openComplectizdClick();

    await complectizdPage.searchTable(namePTest);

    await complectizdPage.dbclickName(namePTest);

    // await complectizdPage.openingAssemblyDescendant();
    console.log(cbedsTest[0]);
    console.log(cbedsTest[0]?.name);
    await openingDescendantsOverlay(page, 0, cbedsTest);
  });
});
