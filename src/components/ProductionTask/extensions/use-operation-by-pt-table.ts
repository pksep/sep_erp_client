import useProductionTask from '@/api/production-task';
import {
  IOperationByPtTableItem,
  IOperationTableByPtOperation
} from '@/components/ProductionTask/interface';
import { IExtenstionOptions } from '@/utils/extensions/interface';
import { StockOrderType, worksHors } from '@pksep/zod-shared';
import { reactive } from 'vue';

const useOperationByPtTable = (options?: IExtenstionOptions) => {
  const { fetchTaskByOperation: fetchTaskByOperationApi } = useProductionTask();

  const state = reactive<{
    items: IOperationByPtTableItem[];
  }>({
    items: []
  });

  const fetchTaskByOperation = async (
    id: number,
    type: StockOrderType
  ): Promise<any | null> => {
    const func = async (): Promise<any | null> => {
      const res = await fetchTaskByOperationApi(id, type);

      const ptMap = new Map<number, ITaskByOperations[]>();

      res.allOperationPositions.forEach(item => {
        if (!ptMap.has(item.productionTaskId)) {
          ptMap.set(item.productionTaskId, []);
        }

        ptMap.get(item.productionTaskId)?.push(item);

        const items: IOperationByPtTableItem[] = [];
        for (const operations of ptMap.values()) {
          const item: IOperationByPtTableItem = getItem(
            operations[0],
            operations,
            res.mainEntity.totalProductionTaskOrdered
          );

          items.push(item);
        }
        state.items = items;
      });

      return res;
    };

    if (options?.decorators?.fetch) {
      const res = await options.decorators.fetch(func)();

      return res;
    }

    return await func();
  };

  const getItem = (
    item: ITaskByOperations,
    operations: ITaskByOperations[],
    ordered: number
  ): IOperationByPtTableItem => {
    return {
      id: item.productionTaskId,
      number: item.productionTaskId,
      operations: operations.map(operation => getOperation(operation, ordered))
    };
  };

  const getOperation = (
    item: ITaskByOperations,
    ordered: number
  ): IOperationTableByPtOperation => {
    return {
      id: item.operationId,
      complited: +item.countCreated,
      startTime: item.startTime,
      plannedTime: item.calculatedCreateTime,
      name: item.fullName,
      requiredTime: item.planReadyTime,
      timeToPrepare: worksHors(item),
      type: item.type,
      ordered,
      equipmentId: item.equipmentId,
      userId: item.userId
    };
  };

  return {
    state,
    fetchTaskByOperation
  };
};

export default useOperationByPtTable;
