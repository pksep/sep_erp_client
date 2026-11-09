import { IProductionTaskPosition } from '@/components/Production/interface';
import { getTimeToProductionMyQuantity } from '@/components/Production/extensions/get-time-to-production-my-quantity';
import { getLocalDate } from '@/utils/date/date-to-locale';
import { getTimeFromMinute } from '@/utils/time';
import {
  precentWorksAsOperation,
  ModelProductionOperationPos,
  ModelProductionTaskAssembly,
  ModelProductionTaskMetalloworking,
  ProductionTaskWorkingPositionZodType,
  moreMinusNum,
  StockOrderType,
  WorkingItemType
} from '@pksep/zod-shared';

const useTableProductionTaskModal = () => {
  /** Подготавливает строку ПЗ с общим производственным процентом готовности. */
  const getTableItem = (
    item: ProductionTaskWorkingPositionZodType & {
      ProductionTaskAssembly?: ModelProductionTaskAssembly;
      ProductionTaskMetalloworking?: ModelProductionTaskMetalloworking;
    },
    stockOrderType: StockOrderType,
    productionOperationPos?: ModelProductionOperationPos & {
      maxAvailable?: number;
      countByProductionTask?: number;
    }
  ): IProductionTaskPosition => {
    const entity = item.entity || item.product || item.detal || item.cbed;
    let entityType: WorkingItemType;

    if (item.product) entityType = WorkingItemType.product;
    if (item.detal) entityType = WorkingItemType.detal;
    if (item.cbed) entityType = WorkingItemType.cbed;

    // Готовность производства общая с основными таблицами: отметки последней операции.
    const readness = Number(precentWorksAsOperation(item));
    const completedQuantity = Math.max(
      0,
      ...(productionOperationPos?.operation_positions || []).map(operation =>
        Number(operation.count_created || 0)
      )
    );

    let stockOrderId: number = null;
    if (stockOrderType === StockOrderType.ass) {
      stockOrderId = item.ProductionTaskAssembly?.assembly_id || null;
    } else if (stockOrderType === StockOrderType.metall) {
      stockOrderId =
        item.ProductionTaskMetalloworking?.metalloworking_id || null;
    }

    return {
      id: item.id,
      idx: item.idx,
      entityId: entity.id,
      entityType,
      stockOrderType: stockOrderType,
      stockOrderId,
      image: entity?.ava_path || '',
      name: entity.name,
      designation: entity.designation,
      description: entity.description,
      deficit: entity.deficit,
      numberOrder: item?.shipment?.number_order || '-',
      dateShipment: getLocalDate(item?.shipment?.date_shipments, '-'),
      myQuantity: item.myQuantity,
      completedQuantity,
      hasParallelAssignments: Boolean(
        productionOperationPos?.operation_positions?.some(
          operation =>
            'assignments' in operation &&
            Array.isArray(operation.assignments) &&
            operation.assignments.length > 0
        )
      ),
      operations: entity?.techProcesses?.operations?.length || 0,
      ordered: moreMinusNum(item.kolvo_shipments - item.kolvo_create),
      readness,
      timeToProduction: getTimeFromMinute(item.operationExecutionTime || 0),
      timeToProductionMyQuantity: getTimeFromMinute(
        getTimeToProductionMyQuantity(
          entity?.techProcesses?.operations,
          item.myQuantity
        )
      ),
      accessPlaned: productionOperationPos?.maxAvailable || 0,
      planedByProductionTask:
        productionOperationPos?.countByProductionTask || 0,
      attention: entity?.attention || false,
      discontinued: entity?.discontinued || false,
      initialMyQuantity: item.myQuantity,
      isOrderedByStockOrder: Boolean(
        entity &&
          'isOrderedByStockOrder' in entity &&
          entity.isOrderedByStockOrder
      )
    };
  };

  return {
    getTableItem
  };
};

export default useTableProductionTaskModal;
