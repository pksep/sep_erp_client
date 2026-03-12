import useProductionTask from '@/api/production-task';
import { IWorkloadExecuter } from '@/components/ProductionTask/Workload/interface';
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

  const fetchWorkload = async (type: StockOrderType) => {
    const func = async (): Promise<void> => {
      const yeasterday = new Date();
      yeasterday.setDate(yeasterday.getDate() - 1);
      const nextDay = new Date();
      nextDay.setDate(nextDay.getDate() + 3);

      const range = getTimeForRequest({
        start: yeasterday,
        end: nextDay
      });

      const res = await fetchWorkloadByEntity({
        entityType: type,
        range: {
          start: getFormatedDate(range.start),
          end: getFormatedDate(range.end)
        }
      });

      state.items = getExecuter(res);

      console.log('res', state.items);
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

    const flatArr = items.flatMap(i => i.workloadData);

    for (const item of flatArr) {
      const currentItem = assigned[item.responsibleInfo.id];

      if (currentItem) {
        for (const day of item.positionsByDate) {
          const currentDay = currentItem.days.find(
            d => d.workDate === day.workDate
          );

          currentDay.deltaTime += day.positions.deltaTime;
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
          days: item.positionsByDate.map(day => ({
            workDate: day.workDate,
            deltaTime: day.positions.deltaTime,
            normHours: day.positions.normHours,
            datesToCheck: day.positions.datesToCheck.map(obj => ({
              calculateDate: obj.calculateDate.toString(),
              planReadyDate: obj.planReadyDate.toString()
            }))
          }))
        };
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
