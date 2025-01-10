import { test } from '@playwright/test';

import {
  nameProductFromBase,
  nameProductChange
} from './Data/product-from-the-base.js';
import {
  quantityProductOrder,
  changeQuantityProductOrder,
  dateOrder,
  dateShipment,
  changeDateShipment
} from './Data/order-details.js';
import {
  cbedsFromBase,
  detailFromBase,
  cbedsFromOrder,
  detailFromOrder,
  cbedsFromOrderAfterChange,
  detailFromOrderAfterChange,
  cbedsAfterChangeProduct,
  detailAfterChangeProduct
} from './Data/array.js';

let orderNumber;

test.use({ storageState: 'e2e/temp/.auth-state.json' });
const ScladPage = require('../Pages/sclad-page.js');
const BasedetalsPage = require('../Pages/basedetals-page');
const LoadingtaskPage = require('../Pages/loadingtask-page.js');
const DeficitizdPage = require('../Pages/deficitizd-page.js');
const DeficitcbedPage = require('../Pages/deficitcbed-page.js');
const WarehouseOrderForAssembly = require('../Pages/warehouse-order-for-assembly-page.js');
test.setTimeout(40000);

test.describe.serial('Запуск в производство и проверка дефицитов', async () => {
  test('Сохраняем данные из созданного изделия', async ({ page }) => {
    const basedetals = new BasedetalsPage(page);
    await basedetals.open();
    await basedetals.searchProductAndChoice(nameProductFromBase);
    await basedetals.clickButtonEditProduct();
    await basedetals.preservingDescendants(cbedsFromBase, detailFromBase);
    await basedetals.clickButtonReturnBase();
  });

  test('Создание задачи на отгрузку', async ({ page }) => {
    const loadingtaskPage = new LoadingtaskPage(page);
    await loadingtaskPage.open();
    await loadingtaskPage.clickButtonCreate();
    await loadingtaskPage.choiceOrderProduct(nameProductFromBase);
    await loadingtaskPage.choiceBuyer('5');
    await loadingtaskPage.changeDateInOrder(dateOrder, dateShipment);
    await loadingtaskPage.clickButtonSaveOrder();
    await loadingtaskPage.saveNumberOrder();

    // for (let i = 0; i < equipmentOrder.length; i++) {
    //   const initialQuantity = Number(equipmentOrder[i].quantity);
    //   const expectedQuantity = initialQuantity * Number(quantityProductOrder);

    //   const updatedQuantity = Number(equipmentOrderChangeQuantity[i].quantity);

    //   // Проверка, что обновленное значение равно ожидаемому
    //   expect(updatedQuantity).toBe(expectedQuantity);
    //   console.log(
    //     `Значение в первом массиве ${expectedQuantity} совпадает со значнение после изменения ${updatedQuantity}`
    //   );
    // }
  });

  test('Проверка дефицитов изделия и запуск в производство', async ({
    page
  }) => {
    const scladPage = new ScladPage(page);
    const deficitizdPage = new DeficitizdPage(page);

    await scladPage.open();
    await scladPage.openDeficitizdPage();
    await deficitizdPage.searchProduct(nameProductFromBase);
    await deficitizdPage.checkOrderDate(dateShipment);
    await deficitizdPage.launchIntoProduction(quantityProductOrder);
  });

  test('Проверка потомков в дефицитах и даты плановой отгрузки', async ({
    page
  }) => {
    const scladPage = new ScladPage(page);
    const deficitcbedPage = new DeficitcbedPage(page);

    await scladPage.open();
    await scladPage.openDeficitCbedPage();
    await deficitcbedPage.launchIntoCbeds(cbedsFromBase);
  });

  test('Изменение созданной задачи на отгрузку №1', async ({ page }) => {
    const loadingtaskPage = new LoadingtaskPage(page);
    await loadingtaskPage.open();
    await loadingtaskPage.choiceProduct(nameProductFromBase);
    await loadingtaskPage.clickButtonEdit();
    await loadingtaskPage.changeDateInOrder(dateShipment, changeDateShipment);

    await loadingtaskPage.changeQuantityOrder(changeQuantityProductOrder);
    await loadingtaskPage.clickButtonSaveOrder();
    await loadingtaskPage.preservingDescendants(
      cbedsFromOrderAfterChange,
      detailFromOrderAfterChange
    );
    await loadingtaskPage.checkingCbedsDescendantsAfterChanges(
      cbedsFromOrder,
      cbedsFromOrderAfterChange,
      changeQuantityProductOrder
    );

    await loadingtaskPage.checkingCbedsDescendantsAfterChanges(
      detailFromOrder,
      detailFromOrderAfterChange,
      changeQuantityProductOrder
    );
  });

  test('Проверка дефицитов Изд и Сб после изменения даты и количества', async ({
    page
  }) => {
    const scladPage = new ScladPage(page);
    const deficitizdPage = new DeficitizdPage(page);
    const deficitcbedPage = new DeficitcbedPage(page);

    await scladPage.open();
    await scladPage.openDeficitizdPage();
    await deficitizdPage.searchProduct(nameProductFromBase);
    await deficitizdPage.checkOrderDate(changeDateShipment);
    await scladPage.open();
    await scladPage.openDeficitCbedPage();
    await deficitcbedPage.checkDateShipment(cbedsFromOrder);
  });

  test('Изменение созданной задачи на отгрузку №2', async ({ page }) => {
    const loadingtaskPage = new LoadingtaskPage(page);
    await loadingtaskPage.open();
    await loadingtaskPage.choiceProduct(nameProductFromBase);
    await loadingtaskPage.clickButtonEdit();
    await loadingtaskPage.changeDateInOrder(dateShipment, dateShipment);
    await loadingtaskPage.changeQuantityOrder(quantityProductOrder);
    await loadingtaskPage.clickButtonSaveOrder();

    const scladPage = new ScladPage(page);
    const deficitizdPage = new DeficitizdPage(page);
    const deficitcbedPage = new DeficitcbedPage(page);

    await scladPage.open();
    await scladPage.openDeficitizdPage();
    await deficitizdPage.searchProduct(nameProductFromBase);
    await deficitizdPage.checkOrderDate(dateShipment);
    await scladPage.open();
    await scladPage.openDeficitCbedPage();
    await deficitcbedPage.checkDateShipment(cbedsFromOrder);
  });

  test('Удаление задачи склада на производство родителя', async ({ page }) => {
    const scladPage = new ScladPage(page);
    await scladPage.open();
    await scladPage.openWarhouseOrderForAssembly();

    const warehouseOrderForAssembly = new WarehouseOrderForAssembly(page);
    await warehouseOrderForAssembly.searchProduct(nameProductFromBase);
    await warehouseOrderForAssembly.checkDate(dateShipment);
    await warehouseOrderForAssembly.removeOrderSclad();
  });

  test('Проверка дефицитов и запуск в производство Родителя, проверка дефицитов потомков СБ №3', async ({
    page
  }) => {
    const scladPage = new ScladPage(page);
    const deficitizdPage = new DeficitizdPage(page);
    const deficitcbedPage = new DeficitcbedPage(page);

    await scladPage.open();
    await scladPage.openDeficitizdPage();
    await deficitizdPage.searchProduct(nameProductFromBase);
    await deficitizdPage.checkOrderDate(dateShipment);
    await deficitizdPage.launchIntoProduction(quantityProductOrder);

    await scladPage.open();
    await scladPage.openDeficitCbedPage();
    await deficitcbedPage.checkDateShipment(cbedsFromOrder);
  });

  test('Изменение изделия в задаче склада', async ({ page }) => {
    const loadingtaskPage = new LoadingtaskPage(page);
    await loadingtaskPage.open();
    await loadingtaskPage.choiceProduct(nameProductFromBase);
    await loadingtaskPage.clickButtonEdit();
    await loadingtaskPage.changeProduct(nameProductChange);
    await loadingtaskPage.preservingDescendants(
      cbedsAfterChangeProduct,
      detailAfterChangeProduct
    );
    await loadingtaskPage.clickButtonSaveOrder();

    // Запуск в производство изделия Зергов -----

    const scladPage = new ScladPage(page);
    await scladPage.open();
    await scladPage.openDeficitizdPage();

    const deficitizdPage = new DeficitizdPage(page);
    await deficitizdPage.searchProduct(nameProductChange);
    await deficitizdPage.checkOrderDate(dateShipment);
    await deficitizdPage.launchIntoProduction(quantityProductOrder);

    const deficitcbedPage = new DeficitcbedPage(page);
    await scladPage.open();
    await scladPage.openDeficitCbedPage();
    await deficitcbedPage.launchIntoCbeds(cbedsAfterChangeProduct);
    await deficitcbedPage.checkDateShipment(cbedsAfterChangeProduct);
  });
});
