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
const WarehouseOrderForAssembly = require('../Pages/warehouse-order-for-assembly-page');
const WarehouseOrderForParts = require('../Pages/warehouse-order-for-parts-page');
const ComplectcbedPage = require('../Pages/complectcbed-page');
const ArrialAtTheWarehousePage = require('../Pages/arrial-at-the-warehouse-page');
const WarehouseShippingTasksPage = require('../Pages/warehouse-shipping-tasks');

test.setTimeout(20000);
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
    await loadingtaskPage.clickButtonSaveOrder();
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

  test('Запуск в производство СБ', async ({ page }) => {
    // Запуск в производство Потомков Сборок
    const deficitcbedPage = new DeficitcbedPage(page);
    await deficitcbedPage.open();
    for (const descendant of descendantsCbed) {
      await deficitcbedPage.searchCbed(descendant.designation);
      await deficitcbedPage.checkboxMark();
      await deficitcbedPage.clickButtonLauchIntoProduct();
      await deficitcbedPage.clickButtonToProduction();
    }
  });

  test('Запуск в производство Деталей', async ({ page }) => {
    const deficitdetailPage = new DeficitdetailPage(page);
    await deficitdetailPage.open();
    // await deficitdetailPage.launchIntoDetail(descendantsDetail);
    for (const descendant of descendantsCbed) {
      await deficitdetailPage.searchDetail(descendant.designation);
      await deficitdetailPage.checkboxMark();
      await deficitdetailPage.clickButtonLaunchIntoProduct();
      await deficitdetailPage.clickButtonToProduction();
    }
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
    await arrialAtTheWarehouse.clickButtonCreateArrial();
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

  test('Приходуем сборочные единицы', async ({ page }) => {
    // Приходуем сборочные единицы
    const arrialAtTheWarehouse = new ArrialAtTheWarehousePage(page);
    await arrialAtTheWarehouse.open();
    await arrialAtTheWarehouse.clickButtonCreateArrial();
    await arrialAtTheWarehouse.selectAdmissionCbed();
    for (const descendant of descendantsCbed) {
      await arrialAtTheWarehouse.searchNameProductCbedsModalWindow(
        descendant.designation
      );
      await arrialAtTheWarehouse.checkMarkCbed();
      await arrialAtTheWarehouse.checkMarkCbedCompleteSets();
      await arrialAtTheWarehouse.clickButtonSelect();
    }
    await arrialAtTheWarehouse.clickButtonComingDetail();
  });

  test('Комплектуем Изделие', async ({ page }) => {
    // Комплектуем изделие
    const complectizd = new ComplectizdPage(page);
    await complectizd.open();
    await complectizd.searchName(nameProduct);

    await complectizd.openTheInvoice();
    await complectizd.checkMarkOrder();
    await complectizd.clickButtonComplesteSet();
    await complectizd.successMessage();
  });

  test('Оприходование Изделия', async ({ page }) => {
    const arrialAtTheWarehouse = new ArrialAtTheWarehousePage(page);
    await arrialAtTheWarehouse.open();
    await arrialAtTheWarehouse.clickButtonCreateArrial();
    await arrialAtTheWarehouse.selectAdmissionCbed();

    await arrialAtTheWarehouse.searchNameProductCbedsModalWindow(nameProduct);
    await arrialAtTheWarehouse.checkMarkCbed();
    await arrialAtTheWarehouse.checkMarkCbedCompleteSets();
    await arrialAtTheWarehouse.clickButtonSelect();
    await arrialAtTheWarehouse.clickButtonComingDetail();
  });

  test('Отгрузка задачи покупателя', async ({ page }) => {
    const warehouseShippingTasks = new WarehouseShippingTasksPage(page);
    await warehouseShippingTasks.open();
    await warehouseShippingTasks.searchNameProduct(nameProduct);
    await warehouseShippingTasks.clickCheckBox();
    await warehouseShippingTasks.clickButtonShip();
    await warehouseShippingTasks.clickButtonShipModalWindow();
    await warehouseShippingTasks.successMessage();
  });
});
