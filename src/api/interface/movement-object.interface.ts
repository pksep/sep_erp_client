import type {
  GetOneObjectHistorySchemaType,
  IResponseRowsPagination,
  IzdType
} from '@pksep/zod-shared';

/** Поля связанной сущности, которые сервер включает в историю перемещений. */
export interface IMovementObjectRelatedEntity {
  id: number;
  name: string;
  ban: boolean;
}

/** Запись перемещения, возвращаемая маршрутом поиска по идентификатору. */
export interface IMovementObject {
  id: number;
  coming: number;
  consumption: number;
  remainder: number;
  type: IzdType;
  base: string;
  detal_id: number | null;
  cbed_id: number | null;
  product_id: number | null;
  material_id: number | null;
  waybill_id: number | null;
  revision_id: number | null;
  sh_complit_id: number | null;
  user_id: number | null;
  createdAt: string;
  updatedAt: string;
}

/** Строка истории с вычисленным начальным остатком и краткими связями. */
export interface IMovementObjectHistory extends IMovementObject {
  remindsBefore: number;
  product?: IMovementObjectRelatedEntity | null;
  cbed?: IMovementObjectRelatedEntity | null;
  detal?: IMovementObjectRelatedEntity | null;
  material?: IMovementObjectRelatedEntity | null;
  user?: { id: number; login: string | null } | null;
}

/** Контракт существующих маршрутов чтения перемещений. */
export interface IMovementObjectApi {
  fetchOneObjectHistory(
    data: GetOneObjectHistorySchemaType
  ): Promise<IResponseRowsPagination<IMovementObjectHistory>>;
  getOneMovementObject(id: number): Promise<IMovementObject>;
}
