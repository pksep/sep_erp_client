import type { IzdType, ModelDeficit } from '@pksep/zod-shared';

/** Параметры поиска материалов в заказе покупателя. */
export interface IDeficitShipmentMaterialsRequest {
  id: number;
  type: IzdType;
}

/** Элемент спецификации материала выбранного заказа. */
export interface IDeficitShipmentMaterial {
  id: number;
  quantity: number;
  units?: number;
}

/** Sequelize возвращает число изменённых строк в массиве. */
export type TDeficitUpdateResult = [affectedRows: number];

/** Короткая запись заказа, связанного с материалом. */
export interface IDeficitMaterialShipment {
  id: number;
  number_order: string;
  date_order: string | null;
  date_shipments: string | null;
  quantity: number;
}

/** Строка принадлежности материала изделию, сборке или детали. */
export interface IDeficitMaterialParentEntity {
  type: IzdType;
  id: number;
  name: string;
  materialList: Array<{ id: number; quantity: number; units?: number }>;
  min_remaining?: number;
  shipments_kolvo?: number;
}

/** Строка количества поставщиков материала. */
export interface IDeficitMaterialProviderCount {
  type: 'provider';
  count: number;
}

/** Сервер объединяет родителей материала и количество поставщиков. */
export type TDeficitMaterialParent =
  | IDeficitMaterialParentEntity
  | IDeficitMaterialProviderCount;

/** Контракт существующих маршрутов настроек и связей дефицита. */
export interface IDeficitApi {
  fetchDeficit(): Promise<ModelDeficit[]>;
  updateDeficit(data: ModelDeficit): Promise<TDeficitUpdateResult>;
  fetchMaterialToShipments(
    data: IDeficitShipmentMaterialsRequest
  ): Promise<IDeficitShipmentMaterial[]>;
  getShipmentsForOneMaterial(id: number): Promise<IDeficitMaterialShipment[]>;
  fetchMaterialParents(id: number): Promise<TDeficitMaterialParent[]>;
}
