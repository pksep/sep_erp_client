import useProductionTask from '@/api/production-task';
import {
  IWorkloadDay,
  IWorkloadExecuter
} from '@/components/ProductionTask/Workload/interface';
import { getFormatedDate, getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { IWorkloadByEntityResponse, StockOrderType } from '@pksep/zod-shared';
import { reactive } from 'vue';

const useWorkloadExecuterTable = (options?: IExtenstionOptions) => {
  const { fetchWorkloadByEntity } = useProductionTask();

  const state = reactive<{
    items: IWorkloadExecuter[];
  }>({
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

      state.items = getExecuter(res);
    };

    if (options?.decorators?.fetch) {
      return await options.decorators.fetch(func)();
    }

    return await func();
  };

  const getExecuter = (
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

          const currentDelta = currentItem.deltaByDate.find(
            d => d.workDate === day.workDate
          );

          currentDay.deltaTime = currentDelta.deltaTime;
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
              deltaTime: 0,
              normHours: 0,
              datesToCheck: []
            };
          }

          const currentDelta = item.deltaByDate.find(
            d => d.workDate === day.workDate
          );

          days[day.workDate].deltaTime = currentDelta.delta;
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
    }

    return Object.values(assigned);
  };

  return {
    state,
    fetchWorkload
  };
};

export default useWorkloadExecuterTable;
