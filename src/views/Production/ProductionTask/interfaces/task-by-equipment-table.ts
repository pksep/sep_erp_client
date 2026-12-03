import type { ResourceQueueRef } from '@/api/interface/resource-queue-snapshot';
import {
  DetalWorkpieceCharacteristics,
  GetProductionTaskByEquipmentDtoZodType,
  IGetByEquipment,
  IOperationReadiness,
  ITotalTimeData,
  ModelEquipment,
  ModelOperation,
  WorkStartCalcTypeFilter
} from '@pksep/zod-shared';

export type TaskByEquipmentRequest = GetProductionTaskByEquipmentDtoZodType;

export interface ITaskByEquipmentTableOptions {
  filters: {
    endDate?: string | null;
    readyStartDate?: string | null;
    readyEndDate?: string | null;
    queryReadyStartDateKey: string;
    queryReadyEndDateKey: string;
    isShowCbed: boolean;
    includeAllEntityTypes?: boolean;
    q?: string;
    queryEndDateKey: string;
    querySearchKey: string;
    queryStartDateKey: string;
    startDate?: string | null;
    workStartCalcTypeFilter?: WorkStartCalcTypeFilter[];
  };
}

export interface ITaskByEquipmentResponse {
  /** Результат проверки приходит только с первой страницей; остальные её не повторяют. */
  queueViolation?: ResourceQueueRef | null;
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
