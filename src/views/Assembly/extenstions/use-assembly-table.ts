import { ModelAssemble, moreMinusNum } from '@pksep/zod-shared';
import { type AssembleTableBodyItem } from '../interfaces/interfaces';
import { assemblyTableHeaderItems } from '@/utils/constants/assembly-table';
import type { AssemblyTableColumn } from '@/utils/interface/assembly-table';
import { getTimeMinutes } from '@/utils/date/default-date';
import { calculateTotalProductionTime } from '@/utils/date/operation-time';

type ModifiedAssemble = ModelAssemble & {
  precentCreated?: number;
  quantityToComplect?: number;
};

const assemblyTableColumns = new Set<string>(
  assemblyTableHeaderItems.map(item => item.label)
);

/**
 * Проверяет, что ключ относится к столбцам основной таблицы сборки.
 * @param column - Проверяемый ключ столбца.
 * @returns `true`, если столбец доступен в конфигурации таблицы.
 */
export const isAssemblyTableColumn = (
  column: string
): column is AssemblyTableColumn => {
  // Сверяем запрос с тем же списком, который показан пользователю в окне выбора.
  return assemblyTableColumns.has(column);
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
  assemblyTableHeaderItems: typeof assemblyTableHeaderItems;
  assemblyTableBodyItem: (item: ModifiedAssemble) => AssembleTableBodyItem;
} => {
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
      ordered: item?.orderedByProduction || 0,
      startTime: item.startTime,
      productionDelay: item.productionDelay,
      startTimeDelay: serverItem.startTimeDelay,
      workStartReadinessDelay: serverItem.workStartReadinessDelay ?? null,
      calculatedStartTimeDelay: serverItem.calculatedStartTimeDelay ?? null,
      // В основной таблице исторически эти колонки отображают значения в порядке заголовков.
      calculateNeedsTime: item.calculatedCreateTime,
      calculatedCreateTime: item?.calculateNeedsTime,
      firstPlanReadyDate: item.firstPlanReadyDate,
      shipmentId: item?.shipment_id,
      operations: item?.cbed?.techProcesses?.operations?.length || 0,
      operationsArr: item?.cbed?.techProcesses?.operations,
      completionPercent: Number(item?.precentCreated) || 0,
      quantityToComplect: Number(item?.quantityToComplect) || 0
    };

    return {
      ...defaultObject,
      collected: item?.collected,
      completionToBuild: `${item.collected}/${transmittedMinusAccepted(item)}`,
      timeComplete: getTimeMinutes(totalTime)
    };
  };

  return { assemblyTableBodyItem, assemblyTableHeaderItems };
};
