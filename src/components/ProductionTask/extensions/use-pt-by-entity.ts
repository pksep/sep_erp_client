import { ITablePTByEntityTask } from '@/components/ProductionTask/interface';
import { ProductTypeEnum } from '@/utils/enums';
import { IzdType, RelativesProductionTasksType } from '@pksep/zod-shared';

const usePTByEntity = () => {
  const getProductionTasks = (
    originTasks: RelativesProductionTasksType[]
  ): ITablePTByEntityTask[] => {
    const taskMap: Map<number, ITablePTByEntityTask> = new Map();

    for (const task of originTasks) {
      let isExist = false;

      if (!taskMap.has(task.productionTaskId)) {
        taskMap.set(task.productionTaskId, {
          id: task.productionTaskId,
          startTime: task.startTime?.toString(),
          dateExecution: task.dueData?.toString(),
          equipmentId: task.equipmentId,
          userId: task.userId,
          items: [],
          type: task.relativeType as IzdType,
          calculateStartTime: task.calculateStartTime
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

        mapItem.calculateStartTime = task.calculateStartTime
          ? mapItem.calculateStartTime
            ? new Date(mapItem.calculateStartTime) >
              new Date(task.calculateStartTime)
              ? task.calculateStartTime?.toString()
              : mapItem.calculateStartTime
            : task.calculateStartTime
          : mapItem.calculateStartTime;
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
