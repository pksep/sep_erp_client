import {
  ActionEntityTypes,
  calculateEndDate,
  ModelAssemble,
  moreMinusNum
} from '@pksep/zod-shared';
import {
  type AssembleTableBodyItem,
  type TableHeaderItems
} from '../interfaces/interfaces';
import { calculateTotalProductionTime } from '@/utils/date/operation-time';

type ModifiedAssemble = ModelAssemble & {
  cbed: { orderedByPz: number };
  timeComplite: number;
  precentCreated?: number;
  quantityToComplect?: number;
};

/**
 * Возвращает настройки заголовков и преобразователь строк для складской таблицы сборки.
 * @returns Настройки складской таблицы сборки.
 */
export const useAssembleScladTable = (): {
  assemblyTableHeaderItems: TableHeaderItems;
  assemblyTableBodyItem: (item: ModifiedAssemble) => AssembleTableBodyItem;
} => {
  const assemblyTableHeaderItems = [
    { label: 'number' },
    { label: 'image' },
    { label: 'type' },
    { label: 'designation' },
    { label: 'name' },
    { label: 'startTime' },
    {
      label: 'workStartReadinessDelay',
      selectionTranslationKey: 'workStartReadinessDelay'
    },
    { label: 'orderedByPz' },
    { label: 'ordered' },
    {
      label: 'calculateNeedsTime',
      selectionTranslationKey: 'calculatedCreateTime'
    },
    { label: 'warehouseReadyDate' },
    {
      label: 'calculatedCreateTime',
      selectionTranslationKey: 'calculateNeedsTime'
    },
    { label: 'startTimeDelay' },
    { label: 'calculatedStartTimeDelay' },
    { label: 'productionDelay' },
    {
      label: 'orderDemand',
      selectionTranslationKey: 'orderDemandTooltip'
    },
    { label: 'deficit' },
    { label: 'countOfSclad' }
  ];

  /**
   * Преобразует серверную модель сборки в строку складской таблицы.
   * @param item - Серверная модель сборки.
   * @returns Строка складской таблицы сборки.
   */
  const assemblyTableBodyItem = (item: ModifiedAssemble) => {
    // Сервер присылает дополнительные поля, которых нет в опубликованном типе.
    const serverItem = item as Record<string, any>;

    // Заказанное количество нужно для расчета производственного времени.
    const ordered = moreMinusNum(item?.kolvo_shipments - item?.kolvo_create);

    // Суммируем время операций по текущей потребности.
    const totalTime = calculateTotalProductionTime(
      item?.cbed?.techProcesses?.operations,
      ordered
    );

    const defaultObject = {
      id: item?.id,
      cbedId: item?.cbed?.id,
      discontinued: item?.cbed?.discontinued,
      attention: item?.cbed?.attention,
      isOrderedByStockOrder: item?.isOrderedByStockOrder,
      image: item?.cbed?.ava_path || '',
      type: item?.type_izd,
      designation: item?.cbed?.designation || '-',
      description: item?.cbed?.description,
      name: item?.cbed?.name,
      ordered: item?.cbed?.production_ordered,
      // Нормализуем серверное поле start_time в camelCase для строки таблицы.
      startTime: (item as ModifiedAssemble & { start_time?: string | Date })
        .start_time,
      calculateNeedsTime: item?.calculateNeedsTime,
      productionDelay: item?.productionDelay,
      workStartReadinessDelay: serverItem.workStartReadinessDelay ?? null,
      startTimeDelay: serverItem.startTimeDelay,
      calculatedStartTimeDelay: serverItem.calculatedStartTimeDelay ?? null,
      prevStartTime: item.calculatedCreateTime,
      firstPlanReadyDate: item.firstPlanReadyDate,
      shipmentId: item?.shipment_id,
      estimateDate: new Date(),
      calculatedCreateTime: item.calculatedCreateTime,
      operations: item?.cbed?.techProcesses?.operations?.length || 0,
      operationsArr: item?.cbed?.techProcesses?.operations,
      completionPercent: Number(item?.precentCreated) || 0,
      quantityToComplect: Number(item?.quantityToComplect) || 0,
      warehouseReadinessDate: item?.warehouseReadinessDate
    };

    const getNeeds =
      item.type_izd === ActionEntityTypes.cbed
        ? item.cbed?.deficit_by_sclad
        : item.cbed?.shipments_kolvo;

    return {
      ...defaultObject,
      orderedByPz: item?.actualCountByProduction || 0,
      orderDemand: getNeeds,
      // Итог сводки учитывает самостоятельные ЗС даже при наличии остатка.
      deficit: serverItem.ordersSummaryDeficit ?? item?.cbed?.deficit,
      countOfSclad: item?.cbed?.quantity,
      totalTime: calculateEndDate(new Date(), totalTime)
    };
  };

  return { assemblyTableBodyItem, assemblyTableHeaderItems };
};
