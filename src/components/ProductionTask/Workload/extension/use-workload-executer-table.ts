import useProductionTask from '@/api/production-task';
import {
  IWorkloadDay,
  IWorkloadExecuter
} from '@/components/ProductionTask/Workload/interface';
import { getFormatedDate, getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { IWorkloadByEntityResponse, StockOrderType } from '@pksep/zod-shared';
import { reactive } from 'vue';
import { mergeWorkloadWorkdays } from './merge-workload-workdays';

/**
 * Собирает строки детальной загрузки и суммирует показатели операций по дням.
 */
export const getWorkloadExecuters = (
  items: IWorkloadByEntityResponse[]
): IWorkloadExecuter[] => {
  const assigned: Record<number, IWorkloadExecuter> = {};

  for (const item of items) {
    const currentItem = assigned[item.responsibleInfo.id];

    if (currentItem) {
      for (const day of item.operationWorkload.flatMap(
        op => op.positionsByDate
      )) {
        currentItem.isDebt =
          currentItem.isDebt || item.operationWorkload.some(op => op.debt);
        const currentDay = currentItem.days.find(
          d => d.workDate === day.workDate
        );

        const currentDelta = item.deltaByDate.find(
          d => d.workDate === day.workDate
        );

        currentDay.deltaTime = currentDelta.delta;
        currentDay.startWorkloadMinutes =
          (currentDay.startWorkloadMinutes || 0) +
          (day.positions.startWorkloadMinutes || 0);
        currentDay.normHours += day.positions.normHours;
        currentDay.datesToCheck.push(
          ...day.positions.datesToCheck.map(obj => ({
            calculateDate: obj.calculateDate.toString(),
            planReadyDate: obj.planReadyDate.toString()
          }))
        );
      }
    } else {
      assigned[item.responsibleInfo.id] = {
        executer: {
          id: item.responsibleInfo.id,
          label: item.responsibleInfo?.login || item.responsibleInfo?.name
        },
        isDebt: item.operationWorkload.some(op => op.debt),
        days: item.operationWorkload
          .flatMap(op => op.positionsByDate)
          .map(day => ({
            workDate: day.workDate,
            startWorkloadMinutes: day.positions.startWorkloadMinutes || 0,
            deltaTime: 0,
            normHours: day.positions.normHours,
            datesToCheck: day.positions.datesToCheck.map(obj => ({
              calculateDate: obj.calculateDate.toString(),
              planReadyDate: obj.planReadyDate.toString()
            }))
          }))
      };

      const days: Record<string, IWorkloadDay> = {};

      assigned[item.responsibleInfo.id].days.forEach(day => {
        if (!days[day.workDate]) {
          days[day.workDate] = {
            workDate: day.workDate,
            startWorkloadMinutes: 0,
            deltaTime: 0,
            normHours: 0,
            datesToCheck: []
          };
        }

        const currentDelta = item.deltaByDate.find(
          d => d.workDate === day.workDate
        );

        days[day.workDate].deltaTime = currentDelta.delta;
        days[day.workDate].startWorkloadMinutes =
          (days[day.workDate].startWorkloadMinutes || 0) +
          (day.startWorkloadMinutes || 0);
        days[day.workDate].normHours += day.normHours;
        days[day.workDate].datesToCheck.push(
          ...day.datesToCheck.map(obj => ({
            calculateDate: obj.calculateDate.toString(),
            planReadyDate: obj.planReadyDate.toString()
          }))
        );
      });

      assigned[item.responsibleInfo.id].days = Object.values(days);
    }

    // Сохраняем норму отдельно от суммы трудоёмкости всех операций ресурса.
    assigned[item.responsibleInfo.id].days = mergeWorkloadWorkdays(
      assigned[item.responsibleInfo.id].days,
      item.workdays
    );
  }

  return Object.values(assigned);
};

const useWorkloadExecuterTable = (options?: IExtenstionOptions) => {
  const { fetchWorkloadByEntity } = useProductionTask();

  const state = reactive<{
    data: IWorkloadByEntityResponse[];
    items: IWorkloadExecuter[];
  }>({
    data: [],
    items: []
  });

  const fetchWorkload = async (
    type: StockOrderType,
    entity?: {
      userId?: number;
      equipmentId?: number;
      typeOperationId?: number;
    }
  ) => {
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
