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
  dateShipment,
  dateOrder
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
const ScladPage = require('../Pages/sclad-page');
const ComplectizdPage = require('../Pages/complectizd-page');
const BasedetalsPage = require('../Pages/basedetals-page');
const LoadingtaskPage = require('../Pages/loadingtask-page.js');
const DeficitizdPage = require('../Pages/deficitizd-page.js');
const DeficitcbedPage = require('../Pages/deficitcbed-page.js');
const DeficitdetailPage = require('../Pages/deficitdetail-page.js');
const WarehouseOrderForAssembly = require('../Pages/warehouse-order-for-assembly-Page');
const WarehouseOrderForParts = require('../Pages/warehouse-order-for-parts-page');
const ComplectcbedPage = require('../Pages/complectcbed-page');

test.setTimeout(15000);
test.use({ storageState: 'e2e/temp/.auth-state.json' });
test.describe.serial('Отгрузка задачи', () => {
  test('Сохраняем данные из созданного изделия и создаем задачу на отгрузку', async ({
    page
  }) => {
    // Сохраняем из базы потомков изделия
    const basedetals = new BasedetalsPage(page);
    await basedetals.open();
    await basedetals.searchProductAndChoice(nameProductForOrder);
    await basedetals.clickButtonEditProduct();
    await basedetals.preservingDescendants(descendantsCbed, descendantsDetail);
    await basedetals.clickButtonReturnBase();

    // Создание задачи на отгрузку
    const loadingtaskPage = new LoadingtaskPage(page);
    await loadingtaskPage.open();
    await loadingtaskPage.clickButtonCreate();
    await loadingtaskPage.choiceOrderProduct(nameProductForOrder);
    await loadingtaskPage.choiceBuyer('5');
    await loadingtaskPage.changeDateInOrder(dateOrder, dateShipment);
    await loadingtaskPage.clickButtonSaveOrder();
    await loadingtaskPage.saveNumberOrder();

    // Запуск в производство Изделия и проверка даты
    const scladPage = new ScladPage(page);
    const deficitizdPage = new DeficitizdPage(page);
    await scladPage.open();
    await scladPage.openDeficitizdPage();
    await deficitizdPage.searchProduct(nameProductForOrder);
    await deficitizdPage.checkOrderDate(dateShipment);
    await deficitizdPage.launchIntoProduction(quantityProductOrder);

    // Запуск в производство Потомков Сборок
    const deficitcbedPage = new DeficitcbedPage(page);
    await scladPage.open();
    await scladPage.openDeficitCbedPage();
    await deficitcbedPage.launchIntoCbeds(descendantsCbed);

    // Запуск в производство Деталей
    const complectcbed = new ComplectcbedPage(page);
    await scladPage.open();
    await scladPage.openDeficitDetailPage();
    await complectcbed.launchIntoDetail(descendantsDetail);
  });

  test('Проставление отметок деталей', async ({ page }) => {
    // Проставляем отметки о выполнении Деталям
    // Допилить проставление отметок у деталей
    const scladPage = new ScladPage(page);
    const warehouseOrderForParts = new WarehouseOrderForParts(page);
    await scladPage.open();
    await scladPage.openWarehouseOrderForParts();
    await warehouseOrderForParts.searchDetails(descendantsDetail);
  });

  test('Комплектация пустых сборочных единиц', async ({ page }) => {
    // Комплектация пустых сборочных единиц
    const scladPage = new ScladPage(page);
    const complectcbed = new ComplectcbedPage(page);
    await scladPage.open();
    await scladPage.openCompletcbedToPlan();
    await complectcbed.searchCbedAndCheckMark(descendantsCbed);
  });

  test.only('Комплектуем изделие', async ({ page }) => {
    // Сохраняем из базы потомков изделия
    // Удалить после написания теста
    const basedetals = new BasedetalsPage(page);
    await basedetals.open();
    await basedetals.searchProductAndChoice(nameProductForOrder);
    await basedetals.clickButtonEditProduct();
    await basedetals.preservingDescendants(descendantsCbed, descendantsDetail);
    await basedetals.clickButtonReturnBase();

    // Комплектуем изделие
    const scladPage = new ScladPage(page);
    const complectizd = new ComplectizdPage(page);
    await scladPage.open();
    await scladPage.openComplectizdToPlan();
    await complectizd.searchName(nameProductForOrder);
    await complectizd.openDeliveryNote();
    await complectizd.createArrivalAssembly(descendantsCbed);
  });

  test('Приход изделия', async ({ page }) => {
    const scladPage = new ScladPage(page);
    await scladPage.open();
    await scladPage.openWarhouseOrderForAssembly();

    // Удаление всех задач склада
    const warehouseOrderForAssembly = new WarehouseOrderForAssembly(page);
    await warehouseOrderForAssembly.searchProduct(nameProductForOrder);
    await warehouseOrderForAssembly.removeAllOrderSclad();

    await scladPage.open();
    await scladPage.openWarehouseOrderForParts();

    const warehouseOrderForParts = new WarehouseOrderForParts(page);
    await warehouseOrderForParts.searchDetail(nameProductForOrder);
    await warehouseOrderForParts.removeAllOrderSclad();
  });
});
