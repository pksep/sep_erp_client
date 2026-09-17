import { ITablePTByEntityTask } from '@/components/ProductionTask/interface';
import { ProductTypeEnum } from '@/utils/enums';
import {
  IzdType,
  RelativesProductionTasksType,
  StockOrderType
} from '@pksep/zod-shared';

type TRelativesProductionTasksWithOperation = RelativesProductionTasksType & {
  operationId?: number | null;
  productionEntityId?: number | null;
  productionEntityType?: StockOrderType | null;
  startTimeDelay?: number | null;
  calculatedStartTimeDelay?: number | null;
};

const setTaskOperationContext = (
  target: ITablePTByEntityTask,
  source: TRelativesProductionTasksWithOperation
): void => {
  target.operationId = source.operationId || null;
  target.productionEntityId = source.productionEntityId || null;
  target.productionEntityType = source.productionEntityType || null;
};

const usePTByEntity = () => {
  const getProductionTasks = (
    originTasks: TRelativesProductionTasksWithOperation[]
  ): ITablePTByEntityTask[] => {
    const taskMap: Map<number, ITablePTByEntityTask> = new Map();

    for (const task of originTasks) {
      let isExist = false;

      if (!taskMap.has(task.productionTaskId)) {
        taskMap.set(task.productionTaskId, {
          id: task.productionTaskId,
          startTime: task.startTime?.toString(),
          startTimeDelay: task.startTimeDelay ?? null,
          calculatedStartTimeDelay: task.calculatedStartTimeDelay ?? null,
          dateExecution: task.dueData?.toString(),
          equipmentId: task.equipmentId,
          userId: task.userId,
          operationId: task.operationId || null,
          productionEntityId: task.productionEntityId || null,
          productionEntityType: task.productionEntityType || null,
          items: [],
          type: task.relativeType as IzdType,
          calculateStartTime: task.calculateStartTime?.toString()
        });
      } else {
        isExist = true;
      }

      const mapItem: ITablePTByEntityTask = taskMap.get(task.productionTaskId);
      if (!mapItem) continue;

      if (isExist) {
        mapItem.startTime =
          new Date(mapItem.startTime) > new Date(task.startTime)
            ? task.startTime?.toString()
            : mapItem.startTime;

        const isCurrentCalculateStartTimeEarlier =
          task.calculateStartTime &&
          (!mapItem.calculateStartTime ||
            new Date(mapItem.calculateStartTime) >
              new Date(task.calculateStartTime));

        if (isCurrentCalculateStartTimeEarlier) {
          mapItem.calculateStartTime = task.calculateStartTime?.toString();
          setTaskOperationContext(mapItem, task);
        }
      }

      let typeLabel: string = ProductTypeEnum.cbed;

      switch (task.relativeType) {
        case 'product':
          typeLabel = ProductTypeEnum.product;
          break;

        case 'detal':
          typeLabel = ProductTypeEnum.detal;
          break;

        default:
          typeLabel = ProductTypeEnum.cbed;
          break;
      }

      mapItem.items.push({
        id: task.relativeId,
        attention: task.relativeAttention,
        discontinued: task.relativeDiscontinued,
        description: task.relativeDescription,
        deficit: task.deficitByTask,
        demand: task.needsByProductionTask,
        designation: task.relativeDesignation,
        name: task.relativeName,
        typeLabel,
        type: task.relativeType as IzdType
      });
    }

    return Array.from(taskMap.values());
  };

  return {
    getProductionTasks
  };
};

export default usePTByEntity;
