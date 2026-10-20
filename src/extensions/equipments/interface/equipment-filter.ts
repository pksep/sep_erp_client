import type { IOption } from '@/components/interface';
import type { ModelEquipment } from '@pksep/zod-shared';

/** Настройки списка оборудования; фильтры просмотра сохраняют прежний режим. */
export interface IEquipmentFilterOptions {
  equipmentIds?: string[];
  includeAllEquipment?: boolean;
}

/** Кеши общего и профильных списков оборудования. */
export interface IEquipmentFilterState {
  options: IOption<string>[];
  optionsByTypeOperationId: Record<number, IOption<string>[]>;
  equipments: ModelEquipment[];
  equipmentsByTypeOperationId: Record<number, ModelEquipment[]>;
  equipmentIds: string[];
  searchString: string;
  page: number;
  pageByTypeOperationId: Record<number, number>;
  totalCount: number;
  totalCountByTypeOperationId: Record<number, number>;
  isCanFetch: boolean;
}

/** Публичный контракт существующего фильтра оборудования. */
export interface IEquipmentFilter {
  state: IEquipmentFilterState;
  loadEquipmentForFilter: (
    typeOperationId?: number | number[]
  ) => Promise<void>;
  resetParams: () => void;
  paginate: (typeOperationId?: number) => Promise<void>;
  getEquipmentById: (id: string | number) => ModelEquipment | undefined;
}
