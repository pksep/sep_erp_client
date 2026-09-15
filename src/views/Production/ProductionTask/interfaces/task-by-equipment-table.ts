import {
  IGetByEquipment,
  IOperationReadiness,
  ITotalTimeData,
  ModelEquipment,
  ModelOperation,
  WorkStartCalcType,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';

export interface ITaskByEquipmentTableOptions {
  filters: {
    endDate?: string | null;
    isShowCbed: boolean;
    q?: string;
    queryEndDateKey: string;
    querySearchKey: string;
    queryStartDateKey: string;
    startDate?: string | null;
    workStartCalcTypeFilter?: WorkStartCalcTypeFilter[];
  };
}

export interface ITaskByEquipmentResponse {
  count?: number;
  equipment?: ModelEquipment;
  positions?: TaskByEquipmentPosition[];
  totalData?: ITotalTimeData;
}

export type TaskByEquipmentOperation = ModelOperation &
  IOperationReadiness & {
    countCreated?: number;
    fullName?: string;
    isCorrectDate?: boolean;
    startTime?: string;
  };

export type TaskByEquipmentPosition = IGetByEquipment & {
  deltaTime?: number;
  equipmentIds?: number[];
  isHasMaterial?: boolean;
  mainOperation?: TaskByEquipmentOperation | null;
  manualPlanReadyTime?: Date | null;
  nextOperation?: TaskByEquipmentOperation | null;
  operationPostionsId?: number;
  prevOperation?: TaskByEquipmentOperation | null;
  productionEntityId?: number;
  productionTaskDescription?: string;
  startTime?: Date | string;
  techProcess?: {
    operations?: ModelOperation[];
  };
  workStartCalcType?: WorkStartCalcType;
};
