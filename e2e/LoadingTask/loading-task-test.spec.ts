import { expect, test } from '@playwright/test';

import {
  nameProductForOrder,
  quantityProductOrder,
  dateShipment,
  dateOrder,
  nameProduct
} from './Data/constants';
import { descendantsCbed, descendantsDetail } from './Data/array';
import { arrayBuffer } from 'stream/consumers';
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
const ArrialAtTheWarehousePage = require('../Pages/arrial-at-the-warehouse-page');
const WarehouseShippingTasksPage = require('../Pages/warehouse-shipping-tasks');

test.setTimeout(15000);
test.use({ storageState: 'e2e/temp/.auth-state.json' });
test.describe.serial('Отгрузка задачи', () => {
  test('Создание задачи на отгрузку', async ({ page }) => {
    // // Создание задачи на отгрузку
    const loadingtaskPage = new LoadingtaskPage(page);
    await loadingtaskPage.open();
    await loadingtaskPage.clickButtonCreate();

    await loadingtaskPage.clickSelectButton();
    await loadingtaskPage.searchProductInModal(nameProductForOrder);
    await loadingtaskPage.choiceProductInModal(nameProductForOrder);
    await loadingtaskPage.clickSelectButtonModalWindow();

    await loadingtaskPage.choiceBuyer('5');
    await loadingtaskPage.preservingDescendants(
      descendantsCbed,
      descendantsDetail
    );
    await loadingtaskPage.changeDateInOrder(dateOrder, dateShipment);
    // await loadingtaskPage.clickButtonSaveOrder();
    // await loadingtaskPage.saveNumberOrder();
  });

  test('Запуск в производство Изд.', async ({ page }) => {
    // // Запуск в производство Изделия и проверка даты

    const deficitizdPage = new DeficitizdPage(page);
    await deficitizdPage.open();
    await deficitizdPage.searchProduct(nameProductForOrder);

    await deficitizdPage.compareShipmentDate(dateShipment);
    await deficitizdPage.clickOnOrderIcon(dateShipment);
    await deficitizdPage.closeModalWindow();

    await deficitizdPage.markCheckbox();
    await deficitizdPage.clickButtonLaunchIntoProduct();
    await deficitizdPage.enterQuantityModalWindow(quantityProductOrder);
    await deficitizdPage.clickButtonIntoProductModalWindow();
    await deficitizdPage.successMessage();
  });

  test('Запуск в производство потомков СБ', async ({ page }) => {
    // Запуск в производство Потомков Сборок
    const deficitcbedPage = new DeficitcbedPage(page);
    await deficitcbedPage.open();
    await deficitcbedPage.launchIntoCbeds(descendantsCbed);
    await deficitcbedPage.checkDateShipment(descendantsCbed);

    // Запуск в производство Деталей
    const deficitdetailPage = new DeficitdetailPage(page);
    await deficitdetailPage.open();
    await deficitdetailPage.launchIntoDetail(descendantsDetail);
    await deficitdetailPage.checkDateShipment(descendantsDetail);
  });

  test('Проставление отметок деталей', async ({ page }) => {
    // Проставляем отметки о выполнении Деталям
    // Допилить проставление отметок у деталей
    const warehouseOrderForParts = new WarehouseOrderForParts(page);
    await warehouseOrderForParts.open();
    await warehouseOrderForParts.searchDetails(descendantsDetail);
  });

  test('Оприходование деталей на склад', async ({ page }) => {
    // Оприходование деталей
    const arrialAtTheWarehouse = new ArrialAtTheWarehousePage(page);
    await arrialAtTheWarehouse.open();
    await arrialAtTheWarehouse.buttonCreateArrialClick();
    await arrialAtTheWarehouse.selectAdmissionMetalworking();
    for (const descendant of descendantsDetail) {
      await arrialAtTheWarehouse.searchNameDetailModalWindow(
        descendant.designation
      );
      await arrialAtTheWarehouse.checkMark();
    }
    await arrialAtTheWarehouse.clickButtonComingDetail();
  });

  test('Комплектация пустых сборочных единиц', async ({ page }) => {
    // Комплектация пустых сборочных единиц

    const complectcbed = new ComplectcbedPage(page);
    await complectcbed.open();
    for (const descendant of descendantsCbed) {
      await complectcbed.searchCbed(descendant.designation);
      await complectcbed.openModalWindowInvoice(descendant.designation);
      await complectcbed.checkMarkFirstOrder();
      await complectcbed.clickButtonAssembleSetAwait();
    }
  });

  test.only('Приходуем сборочные единицы', async ({ page }) => {
    // Удалить после реализации
    const loadingtaskPage = new LoadingtaskPage(page);
    await loadingtaskPage.open();
    await loadingtaskPage.clickButtonCreate();

    await loadingtaskPage.clickSelectButton();
    await loadingtaskPage.searchProductInModal(nameProductForOrder);
    await loadingtaskPage.choiceProductInModal(nameProductForOrder);
    await loadingtaskPage.clickSelectButtonModalWindow();
    await loadingtaskPage.preservingDescendants(
      descendantsCbed,
      descendantsDetail
    );

    const arrialAtTheWarehouse = new ArrialAtTheWarehousePage(page);
    await arrialAtTheWarehouse.open();
    await arrialAtTheWarehouse.buttonCreateArrialClick();
    await arrialAtTheWarehouse.selectAdmissionCbed();
    for (const descendant of descendantsCbed) {
      await arrialAtTheWarehouse.searchNameProductCbedsModalWindow(
        descendant.designation
      );
      await arrialAtTheWarehouse.checkMark();
    }
  });

  test('Комплектуем Изделие', async ({ page }) => {
    // Комплектуем изделие
    const scladPage = new ScladPage(page);
    const complectizd = new ComplectizdPage(page);
    await scladPage.open();
    await scladPage.openComplectizdToPlan();
    await complectizd.searchName(nameProductForOrder);
    await complectizd.openDeliveryNote();
    await complectizd.createArrivalAssembly(descendantsCbed);
  });

  test('Комплектация Изделия', async ({ page }) => {
    const scladPage = new ScladPage(page);
    const complectizd = new ComplectizdPage(page);
    await scladPage.open();
    await scladPage.openComplectizdToPlan();
    await complectizd.searchName(nameProductForOrder);
    await complectizd.openDeliveryNote();
    await complectizd.assembleSetProduct();
  });

  test('Оприходование Изделия', async ({ page }) => {
    const scladPage = new ScladPage(page);
    await scladPage.open();
    await scladPage.openArrialAtTheWarehouse();

    const arrialAtTheWarehouse = new ArrialAtTheWarehousePage(page);
    await arrialAtTheWarehouse.buttonCreateArrialClick();

    await arrialAtTheWarehouse.selectAdmissionCbed();
    await arrialAtTheWarehouse.searchNameProductModalWindow(
      nameProductForOrder
    );
    await arrialAtTheWarehouse.createComing();
  });

  test('Отгрузка задачи покупателя', async ({ page }) => {
    const scladPage = new ScladPage(page);
    await scladPage.open();
    await scladPage.openWarehouseShippingTasks();

    const warehouseShippingTasks = new WarehouseShippingTasksPage(page);
    await warehouseShippingTasks.searchNameProduct(nameProduct);
    await warehouseShippingTasks.clickCheckBox();
    await warehouseShippingTasks.buttonShipClick();
    await warehouseShippingTasks.buttonShipModalWindowClick();
  });
});
