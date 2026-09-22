import { ExcelExportReportType } from '@pksep/zod-shared';

/** Download-history labels; generated filenames are not translated. */
const reportTitles: Record<ExcelExportReportType, string> = {
  [ExcelExportReportType.techProcessOperations]: 'Technological process',
  [ExcelExportReportType.operationCard]: 'Technological process operation',
  [ExcelExportReportType.companyCard]: 'Company details',
  [ExcelExportReportType.productionTaskCard]: 'Production task card',
  [ExcelExportReportType.waybillPositions]: 'Receipt waybill positions',
  [ExcelExportReportType.assemblyList]: 'Assembly',
  [ExcelExportReportType.assemblyOperationList]: 'Assembly by operation',
  [ExcelExportReportType.operationPath]: 'Production path',
  [ExcelExportReportType.assemblyStockOrderList]: 'Assembly stock orders',
  [ExcelExportReportType.metalloworkingList]: 'Metalworking',
  [ExcelExportReportType.metalloworkingOperationList]:
    'Metalworking by operation',
  [ExcelExportReportType.metalloworkingComplectationList]:
    'Metalworking kitting',
  [ExcelExportReportType.metalloworkingStockOrderList]:
    'Metalworking stock orders',
  [ExcelExportReportType.resultWorkList]: 'Work results',
  [ExcelExportReportType.productDeficitList]: 'Product deficit',
  [ExcelExportReportType.cbedDeficitList]: 'Assembly unit deficit',
  [ExcelExportReportType.detalDeficitList]: 'Part deficit',
  [ExcelExportReportType.materialDeficitList]: 'Material deficit',
  [ExcelExportReportType.warehouseShipmentList]: 'Warehouse shipment tasks',
  [ExcelExportReportType.warehouseShipmentPrint]:
    'Print: warehouse shipment tasks',
  [ExcelExportReportType.shipmentList]: 'Shipment tasks',
  [ExcelExportReportType.shipmentOrderPositions]: 'All order positions',
  [ExcelExportReportType.shipmentSpecification]: 'Order kitting',
  [ExcelExportReportType.shipmentOrderCard]: 'Order',
  [ExcelExportReportType.fullSpecification]: 'Full specification',
  [ExcelExportReportType.assemblyDeficit]: 'Kitting deficit',
  [ExcelExportReportType.complectationWaybill]: 'Kitting waybill',
  [ExcelExportReportType.shipmentDispatch]: 'Dispatch positions',
  [ExcelExportReportType.productionResultSummary]: 'Production work results',
  [ExcelExportReportType.productionUserSummary]: 'Users by production task',
  [ExcelExportReportType.productionEquipmentSummary]:
    'Equipment by production task',
  [ExcelExportReportType.productionTaskUserList]: 'Production tasks by user',
  [ExcelExportReportType.productionTaskEquipmentList]:
    'Production tasks by equipment',
  [ExcelExportReportType.productionTaskAssemblyOperationList]:
    'Production tasks by assembly operation',
  [ExcelExportReportType.productionTaskMetalOperationList]:
    'Production tasks by metalworking operation',
  [ExcelExportReportType.onlineBoard]: 'Online board',
  [ExcelExportReportType.onlineBoardProduction]:
    'Online board by production task',
  [ExcelExportReportType.onlineBoardMetalByAssembly]:
    'Metalworking board by assembly task',
  [ExcelExportReportType.shippedOrderList]: 'Shipped orders',
  [ExcelExportReportType.warehouseConsumptionList]: 'Warehouse consumption',
  [ExcelExportReportType.orderToWayList]: 'Ordered / In transit',
  [ExcelExportReportType.warehouseReceiptList]: 'Warehouse receipts',
  [ExcelExportReportType.movementObjectList]: 'Object movements'
};

export default { reportTitles };
