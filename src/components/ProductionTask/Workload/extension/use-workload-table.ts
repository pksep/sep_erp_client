import useProductionTask from '@/api/production-task';
import {
  IWorkloadDay,
  IWorkloadItem,
  IWorkloadOperation
} from '@/components/ProductionTask/Workload/interface';
import { getFormatedDate, getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  EnumSubdivision,
  IWorkloadByEntityResponse,
  IWorkloadByOperationData,
  StockOrderType
} from '@pksep/zod-shared';
import { reactive } from 'vue';

const useWorkloadTable = (options?: IExtenstionOptions) => {
  const { fetchWorkloadByEntity } = useProductionTask();

  const state = reactive<{
    items: IWorkloadItem[];
  }>({
    items: []
  });

  const fetchWorkload = async (
    type: StockOrderType,
    subdivision?: EnumSubdivision
  ) => {
    const func = async (): Promise<void> => {
      const yeasterday = new Date();
      yeasterday.setDate(yeasterday.getDate());
      const nextDay = new Date();
      nextDay.setDate(nextDay.getDate() + 6);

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
        subdivision
      });

      state.items = res.map(getTableItem);
    };

    if (options?.decorators?.fetch) {
      return await options.decorators.fetch(func)();
    }

    return await func();
  };

  const getOperation = (item: IWorkloadByOperationData): IWorkloadOperation => {
    return {
      typeOperationId: +item.typeOperationId,
      operationName: item.operationName,
      isDebt: item.debt
    };
  };

  const getTableItem = (item: IWorkloadByEntityResponse): IWorkloadItem => {
    const aggregateDays: Record<string, IWorkloadDay> = {};

    for (const day of item.operationWorkload.flatMap(
      op => op.positionsByDate
    )) {
      const currentDay = aggregateDays[day.workDate];

      if (currentDay) {
        currentDay.deltaTime += day.positions.deltaTime;
        currentDay.normHours += day.positions.normHours;
        currentDay.datesToCheck.push(
          ...day.positions.datesToCheck.map(obj => ({
            calculateDate: obj.calculateDate.toString(),
            planReadyDate: obj.planReadyDate.toString()
          }))
        );
      } else {
        aggregateDays[day.workDate] = {
          workDate: day.workDate,
          normHours: day.positions.normHours,
          deltaTime: day.positions.deltaTime,
          datesToCheck: day.positions.datesToCheck.map(obj => ({
            calculateDate: obj.calculateDate.toString(),
            planReadyDate: obj.planReadyDate.toString()
          }))
        };
      }
    }

    return {
      executer: {
        id: item.responsibleInfo.id,
        label: item.responsibleInfo?.login || item.responsibleInfo?.name
      },
      operations: item.operationWorkload.map(getOperation),
      days: Object.values(aggregateDays)
    };
  };

  return {
    state,
    fetchWorkload
  };
};

export default useWorkloadTable;
