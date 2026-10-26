import type { IUnicalEquipments, ModelTypeOperation } from '@pksep/zod-shared';

/** Ответ сервера со списком операций и доступного оборудования. */
export interface IProductionTaskEquipmentOverview {
  operations: ModelTypeOperation[];
  unicalEquipmentsArray: IUnicalEquipments[];
}
