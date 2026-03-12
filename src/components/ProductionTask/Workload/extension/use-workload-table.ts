import useProductionTask from '@/api/production-task';
import {
  IWorkloadExecuter,
  IWorkloadItem
} from '@/components/ProductionTask/Workload/interface';
import { getFormatedDate, getTimeForRequest } from '@/utils/date/default-date';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import {
  IWorkloadByEntityResponse,
  IWorkloadData,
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

  const fetchWorkload = async (type: StockOrderType) => {
    const func = async (): Promise<void> => {
      const yeasterday = new Date();
      yeasterday.setDate(yeasterday.getDate() - 1);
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
        }
      });

      state.items = res.map(getTableItem);
    };

    if (options?.decorators?.fetch) {
      return await options.decorators.fetch(func)();
    }

    return await func();
  };

  const getExecuter = (item: IWorkloadData): IWorkloadExecuter => {
    return {
      executer: {
        id: item.responsibleInfo.id,
        label: item.responsibleInfo?.login || item.responsibleInfo?.name
      },
      days:
        item.positionsByDate?.map(day => ({
          workDate: day.workDate,
          deltaTime: day.positions.deltaTime,
          normHours: day.positions.normHours,
          datesToCheck: day.positions.datesToCheck.map(obj => ({
            calculateDate: obj.calculateDate.toString(),
            planReadyDate: obj.planReadyDate.toString()
          }))
        })) || []
    };
  };

  const getTableItem = (item: IWorkloadByEntityResponse): IWorkloadItem => {
    return {
      typeOperationId: +item.typeOperationId,
      operationName: item.operationName,
      executers: item.workloadData.map(getExecuter)
    };
  };

  return {
    state,
    fetchWorkload
  };
};

export default useWorkloadTable;
