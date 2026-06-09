import { ModelAssemble, moreMinusNum } from '@pksep/zod-shared';
import {
  type AssembleTableBodyItem,
  type TableHeaderItems
} from '../interfaces/interfaces';
import { getTimeMinutes } from '@/utils/date/default-date';
import { calculateTotalProductionTime } from '@/utils/date/operation-time';

type ModifiedAssemble = ModelAssemble & {
  cbed: { orderedByPz: number };
  timeComplite: number;
  precentCreated?: number;
  quantityToComplect?: number;
};

/**
 * Возвращает количество переданных, но еще не принятых изделий.
 * @param submitted - Переданное количество.
 * @param kolvo_create - Принятое количество.
 * @returns Остаток без отрицательных значений.
 */
const transmittedMinusAccepted = ({
  submitted,
  kolvo_create
}: Pick<ModelAssemble, 'submitted' | 'kolvo_create'>) => {
  // Считаем остаток переданного количества без отрицательных значений.
  return moreMinusNum(submitted - kolvo_create);
};

/**
 * Возвращает настройки заголовков и преобразователь строк для таблицы сборки.
 * @returns Настройки таблицы сборки.
 */
export const useAssembleTable = (): {
  assemblyTableHeaderItems: TableHeaderItems;
  assemblyTableBodyItem: (item: ModifiedAssemble) => AssembleTableBodyItem;
} => {
  const assemblyTableHeaderItems = [
    { label: 'number' },
    { label: 'image' },
    { label: 'type' },
    { label: 'designation' },
    { label: 'name' },
    { label: 'ordered' },
    { label: 'startTime' },
    { label: 'calculateNeedsTime' },
    { label: 'calculatedCreateTime' },
    { label: 'complectataionReadiness' },
    { label: 'startTimeDelay' },
    { label: 'productionDelay' },
    { label: 'operations' },
    { label: 'completionPercent' },
    { label: 'readinessToComplectation' },
    {
      label: 'completionToBuild',
      labelTooltip: 'completionToBuildTooltip'
    },
    { label: 'timeComplete' }
  ];

  /**
   * Преобразует серверную модель сборки в строку таблицы.
   * @param item - Серверная модель сборки.
   * @returns Строка таблицы сборки.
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
      startTime: item.startTime,
      productionDelay: item.productionDelay,
      complectataionReadiness: serverItem.childrenCalculateNeedsTime,
      startTimeDelay: serverItem.startTimeDelay,
      prevStartTime: item.calculatedCreateTime,
      firstPlanReadyDate: item.firstPlanReadyDate,
      shipmentId: item?.shipment_id,
      estimateDate: new Date(),
      operations: item?.cbed?.techProcesses?.operations?.length || 0,
      operationsArr: item?.cbed?.techProcesses?.operations,
      completionPercent: Number(item?.precentCreated) || 0,
      quantityToComplect: Number(item?.quantityToComplect) || 0
    };

    return {
      ...defaultObject,
      collected: item?.collected,
      completionToBuild: `${item.collected}/${transmittedMinusAccepted(item)}`,
      timeComplete: getTimeMinutes(totalTime),
      totalTime: item?.calculateNeedsTime
    };
  };

  return { assemblyTableBodyItem, assemblyTableHeaderItems };
};
