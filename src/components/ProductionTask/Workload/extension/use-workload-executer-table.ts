import useProductionTask from '@/api/production-task';
import { WORKLOAD_PAGE_DAYS } from '@/components/ProductionTask/Workload/constants';
import {
  IWorkloadDay,
  IWorkloadExecuter,
  IWorkloadExecuterState,
  IWorkloadResourceFilter,
  IUseWorkloadExecuterTable
} from '@/components/ProductionTask/Workload/interface';
import { getFormatedDate, getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { StockOrderType } from '@pksep/zod-shared';
import { reactive, watch } from 'vue';
import { completedProductionRecalculation } from '@/extensions/use-production-recalculation-notification';
import { mergeWorkloadWorkdays } from './merge-workload-workdays';
import type { IWorkloadCalendarResponse } from '@/api/interface/workload-calendar-response.interface';

/**
 * Собирает строки детальной загрузки и суммирует показатели операций по дням.
 */
export const getWorkloadExecuters = (
  items: IWorkloadCalendarResponse[]
): IWorkloadExecuter[] => {
  const assigned: Record<number, IWorkloadExecuter> = {};

  for (const item of items) {
    const id = item.responsibleInfo.id;
    const current: IWorkloadExecuter = assigned[id] || {
      executer: {
        id,
        label: item.responsibleInfo?.login || item.responsibleInfo?.name,
        // Табель связывает строку ERP с исполнителем задачи Board.
        tabel: item.responsibleInfo?.tabel
      },
      isDebt: false,
      days: []
    };
    assigned[id] = current;
    current.isDebt ||= item.operationWorkload.some(operation => operation.debt);
    // Поиск дня и отклонения выполняется за O(1), без find для каждой операции.
    const days = new Map(current.days.map(day => [day.workDate, day]));
    const deltas = new Map(
      item.deltaByDate.map(day => [day.workDate, day.delta])
    );

    for (const operation of item.operationWorkload) {
      for (const day of operation.positionsByDate) {
        const aggregate: IWorkloadDay = days.get(day.workDate) || {
          workDate: day.workDate,
          startWorkloadMinutes: 0,
          deltaTime: 0,
          normHours: 0,
          datesToCheck: []
        };
        aggregate.deltaTime = deltas.get(day.workDate) ?? 0;
        aggregate.startWorkloadMinutes =
          (aggregate.startWorkloadMinutes || 0) +
          (day.positions.startWorkloadMinutes || 0);
        aggregate.normHours += day.positions.normHours;
        aggregate.datesToCheck.push(
          ...day.positions.datesToCheck.map(dates => ({
            calculateDate: dates.calculateDate.toString(),
            planReadyDate: dates.planReadyDate.toString()
          }))
        );
        days.set(day.workDate, aggregate);
      }
    }

    // Дневная норма не суммируется с трудоёмкостью операций.
    current.days = mergeWorkloadWorkdays([...days.values()], item.workdays);
  }

  return Object.values(assigned);
};

/** Загружает мини-таблицу одним запросом для выбранного ресурса или операции. */
const useWorkloadExecuterTable = (
  options?: IExtenstionOptions
): IUseWorkloadExecuterTable => {
  const { fetchWorkloadByEntity } = useProductionTask();

  const state = reactive<IWorkloadExecuterState>({
    data: [],
    items: [],
    // Скелетоны видны уже при создании таблицы, до первого вызова fetchWorkload.
    isLoading: true
  });
  let pendingRequests = 0;
  let requestRevision = 0;
  let lastRequest: { type: StockOrderType; entity?: IWorkloadResourceFilter };

  /** Перечитывает две недели через канонический API без запросов по ячейкам. */
  const fetchWorkload = async (
    type: StockOrderType,
    entity?: IWorkloadResourceFilter
  ): Promise<void> => {
    const revision = ++requestRevision;
    lastRequest = { type, entity };

    /** Запрашивает общий период и обновляет строки загрузки ресурса. */
    const func = async (): Promise<void> => {
      // Сегодня входит в период, поэтому последний день отстоит на 13 дней.
      const startDate = new Date();
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + WORKLOAD_PAGE_DAYS - 1);

      const range = getTimeForRequest({
        start: startDate,
        end: endDate
      });

      const res = await fetchWorkloadByEntity({
        entityType: type,
        range: {
          start: getFormatedDate(range.start),
          end: getFormatedDate(range.end)
        },
        ...entity
      });

      // При пересчёте очереди более ранний ответ не должен вернуть старые интервалы.
      if (revision !== requestRevision) return;

      // Сохраняем операции до агрегации: заголовок ПЗ использует тот же список, что и общая загрузка.
      state.data = res;
      state.items = getWorkloadExecuters(res);
    };

    // Загрузка не зависит от количества строк: пустой ответ тоже завершает её.
    pendingRequests++;
    state.isLoading = true;

    try {
      if (options?.decorators?.fetch) {
        return await options.decorators.fetch(func)();
      }

      return await func();
    } finally {
      // Ошибка и завершение одного из параллельных запросов не оставляют ложный loader.
      pendingRequests--;
      state.isLoading = pendingRequests > 0;
    }
  };

  // Общий сигнал приходит и тогда, когда очередь изменена на другой странице ПЗ.
  watch(completedProductionRecalculation, async (): Promise<void> => {
    if (lastRequest) await fetchWorkload(lastRequest.type, lastRequest.entity);
  });

  return {
    state,
    fetchWorkload
  };
};

export default useWorkloadExecuterTable;
