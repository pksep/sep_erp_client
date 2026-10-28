import {
  EquipmentPaginationDtoType,
  ModelEquipment,
  ModelEquipmentPType,
  ModelEquipmentType
} from '@pksep/zod-shared';

export interface IEquipmentTable {
  allEquipmentType: ModelEquipmentType[];
  allEquipmentSubtype: ModelEquipmentPType[];
  allEquipment: ModelEquipment[];
  allEquipmentTypeCount: number;
  allEquipmentSubtypeCount: number;
  allEquipmentCount: number;
  fetchEquipmentTypePagination(data: EquipmentPaginationDtoType): Promise<void>;
  fetchEquipmentSubtypePagination(
    data: EquipmentPaginationDtoType
  ): Promise<void>;
  fetchEquipmentPagination(data: EquipmentPaginationDtoType): Promise<void>;
  clearEquipmentType(): void;
  clearEquipmentSubtype(): void;
  clearEquipment(): void;
  clearCascheEquipment(): void;
}
