import { ExcelExportReportType } from '@pksep/zod-shared';

/** Подписи истории загрузок; состав столбцов по-прежнему задаёт сервер. */
const reportTitles: Record<ExcelExportReportType, string> = {
  [ExcelExportReportType.techProcessOperations]: 'Технологический процесс',
  [ExcelExportReportType.operationCard]: 'Операция технологического процесса',
  [ExcelExportReportType.companyCard]: 'Подробная информация о компании',
  [ExcelExportReportType.productionTaskCard]:
    'Карточка производственного задания',
  [ExcelExportReportType.waybillPositions]: 'Позиции накладной прихода',
  [ExcelExportReportType.assemblyList]: 'Сборка',
  [ExcelExportReportType.assemblyOperationList]: 'Сборка по операциям',
  [ExcelExportReportType.operationPath]: 'Производственный путь',
  [ExcelExportReportType.assemblyStockOrderList]: 'Заказ склада на сборку',
  [ExcelExportReportType.metalloworkingList]: 'Металлообработка',
  [ExcelExportReportType.metalloworkingOperationList]:
    'Металлообработка по операциям',
  [ExcelExportReportType.metalloworkingComplectationList]:
    'Комплектация металлообработки',
  [ExcelExportReportType.metalloworkingStockOrderList]:
    'Заказ склада на металлообработку',
  [ExcelExportReportType.resultWorkList]: 'Результат работ',
  [ExcelExportReportType.productDeficitList]: 'Дефицит продукции',
  [ExcelExportReportType.cbedDeficitList]: 'Дефицит сборочных единиц',
  [ExcelExportReportType.detalDeficitList]: 'Дефицит деталей',
  [ExcelExportReportType.materialDeficitList]: 'Дефицит материалов',
  [ExcelExportReportType.warehouseShipmentList]: 'Склад: задачи на отгрузку',
  [ExcelExportReportType.warehouseShipmentPrint]: 'Печать: задачи на отгрузку',
  [ExcelExportReportType.shipmentList]: 'Задачи на отгрузку',
  [ExcelExportReportType.shipmentOrderPositions]: 'Все позиции по заказу',
  [ExcelExportReportType.shipmentSpecification]: 'Комплектация заказа',
  [ExcelExportReportType.shipmentOrderCard]: 'Заказ',
  [ExcelExportReportType.fullSpecification]: 'Полная спецификация',
  [ExcelExportReportType.assemblyDeficit]: 'Дефицит на комплектацию',
  [ExcelExportReportType.complectationWaybill]: 'Накладная на комплектацию',
  [ExcelExportReportType.shipmentDispatch]: 'Позиции отгрузки',
  [ExcelExportReportType.productionResultSummary]:
    'Результаты производственных работ',
  [ExcelExportReportType.productionUserSummary]:
    'Пользователи по производственным заданиям',
  [ExcelExportReportType.productionEquipmentSummary]:
    'Оборудование по производственным заданиям',
  [ExcelExportReportType.productionTaskUserList]:
    'Производственные задания по исполнителю',
  [ExcelExportReportType.productionTaskEquipmentList]:
    'Производственные задания по оборудованию',
  [ExcelExportReportType.productionTaskAssemblyOperationList]:
    'Производственные задания по операции сборки',
  [ExcelExportReportType.productionTaskMetalOperationList]:
    'Производственные задания по операции МО',
  [ExcelExportReportType.onlineBoard]: 'Онлайн-табло',
  [ExcelExportReportType.onlineBoardProduction]: 'Онлайн-табло по ПЗ',
  [ExcelExportReportType.onlineBoardMetalByAssembly]:
    'Онлайн-табло МО по ПЗ сборки',
  [ExcelExportReportType.shippedOrderList]: 'Отгруженные заказы',
  [ExcelExportReportType.warehouseConsumptionList]: 'Расход со склада',
  [ExcelExportReportType.orderToWayList]: 'Заказано / В пути',
  [ExcelExportReportType.warehouseReceiptList]: 'Приход на склад',
  [ExcelExportReportType.movementObjectList]: 'Движение объектов'
};

export default { reportTitles };
