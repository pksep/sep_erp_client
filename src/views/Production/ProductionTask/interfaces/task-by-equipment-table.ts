import {
  DetalWorkpieceCharacteristics,
  IGetByEquipment,
  IOperationReadiness,
  ITotalTimeData,
  ModelEquipment,
  ModelOperation,
  ProductionPlanSortField,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';
import { ITableSortThItem } from '@/UI/interfaces/interfaces';

export type TaskByEquipmentRequest = {
  equipmentId: number;
  isShowCbed: boolean;
  page: number;
  range?: { end?: Date | null; start?: Date | null } | null;
  searchString: string;
  sort?: ITableSortThItem<ProductionPlanSortField>[];
  taskId: number | null;
  workStartCalcTypeFilter?: WorkStartCalcTypeFilter[];
};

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
  // Поле приходит из by-equipment; локальное расширение нужно до обновления пакета клиента.
  mainEntity: IGetByEquipment['mainEntity'] & {
    workpiece_characterization?: DetalWorkpieceCharacteristics | null;
  };
  assignmentId?: number | null;
  productionPositionQuantity?: number;
  calculatedStartTimeDelay?: number | null;
  deltaTime?: number;
  equipmentIds?: number[];
  isHasMaterial?: boolean;
  isManualStartTime?: boolean;
  isOrderedByStockOrder?: boolean;
  mainOperation?: TaskByEquipmentOperation | null;
  nextOperation?: TaskByEquipmentOperation | null;
  operationPostionsId?: number;
  prevOperation?: TaskByEquipmentOperation | null;
  productionDelay?: number | null;
  productionEntityId?: number;
  productionTaskDescription?: string;
  startTimeDelay?: number | null;
  startTime?: Date | string;
  techProcess?: {
    operations?: ModelOperation[];
  };
  workStartCalcType?: string;
};
