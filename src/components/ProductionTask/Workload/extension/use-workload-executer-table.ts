import useProductionTask from '@/api/production-task';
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
import { reactive } from 'vue';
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
        label: item.responsibleInfo?.login || item.responsibleInfo?.name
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
    items: []
  });

  /** Перечитывает пять дней через канонический API без запросов по ячейкам. */
  const fetchWorkload = async (
    type: StockOrderType,
    entity?: IWorkloadResourceFilter
  ): Promise<void> => {
    const func = async (): Promise<void> => {
      const yeasterday = new Date();
      yeasterday.setDate(yeasterday.getDate());
      const nextDay = new Date();
      nextDay.setDate(nextDay.getDate() + 4);

      const range = getTimeForRequest({
        start: yeasterday,
        end: nextDay
      });

      const res = await fetchWorkloadByEntity({
        entityType: type,
        range: {
          start: getFormatedDate(range.start),
          end: getFormatedDate(range.end)
        },
        ...entity
      });

      // Сохраняем операции до агрегации: заголовок ПЗ использует тот же список, что и общая загрузка.
      state.data = res;
      state.items = getWorkloadExecuters(res);
    };

    if (options?.decorators?.fetch) {
      return await options.decorators.fetch(func)();
    }

    return await func();
  };

  return {
    state,
    fetchWorkload
  };
};

export default useWorkloadExecuterTable;
